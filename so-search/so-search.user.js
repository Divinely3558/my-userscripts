// ==UserScript==
// @name         360搜索优化
// @namespace    jason.search.clean
// @version      1.0.2
// @description  360搜索结果页卡片化限宽重排，清理非自然结果、榜单位与相关搜索/为您推荐，头部磨砂玻璃条，含三套可切换主题与移动端适配；仅在本地记住主题选择，不联网、不收集数据
// @tag          搜索
// @tag          界面美化
// @tag          样式调整
// @tag          主题
// @tag          移动端
// @author       jason
// @license      MIT
// @icon         https://gitee.com/Portly6152/my-userscripts/raw/main/so-search/icon.png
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
  // AI 概览卡与卡内元素共用同一个长选择器前缀，抽成常量，避免十几行重复书写
  const AI_CARD = 'ul.result > li.res-list:has([id^="mohe-ai_"])';
  const ai = (suffix) => `${AI_CARD} ${suffix}`;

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
    // 相关搜索 / 为您推荐 类推荐块：桌面 #rs.mod-relation、侧栏 side-relative、移动 .new-rel / .out-rel、结果流内联卡
    "#rs", ".side-relative", "#side-relative",
    ".new-rel", ".g-card.out-rel", ".out-rel", ".inline-recommend",
    ".mso-guide", "#so-pdr-guide",
    // 新版搜索建议弹层里的「相关搜索」侧栏（.ai-suggest-side-panel 内只有这一块）
    ".ai-suggest-side-panel", ".related-search-panel", ".related-search-title",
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
    // 头部 logo 与右上菜单隐藏后，搜索表单占宽居中；#head 定位为图标的锚点容器
    px(DM, ["#g-hd-nav", "#head"], "width: 100% !important; position: relative !important;"),
    px(DM, ["#ai-textarea-form.s_form"],
      "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; max-width: min(960px, 94vw) !important; margin: 0 auto !important; padding: 0 12px !important; box-sizing: border-box !important;")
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
    "#search-ai-cards-root", "#footer",
    // 联想面板里的「今日热搜」榜（历史记录部分保留）
    ".search-ai__hot-wrapper", ".search-ai__hot-header", ".search-ai__hot-list",
    // 输入框内轮播的热词提示（"360小游戏"之类），去掉后露出默认占位
    ".search-ai__web-placeholder"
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
  --sx-bar-h: 108px;
}`,
    `${T}[data-sx-theme="minimal"] {
  --sx-page-bg: #ffffff; --sx-card: #ffffff; --sx-border: #e7e9ef;
  --sx-title: #14161c; --sx-text: #3f4550; --sx-meta: #8b919d; --sx-accent: #0f766e;
  --sx-shadow: 0 1px 3px rgba(15,23,42,0.06); --sx-shadow-hover: 0 12px 30px rgba(15,23,42,0.12);
  --sx-glass-bar: rgba(255,255,255,0.62); --sx-glass-pill: rgba(255,255,255,0.30);
  --sx-glass-border: rgba(255,255,255,0.70); --sx-glass-hi: rgba(255,255,255,0.90);
  --sx-glass-line: rgba(15,23,42,0.07); --sx-glass-shadow: rgba(15,23,42,0.06);
  --sx-glass-blur: 18px; --sx-glass-sat: 170%;
}`,
    `${T}[data-sx-theme="glass"] {
  --sx-page-bg: linear-gradient(160deg, #eef4ff 0%, #f7f2ff 45%, #eafaf7 100%);
  --sx-card: rgba(255,255,255,0.62); --sx-border: rgba(255,255,255,0.75);
  --sx-title: #10233d; --sx-text: #38495f; --sx-meta: #5d6d82; --sx-accent: #0369a1;
  --sx-shadow: 0 10px 30px rgba(2,32,71,0.08); --sx-shadow-hover: 0 18px 44px rgba(2,32,71,0.16);
  --sx-glass-bar: rgba(255,255,255,0.50); --sx-glass-pill: rgba(255,255,255,0.34);
  --sx-glass-border: rgba(255,255,255,0.80); --sx-glass-hi: rgba(255,255,255,0.92);
  --sx-glass-line: rgba(2,32,71,0.08); --sx-glass-shadow: rgba(2,32,71,0.08);
  --sx-glass-blur: 22px; --sx-glass-sat: 185%;
}`,
    `${T}[data-sx-theme="paper"] {
  --sx-page-bg: #f6f1e7; --sx-card: #fffdf7; --sx-border: #e4dac6;
  --sx-title: #2b2622; --sx-text: #4a423a; --sx-meta: #8a7d69; --sx-accent: #9c3d2e;
  --sx-shadow: 0 2px 0 rgba(88,66,40,0.05); --sx-shadow-hover: 0 12px 26px rgba(88,66,40,0.14);
  --sx-font-display: "Source Han Serif SC", "Noto Serif SC", "Songti SC", SimSun, serif;
  --sx-glass-bar: rgba(246,241,231,0.66); --sx-glass-pill: rgba(255,253,247,0.42);
  --sx-glass-border: rgba(255,255,255,0.78); --sx-glass-hi: rgba(255,253,247,0.92);
  --sx-glass-line: rgba(88,66,40,0.10); --sx-glass-shadow: rgba(88,66,40,0.08);
  --sx-glass-blur: 18px; --sx-glass-sat: 150%;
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
    // 卡片圆角之外，也不吃主题；整块收掉，由脚本在列表底部贴「清理历史」（同百度脚本做法）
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

    // 页脚分页：原生给 #footer 铺了一层 #f5f5f5 灰底，和主题底色有色差；改成透明并与内容列同宽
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
    px(T, [ai('.g-card-layout')],
      "width: 100% !important; max-width: 100% !important; min-width: 0 !important; margin: 0 !important; padding: 0 !important; background: transparent !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; box-sizing: border-box !important;"),
    px(T, [ai('[class*="mhMain"]')], "margin-right: 0 !important; padding-right: 0 !important;"),
    px(T, [ai('.aibox-markdown')], "color: var(--sx-text) !important;"),
    px(T, [ai('.aibox-markdown hr')],
      "border: 0 !important; border-top: 1px solid var(--sx-border) !important; margin: 14px 0 !important;"),
    // 卡内小块（参考链接卡 / 软文卡 / 视频卡 / 小标题）去掉写死的 #fff、#f5f5f5、#0028780f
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
    px(T, [ai('[class*="followUpHeadText"]')], "color: var(--sx-text) !important;"),    px(T, ["ul.result h3.res-title", "ul.result h3.res-title a"],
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

  // 主页只注入精简规则，结果页整套布局 / 主题 / 移动端规则不套用到主页原生结构
  const CSS_TEXT = IS_HOME_PAGE
    ? HOME_CSS
    : [HIDE_CSS, CENTER_CSS, THEME_CSS, MOBILE_CSS, RESPONSIVE_CSS].join("\n");

  // 优先用 constructable stylesheet：它挂在 document 上，页面重建 DOM 也清不掉。
  // 只注入一次——原先每次调用都往 adoptedStyleSheets 追加一张新表，同一套 CSS 会叠三份。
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
  }  // 主题：三套亮色，右下角浮动按钮循环切换，选择结果持久化到脚本存储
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
  // 通用：按文本判定隐藏相关榜单 / 视频聚合 / 商品聚合卡（与结果卡同 class）
  // ─────────────────────────────────────────────────────────────────────
  const BOARD_TITLE_RE = /(大家还在搜|相关搜索|相关推荐|热搜榜|排行榜|热门搜索|你觉得满意吗|满意度)/;
  const VIDEO_AGG_RE = /(视频大全|视频合集|高清在线观看)/;
  const GOODS_CARD_RE = /(全网热卖|商品大全|京东自营|天猫旗舰|淘宝精选|百亿补贴|爱采购|批发厂家|价格仅作参考|商家官网为准)/;

  // 结果卡容器与「商品聚合」识别链接
  const RESULT_CARD = "ul.result > li.res-list";
  const GOODS_AGG = '[id*="mohe-soft"], [id*="softbox"]';

  // 同一张卡只判定一次：翻页后是全新节点，仍会重新判定
  const decidedCards = new WeakSet();

  function hideRelatedBoards() {
    if (!document.body) return;
    for (const card of document.querySelectorAll(RESULT_CARD)) {
      if (card.id === "page" || decidedCards.has(card)) continue;
      decidedCards.add(card);
      const heading = card.querySelector("h2, h3, [class*='title_']");
      const headText = (heading ? heading.textContent : "").trim().slice(0, 24);
      const bodyText = card.textContent.trim().slice(0, 24);
      const hit =
        BOARD_TITLE_RE.test(headText) || BOARD_TITLE_RE.test(bodyText) ||
        VIDEO_AGG_RE.test(headText) || VIDEO_AGG_RE.test(bodyText) ||
        !!card.querySelector(GOODS_AGG) ||
        GOODS_CARD_RE.test(headText) || GOODS_CARD_RE.test(bodyText);
      if (hit) card.style.setProperty("display", "none", "important");
    }
  }  // 观察器：翻页后结果整块替换，监听整个 body 并防抖兜底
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

  /** 主页输入框默认占位文案；站点原本用叠加层轮播热词，占位属性是空的 */
  const HOME_PLACEHOLDER = "开始探索";
  function syncHomePlaceholder() {
    if (!IS_HOME_PAGE) return;
    const ta = document.getElementById("search-ai-textarea");
    if (ta && ta.placeholder !== HOME_PLACEHOLDER) ta.placeholder = HOME_PLACEHOLDER;
  }

  // ─────────────────────────────────────────────────────────────────────
  // 结果页搜索历史：原生在历史模式（输入框为空且有记录）才渲染「清空历史」，
  // 参照百度脚本改成列表内右下角的「清理历史」，点击直接清空并收起面板。
  // 没有历史时原生根本不渲染入口，脚本也就不贴，避免出现点了没内容的空条目。
  // ─────────────────────────────────────────────────────────────────────
  const HIS_DEL_NATIVE = ".ai-suggest-footer .ai-suggest-delete-all";
  const HIS_ENTRY_SELF = ".sx-clear-his";
  const HIS_TEXT_NEW = "清理历史";
  const HIS_CLEARED_ATTR = "data-sx-his-cleared";
  const SUG_EMPTY_ATTR = "data-sx-sug-empty";
  const HISTORY_STORAGE_KEY = "sosug";

  /** 输入框空 / 有字的状态挂在 html 上，CSS 据此决定弹层展示哪些条目 */
  function syncSugState() {
    if (IS_HOME_PAGE || !document.documentElement) return;
    const box = document.getElementById("ai-textarea");
    const isEmpty = !box || box.value.trim() === "";
    if (isEmpty) document.documentElement.setAttribute(SUG_EMPTY_ATTR, "1");
    else document.documentElement.removeAttribute(SUG_EMPTY_ATTR);
    syncHistoryEntry(isEmpty);
  }

  /** 把入口贴在联想列表底部；只有「输入框为空 + 真有历史条目」时才贴 */
  function syncHistoryEntry(isEmpty) {
    if (IS_HOME_PAGE || !document.body) return;
    const own = document.querySelector(HIS_ENTRY_SELF);
    const list = document.querySelector(".ai-suggest-list");
    const nativeDel = document.querySelector(HIS_DEL_NATIVE);
    const hasHistory = !!(list && list.querySelector(".ai-suggest-item.history-suggest"));
    if (!isEmpty || !list || !nativeDel || !hasHistory) {
      if (own) own.remove();
      return;
    }
    if (own && own.parentElement === list) return;
    if (own) own.remove();
    const link = document.createElement("span");
    link.className = HIS_ENTRY_SELF.slice(1);
    link.textContent = HIS_TEXT_NEW;
    link.setAttribute("title", "清理搜索历史");
    list.appendChild(link);
  }

  /** 清空历史：优先借站点的原生入口（它会清 localStorage 并刷新列表），成功后收起面板 */
  function clearHistory(e) {
    const link = e.target && e.target.closest && e.target.closest(HIS_ENTRY_SELF);
    if (!link) return;
    e.preventDefault();
    e.stopPropagation();
    const nativeDel = document.querySelector(HIS_DEL_NATIVE);
    if (nativeDel) nativeDel.click();
    try { localStorage.removeItem(HISTORY_STORAGE_KEY); } catch (err) { /* 存储不可用时忽略 */ }
    Array.prototype.forEach.call(document.querySelectorAll(".ai-suggest-item.history-suggest"), function (node) { node.remove(); });
    link.remove();
    if (document.querySelector("#ai-textarea")) document.querySelector("#ai-textarea").blur();
    document.documentElement.setAttribute(HIS_CLEARED_ATTR, "1");
    showSxToast("已清理搜索历史");
  }

  /** 再次点输入框 / 打字时摘掉收起标记，把弹层交还站点 */
  function releaseClearedPanel(e) {
    const target = e.target;
    if (!target || typeof target.closest !== "function") return;
    if (target.closest("#ai-textarea")) document.documentElement.removeAttribute(HIS_CLEARED_ATTR);
  }

  /** 轻提示：清理后给个反馈，避免面板收起后看不出结果 */
  function showSxToast(text) {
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

  document.addEventListener("click", clearHistory, true);
  document.addEventListener("pointerdown", releaseClearedPanel, true);
  // 输入框从有字变空（含清空、删字、切换查询）时立刻重算弹层展示
  document.addEventListener("input", syncSugState, true);
  document.addEventListener("focusin", syncSugState, true);
  document.addEventListener("keyup", syncSugState, true);

  function refreshPageExtras() {
    // 主页不绑定结果页事件，仅渲染主题按钮
    if (IS_HOME_PAGE) { syncHomePlaceholder(); renderSwitcher(); watchBody(); return; }
    hideRelatedBoards();
    syncSugState();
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
