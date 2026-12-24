// ==UserScript==
// @name         百度搜索优化
// @namespace    jason.search.clean
// @version      1.1.12
// @description  百度搜索结果页卡片化限宽重排，清理非自然结果与榜单位，含三套可切换主题与移动端适配；主页搜索历史一键清理；仅在本地记住主题选择，不联网、不收集数据
// @tag          搜索
// @tag          界面美化
// @tag          样式调整
// @tag          主题
// @tag          移动端
// @author       jason
// @license      MIT
// @icon         data:image/png;base64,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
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
  // 百度新首页会在原地变成结果页（AI 搜索直接出结果，URL 还是 /），
  // 所以「当前是不是主页形态」要能切换，不能只看路径
  let homeMode = IS_HOME_PAGE;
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
    "html[data-sx-home] { overflow: hidden !important; }",
    "html[data-sx-home] #chat-input-panel { max-height: 250px !important; overflow-y: auto !important; overflow-x: hidden !important; scrollbar-width: none !important; }",
    "html[data-sx-home] #chat-input-panel::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }"
  ];
  // 一输入字，百度就把首页切成「预检索」态：#head 变 fixed 顶栏、大 logo 换成小图、
  // 页面上飘出一句「请按回车键发起检索」。这组规则只在这个状态生效，把栏位退回文档流、
  // 隐掉提示和重复 logo，让页面仍保持「大 logo + 大搜索框」的居中版式
  const TYPING_ATTR = "data-sx-typing";
  const TYPING_CSS = [
    `html[data-sx-home][${TYPING_ATTR}] #head { position: static !important; background: transparent !important; border-bottom: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }`,
    // 输入态 #head 会被加 transform（哪怕是单位矩阵），那会让里面的 fixed 元素改以它为参照系，
    // 钉住的位置整体偏移，这里把会生成包含块的属性统统清掉
    `html[data-sx-home][${TYPING_ATTR}] #head, html[data-sx-home][${TYPING_ATTR}] body { transform: none !important; filter: none !important; perspective: none !important; will-change: auto !important; contain: none !important; }`,
    `html[data-sx-home][${TYPING_ATTR}] #ent_sug { display: none !important; }`,
    `html[data-sx-home][${TYPING_ATTR}] .index-logo-src, html[data-sx-home][${TYPING_ATTR}] #s_lg_img_aging, html[data-sx-home][${TYPING_ATTR}] #s_lg_img_new { display: none !important; }`,
    `html[data-sx-home][${TYPING_ATTR}] #lg { display: block !important; text-align: center !important; }`,
    // 百度会把大 logo 图从居中（left:50% + 负外边距）改成靠左，这里强制回正
    `html[data-sx-home][${TYPING_ATTR}] #s_lg_img { display: block !important; position: relative !important; left: 50% !important; transform: translateX(-50%) !important; margin-left: 0 !important; margin-right: 0 !important; }`,
    // 窄窗口下百度会在右上角补一排「百度首页 / 设置 / 登录」，主页态是隐藏的，这里同步隐藏
    `html[data-sx-home][${TYPING_ATTR}] #u, html[data-sx-home][${TYPING_ATTR}] .toindex, html[data-sx-home][${TYPING_ATTR}] #s_top_wrap, html[data-sx-home][${TYPING_ATTR}] [class*="s-top-"] { display: none !important; }`,
    // 量到的是外边尺寸，钉住时统一按 border-box 算，避免内边距把盒子撑大
    `html[data-sx-home][${TYPING_ATTR}] .s_form, html[data-sx-home][${TYPING_ATTR}] .s_form_wrapper, html[data-sx-home][${TYPING_ATTR}] .ci-wrapper, html[data-sx-home][${TYPING_ATTR}] .ci-container { box-sizing: border-box !important; }`,
    // 输入态百度把按钮行（.ci-tool）改成绝对定位塞到右侧，卡片输入区就被压成一行高，
    // 这里把它退回文档流，恢复「输入行在上、按钮行在下」的原样
    `html[data-sx-home][${TYPING_ATTR}] .ci-tool { position: relative !important; float: none !important; right: auto !important; top: auto !important; width: auto !important; }`,
    // 输入后百度会多插一个「清空」小圆钮，它挤在按钮行里会把整簇按钮往左推、宽度变大；
    // 这里让它脱离文档流，浮在麦克风左侧留白处，按钮簇尺寸就完全不变了
    `html[data-sx-home][${TYPING_ATTR}] .ci-tool .tools-clear-icon { position: absolute !important; top: 50% !important; right: 76px !important; margin: 0 !important; transform: translateY(-50%) !important; }`,
    // 输入态百度把输入层 #ci-main（.one-line-input）的圆角从 19px 改成 15px，
    // 卡片外圈那道淡蓝描边是按这一层的圆角裁的，于是四个角看着「轻微变形」；
    // 这里把它的圆角钉回卡片本身的 19px，输入前后角度完全一致
    `html[data-sx-home][${TYPING_ATTR}] #ci-main, html[data-sx-home][${TYPING_ATTR}] .one-line-input { border-radius: 19px !important; }`
  ].join("\n");
  // 百度切成预检索态时会同时改好几处盒子尺寸（.s_form 被压成一行高、#lg 高度缩水、
  // 输入框变窄），单靠 CSS 猜不准，这里在还没输入前量一次主页的真实几何，输入时按原值钉住。
  // 注意：卡片（.ci-wrapper）只钉宽度，高度留给联想列表自然撑开，纵向位置靠固定坐标钉住
  const PIN_SEL = {
    ".s_form": ["width"],
    "#lg": ["height"],
    ".s_form_wrapper": ["width"],
    ".ci-wrapper": ["width"],
    // 输入态输入区会被压成一行高（按钮行被绝对定位），这里把输入区的高度和内边距钉回原样
    ".ci-container": ["width", "height"],
    ".ci-tool": ["margin"],
    ".right-tools-wrapper": ["height"],
    // 输入态「百度一下」按钮会被压小（内边距、高度都变），按输入前的尺寸钉回去
    ".ci-submit-text": ["width", "height"],
    '[class*="chat-input-next-wrapper"]': ["margin"]
  };
  let homeMetrics = null;
  const HOME_CSS = [
    "html[data-sx-home], html[data-sx-home] body { background: #ffffff !important; background-image: none !important; }",
    HOME_HIDE.map((s) => `html[data-sx-home] ${s} { display: none !important; }`).join("\n"),
    HOME_LAYOUT.join("\n"),
    TYPING_CSS,
    // 主页历史下拉里的「清理历史」入口（原生已不带，由脚本贴上）
    "html[data-sx-home] .ci-normal-sug-panel .sx-clear-his { display: block !important; text-align: right; padding: 4px 12px 8px; color: #9195a3; font-size: 12px; line-height: 18px; cursor: pointer; }",
    "html[data-sx-home] .ci-normal-sug-panel .sx-clear-his:hover { color: #315efb; }",
    // 清理历史后先收起联想下拉；点搜索框或输入时由脚本摘掉标记，恢复原生开合
    "html[data-sx-home][data-sx-his-cleared] #ci-panel, html[data-sx-home][data-sx-his-cleared] .ci-panel-bottom, html[data-sx-home][data-sx-his-cleared] .ci-normal-sug-wrapper { display: none !important; }"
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

  // 结果页搜索结果下拉：去掉原生「反馈」入口，给脚本注入的「清理历史」让位；
  // 清理后再靠 html 上的一次性标记收起下拉，下次点搜索框由脚本摘掉标记交还百度
  const SUG_CSS = [
    ".ai-bdsug-feedback-wrap { display: none !important; }",
    ".ai-bdsug .sx-clear-his { display: block !important; text-align: right; padding: 3px 12px 7px; color: #9195a3; font-size: 12px; line-height: 18px; cursor: pointer; }",
    ".ai-bdsug .sx-clear-his:hover { color: #315efb; }",
    "html[data-sx-his-cleared] .ai-bdsug { display: none !important; }",
    "html[data-sx-his-cleared] #chat-input-panel { display: none !important; }"
  ].join("\n");

  // 结果页整套规则单独抽出来：主页原地变成结果页（AI 搜索在 / 上直接出结果）时要补注入
  const RESULTS_CSS = [HIDE_CSS, CENTER_CSS, THEME_CSS, MOBILE_CSS, RESPONSIVE_CSS, SUG_CSS].join("\n");
  // 主页只注入精简规则，结果页整套布局 / 主题 / 移动端规则不套用到主页原生结构
  const CSS_TEXT = IS_HOME_PAGE ? HOME_CSS : [RESULTS_CSS, HOME_CSS].join("\n");

  // 优先用 constructable stylesheet：它挂在 document 上，页面重建 DOM 也清不掉
  function applyStyles(css) {
    const text = css || CSS_TEXT;
    if (document.adoptedStyleSheets) {
      try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(text);
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
        return;
      } catch (e) {
        // 不支持时退回到 style 标签
      }
    }
    const style = document.createElement("style");
    style.textContent = text;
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
    if (homeMode) return;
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
    if (!homeMode) return;
    const inputs = document.querySelectorAll("#chat-textarea, #kw, #ai-textarea, textarea.ci-textarea");
    inputs.forEach((el) => {
      if (el.getAttribute("placeholder")) el.setAttribute("placeholder", "");
    });
  }

  // ─────────────────────────────────────────────────────────────────────
  // 主页搜索历史：原生「关闭历史」点开的是设置面板（还要再去点一次「不显示」），
  // 改成「清理历史」，点击后直接清空历史并收起下拉，不弹设置面板
  // 未登录时百度把搜索历史存在 localStorage 的 BDSUGSTORED 里（含 q / p / t 等字段）
  // ─────────────────────────────────────────────────────────────────────
  const HISTORY_ENTRY_SEL = ".setup_storeSug";
  // 结果页下拉（.ai-bdsug）没有自带的历史入口，脚本自己贴一个，复用同一套清理逻辑
  const HISTORY_ENTRY_SELF_SEL = ".sx-clear-his";
  const HISTORY_ENTRY_ALL_SEL = HISTORY_ENTRY_SEL + ", " + HISTORY_ENTRY_SELF_SEL;
  const HISTORY_TEXT_NEW = "清理历史";
  const HISTORY_STORAGE_RE = /^BDSUGSTORED/i;
  // 清理后挂在 html 上的标记：只借 CSS 收起下拉，不碰元素 inline 样式，
  // 免得百度自己的开合状态和 DOM 对不上；下次点搜索框 / 输入时摘掉
  const HISTORY_CLEARED_ATTR = "data-sx-his-cleared";

  // 把入口文案换成「清理历史」；面板是点开搜索框后动态渲染的，所以随 DOM 变化反复校正
  function renameHistoryEntry() {
    if (!homeMode) return;
    const entries = document.querySelectorAll(HISTORY_ENTRY_SEL);
    for (const el of entries) {
      if (el.textContent.trim() !== HISTORY_TEXT_NEW) el.textContent = HISTORY_TEXT_NEW;
      el.setAttribute("title", "清理搜索历史");
    }
  }

  // 结果页：往原生下拉里贴一个「清理历史」，接替原来「反馈」的位置（右下角）
  // 注意挂在下拉根节点上而不是 feedback-wrap 里：那个 wrap 百度会随时增删
  function mountResultsHistoryEntry() {
    if (homeMode || !document.querySelector) return;
    const panel = document.querySelector(".ai-bdsug");
    if (!panel || panel.querySelector(HISTORY_ENTRY_SELF_SEL)) return;
    const link = document.createElement("span");
    link.className = HISTORY_ENTRY_SELF_SEL.slice(1);
    link.textContent = HISTORY_TEXT_NEW;
    link.setAttribute("title", "清理搜索历史");
    panel.appendChild(link);
  }

  // 主页历史下拉：百度新版已经不再原生带「关闭/清理历史」入口了，
  // 这里在历史模式（.ci-sug-his）的列表底部贴一个自己的「清理历史」
  function mountHomeHistoryEntry() {
    if (!homeMode) return;
    const list = document.querySelector(".ci-normal-sug-panel.ci-sug-his .ai-bdsug");
    if (!list) {
      // 不是历史模式就把之前贴的摘掉，别让它跟着联想列表一起露出
      Array.prototype.forEach.call(document.querySelectorAll(HISTORY_ENTRY_SELF_SEL), function (node) {
        if (!node.closest(".ai-bdsug") || !node.closest(".ci-sug-his")) node.remove();
      });
      return;
    }
    if (list.querySelector(HISTORY_ENTRY_SELF_SEL)) return;
    if (!list.querySelector("li")) return;
    const link = document.createElement("span");
    link.className = HISTORY_ENTRY_SELF_SEL.slice(1);
    link.textContent = HISTORY_TEXT_NEW;
    link.setAttribute("title", "清理搜索历史");
    list.appendChild(link);
  }

  // 主页轻提示：清理后给个反馈，避免下拉收起后看不出结果
  function showHomeToast(text) {
    if (!document.body) return;
    let tip = document.getElementById("sx-home-toast");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "sx-home-toast";
      tip.style.cssText = [
        "position:fixed", "left:50%", "bottom:96px", "transform:translateX(-50%)",
        "z-index:2147483647", "padding:8px 18px", "border-radius:999px",
        "background:rgba(0,0,0,0.78)", "color:#ffffff", "font-size:13px",
        "line-height:1.4", "pointer-events:none", "opacity:0",
        "transition:opacity 0.18s ease"
      ].join(";");
      document.body.appendChild(tip);
    }
    tip.textContent = text;
    tip.style.opacity = "1";
    clearTimeout(tip.sxTimer);
    tip.sxTimer = setTimeout(function () { tip.style.opacity = "0"; }, 1400);
  }

  // 清空搜索历史：删掉 BDSUGSTORED，挂上收起下拉的标记，再给一次轻提示
  function clearSearchHistory() {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && HISTORY_STORAGE_RE.test(key)) keys.push(key);
      }
      keys.forEach(function (key) { localStorage.removeItem(key); });
    } catch (e) {
      // 存储不可用时忽略，至少把下拉收起
    }
    const box = document.querySelector("#chat-textarea, #kw");
    if (box) box.blur();
    document.documentElement.setAttribute(HISTORY_CLEARED_ATTR, "1");
    showHomeToast("已清理搜索历史");
  }

  // 再次点搜索框 / 输入时摘掉标记，把下拉交还给百度自己的开合逻辑
  function releaseHistoryPanel(e) {
    const target = e.target;
    if (!target || typeof target.closest !== "function") return;
    if (target.closest("#chat-textarea, #kw")) {
      document.documentElement.removeAttribute(HISTORY_CLEARED_ATTR);
    }
  }

  // 首页/结果页上有个入口点了会跳到「百度热搜」搜索页，这里在捕获阶段拦掉，让点击不再跳转
  // 注意大 logo 是 <img usemap="#mp"> + <map><area href="…wd=百度热搜…">，点击命中 area 而不是 a
  function bindHotSearchGuard() {
    if (document.documentElement.getAttribute("data-sx-hot-bind") === "1") return;
    document.documentElement.setAttribute("data-sx-hot-bind", "1");
    document.addEventListener("click", function (e) {
      const node = e.target instanceof Element ? e.target.closest("a[href], area[href]") : null;
      if (!node) return;
      let href = node.getAttribute("href") || "";
      try { href = decodeURIComponent(href); } catch (err) { /* 解码失败就用原串 */ }
      if (/wd=百度热搜|igh_logo_pcs|ire_dl_gh_logo/.test(href)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
  }

  // 把大 logo 上那张「点了看热搜」的热区图彻底摘掉：去掉 usemap，并清空指向百度热搜的 area 链接
  function killLogoHotMap() {
    const img = document.getElementById("s_lg_img");
    if (img && img.hasAttribute("usemap")) img.removeAttribute("usemap");
    Array.prototype.forEach.call(document.querySelectorAll("map area"), function (area) {
      const href = area.getAttribute("href") || "";
      if (/igh_logo_pcs|ire_dl_gh_logo|%E7%99%BE%E5%BA%A6%E7%83%AD%E6%90%9C/.test(href)) {
        area.removeAttribute("href");
        area.removeAttribute("target");
      }
    });
  }

  // 抢在百度自身的「打开设置面板」逻辑之前接管点击（捕获阶段 + 阻断冒泡）
  function bindHistoryEntry() {
    if (document.documentElement.getAttribute("data-sx-his-bind") === "1") return;
    document.documentElement.setAttribute("data-sx-his-bind", "1");
    document.addEventListener("click", function (e) {
      const node = e.target instanceof Element ? e.target.closest(HISTORY_ENTRY_ALL_SEL) : null;
      if (!node) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      e.stopPropagation();
      clearSearchHistory();
    }, true);
    ["mousedown", "focusin", "input", "keydown"].forEach(function (type) {
      document.addEventListener(type, releaseHistoryPanel, true);
    });
  }

  // 预检索态：#ent_sug（「请按回车键发起检索」）一出现就挂 data-sx-typing，
  // 让 TYPING_CSS 接着把居中版式撑住；输入清空、栏位消失后摘掉
  function captureHomeMetrics() {
    if (!homeMode) return;
    if (document.documentElement.getAttribute(TYPING_ATTR)) return;
    const metrics = {};
    Object.keys(PIN_SEL).forEach(function (selector) {
      const node = document.querySelector(selector);
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const cs = getComputedStyle(node);
      metrics[selector] = {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        top: Math.round(rect.top),
        margin: cs.margin,
        radius: cs.borderRadius,
        pad: {
          top: Math.round(parseFloat(cs.paddingTop) || 0),
          right: Math.round(parseFloat(cs.paddingRight) || 0),
          bottom: Math.round(parseFloat(cs.paddingBottom) || 0),
          left: Math.round(parseFloat(cs.paddingLeft) || 0)
        }
      };
    });
    if (Object.keys(metrics).length) {
      // 大 logo 在 #lg 里不是顶到头的（上面还有约 94px 的留白），一起量下来
      const lg = document.querySelector("#lg");
      const img = document.getElementById("s_lg_img");
      if (lg && img) metrics.logoTop = Math.round(img.getBoundingClientRect().top - lg.getBoundingClientRect().top);
      // 输入前 logo 块和搜索卡片在视口里的绝对位置：输入态直接按这个位置钉住，
      // 页面其它部分怎么变都不影响它们的相对关系
      const rectOf = function (node) {
        if (!node) return null;
        const r = node.getBoundingClientRect();
        return { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) };
      };
      metrics.pin = {
        lg: rectOf(lg),
        wrapper: rectOf(document.querySelector("#head_wrapper"))
      };
      homeMetrics = metrics;
    }
  }

  function applyHomeMetrics(on) {
    Object.keys(PIN_SEL).forEach(function (selector) {
      const node = document.querySelector(selector);
      if (!node) return;
      PIN_SEL[selector].forEach(function (prop) {
        if (on && homeMetrics && homeMetrics[selector]) {
          if (prop === "margin") {
            node.style.setProperty("margin", homeMetrics[selector].margin, "important");
            return;
          }
          const value = prop === "width" ? homeMetrics[selector].width : homeMetrics[selector].height;
          if (value > 0) node.style.setProperty(prop, value + "px", "important");
          else node.style.removeProperty(prop);
        } else {
          node.style.removeProperty(prop);
        }
      });
      // 百度会给 .s_form 补内边距，把里面那层整体挤偏，按输入前的值钉回去
      if (on && homeMetrics && homeMetrics[selector] && homeMetrics[selector].pad) {
        const pad = homeMetrics[selector].pad;
        node.style.setProperty("padding", pad.top + "px " + pad.right + "px " + pad.bottom + "px " + pad.left + "px", "important");
      } else {
        node.style.removeProperty("padding");
      }
      // 输入态「百度一下」按钮的圆角会被改小（15px → 12px），一并钉回输入前的值
      if (on && homeMetrics && homeMetrics[selector] && homeMetrics[selector].radius) {
        node.style.setProperty("border-radius", homeMetrics[selector].radius, "important");
      } else {
        node.style.removeProperty("border-radius");
      }
    });
    // 输入态的版式对齐：把大 logo 块和搜索卡片按输入前的视口坐标整块固定住，
    // 卡片里多出联想列表时只有卡片自身往下长高，页面其它元素一律不动
    // 卡片外面还套着一层 .one-line-input（比卡片宽 36px 的浮层），输入态会被撑出来把右边缘顶出去，
    // 一并按卡片宽度收回来
    const overlay = document.querySelector(".one-line-input");
    if (overlay) {
      if (on && homeMetrics && homeMetrics[".ci-wrapper"]) {
        overlay.style.setProperty("width", homeMetrics[".ci-wrapper"].width + "px", "important");
        overlay.style.setProperty("max-width", homeMetrics[".ci-wrapper"].width + "px", "important");
      } else {
        overlay.style.removeProperty("width");
        overlay.style.removeProperty("max-width");
      }
    }
    const pin = on && homeMetrics && homeMetrics.pin ? homeMetrics.pin : null;
    [
      ["#head_wrapper", document.querySelector("#head_wrapper"), pin && pin.wrapper]
    ].forEach(function (item) {
      const node = item[1];
      const rect = item[2];
      if (!node) return;
      if (rect) {
        node.style.setProperty("position", "fixed", "important");
        node.style.setProperty("left", rect.left + "px", "important");
        node.style.setProperty("top", rect.top + "px", "important");
        node.style.setProperty("width", rect.width + "px", "important");
        node.style.setProperty("margin", "0", "important");
        node.style.setProperty("transform", "none", "important");
      } else {
        ["position", "left", "top", "width", "margin", "transform"].forEach(function (prop) {
          node.style.removeProperty(prop);
        });
      }
    });
    // 大 logo 在输入态被百度改成靠左、并丢掉上方留白，这里按输入前的位置补回
    const logo = document.getElementById("s_lg_img");
    if (logo) {
      if (on && homeMetrics && typeof homeMetrics.logoTop === "number") {
        logo.style.setProperty("top", homeMetrics.logoTop + "px", "important");
      } else {
        logo.style.removeProperty("top");
      }
    }
    // 联想列表变长时只让卡片内部滚动，别把整张卡片顶出屏幕
    const panel = document.getElementById("ci-panel");
    if (panel) {
      if (on) {
        const top = panel.getBoundingClientRect().top;
        const limit = Math.max(140, Math.round(window.innerHeight - top - 40));
        panel.style.setProperty("max-height", limit + "px", "important");
        panel.style.setProperty("overflow-y", "auto", "important");
      } else {
        panel.style.removeProperty("max-height");
        panel.style.removeProperty("overflow-y");
      }
    }
  }

  let pinWatchTimer = null;

  function startPinWatch() {
    stopPinWatch();
    // 百度会在每次输入后重写 .s_form 的内联高度，这里盯着改回去
    pinWatchTimer = setInterval(function () {
      if (!document.documentElement.getAttribute(TYPING_ATTR)) { stopPinWatch(); return; }
      applyHomeMetrics(true);
    }, 150);
  }

  function stopPinWatch() {
    if (pinWatchTimer) { clearInterval(pinWatchTimer); pinWatchTimer = null; }
  }

  function syncTypingState() {
    if (!document.documentElement) return;
    if (homeMode && document.getElementById("ent_sug")) {
      if (document.documentElement.getAttribute(TYPING_ATTR) !== "1") {
        document.documentElement.setAttribute(TYPING_ATTR, "1");
        applyHomeMetrics(true);
        startPinWatch();
      }
      return;
    }
    if (document.documentElement.getAttribute(TYPING_ATTR)) {
      document.documentElement.removeAttribute(TYPING_ATTR);
      stopPinWatch();
      applyHomeMetrics(false);
      captureHomeMetrics();
    }
  }

  // 面板随点击动态插入，观察器里即时改名 / 补入口，避免「关闭历史」一闪而过
  function watchHistoryEntry() {
    if (!document.body) return;
    bindHistoryEntry();
    if (homeMode) { renameHistoryEntry(); mountHomeHistoryEntry(); }
    else mountResultsHistoryEntry();
    syncTypingState();
    if (document.body.getAttribute("data-sx-his-watch") === "1") return;
    document.body.setAttribute("data-sx-his-watch", "1");
    new MutationObserver(function () {
      if (homeMode) { renameHistoryEntry(); mountHomeHistoryEntry(); syncTypingState(); }
      else mountResultsHistoryEntry();
    }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("input", syncTypingState, true);
    // 聚焦搜索框时页面还是干净的主页形态，顺手把几何量一遍（用户可能一进页面就开始打字）
    document.addEventListener("focusin", function () {
      if (homeMode && !document.documentElement.getAttribute(TYPING_ATTR)) captureHomeMetrics();
    }, true);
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

  // ─────────────────────────────────────────────────────────────────────
  // 主页原地变结果页：百度新首页输入后直接在 / 上出结果（AI 总结 + 自然结果），
  // 这时还挂着主页精简样式的话，#head 被撑成一屏居中、body overflow:hidden，
  // 结果会被顶到屏幕外，看起来就是「一片空白 + 底部零散文字」，必须切回结果页样式
  // ─────────────────────────────────────────────────────────────────────
  function homeShowsResults() {
    const left = document.getElementById("content_left");
    if (left && (left.textContent || "").trim().length > 120) return true;
    const wrapper = document.getElementById("wrapper");
    return !!wrapper && wrapper.scrollHeight > (window.innerHeight || 600) * 1.45;
  }

  // 两种形态各注入一次，来回切换时不再重复追加样式表
  let resultsStyled = false;
  let homeStyled = true;

  function enterResultsMode() {
    homeMode = false;
    document.documentElement.removeAttribute("data-sx-home");
    document.documentElement.removeAttribute(HISTORY_CLEARED_ATTR);
    document.documentElement.removeAttribute(TYPING_ATTR);
    if (!resultsStyled) { applyStyles(RESULTS_CSS); resultsStyled = true; }
  }

  function backToHomeMode() {
    homeMode = true;
    document.documentElement.setAttribute("data-sx-home", "1");
    if (!homeStyled) { applyStyles(HOME_CSS); homeStyled = true; }
    const button = document.getElementById("sx-theme-switch");
    if (button) button.remove();
    watchHistoryEntry();
  }

  function refreshPageExtras() {
    killLogoHotMap();
    if (IS_HOME_PAGE) {
      // 主页 / 原地结果页之间来回切换时，样式和钩子都要跟着换
      if (homeMode && homeShowsResults()) enterResultsMode();
      else if (!homeMode && !homeShowsResults()) backToHomeMode();
      // 仍是主页形态：不绑定结果页事件（榜单裁剪 / 页码等），只做清洗 + 主题 + 历史入口
      if (homeMode) { clearHomePlaceholder(); watchHistoryEntry(); renderSwitcher(); watchBody(); return; }
    }
    hideRelatedBoards();
    restylePager();
    pruneMobile();
    watchBody();
    watchHistoryEntry();
    renderSwitcher();
  }

  applyStyles();
  applyTheme();
  bindHotSearchGuard();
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
  // 主页的几何在干净状态下多量几遍兜底：万一用户一进来就打字、focusin 没赶上，也有值可钉
  if (homeMode) {
    [200, 800, 2000, 3500].forEach(function (ms) { setTimeout(captureHomeMetrics, ms); });
  }
  setTimeout(refreshPageExtras, 4000);
  // 输入前先记住主页的真实几何，供预检索态把版式钉回去
  [300, 1200, 2600].forEach(function (delay) { setTimeout(captureHomeMetrics, delay); });
  window.addEventListener("resize", function () {
    if (!document.documentElement.getAttribute(TYPING_ATTR)) captureHomeMetrics();
  }, { passive: true });
})();
