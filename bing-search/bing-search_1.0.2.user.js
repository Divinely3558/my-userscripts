// ==UserScript==
// @name         必应搜索优化
// @namespace    jason.search.clean
// @version      1.0.2
// @description  必应首页极简版式（品牌字标 + 国内版/国际版切换 + 胶囊搜索框，去掉语音、热搜与下拉里的今日热点、实体卡与「与最近的搜索相关」，并补「清理历史」入口），结果页卡片化限宽重排，含三套可切换主题与移动端适配；仅在本地记住主题选择，不联网、不收集数据
// @tag          搜索
// @tag          界面美化
// @tag          样式调整
// @tag          主题
// @tag          移动端
// @author       jason
// @license      MIT
// @icon         https://gitee.com/Portly6152/my-userscripts/raw/main/bing-search/icon.png
// @homepageURL  https://gitee.com/Portly6152/my-userscripts
// @supportURL   https://gitee.com/Portly6152/my-userscripts/issues
// @downloadURL  https://gitee.com/Portly6152/my-userscripts/raw/main/bing-search/bing-search.user.js
// @updateURL    https://gitee.com/Portly6152/my-userscripts/raw/main/bing-search/bing-search.user.js
// @run-at       document-start
// @noframes
// @match        *://*.bing.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

(function () {
  "use strict";

  // ─────────────────────────────────────────────────────────────────────
  // 站点标识：本脚本仅作用于必应搜索（内部代号 B）
  // ─────────────────────────────────────────────────────────────────────

  // 移动端判定：先看移动站域名，再叠加移动 UA 兜底，避免重定向到桌面域名后漏判
  const IS_MOBILE =
    /(^|\.)m\.bing\.com$/.test(location.hostname) ||
    /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony/i.test(navigator.userAgent);
  if (IS_MOBILE && document.documentElement) {
    document.documentElement.setAttribute("data-sx-mobile", "1");
  }

  // 主页判定：根路径视为主页（结果页 /search 等路径不算主页），主页走精简规则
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
    "#b_context", "#dsdsd99mmmjj7760011", "#b_footer", "#b_footerItems", "#CntFtr",
    "nav.b_scopebar",
    "#b_a11y_feedback", "#b_skip_to_content", "#id_h", "#est_switch_keepH", "#OverlayIFrame",
    ".OverlayIFrame", "#b_TriviaOverlay",
    // 非结果标识块（class 带哈希 / 前缀匹配兜底）
    ".b_ad", ".b_adElement", ".b_adCard", ".b_ads", "[data-ad]", '[class*="ad_card"]',
    // 下拉里的本地搜索历史（#sa_hs_block）与「与最近的搜索相关」（#sa_sse_block）
    "#sa_hs_block", "#sa_sse_block",
    "li.b_msg.b_canvas", "li.b_vidAns", "li.b_imgansacf",
    ".cht_cit_root", ".md_citlink", ".cht_actions",
    "#b_pole", "#tob_container", "#b_tween", "#b_tween_searchResults",
    "#b_results > li.b_ans:not(.b_mop)",
    // 建议面板内的相关词组块与底部反馈入口
    "#sa_requery", ".sa_ease_rr", "#sb_fdb", ".sa_fd"
  ];
  const HIDE_CSS = HIDE_SELECTORS.map((s) => `${s} { display: none !important; }`).join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 布局居中：主容器限宽 1080px 居中，结果区单列排布
  // ─────────────────────────────────────────────────────────────────────
  const CENTER_CSS = [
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

  // ─────────────────────────────────────────────────────────────────────
  // 结果页下拉：贴一枚「清理历史」，并在历史 / 相关块被隐去后收掉空面板
  // ─────────────────────────────────────────────────────────────────────
  const SUG_CSS = [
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

  // ─────────────────────────────────────────────────────────────────────
  // 结果页顶栏：搜索框后面垫一条通栏磨砂玻璃（#sx-glassbar），
  // 条高 76，搜索框上下各留 14（(76-48)/2）、左右居中；三套主题各一组玻璃参数
  // ─────────────────────────────────────────────────────────────────────
  const GLASS_CSS = [
    `html { --sx-gl-h: 112px; --sx-gl-fh: 48px; --sx-gl-pad: calc((var(--sx-gl-h) - var(--sx-gl-fh)) / 2); }`,
    `html[data-sx-theme="minimal"] { --sx-gl-bg: rgba(247,249,252,0.86); --sx-gl-line: #e4e8f0; --sx-gl-blur: 14px; --sx-gl-sat: 150%; --sx-gl-shadow: 0 1px 0 rgba(15,23,42,0.04); }`,
    `html[data-sx-theme="glass"] { --sx-gl-bg: rgba(255,255,255,0.62); --sx-gl-line: rgba(255,255,255,0.72); --sx-gl-blur: 22px; --sx-gl-sat: 180%; --sx-gl-shadow: 0 8px 24px rgba(2,32,71,0.08); }`,
    `html[data-sx-theme="paper"] { --sx-gl-bg: rgba(246,241,231,0.82); --sx-gl-line: #e4dac6; --sx-gl-blur: 12px; --sx-gl-sat: 120%; --sx-gl-shadow: 0 2px 0 rgba(88,66,40,0.05); }`,
    `#sx-glassbar { position: fixed; top: 0; left: 0; right: 0; height: var(--sx-gl-h); box-sizing: border-box; z-index: 190; pointer-events: none; background: var(--sx-gl-bg); border-bottom: 1px solid var(--sx-gl-line); box-shadow: var(--sx-gl-shadow); -webkit-backdrop-filter: blur(var(--sx-gl-blur)) saturate(var(--sx-gl-sat)); backdrop-filter: blur(var(--sx-gl-blur)) saturate(var(--sx-gl-sat)); }`,
    // 搜索框：上下按条高等距、左右按视口居中；双 id 是为了压过 CENTER_CSS 里的 position:fixed 规则
    `html #sb_form#sb_form { top: var(--sx-gl-pad) !important; left: var(--sx-gl-pad) !important; right: var(--sx-gl-pad) !important; width: auto !important; max-width: 760px !important; margin: 0 auto !important; transform: none !important; }`,
    `html #b_header#b_header { padding-top: var(--sx-gl-h) !important; box-sizing: border-box !important; }`,
    // 必应原生给 #b_content 垫了 41px 上内边距，结果卡离玻璃条老远；
    // 这里只收这段空白，不动玻璃条本身的厚度
    `html #b_content#b_content { padding-top: 8px !important; }`,
    // 移动端交给原生头部，不垫玻璃；不支持 backdrop-filter 时提高不透明度兜底
    `html[data-sx-mobile] #sx-glassbar { display: none !important; }`,
    `@media (max-width: 640px) { html { --sx-gl-h: 96px; } #sx-glassbar { --sx-gl-blur: 10px; } }`,
    `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { html[data-sx-theme="minimal"] { --sx-gl-bg: rgba(255,255,255,0.96); } html[data-sx-theme="glass"] { --sx-gl-bg: rgba(255,255,255,0.94); } html[data-sx-theme="paper"] { --sx-gl-bg: rgba(246,241,231,0.98); } }`
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 响应式：窗口收窄后结果区贴边，去掉限宽；窄屏收紧卡片内边距与字号
  // ─────────────────────────────────────────────────────────────────────
  const RESPONSIVE_CSS = [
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

  // ─────────────────────────────────────────────────────────────────────
  // 主页精简：根路径只保留品牌行与搜索框，隐藏导航 / 热点 / 卡片 / 页脚
  // 选择器均带 data-sx-home 作用域，结果页无此标记，不影响结果页版式
  // 颜色一律走 --sx-* 变量，三套主题在主页同样生效
  // ─────────────────────────────────────────────────────────────────────
  const HS = "html[data-sx-home]";
  // 主页只保留 品牌图 / 版本切换 / 搜索框，其余原生模块（登录、热搜、每日一图、页脚）全部隐去
  const HOME_HIDE = [
    "nav.scope_cont", "#id_container", "#tobPrompt.new", "#sb_feedback_floating",
    ".hp_media_container", ".shaders", ".hp_top_cover_container",
    "#vert_iotd", "#vert_images", "#vert_otd", "#vs_default",
    ".moduleCont", ".bottom_row.widget",
    "footer", "#b_footer", "#b_footerItems", "#CntFtr", "#hp_footer",
    ".sx-brand-name", ".below_sbox",
    // 语音搜索按钮（麦克风）
    ".mic_cont",
    // 建议面板里的「今日热点」榜单块、实体卡（bilibili 这类带图带 See more 的卡片）、
    // 本地搜索历史与「与最近的搜索相关」
    "#sa_pn_block", "#sa_hs_block", "#sa_sse_block", "#rich_card", "#sa_ease", ".sa_expand"
  ];
  // 版式按参考稿 1:1：白底，内容列 540（外层 580 含 20 内边距）居中；
  // 品牌图 56 高、下留 32；版本切换胶囊行下留 12；搜索框 1px #dcdfe6 胶囊，
  // 聚焦改 #0078d4 描边 + 0 2px 12px rgba(0,120,212,.15) 光晕；输入区 14px 18px / 16px
  const HOME_CSS = [
    `${HS}, ${HS} body { background: #ffffff !important; background-image: none !important; }`,
    `${HS} { overflow: hidden !important; }`,
    `${HS} body { min-height: 100vh !important; margin: 0 !important; padding: 20px 20px calc(20px + 24vh) !important; box-sizing: border-box !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; color: #333333 !important; font-family: system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif !important; overflow-x: hidden !important; }`,
    // 输入时不压暗：只处理聚焦遮罩层本身（.dimmer），且让出鼠标事件，避免连累搜索框
    `${HS} .dimmer, ${HS} .dimmer.dim { background: transparent !important; background-color: transparent !important; background-image: none !important; border: none !important; box-shadow: none !important; pointer-events: none !important; }`,
    `${HS} #sb_form, ${HS} .sbox_cn { pointer-events: auto !important; }`,
    // 原生壳层全部退成自适应高度，纵向排列交给 body 的 flex 居中
    `${HS} .hp_body_ssrshell, ${HS} .hp_body, ${HS} .hpl { display: block !important; width: 100% !important; max-width: 100% !important; min-width: 0 !important; height: auto !important; min-height: 0 !important; max-height: none !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; background: transparent !important; }`,
    `${HS} .hp_body_ssrshell { margin: 0 0 32px !important; }`,
    `${HS} #hp_app { display: block !important; width: 100% !important; max-width: 100% !important; min-width: 0 !important; height: auto !important; min-height: 0 !important; max-height: none !important; margin: 0 !important; overflow: visible !important; background: transparent !important; }`,
    // 品牌行：整行居中，只留 56 高字标图
    `${HS} #hdr { position: static !important; top: auto !important; width: 100% !important; height: auto !important; margin: 0 !important; padding: 0 !important; background: transparent !important; border: none !important; box-shadow: none !important; z-index: auto !important; }`,
    `${HS} #hdr .head_cont { display: flex !important; align-items: center !important; justify-content: center !important; width: 100% !important; height: auto !important; margin: 0 !important; padding: 0 !important; }`,
    `${HS} .logo_cont { display: flex !important; align-items: center !important; justify-content: center !important; width: 100% !important; height: auto !important; margin: 0 !important; padding: 0 !important; }`,
    `${HS} .logo_cont #bLogo { display: none !important; }`,
    `${HS} .sx-home-logo { display: block !important; height: 56px !important; width: auto !important; }`,
    // 搜索区：版本切换在上、搜索框在下
    `${HS} .sbox_cn { position: static !important; top: auto !important; left: auto !important; width: 100% !important; max-width: 540px !important; min-width: 0 !important; height: auto !important; min-height: 0 !important; max-height: none !important; margin: 0 auto !important; padding: 0 !important; display: flex !important; flex-direction: column !important; align-items: stretch !important; transform: none !important; background: transparent !important; }`,
    `${HS} .sbox_cn > * { order: 3 !important; }`,
    `${HS} .sbox_cn > #est_switch { order: 1 !important; }`,
    `${HS} .sbox_cn > #sb_form { order: 2 !important; }`,
    // 版本切换：整条做成分段控件，底灰槽 + 选中项白底浮起
    `${HS} #est_switch { position: static !important; display: inline-flex !important; align-items: center !important; gap: 4px !important; width: auto !important; max-width: 100% !important; height: auto !important; margin: 0 0 12px !important; padding: 3px !important; align-self: flex-start !important; background: #eff1f4 !important; border: none !important; border-radius: 999px !important; box-sizing: border-box !important; }`,
    `${HS} #est_switch .est_common { margin: 0 !important; padding: 6px 16px !important; border: none !important; border-radius: 999px !important; background: transparent !important; color: #5f6368 !important; font-size: 14px !important; line-height: 18px !important; font-weight: 500 !important; box-shadow: none !important; position: static !important; cursor: pointer !important; transition: color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease !important; }`,
    `${HS} #est_switch .est_common::before, ${HS} #est_switch .est_common::after { content: none !important; display: none !important; }`,
    `${HS} #est_switch .est_common:hover { color: #202124 !important; }`,
    `${HS} #est_switch .est_common.est_selected { background: #ffffff !important; color: #1f2328 !important; border: none !important; box-shadow: 0 1px 2px rgba(16, 24, 40, 0.12), 0 0 0 1px rgba(16, 24, 40, 0.04) !important; }`,
    // 搜索框：单层 1px 描边胶囊，聚焦换蓝色描边与淡蓝光晕
    `${HS} #sb_form { position: relative !important; flex: 0 0 auto !important; width: 100% !important; max-width: 100% !important; height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; display: flex !important; align-items: center !important; gap: 0 !important; box-sizing: border-box !important; background: #ffffff !important; border: 1px solid #dcdfe6 !important; border-radius: 999px !important; box-shadow: none !important; transition: box-shadow 0.2s ease, border-color 0.2s ease !important; }`,
    `${HS} #sb_form:focus-within { border-color: #0078d4 !important; box-shadow: 0 2px 12px rgba(0, 120, 212, 0.15) !important; }`,
    `${HS} #sb_form_c { flex: 1 1 auto !important; min-width: 0 !important; height: auto !important; display: flex !important; align-items: center !important; padding: 0 !important; background: transparent !important; border: none !important; }`,
    `${HS} #sb_form_q { flex: 1 1 auto !important; width: 100% !important; height: auto !important; padding: 14px 18px !important; font-size: 16px !important; line-height: 20px !important; color: #333333 !important; background: transparent !important; border: none !important; outline: none !important; box-shadow: none !important; }`,
    `${HS} #sb_form_q::placeholder { color: #757575 !important; }`,
    `${HS} .sb_form_placeholder { display: none !important; }`,
    // 麦克风：透明按钮 + 线性图标（原生实心图标由脚本替换）
    `${HS} .mic_cont { width: auto !important; height: auto !important; min-width: 0 !important; min-height: 0 !important; margin: 0 !important; flex: 0 0 auto !important; display: flex !important; align-items: center !important; padding: 0 10px !important; background: transparent !important; border-radius: 0 !important; }`,
    `${HS} .mic_cont .b_icon { width: 20px !important; height: 20px !important; display: flex !important; align-items: center !important; justify-content: center !important; }`,
    `${HS} .mic_cont svg:not(.sx-home-mic) { display: none !important; }`,
    `${HS} .mic_cont .sx-home-mic { display: block !important; width: 20px !important; height: 20px !important; }`,
    // 搜索按钮：只留放大镜图标，文字收起
    `${HS} #search_icon { width: auto !important; min-width: 0 !important; height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 16px 0 10px !important; flex: 0 0 auto !important; display: flex !important; align-items: center !important; justify-content: center !important; background: transparent !important; border: none !important; box-shadow: none !important; font-size: 0 !important; line-height: 0 !important; cursor: pointer !important; }`,
    `${HS} #search_icon svg { display: block !important; width: 20px !important; height: 20px !important; }`,
    `${HS} #search_icon svg path[stroke], ${HS} #search_icon svg circle[stroke] { stroke: #0078d4 !important; stroke-width: 2 !important; fill: none !important; }`,
    `${HS} #search_icon:hover { opacity: 0.75 !important; }`,
    // 建议下拉：浅色卡片，与搜索框同宽
    `${HS} #sw_as { position: absolute !important; left: 0 !important; right: 0 !important; top: calc(100% + 8px) !important; width: 100% !important; min-width: 0 !important; margin: 0 !important; transform: none !important; z-index: 2147483646 !important; border: none !important; box-shadow: none !important; background: transparent !important; }`,
    `${HS} .sa_as { max-height: 320px !important; overflow-y: auto !important; overflow-x: hidden !important; scrollbar-width: none !important; background: #ffffff !important; border: 1px solid #e5e7eb !important; border-radius: 16px !important; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08) !important; }`,
    `${HS} .sa_as::-webkit-scrollbar { display: none !important; }`,
    // 面板内没有真实建议时（只剩被隐藏的热点块）连白卡带描边一起收掉
    `${HS} #sw_as:not(.sx-has-sug) .sa_as { display: none !important; border: none !important; box-shadow: none !important; }`,
    `${HS} .sa_sg:hover, ${HS} .sa_sg.sa_hv { background: #f5f8fc !important; }`,
    `${HS} #sa_rpane { display: none !important; }`,
    // 下拉底部的「清理历史」入口：允许换行，让它独占一行贴右
    `${HS} .sa_as { flex-wrap: wrap !important; }`,
    `${HS} .sa_as > #sa_ul { flex: 1 1 100% !important; width: 100% !important; }`,
    `${HS} .sx-sug-foot { flex: 0 0 100% !important; display: flex !important; justify-content: flex-end !important; align-items: center !important; padding: 0 14px 8px !important; box-sizing: border-box !important; }`,
    `${HS} .sx-clear-his { color: #9195a3 !important; font-size: 12px !important; line-height: 18px !important; cursor: pointer !important; user-select: none !important; transition: color 0.16s ease !important; }`,
    `${HS} .sx-clear-his:hover { color: #0078d4 !important; }`,
    // 窄屏：整体降一档
    `@media (max-width: 640px) { ${HS} .sx-home-logo { height: 46px !important; } ${HS} #sb_form_q { padding: 12px 16px !important; font-size: 15px !important; } }`,
    HOME_HIDE.map((s) => `${HS} ${s} { display: none !important; }`).join("\n")
  ].join("\n");

  // ─────────────────────────────────────────────────────────────────────
  // 三套主题：只切换 html 上的 data-sx-theme，所有颜色走 CSS 变量 --sx-*
  // ─────────────────────────────────────────────────────────────────────
  const THEME_VARS = [
    `${T} {
  --sx-font: "HarmonyOS Sans SC", "Source Han Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
  --sx-font-display: var(--sx-font);
  --sx-radius: 14px;
  --sx-gap: 16px;
}`,
    `${T}[data-sx-theme="minimal"] {
  --sx-page-bg: #ffffff; --sx-bar: rgba(255,255,255,0.9); --sx-card: #ffffff; --sx-border: #e7e9ef;
  --sx-title: #14161c; --sx-text: #3f4550; --sx-meta: #8b919d; --sx-accent: #0f766e; --sx-pop: #ffffff;
  --sx-shadow: 0 1px 3px rgba(15,23,42,0.06); --sx-shadow-hover: 0 12px 30px rgba(15,23,42,0.12);
}`,
    `${T}[data-sx-theme="glass"] {
  --sx-page-bg: linear-gradient(160deg, #eef4ff 0%, #f7f2ff 45%, #eafaf7 100%);
  --sx-bar: rgba(255,255,255,0.55); --sx-card: rgba(255,255,255,0.62); --sx-border: rgba(255,255,255,0.75);
  --sx-title: #10233d; --sx-text: #38495f; --sx-meta: #5d6d82; --sx-accent: #0369a1; --sx-pop: rgba(255,255,255,0.94);
  --sx-shadow: 0 10px 30px rgba(2,32,71,0.08); --sx-shadow-hover: 0 18px 44px rgba(2,32,71,0.16);
}`,
    `${T}[data-sx-theme="paper"] {
  --sx-page-bg: #f6f1e7; --sx-bar: rgba(246,241,231,0.9); --sx-card: #fffdf7; --sx-border: #e4dac6;
  --sx-title: #2b2622; --sx-text: #4a423a; --sx-meta: #8a7d69; --sx-accent: #9c3d2e; --sx-pop: rgba(255,253,247,0.96);
  --sx-shadow: 0 2px 0 rgba(88,66,40,0.05); --sx-shadow-hover: 0 12px 26px rgba(88,66,40,0.14);
  --sx-font-display: "Source Han Serif SC", "Noto Serif SC", "Songti SC", SimSun, serif;
}`,
  ].join("\n");

  // 结果页专属主题规则：结果卡、页码、概览卡等，主页只取变量块
  const THEME_RULES = [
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

    // 外层头部透明化，只保留中间搜索框胶囊
    px(T, ["#b_header"],
      "background: transparent !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; border-bottom: none !important;"),
    // 输入框本体不画描边：聚焦时那圈蓝框很丑，焦点态改由外层胶囊表达
    // 注意必应的输入框是 type="search"，不是 text，选择器要把它单列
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
    // 头部搜索框单行胶囊化，导航横向滚动，间距收敛；搜索框走正常流不钉顶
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

  // 主页只注入参考稿版式；移动站首页结构不同，维持原生不动
  const CSS_TEXT = IS_HOME_PAGE
    ? (IS_MOBILE ? "" : HOME_CSS)
    : [HIDE_CSS, CENTER_CSS, SUG_CSS, GLASS_CSS, THEME_VARS, THEME_RULES, MOBILE_CSS, RESPONSIVE_CSS].join("\n");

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
    // 主页固定参考稿版式，不挂主题切换按钮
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

  // 结果容器选择器（本站无专属视频 / 商品卡识别链接）
  const RESULT_ROOT = { root: "#b_results > li, #b_results > div", video: "", goods: "" };

  function hideRelatedBoards() {
    if (!document.body) return;
    const conf = RESULT_ROOT;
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
  // 页码「上一页 / 下一页」换成尖括号
  // ─────────────────────────────────────────────────────────────────────
  const PAGER_MAP = [{ test: "上一页", symbol: "<" }, { test: "下一页", symbol: ">" }];
  const PAGER_ROOTS = IS_MOBILE ? "" : ".b_pag";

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

  // ─────────────────────────────────────────────────────────────────────
  // 站点专属：版本切换块移回搜索框内；建议面板空闲隐藏 / 聚焦交还 / 外部收起；
  // 建议项点击兜底委托（原生委托在面板收起后可能中止跳转）
  // ─────────────────────────────────────────────────────────────────────
  function relocateEstSwitch() {
    if (IS_MOBILE) return;
    const est = document.getElementById("est_switch");
    const box = document.querySelector(".b_searchboxForm");
    if (est && box && est.parentElement !== box) box.appendChild(est);
  }

  // 结果页顶栏的磨砂玻璃层：只在桌面结果页插入，首页与移动端不垫
  function ensureGlassBar() {
    if (IS_HOME_PAGE || IS_MOBILE || !document.body) return;
    if (document.getElementById("sx-glassbar")) return;
    const bar = document.createElement("div");
    bar.id = "sx-glassbar";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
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

  // 首页：原生四方格换成本地内嵌的 Bing 字标图，品牌名文本不再保留
  const SX_LOGO = "data:image/png;base64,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";
  // 麦克风线性图标：与参考稿一致的描边五元素
  const SX_MIC_SVG = '<svg class="sx-home-mic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#0078d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5 11a7 7 0 0 0 14 0"></path><line x1="12" y1="18" x2="12" y2="21"></line></svg>';

  function decorateHomeLogo() {
    if (!IS_HOME_PAGE) return;
    const h = document.querySelector(".logo_cont");
    if (!h) return;
    if (!h.querySelector(".sx-home-logo")) {
      const img = document.createElement("img");
      img.className = "sx-home-logo";
      img.alt = "Bing";
      img.src = SX_LOGO;
      h.appendChild(img);
    }
    const brand = h.querySelector(".sx-brand-name");
    if (brand) brand.remove();
  }

  // 首页搜索框：按钮只留放大镜图标，语音按钮隐去，占位文案固定
  function decorateHomeSearch() {
    if (!IS_HOME_PAGE) return;
    const btn = document.querySelector("#search_icon");
    if (btn) {
      for (const node of btn.childNodes) {
        if (node.nodeType === 3) node.nodeValue = "";
      }
    }
    const q = document.querySelector("#sb_form_q");
    if (q && q.getAttribute("placeholder") !== "输入搜索内容") {
      q.setAttribute("placeholder", "输入搜索内容");
    }
    fitHomePanel();
    bindClearHistory();
    observeSuggestPanel();
  }

  // ─────────────────────────────────────────────────────────────────────
  // 下拉里的本地搜索历史与「与最近的搜索相关」一律藏起来（CSS 隐藏），
  // 面板底部贴一枚「清理历史」：清掉本地能清的痕迹，再收起下拉并轻提示
  // 必应把历史缓存在会话级 bing#…/bingi#N 与少量 localStorage 键里
  // ─────────────────────────────────────────────────────────────────────
  // 空态判定时跳过的块：热点榜、历史、相关搜索、实体卡，都不算「有建议」
  const PANEL_SKIP_IDS = ["sa_pn_block", "sa_hs_block", "sa_sse_block", "rich_card", "sa_ease"];
  const CLEAR_TEXT = "清理历史";
  const CLEARED_ATTR = "data-sx-his-cleared";
  const HISTORY_KEY_RE = /^bing/i;

  // 轻提示：清理后面板收起了，得给个反馈，否则看不出发生了什么
  function showToast(text) {
    if (!document.body) return;
    let tip = document.getElementById("sx-toast");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "sx-toast";
      tip.style.cssText = [
        "position:fixed", "left:50%", "bottom:88px", "transform:translateX(-50%)",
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

  function clearHistory() {
    try {
      for (const store of [window.localStorage, window.sessionStorage]) {
        const keys = [];
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i);
          if (k && HISTORY_KEY_RE.test(k)) keys.push(k);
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
    document.documentElement.setAttribute(CLEARED_ATTR, "1");
    showToast("已清理搜索历史");
  }

  // 再次点搜索框 / 输入时摘掉标记，把下拉交还给原生开合逻辑
  function releaseCleared(e) {
    if (e.target && e.target.id === "sb_form_q") document.documentElement.removeAttribute(CLEARED_ATTR);
  }

  // 只有「历史条目真的会显示在用户眼前」时才挂「清理历史」：
  // 结果页/首页都把 #sa_hs_block 整块藏了，用户看不到任何历史，
  // 这时再挂个清理入口，点了也只是清一遍看不见的东西，纯属多余。
  // 判据取当前这一刻的可见性 + 条目数，不做会话记忆。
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
    btn.textContent = CLEAR_TEXT;
    btn.setAttribute("role", "button");
    btn.setAttribute("title", "清理搜索历史");
    wrap.appendChild(btn);
    box.appendChild(wrap);
  }

  function bindClearHistory() {
    if (document.documentElement.dataset.sxClear === "1") return;
    document.documentElement.dataset.sxClear = "1";
    // 捕获阶段拦掉，避免原生把这次点击当成建议项处理
    document.addEventListener("click", function (e) {
      const btn = e.target && e.target.closest ? e.target.closest(".sx-clear-his") : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      clearHistory();
    }, true);
    document.addEventListener("focusin", releaseCleared, true);
    document.addEventListener("input", releaseCleared, true);
  }

  // 建议面板空态：只剩被隐藏的热点 / 历史 / 相关 / 实体块时收起白卡，有真实建议再展开
  function hasRealSuggestions() {
    const ul = document.querySelector("#sa_ul");
    if (!ul) return false;
    for (const row of ul.children) {
      if (PANEL_SKIP_IDS.includes(row.id)) continue;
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
    if (IS_HOME_PAGE) fitHomePanel();
  }

  // 必应会整块换掉下拉（#sw_as / #sa_ul 换新节点），所以不能只挂在某个节点上：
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

  function observeSuggestPanel() {
    bindSearchInput();
    const root = document.documentElement;
    if (root.getAttribute("data-sx-watch") === "1") {
      syncSuggestPanel();
      return;
    }
    root.setAttribute("data-sx-watch", "1");
    new MutationObserver(queuePanelSync).observe(document.body || root, { childList: true, subtree: true });
    syncSuggestPanel();
  }

  // 建议面板限高：按搜索框底边到视口底部的余量收，避免面板被截断或撑出滚动条
  function fitHomePanel() {
    if (!IS_HOME_PAGE) return;
    const form = document.querySelector("#sb_form");
    const panel = document.querySelector("#sw_as .sa_as");
    if (!form || !panel) return;
    const top = form.getBoundingClientRect().bottom + 8;
    const room = Math.max(160, Math.min(320, window.innerHeight - top - 24));
    panel.style.setProperty("max-height", room + "px", "important");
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
    // 主页不绑定结果页事件（建议面板 / 页码等），仅渲染主题按钮
    if (IS_HOME_PAGE) { decorateHomeLogo(); decorateHomeSearch(); watchBody(); return; }
    ensureGlassBar();
    hideRelatedBoards();
    restylePager();
    relocateEstSwitch();
    closeSuggestOutside();
    bindSuggestNavigate();
    bindClearHistory();
    observeSuggestPanel();
    hideSuggestPanel();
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
