// ==UserScript==
// @name         Bing搜索 - 优化
// @namespace    jason.bing.clean
// @version      1.2.26
// @description  精简冗余榜单与聚合推荐、结果卡片化精修、三套主题可切换、全局细节美化，并适配手机端
// @author       jason
// @license      MIT
// @icon         https://www.bing.com/favicon.ico
// @run-at       document-start
// @noframes
// @match        *://www.bing.com/*
// @match        *://cn.bing.com/*
// @match        *://www4.bing.com/*
// @match        *://global.bing.com/*
// @match        *://m.bing.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

(function () {
  "use strict";

  // 手机端走独立分支：单列、贴边、字号收敛。
  // m.bing.com 在国内会被重定向到 cn.bing.com，仅按 hostname 判定会漏，
  // 因此再叠加移动 UA 标识兜底，手机访问桌面域名也能走移动分支。
  const IS_MOBILE =
    /(^|\.)m\.bing\.com$/.test(location.hostname) ||
    /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony/i.test(navigator.userAgent);
  if (IS_MOBILE && document.documentElement) {
    document.documentElement.setAttribute("data-bing-mobile", "1");
  }

  // 配置常量定义
  // 用样式隐藏而非删除节点：页面脚本可能按 id/节点引用容器，
  // 直接 remove 会让它抛异常，进而拖垮挂在 document 上的委托事件
  const SELECTORS = [
    // 右侧栏整块（资源搜索 / 搜索引擎链接组 + 深入了解相关建议）
    "#b_context",
    "#dsdsd99mmmjj7760011",
    // 底部版权 / 页脚
    "#b_footer",
    "#b_footerItems",
    "#CntFtr",
    // 无障碍反馈、跳转链接、悬浮提示与 iframe 浮层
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
    // 法律通知条
    "li.b_msg.b_canvas",
    // 视频 / 图片聚合卡
    "li.b_vidAns",
    "li.b_imgansacf",
    // AI 概览卡内右侧来源引用栏（今日头条等导流来源卡）
    ".cht_cit_root",
    // AI 概览正文 bullet 后的来源引用角标（今日头条小标签）
    ".md_citlink",
    // AI 概览卡右上角操作组（免责声明 + 点赞 / 点踩反馈）
    ".cht_actions",
    // 必应热点 / 热门横滑榜单卡（独立 #b_pole 横杆，不在结果列表内）
    "#b_pole",
    "#tob_container",
    // 结果条数计数行 / 工具条整块（容器隐藏，避免子项隐藏后残留 70px 空白占位）
    "#b_tween",
    "#b_tween_searchResults",
    // 其余聚合建议块（保留 AI 概览卡 .b_mop）
    "#b_results > li.b_ans:not(.b_mop)"
  ];

  // 样式文本：隐藏规则
  const HIDE_CSS = SELECTORS.map((selector) => selector + " { display: none !important; }").join("\n");

  // 布局：顶部 header 与主内容同宽限宽居中，结果区占满宽度（Bing 原生单列流，不做多列）
  const CENTER_CSS = [
    "html:not([data-bing-mobile]) body,",
    "html:not([data-bing-mobile]) #b_header,",
    "html:not([data-bing-mobile]) #est_switch_keepH,",
    "html:not([data-bing-mobile]) #b_content { min-width: 0 !important; }",
    "html:not([data-bing-mobile]) #b_header,",
    "html:not([data-bing-mobile]) #b_content { width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; }",
    "html:not([data-bing-mobile]) #b_header { text-align: center !important; }",
    "html:not([data-bing-mobile]) #sb_form { text-align: left !important; }",
    "html:not([data-bing-mobile]) #b_content { padding-left: 0 !important; box-sizing: border-box !important; }",
    "html:not([data-bing-mobile]) main,",
    "html:not([data-bing-mobile]) #b_results { width: 100% !important; max-width: 100% !important; }",
    "html:not([data-bing-mobile]) .b_scopebar { max-width: 100% !important; margin-left: 0 !important; }",
    "html:not([data-bing-mobile]) #sb_form { max-width: 640px !important; }",
    // 顶部搜索框：去掉微软 logo，压成紧凑单行，麦克风与国内/国际版排到右侧
    "html:not([data-bing-mobile]) .b_logoArea { display: none !important; }",
    "html:not([data-bing-mobile]) .b_searchboxForm { display: flex !important; align-items: center !important; height: 52px !important; padding: 0 12px !important; gap: 8px !important; background: var(--bing-card) !important; border: 1px solid var(--bing-border) !important; border-radius: 24px !important; box-shadow: var(--bing-shadow) !important; }",
    "html:not([data-bing-mobile]) #sb_search { order: 1 !important; position: relative !important; margin: 0 !important; flex: 0 0 auto !important; }",
    "html:not([data-bing-mobile]) #sb_form_q { order: 2 !important; flex: 1 1 auto !important; margin: 0 !important; height: 40px !important; min-width: 0 !important; }",
    "html:not([data-bing-mobile]) #est_switch { order: 3 !important; display: inline-flex !important; align-items: center !important; gap: 4px !important; height: 40px !important; flex: 0 0 auto !important; width: auto !important; white-space: nowrap !important; top: auto !important; bottom: auto !important; position: relative !important; margin: 0 !important; }",
    "html:not([data-bing-mobile]) #est_cn, html:not([data-bing-mobile]) #est_en { position: relative !important; margin: 0 !important; top: auto !important; white-space: nowrap !important; }",
    "html:not([data-bing-mobile]) #est_cn::after, html:not([data-bing-mobile]) #est_en::after { width: 100% !important; left: 0 !important; right: 0 !important; }",
    "html:not([data-bing-mobile]) #sb_clt { order: 4 !important; position: relative !important; margin: 0 !important; flex: 0 0 auto !important; }",
    "html:not([data-bing-mobile]) .mic_cont { order: 5 !important; position: relative !important; margin: 0 !important; flex: 0 0 auto !important; }",
    "html:not([data-bing-mobile]) .b_searchboxForm input[type=hidden] { display: none !important; }",
    // 搜索建议 / 最近搜索下拉层：保持绝对定位并占满搜索框宽度，避免被 flex 压成竖排
    "html:not([data-bing-mobile]), html:not([data-bing-mobile]) body { overflow-x: clip !important; }",
    // 搜索框独立固定在顶部：导航条留在正常流随页面滚走，header 保留搜索框高度占位
    "html:not([data-bing-mobile]) #b_header { position: static !important; padding-top: 52px !important; }",
    "html:not([data-bing-mobile]) #sb_form { position: fixed !important; top: 0 !important; left: 50% !important; transform: translateX(-50%) !important; width: 100% !important; max-width: 640px !important; z-index: 200 !important; }",
    "html:not([data-bing-mobile]) .b_searchboxForm { position: relative !important; }",
    "html:not([data-bing-mobile]) #sw_as { position: absolute !important; left: 0 !important; top: 100% !important; margin-left: 0 !important; margin-right: 0 !important; margin-top: 4px !important; width: 100% !important; min-width: 280px !important; z-index: 2147483646 !important; }",
    "html:not([data-bing-mobile]) #sw_as .sa_as, html:not([data-bing-mobile]) #sa_ul, html:not([data-bing-mobile]) #sa_sse_block { position: relative !important; width: 100% !important; min-width: 0 !important; display: block !important; }",
    "html:not([data-bing-mobile]) .asSectionHeading { white-space: nowrap !important; width: auto !important; }"
  ].join("\n");

  // 响应式：窄屏收紧卡片内边距与字号，主内容贴边
  const RESPONSIVE_CSS = [
    "@media (max-width: 1200px) {",
    "  html:not([data-bing-mobile]), html:not([data-bing-mobile]) body { overflow-x: clip !important; }",
    "  html:not([data-bing-mobile]) body,",
    "  html:not([data-bing-mobile]) #b_content,",
    "  html:not([data-bing-mobile]) main,",
    "  html:not([data-bing-mobile]) #b_results { width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }",
    "  html:not([data-bing-mobile]) #sb_form,",
    "  html:not([data-bing-mobile]) .b_searchboxForm { width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }",
    "  html:not([data-bing-mobile]) #b_results > li.b_algo,",
    "  html:not([data-bing-mobile]) #b_results > li.b_ans.b_mop { width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }",
    "}",
    "@media (max-width: 640px) {",
    "  html:not([data-bing-mobile]) #b_results > li.b_algo { padding: 15px 16px !important; margin-bottom: 12px !important; }",
    "  html:not([data-bing-mobile]) #b_results { font-size: 14px !important; }",
    "}"
  ].join("\n");

  // 三套主题：只切换 html 上的 data-bing-theme，所有颜色走 CSS 变量
  const THEME_CSS = `
html[data-bing-theme] {
  --bing-font: "HarmonyOS Sans SC", "Source Han Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
  --bing-font-display: var(--bing-font);
  --bing-radius: 14px;
  --bing-gap: 16px;
}
html[data-bing-theme="minimal"] {
  --bing-page-bg: #ffffff;
  --bing-bar: rgba(255, 255, 255, 0.9);
  --bing-card: #ffffff;
  --bing-border: #e7e9ef;
  --bing-title: #14161c;
  --bing-text: #3f4550;
  --bing-meta: #8b919d;
  --bing-accent: #0f766e;
  --bing-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
  --bing-shadow-hover: 0 12px 30px rgba(15, 23, 42, 0.12);
}
html[data-bing-theme="glass"] {
  --bing-page-bg: linear-gradient(160deg, #eef4ff 0%, #f7f2ff 45%, #eafaf7 100%);
  --bing-bar: rgba(255, 255, 255, 0.55);
  --bing-card: rgba(255, 255, 255, 0.62);
  --bing-border: rgba(255, 255, 255, 0.75);
  --bing-title: #10233d;
  --bing-text: #38495f;
  --bing-meta: #5d6d82;
  --bing-accent: #0369a1;
  --bing-shadow: 0 10px 30px rgba(2, 32, 71, 0.08);
  --bing-shadow-hover: 0 18px 44px rgba(2, 32, 71, 0.16);
}
html[data-bing-theme="paper"] {
  --bing-page-bg: #f6f1e7;
  --bing-bar: rgba(246, 241, 231, 0.9);
  --bing-card: #fffdf7;
  --bing-border: #e4dac6;
  --bing-title: #2b2622;
  --bing-text: #4a423a;
  --bing-meta: #8a7d69;
  --bing-accent: #9c3d2e;
  --bing-shadow: 0 2px 0 rgba(88, 66, 40, 0.05);
  --bing-shadow-hover: 0 12px 26px rgba(88, 66, 40, 0.14);
  --bing-font-display: "Source Han Serif SC", "Noto Serif SC", "Songti SC", SimSun, serif;
}

/* 页面底色与基础字体 */
html[data-bing-theme] body {
  background: var(--bing-page-bg) !important;
  background-attachment: fixed !important;
  color: var(--bing-text) !important;
  font-family: var(--bing-font) !important;
}

/* 全局：文本选中色、焦点可见性、滚动条 */
html[data-bing-theme] ::selection {
  background: color-mix(in srgb, var(--bing-accent) 22%, transparent) !important;
}
html[data-bing-theme] a:focus-visible,
html[data-bing-theme] button:focus-visible,
html[data-bing-theme] input:focus-visible {
  outline: 2px solid var(--bing-accent) !important;
  outline-offset: 2px !important;
}
html[data-bing-theme] ::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
html[data-bing-theme] ::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--bing-meta) 35%, transparent) !important;
  border-radius: 999px;
  border: 2px solid transparent !important;
  background-clip: content-box !important;
}
html[data-bing-theme] ::-webkit-scrollbar-track {
  background: transparent !important;
}

/* 顶部搜索栏：外层 #b_header 不套背景条 / 毛玻璃 / 底边框，只保留中间搜索框胶囊 */
html[data-bing-theme] #b_header {
  background: transparent !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border-bottom: none !important;
}
html[data-bing-theme] #sb_form input[type="text"],
html[data-bing-theme] #sb_form input:not([type]) {
  border-radius: 999px !important;
  border: 1px solid var(--bing-border) !important;
  background: var(--bing-card) !important;
  color: var(--bing-text) !important;
  box-shadow: var(--bing-shadow) !important;
}
html[data-bing-theme] #sb_form input[type="text"]:focus,
html[data-bing-theme] #sb_form input:not([type]):focus {
  border-color: var(--bing-accent) !important;
}

/* 频道导航条（网页 / 图片 / 视频 / 学术…）接入主题色 */
html[data-bing-theme] nav.b_scopebar a,
html[data-bing-theme] nav.b_scopebar a:visited {
  color: var(--bing-text) !important;
  text-decoration: none !important;
}
html[data-bing-theme] nav.b_scopebar a:hover {
  color: var(--bing-accent) !important;
}
html[data-bing-theme] nav.b_scopebar a.active,
html[data-bing-theme] nav.b_scopebar a.sb_act,
html[data-bing-theme] nav.b_scopebar a[aria-selected="true"] {
  color: var(--bing-accent) !important;
  font-weight: 600 !important;
}

/* 结果列表：卡片化 + 宽松排版 */
html[data-bing-theme] #b_results {
  font-family: var(--bing-font) !important;
  font-size: 15px !important;
  line-height: 1.9 !important;
  color: var(--bing-text) !important;
}
html[data-bing-theme] #b_results > li.b_algo,
html[data-bing-theme] #b_results > li.b_ans.b_mop,
html[data-bing-theme] .cht_container {
  background: var(--bing-card) !important;
  border: 1px solid var(--bing-border) !important;
  border-radius: var(--bing-radius) !important;
  /* 兜底：原生懒加载可能给结果卡设 visibility:hidden，强制可见避免整列空白 */
  visibility: visible !important;
  box-shadow: var(--bing-shadow) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  backdrop-filter: blur(12px) !important;
  padding: 20px 22px !important;
  margin-bottom: var(--bing-gap) !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease !important;
}
/* AI 概览卡：强调色浅底 + 左侧强调条，与普通结果卡拉开明显色阶 */
html[data-bing-theme] .cht_container {
  background: color-mix(in srgb, var(--bing-accent) 14%, var(--bing-card)) !important;
  border: 1px solid color-mix(in srgb, var(--bing-accent) 30%, var(--bing-border)) !important;
  border-left: 3px solid var(--bing-accent) !important;
}
/* AI 概览卡「显示更多」展开条：去掉满宽白底横条，改为居中浅底胶囊按钮，贴合卡片不溢出 */
html[data-bing-theme] .cht_container .b_acf_answer_expansion_control {
  background: transparent !important;
  padding: 0 !important;
  border: none !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-bing-theme] .cht_container .b_module_expansion_control {
  background: transparent !important;
  padding: 0 !important;
}
html[data-bing-theme] .cht_container .b_acf_expansion_control {
  display: flex !important;
  justify-content: center !important;
  width: 100% !important;
  padding: 0 !important;
}
html[data-bing-theme] .cht_container .b_acf_expansion_control_divider { display: none !important; }
/* 宿主自定义元素：盒子透明化（display:contents），直接由内层按钮参与居中布局 */
html[data-bing-theme] .cht_container acf-button-standard,
html[data-bing-theme] .cht_container .commoncontrols-compact-expansion-button {
  display: contents !important;
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  min-width: 0 !important;
}
/* 内层按钮：唯一可见胶囊，自适应内容 + 最小宽度，在父级居中 */
html[data-bing-theme] .cht_container button.acf-button-standard__btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
  width: auto !important;
  min-width: 140px !important;
  padding: 9px 20px !important;
  background: color-mix(in srgb, var(--bing-accent) 10%, var(--bing-card)) !important;
  border: 1px solid color-mix(in srgb, var(--bing-accent) 28%, var(--bing-border)) !important;
  border-radius: 999px !important;
  color: var(--bing-accent) !important;
  font-size: 13.5px !important;
  font-weight: 600 !important;
}
html[data-bing-theme] #b_results > li.b_algo:hover {
  transform: translateY(-2px) !important;
  box-shadow: var(--bing-shadow-hover) !important;
  border-color: var(--bing-accent) !important;
}
html[data-bing-theme] #b_results li.b_algo h2,
html[data-bing-theme] #b_results li.b_algo h2 a,
html[data-bing-theme] #b_results li.b_algo h2 a:visited {
  font-family: var(--bing-font-display) !important;
  font-size: 19px !important;
  line-height: 1.55 !important;
  font-weight: 700 !important;
  letter-spacing: 0.01em !important;
  margin-bottom: 10px !important;
  color: var(--bing-title) !important;
  text-decoration: none !important;
}
html[data-bing-theme] #b_results h2 strong {
  color: var(--bing-title) !important;
}
html[data-bing-theme] #b_results h2 a:hover,
html[data-bing-theme] #b_results h2 a:visited:hover {
  color: var(--bing-accent) !important;
}
/* 摘要：正文色、宽松行高，与标题拉开层级 */
html[data-bing-theme] #b_results .b_caption,
html[data-bing-theme] #b_results [class*="abstract"],
html[data-bing-theme] #b_results [class*="desc"] {
  color: var(--bing-text) !important;
  font-size: 14.5px !important;
  line-height: 1.85 !important;
  margin-top: 6px !important;
}
/* 来源 / 域名 / 时间：弱化小字 */
html[data-bing-theme] #b_results .b_attribution,
html[data-bing-theme] #b_results cite,
html[data-bing-theme] #b_results .b_path {
  color: var(--bing-meta) !important;
  font-size: 12.5px !important;
}
/* 摘要内加粗/高亮强调，跟正文或主题色，去掉 Bing 默认标红 */
html[data-bing-theme] #b_results .b_caption strong,
html[data-bing-theme] #b_results [class*="abstract"] strong {
  color: var(--bing-text) !important;
}
html[data-bing-theme] #b_results li.b_algo a,
html[data-bing-theme] #b_results li.b_algo a:visited {
  color: var(--bing-accent) !important;
}
html[data-bing-theme] #b_results li.b_algo a:hover {
  text-decoration: underline !important;
  text-underline-offset: 3px !important;
}
/* 卡片内图片统一圆角，避免直角贴图突兀 */
html[data-bing-theme] #b_results img {
  border-radius: 10px !important;
}

/* 页码条：圆形页码 */
html[data-bing-theme]:not([data-bing-mobile]) #b_pag a,
html[data-bing-theme]:not([data-bing-mobile]) #b_pag span,
html[data-bing-theme]:not([data-bing-mobile]) #b_pag strong {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 36px !important;
  height: 36px !important;
  padding: 0 10px !important;
  margin: 0 5px !important;
  border-radius: 50% !important;
  border: 1px solid var(--bing-border) !important;
  background: var(--bing-card) !important;
  color: var(--bing-text) !important;
  font-size: 14px !important;
  line-height: 1 !important;
  text-decoration: none !important;
  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease !important;
}
html[data-bing-theme]:not([data-bing-mobile]) #b_pag a:hover,
html[data-bing-theme]:not([data-bing-mobile]) #b_pag strong,
html[data-bing-theme]:not([data-bing-mobile]) #b_pag .sb_pagS {
  background: var(--bing-accent) !important;
  border-color: var(--bing-accent) !important;
  color: #ffffff !important;
  transform: translateY(-1px) !important;
}
`.trim();

  // 手机端样式：单列、贴边、字号收敛；桌面那套限宽在手机上不生效
  const MOBILE_CSS = `
html[data-bing-mobile] body {
  -webkit-text-size-adjust: 100% !important;
}
/* 手机端头部：搜索框单行胶囊化，导航横向滚动，间距收敛；搜索框走正常流不钉顶 */
html[data-bing-mobile] #b_header {
  background: transparent !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border-bottom: none !important;
  padding: 10px 12px 0 !important;
  margin: 0 !important;
}
html[data-bing-mobile] #sb_form {
  position: static !important;
  width: 100% !important;
  max-width: 100% !important;
  margin: 0 !important;
  text-align: left !important;
}
html[data-bing-mobile] .b_logoArea { display: none !important; }
html[data-bing-mobile] .b_searchboxForm {
  display: flex !important;
  align-items: center !important;
  height: 46px !important;
  padding: 0 12px !important;
  gap: 8px !important;
  width: 100% !important;
  max-width: 100% !important;
  background: var(--bing-card) !important;
  border: 1px solid var(--bing-border) !important;
  border-radius: 24px !important;
  box-shadow: var(--bing-shadow) !important;
  box-sizing: border-box !important;
}
html[data-bing-mobile] #sb_search { order: 1 !important; flex: 0 0 auto !important; margin: 0 !important; }
html[data-bing-mobile] #sb_form_q { order: 2 !important; flex: 1 1 auto !important; min-width: 0 !important; margin: 0 !important; height: 34px !important; }
html[data-bing-mobile] #sb_clt { order: 4 !important; flex: 0 0 auto !important; position: relative !important; margin: 0 !important; }
html[data-bing-mobile] .mic_cont { order: 5 !important; flex: 0 0 auto !important; position: relative !important; margin: 0 !important; }
html[data-bing-mobile] .b_searchboxForm input[type=hidden] { display: none !important; }
/* 移动站顶条：国内/国际版切换链接居左、汉堡菜单居右，接入主题色 */
html[data-bing-mobile] #tallhead {
  position: relative !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  min-height: 40px !important;
  padding: 4px 12px !important;
}
html[data-bing-mobile] #est_switch {
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
  height: auto !important;
  width: auto !important;
  margin: 0 !important;
  top: auto !important;
  color: var(--bing-accent) !important;
  font-size: 13px !important;
  white-space: nowrap !important;
}
html[data-bing-mobile] #mHamburger {
  position: absolute !important;
  right: 12px !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
}
/* 频道导航条：横向滚动不折行，隐藏滚动条 */
html[data-bing-mobile] nav.b_scopebar {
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
html[data-bing-mobile] nav.b_scopebar::-webkit-scrollbar { display: none !important; }
html[data-bing-mobile] nav.b_scopebar a { white-space: nowrap !important; font-size: 13px !important; }
/* 建议 / 历史面板：占满搜索框宽度，单栏堆叠，避免两栏并排溢出 */
html[data-bing-mobile] #sw_as {
  position: absolute !important;
  left: 0 !important;
  top: 100% !important;
  width: 100% !important;
  min-width: 0 !important;
  margin: 4px 0 0 !important;
  z-index: 2147483646 !important;
}
html[data-bing-mobile] #sw_as .sa_as, html[data-bing-mobile] #sa_ul { position: relative !important; width: 100% !important; min-width: 0 !important; }
html[data-bing-mobile] #b_content,
html[data-bing-mobile] main,
html[data-bing-mobile] #b_results {
  width: auto !important;
  max-width: 100% !important;
  margin-left: auto !important;
  margin-right: auto !important;
  padding-left: 12px !important;
  padding-right: 12px !important;
}
html[data-bing-mobile] #b_results > li.b_algo,
html[data-bing-mobile] #b_results > li.b_ans.b_mop,
html[data-bing-mobile] .cht_container {
  background: var(--bing-card) !important;
  border: 1px solid var(--bing-border) !important;
  border-radius: 12px !important;
  box-shadow: var(--bing-shadow) !important;
  padding: 13px 14px !important;
  margin: 0 0 10px !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-bing-mobile] .cht_container {
  background: color-mix(in srgb, var(--bing-accent) 14%, var(--bing-card)) !important;
  border: 1px solid color-mix(in srgb, var(--bing-accent) 30%, var(--bing-border)) !important;
  border-left: 3px solid var(--bing-accent) !important;
}
html[data-bing-mobile] #b_results h2,
html[data-bing-mobile] #b_results h2 a {
  font-family: var(--bing-font-display) !important;
  font-size: 16.5px !important;
  line-height: 1.5 !important;
  font-weight: 600 !important;
  color: var(--bing-title) !important;
  text-decoration: none !important;
  margin-bottom: 8px !important;
}
html[data-bing-mobile] #b_results .b_caption {
  font-size: 14px !important;
  line-height: 1.8 !important;
  color: var(--bing-text) !important;
}
html[data-bing-mobile] #b_results li.b_algo a,
html[data-bing-mobile] #b_results li.b_algo a:visited {
  color: var(--bing-accent) !important;
}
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

  // 主题：三套亮色，右下角浮动按钮循环切换，选择结果持久化到脚本存储
  const THEMES = ["minimal", "glass", "paper"];
  const THEME_LABELS = { minimal: "极简", glass: "玻璃", paper: "纸张" };
  const STORAGE_KEY = "bing_theme";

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
    let button = document.getElementById("bing-theme-switch");
    if (!button) {
      button = document.createElement("button");
      button.id = "bing-theme-switch";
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
        "background:var(--bing-accent)",
        "border:1px solid rgba(255,255,255,0.35)",
        "box-shadow:var(--bing-shadow-hover)",
        "font-size:13px",
        "font-weight:600",
        "letter-spacing:0.04em",
        "transition:transform 0.2s ease, background 0.2s ease"
      ].join(";");
      if (IS_MOBILE) {
        button.style.right = "12px";
        button.style.bottom = "24px";
        button.style.width = "44px";
        button.style.height = "44px";
        button.style.fontSize = "12px";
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
    document.documentElement.setAttribute("data-bing-theme", theme);
    saveTheme(theme);
    renderSwitcher();
  }

  // 相关搜索 / 其他人还在搜等榜单块、满意度反馈条、视频/商品聚合卡：
  // 与结果卡同 class，只能按文本判定后整块隐藏
  const BOARD_TITLE_RE = /(大家还在搜|相关搜索|相关推荐|热搜榜|排行榜|热门搜索|你觉得满意吗|满意度)/;
  const VIDEO_AGG_RE = /(视频大全|视频合集|高清在线观看)/;
  const GOODS_CARD_RE = /(全网热卖|商品大全|京东自营|天猫旗舰|淘宝精选|百亿补贴|爱采购|批发厂家)/;

  function hideRelatedBoards() {
    if (!document.body) return;
    const cards = document.querySelectorAll("#b_results > li, #b_results > div");
    for (const card of cards) {
      if (card.id === "b_pag" || card.querySelector("#b_pag")) continue;
      const heading = card.querySelector("h2, h3, [class*='title_']");
      const headText = (heading ? heading.textContent : "").trim().slice(0, 24);
      const bodyText = card.textContent.trim().slice(0, 24);
      const isBoard = BOARD_TITLE_RE.test(headText) || BOARD_TITLE_RE.test(bodyText);
      const isVideoAgg = VIDEO_AGG_RE.test(headText) || VIDEO_AGG_RE.test(bodyText);
      const isGoodsCard = GOODS_CARD_RE.test(headText) || GOODS_CARD_RE.test(bodyText);
      if (isBoard || isVideoAgg || isGoodsCard) {
        card.style.setProperty("display", "none", "important");
      }
    }
  }

  // 翻页后结果会被整块替换，挂在旧节点上的观察器会失效，所以监听整个 body 并防抖
  let boardTimer = null;

  // 国内版 / 国际版切换块原生是 header 的兄弟节点，靠负 margin 回叠到搜索框行；
  // 搜索框居中后它无法跟随，移入搜索框容器内部即可随 form 一起居中
  function relocateEstSwitch() {
    if (IS_MOBILE) return;
    const est = document.getElementById("est_switch");
    const box = document.querySelector(".b_searchboxForm");
    if (est && box && est.parentElement !== box) box.appendChild(est);
  }

  function scheduleRefresh() {
    if (boardTimer) return;
    boardTimer = setTimeout(function () {
      boardTimer = null;
      hideRelatedBoards();
      relocateEstSwitch();
      renderSwitcher();
      hideSuggestPanel();
    }, 300);
  }

  function watchBody() {
    if (!document.body) return;
    if (document.body.getAttribute("data-bing-watch") === "1") return;
    document.body.setAttribute("data-bing-watch", "1");
    new MutationObserver(scheduleRefresh).observe(document.body, {
      childList: true,
      subtree: true
    });
    window.addEventListener("pageshow", scheduleRefresh);
    window.addEventListener("popstate", scheduleRefresh);
  }

  function refreshPageExtras() {
    hideRelatedBoards();
    relocateEstSwitch();
    watchBody();
    closeSuggestOutside();
    bindSuggestNavigate();
    hideSuggestPanel();
  }

  // 收起建议 / 历史面板；搜索框仍聚焦时不干预原生展开
  function hideSuggestPanel() {
    const q = document.querySelector("#sb_form_q");
    if (q && document.activeElement === q) return;
    const sw = document.querySelector("#sw_as");
    if (sw) sw.style.display = "none";
  }

  // 点击搜索表单以外的区域，或失焦时，收起建议 / 历史面板
  function closeSuggestOutside() {
    if (!document.body) return;
    if (document.body.getAttribute("data-bing-outside") === "1") return;
    document.body.setAttribute("data-bing-outside", "1");
    document.addEventListener("mousedown", function (e) {
      if (e.target.closest && e.target.closest("#sb_form")) return;
      const q = document.querySelector("#sb_form_q");
      if (q) q.blur();
      hideSuggestPanel();
    });
    document.addEventListener("blur", function (e) {
      if (e.target && e.target.id === "sb_form_q") hideSuggestPanel();
    }, true);
    // 聚焦时清掉空闲态写入的内联 none，交还原生展开面板
    document.addEventListener("focusin", function (e) {
      if (e.target && e.target.id === "sb_form_q") {
        const sw = document.querySelector("#sw_as");
        if (sw) sw.style.display = "";
      }
    }, true);
  }

  // 建议 / 历史项点击：原生委托在面板被收起后可能中止跳转，这里兜底直接按项内 url 跳转
  function bindSuggestNavigate() {
    const sw = document.querySelector("#sw_as");
    if (!sw || sw.dataset.bingNav === "1") return;
    sw.dataset.bingNav = "1";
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
