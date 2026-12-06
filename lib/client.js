window.__ModuleLoader__.load({
	id: "dsh-design-preview",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

		const React = require("react");
		const ReactDOM = require("react-dom");
		const ReactDOMClient = require("react-dom/client");
		const h = React.createElement;

		function SvgIcon({ name, size = 13, filled = false }) {
			const common = {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.9,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				style: { display: "inline-block", flexShrink: 0, verticalAlign: "middle" },
				"aria-hidden": "true"
			};
			if (name === "pin") {
				return h("svg", { ...common, fill: filled ? "currentColor" : "none" },
					h("path", { d: "M12 17v5" }),
					h("path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" })
				);
			}
			if (name === "crosshair") {
				return h("svg", common,
					h("circle", { cx: 12, cy: 12, r: 7 }),
					h("line", { x1: 12, y1: 2, x2: 12, y2: 5 }),
					h("line", { x1: 12, y1: 19, x2: 12, y2: 22 }),
					h("line", { x1: 2, y1: 12, x2: 5, y2: 12 }),
					h("line", { x1: 19, y1: 12, x2: 22, y2: 12 }),
					h("circle", { cx: 12, cy: 12, r: 2, fill: "currentColor", stroke: "none" })
				);
			}
			if (name === "refresh") {
				return h("svg", common,
					h("path", { d: "M21 12a9 9 0 1 1-2.64-6.36" }),
					h("polyline", { points: "21 3 21 9 15 9" })
				);
			}
			if (name === "expand") {
				return h("svg", common,
					h("polyline", { points: "15 3 21 3 21 9" }),
					h("polyline", { points: "9 21 3 21 3 15" }),
					h("line", { x1: 21, y1: 3, x2: 14, y2: 10 }),
					h("line", { x1: 3, y1: 21, x2: 10, y2: 14 })
				);
			}
			if (name === "close") {
				return h("svg", common,
					h("line", { x1: 18, y1: 6, x2: 6, y2: 18 }),
					h("line", { x1: 6, y1: 6, x2: 18, y2: 18 })
				);
			}
			if (name === "check") {
				return h("svg", common,
					h("polyline", { points: "20 6 9 17 4 12" })
				);
			}
			if (name === "code") {
				return h("svg", common,
					h("polyline", { points: "16 18 22 12 16 6" }),
					h("polyline", { points: "8 6 2 12 8 18" })
				);
			}
			if (name === "layers") {
				return h("svg", common,
					h("polygon", { points: "12 2 2 7 12 12 22 7 12 2" }),
					h("polyline", { points: "2 17 12 22 22 17" }),
					h("polyline", { points: "2 12 12 17 22 12" })
				);
			}
			return null;
		}

		const PREVIEW_STAGE_PREFIX = "[DSH DESIGN PREVIEW v1]";
		const PREVIEW_STAGE_GUIDANCE = "This is the design-preview stage. Work from the brief and context without changing project files. Produce three visually distinct, responsive, usable design options for the same brief. Each option must be a complete, compact, self-contained HTML document with inline styles and any necessary inline JavaScript. Do not rely on external URLs, dependencies or APIs. Output each document in its own fenced code block, using the exact opening line dsh-preview followed by a short option title, for example: ```dsh-preview 方案 A. Finish each with the ordinary closing fence. Do not put any of the documents inside another fence. Wait for the user's selection before implementing anything in the real project.";
		const MAX_VARIANT_LENGTH = 600000;
		const MAX_SOURCE_PREVIEW_CHARS = 120000;
		const STYLE_ID = "dsh-design-preview-plugin-styles-v7";

		const QUICK_STYLE_CHIPS = [
			{ id: "palette", label: "配色更高级", prompt: "整体配色调整得更克制高级，增强主次层次对比" },
			{ id: "cta", label: "主按钮更突出", prompt: "把核心主操作按钮做得更醒目，强化视觉引导与悬停反馈" },
			{ id: "spacing", label: "增加留白", prompt: "加大模块与段落之间的留白呼吸感，排版更舒展" },
			{ id: "type", label: "强化字号层级", prompt: "拉大主标题与正文的字号和字重反差，让重点一目了然" },
			{ id: "radius", label: "圆角更柔和", prompt: "卡片和按钮使用更柔和的圆角与细腻边框阴影" },
			{ id: "dark", label: "切换暗色质感", prompt: "调整为高级暗色主题，背景深邃、文字对比清晰" },
			{ id: "light", label: "切换浅色通透", prompt: "调整为通透明亮的浅色主题，整体干净轻盈" },
			{ id: "motion", label: "增加微交互", prompt: "为按钮、卡片和入场增加克制顺滑的过渡微动效" }
		];

		const RETRY_DIRECTIONS = [
			{ id: "bold", title: "更大胆前卫", desc: "强对比撞色、打破常规网格、超大视觉标题", prompt: "整体方向改为【更大胆前卫】：强化色彩与排版反差、打破常规布局、更有视觉冲击力与记忆点。" },
			{ id: "minimal", title: "更极简克制", desc: "大面积留白、瑞士排版、去掉多余装饰", prompt: "整体方向改为【更极简克制】：大幅增加留白、精简视觉元素、采用干净利落的排版与克制配色。" },
			{ id: "editorial", title: "更精致高级", desc: "杂志编辑感、细腻材质光影、优雅比例", prompt: "整体方向改为【更精致高级】：营造杂志编辑感与轻奢质感、细腻的细线/材质/光影层次与优雅字体搭配。" },
			{ id: "warm", title: "更温暖亲和", desc: "柔和暖色调、圆润卡片、轻松舒适氛围", prompt: "整体方向改为【更温暖亲和】：使用温暖自然的色调、圆润友好的组件形态与舒适的阅读体验。" },
			{ id: "dark-tech", title: "深色科技感", desc: "暗黑底色、玻璃拟态、精致微光点缀", prompt: "整体方向改为【深色科技感】：采用深邃暗黑主题、微光边界、玻璃拟态层次与高质感现代无衬线排版。" },
			{ id: "playful", title: "活泼年轻感", desc: "明快节奏、灵动卡片层次、现代活力", prompt: "整体方向改为【活泼年轻感】：色彩更明快有活力、卡片层次更灵动、交互细节更轻快有趣。" }
		];

		const LAYOUT_MODES = [
			{ id: "bento", label: "主次精选" },
			{ id: "split", label: "并排对比" },
			{ id: "stage", label: "舞台聚焦" },
			{ id: "grid", label: "多列画廊" }
		];

		const previewModes = new Map();
		const previewModeListeners = new Set();

		function getPreviewEnabled(sessionId) {
			if (!sessionId) return false;
			if (previewModes.has(sessionId)) return previewModes.get(sessionId);
			try {
				return localStorage.getItem("dsh.preview-mode." + sessionId) === "1";
			} catch {
				return false;
			}
		}

		async function resolveApiBase() {
			let base = location.origin.replace(/\/+$/, "");
			if (location.protocol === "dsh-app:" && window.dshDesktopBoot?.ready) {
				try {
					const boot = await window.dshDesktopBoot.ready();
					if (boot?.streamBaseUrl) base = boot.streamBaseUrl.replace(/\/+$/, "");
				} catch {
					// fallback
				}
			}
			return base;
		}

		async function postPluginApi(path, payload, signal) {
			const init = {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				signal,
				body: JSON.stringify(payload)
			};
			// In Electron (dsh-app://app/), main.js forwardWebRequest relays relative paths with owner cookie and zero CORS.
			return await fetch(path, init);
		}

		async function syncServerPreviewMode(sessionId, enabled) {
			if (!sessionId) return;
			try {
				await postPluginApi("/dsh-preview/mode", { sessionId, enabled: Boolean(enabled) });
			} catch {
				// Best-effort sync; local storage still holds state.
			}
		}

		async function requestInPlaceRegenerate({ sessionId, brief, directionText, previousTitles, keptTitles, count, signal }) {
			const res = await postPluginApi("/dsh-preview/regenerate", { sessionId, brief, directionText, previousTitles, keptTitles, count }, signal);
			const raw = await res.text();
			let data = null;
			try { data = JSON.parse(raw); } catch {}
			if (!res.ok || !data?.ok || !Array.isArray(data.variants) || data.variants.length === 0) {
				const hint = data?.error || ("HTTP " + res.status + (raw.trimStart().startsWith("<") ? "（服务端路由未就绪，请重启一次 DSH）" : ""));
				throw new Error(hint);
			}
			return data.variants.map((v) => ({ ...v, isInPlace: true }));
		}

		function variantKeyOf(v) {
			return (v?.fingerprint || v?.title || "").slice(0, 80);
		}

		// Shared per-round in-place regenerated batches so inline stage and modal stay in sync
		const EMPTY_BATCHES = Object.freeze([]);
		const extraBatchesByRound = new Map();
		const batchListeners = new Set();

		function getExtraBatches(roundId) {
			return extraBatchesByRound.get(roundId) || EMPTY_BATCHES;
		}

		function appendExtraBatch(roundId, batch) {
			const prev = extraBatchesByRound.get(roundId) || EMPTY_BATCHES;
			extraBatchesByRound.set(roundId, [...prev, batch]);
			for (const l of batchListeners) l();
		}

		function subscribeBatches(listener) {
			batchListeners.add(listener);
			return () => batchListeners.delete(listener);
		}

		function setPreviewEnabled(sessionId, enabled) {
			if (!sessionId) return;
			previewModes.set(sessionId, enabled);
			try {
				const key = "dsh.preview-mode." + sessionId;
				if (enabled) localStorage.setItem(key, "1");
				else localStorage.removeItem(key);
			} catch {
				// ignore storage errors
			}
			void syncServerPreviewMode(sessionId, enabled);
			for (const listener of previewModeListeners) listener();
		}

		function subscribePreviewMode(listener) {
			previewModeListeners.add(listener);
			return () => previewModeListeners.delete(listener);
		}

		// Global modal & session action bridge
		const modalListeners = new Set();
		const sessionActions = new Map();
		let modalState = {
			open: false,
			sessionId: null,
			round: null,
			selectedIndex: 0,
			initialPickMode: false
		};

		function notifyModal() {
			for (const listener of modalListeners) listener();
		}

		function subscribeModal(listener) {
			modalListeners.add(listener);
			return () => modalListeners.delete(listener);
		}

		function getModalState() {
			return modalState;
		}

		function openPreviewModal(sessionId, round, selectedIndex = 0, initialPickMode = false) {
			modalState = {
				open: true,
				sessionId,
				round,
				selectedIndex: Math.max(0, Math.min(selectedIndex, (round?.variants?.length || 1) - 1)),
				initialPickMode: Boolean(initialPickMode)
			};
			notifyModal();
		}

		function closePreviewModal() {
			if (!modalState.open) return;
			modalState = { ...modalState, open: false, initialPickMode: false };
			notifyModal();
		}

		function submitPromptForSession(sessionId, text, options = {}) {
			const actions = sessionActions.get(sessionId);
			if (!actions) return false;
			if (typeof options.previewMode === "boolean") {
				setPreviewEnabled(sessionId, options.previewMode);
				// Also sync legacy app.asar button if present so sendSession reads the right toggle.
				syncLegacyPreviewButton(options.previewMode);
			}
			const finalText = options.append && actions.getDraft && actions.getDraft().trim()
				? actions.getDraft() + "\n\n" + text
				: text;
			actions.setDraft(finalText);
			if (options.sendNow && typeof actions.submit === "function") {
				window.setTimeout(() => {
					try {
						actions.submit();
					} catch {
						// fallback: user can press Enter
					}
				}, 30);
			}
			return true;
		}

		function syncLegacyPreviewButton(desired) {
			try {
				const buttons = document.querySelectorAll('button[aria-pressed]');
				for (const btn of buttons) {
					if (btn.dataset.dshPreviewPlugin === "1") continue;
					const label = (btn.textContent || "").trim();
					if (label === "预览模式" || label === "Preview mode") {
						const current = btn.getAttribute("aria-pressed") === "true";
						if (current !== desired) btn.click();
					}
				}
			} catch {
				// ignore
			}
		}

		function previewText(content) {
			if (!Array.isArray(content)) return "";
			return content.filter((part) => part && part.type === "text").map((part) => part.text).join("\n");
		}

		function normalizeSnippet(text) {
			return String(text || "").replace(/\s+/g, " ").trim().slice(0, 140);
		}

		function extractVariantsFromMarkdown(markdown) {
			const variants = [];
			const closedRegex = /^```dsh-preview[ \t]+([^\r\n]+)\r?\n([\s\S]*?)^```[ \t]*(?:\r?$)/gm;
			let lastEnd = 0;
			let match;
			while ((match = closedRegex.exec(markdown)) !== null) {
				lastEnd = closedRegex.lastIndex;
				const title = match[1].trim().slice(0, 80);
				const body = match[2].trim();
				if (!/^\s*(?:<!doctype\s+html\b|<html\b)/i.test(body) || body.length > MAX_VARIANT_LENGTH) continue;
				variants.push({
					title,
					html: body,
					bytes: body.length,
					fingerprint: normalizeSnippet(body),
					streaming: false
				});
			}
			let streamingVariant = null;
			const tail = markdown.slice(lastEnd);
			const openMatch = /^```dsh-preview[ \t]+([^\r\n]+)\r?\n([\s\S]*)$/m.exec(tail);
			if (openMatch) {
				const body = openMatch[2].trim();
				streamingVariant = {
					title: openMatch[1].trim().slice(0, 80),
					html: body,
					bytes: body.length,
					fingerprint: normalizeSnippet(body),
					streaming: true
				};
			}
			return { variants, streamingVariant };
		}

		function extractPreviewRounds(snapshot) {
			if (!snapshot?.entries || !Array.isArray(snapshot.entries)) return [];
			const rounds = [];
			let current = null;

			for (let i = 0; i < snapshot.entries.length; i++) {
				const event = snapshot.entries[i]?.event;
				if (!event) continue;
				if (event.type === "user/message" && event.data?.source?.kind === "user") {
					if (current && (current.variants.length > 0 || current.streamingVariant)) {
						rounds.push(current);
					}
					const text = previewText(event.data.content);
					const cleanBrief = text.split("\n\n" + PREVIEW_STAGE_PREFIX + "\n", 1)[0].trim();
					current = {
						id: "round-" + event.seq,
						trigger: event.seq,
						brief: cleanBrief,
						isPreviewPrompt: text.includes(PREVIEW_STAGE_PREFIX),
						ready: false,
						rawText: "",
						variants: [],
						streamingVariant: null
					};
					continue;
				}
				if (event.type === "assistant/message" && event.surfaceOp === "append" && !event.data?.interrupted) {
					const chunk = previewText(event.data?.message?.content);
					if (!current) {
						current = {
							id: "round-" + event.seq,
							trigger: event.seq,
							brief: "",
							isPreviewPrompt: false,
							ready: false,
							rawText: "",
							variants: [],
							streamingVariant: null
						};
					}
					current.rawText += (current.rawText ? "\n" : "") + chunk;
					const parsed = extractVariantsFromMarkdown(current.rawText);
					current.variants = parsed.variants;
					current.streamingVariant = parsed.streamingVariant;
					continue;
				}
				if (event.type === "turn/end" && current) {
					current.ready = true;
				}
			}
			if (current && (current.variants.length > 0 || current.streamingVariant)) {
				rounds.push(current);
			}
			return rounds;
		}

		// Safe sandboxed iframe HTML builder with caching, scrollbar polish, and element picker bridge
		const frameHtmlCache = new Map();

		function buildFrameHtml(rawHtml, options = {}) {
			const interactive = Boolean(options.interactive);
			const cacheKey = (interactive ? "1:" : "0:") + rawHtml.length + ":" + rawHtml.slice(0, 96) + ":" + rawHtml.slice(-64);
			if (frameHtmlCache.has(cacheKey)) return frameHtmlCache.get(cacheKey);

			const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; base-uri 'none'; form-action 'none'; object-src 'none'";
			const doc = new DOMParser().parseFromString(rawHtml, "text/html");
			for (const el of doc.querySelectorAll("base, meta[http-equiv='refresh' i], iframe, object, embed")) el.remove();

			const csp = doc.createElement("meta");
			csp.httpEquiv = "Content-Security-Policy";
			csp.content = policy;
			doc.head.prepend(csp);

			const polishStyle = doc.createElement("style");
			polishStyle.textContent = interactive
				? `
					html, body { scrollbar-width: thin; scrollbar-color: rgba(128,136,154,0.45) transparent; }
					::-webkit-scrollbar { width: 6px; height: 6px; }
					::-webkit-scrollbar-track { background: transparent; }
					::-webkit-scrollbar-thumb { background: rgba(128,136,154,0.38); border-radius: 999px; }
					::-webkit-scrollbar-thumb:hover { background: rgba(128,136,154,0.62); }
					#__dsh_pick_box { position: fixed; pointer-events: none; z-index: 2147483646; border: 2px solid #5b8cff; background: rgba(91,140,255,0.14); border-radius: 6px; box-shadow: 0 0 0 1px rgba(255,255,255,0.65) inset, 0 6px 18px rgba(32,74,180,0.22); transition: all 60ms ease-out; display: none; }
					#__dsh_pick_tag { position: fixed; pointer-events: none; z-index: 2147483647; background: #141925; color: #f5f7ff; border: 1px solid rgba(91,140,255,0.55); font: 600 11px/1.2 system-ui, -apple-system, sans-serif; padding: 4px 8px; border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.35); white-space: nowrap; max-width: 260px; overflow: hidden; text-overflow: ellipsis; display: none; }
				`
				: `
					html, body { overflow: hidden !important; pointer-events: none !important; user-select: none !important; }
					::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
				`;
			doc.head.appendChild(polishStyle);

			if (interactive) {
				const pickerScript = doc.createElement("script");
				pickerScript.textContent = `(function(){
					var active = false;
					var box = document.createElement('div'); box.id = '__dsh_pick_box';
					var tag = document.createElement('div'); tag.id = '__dsh_pick_tag';
					function ensure(){ if (!box.parentNode && document.body) { document.body.appendChild(box); document.body.appendChild(tag); } }
					function selectorOf(el){
						if (!el || el.nodeType !== 1) return '';
						if (el.id) return '#' + el.id;
						var s = el.tagName.toLowerCase();
						if (el.classList && el.classList.length) {
							var cls = Array.prototype.slice.call(el.classList, 0, 2).join('.');
							if (cls) s += '.' + cls;
						}
						return s;
					}
					function roleLabel(el){
						var t = (el.tagName || '').toLowerCase();
						if (t === 'button' || (t === 'a' && /btn|button/i.test(el.className || ''))) return '按钮';
						if (t === 'a') return '链接';
						if (/^h[1-6]$/.test(t)) return '标题';
						if (t === 'img' || t === 'svg') return '图像';
						if (t === 'input' || t === 'textarea' || t === 'select') return '输入框';
						if (t === 'nav' || t === 'header') return '导航栏';
						if (t === 'footer') return '页脚';
						if (t === 'p' || t === 'span') return '文案';
						return '区块';
					}
					function textOf(el){
						return String(el.innerText || el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('alt') || '').replace(/\\s+/g, ' ').trim().slice(0, 28);
					}
					function hide(){ box.style.display = 'none'; tag.style.display = 'none'; }
					window.addEventListener('message', function(e){
						if (!e.data || e.data.type !== 'dsh-preview-pick-mode') return;
						active = !!e.data.enabled;
						document.documentElement.style.cursor = active ? 'crosshair' : '';
						if (!active) hide();
					});
					document.addEventListener('mousemove', function(e){
						if (!active) return;
						var el = document.elementFromPoint(e.clientX, e.clientY);
						if (!el || el === box || el === tag || el === document.documentElement || el === document.body) { hide(); return; }
						ensure();
						var r = el.getBoundingClientRect();
						box.style.display = 'block';
						box.style.left = r.left + 'px';
						box.style.top = r.top + 'px';
						box.style.width = Math.max(4, r.width) + 'px';
						box.style.height = Math.max(4, r.height) + 'px';
						var txt = textOf(el);
						tag.textContent = roleLabel(el) + (txt ? ' · ' + txt : '') + ' (' + selectorOf(el) + ')';
						tag.style.display = 'block';
						var top = r.top >= 30 ? r.top - 28 : Math.min(window.innerHeight - 28, r.bottom + 6);
						tag.style.left = Math.max(6, Math.min(window.innerWidth - 220, r.left)) + 'px';
						tag.style.top = Math.max(6, top) + 'px';
					}, true);
					document.addEventListener('mouseleave', hide, true);
					document.addEventListener('click', function(e){
						if (!active) return;
						var el = document.elementFromPoint(e.clientX, e.clientY);
						if (!el || el === box || el === tag || el === document.documentElement || el === document.body) return;
						e.preventDefault();
						e.stopPropagation();
						var cs = window.getComputedStyle(el);
						window.parent.postMessage({
							type: 'dsh-preview-element-picked',
							payload: {
								role: roleLabel(el),
								tag: el.tagName.toLowerCase(),
								selector: selectorOf(el),
								text: textOf(el),
								styleHint: [cs.fontSize, cs.color, cs.backgroundColor].filter(Boolean).join(' / ')
							}
						}, '*');
					}, true);
				})();`;
				doc.body.appendChild(pickerScript);
			}

			const result = "<!doctype html>" + doc.documentElement.outerHTML;
			if (frameHtmlCache.size > 48) {
				const firstKey = frameHtmlCache.keys().next().value;
				frameHtmlCache.delete(firstKey);
			}
			frameHtmlCache.set(cacheKey, result);
			return result;
		}

		function ensureStyles() {
			for (const oldId of ["dsh-design-preview-plugin-styles", "dsh-design-preview-plugin-styles-v2", "dsh-design-preview-plugin-styles-v3", "dsh-design-preview-plugin-styles-v4", "dsh-design-preview-plugin-styles-v5", "dsh-design-preview-plugin-styles-v6"]) {
				const old = document.getElementById(oldId);
				if (old) old.remove();
			}
			if (document.getElementById(STYLE_ID)) return;
			const style = document.createElement("style");
			style.id = STYLE_ID;
			style.textContent = `
				.dsh-dp-gallery {
					margin: 14px 0 18px;
					position: relative;
					width: 100%;
					max-width: 100%;
					min-width: 0;
					font-family: inherit;
				}
				.dsh-dp-stage {
					position: relative;
					width: 100%;
					height: 340px;
					max-height: 46vh;
					display: flex;
					align-items: center;
					justify-content: center;
					overflow: hidden;
					user-select: none;
					contain: layout style;
				}
				.dsh-dp-slide {
					position: absolute;
					top: 50%;
					left: 50%;
					width: 74%;
					height: 92%;
					border-radius: 15px;
					overflow: hidden;
					background: var(--dsw-alias-bg-layer-1, #12151e);
					border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.22));
					box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16);
					transform-origin: center center;
					transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1),
						opacity 300ms ease,
						filter 300ms ease,
						border-color 180ms ease,
						box-shadow 220ms ease;
					cursor: pointer;
				}
				.dsh-dp-slide.is-single {
					width: min(100%, 720px);
					height: 96%;
					transform: translate(-50%, -50%) scale(1);
					z-index: 3;
					opacity: 1;
				}
				.dsh-dp-slide.is-center {
					transform: translate(-50%, -50%) scale(1);
					z-index: 4;
					opacity: 1;
					border-color: var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
					box-shadow: 0 16px 40px rgba(0, 0, 0, 0.2);
				}
				.dsh-dp-slide.is-center:hover {
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 72%, transparent);
					box-shadow: 0 18px 46px rgba(0, 0, 0, 0.24), 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 26%, transparent);
				}
				.dsh-dp-slide.is-left {
					transform: translate(-112%, -50%) scale(0.84);
					z-index: 2;
					opacity: 0.68;
					filter: saturate(0.9);
				}
				.dsh-dp-slide.is-left:hover {
					transform: translate(-108%, -50%) scale(0.87);
					opacity: 0.94;
					filter: saturate(1);
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 52%, transparent);
				}
				.dsh-dp-slide.is-right {
					transform: translate(12%, -50%) scale(0.84);
					z-index: 2;
					opacity: 0.68;
					filter: saturate(0.9);
				}
				.dsh-dp-slide.is-right:hover {
					transform: translate(8%, -50%) scale(0.87);
					opacity: 0.94;
					filter: saturate(1);
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 52%, transparent);
				}
				.dsh-dp-slide.is-hidden {
					transform: translate(-50%, -50%) scale(0.74);
					z-index: 0;
					opacity: 0;
					pointer-events: none;
				}
				@media (max-width: 680px) {
					.dsh-dp-stage { height: 260px; }
					.dsh-dp-slide { width: 84%; }
					.dsh-dp-slide.is-left { transform: translate(-122%, -50%) scale(0.84); }
					.dsh-dp-slide.is-right { transform: translate(22%, -50%) scale(0.84); }
				}
				.dsh-dp-slide-viewport {
					position: relative;
					width: 100%;
					height: 100%;
					overflow: hidden;
					background: var(--dsw-alias-bg-layer-2, #12151e);
				}
				.dsh-dp-peek-hint {
					position: absolute;
					inset: 0;
					z-index: 3;
					display: flex;
					align-items: center;
					padding: 14px;
					background: linear-gradient(90deg, rgba(10,12,18,0.28), rgba(10,12,18,0.06));
					opacity: 0;
					transition: opacity 160ms ease;
					pointer-events: none;
				}
				.dsh-dp-slide.is-left .dsh-dp-peek-hint { justify-content: flex-end; }
				.dsh-dp-slide.is-right .dsh-dp-peek-hint { justify-content: flex-start; }
				.dsh-dp-slide.is-left:hover .dsh-dp-peek-hint,
				.dsh-dp-slide.is-right:hover .dsh-dp-peek-hint { opacity: 1; }
				.dsh-dp-peek-pill {
					display: inline-flex;
					align-items: center;
					gap: 5px;
					padding: 5px 10px;
					border-radius: 999px;
					background: color-mix(in srgb, var(--dsw-alias-bg-overlay, #161a24) 90%, transparent);
					border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.25));
					color: var(--dsw-alias-label-primary, #f3f6fc);
					font-size: 11.5px;
					font-weight: 500;
					backdrop-filter: blur(8px);
					max-width: 150px;
					overflow: hidden;
					text-overflow: ellipsis;
					white-space: nowrap;
				}
				.dsh-dp-center-hover {
					position: absolute;
					inset: 0;
					z-index: 3;
					background: linear-gradient(180deg, rgba(0,0,0,0) 64%, rgba(0,0,0,0.42) 100%);
					opacity: 0;
					transition: opacity 160ms ease;
					display: flex;
					align-items: flex-end;
					justify-content: space-between;
					padding: 12px 14px;
					gap: 8px;
				}
				.dsh-dp-slide.is-center:hover .dsh-dp-center-hover,
				.dsh-dp-slide.is-single:hover .dsh-dp-center-hover { opacity: 1; }
				.dsh-dp-dock {
					margin-top: 10px;
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 10px;
					flex-wrap: wrap;
					position: relative;
				}
				.dsh-dp-pills {
					display: flex;
					align-items: center;
					gap: 6px;
					flex-wrap: wrap;
				}
				.dsh-dp-pill {
					display: inline-flex;
					align-items: center;
					gap: 5px;
					border: 1px solid transparent;
					background: transparent;
					color: var(--dsw-alias-label-secondary, #6b7280);
					font-size: 12px;
					font-weight: 500;
					padding: 5px 11px;
					border-radius: 999px;
					cursor: pointer;
					transition: all 150ms ease;
					max-width: 220px;
					overflow: hidden;
					text-overflow: ellipsis;
					white-space: nowrap;
				}
				.dsh-dp-pill:hover {
					color: var(--dsw-alias-label-primary);
					background: var(--dsw-alias-bg-layer-2);
				}
				.dsh-dp-pill.is-active {
					color: var(--dsw-alias-label-primary);
					background: var(--dsw-alias-bg-layer-2);
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 42%, var(--dsw-alias-border-l2));
					box-shadow: 0 1px 6px rgba(0, 0, 0, 0.08);
				}
				.dsh-dp-toolbar {
					display: flex;
					align-items: center;
					gap: 6px;
					flex-wrap: wrap;
					position: relative;
				}
				.dsh-dp-seg {
					display: inline-flex;
					background: var(--dsw-alias-bg-layer-2);
					border: 1px solid var(--dsw-alias-border-l1);
					border-radius: 9px;
					padding: 2px;
					gap: 2px;
				}
				.dsh-dp-seg-btn {
					border: 0;
					background: transparent;
					color: var(--dsw-alias-label-secondary);
					font-size: 11.5px;
					padding: 4px 9px;
					border-radius: 7px;
					cursor: pointer;
					transition: all 140ms ease;
					white-space: nowrap;
				}
				.dsh-dp-seg-btn:hover { color: var(--dsw-alias-label-primary); }
				.dsh-dp-seg-btn.is-active {
					background: var(--dsw-alias-bg-base);
					color: var(--dsw-alias-label-primary);
					font-weight: 600;
					box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
				}
				.dsh-dp-btn {
					display: inline-flex;
					align-items: center;
					justify-content: center;
					gap: 5px;
					border-radius: 9px;
					border: 1px solid var(--dsw-alias-border-l2);
					background: var(--dsw-alias-bg-base);
					color: var(--dsw-alias-label-primary);
					font-size: 12px;
					font-weight: 500;
					padding: 5px 10px;
					cursor: pointer;
					transition: all 150ms ease;
					white-space: nowrap;
				}
				.dsh-dp-btn:hover {
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 55%, var(--dsw-alias-border-l2));
					background: var(--dsw-alias-bg-layer-2);
					transform: translateY(-0.5px);
				}
				.dsh-dp-btn-ghost {
					border-color: transparent;
					background: transparent;
					color: var(--dsw-alias-label-secondary);
					padding: 5px 9px;
					border-radius: 999px;
				}
				.dsh-dp-btn-ghost:hover {
					color: var(--dsw-alias-label-primary);
					background: var(--dsw-alias-bg-layer-2);
					border-color: var(--dsw-alias-border-l1);
				}
				.dsh-dp-btn-primary {
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 80%, transparent);
					background: var(--dsw-alias-brand-primary, #4c7dff);
					color: #ffffff;
					box-shadow: 0 3px 10px color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 28%, transparent);
				}
				.dsh-dp-btn-primary:hover {
					filter: brightness(1.06);
					border-color: var(--dsw-alias-brand-primary, #4c7dff);
					background: var(--dsw-alias-brand-primary, #4c7dff);
					color: #ffffff;
				}
				.dsh-dp-btn-accent {
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 38%, transparent);
					background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 12%, transparent);
					color: var(--dsw-alias-brand-primary, #4c7dff);
				}
				.dsh-dp-btn-accent:hover {
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 60%, transparent);
					background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 18%, transparent);
				}
				.dsh-dp-streaming-card {
					display: flex;
					flex-direction: column;
					align-items: center;
					justify-content: center;
					gap: 10px;
					padding: 20px;
					height: 100%;
					min-height: 168px;
					color: var(--dsw-alias-label-secondary);
					background: var(--dsw-alias-bg-layer-2);
				}
				.dsh-dp-pulse {
					width: 34px;
					height: 34px;
					border-radius: 50%;
					border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 24%, transparent);
					border-top-color: var(--dsw-alias-brand-primary, #4c7dff);
					animation: dsh-dp-spin 900ms linear infinite;
				}
				@keyframes dsh-dp-spin { to { transform: rotate(360deg); } }
				.dsh-dp-loading-veil {
					position: absolute;
					inset: 0;
					z-index: 20;
					border-radius: 15px;
					background: color-mix(in srgb, var(--dsw-alias-bg-base, #11141c) 82%, transparent);
					backdrop-filter: blur(8px);
					display: flex;
					flex-direction: column;
					align-items: center;
					justify-content: center;
					gap: 10px;
					color: var(--dsw-alias-label-primary);
					text-align: center;
					padding: 18px;
				}
				.dsh-dp-batch-bar {
					display: inline-flex;
					align-items: center;
					gap: 4px;
					margin-right: 4px;
				}
				.dsh-dp-batch-tag {
					border: 1px solid var(--dsw-alias-border-l2);
					background: transparent;
					color: var(--dsw-alias-label-secondary);
					border-radius: 999px;
					padding: 2px 8px;
					font-size: 11px;
					cursor: pointer;
					transition: all 140ms ease;
				}
				.dsh-dp-batch-tag.is-active {
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 50%, transparent);
					background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 14%, transparent);
					color: var(--dsw-alias-brand-primary, #4c7dff);
				}
				.dsh-dp-pin-badge {
					position: absolute;
					top: 10px;
					right: 10px;
					z-index: 4;
					display: inline-flex;
					align-items: center;
					gap: 4px;
					padding: 3px 9px;
					border-radius: 999px;
					background: color-mix(in srgb, var(--dsw-alias-bg-overlay, #181c24) 88%, #f59e0b 12%);
					border: 1px solid rgba(217, 119, 6, 0.55);
					color: #d97706;
					font-size: 11px;
					font-weight: 600;
					backdrop-filter: blur(8px);
					pointer-events: none;
				}
				.dsh-dp-btn-pinned {
					border-color: rgba(217, 119, 6, 0.55);
					background: rgba(245, 158, 11, 0.14);
					color: #d97706;
				}
				.dsh-dp-pill.is-pinned {
					border-color: rgba(217, 119, 6, 0.45);
				}
				.dsh-dp-error-bar {
					margin-top: 8px;
					padding: 7px 11px;
					border-radius: 10px;
					background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 10%, var(--dsw-alias-bg-base));
					border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 36%, transparent);
					color: var(--dsw-alias-state-error-primary, #dc2626);
					font-size: 12px;
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 8px;
				}

				/* Retry popover */
				.dsh-dp-popover {
					position: absolute;
					bottom: calc(100% + 10px);
					left: 0;
					right: auto;
					width: min(400px, 100%);
					max-width: 100%;
					box-sizing: border-box;
					background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base));
					border: 1px solid var(--dsw-alias-border-l2);
					border-radius: 14px;
					padding: 12px;
					box-shadow: 0 14px 38px rgba(0, 0, 0, 0.18);
					z-index: 40;
				}
				.dsh-dp-modal .dsh-dp-popover {
					left: auto;
					right: 0;
					bottom: auto;
					top: calc(100% + 8px);
					width: min(380px, 86vw);
				}
				.dsh-dp-retry-grid {
					display: grid;
					grid-template-columns: repeat(2, minmax(0, 1fr));
					gap: 7px;
					margin: 8px 0 10px;
				}
				.dsh-dp-retry-tile {
					text-align: left;
					padding: 8px 9px;
					border-radius: 10px;
					border: 1px solid var(--dsw-alias-border-l1);
					background: var(--dsw-alias-bg-layer-2);
					cursor: pointer;
					transition: all 140ms ease;
				}
				.dsh-dp-retry-tile:hover {
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 58%, transparent);
					background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 10%, var(--dsw-alias-bg-layer-2));
				}
				.dsh-dp-retry-tile-t { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
				.dsh-dp-retry-tile-d { font-size: 10.5px; color: var(--dsw-alias-label-secondary); margin-top: 2px; line-height: 1.35; }

				/* Lightbox Modal */
				.dsh-dp-backdrop {
					position: fixed;
					inset: 0;
					z-index: 99990;
					background: rgba(15, 23, 42, 0.42);
					backdrop-filter: blur(8px);
					display: flex;
					align-items: center;
					justify-content: center;
					padding: 18px;
					animation: dsh-dp-fade 160ms ease-out;
				}
				@keyframes dsh-dp-fade { from { opacity: 0; } to { opacity: 1; } }
				.dsh-dp-modal {
					width: min(1320px, 95vw);
					height: min(860px, 92vh);
					border-radius: 18px;
					border: 1px solid var(--dsw-alias-border-l2);
					background: var(--dsw-alias-bg-base);
					color: var(--dsw-alias-label-primary);
					box-shadow: 0 24px 64px rgba(0, 0, 0, 0.28);
					display: grid;
					grid-template-rows: auto minmax(0, 1fr);
					overflow: hidden;
				}
				.dsh-dp-modal-top {
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 10px;
					flex-wrap: wrap;
					padding: 12px 16px;
					border-bottom: 1px solid var(--dsw-alias-border-l1);
					background: var(--dsw-alias-bg-layer-1);
				}
				.dsh-dp-modal-body {
					display: grid;
					grid-template-columns: minmax(0, 1fr) 360px;
					min-height: 0;
				}
				@media (max-width: 960px) {
					.dsh-dp-modal-body { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) 300px; }
				}
				.dsh-dp-canvas {
					position: relative;
					min-height: 0;
					padding: 18px;
					display: flex;
					align-items: center;
					justify-content: center;
					overflow: auto;
					background-color: var(--dsw-alias-bg-layer-2);
					background-image: radial-gradient(color-mix(in srgb, var(--dsw-alias-label-secondary) 22%, transparent) 1px, transparent 1px);
					background-size: 18px 18px;
				}
				.dsh-dp-device-shell {
					display: flex;
					flex-direction: column;
					height: 100%;
					max-height: 100%;
					background: var(--dsw-alias-bg-base);
					border: 1px solid var(--dsw-alias-border-l2);
					box-shadow: 0 14px 36px rgba(0, 0, 0, 0.16);
					overflow: hidden;
					transition: width 220ms cubic-bezier(0.2, 0.8, 0.2, 1), border-radius 220ms ease;
				}
				.dsh-dp-device-shell.is-desktop { width: 100%; border-radius: 12px; }
				.dsh-dp-device-shell.is-tablet { width: min(768px, 100%); border-radius: 18px; }
				.dsh-dp-device-shell.is-mobile { width: min(390px, 100%); border-radius: 28px; border-width: 6px; border-color: var(--dsw-alias-border-l2); }
				.dsh-dp-browser-bar {
					display: flex;
					align-items: center;
					justify-content: space-between;
					padding: 8px 12px;
					background: var(--dsw-alias-bg-layer-1);
					border-bottom: 1px solid var(--dsw-alias-border-l1);
					font-size: 11.5px;
					color: var(--dsw-alias-label-secondary);
					flex-shrink: 0;
				}
				.dsh-dp-dots { display: flex; gap: 6px; }
				.dsh-dp-dot { width: 9px; height: 9px; border-radius: 50%; }
				.dsh-dp-side {
					display: flex;
					flex-direction: column;
					min-height: 0;
					border-left: 1px solid var(--dsw-alias-border-l1);
					background: var(--dsw-alias-bg-layer-1);
				}
				.dsh-dp-side-scroll {
					flex: 1 1 auto;
					min-height: 0;
					overflow-y: auto;
					padding: 14px;
					display: flex;
					flex-direction: column;
					gap: 14px;
				}
				.dsh-dp-section-label {
					font-size: 11.5px;
					font-weight: 600;
					letter-spacing: 0.02em;
					color: var(--dsw-alias-label-secondary);
					margin-bottom: 6px;
					display: flex;
					align-items: center;
					justify-content: space-between;
				}
				.dsh-dp-chips {
					display: flex;
					flex-wrap: wrap;
					gap: 6px;
				}
				.dsh-dp-chip {
					display: inline-flex;
					align-items: center;
					gap: 4px;
					border: 1px solid var(--dsw-alias-border-l2);
					background: var(--dsw-alias-bg-base);
					color: var(--dsw-alias-label-secondary);
					border-radius: 999px;
					padding: 4px 10px;
					font-size: 11.5px;
					cursor: pointer;
					transition: all 140ms ease;
				}
				.dsh-dp-chip:hover {
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 55%, transparent);
					color: var(--dsw-alias-label-primary);
				}
				.dsh-dp-chip.is-selected {
					border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 65%, transparent);
					background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 14%, var(--dsw-alias-bg-base));
					color: var(--dsw-alias-brand-primary, #4c7dff);
					font-weight: 500;
				}
				.dsh-dp-anno-card {
					border-radius: 11px;
					border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 36%, var(--dsw-alias-border-l2));
					background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 8%, var(--dsw-alias-bg-base));
					padding: 9px 10px;
					display: flex;
					flex-direction: column;
					gap: 6px;
				}
				.dsh-dp-anno-head {
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 6px;
					font-size: 11.5px;
					font-weight: 600;
					color: var(--dsw-alias-brand-primary, #4c7dff);
				}
				.dsh-dp-textarea, .dsh-dp-input {
					width: 100%;
					box-sizing: border-box;
					color: var(--dsw-alias-label-primary);
					background: var(--dsw-alias-bg-base);
					border: 1px solid var(--dsw-alias-border-l2);
					border-radius: 10px;
					padding: 9px 11px;
					font: inherit;
					font-size: 12.5px;
					line-height: 1.5;
					outline: none;
					transition: border-color 150ms ease, box-shadow 150ms ease;
				}
				.dsh-dp-textarea:focus, .dsh-dp-input:focus {
					border-color: var(--dsw-alias-brand-primary, #4c7dff);
					box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 16%, transparent);
				}
				.dsh-dp-side-foot {
					padding: 12px 14px;
					border-top: 1px solid var(--dsw-alias-border-l1);
					display: flex;
					flex-direction: column;
					gap: 8px;
					background: var(--dsw-alias-bg-base);
				}
				.dsh-dp-source-box {
					width: 100%;
					height: 100%;
					display: flex;
					flex-direction: column;
					background: var(--dsw-alias-bg-base);
					border: 1px solid var(--dsw-alias-border-l2);
					border-radius: 12px;
					overflow: hidden;
				}
				.dsh-dp-source-pre {
					flex: 1 1 auto;
					margin: 0;
					padding: 14px;
					overflow: auto;
					font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
					font-size: 12px;
					line-height: 1.55;
					color: var(--dsw-alias-label-primary);
					white-space: pre-wrap;
					word-break: break-word;
				}
			`;
			document.head.appendChild(style);
		}

		// Frameless full-bleed scaled preview slide (dynamically matches container aspect ratio so zero black gaps appear)
		function StageSlide({ variant, position, pinned, onTogglePin, onSelect, onOpenModal, onAnnotate, onQuickUse }) {
			const wrapRef = React.useRef(null);
			const [metrics, setMetrics] = React.useState({ scale: 0.48, virtualHeight: 720 });

			React.useEffect(() => {
				const el = wrapRef.current;
				if (!el) return;
				const update = (width, height) => {
					if (width <= 20 || height <= 20) return;
					const virtualWidth = 1180;
					const nextScale = Math.max(0.2, Math.min(1, width / virtualWidth));
					const nextHeight = Math.max(600, Math.min(2600, Math.ceil(height / nextScale) + 2));
					setMetrics((prev) => {
						if (Math.abs(prev.scale - nextScale) < 0.006 && Math.abs(prev.virtualHeight - nextHeight) < 6) {
							return prev;
						}
						return { scale: nextScale, virtualHeight: nextHeight };
					});
				};
				const initial = el.getBoundingClientRect();
				update(initial.width, initial.height);
				const ro = new ResizeObserver((entries) => {
					const rect = entries[0]?.contentRect;
					if (rect) update(rect.width, rect.height);
				});
				ro.observe(el);
				return () => ro.disconnect();
			}, []);

			const shouldRenderFrame = position !== "hidden" && !variant.streaming;
			const srcDoc = React.useMemo(() => {
				if (!shouldRenderFrame) return "";
				return buildFrameHtml(variant.html, { interactive: false });
			}, [shouldRenderFrame, variant.html]);

			const isMain = position === "center" || position === "single";
			const kb = Math.max(1, Math.round((variant.bytes || 0) / 1024));

			const handleClick = () => {
				if (variant.streaming) return;
				if (isMain) onOpenModal && onOpenModal();
				else onSelect && onSelect();
			};

			return h("div", {
				className: "dsh-dp-slide is-" + position,
				onClick: handleClick,
				title: variant.streaming ? "正在绘制方案..." : (isMain ? "点击放大预览与批注" : "点击切换到「" + variant.title + "」")
			},
				h("div", { className: "dsh-dp-slide-viewport", ref: wrapRef },
					variant.streaming
						? h("div", { className: "dsh-dp-streaming-card" },
							h("div", { className: "dsh-dp-pulse" }),
							h("div", { style: { fontSize: 13, fontWeight: 600, color: "var(--dsw-alias-label-primary, #eef2f9)" } }, "正在绘制「" + variant.title + "」"),
							h("div", { style: { fontSize: 11.5 } }, "已接收 " + kb + " KB，完成后自动呈现预览")
						)
						: shouldRenderFrame
							? h("iframe", {
								title: variant.title,
								sandbox: "allow-scripts",
								referrerPolicy: "no-referrer",
								srcDoc,
								style: {
									position: "absolute",
									top: 0,
									left: 0,
									width: "1180px",
									height: metrics.virtualHeight + "px",
									border: 0,
									background: "#ffffff",
									transform: "scale(" + metrics.scale + ")",
									transformOrigin: "top left",
									pointerEvents: "none",
									display: "block"
								}
							})
							: null,
					!variant.streaming && pinned ? h("div", { className: "dsh-dp-pin-badge" }, h(SvgIcon, { name: "pin", size: 11, filled: true }), h("span", null, "已保留")) : null,
					!variant.streaming && !isMain ? h("div", { className: "dsh-dp-peek-hint" },
						h("span", { className: "dsh-dp-peek-pill" },
							pinned ? h(SvgIcon, { name: "pin", size: 11, filled: true }) : null,
							h("span", null, variant.title)
						)
					) : null,
					!variant.streaming && isMain ? h("div", { className: "dsh-dp-center-hover" },
						h("span", { className: "dsh-dp-peek-pill", style: { maxWidth: "44%" } }, variant.title),
						h("div", { style: { display: "flex", gap: 6 } },
							h("button", {
								type: "button",
								className: "dsh-dp-btn" + (pinned ? " dsh-dp-btn-pinned" : ""),
								onClick: (e) => { e.stopPropagation(); onTogglePin && onTogglePin(); }
							}, h(SvgIcon, { name: "pin", size: 12, filled: pinned }), h("span", null, pinned ? "已保留" : "保留")),
							h("button", {
								type: "button",
								className: "dsh-dp-btn",
								onClick: (e) => { e.stopPropagation(); onAnnotate && onAnnotate(); }
							}, h(SvgIcon, { name: "crosshair", size: 12 }), h("span", null, "批注")),
							h("button", {
								type: "button",
								className: "dsh-dp-btn dsh-dp-btn-primary",
								onClick: (e) => { e.stopPropagation(); onQuickUse && onQuickUse(); }
							}, "选用")
						)
					) : null
				)
			);
		}

		function RetryStylePopover({ open, onClose, onRetry, keptCount = 0, regenCount = 3 }) {
			const [custom, setCustom] = React.useState("");
			if (!open) return null;
			const run = (label, directionText) => {
				onRetry(label, directionText);
				setCustom("");
				onClose();
			};
			const headerText = keptCount > 0
				? "已保留 " + keptCount + " 套，仅重绘其余 " + regenCount + " 套新风格"
				: "原地换批风格重绘（不新增对话）";
			return h("div", {
				className: "dsh-dp-popover",
				onClick: (e) => e.stopPropagation()
			},
				h("div", { className: "dsh-dp-section-label", style: { marginBottom: 4 } },
					h("span", null, headerText),
					h("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "关闭",
						style: { border: 0, background: "transparent", color: "inherit", cursor: "pointer", display: "inline-flex", alignItems: "center", padding: 2 }
					}, h(SvgIcon, { name: "close", size: 13 }))
				),
				h("div", { className: "dsh-dp-retry-grid" },
					RETRY_DIRECTIONS.map((dir) => h("button", {
						key: dir.id,
						type: "button",
						className: "dsh-dp-retry-tile",
						onClick: () => run(dir.title, dir.prompt)
					},
						h("div", { className: "dsh-dp-retry-tile-t" }, dir.title),
						h("div", { className: "dsh-dp-retry-tile-d" }, dir.desc)
					))
				),
				h("div", { style: { display: "flex", gap: 6 } },
					h("input", {
						className: "dsh-dp-input",
						value: custom,
						placeholder: "或输入自定义风格，如：日式杂志复古风",
						onChange: (e) => setCustom(e.target.value),
						onKeyDown: (e) => {
							if (e.key === "Enter" && custom.trim()) run(custom.trim().slice(0, 14), "整体方向改为【" + custom.trim() + "】，请据此重新设计三套风格各异的新方案。");
						}
					}),
					h("button", {
						type: "button",
						className: "dsh-dp-btn dsh-dp-btn-primary",
						onClick: () => run(
							custom.trim() ? custom.trim().slice(0, 14) : "全新风格",
							custom.trim()
								? "整体方向改为【" + custom.trim() + "】，请据此重新设计三套风格各异的新方案。"
								: "请跳出上一批思路，重新生成三套视觉风格差异更大的全新设计方案。"
						)
					}, "重绘")
				)
			);
		}

		function buildRetryPrompt(round, directionText) {
			const briefLine = round?.brief ? "原需求：" + round.brief + "\n\n" : "";
			return briefLine + "上一批设计方案的整体风格不太合适，请全部推翻重来。" + directionText + " 仍然保持完整的自包含预览页面输出。";
		}

		async function ensureVariantRefId(variant) {
			if (!variant?.isInPlace || !variant.html) return null;
			if (variant.refId) return variant.refId;
			try {
				const res = await postPluginApi("/dsh-preview/stage-ref", { title: variant.title, html: variant.html });
				const data = await res.json();
				if (res.ok && data?.ok && data.refId) {
					variant.refId = data.refId;
					return data.refId;
				}
			} catch {
				// fallback handled by caller
			}
			return null;
		}

		function formatApplyVariantPrompt(variant, bodyLines, refId = variant?.refId) {
			const out = [...bodyLines];
			if (variant?.isInPlace && variant.html) {
				if (refId) {
					out.push("\n【已挂载预览参考稿】「" + (variant.title || "预览方案") + "」[DSH_PREVIEW_REF:" + refId + "]（发送后自动附带完整 HTML，无需在输入框粘贴源码）");
				} else {
					out.push("\n【所选原地重绘预览方案的完整参考代码】\n```html\n" + variant.html + "\n```");
				}
			}
			return out.join("\n");
		}

		function InlinePreviewGallery({ sessionId, round }) {
			const extraBatches = React.useSyncExternalStore(subscribeBatches, () => getExtraBatches(round.id));
			const batches = React.useMemo(() => {
				const baseItems = [...(round.variants || [])];
				if (round.streamingVariant) baseItems.push(round.streamingVariant);
				return [{ label: "第 1 批", variants: baseItems }, ...extraBatches];
			}, [round.variants, round.streamingVariant, extraBatches]);

			const [batchIdx, setBatchIdx] = React.useState(0);
			const [activeIdx, setActiveIdx] = React.useState(0);
			const [pinnedKeys, setPinnedKeys] = React.useState(() => new Set());
			const [retryOpen, setRetryOpen] = React.useState(false);
			const [regenState, setRegenState] = React.useState(null); // { label, count, controller }
			const [regenError, setRegenError] = React.useState("");

			const togglePin = (variant) => {
				const k = variantKeyOf(variant);
				if (!k) return;
				setPinnedKeys((prev) => {
					const next = new Set(prev);
					if (next.has(k)) next.delete(k);
					else next.add(k);
					return next;
				});
			};

			const prevExtraCount = React.useRef(extraBatches.length);
			React.useEffect(() => {
				if (extraBatches.length > prevExtraCount.current) {
					setBatchIdx(extraBatches.length);
					setActiveIdx(0);
				}
				prevExtraCount.current = extraBatches.length;
			}, [extraBatches.length]);

			const safeBatchIdx = Math.min(batchIdx, Math.max(0, batches.length - 1));
			const currentBatch = batches[safeBatchIdx] || batches[0];
			const items = currentBatch?.variants || [];

			React.useEffect(() => {
				if (activeIdx >= items.length && items.length > 0) {
					setActiveIdx(items.length - 1);
				}
			}, [items.length, activeIdx]);

			const activeRoundView = React.useMemo(() => ({
				...round,
				variants: items.filter((v) => !v.streaming)
			}), [round, items]);

			const handleQuickUse = async (variant) => {
				const refId = await ensureVariantRefId(variant);
				const text = formatApplyVariantPrompt(variant, [
					"请基于刚才的「" + variant.title + "」预览方案实施到项目里。保留该方案的设计与交互。"
				], refId);
				submitPromptForSession(sessionId, text, { previewMode: false, sendNow: false });
			};

			const keptItems = React.useMemo(
				() => items.filter((v) => !v.streaming && pinnedKeys.has(variantKeyOf(v))),
				[items, pinnedKeys]
			);
			const targetTotal = Math.max(3, items.length);
			const regenCount = Math.max(0, targetTotal - keptItems.length);

			const handleRetry = async (label, directionText) => {
				if (regenState) return;
				if (regenCount <= 0) {
					setRegenError("当前方案已全部保留，请先取消至少 1 个方案的「已保留」状态再换风格。");
					return;
				}
				setRegenError("");
				const controller = new AbortController();
				setRegenState({ label, count: regenCount, controller });
				try {
					const keptTitles = keptItems.map((v) => v.title).filter(Boolean);
					const previousTitles = items.filter((v) => !pinnedKeys.has(variantKeyOf(v))).map((v) => v.title).filter(Boolean);
					const nextVariants = await requestInPlaceRegenerate({
						sessionId,
						brief: round.brief,
						directionText,
						previousTitles,
						keptTitles,
						count: regenCount,
						signal: controller.signal
					});
					const merged = [...keptItems, ...nextVariants];
					appendExtraBatch(round.id, {
						label: "第 " + (batches.length + 1) + " 批 · " + (keptItems.length > 0 ? "保留" + keptItems.length + "+" : "") + label,
						variants: merged
					});
				} catch (err) {
					if (!controller.signal.aborted) {
						setRegenError(err?.message || "原地换风格失败");
					}
				} finally {
					setRegenState(null);
				}
			};

			const count = items.length;
			const safeIdx = Math.min(activeIdx, Math.max(0, count - 1));

			function positionFor(idx) {
				if (count <= 1) return "single";
				if (idx === safeIdx) return "center";
				if (count === 2) {
					return idx > safeIdx ? "right" : "left";
				}
				const prev = (safeIdx - 1 + count) % count;
				const next = (safeIdx + 1) % count;
				if (idx === prev) return "left";
				if (idx === next) return "right";
				return "hidden";
			}

			return h("div", {
				className: "dsh-dp-gallery",
				onClick: () => { if (retryOpen) setRetryOpen(false); }
			},
				h("div", { className: "dsh-dp-stage" },
					items.map((variant, idx) => h(StageSlide, {
						key: safeBatchIdx + "-" + variant.title + "-" + idx,
						variant,
						position: positionFor(idx),
						pinned: pinnedKeys.has(variantKeyOf(variant)),
						onTogglePin: () => togglePin(variant),
						onSelect: () => setActiveIdx(idx),
						onOpenModal: () => openPreviewModal(sessionId, activeRoundView, idx, false),
						onAnnotate: () => openPreviewModal(sessionId, activeRoundView, idx, true),
						onQuickUse: () => handleQuickUse(variant)
					})),
					regenState ? h("div", { className: "dsh-dp-loading-veil" },
						h("div", { className: "dsh-dp-pulse" }),
						h("div", { style: { fontSize: 13.5, fontWeight: 600 } },
							keptItems.length > 0
								? "保留 " + keptItems.length + " 套，正在按「" + regenState.label + "」重绘其余 " + regenState.count + " 套…"
								: "正在按「" + regenState.label + "」原地重绘 " + regenState.count + " 套新方案…"
						),
						h("div", { style: { fontSize: 11.5, opacity: 0.78 } }, "静默生成中，不会在聊天里多出冗余消息"),
						h("button", {
							type: "button",
							className: "dsh-dp-btn",
							style: { marginTop: 4 },
							onClick: (e) => { e.stopPropagation(); regenState.controller.abort(); setRegenState(null); }
						}, "取消")
					) : null
				),
				regenError ? h("div", { className: "dsh-dp-error-bar" },
					h("span", null, "原地重绘未成功：" + regenError),
					h("button", {
						type: "button",
						className: "dsh-dp-btn",
						onClick: () => setRegenError("")
					}, "知道了")
				) : null,
				h("div", { className: "dsh-dp-dock" },
					h("div", { className: "dsh-dp-pills", role: "tablist", "aria-label": "切换设计方案" },
						batches.length > 1 ? h("div", { className: "dsh-dp-batch-bar" },
							batches.map((b, bIdx) => h("button", {
								key: b.label + bIdx,
								type: "button",
								className: "dsh-dp-batch-tag" + (bIdx === safeBatchIdx ? " is-active" : ""),
								onClick: () => { setBatchIdx(bIdx); setActiveIdx(0); }
							}, b.label))
						) : null,
						items.map((it, idx) => {
							const isPinned = pinnedKeys.has(variantKeyOf(it));
							return h("button", {
								key: safeBatchIdx + "-" + it.title + "-" + idx,
								type: "button",
								role: "tab",
								"aria-selected": idx === safeIdx,
								className: "dsh-dp-pill" + (idx === safeIdx ? " is-active" : "") + (isPinned ? " is-pinned" : ""),
								onClick: () => setActiveIdx(idx)
							},
								isPinned ? h(SvgIcon, { name: "pin", size: 11, filled: true }) : null,
								h("span", null, it.title)
							);
						})
					),
					h("div", { className: "dsh-dp-toolbar" },
						items[safeIdx] && !items[safeIdx].streaming ? h("button", {
							type: "button",
							className: "dsh-dp-btn dsh-dp-btn-ghost" + (pinnedKeys.has(variantKeyOf(items[safeIdx])) ? " dsh-dp-btn-pinned" : ""),
							onClick: () => togglePin(items[safeIdx])
						},
							h(SvgIcon, { name: "pin", size: 12, filled: pinnedKeys.has(variantKeyOf(items[safeIdx])) }),
							h("span", null, pinnedKeys.has(variantKeyOf(items[safeIdx])) ? "已保留" : "保留此方案")
						) : null,
						h("button", {
							type: "button",
							disabled: Boolean(regenState),
							className: "dsh-dp-btn dsh-dp-btn-ghost",
							onClick: (e) => { e.stopPropagation(); setRetryOpen((v) => !v); }
						},
							h(SvgIcon, { name: "refresh", size: 12 }),
							h("span", null, regenState ? "重绘中…" : (keptItems.length > 0 ? "刷新其余 (" + regenCount + ")" : "换风格"))
						),
						activeRoundView.variants.length > 0 ? h("button", {
							type: "button",
							className: "dsh-dp-btn dsh-dp-btn-ghost",
							onClick: () => openPreviewModal(sessionId, activeRoundView, safeIdx, false)
						},
							h(SvgIcon, { name: "expand", size: 12 }),
							h("span", null, "放大批注")
						) : null
					),
					h(RetryStylePopover, {
						open: retryOpen,
						onClose: () => setRetryOpen(false),
						onRetry: handleRetry,
						keptCount: keptItems.length,
						regenCount
					})
				)
			);
		}

		// Global Enhanced Preview Lightbox Modal
		function PreviewModalHost() {
			const state = React.useSyncExternalStore(subscribeModal, getModalState);
			const [selected, setSelected] = React.useState(0);
			const [device, setDevice] = React.useState("desktop");
			const [pickMode, setPickMode] = React.useState(false);
			const [viewSource, setViewSource] = React.useState(false);
			const [expandLongSource, setExpandLongSource] = React.useState(false);
			const [copied, setCopied] = React.useState(false);
			const [annotations, setAnnotations] = React.useState([]);
			const [selectedChips, setSelectedChips] = React.useState([]);
			const [extra, setExtra] = React.useState("");
			const [retryOpen, setRetryOpen] = React.useState(false);
			const [modalRegen, setModalRegen] = React.useState(null);
			const [modalError, setModalError] = React.useState("");
			const iframeRef = React.useRef(null);
			const extraBatches = React.useSyncExternalStore(
				subscribeBatches,
				React.useCallback(() => state.round ? getExtraBatches(state.round.id) : EMPTY_BATCHES, [state.round?.id])
			);

			React.useEffect(() => {
				if (state.open) {
					setSelected(state.selectedIndex || 0);
					setPickMode(Boolean(state.initialPickMode));
					setViewSource(false);
					setExpandLongSource(false);
					setRetryOpen(false);
					setModalError("");
				}
			}, [state.open, state.selectedIndex, state.initialPickMode, state.round?.id]);

			React.useEffect(() => {
				if (!state.open) return;
				const onKeyDown = (e) => {
					if (e.key === "Escape") closePreviewModal();
				};
				const onMessage = (e) => {
					if (!e.data || e.data.type !== "dsh-preview-element-picked") return;
					if (iframeRef.current && e.source !== iframeRef.current.contentWindow) return;
					const p = e.data.payload || {};
					const label = (p.role || "元素") + (p.text ? "「" + p.text + "」" : "");
					const id = "anno-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
					setAnnotations((prev) => [...prev, {
						id,
						label,
						selector: p.selector || p.tag || "",
						note: ""
					}]);
				};
				window.addEventListener("keydown", onKeyDown);
				window.addEventListener("message", onMessage);
				return () => {
					window.removeEventListener("keydown", onKeyDown);
					window.removeEventListener("message", onMessage);
				};
			}, [state.open]);

			React.useEffect(() => {
				const win = iframeRef.current?.contentWindow;
				if (!win) return;
				try {
					win.postMessage({ type: "dsh-preview-pick-mode", enabled: pickMode }, "*");
				} catch {
					// ignore
				}
			}, [pickMode, selected, device, viewSource, state.open]);

			const latestBatchVariants = extraBatches.length > 0 ? extraBatches[extraBatches.length - 1].variants : null;
			const variants = latestBatchVariants && latestBatchVariants.length > 0 ? latestBatchVariants : (state.round?.variants || []);
			const active = variants[selected] || variants[0];
			const docHtml = React.useMemo(() => active ? buildFrameHtml(active.html, { interactive: true }) : "", [active?.html]);

			if (!state.open || !active) return null;

			const toggleChip = (chip) => {
				setSelectedChips((prev) => prev.includes(chip.id) ? prev.filter((id) => id !== chip.id) : [...prev, chip.id]);
			};

			const composeApplyPrompt = (refId) => {
				const lines = [
					"请基于刚才的「" + active.title + "」预览方案实施到项目里。保留该方案的整体设计与交互，下列补充要求与批注优先："
				];
				const validAnnos = annotations.filter((a) => a.note.trim());
				if (validAnnos.length > 0) {
					lines.push("\n【页面元素局部批注】");
					validAnnos.forEach((a, i) => {
						lines.push((i + 1) + ". 针对 " + a.label + (a.selector ? " (" + a.selector + ")" : "") + "：" + a.note.trim());
					});
				}
				const chipPrompts = QUICK_STYLE_CHIPS.filter((c) => selectedChips.includes(c.id)).map((c) => c.prompt);
				if (chipPrompts.length > 0) {
					lines.push("\n【快捷样式调整】");
					chipPrompts.forEach((p) => lines.push("- " + p));
				}
				if (extra.trim()) {
					lines.push("\n【补充说明】\n" + extra.trim());
				}
				return formatApplyVariantPrompt(active, lines, refId);
			};

			const applyOption = async (sendNow) => {
				const refId = await ensureVariantRefId(active);
				submitPromptForSession(state.sessionId, composeApplyPrompt(refId), {
					previewMode: false,
					sendNow
				});
				setAnnotations([]);
				setSelectedChips([]);
				setExtra("");
				closePreviewModal();
				if (!sendNow) {
					window.setTimeout(() => {
						const el = document.querySelector('textarea, [contenteditable="true"]');
						el?.focus?.();
					}, 40);
				}
			};

			const handleRetry = async (label, directionText) => {
				if (modalRegen || !state.round) return;
				setModalError("");
				const controller = new AbortController();
				setModalRegen({ label, controller });
				try {
					const previousTitles = variants.map((v) => v.title).filter(Boolean);
					const nextVariants = await requestInPlaceRegenerate({
						sessionId: state.sessionId,
						brief: state.round.brief,
						directionText,
						previousTitles,
						signal: controller.signal
					});
					appendExtraBatch(state.round.id, {
						label: "第 " + (extraBatches.length + 2) + " 批 · " + label,
						variants: nextVariants
					});
					setSelected(0);
					setAnnotations([]);
				} catch (err) {
					if (!controller.signal.aborted) {
						setModalError(err?.message || "原地换风格失败");
					}
				} finally {
					setModalRegen(null);
				}
			};

			const copySource = async () => {
				try {
					await navigator.clipboard.writeText(active.html);
					setCopied(true);
					window.setTimeout(() => setCopied(false), 1600);
				} catch {
					// ignore
				}
			};

			const isLongSource = active.html.length > MAX_SOURCE_PREVIEW_CHARS;
			const displayedSource = isLongSource && !expandLongSource
				? active.html.slice(0, MAX_SOURCE_PREVIEW_CHARS) + "\n\n/* ... 代码较长，已折叠剩余 " + Math.round((active.html.length - MAX_SOURCE_PREVIEW_CHARS) / 1024) + " KB，点击上方“展开全部”查看 ... */"
				: active.html;

			return ReactDOM.createPortal(
				h("div", {
					className: "dsh-dp-backdrop",
					onClick: () => { if (retryOpen) setRetryOpen(false); else closePreviewModal(); }
				},
					h("div", {
						className: "dsh-dp-modal",
						role: "dialog",
						"aria-modal": "true",
						"aria-label": "设计方案增强预览",
						onClick: (e) => { e.stopPropagation(); if (retryOpen) setRetryOpen(false); }
					},
						// Top bar
						h("div", { className: "dsh-dp-modal-top" },
							h("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" } },
								h("div", { className: "dsh-dp-seg" },
									variants.map((item, idx) => h("button", {
										key: item.title + idx,
										type: "button",
										className: "dsh-dp-seg-btn" + (idx === selected ? " is-active" : ""),
										onClick: () => { setSelected(idx); setAnnotations([]); setExpandLongSource(false); }
									}, item.title))
								)
							),
							h("div", { className: "dsh-dp-toolbar" },
								h("div", { className: "dsh-dp-seg" },
									[["desktop", "桌面"], ["tablet", "平板"], ["mobile", "手机"]].map(([id, label]) => h("button", {
										key: id,
										type: "button",
										className: "dsh-dp-seg-btn" + (device === id ? " is-active" : ""),
										onClick: () => setDevice(id)
									}, label))
								),
								h("button", {
									type: "button",
									className: "dsh-dp-btn" + (pickMode ? " dsh-dp-btn-primary" : ""),
									onClick: () => { setViewSource(false); setPickMode((v) => !v); }
								}, h(SvgIcon, { name: "crosshair", size: 12 }), h("span", null, pickMode ? "批注中（点击元素）" : "点选元素批注")),
								h("button", {
									type: "button",
									className: "dsh-dp-btn" + (viewSource ? " dsh-dp-btn-accent" : ""),
									onClick: () => setViewSource((v) => !v)
								}, viewSource ? "返回预览" : [h(SvgIcon, { key: "i", name: "code", size: 12 }), h("span", { key: "t" }, "源码")]),
								h("button", {
									type: "button",
									className: "dsh-dp-btn dsh-dp-btn-accent",
									onClick: (e) => { e.stopPropagation(); setRetryOpen((v) => !v); }
								}, h(SvgIcon, { name: "refresh", size: 12 }), h("span", null, "换批风格")),
								h("button", {
									type: "button",
									className: "dsh-dp-btn",
									onClick: closePreviewModal
								}, "关闭"),
								h(RetryStylePopover, { open: retryOpen, onClose: () => setRetryOpen(false), onRetry: handleRetry })
							)
						),
						// Body: Canvas + Refine Sidebar
						h("div", { className: "dsh-dp-modal-body" },
							h("div", { className: "dsh-dp-canvas" },
								modalRegen ? h("div", { className: "dsh-dp-loading-veil", style: { borderRadius: 0 } },
									h("div", { className: "dsh-dp-pulse" }),
									h("div", { style: { fontSize: 14, fontWeight: 600 } }, "正在按「" + modalRegen.label + "」原地重绘 3 套新方案…"),
									h("div", { style: { fontSize: 12, opacity: 0.78 } }, "完成后自动刷新当前预览，不产生多余聊天消息"),
									h("button", {
										type: "button",
										className: "dsh-dp-btn",
										style: { marginTop: 4 },
										onClick: () => { modalRegen.controller.abort(); setModalRegen(null); }
									}, "取消")
								) : null,
								modalError ? h("div", { className: "dsh-dp-error-bar", style: { position: "absolute", top: 14, left: 18, right: 18, zIndex: 25, marginTop: 0 } },
									h("span", null, "原地重绘未成功：" + modalError),
									h("button", { type: "button", className: "dsh-dp-btn", onClick: () => setModalError("") }, "关闭")
								) : null,
								viewSource
									? h("div", { className: "dsh-dp-source-box" },
										h("div", { className: "dsh-dp-browser-bar" },
											h("span", null, active.title + " · " + Math.max(1, Math.round(active.html.length / 1024)) + " KB"),
											h("div", { style: { display: "flex", gap: 6 } },
												isLongSource && !expandLongSource ? h("button", {
													type: "button",
													className: "dsh-dp-btn",
													onClick: () => setExpandLongSource(true)
												}, "展开全部") : null,
												h("button", {
													type: "button",
													className: "dsh-dp-btn dsh-dp-btn-accent",
													onClick: copySource
												}, copied ? [h(SvgIcon, { key: "i", name: "check", size: 12 }), h("span", { key: "t" }, "已复制")] : "复制源码")
											)
										),
										h("pre", { className: "dsh-dp-source-pre" }, displayedSource)
									)
									: h("div", { className: "dsh-dp-device-shell is-" + device },
										h("div", { className: "dsh-dp-browser-bar" },
											h("div", { className: "dsh-dp-dots" },
												h("span", { className: "dsh-dp-dot", style: { background: "#ff5f57" } }),
												h("span", { className: "dsh-dp-dot", style: { background: "#febc2e" } }),
												h("span", { className: "dsh-dp-dot", style: { background: "#28c840" } })
											),
											h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "60%" } }, active.title),
											h("span", null, pickMode ? "点选元素添加批注" : (device === "mobile" ? "390px" : device === "tablet" ? "768px" : "自适应"))
										),
										h("iframe", {
											key: active.title + "-" + selected,
											ref: iframeRef,
											title: active.title,
											sandbox: "allow-scripts",
											referrerPolicy: "no-referrer",
											srcDoc: docHtml,
											onLoad: () => {
												if (pickMode && iframeRef.current?.contentWindow) {
													iframeRef.current.contentWindow.postMessage({ type: "dsh-preview-pick-mode", enabled: true }, "*");
												}
											},
											style: { flex: "1 1 auto", width: "100%", height: "100%", border: 0, background: "#ffffff", display: "block" }
										})
									)
							),
							// Refine & Annotate Sidebar
							h("aside", { className: "dsh-dp-side" },
								h("div", { className: "dsh-dp-side-scroll" },
									// Element annotations
									h("div", null,
										h("div", { className: "dsh-dp-section-label" },
											h("span", null, "元素批注 (" + annotations.length + ")"),
											annotations.length > 0 ? h("button", {
												type: "button",
												onClick: () => setAnnotations([]),
												style: { border: 0, background: "transparent", color: "#8fa6d6", cursor: "pointer", fontSize: 11 }
											}, "清空") : null
										),
										annotations.length === 0
											? h("div", {
												style: {
													padding: "10px 11px",
													borderRadius: 10,
													border: "1px dashed var(--dsw-alias-border-l2)",
													fontSize: 11.5,
													lineHeight: 1.5,
													color: "var(--dsw-alias-label-secondary)"
												}
											}, pickMode
												? "已开启批注模式：直接在左侧页面点击任意按钮、标题或区块即可精准批注。"
												: "点击上方「点选元素批注」，可在预览页上直接点选想改的元素（例如某个按钮或标题）。"
											)
											: h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
												annotations.map((anno, idx) => h("div", { key: anno.id, className: "dsh-dp-anno-card" },
													h("div", { className: "dsh-dp-anno-head" },
														h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, "#" + (idx + 1) + " " + anno.label),
														h("button", {
															type: "button",
															"aria-label": "删除批注",
															onClick: () => setAnnotations((prev) => prev.filter((item) => item.id !== anno.id)),
															style: { border: 0, background: "transparent", color: "#98a6c0", cursor: "pointer", display: "inline-flex", alignItems: "center", padding: 2 }
														}, h(SvgIcon, { name: "close", size: 12 }))
													),
													h("input", {
														className: "dsh-dp-input",
														autoFocus: idx === annotations.length - 1,
														value: anno.note,
														placeholder: "写下对这个元素的修改意见，如：放高一点、改成渐变金",
														onChange: (e) => {
															const val = e.target.value;
															setAnnotations((prev) => prev.map((item) => item.id === anno.id ? { ...item, note: val } : item));
														}
													})
												))
											)
									),
									// Quick style chips
									h("div", null,
										h("div", { className: "dsh-dp-section-label" }, h("span", null, "快捷样式微调（可多选）")),
										h("div", { className: "dsh-dp-chips" },
											QUICK_STYLE_CHIPS.map((chip) => {
												const activeChip = selectedChips.includes(chip.id);
												return h("button", {
													key: chip.id,
													type: "button",
													className: "dsh-dp-chip" + (activeChip ? " is-selected" : ""),
													onClick: () => toggleChip(chip)
												}, activeChip ? h(SvgIcon, { name: "check", size: 11 }) : null, h("span", null, (activeChip ? "" : "+ ") + chip.label));
											})
										)
									),
									// Freeform extra requirements
									h("div", null,
										h("div", { className: "dsh-dp-section-label" }, h("span", null, "补充要求")),
										h("textarea", {
											className: "dsh-dp-textarea",
											rows: 4,
											value: extra,
											placeholder: "补充任何额外细节，例如：保留墨绿主色调，把预约按钮放高一点并增加阴影层次…",
											onChange: (e) => setExtra(e.target.value)
										})
									)
								),
								// Action footer
								h("div", { className: "dsh-dp-side-foot" },
									h("button", {
										type: "button",
										className: "dsh-dp-btn dsh-dp-btn-primary",
										style: { width: "100%", padding: "9px 14px", fontSize: 13, fontWeight: 600 },
										onClick: () => applyOption(true)
									}, "选用「" + active.title + "」并立即实施"),
									h("button", {
										type: "button",
										className: "dsh-dp-btn",
										style: { width: "100%", padding: "8px 12px" },
										onClick: () => applyOption(false)
									}, "填入输入框继续编辑")
								)
							)
						)
					)
				),
				document.body
			);
		}

		// DOM replacement engine: strictly targets ONLY the single code-block wrapper (never hides the whole message body)
		function findCodeBlockContainer(preEl) {
			let node = preEl;
			for (let depth = 0; depth < 2; depth++) {
				const parent = node.parentElement;
				if (!parent || parent === document.body || parent.tagName !== "DIV") break;
				// Never climb into a message root/body or any container holding prose/other blocks
				if (parent.hasAttribute("data-streaming")) break;
				if (parent.querySelector("p, h1, h2, h3, h4, h5, h6, ul, ol, blockquote, [data-dsh-preview-gallery-host]")) break;
				if (parent.querySelectorAll("pre").length !== 1) break;
				if (parent.children.length > 3) break;
				const textLen = (parent.textContent || "").length;
				const preLen = (preEl.textContent || "").length;
				if (textLen - preLen < 80) {
					node = parent;
					continue;
				}
				break;
			}
			return node;
		}

		function looksLikeHtmlPreview(text) {
			const trimmed = String(text || "").trimStart();
			return /^(?:<!doctype\s+html\b|<html\b)/i.test(trimmed);
		}

		function matchVariantRound(preText, rounds) {
			const norm = normalizeSnippet(preText);
			if (!norm || (!/^<!doctype\s+html\b/i.test(norm) && !/^<html\b/i.test(norm))) return null;
			for (let r = rounds.length - 1; r >= 0; r--) {
				const round = rounds[r];
				for (const v of round.variants) {
					if (v.fingerprint && (norm.startsWith(v.fingerprint.slice(0, 60)) || v.fingerprint.startsWith(norm.slice(0, 60)))) {
						return round;
					}
				}
				if (round.streamingVariant) {
					const sv = round.streamingVariant;
					if (sv.fingerprint && (norm.startsWith(sv.fingerprint.slice(0, 48)) || sv.fingerprint.startsWith(norm.slice(0, 48)))) {
						return round;
					}
				}
			}
			return null;
		}

		function buildLiveDomRound(preEntries) {
			const variants = [];
			let streamingVariant = null;
			preEntries.forEach(({ text }, idx) => {
				const body = text.trim();
				const closed = /<\/html\s*>/i.test(body);
				const titleMatch = body.match(/<title[^>]*>([^<]{1,60})<\/title>/i);
				const title = titleMatch ? titleMatch[1].trim() : ("方案 " + String.fromCharCode(65 + idx));
				const item = {
					title,
					html: body,
					bytes: body.length,
					fingerprint: normalizeSnippet(body),
					streaming: !closed
				};
				if (closed) variants.push(item);
				else streamingVariant = item;
			});
			return {
				id: "live-streaming-round",
				trigger: -1,
				brief: "",
				isPreviewPrompt: true,
				ready: false,
				variants,
				streamingVariant
			};
		}

		function hideLegacyPreviewArtifacts() {
			// Hide legacy app.asar "查看设计方案" button and legacy auto-opened <dialog>
			const buttons = document.querySelectorAll("button");
			for (const btn of buttons) {
				if (btn.dataset.dshPreviewPlugin === "1") continue;
				const text = (btn.textContent || "").trim();
				if (text === "查看设计方案" || text === "Design previews") {
					if (btn.style.display !== "none") btn.style.display = "none";
				}
			}
			const dialogs = document.querySelectorAll('dialog[open][aria-label="查看设计方案"], dialog[open][aria-label="Design previews"]');
			for (const dlg of dialogs) {
				try { dlg.close(); } catch { dlg.removeAttribute("open"); }
			}
		}

		function hasLegacyPreviewToggle() {
			const buttons = document.querySelectorAll("button[aria-pressed]");
			for (const btn of buttons) {
				if (btn.dataset.dshPreviewPlugin === "1") continue;
				const text = (btn.textContent || "").trim();
				if (text === "预览模式" || text === "Preview mode") return true;
			}
			return false;
		}

		function SessionPreviewBridge({ sessionId, inputActions, sessions }) {
			const binding = React.useMemo(() => sessionId ? sessions?.binding?.(sessionId) : null, [sessions, sessionId]);
			const eventSource = binding?.eventSource;
			const emptySnap = React.useRef({ entries: [] });
			const snapshot = React.useSyncExternalStore(
				React.useCallback((cb) => eventSource ? eventSource.subscribe(cb) : () => {}, [eventSource]),
				React.useCallback(() => eventSource ? eventSource.getSnapshot() : emptySnap.current, [eventSource])
			);
			const rounds = React.useMemo(() => extractPreviewRounds(snapshot), [snapshot]);
			const enabled = React.useSyncExternalStore(subscribePreviewMode, () => getPreviewEnabled(sessionId));
			const [showOwnToggle, setShowOwnToggle] = React.useState(false);
			const mountedHosts = React.useRef(new Map());

			React.useEffect(() => {
				if (!sessionId) return;
				void syncServerPreviewMode(sessionId, enabled);
			}, [sessionId, enabled]);

			React.useEffect(() => {
				if (!sessionId || !inputActions) return;
				sessionActions.set(sessionId, {
					setDraft: (text) => inputActions.setDraft?.(text),
					submit: () => inputActions.submit?.()
				});
				return () => {
					sessionActions.delete(sessionId);
				};
			}, [sessionId, inputActions]);

			// Keep DOM inline galleries synchronized with settled rounds AND live streaming HTML blocks
			React.useEffect(() => {
				ensureStyles();
				let rafId = 0;
				const syncDom = () => {
					rafId = 0;
					hideLegacyPreviewArtifacts();
					setShowOwnToggle(!hasLegacyPreviewToggle());

					const roundFirstContainer = new Map();
					const liveHtmlPres = [];
					const pres = document.querySelectorAll("pre");

					for (const pre of pres) {
						if (pre.closest(".dsh-dp-modal") || pre.closest(".dsh-dp-gallery")) continue;
						const preText = pre.textContent || "";
						const round = rounds.length ? matchVariantRound(preText, rounds) : null;
						if (round) {
							const container = findCodeBlockContainer(pre);
							if (!container || !container.parentNode) continue;
							if (container.style.display !== "none") {
								container.style.display = "none";
								container.dataset.dshPreviewHidden = round.id;
							}
							if (!roundFirstContainer.has(round.id)) {
								roundFirstContainer.set(round.id, { round, container });
							}
							continue;
						}
						// Live streaming interception: when preview mode is enabled (or message is actively streaming HTML),
						// immediately hide the long HTML code block and replace it with a live progress/preview stage.
						const inStreamingMsg = Boolean(pre.closest("[data-streaming]"));
						if ((enabled || inStreamingMsg) && looksLikeHtmlPreview(preText)) {
							const container = findCodeBlockContainer(pre);
							if (!container || !container.parentNode) continue;
							if (container.style.display !== "none") {
								container.style.display = "none";
								container.dataset.dshPreviewHidden = "live-streaming-round";
							}
							liveHtmlPres.push({ container, text: preText });
						}
					}

					if (liveHtmlPres.length > 0) {
						const liveRound = buildLiveDomRound(liveHtmlPres);
						roundFirstContainer.set(liveRound.id, {
							round: liveRound,
							container: liveHtmlPres[0].container
						});
					} else {
						// Clean up live streaming host once settled round takes over
						const staleLive = mountedHosts.current.get("live-streaming-round");
						if (staleLive) {
							try { staleLive.root.unmount(); } catch {}
							try { staleLive.el.remove(); } catch {}
							mountedHosts.current.delete("live-streaming-round");
						}
					}

					for (const [roundId, { round, container }] of roundFirstContainer.entries()) {
						// Guard: ensure parent was never accidentally hidden
						if (container.parentElement && container.parentElement.style.display === "none") {
							container.parentElement.style.display = "";
						}
						const renderKey = round.id + ":" + round.variants.length + ":" + (round.streamingVariant ? Math.floor(round.streamingVariant.bytes / 512) : 0) + ":" + (round.ready ? 1 : 0);
						let record = mountedHosts.current.get(roundId);
						if (!record || !record.el.isConnected) {
							const hostEl = document.createElement("div");
							hostEl.dataset.dshPreviewGalleryHost = roundId;
							hostEl.style.width = "100%";
							hostEl.style.maxWidth = "100%";
							hostEl.style.minWidth = "0";
							hostEl.style.display = "block";
							container.parentNode.insertBefore(hostEl, container);
							const root = ReactDOMClient.createRoot(hostEl);
							record = { el: hostEl, root, renderKey: "" };
							mountedHosts.current.set(roundId, record);
						}
						if (record.renderKey !== renderKey) {
							record.renderKey = renderKey;
							record.root.render(h(InlinePreviewGallery, { sessionId, round }));
						}
					}
				};

				const schedule = () => {
					if (!rafId) rafId = window.requestAnimationFrame(syncDom);
				};

				schedule();
				const observer = new MutationObserver((mutations) => {
					for (const m of mutations) {
						const el = m.target instanceof Element ? m.target : m.target?.parentElement;
						if (el && (el.closest("[data-dsh-preview-gallery-host]") || el.closest("[data-dsh-design-preview-modal-root]"))) {
							continue;
						}
						schedule();
						break;
					}
				});
				observer.observe(document.body, { childList: true, subtree: true, characterData: true });
				return () => {
					observer.disconnect();
					if (rafId) window.cancelAnimationFrame(rafId);
				};
			}, [sessionId, rounds, enabled]);

			React.useEffect(() => {
				return () => {
					for (const record of mountedHosts.current.values()) {
						try { record.root.unmount(); } catch {}
						try { record.el.remove(); } catch {}
					}
					mountedHosts.current.clear();
				};
			}, [sessionId]);

			const latestRound = rounds.length > 0 ? rounds[rounds.length - 1] : null;

			return h(React.Fragment, null,
				showOwnToggle ? h("button", {
					type: "button",
					"data-dsh-preview-plugin": "1",
					"aria-pressed": enabled,
					title: "先生成多个设计供选择，确认后再实施",
					onClick: () => setPreviewEnabled(sessionId, !enabled),
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 5,
						color: enabled ? "var(--dsw-alias-state-business-primary, #6f9eff)" : "var(--dsw-alias-label-secondary)",
						background: enabled ? "var(--dsw-alias-bg-layer-2)" : "transparent",
						borderRadius: 8,
						border: "1px solid transparent",
						padding: "4px 8px",
						font: "inherit",
						cursor: "pointer",
						whiteSpace: "nowrap"
					}
				}, "预览模式") : null,
				latestRound && latestRound.variants.length > 0 ? h("button", {
					type: "button",
					"data-dsh-preview-plugin": "1",
					onClick: () => openPreviewModal(sessionId, latestRound, 0, false),
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 5,
						color: "var(--dsw-alias-brand-primary, #4c7dff)",
						background: "color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 12%, transparent)",
						border: "1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #4c7dff) 34%, transparent)",
						borderRadius: 8,
						padding: "3px 9px",
						font: "inherit",
						fontSize: 12,
						cursor: "pointer",
						whiteSpace: "nowrap"
					}
				}, h(SvgIcon, { name: "layers", size: 13 }), h("span", null, "画廊预览 (" + latestRound.variants.length + ")")) : null
			);
		}

		const inject = ["slots", "sessions"];

		function apply(ctx) {
			ensureStyles();

			// Mount persistent modal host once
			const existing = document.querySelector("[data-dsh-design-preview-modal-root]");
			if (existing) existing.remove();
			const modalContainer = document.createElement("div");
			modalContainer.dataset.dshDesignPreviewModalRoot = "1";
			document.body.appendChild(modalContainer);
			const modalRoot = ReactDOMClient.createRoot(modalContainer);
			modalRoot.render(h(PreviewModalHost));

			const disposeSlot = ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
				name: "conversation.input.left",
				id: "dsh-design-preview-bridge",
				order: 15
			}, function PreviewSlotEntry(props) {
				return h(SessionPreviewBridge, {
					sessionId: props.sessionId,
					inputActions: props.inputActions,
					sessions: ctx.sessions
				});
			}));

			ctx.effect(() => () => {
				try { disposeSlot && disposeSlot(); } catch {}
				try { modalRoot.unmount(); } catch {}
				try { modalContainer.remove(); } catch {}
			}, "dsh-design-preview: cleanup");
		}

		exports.inject = inject;
		exports.apply = apply;
		return module.exports;
	}
});
