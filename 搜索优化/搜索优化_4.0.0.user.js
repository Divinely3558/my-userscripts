// ==UserScript==
// @name         搜索优化
// @namespace    jason.search.clean
// @version      4.0.0
// @description  结果卡片化精修、版式居中与移动端适配、三套主题可切换、全局细节美化
// @author       jason
// @license      MIT
// @run-at       document-start
// @noframes
// @match        *://*.baidu.com/*
// @match        *://*.bing.com/*
// @match        *://*.so.com/*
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
  // 站点分流：按域名特征判定当前属于哪一类综合搜索站点，后续接入新站点
  // 只需在下方分流函数与对应规则分组里追加即可。内部代号不含站点品牌名。
  // ─────────────────────────────────────────────────────────────────────
  function detectEngine() {
    const h = location.hostname;
    if (/(^|\.)baidu\.com$/.test(h)) return "A";
    if (/(^|\.)bing\.com$/.test(h)) return "B";
    if (/(^|\.)so\.com$/.test(h)) return "C";
    return "default";
  }
  const ENGINE = detectEngine();

  // 移动端判定：先看移动站域名，再叠加移动 UA 兜底，避免重定向到桌面域名后漏判
  const IS_MOBILE =
    /(^|\.)m\.(baidu|bing|so)\.com$/.test(location.hostname) ||
    /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony/i.test(navigator.userAgent);
  if (IS_MOBILE && document.documentElement) {
    document.documentElement.setAttribute("data-sx-mobile", "1");
  }

  // ─────────────────────────────────────────────────────────────────────
  // 各站点隐藏清单：只改样式、不移除节点。页面脚本会按 id/节点引用容器，
  // 直接 remove 会让它抛异常，进而拖垮挂在 document 上的委托事件。
  // ─────────────────────────────────────────────────────────────────────
  const HIDE_BY_ENGINE = {
    // 站点 A：结果列表混排的第三方卡片、右侧悬浮动作栏、唤起条、横幅与榜单模块
    A: [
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
      "[data-tuiguang]",
      '[class*="ec_tuiguang"]',
      '[class*="ec-tuiguang"]',
      '[class*="action-item_"]',
      '[class*="action-item-download_"]',
      '*:has(> [class*="action-item_"])',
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
      "#con-at",
      '[class*="boiling-all"]',
      '[class*="boiling-wrapper"]',
      '[class*="boiling-hot-list"]',
      '[class*="hot-item_"]',
      '[class*="hot-score_"]',
      '[class*="c-pc-toppic-card"]',
      '[class*="function-area"]',
      '[class*="interaction_"]',
      '[class*="monitor-cards"]',
      '#content_left > div:has(a[href*="pd=video"])',
      '#content_left > div:has(a[href*="goods_tab"])',
      '#content_left > div:has([class*="price-symbol_"])',
      "#se-common-footer",
      "#ftCon",
      "#footer"
    ],
    // 站点 B：右侧栏、页脚、反馈与浮层、聚合卡、热点横杆、计数工具条
    B: [
      "#b_context",
      "#dsdsd99mmmjj7760011",
      "#b_footer",
      "#b_footerItems",
      "#CntFtr",
      "#b_a11y_feedback",
      "#b_skip_to_content",
      "#id_h",
      "#OverlayIFrame",
      ".OverlayIFrame",
      "#b_TriviaOverlay",
      // 非结果标识块（class 带哈希 / 前缀匹配兜底）
      ".b_ad",
      ".b_adElement",
      ".b_adCard",
      ".b_ads",
      "[data-ad]",
      '[class*="ad_card"]',
      "li.b_msg.b_canvas",
      "li.b_vidAns",
      "li.b_imgansacf",
      ".cht_cit_root",
      ".md_citlink",
      ".cht_actions",
      "#b_pole",
      "#tob_container",
      "#b_tween",
      "#b_tween_searchResults",
      "#b_results > li.b_ans:not(.b_mop)"
    ],
    // 站点 C：预留接入位
    C: [],
    default: []
  };
  const HIDE_SELECTORS = HIDE_BY_ENGINE[ENGINE] || [];
  const HIDE_CSS = HIDE_SELECTORS.map((selector) => selector + " { display: none !important; }").join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 布局居中：各站点主容器限宽 1080px 居中，结果区单列排布
  // ─────────────────────────────────────────────────────────────────────
  const CENTER_CSS = [
    // 站点 A
    "html:not([data-sx-mobile]) .wrapper_wrapper,",
    "html:not([data-sx-mobile]) #container,",
    "html:not([data-sx-mobile]) #content_left { width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; }",
    "html:not([data-sx-mobile]) #content_left > div { break-inside: avoid !important; page-break-inside: avoid !important; width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }",
    "html:not([data-sx-mobile]) #page, html:not([data-sx-mobile]) #page_wrapper { float: none !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; text-align: center !important; }",
    "html:not([data-sx-mobile]) #page > div { display: flex !important; justify-content: center !important; align-items: center !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; }",
    "#head .s_form { margin-left: auto !important; margin-right: auto !important; }",
    // 站点 B
    "html:not([data-sx-mobile]) body,",
    "html:not([data-sx-mobile]) #b_header,",
    "html:not([data-sx-mobile]) #b_content { min-width: 0 !important; }",
    "html:not([data-sx-mobile]) #b_header,",
    "html:not([data-sx-mobile]) #b_content { width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; }",
    "html:not([data-sx-mobile]) #b_header { text-align: center !important; }",
    "html:not([data-sx-mobile]) #sb_form { text-align: left !important; }",
    "html:not([data-sx-mobile]) #b_content { padding-left: 0 !important; box-sizing: border-box !important; }",
    "html:not([data-sx-mobile]) main,",
    "html:not([data-sx-mobile]) #b_results { width: 100% !important; max-width: 100% !important; }",
    "html:not([data-sx-mobile]) .b_scopebar { max-width: 100% !important; margin-left: 0 !important; }",
    "html:not([data-sx-mobile]) #sb_form { max-width: 640px !important; }",
    // 站点 B：顶部搜索框去 logo，压成紧凑单行，麦克风与版本切换排到右侧
    "html:not([data-sx-mobile]) .b_logoArea { display: none !important; }",
    "html:not([data-sx-mobile]) .b_searchboxForm { display: flex !important; align-items: center !important; height: 52px !important; padding: 0 12px !important; gap: 8px !important; background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 24px !important; box-shadow: var(--sx-shadow) !important; }",
    "html:not([data-sx-mobile]) #sb_search { order: 1 !important; position: relative !important; margin: 0 !important; flex: 0 0 auto !important; }",
    "html:not([data-sx-mobile]) #sb_form_q { order: 2 !important; flex: 1 1 auto !important; margin: 0 !important; height: 40px !important; min-width: 0 !important; }",
    "html:not([data-sx-mobile]) #est_switch { order: 3 !important; display: inline-flex !important; align-items: center !important; gap: 4px !important; height: 40px !important; flex: 0 0 auto !important; width: auto !important; white-space: nowrap !important; top: auto !important; bottom: auto !important; position: relative !important; margin: 0 !important; }",
    "html:not([data-sx-mobile]) #est_cn, html:not([data-sx-mobile]) #est_en { position: relative !important; margin: 0 !important; top: auto !important; white-space: nowrap !important; }",
    "html:not([data-sx-mobile]) #est_cn::after, html:not([data-sx-mobile]) #est_en::after { width: 100% !important; left: 0 !important; right: 0 !important; }",
    "html:not([data-sx-mobile]) #sb_clt { order: 4 !important; position: relative !important; margin: 0 !important; flex: 0 0 auto !important; }",
    "html:not([data-sx-mobile]) .mic_cont { order: 5 !important; position: relative !important; margin: 0 !important; flex: 0 0 auto !important; }",
    "html:not([data-sx-mobile]) .b_searchboxForm input[type=hidden] { display: none !important; }",
    // 站点 B：搜索建议下拉保持绝对定位并占满搜索框宽度，避免被 flex 压成竖排
    "html:not([data-sx-mobile]), html:not([data-sx-mobile]) body { overflow-x: clip !important; }",
    "html:not([data-sx-mobile]) #b_header { position: static !important; padding-top: 52px !important; }",
    "html:not([data-sx-mobile]) #sb_form { position: fixed !important; top: 0 !important; left: 50% !important; transform: translateX(-50%) !important; width: 100% !important; max-width: 640px !important; z-index: 200 !important; }",
    "html:not([data-sx-mobile]) .b_searchboxForm { position: relative !important; }",
    "html:not([data-sx-mobile]) #sw_as { position: absolute !important; left: 0 !important; top: 100% !important; margin-left: 0 !important; margin-right: 0 !important; margin-top: 4px !important; width: 100% !important; min-width: 280px !important; z-index: 2147483646 !important; }",
    "html:not([data-sx-mobile]) #sw_as .sa_as, html:not([data-sx-mobile]) #sa_ul, html:not([data-sx-mobile]) #sa_sse_block { position: relative !important; width: 100% !important; min-width: 0 !important; display: block !important; }",
    "html:not([data-sx-mobile]) .asSectionHeading { white-space: nowrap !important; width: auto !important; }"
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 响应式：窗口收窄后结果区贴边，去掉限宽；窄屏收紧卡片内边距与字号
  // ─────────────────────────────────────────────────────────────────────
  const RESPONSIVE_CSS = [
    "@media (max-width: 1100px) {",
    "  html:not([data-sx-mobile]), html:not([data-sx-mobile]) body { overflow-x: hidden !important; }",
    "  html:not([data-sx-mobile]) body,",
    "  html:not([data-sx-mobile]) #wrapper,",
    "  html:not([data-sx-mobile]) .wrapper_wrapper,",
    "  html:not([data-sx-mobile]) .head_wrapper,",
    "  html:not([data-sx-mobile]) .s_form,",
    "  html:not([data-sx-mobile]) .s_form_wrapper,",
    "  html:not([data-sx-mobile]) #container,",
    "  html:not([data-sx-mobile]) #content_left,",
    "  html:not([data-sx-mobile]) #b_content,",
    "  html:not([data-sx-mobile]) main,",
    "  html:not([data-sx-mobile]) #b_results { width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }",
    "  html:not([data-sx-mobile]) #content_left > div,",
    "  html:not([data-sx-mobile]) #sb_form,",
    "  html:not([data-sx-mobile]) .b_searchboxForm,",
    "  html:not([data-sx-mobile]) #b_results > li.b_algo,",
    "  html:not([data-sx-mobile]) #b_results > li.b_ans.b_mop { width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }",
    "}",
    "@media (max-width: 640px) {",
    "  html:not([data-sx-mobile]) #content_left > div,",
    "  html:not([data-sx-mobile]) #b_results > li.b_algo { padding: 15px 16px !important; margin-bottom: 12px !important; }",
    "  html:not([data-sx-mobile]) #content_left,",
    "  html:not([data-sx-mobile]) #b_results { font-size: 14px !important; }",
    "}"
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 三套主题：只切换 html 上的 data-sx-theme，所有颜色走 CSS 变量 --sx-*
  // ─────────────────────────────────────────────────────────────────────
  const THEME_CSS = `
html[data-sx-theme] {
  --sx-font: "HarmonyOS Sans SC", "Source Han Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
  --sx-font-display: var(--sx-font);
  --sx-radius: 14px;
  --sx-gap: 16px;
}
html[data-sx-theme="minimal"] {
  --sx-page-bg: #ffffff;
  --sx-bar: rgba(255, 255, 255, 0.9);
  --sx-card: #ffffff;
  --sx-border: #e7e9ef;
  --sx-title: #14161c;
  --sx-text: #3f4550;
  --sx-meta: #8b919d;
  --sx-accent: #0f766e;
  --sx-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
  --sx-shadow-hover: 0 12px 30px rgba(15, 23, 42, 0.12);
}
html[data-sx-theme="glass"] {
  --sx-page-bg: linear-gradient(160deg, #eef4ff 0%, #f7f2ff 45%, #eafaf7 100%);
  --sx-bar: rgba(255, 255, 255, 0.55);
  --sx-card: rgba(255, 255, 255, 0.62);
  --sx-border: rgba(255, 255, 255, 0.75);
  --sx-title: #10233d;
  --sx-text: #38495f;
  --sx-meta: #5d6d82;
  --sx-accent: #0369a1;
  --sx-shadow: 0 10px 30px rgba(2, 32, 71, 0.08);
  --sx-shadow-hover: 0 18px 44px rgba(2, 32, 71, 0.16);
}
html[data-sx-theme="paper"] {
  --sx-page-bg: #f6f1e7;
  --sx-bar: rgba(246, 241, 231, 0.9);
  --sx-card: #fffdf7;
  --sx-border: #e4dac6;
  --sx-title: #2b2622;
  --sx-text: #4a423a;
  --sx-meta: #8a7d69;
  --sx-accent: #9c3d2e;
  --sx-shadow: 0 2px 0 rgba(88, 66, 40, 0.05);
  --sx-shadow-hover: 0 12px 26px rgba(88, 66, 40, 0.14);
  --sx-font-display: "Source Han Serif SC", "Noto Serif SC", "Songti SC", SimSun, serif;
}

/* 页面底色与基础字体 */
html[data-sx-theme] body {
  background: var(--sx-page-bg) !important;
  background-attachment: fixed !important;
  color: var(--sx-text) !important;
  font-family: var(--sx-font) !important;
}

/* 全局：文本选中色、焦点可见性、滚动条 */
html[data-sx-theme] ::selection {
  background: color-mix(in srgb, var(--sx-accent) 22%, transparent) !important;
}
html[data-sx-theme] a:focus-visible,
html[data-sx-theme] button:focus-visible,
html[data-sx-theme] input:focus-visible {
  outline: 2px solid var(--sx-accent) !important;
  outline-offset: 2px !important;
}
html[data-sx-theme] ::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
html[data-sx-theme] ::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--sx-meta) 35%, transparent) !important;
  border-radius: 999px;
  border: 2px solid transparent !important;
  background-clip: content-box !important;
}
html[data-sx-theme] ::-webkit-scrollbar-track {
  background: transparent !important;
}

/* 顶部搜索栏 */
html[data-sx-theme] #head {
  background: var(--sx-bar) !important;
  -webkit-backdrop-filter: blur(16px) saturate(1.25) !important;
  backdrop-filter: blur(16px) saturate(1.25) !important;
  border-bottom: 1px solid var(--sx-border) !important;
  padding: 12px 0 !important;
}
html[data-sx-theme] #head .s_form { max-width: 920px !important; }
html[data-sx-theme] #head input[type="text"],
html[data-sx-theme] #head input:not([type]),
html[data-sx-theme] #head .s_ipt_wr {
  border-radius: 999px !important;
  border: 1px solid var(--sx-border) !important;
  background: var(--sx-card) !important;
  color: var(--sx-text) !important;
  box-shadow: var(--sx-shadow) !important;
}
html[data-sx-theme] #head input[type="text"]:focus,
html[data-sx-theme] #head input:not([type]):focus {
  border-color: var(--sx-accent) !important;
}
html[data-sx-theme] #head .s_btn,
html[data-sx-theme] #head button {
  border-radius: 999px !important;
  border: none !important;
  background: var(--sx-accent) !important;
  color: #ffffff !important;
}
/* 站点 B：外层头部不套背景条 / 毛玻璃 / 底边框，只保留中间搜索框胶囊 */
html[data-sx-theme] #b_header {
  background: transparent !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border-bottom: none !important;
}
html[data-sx-theme] #sb_form input[type="text"],
html[data-sx-theme] #sb_form input:not([type]) {
  border-radius: 999px !important;
  border: 1px solid var(--sx-border) !important;
  background: var(--sx-card) !important;
  color: var(--sx-text) !important;
  box-shadow: var(--sx-shadow) !important;
}
html[data-sx-theme] #sb_form input[type="text"]:focus,
html[data-sx-theme] #sb_form input:not([type]):focus {
  border-color: var(--sx-accent) !important;
}

/* 频道导航条接入主题色 */
html[data-sx-theme] .result-molecule a,
html[data-sx-theme] .s_tab a,
html[data-sx-theme] .s_nav a,
html[data-sx-theme] nav.b_scopebar a,
html[data-sx-theme] nav.b_scopebar a:visited {
  color: var(--sx-text) !important;
  text-decoration: none !important;
}
html[data-sx-theme] .result-molecule a:hover,
html[data-sx-theme] .s_tab a:hover,
html[data-sx-theme] .s_nav a:hover,
html[data-sx-theme] nav.b_scopebar a:hover {
  color: var(--sx-accent) !important;
}
html[data-sx-theme] .result-molecule a.active,
html[data-sx-theme] .result-molecule a.cur,
html[data-sx-theme] .result-molecule a.this,
html[data-sx-theme] .s_tab a.active,
html[data-sx-theme] .s_tab a.cur,
html[data-sx-theme] nav.b_scopebar a.active,
html[data-sx-theme] nav.b_scopebar a.sb_act,
html[data-sx-theme] nav.b_scopebar a[aria-selected="true"] {
  color: var(--sx-accent) !important;
  font-weight: 600 !important;
}

/* 结果列表：卡片化 + 宽松排版 */
html[data-sx-theme] #content_left,
html[data-sx-theme] #results,
html[data-sx-theme] #b_results {
  font-family: var(--sx-font) !important;
  font-size: 15px !important;
  line-height: 1.9 !important;
  color: var(--sx-text) !important;
}
html[data-sx-theme] #content_left > div,
html[data-sx-theme] #results > div,
html[data-sx-theme] .c-result,
html[data-sx-theme] #b_results > li.b_algo,
html[data-sx-theme] #b_results > li.b_ans.b_mop,
html[data-sx-theme] .cht_container {
  background: var(--sx-card) !important;
  border: 1px solid var(--sx-border) !important;
  border-radius: var(--sx-radius) !important;
  /* 兜底：原生懒加载可能给结果卡设 visibility:hidden，强制可见避免整列空白 */
  visibility: visible !important;
  box-shadow: var(--sx-shadow) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  backdrop-filter: blur(12px) !important;
  padding: 20px 22px !important;
  margin-bottom: var(--sx-gap) !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease !important;
}
html[data-sx-theme] #content_left > div:hover,
html[data-sx-theme] #results > div:hover,
html[data-sx-theme] #b_results > li.b_algo:hover {
  transform: translateY(-2px) !important;
  box-shadow: var(--sx-shadow-hover) !important;
  border-color: var(--sx-accent) !important;
}
/* AI 概览卡：强调色浅底 + 左侧强调条，与普通结果卡拉开明显色阶 */
html[data-sx-theme] .cht_container {
  background: color-mix(in srgb, var(--sx-accent) 14%, var(--sx-card)) !important;
  border: 1px solid color-mix(in srgb, var(--sx-accent) 30%, var(--sx-border)) !important;
  border-left: 3px solid var(--sx-accent) !important;
}
html[data-sx-theme] #content_left h3,
html[data-sx-theme] #content_left h3 a,
html[data-sx-theme] #results h3,
html[data-sx-theme] #results h3 a,
html[data-sx-theme] .c-result h3,
html[data-sx-theme] .c-result h3 a,
html[data-sx-theme] #b_results li.b_algo h2,
html[data-sx-theme] #b_results li.b_algo h2 a,
html[data-sx-theme] #b_results li.b_algo h2 a:visited {
  font-family: var(--sx-font-display) !important;
  font-size: 19px !important;
  line-height: 1.55 !important;
  font-weight: 700 !important;
  letter-spacing: 0.01em !important;
  margin-bottom: 10px !important;
  color: var(--sx-title) !important;
  text-decoration: none !important;
}
html[data-sx-theme] #b_results h2 strong { color: var(--sx-title) !important; }
html[data-sx-theme] #content_left h3 a:hover,
html[data-sx-theme] #results h3 a:hover,
html[data-sx-theme] #b_results h2 a:hover,
html[data-sx-theme] #b_results h2 a:visited:hover {
  color: var(--sx-accent) !important;
}
/* 摘要：正文色、宽松行高，与标题拉开层级 */
html[data-sx-theme] #content_left .c-abstract,
html[data-sx-theme] #content_left [class*="abstract"],
html[data-sx-theme] #content_left [class*="summary-gap"],
html[data-sx-theme] #content_left [class*="content-right"],
html[data-sx-theme] #content_left [class*="desc"],
html[data-sx-theme] #b_results .b_caption,
html[data-sx-theme] #b_results [class*="abstract"],
html[data-sx-theme] #b_results [class*="desc"] {
  color: var(--sx-text) !important;
  font-size: 14.5px !important;
  line-height: 1.85 !important;
  margin-top: 6px !important;
}
/* 来源 / 域名 / 时间：弱化小字 */
html[data-sx-theme] #content_left .c-row,
html[data-sx-theme] #content_left .cosc-card-footer,
html[data-sx-theme] #content_left [class*="source_"],
html[data-sx-theme] #content_left [class*="prefix-time"],
html[data-sx-theme] #content_left [class*="color-text-minor"],
html[data-sx-theme] #b_results .b_attribution,
html[data-sx-theme] #b_results cite,
html[data-sx-theme] #b_results .b_path {
  color: var(--sx-meta) !important;
  font-size: 12.5px !important;
}
/* 摘要内加粗/高亮强调，跟正文或主题色 */
html[data-sx-theme] #b_results .b_caption strong,
html[data-sx-theme] #b_results [class*="abstract"] strong {
  color: var(--sx-text) !important;
}
html[data-sx-theme] #content_left em,
html[data-sx-theme] #results em,
html[data-sx-theme] #b_results em {
  color: var(--sx-accent) !important;
  font-style: normal !important;
  font-weight: 600 !important;
}
html[data-sx-theme] #content_left a,
html[data-sx-theme] #results a,
html[data-sx-theme] #b_results li.b_algo a,
html[data-sx-theme] #b_results li.b_algo a:visited {
  color: var(--sx-accent) !important;
}
html[data-sx-theme] #content_left a:hover,
html[data-sx-theme] #results a:hover,
html[data-sx-theme] #b_results li.b_algo a:hover {
  text-decoration: underline !important;
  text-underline-offset: 3px !important;
}
/* 卡片内图片统一圆角，避免直角贴图突兀 */
html[data-sx-theme] #content_left img,
html[data-sx-theme] #results img,
html[data-sx-theme] #b_results img {
  border-radius: 10px !important;
}

/* 右侧栏 */
html[data-sx-theme] #rs,
html[data-sx-theme] .rs-wrapper,
html[data-sx-theme] #right,
html[data-sx-theme] #content_right {
  background: var(--sx-card) !important;
  border: 1px solid var(--sx-border) !important;
  border-radius: var(--sx-radius) !important;
  box-shadow: var(--sx-shadow) !important;
  padding: 18px !important;
}

/* 页码条：圆形页码 */
html[data-sx-theme]:not([data-sx-mobile]) #page a,
html[data-sx-theme]:not([data-sx-mobile]) #page span,
html[data-sx-theme]:not([data-sx-mobile]) #page strong,
html[data-sx-theme]:not([data-sx-mobile]) #b_pag a,
html[data-sx-theme]:not([data-sx-mobile]) #b_pag span,
html[data-sx-theme]:not([data-sx-mobile]) #b_pag strong {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center;
  min-width: 36px !important;
  height: 36px !important;
  padding: 0 10px !important;
  margin: 0 5px !important;
  border-radius: 50% !important;
  border: 1px solid var(--sx-border) !important;
  background: var(--sx-card) !important;
  color: var(--sx-text) !important;
  font-size: 14px !important;
  line-height: 1 !important;
  text-decoration: none !important;
  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease !important;
}
html[data-sx-theme]:not([data-sx-mobile]) #page a:hover,
html[data-sx-theme]:not([data-sx-mobile]) #page strong,
html[data-sx-theme]:not([data-sx-mobile]) #page .cur,
html[data-sx-theme]:not([data-sx-mobile]) #b_pag a:hover,
html[data-sx-theme]:not([data-sx-mobile]) #b_pag strong,
html[data-sx-theme]:not([data-sx-mobile]) #b_pag .sb_pagS {
  background: var(--sx-accent) !important;
  border-color: var(--sx-accent) !important;
  color: #ffffff !important;
  transform: translateY(-1px) !important;
}

/* AI 概览卡「展开/收起」控制条：去掉满宽白底横条，改为浅底胶囊按钮 */
html[data-sx-theme] .cht_container .b_acf_answer_expansion_control {
  background: transparent !important;
  padding: 0 !important;
  border: none !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-sx-theme] .cht_container .b_module_expansion_control {
  background: transparent !important;
  padding: 0 !important;
}
html[data-sx-theme] .cht_container .b_acf_expansion_control {
  display: flex !important;
  justify-content: center !important;
  width: 100% !important;
  padding: 0 !important;
}
html[data-sx-theme] .cht_container .b_acf_expansion_control_divider { display: none !important; }
html[data-sx-theme] .cht_container acf-button-standard,
html[data-sx-theme] .cht_container .commoncontrols-compact-expansion-button {
  display: contents !important;
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  min-width: 0 !important;
}
html[data-sx-theme] .cht_container button.acf-button-standard__btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
  width: auto !important;
  min-width: 140px !important;
  padding: 9px 20px !important;
  background: color-mix(in srgb, var(--sx-accent) 10%, var(--sx-card)) !important;
  border: 1px solid color-mix(in srgb, var(--sx-accent) 28%, var(--sx-border)) !important;
  border-radius: 999px !important;
  color: var(--sx-accent) !important;
  font-size: 13.5px !important;
  font-weight: 600 !important;
}
`.trim();

  // ─────────────────────────────────────────────────────────────────────
  // 手机端样式：单列、贴边、字号收敛；桌面那套限宽在手机上不生效
  // ─────────────────────────────────────────────────────────────────────
  const MOBILE_CSS = `
html[data-sx-mobile] body {
  -webkit-text-size-adjust: 100% !important;
}

/* 站点 A：强制单列，覆盖页面自带的任何多列规则 */
html[data-sx-mobile] #results,
html[data-sx-mobile] #content_left,
html[data-sx-mobile] .c-result,
html[data-sx-mobile] .result {
  column-count: 1 !important;
  column-span: none !important;
}
html[data-sx-mobile] #results,
html[data-sx-mobile] #content_left,
html[data-sx-mobile] .se-common-layout {
  width: auto !important;
  max-width: 680px !important;
  float: none !important;
  margin-left: auto !important;
  margin-right: auto !important;
  padding: 10px 12px 20px !important;
  box-sizing: border-box !important;
}
html[data-sx-mobile] #results > div,
html[data-sx-mobile] .c-result {
  background: var(--sx-card) !important;
  border: 1px solid var(--sx-border) !important;
  border-radius: 10px !important;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04) !important;
  padding: 12px 13px !important;
  margin: 0 0 8px !important;
  break-inside: avoid !important;
}
html[data-sx-mobile] #results h3,
html[data-sx-mobile] #results h3 a,
html[data-sx-mobile] .c-result h3,
html[data-sx-mobile] .c-result h3 a {
  font-family: var(--sx-font-display) !important;
  font-size: 16px !important;
  line-height: 1.45 !important;
  font-weight: 600 !important;
  letter-spacing: 0.01em !important;
  color: var(--sx-title) !important;
  text-decoration: none !important;
  margin-bottom: 8px !important;
}
html[data-sx-mobile] #results .c-abstract,
html[data-sx-mobile] #results [class*="summary-gap"],
html[data-sx-mobile] .c-result [class*="summary-gap"] {
  font-size: 13.5px !important;
  line-height: 1.72 !important;
  color: var(--sx-text) !important;
}
html[data-sx-mobile] #results em,
html[data-sx-mobile] .c-result em {
  color: var(--sx-accent) !important;
  font-style: normal !important;
  font-weight: 600 !important;
}
html[data-sx-mobile] #results a,
html[data-sx-mobile] .c-result a { color: var(--sx-accent) !important; }

/* 站点 A：去掉顶部 logo、顶部搜索框和底部搜索框，只留结果 */
html[data-sx-mobile] #logo,
html[data-sx-mobile] .se-logo,
html[data-sx-mobile] [class*="se-logo"],
html[data-sx-mobile] #head,
html[data-sx-mobile] #header,
html[data-sx-mobile] .se-common-header,
html[data-sx-mobile] #index-bar,
html[data-sx-mobile] .se-header,
html[data-sx-mobile] #sch-form,
html[data-sx-mobile] #index-form,
html[data-sx-mobile] #sf,
html[data-sx-mobile] #search-form,
html[data-sx-mobile] .se-search-form,
html[data-sx-mobile] #page-bottom,
html[data-sx-mobile] .se-page-bottom,
html[data-sx-mobile] #bottom-search,
html[data-sx-mobile] .se-bottom-search,
html[data-sx-mobile] [id*="bottom-search"],
html[data-sx-mobile] [class*="bottom-search"] {
  display: none !important;
}
html[data-sx-mobile] #page-bd::before,
html[data-sx-mobile] .se-page-bd::before {
  content: none !important;
  display: none !important;
}
html[data-sx-mobile] [class*="avatar"],
html[data-sx-mobile] [id*="avatar"],
html[data-sx-mobile] .se-common-user,
html[data-sx-mobile] .se-user,
html[data-sx-mobile] [class*="user-info"],
html[data-sx-mobile] [id*="user-info"],
html[data-sx-mobile] [class*="login-entry"],
html[data-sx-mobile] [id*="login-entry"],
html[data-sx-mobile] [class*="login"],
html[data-sx-mobile] [id*="login"],
html[data-sx-mobile] [class*="account"],
html[data-sx-mobile] [class*="personal"],
html[data-sx-mobile] [class*="portrait"],
html[data-sx-mobile] [class*="head-img"],
html[data-sx-mobile] [class*="se-common-user"],
html[data-sx-mobile] .se-page-hd,
html[data-sx-mobile] #page-hd {
  display: none !important;
}

/* 站点 B：头部搜索框单行胶囊化，导航横向滚动，间距收敛；搜索框走正常流不钉顶 */
html[data-sx-mobile] #b_header {
  background: transparent !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border-bottom: none !important;
  padding: 10px 12px 0 !important;
  margin: 0 !important;
}
html[data-sx-mobile] #sb_form {
  position: static !important;
  width: 100% !important;
  max-width: 100% !important;
  margin: 0 !important;
  text-align: left !important;
}
html[data-sx-mobile] .b_logoArea { display: none !important; }
html[data-sx-mobile] .b_searchboxForm {
  display: flex !important;
  align-items: center !important;
  height: 46px !important;
  padding: 0 12px !important;
  gap: 8px !important;
  width: 100% !important;
  max-width: 100% !important;
  background: var(--sx-card) !important;
  border: 1px solid var(--sx-border) !important;
  border-radius: 24px !important;
  box-shadow: var(--sx-shadow) !important;
  box-sizing: border-box !important;
}
html[data-sx-mobile] #sb_search { order: 1 !important; flex: 0 0 auto !important; margin: 0 !important; }
html[data-sx-mobile] #sb_form_q { order: 2 !important; flex: 1 1 auto !important; min-width: 0 !important; margin: 0 !important; height: 34px !important; }
html[data-sx-mobile] #sb_clt { order: 4 !important; flex: 0 0 auto !important; position: relative !important; margin: 0 !important; }
html[data-sx-mobile] .mic_cont { order: 5 !important; flex: 0 0 auto !important; position: relative !important; margin: 0 !important; }
html[data-sx-mobile] .b_searchboxForm input[type=hidden] { display: none !important; }
html[data-sx-mobile] #tallhead {
  position: relative !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  min-height: 40px !important;
  padding: 4px 12px !important;
}
html[data-sx-mobile] #est_switch {
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
  height: auto !important;
  width: auto !important;
  margin: 0 !important;
  top: auto !important;
  color: var(--sx-accent) !important;
  font-size: 13px !important;
  white-space: nowrap !important;
}
html[data-sx-mobile] #mHamburger {
  position: absolute !important;
  right: 12px !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
}
html[data-sx-mobile] nav.b_scopebar {
  display: flex !important;
  flex-wrap: nowrap !important;
  overflow-x: auto !important;
  -webkit-overflow-scrolling: touch !important;
  max-width: 100% !important;
  margin: 10px 0 0 !important;
  padding: 0 0 6px !important;
  gap: 18px !important;
  scrollbar-width: none !important;
}
html[data-sx-mobile] nav.b_scopebar::-webkit-scrollbar { display: none !important; }
html[data-sx-mobile] nav.b_scopebar a { white-space: nowrap !important; font-size: 13px !important; }
html[data-sx-mobile] #sw_as {
  position: absolute !important;
  left: 0 !important;
  top: 100% !important;
  width: 100% !important;
  min-width: 0 !important;
  margin: 4px 0 0 !important;
  z-index: 2147483646 !important;
}
html[data-sx-mobile] #sw_as .sa_as, html[data-sx-mobile] #sa_ul { position: relative !important; width: 100% !important; min-width: 0 !important; }
html[data-sx-mobile] #b_content,
html[data-sx-mobile] main,
html[data-sx-mobile] #b_results {
  width: auto !important;
  max-width: 100% !important;
  margin-left: auto !important;
  margin-right: auto !important;
  padding-left: 12px !important;
  padding-right: 12px !important;
}
html[data-sx-mobile] #b_results > li.b_algo,
html[data-sx-mobile] #b_results > li.b_ans.b_mop,
html[data-sx-mobile] .cht_container {
  background: var(--sx-card) !important;
  border: 1px solid var(--sx-border) !important;
  border-radius: 12px !important;
  box-shadow: var(--sx-shadow) !important;
  padding: 13px 14px !important;
  margin: 0 0 10px !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-sx-mobile] .cht_container {
  background: color-mix(in srgb, var(--sx-accent) 14%, var(--sx-card)) !important;
  border: 1px solid color-mix(in srgb, var(--sx-accent) 30%, var(--sx-border)) !important;
  border-left: 3px solid var(--sx-accent) !important;
}
html[data-sx-mobile] #b_results h2,
html[data-sx-mobile] #b_results h2 a {
  font-family: var(--sx-font-display) !important;
  font-size: 16.5px !important;
  line-height: 1.5 !important;
  font-weight: 600 !important;
  color: var(--sx-title) !important;
  text-decoration: none !important;
  margin-bottom: 8px !important;
}
html[data-sx-mobile] #b_results .b_caption {
  font-size: 14px !important;
  line-height: 1.8 !important;
  color: var(--sx-text) !important;
}
html[data-sx-mobile] #b_results li.b_algo a,
html[data-sx-mobile] #b_results li.b_algo a:visited { color: var(--sx-accent) !important; }
`.trim();

  const CSS_TEXT = [HIDE_CSS, CENTER_CSS, THEME_CSS, MOBILE_CSS, RESPONSIVE_CSS].join("\n");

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
    let button = document.getElementById("sx-theme-switch");
    if (!button) {
      button = document.createElement("button");
      button.id = "sx-theme-switch";
      button.type = "button";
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
        "background:var(--sx-accent)",
        "border:1px solid rgba(255,255,255,0.35)",
        "box-shadow:var(--sx-shadow-hover)",
        "font-size:13px",
        "font-weight:600",
        "letter-spacing:0.04em",
        "transition:transform 0.2s ease, background 0.2s ease"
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

  // 各站点结果容器选择器
  const RESULT_ROOTS = {
    A: "#content_left > div, #results > div",
    B: "#b_results > li, #b_results > div",
    C: "",
    default: ""
  };

  function hideRelatedBoards() {
    if (!document.body) return;
    const rootSel = RESULT_ROOTS[ENGINE] || RESULT_ROOTS.default;
    if (!rootSel) return;
    const cards = document.querySelectorAll(rootSel);
    for (const card of cards) {
      if (card.id === "page" || card.id === "b_pag" || card.querySelector("#page, #b_pag")) continue;
      const heading = card.querySelector("h2, h3, [class*='title_']");
      const headText = (heading ? heading.textContent : "").trim().slice(0, 24);
      const bodyText = card.textContent.trim().slice(0, 24);
      const isBoard = BOARD_TITLE_RE.test(headText) || BOARD_TITLE_RE.test(bodyText);
      const isVideoAgg = ENGINE === "A"
        ? !!card.querySelector('a[href*="pd=video"], a[href*="vsearch"][href*="video"]')
          || VIDEO_AGG_RE.test(headText) || VIDEO_AGG_RE.test(bodyText)
        : VIDEO_AGG_RE.test(headText) || VIDEO_AGG_RE.test(bodyText);
      const isGoodsCard = ENGINE === "A"
        ? !!card.querySelector('a[href*="goods_tab"], [class*="price-symbol_"]')
          || GOODS_CARD_RE.test(headText) || GOODS_CARD_RE.test(bodyText)
        : GOODS_CARD_RE.test(headText) || GOODS_CARD_RE.test(bodyText);
      if (isBoard || isVideoAgg || isGoodsCard) {
        card.style.setProperty("display", "none", "important");
      }
    }
  }

  // ─────────────────────────────────────────────────────────────────────
  // 站点 A 专属：页码「上一页 / 下一页」换成尖括号；手机端裁剪顶栏 / 搜索框 / 头像
  // ─────────────────────────────────────────────────────────────────────
  const PAGER_MAP = [
    { test: "上一页", symbol: "<" },
    { test: "下一页", symbol: ">" }
  ];
  const PAGER_ROOTS = IS_MOBILE ? "" : "#page, #page_wrapper";

  function restylePager() {
    if (!PAGER_ROOTS) return;
    const roots = document.querySelectorAll(PAGER_ROOTS);
    for (const root of roots) {
      const nodes = root.querySelectorAll("*");
      for (const node of nodes) {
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

  function pruneToResults() {
    if (!IS_MOBILE || !document.body) return;
    const results = document.querySelector("#results, .c-result");
    if (!results) return;
    for (const child of document.body.children) {
      if (child === results || child.contains(results)) continue;
      if (child.tagName === "SCRIPT" || child.tagName === "STYLE") continue;
      if (child.id === "sx-theme-switch") continue;
      child.style.setProperty("display", "none", "important");
    }
  }

  function hideTopIcons() {
    if (!IS_MOBILE || !document.body) return;
    const nodes = document.body.querySelectorAll("a, div, span, img, svg, i, button");
    for (const el of nodes) {
      if (el.closest("#results, .c-result, .result, #sx-theme-switch")) continue;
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

  function pruneAboveResults() {
    if (!IS_MOBILE || !document.body) return;
    const results = document.querySelector("#results");
    if (!results) return;
    const resultTop = results.getBoundingClientRect().top + window.scrollY;
    if (resultTop <= 4) return;
    const nodes = document.body.querySelectorAll("*");
    for (const el of nodes) {
      if (el === results || el.contains(results)) continue;
      if (el.closest("#results, .c-result, .result, #sx-theme-switch")) continue;
      if (el.querySelector("#results, .c-result, .result")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.height === 0 || rect.width === 0) continue;
      const top = rect.top + window.scrollY;
      if (top + rect.height > resultTop + 4) continue;
      if (top > 220) continue;
      el.style.setProperty("display", "none", "important");
    }
  }

  function hideFixedBars() {
    if (!IS_MOBILE || !document.body) return;
    const nodes = document.body.querySelectorAll("*");
    for (const el of nodes) {
      if (el.closest("#sx-theme-switch")) continue;
      if (el.querySelector("#results, .c-result, .result")) continue;
      const pos = getComputedStyle(el).position;
      if (pos !== "fixed" && pos !== "sticky") continue;
      const rect = el.getBoundingClientRect();
      if (rect.height === 0 || rect.width === 0) continue;
      if (rect.top > 120) continue;
      el.style.setProperty("display", "none", "important");
    }
  }

  // ─────────────────────────────────────────────────────────────────────
  // 站点 B 专属：版本切换块移回搜索框内；建议面板空闲隐藏 / 聚焦交还 / 外部收起；
  // 建议项点击兜底委托（原生委托在面板收起后可能中止跳转）
  // ─────────────────────────────────────────────────────────────────────
  function relocateEstSwitch() {
    if (IS_MOBILE) return;
    const est = document.getElementById("est_switch");
    const box = document.querySelector(".b_searchboxForm");
    if (est && box && est.parentElement !== box) box.appendChild(est);
  }

  function hideSuggestPanel() {
    const q = document.querySelector("#sb_form_q");
    if (q && document.activeElement === q) return;
    const sw = document.querySelector("#sw_as");
    if (sw) sw.style.display = "none";
  }

  function closeSuggestOutside() {
    if (!document.body) return;
    if (document.body.getAttribute("data-sx-outside") === "1") return;
    document.body.setAttribute("data-sx-outside", "1");
    document.addEventListener("mousedown", function (e) {
      if (e.target.closest && e.target.closest("#sb_form")) return;
      const q = document.querySelector("#sb_form_q");
      if (q) q.blur();
      hideSuggestPanel();
    });
    document.addEventListener("blur", function (e) {
      if (e.target && e.target.id === "sb_form_q") hideSuggestPanel();
    }, true);
    document.addEventListener("focusin", function (e) {
      if (e.target && e.target.id === "sb_form_q") {
        const sw = document.querySelector("#sw_as");
        if (sw) sw.style.display = "";
      }
    }, true);
  }

  function bindSuggestNavigate() {
    const sw = document.querySelector("#sw_as");
    if (!sw || sw.dataset.sxNav === "1") return;
    sw.dataset.sxNav = "1";
    sw.addEventListener("click", function (e) {
      const item = e.target.closest(".sa_sg, .sa_sgr, [role='option']");
      if (!item) return;
      if (e.target.closest(".sa_rm_icon_btn, .sa_rm")) return;
      const url = item.getAttribute("url");
      if (url) {
        e.preventDefault();
        location.href = url;
      }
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
    new MutationObserver(scheduleRefresh).observe(document.body, {
      childList: true,
      subtree: true
    });
    window.addEventListener("pageshow", scheduleRefresh);
    window.addEventListener("popstate", scheduleRefresh);
  }

  function refreshPageExtras() {
    hideRelatedBoards();
    if (ENGINE === "A") {
      restylePager();
      hideSearchForms();
      pruneToResults();
      hideTopIcons();
      pruneAboveResults();
      hideFixedBars();
    } else if (ENGINE === "B") {
      relocateEstSwitch();
      closeSuggestOutside();
      bindSuggestNavigate();
      hideSuggestPanel();
    }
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
