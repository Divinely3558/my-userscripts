// ==UserScript==
// @name         百度搜索优化
// @namespace    jason.search.clean
// @version      1.0.0
// @description  百度搜索结果页卡片化限宽重排，清理非自然结果与榜单位，含三套可切换主题与移动端适配；仅在本地记住主题选择，不联网、不收集数据
// @tag          搜索
// @tag          界面美化
// @tag          样式调整
// @tag          主题
// @tag          移动端
// @author       jason
// @license      MIT
// @homepageURL  https://gitee.com/Portly6152/my-userscripts
// @supportURL   https://gitee.com/Portly6152/my-userscripts/issues
// @downloadURL  https://gitee.com/Portly6152/my-userscripts/raw/main/baidu-search/baidu-search.user.js
// @updateURL    https://gitee.com/Portly6152/my-userscripts/raw/main/baidu-search/baidu-search.user.js
// @run-at       document-start
// @noframes
// @match        *://*.baidu.com/*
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

  // ─────────────────────────────────────────────────────────────────────
  // 站点标识：本脚本仅作用于百度搜索（内部代号 A）
  // ─────────────────────────────────────────────────────────────────────

  // 移动端判定：先看移动站域名，再叠加移动 UA 兜底，避免重定向到桌面域名后漏判
  const IS_MOBILE =
    /(^|\.)m\.baidu\.com$/.test(location.hostname) ||
    /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony/i.test(navigator.userAgent);
  if (IS_MOBILE && document.documentElement) {
    document.documentElement.setAttribute("data-sx-mobile", "1");
  }

  // 主页判定：根路径视为主页（结果页 /s 等路径不算主页），主页走精简规则
  const IS_HOME_PAGE = /^\/(index\.(html|htm))?$/i.test(location.pathname);
  if (IS_HOME_PAGE && document.documentElement) {
    document.documentElement.setAttribute("data-sx-home", "1");
  }

  // ─────────────────────────────────────────────────────────────────────
  // CSS 生成辅助：统一前缀，避免每条规则重复书写选择器前缀
  // T=主题态，DM=桌面非移动，MB=移动态
  // ─────────────────────────────────────────────────────────────────────
  const T = "html[data-sx-theme]";
  const DM = "html:not([data-sx-mobile])";
  const MB = "html[data-sx-mobile]";
  // px(前缀, 选择器数组, 属性串) → 拼接成一组规则
  const px = (prefix, sels, props) => sels.map((s) => `${prefix} ${s} {\n  ${props}\n}`).join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 隐藏清单：只改样式、不移除节点。页面脚本会按 id/节点引用容器，
  // 直接 remove 会让它抛异常，进而拖垮挂在 document 上的委托事件。
  // ─────────────────────────────────────────────────────────────────────
  const HIDE_SELECTORS = [
    '[id^="r4a"]',
    "#page-hd > div.se-page-hd-content > div.se-head-tablink:last-child",
    "#page-copyright", ".s_tab_inner", "#rs_new", "#foot", "#u",
    "#dsdsd99mmmjj7760011", "#content_right",
    "#wrapper > div.result-molecule.new-pmd:nth-child(9)",
    "[data-tuiguang]", '[class*="ec_tuiguang"]', '[class*="ec-tuiguang"]',
    '[class*="action-item_"]', '[class*="action-item-download_"]',
    '*:has(> [class*="action-item_"])',
    '[class*="ec_wise"]', '[class*="ec-wise"]', '[class*="wise-ad"]', '[class*="result-ad"]',
    '[id*="app-download"]', '[class*="app-download"]', '[class*="download-banner"]',
    '[class*="open-app"]', '[class*="openapp"]', '[class*="guide-app"]',
    "#con-at", '[class*="boiling-all"]', '[class*="boiling-wrapper"]',
    '[class*="boiling-hot-list"]', '[class*="hot-item_"]', '[class*="hot-score_"]',
    '[class*="c-pc-toppic-card"]',
    '[class*="function-area"]', '[class*="interaction_"]', '[class*="monitor-cards"]',
    '#content_left > div:has(a[href*="pd=video"])',
    '#content_left > div:has(a[href*="goods_tab"])',
    '#content_left > div:has([class*="price-symbol_"])',
    "#se-common-footer", "#ftCon", "#footer", "#result_logo"
  ];
  const HIDE_CSS = HIDE_SELECTORS.map((s) => `${s} { display: none !important; }`).join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 布局居中：主容器限宽 1080px 居中，结果区单列排布
  // ─────────────────────────────────────────────────────────────────────
  const CENTER_CSS = [
    px(DM, [".wrapper_wrapper", "#container", "#content_left"],
      "width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important;"),
    px(DM, ["#content_left > div"],
      "break-inside: avoid !important; page-break-inside: avoid !important; width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    px(DM, ["#page, #page_wrapper"],
      "display: block !important; visibility: visible !important; float: none !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; text-align: center !important;"),
    px(DM, ["#page > div"],
      "display: flex !important; justify-content: center !important; align-items: center !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important;"),
    "#head .s_form { margin-left: auto !important; margin-right: auto !important; }",
    px(DM, ["#head"], "margin: 0 auto 0 !important;")
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 响应式：窗口收窄后结果区贴边，去掉限宽；窄屏收紧卡片内边距与字号
  // ─────────────────────────────────────────────────────────────────────
  const RESPONSIVE_CSS = [
    "@media (max-width: 1100px) {",
    `  ${DM}, ${DM} body { overflow-x: hidden !important; }`,
    px(DM, ["body", "#wrapper", ".wrapper_wrapper", ".head_wrapper", ".s_form", ".s_form_wrapper",
      "#container", "#content_left"],
      "width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    px(DM, ["#content_left > div"],
      "width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    "}",
    "@media (max-width: 640px) {",
    px(DM, ["#content_left > div"], "padding: 15px 16px !important; margin-bottom: 12px !important;"),
    px(DM, ["#content_left"], "font-size: 14px !important;"),
    "}"
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 主页精简：根路径只保留 logo 与搜索框，隐藏导航 / 热点 / 卡片 / 页脚，白底
  // 选择器均带 data-sx-home 作用域，结果页无此标记，不影响结果页版式
  // ─────────────────────────────────────────────────────────────────────
  const HOME_HIDE = [
    "#s_top_wrap", ".s_top_container", "#s_tab",
    "#s-hotsearch-wrapper", "#chat-input-extension",
    "#s_side_wrapper", "#bottom_layer",
    // 文心助手推荐气泡（搜索框下方引导卡）
    "#s_wrap .panel-list", "a[class*=\"guide-container\"]",
    // 热搜入口菜单与常用卡片（含 manCard 热搜榜单行）
    "#s_main", "#s_mancard_main", "#s-main-card-wrapper"
  ];
  const HOME_LAYOUT = [
    "html[data-sx-home] #head { min-height: 100vh !important; display: flex !important; flex-direction: column !important; justify-content: center !important; align-items: center !important; }",
    "html[data-sx-home] #head_wrapper { display: flex !important; flex-direction: column !important; align-items: center !important; width: 100% !important; max-width: 760px !important; }",
    "html[data-sx-home] #lg { margin: 0 auto 22px !important; }",
    "html[data-sx-home] #main-wrapper { width: 100% !important; }",
    "html[data-sx-home] #head { margin-top: -10vh !important; }",
    "html[data-sx-home] body { overflow: hidden !important; }",
    "html[data-sx-home] #chat-input-panel { max-height: 250px !important; overflow-y: auto !important; overflow-x: hidden !important; scrollbar-width: none !important; }",
    "html[data-sx-home] #chat-input-panel::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }"
  ];
  const HOME_CSS = [
    "html[data-sx-home], html[data-sx-home] body { background: #ffffff !important; background-image: none !important; }",
    HOME_HIDE.map((s) => `html[data-sx-home] ${s} { display: none !important; }`).join("\n"),
    HOME_LAYOUT.join("\n")
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 三套主题：只切换 html 上的 data-sx-theme，所有颜色走 CSS 变量 --sx-*
  // ─────────────────────────────────────────────────────────────────────
  const THEME_CSS = [
    `${T} {
  --sx-font: "HarmonyOS Sans SC", "Source Han Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
  --sx-font-display: var(--sx-font);
  --sx-radius: 14px;
  --sx-gap: 16px;
}`,
    `${T}[data-sx-theme="minimal"] {
  --sx-page-bg: #ffffff; --sx-bar: rgba(255,255,255,0.9); --sx-card: #ffffff; --sx-border: #e7e9ef;
  --sx-title: #14161c; --sx-text: #3f4550; --sx-meta: #8b919d; --sx-accent: #0f766e;
  --sx-shadow: 0 1px 3px rgba(15,23,42,0.06); --sx-shadow-hover: 0 12px 30px rgba(15,23,42,0.12);
}`,
    `${T}[data-sx-theme="glass"] {
  --sx-page-bg: linear-gradient(160deg, #eef4ff 0%, #f7f2ff 45%, #eafaf7 100%);
  --sx-bar: rgba(255,255,255,0.55); --sx-card: rgba(255,255,255,0.62); --sx-border: rgba(255,255,255,0.75);
  --sx-title: #10233d; --sx-text: #38495f; --sx-meta: #5d6d82; --sx-accent: #0369a1;
  --sx-shadow: 0 10px 30px rgba(2,32,71,0.08); --sx-shadow-hover: 0 18px 44px rgba(2,32,71,0.16);
}`,
    `${T}[data-sx-theme="paper"] {
  --sx-page-bg: #f6f1e7; --sx-bar: rgba(246,241,231,0.9); --sx-card: #fffdf7; --sx-border: #e4dac6;
  --sx-title: #2b2622; --sx-text: #4a423a; --sx-meta: #8a7d69; --sx-accent: #9c3d2e;
  --sx-shadow: 0 2px 0 rgba(88,66,40,0.05); --sx-shadow-hover: 0 12px 26px rgba(88,66,40,0.14);
  --sx-font-display: "Source Han Serif SC", "Noto Serif SC", "Songti SC", SimSun, serif;
}`,
    // 页面底色与基础字体
    px(T, ["body"],
      "background: var(--sx-page-bg) !important; background-attachment: fixed !important; color: var(--sx-text) !important; font-family: var(--sx-font) !important;"),
    // 全局：选中色、焦点可见性、滚动条
    px(T, ["::selection"], "background: color-mix(in srgb, var(--sx-accent) 22%, transparent) !important;"),
    px(T, ["a:focus-visible", "button:focus-visible", "input:focus-visible"],
      "outline: 2px solid var(--sx-accent) !important; outline-offset: 2px !important;"),
    `${T} ::-webkit-scrollbar { width: 10px; height: 10px; }`,
    px(T, ["::-webkit-scrollbar-thumb"],
      "background: color-mix(in srgb, var(--sx-meta) 35%, transparent) !important; border-radius: 999px; border: 2px solid transparent !important; background-clip: content-box !important;"),
    px(T, ["::-webkit-scrollbar-track"], "background: transparent !important;"),

    // 顶部搜索栏
    px(T, ["#head"],
      "background: var(--sx-bar) !important; -webkit-backdrop-filter: blur(16px) saturate(1.25) !important; backdrop-filter: blur(16px) saturate(1.25) !important; border-bottom: 1px solid var(--sx-border) !important; padding: 12px 0 !important;"),
    `${T} #head .s_form { max-width: 760px !important; }`,
    px(T, ["#head input[type=\"text\"]", "#head input:not([type])", "#head .s_ipt_wr"],
      "border-radius: 999px !important; border: 1px solid var(--sx-border) !important; background: var(--sx-card) !important; color: var(--sx-text) !important; box-shadow: var(--sx-shadow) !important;"),
    px(T, ["#head input[type=\"text\"]:focus", "#head input:not([type]):focus"], "border-color: var(--sx-accent) !important;"),
    px(T, ["#head .s_btn", "#head button"],
      "border-radius: 999px !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important;"),

    // 频道导航条接入主题色
    px(T, [".result-molecule a", ".s_tab a", ".s_nav a"],
      "color: var(--sx-text) !important; text-decoration: none !important; font-size: 14px !important; font-weight: 400 !important;"),
    px(T, [".s_tab"], "font-size: 14px !important;"),
    px(T, [".result-molecule a:hover", ".s_tab a:hover", ".s_nav a:hover"], "color: var(--sx-accent) !important;"),
    px(T, [".result-molecule a.active", ".result-molecule a.cur", ".result-molecule a.this", ".s_tab a.active", ".s_tab a.cur"],
      "color: var(--sx-accent) !important; font-weight: 600 !important;"),

    // 结果列表：卡片化 + 宽松排版
    px(T, ["#content_left", "#results"],
      "font-family: var(--sx-font) !important; font-size: 15px !important; line-height: 1.9 !important; color: var(--sx-text) !important;"),
    px(T, ["#content_left > div", "#results > div", ".c-result"],
      `background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: var(--sx-radius) !important;
  /* 兜底：原生懒加载可能给结果卡设 visibility:hidden，强制可见避免整列空白 */
  visibility: visible !important; box-shadow: var(--sx-shadow) !important;
  -webkit-backdrop-filter: blur(12px) !important; backdrop-filter: blur(12px) !important;
  padding: 20px 22px !important; margin-bottom: var(--sx-gap) !important; width: 100% !important; max-width: 100% !important;
  box-sizing: border-box !important; overflow: hidden !important; transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease !important;`),
    px(T, ["#content_left > div:hover", "#results > div:hover"],
      "transform: translateY(-2px) !important; box-shadow: var(--sx-shadow-hover) !important; border-color: var(--sx-accent) !important;"),
    px(T, ["#content_left h3", "#content_left h3 a", "#results h3", "#results h3 a", ".c-result h3", ".c-result h3 a"],
      "font-family: var(--sx-font-display) !important; font-size: 19px !important; line-height: 1.55 !important; font-weight: 700 !important; letter-spacing: 0.01em !important; margin-bottom: 10px !important; color: var(--sx-title) !important; text-decoration: none !important;"),
    px(T, ["#content_left h3 a:hover", "#results h3 a:hover"], "color: var(--sx-accent) !important;"),
    // 摘要：正文色、宽松行高，与标题拉开层级
    px(T, ["#content_left .c-abstract", "#content_left [class*=\"abstract\"]", "#content_left [class*=\"summary-gap\"]",
      "#content_left [class*=\"content-right\"]", "#content_left [class*=\"desc\"]"],
      "color: var(--sx-text) !important; font-size: 14.5px !important; line-height: 1.85 !important; margin-top: 6px !important;"),
    // 来源 / 域名 / 时间：弱化小字
    px(T, ["#content_left .c-row", "#content_left .cosc-card-footer", "#content_left [class*=\"source_\"]",
      "#content_left [class*=\"prefix-time\"]", "#content_left [class*=\"color-text-minor\"]"],
      "color: var(--sx-meta) !important; font-size: 12.5px !important;"),
    px(T, ["#content_left em", "#results em"], "color: var(--sx-accent) !important; font-style: normal !important; font-weight: 600 !important;"),
    px(T, ["#content_left a", "#results a"], "color: var(--sx-accent) !important;"),
    px(T, ["#content_left a:hover", "#results a:hover"],
      "text-decoration: underline !important; text-underline-offset: 3px !important;"),
    // 卡片内图片统一圆角，避免直角贴图突兀
    px(T, ["#content_left img", "#results img"], "border-radius: 10px !important;"),

    // 右侧栏
    px(T, ["#rs", ".rs-wrapper", "#right", "#content_right"],
      "background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: var(--sx-radius) !important; box-shadow: var(--sx-shadow) !important; padding: 18px !important;"),

    // 页码条：圆形页码
    px(`${T}:not([data-sx-mobile])`, ["#page a", "#page span", "#page strong"],
      `display: inline-flex !important; align-items: center !important; justify-content: center; width: 36px !important; height: 36px !important; min-width: 36px !important; padding: 0 !important; box-sizing: border-box !important; margin: 0 5px !important; border-radius: 50% !important; border: 1px solid var(--sx-border) !important; background: var(--sx-card) !important; color: var(--sx-text) !important; font-size: 14px !important; line-height: 1 !important; text-decoration: none !important; transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease !important;`),
    px(`${T}:not([data-sx-mobile])`, ["#page a:hover", "#page strong", "#page .cur"],
      "background: var(--sx-accent) !important; border-color: var(--sx-accent) !important; color: #ffffff !important; transform: translateY(-1px) !important;")
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 手机端样式：单列、贴边、字号收敛；桌面那套限宽在手机上不生效
  // ─────────────────────────────────────────────────────────────────────
  const MOBILE_CSS = [
    px(MB, ["body"], "-webkit-text-size-adjust: 100% !important;"),

    // 强制单列，覆盖页面自带的任何多列规则
    px(MB, ["#results", "#content_left", ".c-result", ".result"], "column-count: 1 !important; column-span: none !important;"),
    px(MB, ["#results", "#content_left", ".se-common-layout"],
      "width: auto !important; max-width: 680px !important; float: none !important; margin-left: auto !important; margin-right: auto !important; padding: 10px 12px 20px !important; box-sizing: border-box !important;"),
    px(MB, ["#results > div", ".c-result"],
      "background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 12px !important; box-shadow: 0 1px 2px rgba(15,23,42,0.04) !important; padding: 13px 14px !important; margin: 0 0 10px !important; break-inside: avoid !important;"),
    px(MB, ["#results h3", "#results h3 a", ".c-result h3", ".c-result h3 a"],
      "font-family: var(--sx-font-display) !important; font-size: 16.5px !important; line-height: 1.5 !important; font-weight: 600 !important; letter-spacing: 0.01em !important; color: var(--sx-title) !important; text-decoration: none !important; margin-bottom: 8px !important;"),
    px(MB, ["#results .c-abstract", "#results [class*=\"summary-gap\"]", ".c-result [class*=\"summary-gap\"]"],
      "font-size: 14px !important; line-height: 1.8 !important; color: var(--sx-text) !important;"),
    px(MB, ["#results em", ".c-result em"], "color: var(--sx-accent) !important; font-style: normal !important; font-weight: 600 !important;"),
    px(MB, ["#results a", ".c-result a"], "color: var(--sx-accent) !important;"),
    // 去掉顶部 logo 与底部搜索框；顶部搜索表单保留并胶囊化
    px(MB, ["#logo", ".se-logo", '[class*="se-logo"]', ".se-common-header", "#index-bar", ".se-header",
      "#page-bottom", ".se-page-bottom",
      "#bottom-search", ".se-bottom-search", '[id*="bottom-search"]', '[class*="bottom-search"]'], "display: none !important;"),
    px(MB, ["#page-bd::before", ".se-page-bd::before"], "content: none !important; display: none !important;"),
    px(MB, ['[class*="avatar"]', '[id*="avatar"]', ".se-common-user", ".se-user", '[class*="user-info"]', '[id*="user-info"]',
      '[class*="login-entry"]', '[id*="login-entry"]', '[class*="login"]', '[id*="login"]', '[class*="account"]',
      '[class*="personal"]', '[class*="portrait"]', '[class*="head-img"]', '[class*="se-common-user"]'],
      "display: none !important;"),

    // 顶部搜索表单保留并胶囊化，去掉 du 图标
    px(MB, ["#page-hd", ".se-page-hd-content", ".searchboxtop"], "display: block !important; width: 100% !important; box-sizing: border-box !important; background: transparent !important;"),
    px(MB, ["#se-form"], "width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 10px 12px 0 !important; background: transparent !important; border: none !important; box-sizing: border-box !important;"),
    px(MB, [".search-wrap"], "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; box-sizing: border-box !important;"),
    px(MB, [".con-wrap.new-search-con"],
      "flex: 1 1 auto !important; min-width: 0 !important; display: flex !important; align-items: center !important; gap: 8px !important; height: 46px !important; padding: 0 12px !important; background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 24px !important; box-shadow: var(--sx-shadow) !important; box-sizing: border-box !important;"),
    px(MB, [".se-bearicon"], "display: none !important;"),
    px(MB, ["#kw"], "flex: 1 1 auto !important; min-width: 0 !important; background: transparent !important; border: none !important; height: 34px !important; color: var(--sx-text) !important;"),
    px(MB, [".callicon-wrap", ".voice-icon-wrap", ".arrow-icon-wrap"], "flex: 0 0 auto !important;"),
    px(MB, ["#se-bn"], "flex: 0 0 auto !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important; border-radius: 999px !important; height: 34px !important; min-height: 34px !important; padding: 0 14px !important;")
  ].join("\n");

  // 主页只注入精简规则，结果页整套布局 / 主题 / 移动端规则不套用到主页原生结构
  const CSS_TEXT = IS_HOME_PAGE
    ? HOME_CSS
    : [HIDE_CSS, CENTER_CSS, THEME_CSS, MOBILE_CSS, RESPONSIVE_CSS, HOME_CSS].join("\n");

  // 优先用 constructable stylesheet：它挂在 document 上，页面重建 DOM 也清不掉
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

  // ─────────────────────────────────────────────────────────────────────
  // 主题：三套亮色，右下角浮动按钮循环切换，选择结果持久化到脚本存储
  // ─────────────────────────────────────────────────────────────────────
  const THEMES = ["minimal", "glass", "paper"];
  const THEME_LABELS = { minimal: "极简", glass: "玻璃", paper: "纸张" };
  const STORAGE_KEY = "sx_theme";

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
    if (IS_HOME_PAGE) return;
    let button = document.getElementById("sx-theme-switch");
    if (!button) {
      button = document.createElement("button");
      button.id = "sx-theme-switch";
      button.type = "button";
      button.style.cssText = [
        "position:fixed", "right:22px", "bottom:26px", "z-index:2147483647",
        "width:54px", "height:54px", "border-radius:50%", "cursor:pointer", "color:#ffffff",
        "background:var(--sx-accent)", "border:1px solid rgba(255,255,255,0.35)",
        "box-shadow:var(--sx-shadow-hover)", "font-size:13px", "font-weight:600",
        "letter-spacing:0.04em", "transition:transform 0.2s ease, background 0.2s ease"
      ].join(";");
      if (IS_MOBILE) {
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
      button.addEventListener("mouseenter", function () { button.style.transform = "translateY(-2px)"; });
      button.addEventListener("mouseleave", function () { button.style.transform = ""; });
      document.documentElement.appendChild(button);
    }
    button.textContent = THEME_LABELS[theme];
    button.title = "当前主题：" + THEME_LABELS[theme] + "，点击切换";
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-sx-theme", theme);
    saveTheme(theme);
    renderSwitcher();
  }

  // ─────────────────────────────────────────────────────────────────────
  // 通用：按文本判定隐藏相关榜单 / 视频聚合 / 商品聚合卡（与结果卡同 class）
  // ─────────────────────────────────────────────────────────────────────
  const BOARD_TITLE_RE = /(大家还在搜|相关搜索|相关推荐|热搜榜|排行榜|热门搜索|你觉得满意吗|满意度)/;
  const VIDEO_AGG_RE = /(视频大全|视频合集|高清在线观看)/;
  const GOODS_CARD_RE = /(全网热卖|商品大全|京东自营|天猫旗舰|淘宝精选|百亿补贴|爱采购|批发厂家|价格仅作参考|商家官网为准)/;

  // 结果容器选择器，以及专属的视频 / 商品卡识别链接
  const RESULT_ROOT = { root: "#content_left > div, #results > div", video: 'a[href*="pd=video"], a[href*="vsearch"][href*="video"]', goods: 'a[href*="goods_tab"], [class*="price-symbol_"]' };

  function hideRelatedBoards() {
    if (!document.body) return;
    const conf = RESULT_ROOT;
    if (!conf.root) return;
    const cards = document.querySelectorAll(conf.root);
    for (const card of cards) {
      if (card.id === "page" || card.querySelector("#page")) continue;
      const heading = card.querySelector("h2, h3, [class*='title_']");
      const headText = (heading ? heading.textContent : "").trim().slice(0, 24);
      const bodyText = card.textContent.trim().slice(0, 24);
      const isBoard = BOARD_TITLE_RE.test(headText) || BOARD_TITLE_RE.test(bodyText);
      const isVideoAgg = !!conf.video && !!card.querySelector(conf.video)
        || VIDEO_AGG_RE.test(headText) || VIDEO_AGG_RE.test(bodyText);
      const isGoodsCard = !!conf.goods && !!card.querySelector(conf.goods)
        || GOODS_CARD_RE.test(headText) || GOODS_CARD_RE.test(bodyText);
      if (isBoard || isVideoAgg || isGoodsCard) {
        card.style.setProperty("display", "none", "important");
      }
    }
  }

  // ─────────────────────────────────────────────────────────────────────
  // 页码「上一页 / 下一页」换成尖括号；手机端裁剪顶栏 / 搜索框 / 头像
  // ─────────────────────────────────────────────────────────────────────
  const PAGER_MAP = [{ test: "上一页", symbol: "<" }, { test: "下一页", symbol: ">" }];
  const PAGER_ROOTS = IS_MOBILE ? "" : "#page, #page_wrapper";

  function restylePager() {
    if (!PAGER_ROOTS) return;
    for (const root of document.querySelectorAll(PAGER_ROOTS)) {
      for (const node of root.querySelectorAll("*")) {
        if (node.children.length > 0) continue;
        const text = node.textContent.trim();
        if (!text) continue;
        for (const item of PAGER_MAP) {
          if (text.indexOf(item.test) >= 0) { node.textContent = item.symbol; break; }
        }
      }
    }
  }

  // 手机端：收掉结果列表以外的顶栏、搜索框、头像与悬浮横条
  function pruneMobile() {
    if (!IS_MOBILE || !document.body) return;
    const results = document.querySelector("#results, .c-result");
    const keep = "#results, .c-result, .result, #sx-theme-switch";
    // body 直属子节点：除结果容器与脚本按钮外整块收起
    if (results) {
      for (const child of document.body.children) {
        if (child === results || child.contains(results)) continue;
        if (child.tagName === "SCRIPT" || child.tagName === "STYLE") continue;
        if (child.id === "sx-theme-switch") continue;
        if (child.id === "page-hd") continue;
        child.style.setProperty("display", "none", "important");
      }
    }
    // 含文本输入框的非结果表单（顶 / 底部搜索框）
    for (const form of document.querySelectorAll("form")) {
      const hasInput = form.querySelector('input[type="text"], input[type="search"], input:not([type])');
      if (!hasInput || form.closest(keep)) continue;
      if (form.id === "se-form") continue;
      form.style.setProperty("display", "none", "important");
    }
    const nodes = document.body.querySelectorAll("*");
    for (const el of nodes) {
      if (el.closest(keep)) continue;
      if (el.closest("#page-hd, #se-form")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.height === 0 || rect.width === 0) continue;
      // 吸顶 / 固定横条
      const pos = getComputedStyle(el).position;
      if ((pos === "fixed" || pos === "sticky") && rect.top <= 120) {
        el.style.setProperty("display", "none", "important");
        continue;
      }
      // 结果区上方的小图标 / 头像 / 登录入口
      if (!results) continue;
      const resultTop = results.getBoundingClientRect().top + window.scrollY;
      if (resultTop <= 4) continue;
      const top = rect.top + window.scrollY;
      if (top + rect.height > resultTop + 4 || top > 220) continue;
      if (rect.width < 10 || rect.width > 140 || rect.height < 10 || rect.height > 90) continue;
      if (el.textContent.trim().length > 2) continue;
      const hasIcon = el.matches("img, svg, i, button") || !!el.querySelector("svg, img, i");
      const bg = getComputedStyle(el).backgroundImage;
      if (hasIcon || (bg && bg !== "none")) el.style.setProperty("display", "none", "important");
    }
  }

  // 清空首页搜索框里由原生填充的推荐关键词占位文案（只清空 placeholder，不影响输入）
  function clearHomePlaceholder() {
    if (!IS_HOME_PAGE) return;
    const inputs = document.querySelectorAll("#chat-textarea, #kw, #ai-textarea, textarea.ci-textarea");
    inputs.forEach((el) => {
      if (el.getAttribute("placeholder")) el.setAttribute("placeholder", "");
    });
  }

  // ─────────────────────────────────────────────────────────────────────
  // 观察器：翻页后结果整块替换，监听整个 body 并防抖兜底
  // ─────────────────────────────────────────────────────────────────────
  let boardTimer = null;

  function scheduleRefresh() {
    if (boardTimer) return;
    boardTimer = setTimeout(function () {
      boardTimer = null;
      refreshPageExtras();
    }, 300);
  }

  function watchBody() {
    if (!document.body) return;
    if (document.body.getAttribute("data-sx-watch") === "1") return;
    document.body.setAttribute("data-sx-watch", "1");
    new MutationObserver(scheduleRefresh).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("pageshow", scheduleRefresh);
    window.addEventListener("popstate", scheduleRefresh);
  }

  function refreshPageExtras() {
    // 主页不绑定结果页事件（榜单裁剪 / 页码等），仅渲染主题按钮
    if (IS_HOME_PAGE) { clearHomePlaceholder(); renderSwitcher(); watchBody(); return; }
    hideRelatedBoards();
    restylePager();
    pruneMobile();
    watchBody();
    renderSwitcher();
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
  // 结果与页码晚于 load 才渲染，多补几个时间点
  setTimeout(refreshPageExtras, 800);
  setTimeout(refreshPageExtras, 2000);
  setTimeout(refreshPageExtras, 4000);
})();
