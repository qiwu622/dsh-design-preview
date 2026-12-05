import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

// Host-side entry for dsh-design-preview.
// 1. Maintains per-session preview mode state and injects the design-preview output contract
//    during system-prompt assembly.
// 2. Exposes POST /dsh-preview/regenerate so users can regenerate a new batch of 3 styles
//    directly inside the preview stage without cluttering the chat transcript.
// 3. Caches in-place regenerated HTML by short refId and injects it automatically during
//    system-prompt assembly when referenced via [DSH_PREVIEW_REF:<refId>], keeping composer
//    and chat bubbles clean.
export const name = "dsh-design-preview";
export const inject = ["webServer", "sessions", "llm", "connection"];

const PREVIEW_MARKER = "[DSH DESIGN PREVIEW v1]";
const PREVIEW_REF_RE = /\[DSH_PREVIEW_REF:(dp-[a-z0-9-]+)\]/gi;
const REF_CACHE_DIR = path.join(os.homedir(), ".dsh", "cache", "design-preview");
const MAX_VARIANT_LENGTH = 600000;
const PREVIEW_CONTRACT = `\n\n[Design Preview Output Contract]
The user is currently in Design Preview mode. Follow these rules strictly:
1. Work from the brief and context WITHOUT modifying project files and WITHOUT calling write/shell tools.
2. Produce three visually distinct, responsive, usable design options for the same brief.
3. Each option MUST be a complete, compact, self-contained HTML document with inline CSS and any necessary inline JavaScript. Do not rely on external URLs, CDN scripts, or external fonts.
4. Output each document in its own fenced code block, using the exact opening line:
\`\`\`dsh-preview 方案标题
and finish each with an ordinary closing \`\`\` fence. Do not nest fences.
5. After the three options, briefly summarize their key visual differences and wait for the user's selection before implementing anything in the real project.`;

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 256 * 1024) {
        reject(new Error("Body too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (err) { reject(err); }
    });
    req.on("error", reject);
  });
}

function corsHeaders(req) {
  const origin = req?.headers?.origin;
  return {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...(origin ? {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    } : {})
  };
}

function getSvc(ctx, key) {
  try {
    if (typeof ctx.get === "function") {
      const val = ctx.get(key);
      if (val !== undefined) return val;
    }
  } catch {
    // ignore
  }
  try {
    return ctx[key];
  } catch {
    return undefined;
  }
}

function isOwnerRequest(ctx, req) {
  const conn = getSvc(ctx, "connection");
  if (!conn || typeof conn.admit !== "function") return true;
  try {
    const admission = conn.admit(req);
    return Boolean(admission && "peer" in admission && admission.peer?.principal?.kind === "owner");
  } catch {
    return false;
  }
}

function extractVariantsFromText(markdown) {
  const variants = [];
  const closedRegex = /^```dsh-preview[ \t]+([^\r\n]+)\r?\n([\s\S]*?)^```[ \t]*(?:\r?$)/gm;
  let match;
  while ((match = closedRegex.exec(markdown)) !== null) {
    const title = match[1].trim().slice(0, 80);
    const body = match[2].trim();
    if (!/^\s*(?:<!doctype\s+html\b|<html\b)/i.test(body) || body.length > MAX_VARIANT_LENGTH) continue;
    variants.push({
      title,
      html: body,
      bytes: body.length,
      fingerprint: body.replace(/\s+/g, " ").trim().slice(0, 140),
      streaming: false
    });
    if (variants.length >= 6) break;
  }
  // Fallback: if model used ```html instead of ```dsh-preview
  if (variants.length === 0) {
    const htmlRegex = /^```html[^\r\n]*\r?\n([\s\S]*?)^```[ \t]*(?:\r?$)/gim;
    let idx = 0;
    while ((match = htmlRegex.exec(markdown)) !== null) {
      const body = match[1].trim();
      if (!/^\s*(?:<!doctype\s+html\b|<html\b)/i.test(body) || body.length > MAX_VARIANT_LENGTH) continue;
      variants.push({
        title: `新方案 ${String.fromCharCode(65 + idx++)}`,
        html: body,
        bytes: body.length,
        fingerprint: body.replace(/\s+/g, " ").trim().slice(0, 140),
        streaming: false
      });
      if (variants.length >= 3) break;
    }
  }
  return variants;
}

async function resolveSessionModel(ctx, sessionId) {
  try {
    const live = sessionId && ctx.sessions?.get?.(sessionId);
    const reqCtx = live?.requestContext?.();
    if (reqCtx?.provider && reqCtx?.model) {
      return { provider: reqCtx.provider, model: reqCtx.model };
    }
    const headerCfg = live?.requestHeader?.()?.config;
    if (headerCfg?.provider && headerCfg?.model) {
      return { provider: headerCfg.provider, model: headerCfg.model };
    }
  } catch {
    // try observed session
  }
  const sessionQuery = getSvc(ctx, "sessionQuery");
  if (sessionId && sessionQuery?.observeSession) {
    let obs;
    try {
      obs = await sessionQuery.observeSession(sessionId);
      const events = obs?.events || [];
      for (let i = events.length - 1; i >= 0; i--) {
        const ev = events[i];
        if (ev?.type === "request/context" && ev.data?.provider && ev.data?.model) {
          return { provider: ev.data.provider, model: ev.data.model };
        }
        if (ev?.type === "request/header" && ev.data?.header?.config?.provider && ev.data?.header?.config?.model) {
          return { provider: ev.data.header.config.provider, model: ev.data.header.config.model };
        }
      }
    } catch {
      // ignore
    } finally {
      try { obs?.[Symbol.dispose]?.(); } catch {}
    }
  }
  try {
    const llmSvc = getSvc(ctx, "llm");
    const providers = llmSvc?.listProviders?.() || [];
    for (const p of providers) {
      const id = p?.id || p?.name;
      const m = p?.models?.[0]?.id || p?.defaultModel;
      if (id && m) return { provider: id, model: m };
    }
  } catch {
    // ignore
  }
  return null;
}

export function apply(ctx) {
  const activeSessions = new Set();
  const stagedRefs = new Map();
  const disposers = [];

  async function persistVariantRef(title, html) {
    const cleanHtml = String(html || "").trim();
    if (!cleanHtml || cleanHtml.length > MAX_VARIANT_LENGTH) return null;
    const refId = "dp-" + randomUUID().slice(0, 8);
    const cleanTitle = String(title || "预览方案").trim().slice(0, 80);
    stagedRefs.set(refId, { title: cleanTitle, html: cleanHtml });
    if (stagedRefs.size > 60) {
      const oldest = stagedRefs.keys().next().value;
      if (oldest) stagedRefs.delete(oldest);
    }
    try {
      await mkdir(REF_CACHE_DIR, { recursive: true });
      await writeFile(path.join(REF_CACHE_DIR, `${refId}.html`), cleanHtml, "utf8");
    } catch {
      // In-memory map still serves the active session.
    }
    return refId;
  }

  async function resolveVariantRef(refId) {
    if (!/^dp-[a-z0-9-]+$/i.test(refId)) return null;
    const mem = stagedRefs.get(refId);
    if (mem?.html) return mem;
    try {
      const html = await readFile(path.join(REF_CACHE_DIR, `${refId}.html`), "utf8");
      if (html) {
        const entry = { title: refId, html };
        stagedRefs.set(refId, entry);
        return entry;
      }
    } catch {
      // Missing cache file
    }
    return null;
  }

  if (ctx.webServer && typeof ctx.webServer.register === "function") {
    disposers.push(ctx.webServer.register({
      kind: "exact",
      path: "/dsh-preview/mode",
      handler: async (req, res) => {
        const headers = corsHeaders(req);
        if (req.method === "OPTIONS") {
          res.writeHead(204, headers);
          res.end();
          return;
        }
        if (req.method !== "POST") {
          res.writeHead(405, headers);
          res.end(JSON.stringify({ ok: false, error: "Method not allowed" }));
          return;
        }
        if (!isOwnerRequest(ctx, req)) {
          res.writeHead(403, headers);
          res.end(JSON.stringify({ ok: false, error: "Forbidden" }));
          return;
        }
        try {
          const body = await readJsonBody(req);
          const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
          if (!sessionId) {
            res.writeHead(400, headers);
            res.end(JSON.stringify({ ok: false, error: "Missing sessionId" }));
            return;
          }
          if (body.enabled) activeSessions.add(sessionId);
          else activeSessions.delete(sessionId);
          res.writeHead(200, headers);
          res.end(JSON.stringify({ ok: true, enabled: activeSessions.has(sessionId) }));
        } catch (err) {
          res.writeHead(400, headers);
          res.end(JSON.stringify({ ok: false, error: err?.message || "Bad request" }));
        }
      }
    }));

    disposers.push(ctx.webServer.register({
      kind: "exact",
      path: "/dsh-preview/regenerate",
      handler: async (req, res) => {
        const headers = corsHeaders(req);
        try {
          if (req.method === "OPTIONS") {
            res.writeHead(204, headers);
            res.end();
            return;
          }
          if (req.method !== "POST") {
            res.writeHead(405, headers);
            res.end(JSON.stringify({ ok: false, error: "Method not allowed" }));
            return;
          }
          if (!isOwnerRequest(ctx, req)) {
            res.writeHead(403, headers);
            res.end(JSON.stringify({ ok: false, error: "Forbidden" }));
            return;
          }
          const llm = getSvc(ctx, "llm");
          if (!llm || typeof llm.stream !== "function") {
            res.writeHead(503, headers);
            res.end(JSON.stringify({ ok: false, error: "当前主机未提供后台 LLM 流式服务" }));
            return;
          }
          let body;
          try {
            body = await readJsonBody(req);
          } catch (err) {
            res.writeHead(400, headers);
            res.end(JSON.stringify({ ok: false, error: err?.message || "Invalid JSON" }));
            return;
          }
          const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
          const brief = typeof body.brief === "string" ? body.brief.trim() : "";
          const directionText = typeof body.directionText === "string" ? body.directionText.trim() : "";
          const previousTitles = Array.isArray(body.previousTitles) ? body.previousTitles.slice(0, 6) : [];
          const keptTitles = Array.isArray(body.keptTitles) ? body.keptTitles.slice(0, 5) : [];
          const requestedCount = Number.isInteger(body.count) ? Math.max(1, Math.min(5, body.count)) : 3;

          const modelChoice = await resolveSessionModel(ctx, sessionId);
          if (!modelChoice) {
            res.writeHead(400, headers);
            res.end(JSON.stringify({ ok: false, error: "无法确定当前会话使用的模型" }));
            return;
          }

          const controller = new AbortController();
          req.on("close", () => {
            if (!res.writableEnded) controller.abort();
          });

          const promptLines = [
            brief ? `原始设计需求：${brief}` : "原始设计需求：延续刚才的页面主题。",
            keptTitles.length ? `用户已保留的方案（请不要重复生成，并确保新方案与它们在气质/配色/版式上形成明显互补）：${keptTitles.join(" / ")}` : "",
            previousTitles.length ? `上一批已否决的方案（请完全避开雷同风格）：${previousTitles.join(" / ")}` : "",
            directionText || `请跳出上一批思路，重新设计 ${requestedCount} 套视觉风格差异显著的全新方案。`,
            `请直接输出 ${requestedCount} 套完整的自包含 HTML 文档，每套严格使用 \`\`\`dsh-preview 方案标题 开头、\`\`\` 结尾，内联 CSS/JS，不依赖任何外部链接。`
          ].filter(Boolean);

          const request = {
            provider: modelChoice.provider,
            model: modelChoice.model,
            systemPrompt: `You are an expert UI/UX designer. Output ONLY ${requestedCount} complete self-contained HTML design option(s) fenced with \`\`\`dsh-preview <Title> and closed with \`\`\`. No external URLs, no tools.` + PREVIEW_CONTRACT,
            messages: [
              {
                id: randomUUID(),
                role: "user",
                source: { kind: "user" },
                content: [{ type: "text", text: promptLines.join("\n\n") }]
              }
            ],
            signal: controller.signal
          };

          const stream = llm.stream(request);
          let fullText = "";
          let streamErr = "";
          for await (const chunk of stream) {
            if (controller.signal.aborted) break;
            if (chunk?.type === "text-delta" && typeof chunk.text === "string") {
              fullText += chunk.text;
            } else if (chunk?.type === "text" && typeof chunk.text === "string") {
              fullText += chunk.text;
            } else if (chunk?.type === "finish" && chunk.reason?.kind === "error") {
              streamErr = chunk.reason?.failure?.message || "模型调用失败";
            }
          }
          const variants = extractVariantsFromText(fullText).slice(0, requestedCount);
          if (variants.length === 0) {
            res.writeHead(422, headers);
            res.end(JSON.stringify({ ok: false, error: streamErr || "模型未返回可解析的 HTML 方案，请再试一次" }));
            return;
          }
          for (const v of variants) {
            const refId = await persistVariantRef(v.title, v.html);
            if (refId) v.refId = refId;
          }
          res.writeHead(200, headers);
          res.end(JSON.stringify({ ok: true, variants }));
        } catch (err) {
          if (!res.writableEnded) {
            res.writeHead(500, headers);
            res.end(JSON.stringify({ ok: false, error: err?.message || String(err) }));
          }
        }
      }
    }));

    disposers.push(ctx.webServer.register({
      kind: "exact",
      path: "/dsh-preview/stage-ref",
      handler: async (req, res) => {
        const headers = corsHeaders(req);
        if (req.method === "OPTIONS") { res.writeHead(204, headers); res.end(); return; }
        if (req.method !== "POST") { res.writeHead(405, headers); res.end(JSON.stringify({ ok: false, error: "Method not allowed" })); return; }
        if (!isOwnerRequest(ctx, req)) { res.writeHead(403, headers); res.end(JSON.stringify({ ok: false, error: "Forbidden" })); return; }
        try {
          const body = await readJsonBody(req);
          const refId = await persistVariantRef(body.title, body.html);
          if (!refId) { res.writeHead(400, headers); res.end(JSON.stringify({ ok: false, error: "Invalid HTML payload" })); return; }
          res.writeHead(200, headers);
          res.end(JSON.stringify({ ok: true, refId }));
        } catch (err) {
          res.writeHead(400, headers);
          res.end(JSON.stringify({ ok: false, error: err?.message || "Bad request" }));
        }
      }
    }));
  }

  if (getSvc(ctx, "systemPrompt") || typeof ctx.on === "function") {
    disposers.push(ctx.on("system-prompt/assemble", async (_assembly, context, next) => {
      const assembly = await next();
      try {
        const sessionId = context?.agent?.session?.id;
        let shouldInject = Boolean(sessionId && activeSessions.has(sessionId));
        let latestUserText = "";
        const entries = context?.agent?.session?.entries;
        if (Array.isArray(entries)) {
          for (let i = entries.length - 1; i >= 0; i--) {
            const ev = entries[i]?.event ?? entries[i];
            if (!ev || ev.type !== "user/message") continue;
            const parts = ev.data?.content;
            if (Array.isArray(parts)) {
              latestUserText = parts.filter((p) => p && p.type === "text").map((p) => p.text).join("\n");
              if (latestUserText.includes(PREVIEW_MARKER)) shouldInject = true;
            }
            break;
          }
        }
        let result = assembly;
        if (shouldInject && result && Array.isArray(result.sections)) {
          const already = result.sections.some((s) => s && s.name === "dsh-design-preview:contract");
          result = {
            ...result,
            sections: already
              ? result.sections
              : [...result.sections, { name: "dsh-design-preview:contract", text: PREVIEW_CONTRACT, interpolate: false }],
            tools: []
          };
        }
        if (latestUserText && result && Array.isArray(result.sections)) {
          const refIds = [...new Set(Array.from(latestUserText.matchAll(PREVIEW_REF_RE), (m) => m[1]))].slice(0, 2);
          if (refIds.length > 0 && !result.sections.some((s) => s && s.name === "dsh-design-preview:selected-ref")) {
            const blocks = [];
            for (const refId of refIds) {
              const entry = await resolveVariantRef(refId);
              if (entry?.html) {
                blocks.push(`### Selected Preview Reference: ${entry.title} (${refId})\n\`\`\`html\n${entry.html}\n\`\`\``);
              }
            }
            if (blocks.length > 0) {
              result = {
                ...result,
                sections: [
                  ...result.sections,
                  {
                    name: "dsh-design-preview:selected-ref",
                    text: `\n\n[Selected Design Preview Reference HTML]\nThe user selected the following in-place regenerated preview option(s). Use this HTML/CSS as the exact visual reference when implementing into the project:\n\n${blocks.join("\n\n")}`,
                    interpolate: false
                  }
                ]
              };
            }
          }
        }
        return result;
      } catch {
        // Never block normal prompt assembly.
      }
      return assembly;
    }));
  }

  ctx.effect(() => () => {
    for (const d of disposers) {
      try { d?.(); } catch {}
    }
    activeSessions.clear();
  }, "dsh-design-preview: cleanup");
}
