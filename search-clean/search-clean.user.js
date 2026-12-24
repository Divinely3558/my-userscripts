// ==UserScript==
// @name         搜索优化
// @namespace    jason.search.clean
// @version      4.3.20
// @description  搜索结果页卡片化限宽重排，清理非自然结果与榜单位，含三套可切换主题与移动端适配；仅在本地记住主题选择，不联网、不收集数据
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
  // 站点分流：按域名特征判定当前站点，后续接入新站点只需在分流函数与
  // 规则分组里追加。内部代号不含站点品牌名。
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

  // 主页判定：三站根路径视为主页（结果页 /s、/search 等路径不算主页），主页走精简规则
  const IS_HOME_PAGE = ENGINE !== "default" &&
    /^\/(index\.(html|htm))?$/i.test(location.pathname);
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
  // 各站点隐藏清单：只改样式、不移除节点。页面脚本会按 id/节点引用容器，
  // 直接 remove 会让它抛异常，进而拖垮挂在 document 上的委托事件。
  // ─────────────────────────────────────────────────────────────────────
  const HIDE_BY_ENGINE = {
    A: [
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
    ],
    B: [
      "#b_context", "#dsdsd99mmmjj7760011", "#b_footer", "#b_footerItems", "#CntFtr",
      "nav.b_scopebar",
      "#b_a11y_feedback", "#b_skip_to_content", "#id_h", "#est_switch_keepH", "#OverlayIFrame",
      ".OverlayIFrame", "#b_TriviaOverlay",
      // 非结果标识块（class 带哈希 / 前缀匹配兜底）
      ".b_ad", ".b_adElement", ".b_adCard", ".b_ads", "[data-ad]", '[class*="ad_card"]',
      "li.b_msg.b_canvas", "li.b_vidAns", "li.b_imgansacf",
      ".cht_cit_root", ".md_citlink", ".cht_actions",
      "#b_pole", "#tob_container", "#b_tween", "#b_tween_searchResults",
      "#b_results > li.b_ans:not(.b_mop)",
      // 建议面板内的相关词组块与底部反馈入口
      "#sa_requery", ".sa_ease_rr", "#sb_fdb", ".sa_fd"
    ],
    C: [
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
    ],
    default: []
  };
  const HIDE_SELECTORS = HIDE_BY_ENGINE[ENGINE] || [];
  const HIDE_CSS = HIDE_SELECTORS.map((s) => `${s} { display: none !important; }`).join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 布局居中：各站点主容器限宽 1080px 居中，结果区单列排布
  // ─────────────────────────────────────────────────────────────────────
  const CENTER_CSS = [
    // 站点 A 容器限宽居中
    px(DM, [".wrapper_wrapper", "#container", "#content_left"],
      "width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important;"),
    px(DM, ["#content_left > div"],
      "break-inside: avoid !important; page-break-inside: avoid !important; width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    px(DM, ["#page, #page_wrapper"],
      "display: block !important; visibility: visible !important; float: none !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; text-align: center !important;"),
    px(DM, ["#page > div"],
      "display: flex !important; justify-content: center !important; align-items: center !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important;"),
    "#head .s_form { margin-left: auto !important; margin-right: auto !important; }",
    // 站点 B 容器限宽居中
    px(DM, ["body", "#b_header", "#b_content"], "min-width: 0 !important;"),
    px(DM, ["#b_header", "#b_content"],
      "width: auto !important; max-width: 1080px !important; margin-left: auto !important; margin-right: auto !important;"),
    `${DM} #b_header { text-align: center !important; }`,
    `${DM} #sb_form { text-align: left !important; }`,
    `${DM} #b_content { padding-left: 0 !important; box-sizing: border-box !important; }`,
    px(DM, ["main", "#b_results"], "width: 100% !important; max-width: 100% !important;"),
    `${DM} .b_scopebar { max-width: 100% !important; margin-left: 0 !important; }`,
    `${DM} #sb_form { max-width: 760px !important; }`,
    // 站点 B：搜索框去 logo，压成紧凑单行，麦克风与版本切换排到右侧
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
    // 站点 B：建议下拉保持绝对定位并占满搜索框宽度，避免被 flex 压成竖排
    `${DM}, ${DM} body { overflow-x: clip !important; }`,
    `${DM} #b_header { position: static !important; padding-top: 52px !important; }`,
    `${DM} #sb_form { position: fixed !important; top: 0 !important; left: 50% !important; transform: translateX(-50%) !important; width: 100% !important; max-width: 760px !important; z-index: 200 !important; }`,
    `${DM} .b_searchboxForm { position: relative !important; }`,
    `${DM} #sw_as { position: absolute !important; left: 0 !important; top: 100% !important; margin-left: 0 !important; margin-right: 0 !important; margin-top: 4px !important; width: 100% !important; min-width: 280px !important; z-index: 2147483646 !important; }`,
    px(DM, ["#sw_as .sa_as", "#sa_ul", "#sa_sse_block"], "position: relative !important; width: 100% !important; min-width: 0 !important; display: block !important;"),
    // 站点 B：建议面板与结果卡片统一为主题卡片风格，历史/建议/相关搜索对齐配色
    `${DM} #sw_as .sa_as { background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: var(--sx-radius) !important; box-shadow: var(--sx-shadow) !important; }`,
    px(DM, ["#sw_as .sa_sg"], "border-radius: 10px !important;"),
    px(DM, ["#sw_as .sa_sg .sa_tm", "#sw_as .sa_sg .sa_tmHS"], "color: var(--sx-text) !important;"),
    px(DM, ["#sw_as .sa_sg_historyicon", "#sw_as .sa_sg_searchicon"], "background: var(--sx-meta) !important;"),
    `${DM} .asSectionHeading { white-space: nowrap !important; width: auto !important; }`,
    // 站点 C 容器限宽居中：重置原生左侧留白与定宽主列
    px(DM, ["#warper", "#container", "#main"],
      "width: 100% !important; max-width: 1080px !important; float: none !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; box-sizing: border-box !important;"),
    px(DM, ["ul.result", "ul.result > li.res-list"],
      "width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 0 !important; list-style: none !important; box-sizing: border-box !important;"),
    // 站点 C：被折叠器收起的结果条目默认全部展开（引流骨架卡除外）
    px(DM, ["ul.result > li.res-list.referer-news-flow:not(:has([id^=\"mohe-biu\"]))"],
      "display: list-item !important;"),
    // 站点 C：头部 logo 与右上菜单隐藏后，搜索表单占宽居中
    px(DM, ["#g-hd-nav", "#head"], "width: 100% !important;"),
    // 站点 A：头部贴顶，去掉顶边外边距，避免最上方露出一条空白
    px(DM, ["#head"], "margin: 0 auto 0 !important;"),
    px(DM, ["#ai-textarea-form.s_form"],
      "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; max-width: 760px !important; margin: 0 auto !important; padding: 0 12px !important; box-sizing: border-box !important;")
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 响应式：窗口收窄后结果区贴边，去掉限宽；窄屏收紧卡片内边距与字号
  // ─────────────────────────────────────────────────────────────────────
  const RESPONSIVE_CSS = [
    "@media (max-width: 1100px) {",
    `  ${DM}, ${DM} body { overflow-x: hidden !important; }`,
    px(DM, ["body", "#wrapper", ".wrapper_wrapper", ".head_wrapper", ".s_form", ".s_form_wrapper",
      "#container", "#content_left", "#b_content", "main", "#b_results", "#main", "ul.result"],
      "width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    px(DM, ["#content_left > div", "#sb_form", ".b_searchboxForm", "#b_results > li.b_algo", "#b_results > li.b_ans.b_mop", "ul.result > li.res-list"],
      "width: 100% !important; min-width: 0 !important; box-sizing: border-box !important;"),
    "}",
    "@media (max-width: 640px) {",
    px(DM, ["#content_left > div", "#b_results > li.b_algo", "ul.result > li.res-list"], "padding: 15px 16px !important; margin-bottom: 12px !important;"),
    px(DM, ["#content_left", "#b_results"], "font-size: 14px !important;"),
    "}"
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 主页精简：三站根路径只保留 logo 与搜索框，隐藏导航 / 热点 / 卡片 / 页脚，白底
  // 选择器均带 data-sx-home 作用域，结果页无此标记，不影响结果页版式
  // ─────────────────────────────────────────────────────────────────────
  const HOME_HIDE = {
    A: [
      "#s_top_wrap", ".s_top_container", "#s_tab",
      "#s-hotsearch-wrapper", "#chat-input-extension",
      "#s_side_wrapper", "#bottom_layer",
      // 文心助手推荐气泡（搜索框下方引导卡）
      "#s_wrap .panel-list", "a[class*=\"guide-container\"]",
      // 热搜入口菜单与常用卡片（含 manCard 热搜榜单行）
      "#s_main", "#s_mancard_main", "#s-main-card-wrapper"
    ],
    B: [
      "nav.scope_cont", "#id_container", "#est_switch",
      "#tobPrompt.new", "#sb_feedback_floating",
      ".hp_media_container", ".shaders", ".hp_top_cover_container",
      "#vert_iotd", "#vert_images", "#vert_otd", "#vs_default",
      ".moduleCont", ".bottom_row.widget"
    ],
    C: [
      "#header", "#search_ai_greeting", ".search-ai__mode-panels",
      ".search-ai__mode-switch",
      "#search-ai-cards-root", "#footer"
    ],
    default: []
  };
  const HOME_LAYOUT = {
    A: [
      "html[data-sx-home] #head { min-height: 100vh !important; display: flex !important; flex-direction: column !important; justify-content: center !important; align-items: center !important; }",
      "html[data-sx-home] #head_wrapper { display: flex !important; flex-direction: column !important; align-items: center !important; width: 100% !important; max-width: 760px !important; }",
      "html[data-sx-home] #lg { margin: 0 auto 22px !important; }",
      "html[data-sx-home] #main-wrapper { width: 100% !important; }",
      "html[data-sx-home] #head { margin-top: -10vh !important; }",
      "html[data-sx-home] body { overflow: hidden !important; }",
      "html[data-sx-home] #chat-input-panel { max-height: 250px !important; overflow-y: auto !important; overflow-x: hidden !important; scrollbar-width: none !important; }",
      "html[data-sx-home] #chat-input-panel::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }"
    ],
    B: [
      "html[data-sx-home] body { min-height: 100vh !important; display: flex !important; flex-direction: column !important; justify-content: center !important; align-items: center !important; }",
      "html[data-sx-home] .hp_body_ssrshell, html[data-sx-home] #hp_app, html[data-sx-home] .hp_body, html[data-sx-home] .hp_cont { min-height: 0 !important; height: auto !important; }",
      "html[data-sx-home] #hdr { position: relative !important; top: auto !important; display: block !important; margin: 0 0 40px !important; }",
      "html[data-sx-home] #hdr .head_cont { margin: 0 !important; display: flex !important; justify-content: center !important; width: 100% !important; }",
      "html[data-sx-home] .logo_cont { display: inline-flex !important; align-items: center !important; gap: 16px !important; width: auto !important; height: auto !important; }",
      "html[data-sx-home] .logo_cont .logo { position: static !important; width: 56px !important; height: 56px !important; }",
      "html[data-sx-home] .sx-brand-name { font-size: 36px !important; font-weight: 700 !important; color: #1a1a1a !important; letter-spacing: .04em !important; line-height: 1 !important; }",
      "html[data-sx-home] .sbox_cn { position: relative !important; top: auto !important; }",
      "html[data-sx-home] #hp_app, html[data-sx-home] .hp_body_ssrshell { width: 100% !important; }",
      "html[data-sx-home] #sb_form { width: 100% !important; max-width: min(820px, 88vw) !important; height: 64px !important; border: 1.5px solid transparent !important; border-radius: 22px !important; background: linear-gradient(#fff,#fff) padding-box, linear-gradient(90deg,#4b8dff 0%,#7a6cff 55%,#a35cff 100%) border-box !important; box-shadow: 0 1px 2px rgba(20,40,90,.04) !important; display: inline-flex !important; align-items: center !important; padding: 0 10px 0 20px !important; }",
      "html[data-sx-home] #sb_form:focus-within { box-shadow: 0 8px 26px -8px rgba(94,118,255,.38) !important; }",
      "html[data-sx-home] #sb_form_c { flex: 1 1 auto !important; min-width: 0 !important; height: 100% !important; }",
      "html[data-sx-home] #sb_form_q { width: 100% !important; height: 100% !important; font-size: 16px !important; background: transparent !important; border: none !important; outline: none !important; }",
      "html[data-sx-home] #search_icon { height: 44px !important; min-height: 44px !important; min-width: 96px !important; margin-left: 6px !important; padding: 0 18px !important; border-radius: 14px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; flex: 0 0 auto !important; background: linear-gradient(90deg,#5b9bff 0%,#9b4dff 100%) !important; color: #fff !important; font-size: 16px !important; font-weight: 600 !important; letter-spacing: .06em !important; box-shadow: 0 6px 16px -8px rgba(140,80,255,.7) !important; }",
      "html[data-sx-home] #search_icon svg { display: none !important; }",
      "html[data-sx-home] .mic_cont { width: 36px !important; height: 36px !important; min-height: 36px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; flex: 0 0 auto !important; background: transparent !important; border-radius: 50% !important; }",
      "html[data-sx-home] .mic_cont svg { width: 20px !important; height: 20px !important; }",
      "html[data-sx-home] .hp_focus_overlay, html[data-sx-home] .dimmer { background: transparent !important; background-image: none !important; }",
      "html[data-sx-home] body { overflow: hidden !important; margin-top: -10vh !important; }",
      "html[data-sx-home] .sa_as { max-height: 250px !important; overflow-y: auto !important; overflow-x: hidden !important; scrollbar-width: none !important; }",
      "html[data-sx-home] #sw_as { width: 100% !important; left: 0 !important; right: auto !important; margin-left: 0 !important; transform: none !important; }",
      "html[data-sx-home] #sa_rpane { display: none !important; }",
      "html[data-sx-home] .sa_as::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }"
    ],
    C: [
      "html[data-sx-home] .page-wrap { min-height: 100vh !important; display: flex !important; flex-direction: column !important; justify-content: center !important; align-items: center !important; }",
      "html[data-sx-home] #main { display: flex !important; flex-direction: column !important; align-items: center !important; width: 100% !important; max-width: 800px !important; }",
      "html[data-sx-home] #bd_logo { margin: 0 auto 22px !important; }",
      "html[data-sx-home] #bd_search { width: 100% !important; }",
      "html[data-sx-home] .page-wrap { margin-top: -10vh !important; }",
      "html[data-sx-home] body { overflow: hidden !important; }",
      "html[data-sx-home] .search-ai__panel { max-height: 220px !important; overflow-y: auto !important; overflow-x: hidden !important; scrollbar-width: none !important; }",
      "html[data-sx-home] .search-ai__panel::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }"
    ],
    default: []
  };
  const HOME_CSS = [
    "html[data-sx-home], html[data-sx-home] body { background: #ffffff !important; background-image: none !important; }",
    "html[data-sx-home] .hp_body, html[data-sx-home] #hp_app, html[data-sx-home] .hp_body_ssrshell, html[data-sx-home] .hp_cont { background: #ffffff !important; background-image: none !important; }",
    (HOME_HIDE[ENGINE] || []).map((s) => `html[data-sx-home] ${s} { display: none !important; }`).join("\n"),
    (HOME_LAYOUT[ENGINE] || []).join("\n")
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

    // 站点 A 顶部搜索栏
    px(T, ["#head"],
      "background: var(--sx-bar) !important; -webkit-backdrop-filter: blur(16px) saturate(1.25) !important; backdrop-filter: blur(16px) saturate(1.25) !important; border-bottom: 1px solid var(--sx-border) !important; padding: 12px 0 !important;"),
    `${T} #head .s_form { max-width: 760px !important; }`,
    px(T, ["#head input[type=\"text\"]", "#head input:not([type])", "#head .s_ipt_wr"],
      "border-radius: 999px !important; border: 1px solid var(--sx-border) !important; background: var(--sx-card) !important; color: var(--sx-text) !important; box-shadow: var(--sx-shadow) !important;"),
    px(T, ["#head input[type=\"text\"]:focus", "#head input:not([type]):focus"], "border-color: var(--sx-accent) !important;"),
    px(T, ["#head .s_btn", "#head button"],
      "border-radius: 999px !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important;"),
    // 站点 B：外层头部透明化，只保留中间搜索框胶囊
    px(T, ["#b_header"],
      "background: transparent !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; border-bottom: none !important;"),
    px(T, ["#sb_form input[type=\"text\"]", "#sb_form input:not([type])"],
      "border-radius: 999px !important; border: 1px solid var(--sx-border) !important; background: var(--sx-card) !important; color: var(--sx-text) !important; box-shadow: var(--sx-shadow) !important;"),
    px(T, ["#sb_form input[type=\"text\"]:focus", "#sb_form input:not([type]):focus"], "border-color: var(--sx-accent) !important;"),
    // 站点 C：搜索表单胶囊化，输入框透明，搜索按钮走强调色
    px(T, ["#ai-textarea-form.s_form"],
      "background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 24px !important; box-shadow: var(--sx-shadow) !important;"),
    px(T, ["#ai-textarea-form #ai-input-main", "#ai-textarea-form [class*='ai-input-wrapper']", "#ai-textarea-form .ai-input-box-shadow", "#ai-textarea-form .ai-input-container"],
      "background: transparent !important; background-image: none !important; border: none !important; box-shadow: none !important;"),
    px(T, ["#ai-textarea"],
      "background: transparent !important; border: none !important; color: var(--sx-text) !important;"),
    px(T, [".right-search-button"],
      "border-radius: 999px !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important;"),

    // 频道导航条接入主题色
    px(T, [".result-molecule a", ".s_tab a", ".s_nav a", "nav.b_scopebar a", "nav.b_scopebar a:visited",
      "#g-hd-tabs a", "#g-hd-tabs a:visited"],
      "color: var(--sx-text) !important; text-decoration: none !important; font-size: 14px !important; font-weight: 400 !important;"),
    px(T, [".s_tab", "nav.b_scopebar", "#g-hd-tabs"], "font-size: 14px !important;"),
    px(T, [".result-molecule a:hover", ".s_tab a:hover", ".s_nav a:hover", "nav.b_scopebar a:hover", "#g-hd-tabs a:hover"], "color: var(--sx-accent) !important;"),
    px(T, [".result-molecule a.active", ".result-molecule a.cur", ".result-molecule a.this", ".s_tab a.active",
      ".s_tab a.cur", "nav.b_scopebar a.active", "nav.b_scopebar a.sb_act", "nav.b_scopebar a[aria-selected=\"true\"]",
      "#g-hd-tabs li.g-hd-cur a"],
      "color: var(--sx-accent) !important; font-weight: 600 !important;"),

    // 结果列表：卡片化 + 宽松排版
    px(T, ["#content_left", "#results", "#b_results"],
      "font-family: var(--sx-font) !important; font-size: 15px !important; line-height: 1.9 !important; color: var(--sx-text) !important;"),
    px(T, ["#content_left > div", "#results > div", ".c-result", "#b_results > li.b_algo",
      "#b_results > li.b_ans.b_mop", ".cht_container", "ul.result > li.res-list"],
      `background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: var(--sx-radius) !important;
  /* 兜底：原生懒加载可能给结果卡设 visibility:hidden，强制可见避免整列空白 */
  visibility: visible !important; box-shadow: var(--sx-shadow) !important;
  -webkit-backdrop-filter: blur(12px) !important; backdrop-filter: blur(12px) !important;
  padding: 20px 22px !important; margin-bottom: var(--sx-gap) !important; width: 100% !important; max-width: 100% !important;
  box-sizing: border-box !important; overflow: hidden !important; transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease !important;`),
    px(T, ["#content_left > div:hover", "#results > div:hover", "#b_results > li.b_algo:hover", "ul.result > li.res-list:hover"],
      "transform: translateY(-2px) !important; box-shadow: var(--sx-shadow-hover) !important; border-color: var(--sx-accent) !important;"),
    // AI 概览卡：强调色浅底 + 左侧强调条，与普通结果卡拉开明显色阶
    px(T, [".cht_container", "ul.result > li.res-list:has([id^=\"mohe-ai_\"])"],
      "background: color-mix(in srgb, var(--sx-accent) 14%, var(--sx-card)) !important; border: 1px solid color-mix(in srgb, var(--sx-accent) 30%, var(--sx-border)) !important; border-left: 3px solid var(--sx-accent) !important;"),
    px(T, ["#content_left h3", "#content_left h3 a", "#results h3", "#results h3 a", ".c-result h3", ".c-result h3 a",
      "#b_results li.b_algo h2", "#b_results li.b_algo h2 a", "#b_results li.b_algo h2 a:visited",
      "ul.result h3.res-title", "ul.result h3.res-title a"],
      "font-family: var(--sx-font-display) !important; font-size: 19px !important; line-height: 1.55 !important; font-weight: 700 !important; letter-spacing: 0.01em !important; margin-bottom: 10px !important; color: var(--sx-title) !important; text-decoration: none !important;"),
    `${T} #b_results h2 strong { color: var(--sx-title) !important; }`,
    px(T, ["#content_left h3 a:hover", "#results h3 a:hover", "#b_results h2 a:hover", "#b_results h2 a:visited:hover", "ul.result h3.res-title a:hover"], "color: var(--sx-accent) !important;"),
    // 摘要：正文色、宽松行高，与标题拉开层级
    px(T, ["#content_left .c-abstract", "#content_left [class*=\"abstract\"]", "#content_left [class*=\"summary-gap\"]",
      "#content_left [class*=\"content-right\"]", "#content_left [class*=\"desc\"]",
      "#b_results .b_caption", "#b_results [class*=\"abstract\"]", "#b_results [class*=\"desc\"]",
      ".res-list-summary", ".res-comm-con"],
      "color: var(--sx-text) !important; font-size: 14.5px !important; line-height: 1.85 !important; margin-top: 6px !important;"),
    // 来源 / 域名 / 时间：弱化小字
    px(T, ["#content_left .c-row", "#content_left .cosc-card-footer", "#content_left [class*=\"source_\"]",
      "#content_left [class*=\"prefix-time\"]", "#content_left [class*=\"color-text-minor\"]",
      "#b_results .b_attribution", "#b_results cite", "#b_results .b_path",
      ".g-linkinfo", ".g-linkinfo cite"],
      "color: var(--sx-meta) !important; font-size: 12.5px !important;"),
    px(T, ["#b_results .b_caption strong", "#b_results [class*=\"abstract\"] strong"], "color: var(--sx-text) !important;"),
    px(T, ["#content_left em", "#results em", "#b_results em", "ul.result em", ".g-card.res-list em"],
      "color: var(--sx-accent) !important; font-style: normal !important; font-weight: 600 !important;"),
    px(T, ["#content_left a", "#results a", "#b_results li.b_algo a", "#b_results li.b_algo a:visited",
      "ul.result li.res-list a", "ul.result li.res-list a:visited"], "color: var(--sx-accent) !important;"),
    px(T, ["#content_left a:hover", "#results a:hover", "#b_results li.b_algo a:hover", "ul.result li.res-list a:hover"],
      "text-decoration: underline !important; text-underline-offset: 3px !important;"),
    // 卡片内图片统一圆角，避免直角贴图突兀
    px(T, ["#content_left img", "#results img", "#b_results img", ".g-img-wrap img"], "border-radius: 10px !important;"),
    // 站点 C：聚合卡兜底限宽，避免内部写死宽度撑出主列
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
    px(T, ["#mohe-news_ainews .mh-news-image"], "height: auto !important;"),

    // 右侧栏
    px(T, ["#rs", ".rs-wrapper", "#right", "#content_right"],
      "background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: var(--sx-radius) !important; box-shadow: var(--sx-shadow) !important; padding: 18px !important;"),

    // 页码条：圆形页码
    px(`${T}:not([data-sx-mobile])`, ["#page a", "#page span", "#page strong", ".b_pag a", ".b_pag span", ".b_pag strong"],
      `display: inline-flex !important; align-items: center !important; justify-content: center; width: 36px !important; height: 36px !important; min-width: 36px !important; padding: 0 !important; box-sizing: border-box !important; margin: 0 5px !important; border-radius: 50% !important; border: 1px solid var(--sx-border) !important; background: var(--sx-card) !important; color: var(--sx-text) !important; font-size: 14px !important; line-height: 1 !important; text-decoration: none !important; transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease !important;`),
    px(`${T}:not([data-sx-mobile])`, ["#page a:hover", "#page strong", "#page .cur", ".b_pag a:hover", ".b_pag strong", ".b_pag .sb_pagS"],
      "background: var(--sx-accent) !important; border-color: var(--sx-accent) !important; color: #ffffff !important; transform: translateY(-1px) !important;"),
    px(`${T}:not([data-sx-mobile])`, [".b_pag .sw_next", ".b_pag .sw_prev"],
      "display: inline-flex !important; align-items: center !important; justify-content: center !important; width: 100% !important; height: 100% !important; background: none !important; border: none !important;"),
    // bing 上下页原生 ::after 箭头图标会盖住符号，隐藏该伪元素
    px(T, [".b_pag .sb_pagN::after", ".b_pag .sb_pagP::after"],
      "content: none !important; display: none !important;"),
    // bing 上一页锚点原生 b_roths 类带 180° 旋转（原为翻转箭头图标用），改用文字符号后需取消，否则 < 被翻成 >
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

  // ─────────────────────────────────────────────────────────────────────
  // 手机端样式：单列、贴边、字号收敛；桌面那套限宽在手机上不生效
  // ─────────────────────────────────────────────────────────────────────
  const MOBILE_CSS = [
    px(MB, ["body"], "-webkit-text-size-adjust: 100% !important;"),

    // 站点 A：强制单列，覆盖页面自带的任何多列规则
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
    // 站点 A：去掉顶部 logo 与底部搜索框；顶部搜索表单保留并胶囊化
    px(MB, ["#logo", ".se-logo", '[class*="se-logo"]', ".se-common-header", "#index-bar", ".se-header",
      "#page-bottom", ".se-page-bottom",
      "#bottom-search", ".se-bottom-search", '[id*="bottom-search"]', '[class*="bottom-search"]'], "display: none !important;"),
    px(MB, ["#page-bd::before", ".se-page-bd::before"], "content: none !important; display: none !important;"),
    px(MB, ['[class*="avatar"]', '[id*="avatar"]', ".se-common-user", ".se-user", '[class*="user-info"]', '[id*="user-info"]',
      '[class*="login-entry"]', '[id*="login-entry"]', '[class*="login"]', '[id*="login"]', '[class*="account"]',
      '[class*="personal"]', '[class*="portrait"]', '[class*="head-img"]', '[class*="se-common-user"]'],
      "display: none !important;"),

    // 站点 A：顶部搜索表单保留并胶囊化，去掉 du 图标
    px(MB, ["#page-hd", ".se-page-hd-content", ".searchboxtop"], "display: block !important; width: 100% !important; box-sizing: border-box !important; background: transparent !important;"),
    px(MB, ["#se-form"], "width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 10px 12px 0 !important; background: transparent !important; border: none !important; box-sizing: border-box !important;"),
    px(MB, [".search-wrap"], "display: flex !important; align-items: center !important; gap: 8px !important; width: 100% !important; box-sizing: border-box !important;"),
    px(MB, [".con-wrap.new-search-con"],
      "flex: 1 1 auto !important; min-width: 0 !important; display: flex !important; align-items: center !important; gap: 8px !important; height: 46px !important; padding: 0 12px !important; background: var(--sx-card) !important; border: 1px solid var(--sx-border) !important; border-radius: 24px !important; box-shadow: var(--sx-shadow) !important; box-sizing: border-box !important;"),
    px(MB, [".se-bearicon"], "display: none !important;"),
    px(MB, ["#kw"], "flex: 1 1 auto !important; min-width: 0 !important; background: transparent !important; border: none !important; height: 34px !important; color: var(--sx-text) !important;"),
    px(MB, [".callicon-wrap", ".voice-icon-wrap", ".arrow-icon-wrap"], "flex: 0 0 auto !important;"),
    px(MB, ["#se-bn"], "flex: 0 0 auto !important; border: none !important; background: var(--sx-accent) !important; color: #ffffff !important; border-radius: 999px !important; height: 34px !important; min-height: 34px !important; padding: 0 14px !important;"),

    // 站点 B：头部搜索框单行胶囊化，导航横向滚动，间距收敛；搜索框走正常流不钉顶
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
    px(MB, ["#b_results em"], "color: var(--sx-accent) !important; font-style: normal !important; font-weight: 600 !important;"),

    // 站点 C：头部 logo 与右上菜单隐藏，表单贴边胶囊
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

    // 站点 C：单列贴边，结果卡收敛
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

  // 各站点结果容器选择器，以及站点专属的视频 / 商品卡识别链接
  const RESULT_ROOTS = {
    A: { root: "#content_left > div, #results > div", video: 'a[href*="pd=video"], a[href*="vsearch"][href*="video"]', goods: 'a[href*="goods_tab"], [class*="price-symbol_"]' },
    B: { root: "#b_results > li, #b_results > div", video: "", goods: "" },
    C: { root: "ul.result > li.res-list", video: "", goods: '[id*="mohe-soft"], [id*="softbox"]' },
    default: { root: "", video: "", goods: "" }
  };

  function hideRelatedBoards() {
    if (!document.body) return;
    const conf = RESULT_ROOTS[ENGINE] || RESULT_ROOTS.default;
    if (!conf.root) return;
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

  // ─────────────────────────────────────────────────────────────────────
  // 站点 A 专属：页码「上一页 / 下一页」换成尖括号；手机端裁剪顶栏 / 搜索框 / 头像
  // ─────────────────────────────────────────────────────────────────────
  const PAGER_MAP = [{ test: "上一页", symbol: "<" }, { test: "下一页", symbol: ">" }];
  const PAGER_ROOTS = IS_MOBILE ? "" : "#page, #page_wrapper, .b_pag";

  function restylePager() {
    if (!PAGER_ROOTS) return;
    for (const root of document.querySelectorAll(PAGER_ROOTS)) {
      // bing 上下页：原生内层包裹默认隐藏，直接在锚点上写入符号并去除中文提示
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

  // 站点 A 手机端：收掉结果列表以外的顶栏、搜索框、头像与悬浮横条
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

  function decorateHomeButton() {
    if (!IS_HOME_PAGE || ENGINE !== "B") return;
    const btn = document.querySelector("#search_icon");
    if (!btn) return;
    const svg = btn.querySelector("svg");
    if (svg) svg.style.display = "none";
    if (btn.textContent.trim() !== "搜索") btn.textContent = "搜索";
  }

  function decorateHomeLogo() {
    if (!IS_HOME_PAGE || ENGINE !== "B") return;
    const h = document.querySelector(".logo_cont");
    if (!h) return;
    let span = h.querySelector(".sx-brand-name");
    if (!span) { span = document.createElement("span"); span.className = "sx-brand-name"; h.appendChild(span); }
    span.textContent = "必应";
  }

  // 清空首页搜索框里由原生填充的推荐关键词占位文案（只清空 placeholder，不影响输入）
  function clearHomePlaceholder() {
    if (!IS_HOME_PAGE || ENGINE !== "A") return;
    const inputs = document.querySelectorAll("#chat-textarea, #kw, #ai-textarea, textarea.ci-textarea");
    inputs.forEach((el) => {
      if (el.getAttribute("placeholder")) el.setAttribute("placeholder", "");
    });
  }

  function refreshPageExtras() {
    // 主页不绑定结果页事件（榜单裁剪 / 页码 / 建议面板等），仅渲染主题按钮
    if (IS_HOME_PAGE) { clearHomePlaceholder(); decorateHomeButton(); decorateHomeLogo(); renderSwitcher(); watchBody(); return; }
    hideRelatedBoards();
    restylePager();
    if (ENGINE === "A") {
      pruneMobile();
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
