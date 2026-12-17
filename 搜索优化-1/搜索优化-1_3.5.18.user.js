// ==UserScript==
// @name         百度搜索 - 优化
// @namespace    jason.baidu.clean
// @version      3.5.18
// @description  结果卡片化精修、榜单与引导位清理、三套主题可切换、全局细节美化，并适配手机端
// @author       jason
// @license      MIT
// @icon         https://www.baidu.com/favicon.ico
// @run-at       document-start
// @noframes
// @match        *://www.baidu.com/*
// @match        *://ipv6.baidu.com/*
// @match        *://m.baidu.com/*
// @exclude      *://www.baidu.com/home*
// @exclude      *://www.baidu.com/search*
// @exclude      *://www.baidu.com/link*
// @exclude      *://www.baidu.com/sf*
// @exclude      *://www.baidu.com/s*tn=news*
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

(function () {
  "use strict";

  // 手机端（m.baidu.com）走独立分支：单列、贴边、字号收敛
  const IS_MOBILE = /(^|\.)m\.baidu\.com$/.test(location.hostname);
  if (IS_MOBILE && document.documentElement) {
    document.documentElement.setAttribute("data-bd-mobile", "1");
  }

  // 配置常量定义
  // 用样式隐藏而非删除节点：百度页面脚本会按 id 引用这些容器，
  // 直接 remove 会让它抛异常，进而拖垮挂在 document 上的委托事件（如「百度一下」）
  const SELECTORS = [
    '[id^="r4a"]',
    "#page-hd > div.se-page-hd-content > div.se-head-tablink:last-child",
    "#page-copyright",
    ".s_tab_inner",
    "#rs_new",
    "#foot",
    "#u",
    "#dsdsd99mmmjj7760011",
    "#content_right",
    "#wrapper > div.result-molecule.new-pmd:nth-child(9)",
    // 结果列表里混排的非自然结果
    "[data-tuiguang]",
    '[class*="ec_tuiguang"]',
    '[class*="ec-tuiguang"]',
    // 右侧悬浮动作栏（class 带构建哈希，用前缀匹配；连它的父容器一起隐藏）
    '[class*="action-item_"]',
    '[class*="action-item-download_"]',
    '*:has(> [class*="action-item_"])',
    // 手机端 .ec_wise_ad 一类卡片与「打开百度APP」引导条
    '[class*="ec_wise"]',
    '[class*="ec-wise"]',
    '[class*="wise-ad"]',
    '[class*="result-ad"]',
    '[id*="app-download"]',
    '[class*="app-download"]',
    '[class*="download-banner"]',
    '[class*="open-app"]',
    '[class*="openapp"]',
    '[class*="guide-app"]',
    // 首屏热搜横幅与各榜单（热搜 / 电影 / 小说 / 电视剧等，class 带哈希前缀匹配）
    "#con-at",
    '[class*="boiling-all"]',
    '[class*="boiling-wrapper"]',
    '[class*="boiling-hot-list"]',
    '[class*="hot-item_"]',
    '[class*="hot-score_"]',
    '[class*="c-pc-toppic-card"]',
    // AI 摘要卡底部操作条（复制 / 分享 / 赞踩 / 朗读）
    '[class*="function-area"]',
    '[class*="interaction_"]',
    '[class*="monitor-cards"]',
    // 视频大全聚合卡（多视频网格，入口链接 pd=video）
    '#content_left > div:has(a[href*="pd=video"])',
    // 商品带货聚合卡（商品热卖网格，入口链接 goods_tab / 价格符号 price-symbol_）
    '#content_left > div:has(a[href*="goods_tab"])',
    '#content_left > div:has([class*="price-symbol_"])',
    "#se-common-footer",
    "#ftCon",
    "#footer"
  ];

  // 样式文本：隐藏规则 + 居中规则
  const HIDE_CSS = SELECTORS.map((selector) => selector + " { display: none !important; }").join("\n");

  // 布局：容器放宽到 1080px 居中，结果区单列排布（与 Bing 脚本保持同一版式）
  // 百度原生卡片自带约 654px 固定宽，不撑满会让整列看着贴左，所以统一拉到 100%
  const CENTER_CSS = [
    ".wrapper_wrapper { width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; }",
    "#container { width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; }",
    "#content_left { float: none !important; width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; }",
    "#content_left > div { break-inside: avoid !important; page-break-inside: avoid !important; }",
    "#content_left > div { width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }",
    "html:not([data-bd-mobile]) #page, html:not([data-bd-mobile]) #page_wrapper { float: none !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; text-align: center !important; }",
    // 页码条原生带 150px 左内边距（对齐老版左栏），不清掉会整体偏左，再让它按 flex 居中
    "html:not([data-bd-mobile]) #page > div { display: flex !important; justify-content: center !important; align-items: center !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; }",
    "#head .s_form { margin-left: auto !important; margin-right: auto !important; }"
  ].join("\n");

  // 响应式：窗口收窄后结果区贴边，去掉 1080px 限宽
  const RESPONSIVE_CSS = [
    "@media (max-width: 1100px) {",
    "  html:not([data-bd-mobile]), html:not([data-bd-mobile]) body { overflow-x: hidden !important; }",
    "  html:not([data-bd-mobile]) body,",
    "  html:not([data-bd-mobile]) #wrapper,",
    "  html:not([data-bd-mobile]) .wrapper_wrapper,",
    "  html:not([data-bd-mobile]) .head_wrapper,",
    "  html:not([data-bd-mobile]) .s_form,",
    "  html:not([data-bd-mobile]) .s_form_wrapper,",
    "  html:not([data-bd-mobile]) #container,",
    "  html:not([data-bd-mobile]) #content_left { width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }",
    "  html:not([data-bd-mobile]) #content_left > div { width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }",
    "}",
    "@media (max-width: 640px) {",
    "  html:not([data-bd-mobile]) #content_left > div { padding: 15px 16px !important; margin-bottom: 12px !important; }",
    "  html:not([data-bd-mobile]) #content_left { font-size: 14px !important; }",
    "}"
  ].join("\n");

  // 三套主题：只切换 html 上的 data-bd-theme，所有颜色走 CSS 变量
  const THEME_CSS = `
html[data-bd-theme] {
  --bd-font: "HarmonyOS Sans SC", "Source Han Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
  --bd-font-display: var(--bd-font);
  --bd-radius: 14px;
  --bd-gap: 16px;
}
html[data-bd-theme="minimal"] {
  --bd-page-bg: #ffffff;
  --bd-bar: rgba(255, 255, 255, 0.9);
  --bd-card: #ffffff;
  --bd-border: #e7e9ef;
  --bd-title: #14161c;
  --bd-text: #3f4550;
  --bd-meta: #8b919d;
  --bd-accent: #0f766e;
  --bd-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
  --bd-shadow-hover: 0 12px 30px rgba(15, 23, 42, 0.12);
}
html[data-bd-theme="glass"] {
  --bd-page-bg: linear-gradient(160deg, #eef4ff 0%, #f7f2ff 45%, #eafaf7 100%);
  --bd-bar: rgba(255, 255, 255, 0.55);
  --bd-card: rgba(255, 255, 255, 0.62);
  --bd-border: rgba(255, 255, 255, 0.75);
  --bd-title: #10233d;
  --bd-text: #38495f;
  --bd-meta: #5d6d82;
  --bd-accent: #0369a1;
  --bd-shadow: 0 10px 30px rgba(2, 32, 71, 0.08);
  --bd-shadow-hover: 0 18px 44px rgba(2, 32, 71, 0.16);
}
html[data-bd-theme="paper"] {
  --bd-page-bg: #f6f1e7;
  --bd-bar: rgba(246, 241, 231, 0.9);
  --bd-card: #fffdf7;
  --bd-border: #e4dac6;
  --bd-title: #2b2622;
  --bd-text: #4a423a;
  --bd-meta: #8a7d69;
  --bd-accent: #9c3d2e;
  --bd-shadow: 0 2px 0 rgba(88, 66, 40, 0.05);
  --bd-shadow-hover: 0 12px 26px rgba(88, 66, 40, 0.14);
  --bd-font-display: "Source Han Serif SC", "Noto Serif SC", "Songti SC", SimSun, serif;
}

/* 页面底色与基础字体 */
html[data-bd-theme] body {
  background: var(--bd-page-bg) !important;
  background-attachment: fixed !important;
  color: var(--bd-text) !important;
  font-family: var(--bd-font) !important;
}

/* 全局：文本选中色、焦点可见性、滚动条 */
html[data-bd-theme] ::selection {
  background: color-mix(in srgb, var(--bd-accent) 22%, transparent) !important;
}
html[data-bd-theme] a:focus-visible,
html[data-bd-theme] button:focus-visible,
html[data-bd-theme] input:focus-visible {
  outline: 2px solid var(--bd-accent) !important;
  outline-offset: 2px !important;
}
html[data-bd-theme] ::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
html[data-bd-theme] ::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--bd-meta) 35%, transparent) !important;
  border-radius: 999px;
  border: 2px solid transparent !important;
  background-clip: content-box !important;
}
html[data-bd-theme] ::-webkit-scrollbar-track {
  background: transparent !important;
}

/* 顶部搜索栏 */
html[data-bd-theme] #head {
  background: var(--bd-bar) !important;
  -webkit-backdrop-filter: blur(16px) saturate(1.25) !important;
  backdrop-filter: blur(16px) saturate(1.25) !important;
  border-bottom: 1px solid var(--bd-border) !important;
  padding: 12px 0 !important;
}
html[data-bd-theme] #head .s_form {
  max-width: 920px !important;
}
html[data-bd-theme] #head input[type="text"],
html[data-bd-theme] #head input:not([type]),
html[data-bd-theme] #head .s_ipt_wr {
  border-radius: 999px !important;
  border: 1px solid var(--bd-border) !important;
  background: var(--bd-card) !important;
  color: var(--bd-text) !important;
  box-shadow: var(--bd-shadow) !important;
}
html[data-bd-theme] #head input[type="text"]:focus,
html[data-bd-theme] #head input:not([type]):focus {
  border-color: var(--bd-accent) !important;
}
html[data-bd-theme] #head .s_btn,
html[data-bd-theme] #head button {
  border-radius: 999px !important;
  border: none !important;
  background: var(--bd-accent) !important;
  color: #ffffff !important;
}

/* 频道导航条（综合 / 资讯 / 视频 / 笔记…）接入主题色 */
html[data-bd-theme] .result-molecule a,
html[data-bd-theme] .s_tab a,
html[data-bd-theme] .s_nav a {
  color: var(--bd-text) !important;
  text-decoration: none !important;
}
html[data-bd-theme] .result-molecule a:hover,
html[data-bd-theme] .s_tab a:hover,
html[data-bd-theme] .s_nav a:hover {
  color: var(--bd-accent) !important;
}
html[data-bd-theme] .result-molecule a.active,
html[data-bd-theme] .result-molecule a.cur,
html[data-bd-theme] .result-molecule a.this,
html[data-bd-theme] .s_tab a.active,
html[data-bd-theme] .s_tab a.cur {
  color: var(--bd-accent) !important;
  font-weight: 600 !important;
}

/* 结果列表：卡片化 + 宽松排版 */
html[data-bd-theme] #content_left {
  font-family: var(--bd-font) !important;
  font-size: 15px !important;
  line-height: 1.9 !important;
  color: var(--bd-text) !important;
}
html[data-bd-theme] #content_left > div {
  background: var(--bd-card) !important;
  border: 1px solid var(--bd-border) !important;
  border-radius: var(--bd-radius) !important;
  box-shadow: var(--bd-shadow) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  backdrop-filter: blur(12px) !important;
  padding: 20px 22px !important;
  margin-bottom: var(--bd-gap) !important;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease !important;
}
html[data-bd-theme] #content_left > div:hover {
  transform: translateY(-2px) !important;
  box-shadow: var(--bd-shadow-hover) !important;
  border-color: var(--bd-accent) !important;
}
html[data-bd-theme] #content_left h3,
html[data-bd-theme] #content_left h3 a {
  font-family: var(--bd-font-display) !important;
  font-size: 19px !important;
  line-height: 1.55 !important;
  font-weight: 700 !important;
  letter-spacing: 0.01em !important;
  margin-bottom: 10px !important;
  color: var(--bd-title) !important;
  text-decoration: none !important;
}
html[data-bd-theme] #content_left h3 a:hover {
  color: var(--bd-accent) !important;
}
/* 摘要：正文色、宽松行高，与标题拉开层级 */
html[data-bd-theme] #content_left .c-abstract,
html[data-bd-theme] #content_left [class*="abstract"],
html[data-bd-theme] #content_left [class*="summary-gap"],
html[data-bd-theme] #content_left [class*="content-right"],
html[data-bd-theme] #content_left [class*="desc"] {
  color: var(--bd-text) !important;
  font-size: 14.5px !important;
  line-height: 1.85 !important;
  margin-top: 6px !important;
}
/* 来源 / 域名 / 时间：弱化小字 */
html[data-bd-theme] #content_left .c-row,
html[data-bd-theme] #content_left .cosc-card-footer,
html[data-bd-theme] #content_left [class*="source_"],
html[data-bd-theme] #content_left [class*="prefix-time"],
html[data-bd-theme] #content_left [class*="color-text-minor"] {
  color: var(--bd-meta) !important;
  font-size: 12.5px !important;
}
html[data-bd-theme] #content_left em {
  color: var(--bd-accent) !important;
  font-style: normal !important;
  font-weight: 600 !important;
}
html[data-bd-theme] #content_left a {
  color: var(--bd-accent) !important;
}
html[data-bd-theme] #content_left a:hover {
  text-decoration: underline !important;
  text-underline-offset: 3px !important;
}
/* 卡片内图片统一圆角，避免直角贴图突兀 */
html[data-bd-theme] #content_left img {
  border-radius: 10px !important;
}

/* 右侧栏 */
html[data-bd-theme] #rs,
html[data-bd-theme] .rs-wrapper,
html[data-bd-theme] #right,
html[data-bd-theme] #content_right {
  background: var(--bd-card) !important;
  border: 1px solid var(--bd-border) !important;
  border-radius: var(--bd-radius) !important;
  box-shadow: var(--bd-shadow) !important;
  padding: 18px !important;
}

/* 页码条：圆形页码，上一页/下一页由脚本替换成尖括号 */
html[data-bd-theme]:not([data-bd-mobile]) #page a,
html[data-bd-theme]:not([data-bd-mobile]) #page span,
html[data-bd-theme]:not([data-bd-mobile]) #page strong {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 36px !important;
  height: 36px !important;
  min-width: 36px !important;
  padding: 0 !important;
  margin: 0 5px !important;
  border-radius: 50% !important;
  border: 1px solid var(--bd-border) !important;
  background: var(--bd-card) !important;
  color: var(--bd-text) !important;
  font-size: 14px !important;
  line-height: 1 !important;
  text-decoration: none !important;
  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease !important;
}
html[data-bd-theme]:not([data-bd-mobile]) #page a:hover,
html[data-bd-theme]:not([data-bd-mobile]) #page strong,
html[data-bd-theme]:not([data-bd-mobile]) #page .cur {
  background: var(--bd-accent) !important;
  border-color: var(--bd-accent) !important;
  color: #ffffff !important;
  transform: translateY(-1px) !important;
}
`.trim();

  // 手机端样式：单列、贴边、字号收敛；桌面那套 1080px 限宽在手机上不生效
  const MOBILE_CSS = `
html[data-bd-mobile] body {
  -webkit-text-size-adjust: 100% !important;
}

/* 强制单列，覆盖页面自带的任何多列规则 */
html[data-bd-mobile] #results,
html[data-bd-mobile] #content_left,
html[data-bd-mobile] .c-result,
html[data-bd-mobile] .result {
  column-count: 1 !important;
  column-span: none !important;
}

/* 容器：手机上贴边铺满；在桌面窄窗口里最多 680px 并居中，
   否则卡片会被拉到整屏宽度，字号被冲淡得很难看 */
html[data-bd-mobile] #results,
html[data-bd-mobile] #content_left,
html[data-bd-mobile] .se-common-layout {
  width: auto !important;
  max-width: 680px !important;
  float: none !important;
  margin-left: auto !important;
  margin-right: auto !important;
  padding: 10px 12px 20px !important;
  box-sizing: border-box !important;
}

/* 结果卡片 */
html[data-bd-mobile] #results > div,
html[data-bd-mobile] .c-result {
  background: var(--bd-card) !important;
  border: 1px solid var(--bd-border) !important;
  border-radius: 10px !important;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04) !important;
  padding: 12px 13px !important;
  margin: 0 0 8px !important;
  break-inside: avoid !important;
}
html[data-bd-mobile] #results h3,
html[data-bd-mobile] #results h3 a,
html[data-bd-mobile] .c-result h3,
html[data-bd-mobile] .c-result h3 a {
  font-family: var(--bd-font-display) !important;
  font-size: 16px !important;
  line-height: 1.45 !important;
  font-weight: 600 !important;
  letter-spacing: 0.01em !important;
  color: var(--bd-title) !important;
  text-decoration: none !important;
  margin-bottom: 8px !important;
}
html[data-bd-mobile] #results .c-abstract,
html[data-bd-mobile] #results [class*="summary-gap"],
html[data-bd-mobile] .c-result [class*="summary-gap"] {
  font-size: 13.5px !important;
  line-height: 1.72 !important;
  color: var(--bd-text) !important;
}
html[data-bd-mobile] #results em,
html[data-bd-mobile] .c-result em {
  color: var(--bd-accent) !important;
  font-style: normal !important;
  font-weight: 600 !important;
}
html[data-bd-mobile] #results a,
html[data-bd-mobile] .c-result a {
  color: var(--bd-accent) !important;
}

/* 手机端：去掉顶部 logo、顶部搜索框和底部搜索框，只留结果 */
html[data-bd-mobile] #logo,
html[data-bd-mobile] .se-logo,
html[data-bd-mobile] [class*="se-logo"],
html[data-bd-mobile] #head,
html[data-bd-mobile] #header,
html[data-bd-mobile] .se-common-header,
html[data-bd-mobile] #index-bar,
html[data-bd-mobile] .se-header,
html[data-bd-mobile] #sch-form,
html[data-bd-mobile] #index-form,
html[data-bd-mobile] #sf,
html[data-bd-mobile] #search-form,
html[data-bd-mobile] .se-search-form,
html[data-bd-mobile] #page-bottom,
html[data-bd-mobile] .se-page-bottom,
html[data-bd-mobile] #bottom-search,
html[data-bd-mobile] .se-bottom-search,
html[data-bd-mobile] [id*="bottom-search"],
html[data-bd-mobile] [class*="bottom-search"] {
  display: none !important;
}

/* 手机端：页面原本用 #page-bd::before 给顶部栏留了一条 20px 白色占位条，
   顶栏收掉后它就成了一条悬在结果上方的白杠，一并去掉 */
html[data-bd-mobile] #page-bd::before,
html[data-bd-mobile] .se-page-bd::before {
  content: none !important;
  display: none !important;
}

/* 手机端：顶部残留的头像 / 登录入口 */
html[data-bd-mobile] [class*="avatar"],
html[data-bd-mobile] [id*="avatar"],
html[data-bd-mobile] .se-common-user,
html[data-bd-mobile] .se-user,
html[data-bd-mobile] [class*="user-info"],
html[data-bd-mobile] [id*="user-info"],
html[data-bd-mobile] [class*="login-entry"],
html[data-bd-mobile] [id*="login-entry"],
html[data-bd-mobile] [class*="login"],
html[data-bd-mobile] [id*="login"],
html[data-bd-mobile] [class*="account"],
html[data-bd-mobile] [class*="personal"],
html[data-bd-mobile] [class*="portrait"],
html[data-bd-mobile] [class*="head-img"],
html[data-bd-mobile] [class*="se-common-user"],
html[data-bd-mobile] .se-page-hd,
html[data-bd-mobile] #page-hd {
  display: none !important;
}

`.trim();

  const CSS_TEXT = [HIDE_CSS, CENTER_CSS, THEME_CSS, MOBILE_CSS, RESPONSIVE_CSS].join("\n");

  // 优先用 constructable stylesheet：它挂在 document 上，页面重建 DOM 也清不掉，
  // 这解决了首次进入时样式未生效、刷新一次才生效的问题
  function applyStyles() {
    if (document.adoptedStyleSheets) {
      try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(CSS_TEXT);
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
        return;
      } catch (e) {
        // 不支持时退回到 style 标签
      }
    }
    const style = document.createElement("style");
    style.textContent = CSS_TEXT;
    (document.head || document.documentElement).appendChild(style);
  }

  // 主题：三套亮色，右下角浮动按钮循环切换，选择结果持久化到脚本存储
  const THEMES = ["minimal", "glass", "paper"];
  const THEME_LABELS = { minimal: "极简", glass: "玻璃", paper: "纸张" };
  const STORAGE_KEY = "bd_theme";

  function readTheme() {
    try {
      const saved = typeof GM_getValue === "function" ? GM_getValue(STORAGE_KEY, "minimal") : "minimal";
      if (THEMES.indexOf(saved) >= 0) return saved;
    } catch (e) {
      // 读取失败时用默认主题
    }
    return "minimal";
  }

  function saveTheme(name) {
    try {
      if (typeof GM_setValue === "function") GM_setValue(STORAGE_KEY, name);
    } catch (e) {
      // 持久化失败不影响当次生效
    }
  }

  let theme = readTheme();

  function renderSwitcher() {
    let button = document.getElementById("bd-theme-switch");
    if (!button) {
      button = document.createElement("button");
      button.id = "bd-theme-switch";
      button.type = "button";
      // 定位与尺寸走内联，配色全部引用主题变量，跟随主题变化
      button.style.cssText = [
        "position:fixed",
        "right:22px",
        "bottom:26px",
        "z-index:2147483647",
        "width:54px",
        "height:54px",
        "border-radius:50%",
        "cursor:pointer",
        "color:#ffffff",
        "background:var(--bd-accent)",
        "border:1px solid rgba(255,255,255,0.35)",
        "box-shadow:var(--bd-shadow-hover)",
        "font-size:13px",
        "font-weight:600",
        "letter-spacing:0.04em",
        "transition:transform 0.2s ease, background 0.2s ease"
      ].join(";");
      if (IS_MOBILE) {
        // 手机端缩小、贴右下角，半透明避免压住正文
        button.style.right = "10px";
        button.style.bottom = "22px";
        button.style.width = "40px";
        button.style.height = "40px";
        button.style.fontSize = "11px";
        button.style.opacity = "0.86";
      }
      button.addEventListener("click", function () {
        theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
        applyTheme();
      });
      button.addEventListener("mouseenter", function () {
        button.style.transform = "translateY(-2px)";
      });
      button.addEventListener("mouseleave", function () {
        button.style.transform = "";
      });
      document.documentElement.appendChild(button);
    }
    button.textContent = THEME_LABELS[theme];
    button.title = "当前主题：" + THEME_LABELS[theme] + "，点击切换";
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-bd-theme", theme);
    saveTheme(theme);
    renderSwitcher();
  }

  // 页码条的「上一页 / 下一页」换成尖括号：用包含匹配，容忍图标和空白
  const PAGER_MAP = [
    { test: "上一页", symbol: "<" },
    { test: "下一页", symbol: ">" }
  ];

  // 手机端 #page 是结果列表容器，不是页码条，整段跳过，翻页样式交给页面自带
  const PAGER_ROOTS = IS_MOBILE ? "" : "#page, #page_wrapper";

  function restylePager() {
    if (!PAGER_ROOTS) return;
    const roots = document.querySelectorAll(PAGER_ROOTS);
    for (const root of roots) {
      const nodes = root.querySelectorAll("*");
      for (const node of nodes) {
        // 只处理叶子节点，避免清掉子元素
        if (node.children.length > 0) continue;
        const text = node.textContent.trim();
        if (!text) continue;
        for (const item of PAGER_MAP) {
          if (text.indexOf(item.test) >= 0) {
            node.textContent = item.symbol;
            break;
          }
        }
      }
    }
  }

  // 相关搜索 / 其他人还在搜等榜单块、满意度反馈条：与结果卡同 class，只能按文本判定后整块隐藏
  const BOARD_TITLE_RE = /(大家还在搜|相关搜索|相关推荐|热搜榜|排行榜|热门搜索|你觉得满意吗|满意度)/;
  // 视频大全聚合卡：多视频网格，入口链接 pd=video；文本兜底「视频大全 / 高清在线观看」
  const VIDEO_AGG_RE = /(视频大全|高清在线观看)/;
  // 商品带货聚合卡：商品热卖网格，入口链接 goods_tab 或价格符号 price-symbol_；文本兜底电商导购词
  const GOODS_CARD_RE = /(全网热卖|商品大全|京东自营|天猫旗舰|淘宝精选|百亿补贴|爱采购|批发厂家|价格仅作参考|商家官网为准)/;

  function hideRelatedBoards() {
    if (!document.body) return;
    const cards = document.querySelectorAll("#content_left > div, #results > div");
    for (const card of cards) {
      if (card.id === "page" || card.querySelector("#page")) continue;
      const heading = card.querySelector("h2, h3, [class*='title_']");
      const headText = (heading ? heading.textContent : "").trim().slice(0, 24);
      const bodyText = card.textContent.trim().slice(0, 24);
      const isBoard = BOARD_TITLE_RE.test(headText) || BOARD_TITLE_RE.test(bodyText);
      const isVideoAgg = !!card.querySelector('a[href*="pd=video"], a[href*="vsearch"][href*="video"]')
        || VIDEO_AGG_RE.test(headText) || VIDEO_AGG_RE.test(bodyText);
      const isGoodsCard = !!card.querySelector('a[href*="goods_tab"], [class*="price-symbol_"]')
        || GOODS_CARD_RE.test(headText) || GOODS_CARD_RE.test(bodyText);
      if (isBoard || isVideoAgg || isGoodsCard) {
        card.style.setProperty("display", "none", "important");
      }
    }
  }

  // 翻页后页码条会被整块替换，挂在旧节点上的观察器会失效，所以监听整个 body 并防抖
  let pagerTimer = null;

  function scheduleRestylePager() {
    if (pagerTimer) return;
    pagerTimer = setTimeout(function () {
      pagerTimer = null;
      restylePager();
      hideRelatedBoards();
      renderSwitcher();
    }, 300);
  }

  function watchPager() {
    if (!document.body) return;
    if (document.body.getAttribute("data-bd-pager-watch") === "1") return;
    document.body.setAttribute("data-bd-pager-watch", "1");
    new MutationObserver(scheduleRestylePager).observe(document.body, {
      childList: true,
      subtree: true
    });
    window.addEventListener("pageshow", scheduleRestylePager);
    window.addEventListener("popstate", scheduleRestylePager);
  }

  // 手机端：顶部与底部的搜索区一起收掉。页面可能用 form，也可能用 div 包一层，
  // 所以除了上面的 CSS 规则，再按「form 里带文本输入框且不在结果区」兜一次
  function hideSearchForms() {
    if (!IS_MOBILE) return;
    const forms = document.querySelectorAll("form");
    for (const form of forms) {
      const hasInput = form.querySelector('input[type="text"], input[type="search"], input:not([type])');
      if (!hasInput) continue;
      if (form.closest("#results, .c-result, .result")) continue;
      form.style.setProperty("display", "none", "important");
    }
  }

  // 手机端：只保留包含结果列表的那个顶层块，其余（顶栏、头像、底栏、悬浮条）整块收掉
  function pruneToResults() {
    if (!IS_MOBILE || !document.body) return;
    const results = document.querySelector("#results, .c-result");
    if (!results) return;
    for (const child of document.body.children) {
      if (child === results || child.contains(results)) continue;
      if (child.tagName === "SCRIPT" || child.tagName === "STYLE") continue;
      if (child.id === "bd-theme-switch") continue;
      child.style.setProperty("display", "none", "important");
    }
  }

  // 兜底：顶部 110px 内、不在结果区的小图标块（头像 / 登录入口）。
  // 这类元素 class 带构建哈希，只能按位置 + 体型 + 图标特征判断
  function hideTopIcons() {
    if (!IS_MOBILE || !document.body) return;
    const nodes = document.body.querySelectorAll("a, div, span, img, svg, i, button");
    for (const el of nodes) {
      if (el.closest("#results, .c-result, .result, #bd-theme-switch")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 10 || rect.width > 140) continue;
      if (rect.height < 10 || rect.height > 90) continue;
      if (rect.top < 0 || rect.top > 110) continue;
      if (el.textContent.trim().length > 2) continue;
      const hasIcon = el.matches("img, svg, i, button") || !!el.querySelector("svg, img, i");
      const bg = getComputedStyle(el).backgroundImage;
      if (!hasIcon && (!bg || bg === "none")) continue;
      el.style.setProperty("display", "none", "important");
    }
  }

  // 手机端：结果列表上方那一整条（顶部栏、登录头像、导航 tab）往往是 #results 的兄弟
  // 或同一个 wrapper 里的兄弟，pruneToResults 只管 body 直属子节点收不干净，这里按位置再兜一次
  function pruneAboveResults() {
    if (!IS_MOBILE || !document.body) return;
    const results = document.querySelector("#results");
    if (!results) return;
    const resultTop = results.getBoundingClientRect().top + window.scrollY;
    if (resultTop <= 4) return;
    const nodes = document.body.querySelectorAll("*");
    for (const el of nodes) {
      if (el === results || el.contains(results)) continue;
      if (el.closest("#results, .c-result, .result, #bd-theme-switch")) continue;
      if (el.querySelector("#results, .c-result, .result")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.height === 0 || rect.width === 0) continue;
      const top = rect.top + window.scrollY;
      if (top + rect.height > resultTop + 4) continue;
      if (top > 220) continue;
      el.style.setProperty("display", "none", "important");
    }
  }

  // 手机端：任何吸顶 / 固定定位的横条（顶栏、返回条、登录浮层）只要不含结果卡就收掉
  function hideFixedBars() {
    if (!IS_MOBILE || !document.body) return;
    const nodes = document.body.querySelectorAll("*");
    for (const el of nodes) {
      if (el.closest("#bd-theme-switch")) continue;
      if (el.querySelector("#results, .c-result, .result")) continue;
      const pos = getComputedStyle(el).position;
      if (pos !== "fixed" && pos !== "sticky") continue;
      const rect = el.getBoundingClientRect();
      if (rect.height === 0 || rect.width === 0) continue;
      if (rect.top > 120) continue;
      el.style.setProperty("display", "none", "important");
    }
  }

  function refreshPageExtras() {
    restylePager();
    hideRelatedBoards();
    hideSearchForms();
    pruneToResults();
    hideTopIcons();
    pruneAboveResults();
    hideFixedBars();
    watchPager();
  }

  applyStyles();
  applyTheme();
  refreshPageExtras();
  // 首次进入时页面可能整段重建，重建后再补一次
  document.addEventListener("DOMContentLoaded", function () {
    applyStyles();
    renderSwitcher();
    refreshPageExtras();
  }, { once: true });
  window.addEventListener("load", function () {
    applyStyles();
    renderSwitcher();
    refreshPageExtras();
  }, { once: true });
  // 页码条晚于 load 才渲染，且可能被页面重绘，多补几个时间点
  setTimeout(refreshPageExtras, 800);
  setTimeout(refreshPageExtras, 2000);
  setTimeout(refreshPageExtras, 4000);
})();
