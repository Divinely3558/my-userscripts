// ==UserScript==
// @name         360搜索优化
// @namespace    jason.search.clean
// @version      1.0.0
// @description  360搜索结果页卡片化限宽重排，清理非自然结果与榜单位，含三套可切换主题与移动端适配；仅在本地记住主题选择，不联网、不收集数据
// @tag          搜索
// @tag          界面美化
// @tag          样式调整
// @tag          主题
// @tag          移动端
// @author       jason
// @license      MIT
// @homepageURL  https://gitee.com/Portly6152/my-userscripts
// @supportURL   https://gitee.com/Portly6152/my-userscripts/issues
// @downloadURL  https://gitee.com/Portly6152/my-userscripts/raw/main/so-search/so-search.user.js
// @updateURL    https://gitee.com/Portly6152/my-userscripts/raw/main/so-search/so-search.user.js
// @run-at       document-start
// @noframes
// @match        *://*.so.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

(function () {
  "use strict";

  // ─────────────────────────────────────────────────────────────────────
  // 站点标识：本脚本仅作用于 360 搜索（内部代号 C）
  // ─────────────────────────────────────────────────────────────────────

  // 移动端判定：先看移动站域名，再叠加移动 UA 兜底，避免重定向到桌面域名后漏判
  const IS_MOBILE =
    /(^|\.)m\.so\.com$/.test(location.hostname) ||
    /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony/i.test(navigator.userAgent);
  if (IS_MOBILE && document.documentElement) {
    document.documentElement.setAttribute("data-sx-mobile", "1");
  }

  // 主页判定：根路径视为主页（结果页等路径不算主页），主页走精简规则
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
    // 页脚底部链接条（分页器保留）
    "#footer.new-footer > .footer"
  ];
  const HIDE_CSS = HIDE_SELECTORS.map((s) => `${s} { display: none !important; }`).join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 布局居中：重置原生左侧留白与定宽主列，结果区单列排布
  // ─────────────────────────────────────────────────────────────────────
  const CENTER_CSS = [
    px(DM, ["#warper", "#container", "#main"],
      "width: 100% !important; max-width: 1080px !important; float: none !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; box-sizing: border-box !important;"),
    px(DM, ["ul.result", "ul.result > li.res-list"],
      "width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 0 !important; list-style: none !important; box-sizing: border-box !important;"),
    // 被折叠器收起的结果条目默认全部展开（引流骨架卡除外）
    px(DM, ["ul.result > li.res-list.referer-news-flow:not(:has([id^=\"mohe-biu\"]))"],
      "display: list-item !important;"),
    // 头部 logo 与右上菜单隐藏后，搜索表单占宽居中
    px(DM, ["#g-hd-nav", "#head"], "width: 100% !important;"),
    px(DM, ["#ai-textarea-form.s_form"],
      "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; max-width: 760px !important; margin: 0 auto !important; padding: 0 12px !important; box-sizing: border-box !important;")
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 响应式：窗口收窄后结果区贴边，去掉限宽；窄屏收紧卡片内边距与字号
  // ─────────────────────────────────────────────────────────────────────
  const RESPONSIVE_CSS = [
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

  // ─────────────────────────────────────────────────────────────────────
  // 主页精简：根路径只保留 logo 与搜索框，隐藏导航 / 热点 / 卡片 / 页脚，白底
  // 选择器均带 data-sx-home 作用域，结果页无此标记，不影响结果页版式
  // ─────────────────────────────────────────────────────────────────────
  const HOME_HIDE = [
    "#header", "#search_ai_greeting", ".search-ai__mode-panels",
    ".search-ai__mode-switch",
    "#search-ai-cards-root", "#footer"
  ];
  const HOME_LAYOUT = [
    "html[data-sx-home] .page-wrap { min-height: 100vh !important; display: flex !important; flex-direction: column !important; justify-content: center !important; align-items: center !important; }",
    "html[data-sx-home] #main { display: flex !important; flex-direction: column !important; align-items: center !important; width: 100% !important; max-width: 800px !important; }",
    "html[data-sx-home] #bd_logo { margin: 0 auto 22px !important; }",
    "html[data-sx-home] #bd_search { width: 100% !important; }",
    "html[data-sx-home] .page-wrap { margin-top: -10vh !important; }",
    "html[data-sx-home] body { overflow: hidden !important; }",
    "html[data-sx-home] .search-ai__panel { max-height: 220px !important; overflow-y: auto !important; overflow-x: hidden !important; scrollbar-width: none !important; }",
    "html[data-sx-home] .search-ai__panel::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }"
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

    // 搜索表单胶囊化，输入框透明，搜索按钮走强调色
    px(T, ["#ai-textarea-form.s_form"],
      "background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 24px !important; box-shadow: var(--sx-shadow) !important;"),
    px(T, ["#ai-textarea-form #ai-input-main", "#ai-textarea-form [class*='ai-input-wrapper']", "#ai-textarea-form .ai-input-box-shadow", "#ai-textarea-form .ai-input-container"],
      "background: transparent !important; background-image: none !important; border: none !important; box-shadow: none !important;"),
    px(T, ["#ai-textarea"],
      "background: transparent !important; border: none !important; color: var(--sx-text) !important;"),
    px(T, [".right-search-button"],
      "border-radius: 999px !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important;"),

    // 频道导航条接入主题色
    px(T, ["#g-hd-tabs a", "#g-hd-tabs a:visited"],
      "color: var(--sx-text) !important; text-decoration: none !important; font-size: 14px !important; font-weight: 400 !important;"),
    px(T, ["#g-hd-tabs"], "font-size: 14px !important;"),
    px(T, ["#g-hd-tabs a:hover"], "color: var(--sx-accent) !important;"),
    px(T, ["#g-hd-tabs li.g-hd-cur a"],
      "color: var(--sx-accent) !important; font-weight: 600 !important;"),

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
    px(T, ["ul.result > li.res-list:has([id^=\"mohe-ai_\"])"],
      "background: color-mix(in srgb, var(--sx-accent) 14%, var(--sx-card)) !important; border: 1px solid color-mix(in srgb, var(--sx-accent) 30%, var(--sx-border)) !important; border-left: 3px solid var(--sx-accent) !important;"),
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
    // 热搜大图卡 + AI日报列表卡：由左右双栏改为单列上下堆叠，去除写死宽度与绝对定位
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

  // ─────────────────────────────────────────────────────────────────────
  // 手机端样式：单列、贴边、字号收敛；桌面那套限宽在手机上不生效
  // ─────────────────────────────────────────────────────────────────────
  const MOBILE_CSS = [
    // 头部 logo 与右上菜单隐藏，表单贴边胶囊
    px(MB, [".g-hd-logo", "#hd-rtools", ".g-header-logo", ".rec-list"], "display: none !important;"),
    px(MB, ["#g-hd-nav", "#head"], "width: 100% !important;"),
    px(MB, ["#ai-textarea-form.s_form"],
      "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 0 12px !important; background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 24px !important; box-shadow: var(--sx-shadow) !important; box-sizing: border-box !important;"),
    px(MB, ["#ai-textarea-form #ai-input-main", "#ai-textarea-form [class*='ai-input-wrapper']", "#ai-textarea-form .ai-input-box-shadow"],
      "background: transparent !important; background-image: none !important; border: none !important; box-shadow: none !important;"),
    px(MB, ["#ai-textarea"], "background: transparent !important; border: none !important; color: var(--sx-text) !important;"),
    px(MB, [".right-search-button"], "border-radius: 999px !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important;"),
    px(MB, [".g-header-nav-wrap"], "display: none !important;"),
    px(MB, [".g-header-search-wrap", "#search-box", ".g-header-search-form-container"], "width: 100% !important; box-sizing: border-box !important;"),
    px(MB, ["form.g-header-search-form"],
      "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; max-width: 100% !important; height: 46px !important; padding: 0 12px !important; background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 24px !important; box-shadow: var(--sx-shadow) !important; box-sizing: border-box !important;"),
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

  // 结果容器选择器，以及专属的商品卡识别链接
  const RESULT_ROOT = { root: "ul.result > li.res-list", video: "", goods: '[id*="mohe-soft"], [id*="softbox"]' };

  function hideRelatedBoards() {
    if (!document.body) return;
    const conf = RESULT_ROOT;
    if (!conf.root) return;
    const cards = document.querySelectorAll(conf.root);
    for (const card of cards) {
      if (card.id === "page") continue;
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
    // 主页不绑定结果页事件，仅渲染主题按钮
    if (IS_HOME_PAGE) { renderSwitcher(); watchBody(); return; }
    hideRelatedBoards();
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
