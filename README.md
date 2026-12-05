<div align="center">

# dsh-design-preview

**DeepSeek Harness (DSH) 增强版设计预览插件**

先看图、再批注、选定再改代码——把冗长的 HTML 代码墙变成对话正文中自然融入的交互式悬浮画廊。

[![DSH Plugin](https://img.shields.io/badge/DSH-Plugin-4c7dff?style=flat-square)](https://github.com/qiwu622/dsh-design-preview)
[![Core Patch](https://img.shields.io/badge/Core%20Patch-Zero%20Invasion-10b981?style=flat-square)](#-架构与原理)
[![Theme](https://img.shields.io/badge/Theme-Light%20%26%20Dark-6366f1?style=flat-square)](#-核心特性)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=flat-square)](./LICENSE)

</div>

---

## 适用场景与痛点

用 AI 编写前端界面时，不同模型或不同轮次的审美与需求**对齐程度往往参差不齐**，很难一次就输出你真正想要的效果：

- **直接改代码的代价太高**：一旦 AI 已经修改了真实项目文件，结果却不合心意——在这个半成品基础上继续修修补补，往往越改越乱、效果不佳；而选择回退重做，又会白白浪费时间、Token 与上下文，且重来一次依然不一定命中预期。
- **把“视觉对齐”前置到“修改代码”之前**：开启 **`dsh-design-preview`** 后，AI 会先**完全不碰项目文件**，以极低的成本快速输出多套轻量自包含 HTML 界面原型，让你在对话正文中像翻看作品集一样直观对比、📌 保留心仪方案并原地刷新其余风格、直接点选页面元素做局部批注；**直到完全对齐你想要的视觉与交互效果，再一键交给 AI 正式落地到项目代码中**。

| 对比维度 | 传统直接改代码流程 | 开启设计预览模式 |
| :--- | :--- | :--- |
| **视觉试错成本** | 直接改动业务源码，不满意只能硬改或回退重来 | 屏蔽写入工具，用轻量自包含 HTML 快速出 3 套方案对比 |
| **修改反馈效率** | 靠长段文字反复解释“把某个按钮移一下、换种风格” | 点击左右悬浮切换 + **点选页面元素精准批注** + 快捷样式胶囊 |
| **换风格重来** | 聊天里多发好几轮重做指令，刷屏且污染上下文 | **预览框内原地静默重绘**，还支持 **📌 保留满意方案仅刷其余** |
| **最终落地质量** | 在偏离方向的代码上打补丁，容易越改越乱 | 视觉与细节全部对齐后，一次性按选定方案与批注干净落地 |

> **设计理念**：受 Claude Code `/design`、Plan Mode 及视觉元素批注（Visual Annotation）工作流启发，将“先对齐视觉、再修改代码”的理念以**零外部画布、无需启动本地 Dev Server** 的轻量方式直接闭环在 DSH 对话流内，并进一步扩展了**原地静默换风格**与**保留心仪方案局部刷新**。
>
> **完全插件化、防更新覆盖**：本插件以 100% 独立标准 DSH 插件形态运行在用户目录下，**不修改 DSH 本体 `app.asar`**，升级 DSH 客户端时不会被覆盖。

---

## 核心特性

| 模块 | 能力说明 |
| :--- | :--- |
| **无框悬浮侧翼舞台** | 自动将对话正文中的 ```` ```dsh-preview ```` 代码块原地替换为无框画廊：当前方案居中大画幅展示，左右两侧以景深缩放悬浮露出相邻方案一角，点击任意一侧即可丝滑切换。 |
| **流式与长代码适配** | 流式生成 HTML 期间第一时间隐藏刷屏代码墙，展示实时字节数脉动进度卡；单套写至 `</html>` 即可提前预览；支持最高 **600 KB** 单方案源码，源码查看器超过 120 KB 自动折叠防卡顿。 |
| **多视口大图精修弹窗** | 点击主预览图弹出高质感大图对比弹窗，支持 **桌面 / 平板（768px）/ 手机（390px）** 视口切换、自定义细窄滚动条与源码一键复制。 |
| **✦ 可视化元素点选批注** | 在放大弹窗中开启「点选元素批注」，鼠标悬停页面任意元素显示语义高亮框（按钮/标题/卡片/输入框等），点击即生成带元素名称与 CSS 选择器的可编辑批注卡片，支持多条局部批注。 |
| **快捷样式微调与双提交** | 内置 8 个高频样式微调胶囊（配色更高级、主按钮更突出、增加留白、强化字号层级、圆角更柔和、暗色/浅色切换、微交互），支持 **`选用并立即实施`** 与 **`填入输入框继续编辑`**。 |
| **↻ 原地静默换风格** | 点击「换风格」提供 6 个风格方向与自定义风格输入，通过服务端后台静默调用当前会话模型重绘并**原地刷新预览框**，**不新增聊天消息、不污染主对话上下文**，并支持底部批次标签（`第 1 批` / `第 2 批`）随时回看对比。 |
| **📌 保留心仪方案 + 局部刷新** | 支持对满意的 1～2 套方案点击 **`📌 保留`**，换风格时仅按剩余空位请求新方案并自动避开已保留风格（更省 Token、更快），完成后自动合并呈现。 |
| **浅/深色主题原生融合** | 全面采用 DSH 原生 `--dsw-alias-*` 语义色变量与 `color-mix`，在浅色模式、深色模式及自定义皮肤下均保持一致的对比度与视觉质感。 |

---

## 快速安装

### 方式一：通过 DSH CLI 直接从 GitHub 安装（推荐）

```bash
# Desktop Profile
dsh plugin --profile desktop add github:qiwu622/dsh-design-preview

# 如使用 Web Profile
dsh plugin --profile web add github:qiwu622/dsh-design-preview
```

### 方式二：本地克隆并以 `link:` 挂载（适合二次开发）

1. 将仓库克隆到你的 DSH 插件目录（Windows 默认为 `%USERPROFILE%\.dsh\plugins\dsh-design-preview`）：

```bash
git clone https://github.com/qiwu622/dsh-design-preview.git ~/.dsh/plugins/dsh-design-preview
```

2. 在对应 Profile 的 `package.json`（如 `~/.dsh/profiles/desktop/package.json`）中添加依赖与 bundle 声明：

```json
{
  "dependencies": {
    "dsh-design-preview": "link:~/.dsh/plugins/dsh-design-preview"
  },
  "dsh": {
    "profile": {
      "bundles": [
        "dsh-design-preview"
      ]
    }
  }
}
```

3. 重启一次 DeepSeek Harness 即可完成服务端与客户端挂载。

---

## 使用指南

1. **开启预览模式**：在对话底部输入栏点击 **`预览模式`**，输入你的页面或组件需求并发送。
   - 服务端会自动向本轮注入设计预览输出契约并临时屏蔽写入/终端工具，确保模型**不会改动项目文件**，只输出 3 套视觉风格迥异的自包含 HTML 方案。
2. **正文内联对比**：生成期间会显示实时绘制进度卡，完成后自动呈现无框左右悬浮画廊，点击左右侧翼或底部胶囊即可丝滑切换。
3. **保留与原地换风格**：
   - 对某套方案基本满意但想多看几个替代项：点击 **`📌 保留此方案`**，再点 **`↻ 刷新其余`** 选择新方向（如“更大胆前卫”“更极简克制”或自定义描述），会在原画廊内静默重绘剩余方案并保留历史批次。
4. **放大精修与元素批注**：
   - 点击主预览图打开放大弹窗，可切换桌面/平板/手机视口；
   - 点击顶部 **`✦ 点选元素批注`**，在预览页中直接点击想修改的按钮、标题或区块，输入具体修改意见，再按需勾选右侧快捷样式胶囊或填写补充说明。
5. **一键落地实施**：
   - 点击 **`选用并立即实施`**，插件会自动关闭预览模式，并将所选方案（若为原地重绘方案则自动附带完整参考 HTML）、全部元素局部批注、快捷样式调整与补充说明汇总发送给主对话，直接落地到你的真实项目代码中。

---

## 架构与原理

```mermaid
flowchart LR
    subgraph Client["客户端 (lib/client.js)"]
        Slot["输入栏 Slot (预览模式 / 画廊入口)"]
        Stage["正文无框悬浮画廊 (StageSlide + DOM 替换)"]
        Modal["放大精修弹窗 (多视口 + 元素点选批注)"]
    end

    subgraph Host["服务端 (lib/index.js · Cordis 插件)"]
        ModeAPI["POST /dsh-preview/mode"]
        RegenAPI["POST /dsh-preview/regenerate"]
        PromptHook["system-prompt/assemble Hook"]
    end

    subgraph Core["DSH 核心服务"]
        LLM["ctx.llm.stream"]
        SysPrompt["System Prompt & Tools"]
    end

    Slot -- "同步会话开关" --> ModeAPI
    ModeAPI --> PromptHook
    PromptHook -- "追加预览契约 & 置空 tools: []" --> SysPrompt
    Stage -- "原地换风格 / 局部重绘" --> RegenAPI
    Modal -- "原地换风格 / 局部重绘" --> RegenAPI
    RegenAPI -- "后台静默流式生成" --> LLM
    LLM -- "解析 dsh-preview 方案返回" --> Stage
```

### 目录结构

```text
dsh-design-preview/
├── package.json        # DSH 插件清单（声明 host 入口、client 入口与 bundle patch）
├── cordis.patch.yml    # Cordis 挂载声明（自动插入插件实例）
├── lib/
│   ├── index.js        # 服务端：模式状态管理、提示词与工具拦截、原地静默重绘路由
│   └── client.js       # 客户端：正文悬浮画廊、流式拦截、大图弹窗、元素批注与主题适配
├── README.md
└── LICENSE
```

---

## 安全模型与边界说明

- **严格沙箱隔离**：所有预览页面均在 `<iframe sandbox="allow-scripts" referrerPolicy="no-referrer">` 中渲染，并强制注入严格的 Content-Security-Policy（`default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'; object-src 'none'`），同时剥离 `<base>`、`meta[http-equiv="refresh"]`、嵌套 `<iframe>`、`<object>` 与 `<embed>`。
- **Owner 权限校验**：服务端路由 `/dsh-preview/mode` 与 `/dsh-preview/regenerate` 均通过 `ctx.connection.admit(req)` 校验 `owner` 身份，拒绝未授权跨源调用。
- **预览阶段防误改文件**：预览模式开启期间，服务端在 `system-prompt/assemble` 中显式将 `tools` 置为空数组 `[]`，从协议层杜绝模型在选型阶段修改本地工作区文件。
- **防更新覆盖**：插件完整驻留在用户目录 `~/.dsh/plugins/` 中，不修改 DSH 安装目录下的 `app.asar`。

### 已知限制

- 预览方案要求为**自包含 HTML**（内联 CSS/JS 或内联 SVG），受沙箱 CSP 限制，外部 CDN 脚本与外链图片不会加载。
- 原地静默换风格依赖当前会话已解析出有效的 `provider / model` 与宿主 `llm` 流式服务。

---

## 许可证

本项目基于 [MIT License](./LICENSE) 开源。
