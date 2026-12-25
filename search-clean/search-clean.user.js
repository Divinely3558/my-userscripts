// ==UserScript==
// @name         搜索优化
// @namespace    jason.search.clean
// @version      5.0.1
// @description  三个搜索引擎结果页统一卡片化限宽重排，清理非自然结果与榜单位，含三套可切换主题与移动端适配；只在结果页生效、不处理首页，仅在本地记住主题选择，不联网、不收集数据
// @tag          搜索
// @tag          界面美化
// @tag          样式调整
// @tag          主题
// @tag          移动端
// @author       jason
// @license      MIT
// @homepageURL  https://gitee.com/Portly6152/my-userscripts
// @supportURL   https://gitee.com/Portly6152/my-userscripts/issues
// @downloadURL  https://gitee.com/Portly6152/my-userscripts/raw/main/search-clean/search-clean.user.js
// @updateURL    https://gitee.com/Portly6152/my-userscripts/raw/main/search-clean/search-clean.user.js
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
  // 站点分流：按域名特征判定当前站点，内部代号 A / B / C，不含站点品牌名。
  // 本脚本是三个分站点脚本「结果页」规则的最终融合版：三站规则各自独立成块，
  // 运行时只注入当前站点那一块，互不干扰，也不会把别站的样式带到本站。
  // ─────────────────────────────────────────────────────────────────────
  function detectEngine() {
    const h = location.hostname;
    if (/(^|\.)baidu\.com$/.test(h)) return "A";
    if (/(^|\.)bing\.com$/.test(h)) return "B";
    if (/(^|\.)so\.com$/.test(h)) return "C";
    return "";
  }

  const ENGINE = detectEngine();
  if (!ENGINE) return;

  // 主页（根路径）不处理：首页精简由分站点脚本承担，本脚本只负责结果页。
  // 首页保持原生，不注入样式、主题属性与交互，直接退出。
  if (/^\/(index\.(html|htm))?$/i.test(location.pathname)) return;

  // 移动端判定：先看移动站域名，再叠加移动 UA 兜底，避免重定向到桌面域名后漏判
  const IS_MOBILE =
    /(^|\.)m\.(baidu|bing|so)\.com$/.test(location.hostname) ||
    /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony/i.test(navigator.userAgent);
  if (IS_MOBILE && document.documentElement) {
    document.documentElement.setAttribute("data-sx-mobile", "1");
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
  // 站点 C 的 AI 概览卡与卡内元素共用同一个长选择器前缀，抽成常量避免重复书写
  const AI_CARD = 'ul.result > li.res-list:has([id^="mohe-ai_"])';
  const ai = (suffix) => `${AI_CARD} ${suffix}`;

  // ─────────────────────────────────────────────────────────────────────
  // 主题变量与基础排版：三站共用，颜色全部走 --sx-* 变量
  // 只有切换 html 上的 data-sx-theme 才会变，主题按钮循环三套配色
  // ─────────────────────────────────────────────────────────────────────
  const THEME_VARS = [
    `${T} {
  --sx-font: "HarmonyOS Sans SC", "Source Han Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
  --sx-font-display: var(--sx-font);
  --sx-radius: 14px;
  --sx-gap: 16px;
  --sx-bar-h: 108px;
}`,
    `${T}[data-sx-theme="minimal"] {
  --sx-page-bg: #ffffff; --sx-bar: rgba(255,255,255,0.9); --sx-card: #ffffff; --sx-border: #e7e9ef;
  --sx-title: #14161c; --sx-text: #3f4550; --sx-meta: #8b919d; --sx-accent: #0f766e; --sx-pop: #ffffff;
  --sx-shadow: 0 1px 3px rgba(15,23,42,0.06); --sx-shadow-hover: 0 12px 30px rgba(15,23,42,0.12);
  --sx-glass-bar: rgba(255,255,255,0.62); --sx-glass-pill: rgba(255,255,255,0.30);
  --sx-glass-border: rgba(255,255,255,0.70); --sx-glass-hi: rgba(255,255,255,0.90);
  --sx-glass-line: rgba(15,23,42,0.07); --sx-glass-shadow: rgba(15,23,42,0.06);
  --sx-glass-blur: 18px; --sx-glass-sat: 170%;
}`,
    `${T}[data-sx-theme="glass"] {
  --sx-page-bg: linear-gradient(160deg, #eef4ff 0%, #f7f2ff 45%, #eafaf7 100%);
  --sx-bar: rgba(255,255,255,0.55); --sx-card: rgba(255,255,255,0.62); --sx-border: rgba(255,255,255,0.75);
  --sx-title: #10233d; --sx-text: #38495f; --sx-meta: #5d6d82; --sx-accent: #0369a1; --sx-pop: rgba(255,255,255,0.94);
  --sx-shadow: 0 10px 30px rgba(2,32,71,0.08); --sx-shadow-hover: 0 18px 44px rgba(2,32,71,0.16);
  --sx-glass-bar: rgba(255,255,255,0.50); --sx-glass-pill: rgba(255,255,255,0.34);
  --sx-glass-border: rgba(255,255,255,0.80); --sx-glass-hi: rgba(255,255,255,0.92);
  --sx-glass-line: rgba(2,32,71,0.08); --sx-glass-shadow: rgba(2,32,71,0.08);
  --sx-glass-blur: 22px; --sx-glass-sat: 185%;
}`,
    `${T}[data-sx-theme="paper"] {
  --sx-page-bg: #f6f1e7; --sx-bar: rgba(246,241,231,0.9); --sx-card: #fffdf7; --sx-border: #e4dac6;
  --sx-title: #2b2622; --sx-text: #4a423a; --sx-meta: #8a7d69; --sx-accent: #9c3d2e; --sx-pop: rgba(255,253,247,0.96);
  --sx-shadow: 0 2px 0 rgba(88,66,40,0.05); --sx-shadow-hover: 0 12px 26px rgba(88,66,40,0.14);
  --sx-font-display: "Source Han Serif SC", "Noto Serif SC", "Songti SC", SimSun, serif;
  --sx-glass-bar: rgba(246,241,231,0.66); --sx-glass-pill: rgba(255,253,247,0.42);
  --sx-glass-border: rgba(255,255,255,0.78); --sx-glass-hi: rgba(255,253,247,0.92);
  --sx-glass-line: rgba(88,66,40,0.10); --sx-glass-shadow: rgba(88,66,40,0.08);
  --sx-glass-blur: 18px; --sx-glass-sat: 150%;
}`
  ].join("\n");

  const BASE_CSS = [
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
    px(T, ["::-webkit-scrollbar-track"], "background: transparent !important;")
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 站点 A 规则块：隐藏清单 / 居中限宽 / 主题 / 手机端 / 响应式 / 结果页下拉
  // 隐藏清单只改样式、不移除节点。页面脚本会按 id/节点引用容器，直接 remove
  // 会让它抛异常，进而拖垮挂在 document 上的委托事件。
  // ─────────────────────────────────────────────────────────────────────
  const A_HIDE = [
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
    "#se-common-footer", "#ftCon", "#footer", "#result_logo",
    // 空的结果壳（整块没有一个字、也没有图）由脚本打标记后收掉
    ".result-molecule[data-sx-empty]", ".c-container[data-sx-empty]"
  ].map((s) => `${s} { display: none !important; }`).join("\n");

  const A_CENTER = [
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

  const A_THEME = [
    // 顶部固定搜索栏：条高交回站点原生（约 70px），脚本只换底色与描边
    // 早先给条加了 24px 上下内边距，条比原生高出一截，而页面只为原生高度预留了间距
    // 滚动时结果会被条多盖住一段，看起来就像文字被切掉半行
    px(DM, ["#head"],
      "background: var(--sx-page-bg) !important; border-bottom: 1px solid var(--sx-border) !important; padding: 0 !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important;"),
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

  const A_MOBILE = [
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

  const A_RESPONSIVE = [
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

  // 结果页搜索结果下拉：去掉原生「反馈」入口，给脚本注入的「清理历史」让位；
  // 清理后再靠 html 上的一次性标记收起下拉，下次点搜索框由脚本摘掉标记交还站点
  const A_SUG = [
    ".ai-bdsug-feedback-wrap { display: none !important; }",
    // 新版下拉底部换成了 .ci-sug-footer-root（里面只有一枚「反馈」），整块摘掉，
    // 免得去掉文字后还留一条 19px 的空行；脚本自建的「清理历史」在列表里，不受影响
    ".ci-sug-footer-root, .bdsug-feedback-tool-zone, .bdsug-feedback { display: none !important; }",
    ".ai-bdsug .sx-clear-his { display: block !important; text-align: right; padding: 3px 12px 7px; color: #9195a3; font-size: 12px; line-height: 18px; cursor: pointer; }",
    ".ai-bdsug .sx-clear-his:hover { color: #315efb; }",
    "html[data-sx-his-cleared] .ai-bdsug { display: none !important; }",
    "html[data-sx-his-cleared] #chat-input-panel { display: none !important; }",
    // 历史清空后只剩面板壳，别再留一条空白窄条
    ".ci-normal-sug-panel.ci-sug-his[data-sx-his-empty] { display: none !important; }"
  ].join("\n");

  const CSS_A = [A_HIDE, A_CENTER, A_THEME, A_MOBILE, A_RESPONSIVE, A_SUG].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 站点 B 规则块：隐藏清单 / 居中限宽 / 下拉 / 顶栏磨砂玻璃 / 主题 / 手机端 / 响应式
  // ─────────────────────────────────────────────────────────────────────
  const B_HIDE = [
    "#b_context", "#dsdsd99mmmjj7760011", "#b_footer", "#b_footerItems", "#CntFtr",
    "nav.b_scopebar",
    "#b_a11y_feedback", "#b_skip_to_content", "#id_h", "#est_switch_keepH", "#OverlayIFrame",
    ".OverlayIFrame", "#b_TriviaOverlay",
    // 非结果标识块（class 带哈希 / 前缀匹配兜底）
    ".b_ad", ".b_adElement", ".b_adCard", ".b_ads", "[data-ad]", '[class*="ad_card"]',
    // 下拉里的本地搜索历史与「与最近的搜索相关」
    "#sa_hs_block", "#sa_sse_block",
    "li.b_msg.b_canvas", "li.b_vidAns", "li.b_imgansacf",
    ".cht_cit_root", ".md_citlink", ".cht_actions",
    "#b_pole", "#tob_container", "#b_tween", "#b_tween_searchResults",
    "#b_results > li.b_ans:not(.b_mop)",
    // 建议面板内的相关词组块与底部反馈入口
    "#sa_requery", ".sa_ease_rr", "#sb_fdb", ".sa_fd"
  ].map((s) => `${s} { display: none !important; }`).join("\n");

  const B_CENTER = [
    px(DM, ["body", "#b_header", "#b_content"], "min-width: 0 !important;"),
    px(DM, ["#b_header", "#b_content"],
      "width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important;"),
    `${DM} #b_header { text-align: center !important; }`,
    `${DM} #sb_form { text-align: left !important; }`,
    `${DM} #b_content { padding-left: 0 !important; box-sizing: border-box !important; }`,
    px(DM, ["main", "#b_results"], "width: 100% !important; max-width: 100% !important;"),
    `${DM} .b_scopebar { max-width: 100% !important; margin-left: 0 !important; }`,
    `${DM} #sb_form { max-width: 760px !important; }`,
    // 搜索框去 logo，压成紧凑单行，麦克风与版本切换排到右侧
    `${DM} .b_logoArea { display: none !important; }`,
    px(DM, [".b_searchboxForm"],
      "display: flex !important; align-items: center !important; height: 46px !important; padding: 0 12px !important; gap: 8px !important; background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 24px !important; box-shadow: var(--sx-shadow) !important;"),
    `${DM} #sb_search { order: 1 !important; position: relative !important; margin: 0 !important; flex: 0 0 auto !important; }`,
    `${DM} #sb_form_q { order: 2 !important; flex: 1 1 auto !important; margin: 0 !important; height: 40px !important; min-width: 0 !important; }`,
    `${DM} #est_switch { order: 4 !important; display: inline-flex !important; align-items: center !important; gap: 4px !important; height: 40px !important; flex: 0 0 auto !important; width: auto !important; white-space: nowrap !important; top: auto !important; bottom: auto !important; position: relative !important; margin: 0 !important; }`,
    px(DM, ["#est_cn", "#est_en"], "position: relative !important; margin: 0 !important; top: auto !important; white-space: nowrap !important;"),
    px(DM, ["#est_cn::after", "#est_en::after"], "width: 100% !important; left: 0 !important; right: 0 !important;"),
    `${DM} #sb_clt { order: 3 !important; position: relative !important; margin: 0 !important; flex: 0 0 auto !important; }`,
    `${DM} #sb_clt::before, ${DM} #sb_clt::after { content: none !important; }`,
    `${DM} .mic_cont { order: 5 !important; position: relative !important; margin: 0 !important; flex: 0 0 auto !important; }`,
    `${DM} .b_searchboxForm input[type=hidden] { display: none !important; }`,
    // 建议下拉保持绝对定位并占满搜索框宽度，避免被 flex 压成竖排
    `${DM}, ${DM} body { overflow-x: clip !important; }`,
    `${DM} #b_header { position: static !important; padding-top: 52px !important; }`,
    `${DM} #sb_form { position: fixed !important; top: 0 !important; left: 50% !important; transform: translateX(-50%) !important; width: 100% !important; max-width: 760px !important; z-index: 200 !important; }`,
    `${DM} .b_searchboxForm { position: relative !important; }`,
    `${DM} #sw_as { position: absolute !important; left: 0 !important; top: 100% !important; margin-left: 0 !important; margin-right: 0 !important; margin-top: 4px !important; width: 100% !important; min-width: 280px !important; z-index: 2147483646 !important; }`,
    px(DM, ["#sw_as .sa_as", "#sa_ul", "#sa_sse_block"], "position: relative !important; width: 100% !important; min-width: 0 !important; display: block !important;"),
    // 建议面板与结果卡片统一为主题卡片风格，历史/建议/相关搜索对齐配色
    `${DM} #sw_as .sa_as { background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: var(--sx-radius) !important; box-shadow: var(--sx-shadow) !important; }`,
    px(DM, ["#sw_as .sa_sg"], "border-radius: 10px !important;"),
    px(DM, ["#sw_as .sa_sg .sa_tm", "#sw_as .sa_sg .sa_tmHS"], "color: var(--sx-text) !important;"),
    px(DM, ["#sw_as .sa_sg_historyicon", "#sw_as .sa_sg_searchicon"], "background: var(--sx-meta) !important;"),
    `${DM} .asSectionHeading { white-space: nowrap !important; width: auto !important; }`
  ].join("\n");

  const B_SUG = [
    // 面板里没有真实建议（只剩被隐藏的历史 / 相关 / 实体块）时收起整张白卡
    `${DM} #sw_as:not(.sx-has-sug) .sa_as { display: none !important; }`,
    // 清理后先收起下拉，下次点搜索框 / 输入时由脚本摘掉标记，恢复原生开合
    `html[data-sx-his-cleared] #sw_as { display: none !important; }`,
    // 原生 .sa_as 是 flex 行，直接塞底部入口会被挤成右侧一列：允许换行并让它独占一行
    `${DM} #sw_as .sa_as { flex-wrap: wrap !important; background: var(--sx-pop) !important; -webkit-backdrop-filter: blur(16px) saturate(160%) !important; backdrop-filter: blur(16px) saturate(160%) !important; }`,
    `${DM} #sw_as .sa_as > #sa_ul { flex: 1 1 100% !important; width: 100% !important; }`,
    `${DM} .sx-sug-foot { flex: 0 0 100% !important; display: flex !important; justify-content: flex-end !important; align-items: center !important; padding: 2px 12px 4px !important; box-sizing: border-box !important; }`,
    `${DM} .sx-clear-his { color: var(--sx-meta) !important; font-size: 12px !important; line-height: 18px !important; padding: 2px 4px !important; border-radius: 8px !important; cursor: pointer !important; user-select: none !important; transition: color 0.16s ease !important; }`,
    `${DM} .sx-clear-his:hover { color: var(--sx-accent) !important; }`
  ].join("\n");

  // 结果页顶栏：搜索框后面垫一条通栏磨砂玻璃（#sx-glassbar），
  // 条高由 --sx-gl-h 控制，搜索框上下按条高等距、左右居中；三套主题各一组玻璃参数
  const B_GLASS = [
    `html { --sx-gl-h: 112px; --sx-gl-fh: 48px; --sx-gl-pad: calc((var(--sx-gl-h) - var(--sx-gl-fh)) / 2); }`,
    `html[data-sx-theme="minimal"] { --sx-gl-bg: rgba(247,249,252,0.86); --sx-gl-line: #e4e8f0; --sx-gl-blur: 14px; --sx-gl-sat: 150%; --sx-gl-shadow: 0 1px 0 rgba(15,23,42,0.04); }`,
    `html[data-sx-theme="glass"] { --sx-gl-bg: rgba(255,255,255,0.62); --sx-gl-line: rgba(255,255,255,0.72); --sx-gl-blur: 22px; --sx-gl-sat: 180%; --sx-gl-shadow: 0 8px 24px rgba(2,32,71,0.08); }`,
    `html[data-sx-theme="paper"] { --sx-gl-bg: rgba(246,241,231,0.82); --sx-gl-line: #e4dac6; --sx-gl-blur: 12px; --sx-gl-sat: 120%; --sx-gl-shadow: 0 2px 0 rgba(88,66,40,0.05); }`,
    `#sx-glassbar { position: fixed; top: 0; left: 0; right: 0; height: var(--sx-gl-h); box-sizing: border-box; z-index: 190; pointer-events: none; background: var(--sx-gl-bg); border-bottom: 1px solid var(--sx-gl-line); box-shadow: var(--sx-gl-shadow); -webkit-backdrop-filter: blur(var(--sx-gl-blur)) saturate(var(--sx-gl-sat)); backdrop-filter: blur(var(--sx-gl-blur)) saturate(var(--sx-gl-sat)); }`,
    // 搜索框：上下按条高等距、左右按视口居中；双 id 是为了压过居中规则里的 position:fixed
    `html #sb_form#sb_form { top: var(--sx-gl-pad) !important; left: var(--sx-gl-pad) !important; right: var(--sx-gl-pad) !important; width: auto !important; max-width: 760px !important; margin: 0 auto !important; transform: none !important; }`,
    `html #b_header#b_header { padding-top: var(--sx-gl-h) !important; box-sizing: border-box !important; }`,
    // 原生给 #b_content 垫了 41px 上内边距，结果卡离玻璃条老远；
    // 这里只收这段空白，不动玻璃条本身的厚度
    `html #b_content#b_content { padding-top: 8px !important; }`,
    // 移动端交给原生头部，不垫玻璃；不支持 backdrop-filter 时提高不透明度兜底
    `html[data-sx-mobile] #sx-glassbar { display: none !important; }`,
    `@media (max-width: 640px) { html { --sx-gl-h: 96px; } #sx-glassbar { --sx-gl-blur: 10px; } }`,
    `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { html[data-sx-theme="minimal"] { --sx-gl-bg: rgba(255,255,255,0.96); } html[data-sx-theme="glass"] { --sx-gl-bg: rgba(255,255,255,0.94); } html[data-sx-theme="paper"] { --sx-gl-bg: rgba(246,241,231,0.98); } }`
  ].join("\n");

  const B_THEME = [
    // 外层头部透明化，只保留中间搜索框胶囊
    px(T, ["#b_header"],
      "background: transparent !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; border-bottom: none !important;"),
    // 输入框本体不画描边：聚焦时那圈蓝框很丑，焦点态改由外层胶囊表达
    // 注意本站输入框是 type="search"，不是 text，选择器要把它单列
    px(T, ["#sb_form_q", "#sb_form input[type=\"search\"]", "#sb_form input[type=\"text\"]", "#sb_form input:not([type])"],
      "border-radius: 0 !important; border: none !important; background: transparent !important; color: var(--sx-text) !important; box-shadow: none !important; outline: none !important;"),
    px(T, ["#sb_form_q:focus", "#sb_form_q:focus-visible", "#sb_form input[type=\"search\"]:focus", "#sb_form input[type=\"search\"]:focus-visible",
      "#sb_form input[type=\"text\"]:focus", "#sb_form input[type=\"text\"]:focus-visible", "#sb_form input:not([type]):focus", "#sb_form input:not([type]):focus-visible"],
      "border: none !important; box-shadow: none !important; outline: none !important; background: transparent !important;"),
    // 聚焦高亮给整条胶囊：主题色描边 + 一圈淡光晕
    px(DM, [".b_searchboxForm:focus-within"],
      "border-color: var(--sx-accent) !important; box-shadow: var(--sx-shadow), 0 0 0 3px color-mix(in srgb, var(--sx-accent) 16%, transparent) !important;"),

    // 频道导航条接入主题色
    px(T, ["nav.b_scopebar a", "nav.b_scopebar a:visited"],
      "color: var(--sx-text) !important; text-decoration: none !important; font-size: 14px !important; font-weight: 400 !important;"),
    px(T, ["nav.b_scopebar"], "font-size: 14px !important;"),
    px(T, ["nav.b_scopebar a:hover"], "color: var(--sx-accent) !important;"),
    px(T, ["nav.b_scopebar a.active", "nav.b_scopebar a.sb_act", "nav.b_scopebar a[aria-selected=\"true\"]"],
      "color: var(--sx-accent) !important; font-weight: 600 !important;"),

    // 结果列表：卡片化 + 宽松排版
    px(T, ["#b_results"],
      "font-family: var(--sx-font) !important; font-size: 15px !important; line-height: 1.9 !important; color: var(--sx-text) !important;"),
    px(T, ["#b_results > li.b_algo", "#b_results > li.b_ans.b_mop", ".cht_container"],
      `background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: var(--sx-radius) !important;
  /* 兜底：原生懒加载可能给结果卡设 visibility:hidden，强制可见避免整列空白 */
  visibility: visible !important; box-shadow: var(--sx-shadow) !important;
  -webkit-backdrop-filter: blur(12px) !important; backdrop-filter: blur(12px) !important;
  padding: 20px 22px !important; margin-bottom: var(--sx-gap) !important; width: 100% !important; max-width: 100% !important;
  box-sizing: border-box !important; overflow: hidden !important; transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease !important;`),
    px(T, ["#b_results > li.b_algo:hover"],
      "transform: translateY(-2px) !important; box-shadow: var(--sx-shadow-hover) !important; border-color: var(--sx-accent) !important;"),
    // AI 概览卡：强调色浅底 + 左侧强调条，与普通结果卡拉开明显色阶
    px(T, [".cht_container"],
      "background: color-mix(in srgb, var(--sx-accent) 14%, var(--sx-card)) !important; border: 1px solid color-mix(in srgb, var(--sx-accent) 30%, var(--sx-border)) !important; border-left: 3px solid var(--sx-accent) !important;"),
    px(T, ["#b_results li.b_algo h2", "#b_results li.b_algo h2 a", "#b_results li.b_algo h2 a:visited"],
      "font-family: var(--sx-font-display) !important; font-size: 19px !important; line-height: 1.55 !important; font-weight: 700 !important; letter-spacing: 0.01em !important; margin-bottom: 10px !important; color: var(--sx-title) !important; text-decoration: none !important;"),
    `${T} #b_results h2 strong { color: var(--sx-title) !important; }`,
    px(T, ["#b_results h2 a:hover", "#b_results h2 a:visited:hover"], "color: var(--sx-accent) !important;"),
    // 摘要：正文色、宽松行高，与标题拉开层级
    px(T, ["#b_results .b_caption", "#b_results [class*=\"abstract\"]", "#b_results [class*=\"desc\"]"],
      "color: var(--sx-text) !important; font-size: 14.5px !important; line-height: 1.85 !important; margin-top: 6px !important;"),
    // 来源 / 域名 / 时间：弱化小字
    px(T, ["#b_results .b_attribution", "#b_results cite", "#b_results .b_path"],
      "color: var(--sx-meta) !important; font-size: 12.5px !important;"),
    px(T, ["#b_results .b_caption strong", "#b_results [class*=\"abstract\"] strong"], "color: var(--sx-text) !important;"),
    px(T, ["#b_results em"], "color: var(--sx-accent) !important; font-style: normal !important; font-weight: 600 !important;"),
    px(T, ["#b_results li.b_algo a", "#b_results li.b_algo a:visited"], "color: var(--sx-accent) !important;"),
    px(T, ["#b_results li.b_algo a:hover"],
      "text-decoration: underline !important; text-underline-offset: 3px !important;"),
    // 卡片内图片统一圆角，避免直角贴图突兀
    px(T, ["#b_results img"], "border-radius: 10px !important;"),

    // 页码条：圆形页码
    px(`${T}:not([data-sx-mobile])`, [".b_pag a", ".b_pag span", ".b_pag strong"],
      `display: inline-flex !important; align-items: center !important; justify-content: center; width: 36px !important; height: 36px !important; min-width: 36px !important; padding: 0 !important; box-sizing: border-box !important; margin: 0 5px !important; border-radius: 50% !important; border: 1px solid var(--sx-border) !important; background: var(--sx-card) !important; color: var(--sx-text) !important; font-size: 14px !important; line-height: 1 !important; text-decoration: none !important; transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease !important;`),
    px(`${T}:not([data-sx-mobile])`, [".b_pag a:hover", ".b_pag strong", ".b_pag .sb_pagS"],
      "background: var(--sx-accent) !important; border-color: var(--sx-accent) !important; color: #ffffff !important; transform: translateY(-1px) !important;"),
    px(`${T}:not([data-sx-mobile])`, [".b_pag .sw_next", ".b_pag .sw_prev"],
      "display: inline-flex !important; align-items: center !important; justify-content: center !important; width: 100% !important; height: 100% !important; background: none !important; border: none !important;"),
    // 上下页原生 ::after 箭头图标会盖住符号，隐藏该伪元素
    px(T, [".b_pag .sb_pagN::after", ".b_pag .sb_pagP::after"],
      "content: none !important; display: none !important;"),
    // 上一页锚点原生 b_roths 类带 180° 旋转（原为翻转箭头图标用），改用文字符号后需取消，否则 < 被翻成 >
    px(T, [".b_pag a.sb_pagP.b_roths"],
      "transform: none !important;"),

    // AI 概览卡「展开/收起」按钮：贴卡片右下角，与右/下内边距对齐
    px(T, [".cht_container"], "position: relative !important;"),
    px(T, [".cht_container .cht_txt_obs"], "position: static !important;"),
    px(T, [".cht_container .b_acf_answer_expansion_control"],
      "position: absolute !important; left: auto !important; right: 22px !important; bottom: 20px !important; width: auto !important; padding: 0 !important; background: none !important; border: none !important;"),
    `${T} .cht_container .b_acf_expansion_gradient_overlay { display: none !important; }`,
    px(T, [".cht_container .b_module_expansion_control"], "background: transparent !important; padding: 0 !important;"),
    px(T, [".cht_container .b_acf_expansion_control"],
      "display: flex !important; justify-content: flex-end !important; align-items: center !important; width: auto !important; padding: 0 !important;"),
    `${T} .cht_container .b_acf_expansion_control_divider { display: none !important; }`,
    px(T, [".cht_container acf-button-standard", ".cht_container .commoncontrols-compact-expansion-button"],
      "display: contents !important; background: transparent !important; border: none !important; padding: 0 !important; min-width: 0 !important;"),
    px(T, [".cht_container button.acf-button-standard__btn"],
      "display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 6px !important; width: auto !important; min-width: 0 !important; margin-left: auto !important; padding: 9px 18px !important; background: color-mix(in srgb, var(--sx-accent) 10%, var(--sx-card)) !important; border: 1px solid color-mix(in srgb, var(--sx-accent) 28%, var(--sx-border)) !important; border-radius: 999px !important; color: var(--sx-accent) !important; font-size: 13.5px !important; font-weight: 600 !important;")
  ].join("\n");

  const B_MOBILE = [
    // 头部搜索框单行胶囊化，导航隐藏，间距收敛；搜索框走正常流不钉顶
    px(MB, ["#b_header"],
      "background: transparent !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; border-bottom: none !important; padding: 10px 12px 0 !important; margin: 0 !important; width: 100% !important; box-sizing: border-box !important;"),
    px(MB, ["#mob_phead"], "width: 100% !important; max-width: 100% !important; box-sizing: border-box !important;"),
    px(MB, ["#sb_form"], "position: static !important; width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 0 !important; box-sizing: border-box !important; text-align: left !important;"),
    `${MB} .b_logoArea { display: none !important; }`,
    px(MB, [".b_searchboxForm"],
      "display: flex !important; align-items: center !important; height: 46px !important; padding: 0 12px !important; gap: 8px !important; width: 100% !important; max-width: 100% !important; background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 24px !important; box-shadow: var(--sx-shadow) !important; box-sizing: border-box !important;"),
    `${MB} #sb_search { order: 1 !important; flex: 0 0 auto !important; margin: 0 !important; }`,
    `${MB} #sb_form_q { order: 2 !important; flex: 1 1 auto !important; min-width: 0 !important; margin: 0 !important; height: 34px !important; }`,
    `${MB} #sb_clt { order: 4 !important; flex: 0 0 auto !important; position: relative !important; margin: 0 !important; }`,
    `${MB} #sb_clt::before, ${MB} #sb_clt::after { content: none !important; }`,
    `${MB} .mic_cont { order: 5 !important; flex: 0 0 auto !important; position: relative !important; margin: 0 !important; }`,
    `${MB} .b_searchboxForm input[type=hidden] { display: none !important; }`,
    px(MB, ["#tallhead"], "display: none !important;"),
    px(MB, ["nav.b_scopebar"], "display: none !important;"),
    px(MB, ["#sw_as"],
      "position: absolute !important; left: 0 !important; top: 100% !important; width: 100% !important; min-width: 0 !important; margin: 4px 0 0 !important; z-index: 2147483646 !important;"),
    px(MB, ["#sw_as .sa_as", "#sa_ul"], "position: relative !important; width: 100% !important; min-width: 0 !important;"),
    px(MB, ["#sw_as .sa_as"], "background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 12px !important; box-shadow: var(--sx-shadow) !important;"),
    px(MB, ["#sw_as .sa_sg"], "border-radius: 10px !important;"),
    px(MB, ["#sw_as .sa_sg .sa_tm", "#sw_as .sa_sg .sa_tmHS"], "color: var(--sx-text) !important;"),
    px(MB, ["#sw_as .sa_sg_historyicon", "#sw_as .sa_sg_searchicon"], "background: var(--sx-meta) !important;"),
    px(MB, ["#b_content", "main", "#b_results"],
      "width: auto !important; max-width: 100% !important; margin-left: auto !important; margin-right: auto !important; padding-left: 12px !important; padding-right: 12px !important;"),
    px(MB, ["#b_results > li.b_algo", "#b_results > li.b_ans.b_mop", ".cht_container"],
      "background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 12px !important; box-shadow: var(--sx-shadow) !important; padding: 13px 14px !important; margin: 0 0 10px !important; width: 100% !important; max-width: 100% !important; box-sizing: border-box !important;"),
    px(MB, [".cht_container"],
      "background: color-mix(in srgb, var(--sx-accent) 14%, var(--sx-card)) !important; border: 1px solid color-mix(in srgb, var(--sx-accent) 30%, var(--sx-border)) !important; border-left: 3px solid var(--sx-accent) !important;"),
    px(MB, ["#b_results h2", "#b_results h2 a"],
      "font-family: var(--sx-font-display) !important; font-size: 16.5px !important; line-height: 1.5 !important; font-weight: 600 !important; color: var(--sx-title) !important; text-decoration: none !important; margin-bottom: 8px !important;"),
    px(MB, ["#b_results .b_caption"], "font-size: 14px !important; line-height: 1.8 !important; color: var(--sx-text) !important;"),
    px(MB, ["#b_results li.b_algo a", "#b_results li.b_algo a:visited"], "color: var(--sx-accent) !important;"),
    px(MB, ["#b_results em"], "color: var(--sx-accent) !important; font-style: normal !important; font-weight: 600 !important;")
  ].join("\n");

  const B_RESPONSIVE = [
    "@media (max-width: 1100px) {",
    `  ${DM}, ${DM} body { overflow-x: hidden !important; }`,
    px(DM, ["body", "#b_content", "main", "#b_results"],
      "width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    px(DM, [".b_searchboxForm", "#b_results > li.b_algo", "#b_results > li.b_ans.b_mop"],
      "width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    "}",
    "@media (max-width: 640px) {",
    px(DM, ["#b_results > li.b_algo"], "padding: 15px 16px !important; margin-bottom: 12px !important;"),
    px(DM, ["#b_results"], "font-size: 14px !important;"),
    "}"
  ].join("\n");

  const CSS_B = [B_HIDE, B_CENTER, B_SUG, B_GLASS, B_THEME, B_MOBILE, B_RESPONSIVE].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 站点 C 规则块：隐藏清单 / 居中限宽 / 主题（含磨砂头部、建议弹层、AI 卡）/ 手机端 / 响应式
  // ─────────────────────────────────────────────────────────────────────
  const C_HIDE = [
    // 右侧栏（含切换块、侧栏推荐与商业位）
    "#side", "#dsdsd99mmmjj7760011",
    // 头部 logo、右上菜单；顶部推荐词行（主列与头部各一份）、相关搜索块、其他人还搜胶囊
    ".g-hd-logo", "#hd-rtools", "#g-hd-tabs",
    "#so_top", "#rs-top", "#head_rs_top", "#head_pdr_guide", ".so-pdr", ".mod-relation", ".res-recommend-tag-cover",
    // 视频聚合块（主列与右栏）
    ".res-mediav", ".res-mediav-right",
    // 智能推荐新闻流（标题 + 缩略图推荐条目）
    "#res_news_flow",
    // 顶部热点新闻横排卡
    "#mohe-topnews",
    // 结果流穿插的商业推广位
    ".m-spread-middle", ".e-buss",
    // 结果区「展开更多」折叠条（结果默认全部展开）
    "#newsflow-toggle",
    // 商业 / 联盟 / 提示位
    "#so_kw-ad", "#lm-rightbottom", "#adwarnTip", "#so_feb",
    // 常搜推荐站点、软件下载 / 企业图谱 / 软件引流卡
    ".official-ad-hot-sites",
    "#mohe-softbox", "#mohe-biu_graph_company", "#mohe-biu_softbox",
    ".sumext-tpl-download", ".mso-recommend-card", ".guide-rel",
    '[id^="mohe-soft"]', '[id^="mohe-biu"]',
    // mohe 引流骨架 / 客服引流卡外层结果项（内部藏掉后卡片壳仍残留）
    'ul.result > li.res-list:has([id^="mohe-biu"])',
    'ul.result > li.res-list:has([id^="mohe-soft"])',
    // 右侧悬浮「问AI」入口及其外层包裹
    "#floating-ask-ai-wrapper", "#floating-ask-ai-button",
    // 相关搜索 / 为您推荐 类推荐块
    "#rs", ".side-relative", "#side-relative",
    ".new-rel", ".g-card.out-rel", ".out-rel", ".inline-recommend",
    ".mso-guide", "#so-pdr-guide",
    // 搜索建议弹层里的「相关搜索」侧栏（.ai-suggest-side-panel 内只有这一块）
    ".ai-suggest-side-panel", ".related-search-panel", ".related-search-title",
    // 页脚底部链接条（分页器保留）
    "#footer.new-footer > .footer"
  ].map((s) => `${s} { display: none !important; }`).join("\n");

  const C_CENTER = [
    px(DM, ["#warper", "#container", "#main"],
      "width: 100% !important; max-width: 1080px !important; float: none !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; box-sizing: border-box !important;"),
    px(DM, ["ul.result", "ul.result > li.res-list"],
      "width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 0 !important; list-style: none !important; box-sizing: border-box !important;"),
    // 被折叠器收起的结果条目默认全部展开（引流骨架卡除外）
    px(DM, ["ul.result > li.res-list.referer-news-flow:not(:has([id^=\"mohe-biu\"]))"],
      "display: list-item !important;"),
    // 头部 logo 与右上菜单隐藏后，搜索表单占宽居中；#head 定位为图标的锚点容器
    px(DM, ["#g-hd-nav", "#head"], "width: 100% !important; position: relative !important;"),
    px(DM, ["#ai-textarea-form.s_form"],
      "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; max-width: min(960px, 94vw) !important; margin: 0 auto !important; padding: 0 12px !important; box-sizing: border-box !important;")
  ].join("\n");

  const C_THEME = [
    // 头部固定条：透明磨砂玻璃（页面内容从条下滑过时才看得见磨砂）
    `${T} #header {
  background: var(--sx-glass-bar) !important;
  -webkit-backdrop-filter: blur(var(--sx-glass-blur)) saturate(var(--sx-glass-sat)) !important;
  backdrop-filter: blur(var(--sx-glass-blur)) saturate(var(--sx-glass-sat)) !important;
  box-shadow: 0 1px 0 var(--sx-glass-line), 0 8px 24px var(--sx-glass-shadow) !important;
}`,
    // 头部内部的白底容器让位，玻璃只留最外层一条
    px(T, ["#header > .inner", "#header .inner", "#head", "#g-hd", "#g-hd-nav"],
      "background: transparent !important; background-image: none !important; box-shadow: none !important;"),
    // 玻璃条厚度：条高由 --sx-bar-h 控制，搜索框靠 padding 精确上下居中，条下方的内容起始位置同步下移
    px(DM, ["#header", "#header > .inner", "#g-hd", "#g-hd-nav"],
      "height: auto !important; min-height: 0 !important;"),
    px(DM, ["#head"],
      "height: auto !important; min-height: 0 !important; margin: 0 !important; padding: calc((var(--sx-bar-h) - 46px) / 2) 0 !important; display: block !important; box-sizing: content-box !important;"),
    px(DM, ["#tabs-wrap"],
      "height: calc(var(--sx-bar-h) + 8px) !important; min-height: 0 !important; padding-top: 0 !important; box-sizing: border-box !important;"),

    // 搜索表单：磨砂玻璃胶囊，输入框透明，搜索按钮走强调色
    px(T, ["#ai-textarea-form.s_form"],
      "background: var(--sx-glass-pill) !important; border: 1px solid var(--sx-glass-border) !important; border-radius: 24px !important; -webkit-backdrop-filter: blur(14px) saturate(160%) !important; backdrop-filter: blur(14px) saturate(160%) !important; box-shadow: inset 0 1px 0 var(--sx-glass-hi), 0 6px 18px var(--sx-glass-shadow) !important;"),
    // 原生把整个表单相对定位上移 5px，抵消掉才能让胶囊在玻璃条里上下等距
    px(T, ["#ai-textarea-form.s_form"],
      "position: static !important; top: 0 !important;"),
    // 原生给输入区写死了 747px 内联宽度，撑满胶囊才能跟着加宽
    px(T, ["#ai-input-main"],
      "width: 100% !important; min-width: 0 !important; flex: 1 1 auto !important;"),
    px(T, ["#ai-textarea-form #ai-input-main", "#ai-textarea-form [class*='ai-input-wrapper']", "#ai-textarea-form .ai-input-box-shadow", "#ai-textarea-form .ai-input-container"],
      "background: transparent !important; background-image: none !important; border: none !important; box-shadow: none !important;"),
    px(T, ["#ai-textarea"],
      "background: transparent !important; border: none !important; color: var(--sx-text) !important;"),
    px(T, [".right-search-button"],
      "border-radius: 999px !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important;"),

    // 搜索建议弹层（输入框下拉）跟随主题：底色、圆角、投影、条目文字与悬停
    px(T, [".ai-input-panel .ai-suggest-layout", ".ai-suggest-list"],
      "background: color-mix(in srgb, var(--sx-card) 94%, transparent) !important; border: 1px solid var(--sx-border) !important; border-radius: 18px !important; box-shadow: 0 12px 32px var(--sx-glass-shadow) !important; font-family: var(--sx-font) !important; color: var(--sx-text) !important;"),
    px(T, [".ai-suggest-item", ".ai-suggest-item-content", ".ai-suggest-item span"],
      "color: var(--sx-text) !important; font-family: var(--sx-font) !important;"),
    px(T, [".ai-suggest-item:hover", ".ai-suggest-item.is-active", ".ai-suggest-item.selected"],
      "background: color-mix(in srgb, var(--sx-accent) 12%, transparent) !important;"),
    px(T, [".ai-suggest-item-content em", ".ai-suggest-item-content b"],
      "color: var(--sx-accent) !important; font-weight: 600 !important; font-style: normal !important;"),

    // 弹层底部：原生在历史模式给一枚「清空历史」、联想模式给「反馈」，两者都浮在
    // 卡片圆角之外，也不吃主题；整块收掉，由脚本在列表底部贴「清理历史」
    px(T, [".ai-suggest-footer", ".ai-panel-divider"],
      "display: none !important;"),
    px(T, [".ai-suggest-list .sx-clear-his", ".ai-suggest-layout .sx-clear-his"],
      "display: block !important; text-align: right !important; padding: 0 14px 10px !important; color: var(--sx-meta) !important; font-size: 12px !important; line-height: 18px !important; cursor: pointer !important;"),
    px(T, [".ai-suggest-list .sx-clear-his:hover"],
      "color: var(--sx-accent) !important;"),
    // 清理后先收起面板；下次点输入框由脚本摘掉标记，交还站点自己的开合逻辑
    "html[data-sx-theme][data-sx-his-cleared] .ai-input-panel { display: none !important; }",
    // 输入框没字时不展示联想推荐：有历史就只留历史条目，连历史都没有就把弹层整块收掉
    "html[data-sx-theme][data-sx-sug-empty] .ai-suggest-layout .ai-suggest-item:not(.history-suggest) { display: none !important; }",
    "html[data-sx-theme][data-sx-sug-empty] .ai-input-panel:not(:has(.ai-suggest-item.history-suggest)) { display: none !important; }",
    // 输入框里那层轮播推荐词（.ai-placeholder）空态一并收掉，别在结果页继续冒热词
    "html[data-sx-theme][data-sx-sug-empty] .ai-placeholder { display: none !important; }",

    // 页脚分页：原生给 #footer 铺了一层灰底，和主题底色有色差；改成透明并与内容列同宽
    px(T, ["#footer", "#footer.new-footer"],
      "background: transparent !important; background-image: none !important; box-shadow: none !important; padding: 20px 0 !important;"),
    px(T, ["#footer #page"],
      "max-width: 1080px !important; margin: 0 auto !important; padding: 0 !important; text-align: center !important;"),
    px(T, ["#footer #page a", "#footer #page strong", "#footer #page #snext"],
      "background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 8px !important; color: var(--sx-text) !important; box-shadow: var(--sx-shadow) !important;"),
    px(T, ["#footer #page a:hover", "#footer #page #snext:hover"],
      "border-color: var(--sx-accent) !important; color: var(--sx-accent) !important;"),
    px(T, ["#footer #page strong"],
      "background: var(--sx-accent) !important; border-color: var(--sx-accent) !important; color: #ffffff !important;"),

    // 结果列表：卡片化 + 宽松排版
    px(T, ["ul.result"],
      "font-family: var(--sx-font) !important; font-size: 15px !important; line-height: 1.9 !important; color: var(--sx-text) !important;"),
    px(T, ["ul.result > li.res-list"],
      `background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: var(--sx-radius) !important;
  /* 兜底：原生懒加载可能给结果卡设 visibility:hidden，强制可见避免整列空白 */
  visibility: visible !important; box-shadow: var(--sx-shadow) !important;
  -webkit-backdrop-filter: blur(12px) !important; backdrop-filter: blur(12px) !important;
  padding: 20px 22px !important; margin-bottom: var(--sx-gap) !important; width: 100% !important; max-width: 100% !important;
  box-sizing: border-box !important; overflow: hidden !important; transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease !important;`),
    px(T, ["ul.result > li.res-list:hover"],
      "transform: translateY(-2px) !important; box-shadow: var(--sx-shadow-hover) !important; border-color: var(--sx-accent) !important;"),
    // AI 概览卡：强调色浅底 + 左侧强调条，与普通结果卡拉开明显色阶
    px(T, [AI_CARD],
      "background: color-mix(in srgb, var(--sx-accent) 14%, var(--sx-card)) !important; border: 1px solid color-mix(in srgb, var(--sx-accent) 30%, var(--sx-border)) !important; border-left: 3px solid var(--sx-accent) !important;"),
    // 卡内原生会再套一层白底小卡（.g-card-layout 定宽 + 描边 + 投影），只占左侧一半；统一去框铺满
    px(T, [ai(".g-card-layout")],
      "width: 100% !important; max-width: 100% !important; min-width: 0 !important; margin: 0 !important; padding: 0 !important; background: transparent !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; box-sizing: border-box !important;"),
    px(T, [ai('[class*="mhMain"]')], "margin-right: 0 !important; padding-right: 0 !important;"),
    px(T, [ai(".aibox-markdown")], "color: var(--sx-text) !important;"),
    px(T, [ai(".aibox-markdown hr")],
      "border: 0 !important; border-top: 1px solid var(--sx-border) !important; margin: 14px 0 !important;"),
    // 卡内小块（参考链接卡 / 软文卡 / 视频卡 / 小标题）去掉写死的白底与浅灰底
    px(T, [ai('[class*="linkCard"]')],
      "background: color-mix(in srgb, var(--sx-card) 88%, var(--sx-border)) !important;"),
    px(T, [ai('[class*="linkTitle"]')], "color: var(--sx-text) !important;"),
    px(T, [ai('a[data-md*="video_item"] > div')],
      "border: 1px solid var(--sx-border) !important; background: var(--sx-card) !important;"),
    px(T, [ai('a[data-md*="video_item"] > div > div:last-child')],
      "background: transparent !important; color: var(--sx-text) !important;"),
    px(T, [ai('[class*="softboxCard"]')],
      "background: color-mix(in srgb, var(--sx-accent) 10%, var(--sx-card)) !important; width: 100% !important; max-width: 100% !important; box-sizing: border-box !important;"),
    px(T, [ai('[class*="titleText"]')],
      "color: var(--sx-meta) !important; font-family: var(--sx-font) !important;"),
    // 折叠遮罩与底部按钮条原生是纯白，铺在主题卡上会留白雾 / 白带
    px(T, [ai('[class*="mhScrollMask"]'), ai('[class*="mhGradient"]')],
      "background: linear-gradient(180deg, rgba(0, 0, 0, 0), color-mix(in srgb, var(--sx-accent) 14%, var(--sx-card))) !important;"),
    px(T, [ai('[class*="mhOperate"]')], "background: transparent !important;"),
    // 「向AI提问」按钮：原生白底 + 蓝紫渐变，换成主题强调色浅底
    px(T, [ai('a[class*="searchBtn"]')],
      "background: color-mix(in srgb, var(--sx-accent) 10%, var(--sx-card)) !important;"),
    px(T, [ai('a[class*="searchBtn"]:after')],
      "background-color: var(--sx-card) !important; background-image: linear-gradient(270deg, color-mix(in srgb, var(--sx-accent) 10%, transparent), color-mix(in srgb, var(--sx-accent) 6%, transparent)) !important;"),
    px(T, [ai('[class*="searchBtnText"]'), ai('[class*="searchBtnQuery"]')],
      "color: var(--sx-accent) !important;"),
    px(T, [ai('[class*="followUpHeadText"]')], "color: var(--sx-text) !important;"),
    px(T, ["ul.result h3.res-title", "ul.result h3.res-title a"],
      "font-family: var(--sx-font-display) !important; font-size: 19px !important; line-height: 1.55 !important; font-weight: 700 !important; letter-spacing: 0.01em !important; margin-bottom: 10px !important; color: var(--sx-title) !important; text-decoration: none !important;"),
    px(T, ["ul.result h3.res-title a:hover"], "color: var(--sx-accent) !important;"),
    // 摘要：正文色、宽松行高，与标题拉开层级
    px(T, [".res-list-summary", ".res-comm-con"],
      "color: var(--sx-text) !important; font-size: 14.5px !important; line-height: 1.85 !important; margin-top: 6px !important;"),
    // 来源 / 域名 / 时间：弱化小字
    px(T, [".g-linkinfo", ".g-linkinfo cite"],
      "color: var(--sx-meta) !important; font-size: 12.5px !important;"),
    px(T, ["ul.result em"], "color: var(--sx-accent) !important; font-style: normal !important; font-weight: 600 !important;"),
    px(T, ["ul.result li.res-list a", "ul.result li.res-list a:visited"], "color: var(--sx-accent) !important;"),
    px(T, ["ul.result li.res-list a:hover"],
      "text-decoration: underline !important; text-underline-offset: 3px !important;"),
    // 卡片内图片统一圆角，避免直角贴图突兀
    px(T, [".g-img-wrap img"], "border-radius: 10px !important;"),
    // 聚合卡兜底限宽，避免内部写死宽度撑出主列
    px(T, [".g-mohe", ".cont"], "width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    // 热搜大图卡 + AI 日报列表卡：由左右双栏改为单列上下堆叠，去除写死宽度与绝对定位
    px(T, ["#mohe-news_ainews"],
      "width: 100% !important; min-width: 0 !important; max-width: 100% !important; box-sizing: border-box !important;"),
    px(T, ["#mohe-news_ainews .mh-container", "#mohe-news_ainews .mh-container-inner"],
      "width: 100% !important; min-width: 0 !important; margin-left: 0 !important; box-sizing: border-box !important;"),
    px(T, ["#mohe-news_ainews .mh-left-card", "#mohe-news_ainews .mh-right-card"],
      "width: 100% !important; min-width: 0 !important; position: static !important; left: auto !important; right: auto !important; box-sizing: border-box !important;"),
    px(T, ["#mohe-news_ainews .mh-right-card"], "margin-top: 16px !important;"),
    px(T, ["#mohe-news_ainews .mh-news-image-link", "#mohe-news_ainews .mh-news-image", "#mohe-news_ainews .mh-news-list",
      "#mohe-news_ainews .mh-recom-cont", "#mohe-news_ainews .g-slider", "#mohe-news_ainews .mh-right-card-inner"],
      "width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    px(T, ["#mohe-news_ainews .mh-news-image"], "height: auto !important;")
  ].join("\n");

  const C_MOBILE = [
    // 头部 logo 与右上菜单隐藏，表单贴边胶囊
    px(MB, [".g-hd-logo", "#hd-rtools", ".g-header-logo", ".rec-list"], "display: none !important;"),
    px(MB, ["#g-hd-nav", "#head"], "width: 100% !important;"),
    px(MB, ["#ai-textarea-form.s_form"],
      "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 0 12px !important; background: var(--sx-glass-pill) !important; border: 1px solid var(--sx-glass-border) !important; border-radius: 24px !important; -webkit-backdrop-filter: blur(14px) saturate(160%) !important; backdrop-filter: blur(14px) saturate(160%) !important; box-shadow: inset 0 1px 0 var(--sx-glass-hi), 0 6px 18px var(--sx-glass-shadow) !important; box-sizing: border-box !important;"),
    px(MB, ["#ai-textarea-form #ai-input-main", "#ai-textarea-form [class*='ai-input-wrapper']", "#ai-textarea-form .ai-input-box-shadow"],
      "background: transparent !important; background-image: none !important; border: none !important; box-shadow: none !important;"),
    px(MB, ["#ai-textarea"], "background: transparent !important; border: none !important; color: var(--sx-text) !important;"),
    px(MB, [".right-search-button"], "border-radius: 999px !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important;"),
    px(MB, [".g-header-nav-wrap"], "display: none !important;"),
    px(MB, [".g-header-search-wrap", "#search-box", ".g-header-search-form-container"], "width: 100% !important; box-sizing: border-box !important;"),
    px(MB, ["form.g-header-search-form"],
      "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; max-width: 100% !important; height: 46px !important; padding: 0 12px !important; background: var(--sx-glass-pill) !important; border: 1px solid var(--sx-glass-border) !important; border-radius: 24px !important; box-shadow: inset 0 1px 0 var(--sx-glass-hi), 0 6px 18px var(--sx-glass-shadow) !important; box-sizing: border-box !important;"),
    px(MB, ["#q.g-header-q"], "flex: 1 1 auto !important; min-width: 0 !important; background: transparent !important; border: none !important; height: 34px !important; color: var(--sx-text) !important;"),
    px(MB, [".g-header-search-button"], "flex: 0 0 auto !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important; border-radius: 999px !important; height: 34px !important; padding: 0 14px !important;"),

    // 单列贴边，结果卡收敛
    px(MB, ["#container", "#main", "ul.result", ".r-results", ".page-content"],
      "width: auto !important; max-width: 100% !important; margin: 0 !important; padding: 10px 12px 20px !important; box-sizing: border-box !important;"),
    px(MB, ["#page, #page_wrapper"],
      "display: block !important; visibility: visible !important; margin: 0 auto !important; padding: 0 !important; text-align: center !important;"),
    px(MB, ["ul.result > li.res-list.referer-news-flow:not(:has([id^=\"mohe-biu\"]))"],
      "display: list-item !important;"),
    px(MB, ["ul.result > li.res-list", ".r-results > .res-list", ".g-card.res-list"],
      "background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 12px !important; box-shadow: var(--sx-shadow) !important; padding: 13px 14px !important; margin: 0 0 10px !important; width: 100% !important; max-width: 100% !important; box-sizing: border-box !important;"),
    px(MB, ["ul.result h3.res-title", "ul.result h3.res-title a", ".res-title", ".res-title a"],
      "font-family: var(--sx-font-display) !important; font-size: 16.5px !important; line-height: 1.5 !important; font-weight: 600 !important; color: var(--sx-title) !important; text-decoration: none !important; margin-bottom: 8px !important;"),
    px(MB, [".res-list-summary", ".summary", ".res-con", ".con"], "font-size: 14px !important; line-height: 1.8 !important; color: var(--sx-text) !important;"),
    px(MB, ["ul.result li.res-list a", ".alink", ".res-site-url"], "color: var(--sx-accent) !important;"),
    px(MB, ["ul.result em", ".g-card.res-list em", ".res-list em"], "color: var(--sx-accent) !important; font-style: normal !important; font-weight: 600 !important;")
  ].join("\n");

  const C_RESPONSIVE = [
    "@media (max-width: 1100px) {",
    `  ${DM}, ${DM} body { overflow-x: hidden !important; }`,
    px(DM, ["#main", "ul.result"],
      "width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    px(DM, ["ul.result > li.res-list"],
      "width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    "}",
    "@media (max-width: 640px) {",
    px(DM, ["ul.result > li.res-list"], "padding: 15px 16px !important; margin-bottom: 12px !important;"),
    "}"
  ].join("\n");

  const CSS_C = [C_HIDE, C_CENTER, C_THEME, C_MOBILE, C_RESPONSIVE].join("\n");

  // 只组装当前站点那一块：三站规则同时注入会互相污染（同名容器、通用卡片样式）
  const CSS_TEXT = [THEME_VARS, BASE_CSS, ENGINE === "A" ? CSS_A : ENGINE === "B" ? CSS_B : CSS_C].join("\n");

  // 优先用 constructable stylesheet：它挂在 document 上，页面重建 DOM 也清不掉。
  // 只注入一次——重复注入会让同一套 CSS 叠好几份。
  let stylesInjected = false;
  function applyStyles() {
    if (stylesInjected) return;
    stylesInjected = true;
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
        applyTheme(true);
      });
      button.addEventListener("mouseenter", function () { button.style.transform = "translateY(-2px)"; });
      button.addEventListener("mouseleave", function () { button.style.transform = ""; });
      document.documentElement.appendChild(button);
    }
    button.textContent = THEME_LABELS[theme];
    button.title = "当前主题：" + THEME_LABELS[theme] + "，点击切换";
  }

  // persist 只在用户手动切换时传 true，首屏应用默认主题不必写一次存储
  function applyTheme(persist) {
    document.documentElement.setAttribute("data-sx-theme", theme);
    if (persist) saveTheme(theme);
    renderSwitcher();
  }

  // ─────────────────────────────────────────────────────────────────────
  // 轻提示：清理历史后面板收起了，得给个反馈，否则看不出发生了什么
  // ─────────────────────────────────────────────────────────────────────
  function showToast(text) {
    if (!document.body) return;
    let tip = document.getElementById("sx-toast");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "sx-toast";
      tip.style.cssText = "position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:2147483647;padding:8px 18px;border-radius:999px;background:rgba(0,0,0,0.78);color:#fff;font-size:13px;line-height:1.4;pointer-events:none;opacity:0;transition:opacity 0.18s ease;";
      document.body.appendChild(tip);
    }
    tip.textContent = text;
    tip.style.opacity = "1";
    clearTimeout(tip.sxTimer);
    tip.sxTimer = setTimeout(function () { tip.style.opacity = "0"; }, 1400);
  }

  // ─────────────────────────────────────────────────────────────────────
  // 通用：按文本判定隐藏相关榜单 / 视频聚合 / 商品聚合卡（与结果卡同 class）
  // ─────────────────────────────────────────────────────────────────────
  const BOARD_TITLE_RE = /(大家还在搜|相关搜索|相关推荐|热搜榜|排行榜|热门搜索|你觉得满意吗|满意度)/;
  const VIDEO_AGG_RE = /(视频大全|视频合集|高清在线观看)/;
  const GOODS_CARD_RE = /(全网热卖|商品大全|京东自营|天猫旗舰|淘宝精选|百亿补贴|爱采购|批发厂家|价格仅作参考|商家官网为准)/;

  // 各站点结果容器选择器，以及本站专属的视频 / 商品卡识别链接
  const RESULT_ROOTS = {
    A: { root: "#content_left > div, #results > div", video: 'a[href*="pd=video"], a[href*="vsearch"][href*="video"]', goods: 'a[href*="goods_tab"], [class*="price-symbol_"]' },
    B: { root: "#b_results > li, #b_results > div", video: "", goods: "" },
    C: { root: "ul.result > li.res-list", video: "", goods: '[id*="mohe-soft"], [id*="softbox"]' }
  };

  function hideRelatedBoards() {
    if (!document.body) return;
    const conf = RESULT_ROOTS[ENGINE];
    if (!conf || !conf.root) return;
    const cards = document.querySelectorAll(conf.root);
    for (const card of cards) {
      if (card.id === "page" || card.classList.contains("b_pag") || card.querySelector("#page, .b_pag")) continue;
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

  // 页码「上一页 / 下一页」换成尖括号（站点 C 的页码由主题规则重绘，不改文案）
  const PAGER_MAP = [{ test: "上一页", symbol: "<" }, { test: "下一页", symbol: ">" }];
  const PAGER_ROOTS = IS_MOBILE ? "" : ENGINE === "A" ? "#page, #page_wrapper" : ENGINE === "B" ? ".b_pag" : "";

  function restylePager() {
    if (!PAGER_ROOTS) return;
    for (const root of document.querySelectorAll(PAGER_ROOTS)) {
      // 站点 B 的上下页：原生内层包裹默认隐藏，直接在锚点上写入符号并去除中文提示
      const next = root.querySelector(".sb_pagN");
      if (next) { next.textContent = ">"; next.removeAttribute("title"); next.setAttribute("aria-label", ">"); }
      const prev = root.querySelector(".sb_pagP");
      if (prev) { prev.textContent = "<"; prev.removeAttribute("title"); prev.setAttribute("aria-label", "<"); }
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

  // ─────────────────────────────────────────────────────────────────────
  // 站点 A 专属：空结果壳清理、手机端裁剪、结果页下拉里的「清理历史」
  // ─────────────────────────────────────────────────────────────────────

  // A 偶尔会留一个空的结果壳（外层只有一段空白），卡片化之后就成了页面上一个
  // 空白圆角框；这里给空壳打标记，由隐藏清单收掉
  const EMPTY_CARD_ATTR = "data-sx-empty";
  function pruneEmptyCards() {
    if (!document.body) return;
    const cards = document.body.querySelectorAll(".result-molecule, .c-container");
    for (const card of cards) {
      if (card.id === "pagination" || card.querySelector("#page")) continue;
      const hasText = !!(card.innerText || "").replace(/\s+/g, "");
      const hasMedia = !!card.querySelector("img, video, canvas, svg, iframe");
      if (hasText || hasMedia) card.removeAttribute(EMPTY_CARD_ATTR);
      else card.setAttribute(EMPTY_CARD_ATTR, "1");
    }
  }

  // A 手机端：收掉结果列表以外的顶栏、搜索框、头像与悬浮横条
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

  // 结果页下拉（.ai-bdsug）没有自带的历史入口，脚本自己贴一个：
  // 只在历史模式（.ci-sug-his，即下拉里列的是历史记录）才贴，联想建议态不贴
  const A_HIS_SELF = ".sx-clear-his";
  const A_HIS_TEXT = "清理历史";
  const A_HIS_CLEARED_ATTR = "data-sx-his-cleared";
  const A_HIS_EMPTY_ATTR = "data-sx-his-empty";
  const A_HIS_STORAGE_RE = /^BDSUGSTORED/i;

  // 历史被清空后，这块面板的壳还在，会留一条空白窄条；
  // 给「历史模式但没有记录」的面板打标记，由 CSS 整块收掉
  function markEmptyHistoryPanels() {
    Array.prototype.forEach.call(document.querySelectorAll(".ci-normal-sug-panel"), function (panel) {
      const isHistory = panel.classList.contains("ci-sug-his");
      if (isHistory && !panel.querySelector("li")) panel.setAttribute(A_HIS_EMPTY_ATTR, "1");
      else panel.removeAttribute(A_HIS_EMPTY_ATTR);
    });
  }

  function mountResultsHistoryEntry() {
    markEmptyHistoryPanels();
    const panel = document.querySelector(".ci-normal-sug-panel.ci-sug-his .ai-bdsug");
    if (!panel || !panel.querySelector("li")) {
      // 不是历史模式就把之前贴的摘掉，别让它跟着联想建议一起露出
      Array.prototype.forEach.call(document.querySelectorAll(A_HIS_SELF), function (node) {
        if (!node.closest(".ai-bdsug") || !node.closest(".ci-sug-his")) node.remove();
      });
      return;
    }
    if (panel.querySelector(A_HIS_SELF)) return;
    const link = document.createElement("span");
    link.className = A_HIS_SELF.slice(1);
    link.textContent = A_HIS_TEXT;
    link.setAttribute("title", "清理搜索历史");
    panel.appendChild(link);
  }

  // 清空搜索历史：删掉 BDSUGSTORED，挂上收起下拉的标记，再给一次轻提示
  function clearHistoryA() {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && A_HIS_STORAGE_RE.test(key)) keys.push(key);
      }
      keys.forEach(function (key) { localStorage.removeItem(key); });
    } catch (e) {
      // 存储不可用时忽略，至少把下拉收起
    }
    // 站点的下拉面板是复用节点、不重建的：仅清存储，下次点开仍是那批旧 <li>，
    // 看起来就像「点了没反应」。这里把历史列表里的节点连同脚本入口一起摘掉
    Array.prototype.forEach.call(document.querySelectorAll(".ci-normal-sug-panel.ci-sug-his .ai-bdsug"), function (list) {
      Array.prototype.forEach.call(list.querySelectorAll("li, " + A_HIS_SELF), function (node) {
        node.remove();
      });
    });
    const box = document.querySelector("#chat-textarea, #kw, textarea.ci-textarea");
    if (box) box.blur();
    document.documentElement.setAttribute(A_HIS_CLEARED_ATTR, "1");
    showToast("已清理搜索历史");
  }

  // 再次点搜索框 / 输入时摘掉标记，把下拉交还给站点自己的开合逻辑
  function releaseHistoryPanelA(e) {
    const target = e.target;
    if (!target || typeof target.closest !== "function") return;
    if (target.closest("#chat-textarea, #kw, textarea.ci-textarea")) {
      document.documentElement.removeAttribute(A_HIS_CLEARED_ATTR);
    }
  }

  // 抢在站点自身的面板逻辑之前接管点击（捕获阶段 + 阻断冒泡）
  function bindHistoryEntryA() {
    if (document.documentElement.getAttribute("data-sx-his-bind") === "1") return;
    document.documentElement.setAttribute("data-sx-his-bind", "1");
    document.addEventListener("click", function (e) {
      const node = e.target instanceof Element ? e.target.closest(A_HIS_SELF) : null;
      if (!node) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      e.stopPropagation();
      clearHistoryA();
    }, true);
    ["mousedown", "focusin", "input", "keydown"].forEach(function (type) {
      document.addEventListener(type, releaseHistoryPanelA, true);
    });
  }

  // ─────────────────────────────────────────────────────────────────────
  // 站点 B 专属：顶栏磨砂玻璃、版本切换块归位、建议面板开合与跳转、
  // 建议面板里的「清理历史」（仅历史真会显示时才挂）
  // ─────────────────────────────────────────────────────────────────────
  const B_HIS_TEXT = "清理历史";
  const B_HIS_CLEARED_ATTR = "data-sx-his-cleared";
  const B_HIS_KEY_RE = /^bing/i;
  // 空态判定时跳过的块：热点榜、历史、相关搜索、实体卡，都不算「有建议」
  const B_PANEL_SKIP_IDS = ["sa_pn_block", "sa_hs_block", "sa_sse_block", "rich_card", "sa_ease"];

  // 结果页顶栏的磨砂玻璃层：只在桌面结果页插入，移动端不垫
  function ensureGlassBar() {
    if (IS_MOBILE || !document.body) return;
    if (document.getElementById("sx-glassbar")) return;
    const bar = document.createElement("div");
    bar.id = "sx-glassbar";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
  }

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
    // 记录本次按下是否落在搜索表单（含建议面板）内：面板内点击会先让输入框
    // 失焦，此时不能收起面板，否则原生点击的跳转流程会被打断
    let downInside = false;
    // 捕获阶段最先记录落点，避免原生在 mousedown 内同步失焦时判定滞后
    document.addEventListener("mousedown", function (e) {
      downInside = !!(e.target.closest && e.target.closest("#sb_form"));
      if (downInside) return;
      const q = document.querySelector("#sb_form_q");
      if (q) q.blur();
      hideSuggestPanel();
    }, true);
    document.addEventListener("blur", function (e) {
      if (downInside) return;
      if (e.target && e.target.id === "sb_form_q") hideSuggestPanel();
    }, true);
    document.addEventListener("focusin", function (e) {
      if (e.target && e.target.id === "sb_form_q") {
        downInside = false;
        const sw = document.querySelector("#sw_as");
        if (sw) sw.style.display = "";
      }
    }, true);
  }

  function bindSuggestNavigate() {
    if (document.documentElement.dataset.sxNav === "1") return;
    document.documentElement.dataset.sxNav = "1";
    // 委托挂在文档层捕获阶段，避免面板节点被原生重建后内部委托丢失
    document.addEventListener("click", function (e) {
      const item = e.target.closest(".sa_sg, .sa_sgr, [role='option']");
      if (!item) return;
      if (e.target.closest(".sa_rm_icon_btn, .sa_rm")) return;
      const url = item.getAttribute("url");
      if (url) {
        e.preventDefault();
        location.href = url;
      }
    }, true);
  }

  // 只有「历史条目真的会显示在用户眼前」时才挂「清理历史」：
  // 结果页把 #sa_hs_block 整块藏了，用户看不到任何历史，这时再挂个清理入口，
  // 点了也只是清一遍看不见的东西，纯属多余。判据取当前这一刻的可见性 + 条目数。
  function hasVisibleHistory() {
    const hs = document.querySelector("#sa_hs_block");
    if (!hs) return false;
    const cs = getComputedStyle(hs);
    if (cs.display === "none" || cs.visibility === "hidden" || hs.getClientRects().length === 0) return false;
    const q = document.querySelector("#sb_form_q");
    const cur = ((q && q.value) || "").trim();
    let n = 0;
    hs.querySelectorAll("li").forEach(function (li) {
      const t = (li.textContent || "").trim();
      if (t && t !== cur) n++;
    });
    return n > 0;
  }

  function syncClearHistory() {
    const box = document.querySelector("#sw_as .sa_as");
    if (!box) return;
    const foot = box.querySelector(".sx-sug-foot");
    if (!hasVisibleHistory()) {
      if (foot) foot.remove();
      return;
    }
    if (foot) return;
    const wrap = document.createElement("div");
    wrap.className = "sx-sug-foot";
    const btn = document.createElement("span");
    btn.className = "sx-clear-his";
    btn.textContent = B_HIS_TEXT;
    btn.setAttribute("role", "button");
    btn.setAttribute("title", "清理搜索历史");
    wrap.appendChild(btn);
    box.appendChild(wrap);
  }

  function clearHistoryB() {
    try {
      for (const store of [window.localStorage, window.sessionStorage]) {
        const keys = [];
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i);
          if (k && B_HIS_KEY_RE.test(k)) keys.push(k);
        }
        for (const k of keys) store.removeItem(k);
      }
    } catch (e) {
      // 存储不可用时忽略，至少把下拉收起
    }
    const q = document.querySelector("#sb_form_q");
    if (q) q.blur();
    // 清完就把入口一起收掉，等页面重新给出可见历史再出现
    const foot = document.querySelector("#sw_as .sa_as .sx-sug-foot");
    if (foot) foot.remove();
    // 只借 CSS 收起下拉，不动原生元素的 inline 样式，免得它自己的开合状态对不上
    document.documentElement.setAttribute(B_HIS_CLEARED_ATTR, "1");
    showToast("已清理搜索历史");
  }

  function releaseClearedB(e) {
    if (e.target && e.target.id === "sb_form_q") document.documentElement.removeAttribute(B_HIS_CLEARED_ATTR);
  }

  function bindClearHistoryB() {
    if (document.documentElement.dataset.sxClear === "1") return;
    document.documentElement.dataset.sxClear = "1";
    // 捕获阶段拦掉，避免原生把这次点击当成建议项处理
    document.addEventListener("click", function (e) {
      const btn = e.target && e.target.closest ? e.target.closest(".sx-clear-his") : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      clearHistoryB();
    }, true);
    document.addEventListener("focusin", releaseClearedB, true);
    document.addEventListener("input", releaseClearedB, true);
  }

  // 建议面板空态：只剩被隐藏的热点 / 历史 / 相关 / 实体块时收起白卡，有真实建议再展开
  function hasRealSuggestions() {
    const ul = document.querySelector("#sa_ul");
    if (!ul) return false;
    for (const row of ul.children) {
      if (B_PANEL_SKIP_IDS.includes(row.id)) continue;
      if ((row.textContent || "").trim() || row.querySelector("li, [role=option]")) return true;
    }
    return false;
  }

  function syncSuggestPanel() {
    const wrap = document.querySelector("#sw_as");
    if (!wrap) return;
    bindSearchInput();
    const has = hasRealSuggestions();
    wrap.classList.toggle("sx-has-sug", has);
    if (!has) return;
    syncClearHistory();
  }

  // 站点 B 会整块换掉下拉（#sw_as / #sa_ul 换新节点），所以不能只挂在某个节点上：
  // 输入框监听按需重绑，节点变化由一个 document 级观察器统一收
  function bindSearchInput() {
    const q = document.querySelector("#sb_form_q");
    if (q && q.getAttribute("data-sx-obs") !== "1") {
      q.setAttribute("data-sx-obs", "1");
      q.addEventListener("input", queuePanelSync);
    }
  }

  let panelSyncQueued = false;

  function queuePanelSync() {
    if (panelSyncQueued) return;
    panelSyncQueued = true;
    requestAnimationFrame(function () {
      panelSyncQueued = false;
      syncSuggestPanel();
    });
  }

  function observeSuggestPanelB() {
    bindSearchInput();
    const root = document.documentElement;
    if (root.getAttribute("data-sx-sug-watch") === "1") {
      syncSuggestPanel();
      return;
    }
    root.setAttribute("data-sx-sug-watch", "1");
    new MutationObserver(queuePanelSync).observe(document.body || root, { childList: true, subtree: true });
    syncSuggestPanel();
  }

  // ─────────────────────────────────────────────────────────────────────
  // 站点 C 专属：结果页搜索历史入口（原生只在历史模式渲染「清空历史」，
  // 这里改成列表内右下角的「清理历史」）；输入框空 / 有字决定弹层展示
  // ─────────────────────────────────────────────────────────────────────
  const C_HIS_DEL_NATIVE = ".ai-suggest-footer .ai-suggest-delete-all";
  const C_HIS_ENTRY_SELF = ".sx-clear-his";
  const C_HIS_TEXT = "清理历史";
  const C_HIS_CLEARED_ATTR = "data-sx-his-cleared";
  const C_SUG_EMPTY_ATTR = "data-sx-sug-empty";
  const C_HISTORY_STORAGE_KEY = "sosug";

  // 输入框空 / 有字的状态挂在 html 上，CSS 据此决定弹层展示哪些条目
  function syncSugState() {
    if (!document.documentElement) return;
    const box = document.getElementById("ai-textarea");
    const isEmpty = !box || box.value.trim() === "";
    if (isEmpty) document.documentElement.setAttribute(C_SUG_EMPTY_ATTR, "1");
    else document.documentElement.removeAttribute(C_SUG_EMPTY_ATTR);
    syncHistoryEntryC(isEmpty);
  }

  // 把入口贴在联想列表底部；只有「输入框为空 + 真有历史条目」时才贴
  function syncHistoryEntryC(isEmpty) {
    if (!document.body) return;
    const own = document.querySelector(C_HIS_ENTRY_SELF);
    const list = document.querySelector(".ai-suggest-list");
    const nativeDel = document.querySelector(C_HIS_DEL_NATIVE);
    const hasHistory = !!(list && list.querySelector(".ai-suggest-item.history-suggest"));
    if (!isEmpty || !list || !nativeDel || !hasHistory) {
      if (own) own.remove();
      return;
    }
    if (own && own.parentElement === list) return;
    if (own) own.remove();
    const link = document.createElement("span");
    link.className = C_HIS_ENTRY_SELF.slice(1);
    link.textContent = C_HIS_TEXT;
    link.setAttribute("title", "清理搜索历史");
    list.appendChild(link);
  }

  // 清空历史：优先借站点的原生入口（它会清存储并刷新列表），成功后收起面板
  function clearHistoryC(e) {
    const link = e.target && e.target.closest && e.target.closest(C_HIS_ENTRY_SELF);
    if (!link) return;
    e.preventDefault();
    e.stopPropagation();
    const nativeDel = document.querySelector(C_HIS_DEL_NATIVE);
    if (nativeDel) nativeDel.click();
    try { localStorage.removeItem(C_HISTORY_STORAGE_KEY); } catch (err) { /* 存储不可用时忽略 */ }
    Array.prototype.forEach.call(document.querySelectorAll(".ai-suggest-item.history-suggest"), function (node) { node.remove(); });
    link.remove();
    const box = document.querySelector("#ai-textarea");
    if (box) box.blur();
    document.documentElement.setAttribute(C_HIS_CLEARED_ATTR, "1");
    showToast("已清理搜索历史");
  }

  // 再次点输入框 / 打字时摘掉收起标记，把弹层交还站点
  function releaseClearedPanelC(e) {
    const target = e.target;
    if (!target || typeof target.closest !== "function") return;
    if (target.closest("#ai-textarea")) document.documentElement.removeAttribute(C_HIS_CLEARED_ATTR);
  }

  function bindSugEventsC() {
    if (document.documentElement.dataset.sxSug === "1") return;
    document.documentElement.dataset.sxSug = "1";
    document.addEventListener("click", clearHistoryC, true);
    document.addEventListener("pointerdown", releaseClearedPanelC, true);
    // 输入框从有字变空（含清空、删字、切换查询）时立刻重算弹层展示
    document.addEventListener("input", syncSugState, true);
    document.addEventListener("focusin", syncSugState, true);
    document.addEventListener("keyup", syncSugState, true);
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
    hideRelatedBoards();
    if (ENGINE === "A") {
      pruneEmptyCards();
      restylePager();
      pruneMobile();
      bindHistoryEntryA();
      mountResultsHistoryEntry();
    } else if (ENGINE === "B") {
      ensureGlassBar();
      restylePager();
      relocateEstSwitch();
      closeSuggestOutside();
      bindSuggestNavigate();
      bindClearHistoryB();
      observeSuggestPanelB();
      hideSuggestPanel();
    } else {
      bindSugEventsC();
      syncSugState();
    }
    watchBody();
    renderSwitcher();
  }

  applyStyles();
  applyTheme(false);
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
