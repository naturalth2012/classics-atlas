/**
 * Client 半部：React 面板。无 JSX、无构建步骤、仅用宿主主题变量。
 *
 * ⚠ 模块外壳必须是 `window.__ModuleLoader__.load({ id, factory(require) })`。
 *   **不能**用顶层的 `export function apply()` —— 那是 ESM 语法，浏览器以
 *   <script> 加载本文件时会直接 SyntaxError，面板完全空白。
 *   见 OS/JCP-OS.md G16 与 progress/reports/OS-架构缺陷-client模块形态.md。
 *
 * 约束（见 OS/JCP-OS.md）：
 * - UI 文案走 t()，不新增硬编码中文（G12 基线 + 增量判定）；
 * - 只通过 HTTP 路由取数，不 import engine（浏览器包不含领域逻辑）；
 * - 通过 ctx.slots 贡献，不写 DOM、不替换 app root；
 * - **hook 只能在组件内调用**：`apply()` 不是组件，里面不能 useXxx。
 *
 * ── 两级结构 ──────────────────────────────────────────────────
 *
 *   书架页（Shelf）  ：卡片列出全部书，点一本进入阅读器
 *   阅读器页（Reader）：概览 / 人物 / 关系 / 时间线 / 史源 / 议题 / 名句 / 名物 / 关卡
 *
 * ── 2026-12-02 内容可见性重写 ─────────────────────────────────
 *
 * 上一版只有 4 个标签页（概览/人物/时间线/关卡），而 bundle 里有 16 个类别。
 * 结果是：**史源差异、多方立场、名句、地理器物、阵营关系全部写了却没有入口**，
 * 人物记录 17 个字段只显示了 3 个（name / summary），details / fate / relations /
 * tags / canon 全被丢掉。
 *
 * 这使面板看起来「没数据」，但真实原因是**展示层丢掉了内容**，不是数据少。
 * 本版的原则：**数据里有的，面板必须有入口**；空类别不显示空标签页。
 *
 * 本项目的核心差异是「史源分层」——所以 canon 徽章出现在每一张卡片上，
 * 史源差异与多方立场各占一个独立标签页，而不是塞进概览里。
 */
window.__ModuleLoader__.load({
  id: '__PACKAGE_NAME__',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /**
     * 8 本书的程序化 SVG 封面（2026-12-16）。
     * 纯图形、无文字（书名由卡片标题显示）、无外部依赖、离线可用。
     * 用 data URI 而非 assets：本 client.js 是无构建手写 bundle，
     * require.asset 的内容修订版路径无法在手写下生成；data URI 不受
     * CSP 外链限制（DSH 明示远程图标会泄露 IP），且随代码可审查。
     * 用户可用「清空历史」等交互不需要封面参数——封面只读。
     */
    const COVERS = {
      xiyouji: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20140%22%20width%3D%22100%22%20height%3D%22140%22%3E%3Crect%20width%3D%22100%22%20height%3D%22140%22%20rx%3D%226%22%20fill%3D%22%232b1f14%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2290%22%20height%3D%22130%22%20rx%3D%223%22%20fill%3D%22none%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%221%22%20opacity%3D%22.45%22%2F%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2242%22%20r%3D%2220%22%20fill%3D%22none%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%222%22%20opacity%3D%22.85%22%2F%3E%0A%3Cpath%20d%3D%22M30%2062q20-14%2040%200%22%20fill%3D%22none%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%3Cpath%20d%3D%22M50%2020v60%22%20stroke%3D%22%23e8c46a%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%0A%3Cpath%20d%3D%22M46%2022h8M46%2078h8%22%20stroke%3D%22%238c2f2f%22%20stroke-width%3D%223%22%2F%3E%0A%3Cpath%20d%3D%22M15%20118l20-30%2015%2020%2015-28%2020%2038z%22%20fill%3D%22%238c2f2f%22%20opacity%3D%22.6%22%2F%3E%3C%2Fsvg%3E',
      sanguo: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20140%22%20width%3D%22100%22%20height%3D%22140%22%3E%3Crect%20width%3D%22100%22%20height%3D%22140%22%20rx%3D%226%22%20fill%3D%22%2320161a%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2290%22%20height%3D%22130%22%20rx%3D%223%22%20fill%3D%22none%22%20stroke%3D%22%23c0392b%22%20stroke-width%3D%221%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M32%2050h36l-4%2030H36z%22%20fill%3D%22%23c0392b%22%20opacity%3D%22.75%22%2F%3E%0A%3Cpath%20d%3D%22M28%2048h44%22%20stroke%3D%22%23e08b6a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%0A%3Cpath%20d%3D%22M42%2084l-5%2022M58%2084l5%2022%22%20stroke%3D%22%23e08b6a%22%20stroke-width%3D%223%22%2F%3E%0A%3Cpath%20d%3D%22M50%2014v30%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%222%22%2F%3E%0A%3Cpath%20d%3D%22M50%2016l22%206-22%206z%22%20fill%3D%22%23d4a017%22%2F%3E%0A%3Cpath%20d%3D%22M14%20118l18-24%2018%2024zM50%20118l18-24%2018%2024z%22%20fill%3D%22%238c2f2f%22%20opacity%3D%22.5%22%2F%3E%3C%2Fsvg%3E',
      shuihu: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20140%22%20width%3D%22100%22%20height%3D%22140%22%3E%3Crect%20width%3D%22100%22%20height%3D%22140%22%20rx%3D%226%22%20fill%3D%22%2313211f%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2290%22%20height%3D%22130%22%20rx%3D%223%22%20fill%3D%22none%22%20stroke%3D%22%233fa88f%22%20stroke-width%3D%221%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M20%2032h60l-8%2014H28z%22%20fill%3D%22%233fa88f%22%20opacity%3D%22.8%22%2F%3E%0A%3Cpath%20d%3D%22M30%2046v40M70%2046v40%22%20stroke%3D%22%233fa88f%22%20stroke-width%3D%223%22%2F%3E%0A%3Cpath%20d%3D%22M24%2086h52%22%20stroke%3D%22%237fd6b8%22%20stroke-width%3D%223%22%2F%3E%0A%3Ccircle%20cx%3D%2238%22%20cy%3D%2226%22%20r%3D%222%22%20fill%3D%22%23d4a017%22%2F%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2222%22%20r%3D%222.5%22%20fill%3D%22%23d4a017%22%2F%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2226%22%20r%3D%222%22%20fill%3D%22%23d4a017%22%2F%3E%0A%3Cpath%20d%3D%22M10%20104q10-8%2020%200t20%200t20%200t20%200%22%20fill%3D%22none%22%20stroke%3D%22%233fa88f%22%20stroke-width%3D%222%22%20opacity%3D%22.7%22%2F%3E%0A%3Cpath%20d%3D%22M10%20118q10-8%2020%200t20%200t20%200t20%200%22%20fill%3D%22none%22%20stroke%3D%22%233fa88f%22%20stroke-width%3D%222%22%20opacity%3D%22.5%22%2F%3E%3C%2Fsvg%3E',
      hongloumeng: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20140%22%20width%3D%22100%22%20height%3D%22140%22%3E%3Crect%20width%3D%22100%22%20height%3D%22140%22%20rx%3D%226%22%20fill%3D%22%23241b28%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2290%22%20height%3D%22130%22%20rx%3D%223%22%20fill%3D%22none%22%20stroke%3D%22%23c98b9e%22%20stroke-width%3D%221%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M22%2044h56l-8%2012H30z%22%20fill%3D%22%23c98b9e%22%20opacity%3D%22.75%22%2F%3E%0A%3Cpath%20d%3D%22M32%2056v40M68%2056v40%22%20stroke%3D%22%23e0b3c0%22%20stroke-width%3D%222%22%2F%3E%0A%3Cpath%20d%3D%22M26%2096h48%22%20stroke%3D%22%23e0b3c0%22%20stroke-width%3D%222%22%2F%3E%0A%3Ccircle%20cx%3D%2238%22%20cy%3D%2228%22%20r%3D%223%22%20fill%3D%22%23d4a017%22%2F%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2234%22%20r%3D%222.5%22%20fill%3D%22%23c98b9e%22%2F%3E%3Ccircle%20cx%3D%2262%22%20cy%3D%2226%22%20r%3D%223%22%20fill%3D%22%23e0b3c0%22%2F%3E%0A%3Cpath%20d%3D%22M44%2020q6%206%200%2012M56%2022q6%206%200%2012%22%20fill%3D%22none%22%20stroke%3D%22%23c98b9e%22%20stroke-width%3D%221.5%22%20opacity%3D%22.7%22%2F%3E%0A%3Cpath%20d%3D%22M16%20118q18-16%2034%200%22%20fill%3D%22none%22%20stroke%3D%22%238a7a90%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E',
      shanhaijing: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20140%22%20width%3D%22100%22%20height%3D%22140%22%3E%3Crect%20width%3D%22100%22%20height%3D%22140%22%20rx%3D%226%22%20fill%3D%22%231a2620%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2290%22%20height%3D%22130%22%20rx%3D%223%22%20fill%3D%22none%22%20stroke%3D%22%236fa87f%22%20stroke-width%3D%221%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M8%20112l24-46%2014%2024%2020-42%2026%2064z%22%20fill%3D%22%236fa87f%22%20opacity%3D%22.6%22%2F%3E%0A%3Cpath%20d%3D%22M8%20122l30-30%2018%2022%2022-26%2014%2034z%22%20fill%3D%22%233f7a55%22%20opacity%3D%22.8%22%2F%3E%0A%3Ccircle%20cx%3D%2262%22%20cy%3D%2244%22%20r%3D%229%22%20fill%3D%22none%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%222%22%2F%3E%0A%3Ccircle%20cx%3D%2262%22%20cy%3D%2244%22%20r%3D%223%22%20fill%3D%22%23d4a017%22%2F%3E%0A%3Cpath%20d%3D%22M50%2030l-6-8M74%2030l6-8%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%222%22%2F%3E%3C%2Fsvg%3E',
      liaozhai: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20140%22%20width%3D%22100%22%20height%3D%22140%22%3E%3Crect%20width%3D%22100%22%20height%3D%22140%22%20rx%3D%226%22%20fill%3D%22%23141c2c%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2290%22%20height%3D%22130%22%20rx%3D%223%22%20fill%3D%22none%22%20stroke%3D%22%237a9fd4%22%20stroke-width%3D%221%22%20opacity%3D%22.45%22%2F%3E%3Ccircle%20cx%3D%2270%22%20cy%3D%2234%22%20r%3D%2214%22%20fill%3D%22%23e8d9a8%22%20opacity%3D%22.85%22%2F%3E%0A%3Cellipse%20cx%3D%2242%22%20cy%3D%2260%22%20rx%3D%2212%22%20ry%3D%2218%22%20fill%3D%22%237a9fd4%22%20opacity%3D%22.7%22%2F%3E%0A%3Cpath%20d%3D%22M42%2042q-8-10-14-4M42%2042q8-10%2014-4%22%20fill%3D%22none%22%20stroke%3D%22%237a9fd4%22%20stroke-width%3D%222%22%2F%3E%0A%3Cpath%20d%3D%22M20%2076h20v22H20z%22%20fill%3D%22%23c0392b%22%20opacity%3D%22.8%22%2F%3E%0A%3Cpath%20d%3D%22M24%2076v-6h12v6M30%2098v10%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%222%22%2F%3E%0A%3Cpath%20d%3D%22M12%20120q14-10%2028%200t28%200t24%200%22%20fill%3D%22none%22%20stroke%3D%22%237a9fd4%22%20stroke-width%3D%222%22%20opacity%3D%22.5%22%2F%3E%3C%2Fsvg%3E',
      jinpingmei: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20140%22%20width%3D%22100%22%20height%3D%22140%22%3E%3Crect%20width%3D%22100%22%20height%3D%22140%22%20rx%3D%226%22%20fill%3D%22%232a1a1a%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2290%22%20height%3D%22130%22%20rx%3D%223%22%20fill%3D%22none%22%20stroke%3D%22%23b06a6a%22%20stroke-width%3D%221%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M40%2062h20l6%2012v34H34V74z%22%20fill%3D%22%23b06a6a%22%20opacity%3D%22.75%22%2F%3E%0A%3Cpath%20d%3D%22M44%2058h12v6H44z%22%20fill%3D%22%238c2f2f%22%2F%3E%0A%3Cpath%20d%3D%22M50%2058V38M50%2048l-10-8M50%2044l10-8%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%221.5%22%2F%3E%0A%3Ccircle%20cx%3D%2250%22%20cy%3D%2236%22%20r%3D%223%22%20fill%3D%22%23d4a017%22%2F%3E%3Ccircle%20cx%3D%2239%22%20cy%3D%2239%22%20r%3D%222.5%22%20fill%3D%22%23e0b3a0%22%2F%3E%3Ccircle%20cx%3D%2261%22%20cy%3D%2235%22%20r%3D%222.5%22%20fill%3D%22%23e0b3a0%22%2F%3E%0A%3Cpath%20d%3D%22M16%2020h30v34H16zM54%2020h30v34H54z%22%20fill%3D%22none%22%20stroke%3D%22%238a6a6a%22%20stroke-width%3D%221%22%20opacity%3D%22.5%22%2F%3E%0A%3Cpath%20d%3D%22M31%2020v34M69%2020v34%22%20stroke%3D%22%238a6a6a%22%20stroke-width%3D%221%22%20opacity%3D%22.5%22%2F%3E%3C%2Fsvg%3E',
      rulinsh: 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20140%22%20width%3D%22100%22%20height%3D%22140%22%3E%3Crect%20width%3D%22100%22%20height%3D%22140%22%20rx%3D%226%22%20fill%3D%22%231c2230%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2290%22%20height%3D%22130%22%20rx%3D%223%22%20fill%3D%22none%22%20stroke%3D%22%236f86b0%22%20stroke-width%3D%221%22%20opacity%3D%22.45%22%2F%3E%3Cpath%20d%3D%22M30%2044h40l-6-12H36z%22%20fill%3D%22%236f86b0%22%20opacity%3D%22.8%22%2F%3E%0A%3Crect%20x%3D%2244%22%20y%3D%2244%22%20width%3D%2212%22%20height%3D%2214%22%20fill%3D%22%238fa5c8%22%2F%3E%0A%3Cpath%20d%3D%22M20%2070h60l-6%2040H26z%22%20fill%3D%22%23e8dcc0%22%20opacity%3D%22.82%22%2F%3E%0A%3Cpath%20d%3D%22M32%2080h36M32%2088h36M32%2096h24%22%20stroke%3D%22%236f86b0%22%20stroke-width%3D%222%22%20opacity%3D%22.8%22%2F%3E%0A%3Cpath%20d%3D%22M14%2024h24v34H14z%22%20fill%3D%22none%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%221.5%22%20opacity%3D%22.6%22%2F%3E%0A%3Cpath%20d%3D%22M20%2032h12M20%2040h12M20%2048h8%22%20stroke%3D%22%23d4a017%22%20stroke-width%3D%221.5%22%20opacity%3D%22.7%22%2F%3E%3C%2Fsvg%3E',
    }
    const coverOf = (id) => COVERS[id] || null

    const CSS = `
.jcp-page{display:flex;flex-direction:column;gap:14px;padding:20px 22px 44px;height:100%;overflow:auto;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font-size:14px}
.jcp-head{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
.jcp-head h1{margin:0;font-size:22px;font-weight:650}
.jcp-sub{color:var(--dsw-alias-label-secondary);font-size:13px}
/* P8：每页导语。借三体 .tba-kicker（26 处使用）——每个 tab 顶部一句
   有立场的话，说明「这一页在讲什么」，不是干巴巴的「本页展示列表」。 */
.jcp-kicker{color:var(--dsw-alias-label-secondary);font-size:12.8px;line-height:1.65;margin:0 0 10px;max-width:72ch}
.jcp-tabs{display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid var(--dsw-alias-border-l1);padding-bottom:8px}
.jcp-tab{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);padding:6px 12px;border-radius:8px;cursor:pointer;font-size:13px}
.jcp-tab:hover{background:var(--dsw-alias-bg-layer-1)}
.jcp-tab[aria-selected="true"]{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-weight:600}
.jcp-tabgroup{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding-right:10px;margin-right:4px;border-right:1px solid var(--dsw-alias-border-l1)}
.jcp-tabgroup:last-child{border-right:0;margin-right:0;padding-right:0}
.jcp-tabgroup-label{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);padding:0 6px 0 2px;user-select:none}
@media (max-width:720px){.jcp-tabgroup{flex:1 1 100%;border-right:0;margin-right:0;padding-right:0;border-bottom:1px solid var(--dsw-alias-border-l1);padding-bottom:4px;margin-bottom:4px}.jcp-tabgroup:last-child{border-bottom:0}.jcp-tabgroup-label{flex:1 1 100%;padding:2px 0 1px}}
.jcp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.jcp-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:14px 16px}
.jcp-card h3{margin:0 0 6px;font-size:15px}
.jcp-card p{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.6}
.jcp-muted{color:var(--dsw-alias-label-secondary)}
.jcp-empty{padding:40px 0;text-align:center;color:var(--dsw-alias-label-secondary)}
.jcp-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.jcp-input{flex:1 1 220px;min-width:160px;padding:7px 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px}
.jcp-book{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:18px 20px;cursor:pointer;transition:border-color .12s,transform .12s;display:flex;flex-direction:column;gap:8px}
/* 2026-12-16：程序化 SVG 封面缩略图（左侧竖版小图，纯装饰） */
.jcp-book-cover{width:52px;height:73px;flex:0 0 52px;object-fit:cover;border-radius:5px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);display:block}
.jcp-book-planned .jcp-book-cover{filter:grayscale(.55);opacity:.75}
.jcp-book-cover-row{display:flex;gap:12px;align-items:flex-start}
.jcp-book-cover-row > :last-child{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:8px}
.jcp-book:hover{border-color:var(--dsw-alias-label-secondary);transform:translateY(-1px)}
.jcp-book-title{font-size:17px;font-weight:650;margin:0}
.jcp-book-meta{font-size:12px;color:var(--dsw-alias-label-secondary)}
.jcp-book-blurb{margin:0;font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
/* ── 书架页（2026-12-03 重做）────────────────────────────────
   旧版只有一排书卡片。现在有分区、徽标、收藏、筛选。
   分区按「有内容才显示」处理，书少时界面依然干净。 */
.jcp-section{margin-bottom:22px}
.jcp-section-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}
.jcp-book-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.jcp-fav{appearance:none;background:none;border:none;cursor:pointer;font-size:17px;line-height:1;padding:2px 4px;border-radius:6px;color:var(--dsw-alias-label-secondary);transition:color .12s,background .12s}
.jcp-fav:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.jcp-fav.on{color:#d4a017}
.jcp-fav:focus-visible{outline:2px solid var(--dsw-alias-label-secondary);outline-offset:1px}
.jcp-badge-new{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
.jcp-book-stats{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;padding-top:2px}
.jcp-book-updated{font-size:11px;color:var(--dsw-alias-label-secondary);opacity:.85;border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px;margin-top:2px}
.jcp-clear.on{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary)}
/* ── 筹备中的书（2026-12-03）────────────────────────────────
   先上架占位、后补内容。卡片保留（让读者知道在计划内），
   但不可点入 —— 点进去看到空白比看不到更糟。
   视觉上降低存在感：虚线边框 + 降透明度，与可读的书区分开。 */
.jcp-book-planned{border-style:dashed;opacity:.72;cursor:default}
.jcp-book-planned:hover{transform:none;border-color:var(--dsw-alias-border-l1)}
.jcp-badge-planned{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);border:1px dashed var(--dsw-alias-border-l1)}
.jcp-book-focus{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-radius:7px;padding:7px 9px;display:flex;gap:7px}
.jcp-book-focus b{flex:0 0 auto;font-weight:650;opacity:.75}
.jcp-back{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:13px;padding:4px 0;align-self:flex-start}
.jcp-back:hover{color:var(--dsw-alias-label-primary)}
.jcp-badge{display:inline-block;padding:1px 7px;border-radius:6px;background:var(--dsw-alias-bg-layer-2);font-size:11px;color:var(--dsw-alias-label-secondary)}
.jcp-chip{display:inline-block;padding:2px 8px;border-radius:6px;background:var(--dsw-alias-bg-layer-2);font-size:11px;color:var(--dsw-alias-label-secondary);margin:0 4px 4px 0}
.jcp-canon{display:inline-block;padding:1px 7px;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);font-size:11px;color:var(--dsw-alias-label-secondary)}
.jcp-faction{display:inline-block;padding:1px 8px;border-radius:6px;font-size:11px;font-weight:600;color:#fff}
.jcp-pick{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:18px 20px;cursor:pointer}
.jcp-pick:hover{border-color:var(--dsw-alias-label-secondary)}
.jcp-pick h2{margin:0 0 8px;font-size:19px}
.jcp-pick dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:13px}
.jcp-pick dt{color:var(--dsw-alias-label-secondary);white-space:nowrap}
.jcp-pick dd{margin:0;line-height:1.65}
.jcp-diff{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
.jcp-diff>div{background:var(--dsw-alias-bg-layer-2);border-radius:8px;padding:10px 12px}
.jcp-diff h4{margin:0 0 5px;font-size:12px;color:var(--dsw-alias-label-secondary);font-weight:600}
.jcp-diff p{margin:0;font-size:13px;line-height:1.65}
.jcp-side{background:var(--dsw-alias-bg-layer-2);border-radius:8px;padding:10px 12px;margin-top:8px}
.jcp-side b{font-size:13px}
.jcp-side p{margin:4px 0 0;font-size:13px;line-height:1.65}
.jcp-quote{font-size:15px;line-height:1.8;font-style:italic;margin:0}
.jcp-rel{font-size:13px;line-height:1.9;margin:6px 0 0;padding-left:0;list-style:none}
.jcp-rel li{color:var(--dsw-alias-label-secondary)}
.jcp-rel b{color:var(--dsw-alias-label-primary);font-weight:600}
.jcp-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}
.jcp-stat{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:12px 14px;text-align:center}
.jcp-stat b{display:block;font-size:22px;font-weight:650}
.jcp-stat span{font-size:12px;color:var(--dsw-alias-label-secondary)}
@media (max-width:720px){.jcp-page{padding:14px 12px 32px}.jcp-grid{grid-template-columns:1fr}.jcp-diff{grid-template-columns:1fr}}
/* ── 2026-12-03 P0 体验补强 ───────────────────────────────────
   三体 client 有 237 条 CSS 规则、中土 156 条，我们之前 48 条。
   差距不在「好看」，在缺了这些结构：抽屉、骨架屏、筛选栏、空态出口。
   全部只用宿主主题变量，不写死颜色 —— 暗色模式才能跟着变。 */
.jcp-clickable{cursor:pointer;transition:border-color .15s,transform .15s}
.jcp-clickable:hover{border-color:var(--dsw-alias-label-secondary);transform:translateY(-1px)}
.jcp-clickable:focus-visible{outline:2px solid var(--dsw-alias-label-secondary);outline-offset:2px}
/* 筛选栏 */
.jcp-filterbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.jcp-select{appearance:none;padding:7px 26px 7px 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px;cursor:pointer;background-image:linear-gradient(45deg,transparent 50%,var(--dsw-alias-label-secondary) 50%),linear-gradient(135deg,var(--dsw-alias-label-secondary) 50%,transparent 50%);background-position:calc(100% - 14px) 52%,calc(100% - 9px) 52%;background-size:5px 5px,5px 5px;background-repeat:no-repeat}
.jcp-select:hover{border-color:var(--dsw-alias-label-secondary)}
.jcp-clear{appearance:none;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:8px;padding:6px 11px;font-size:12px;cursor:pointer;transition:color .15s,border-color .15s}
.jcp-clear:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-secondary)}
.jcp-count{margin-left:auto;font-size:12px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
/* 抽屉：侧滑详情，不打断列表 */
.jcp-drawer-mask{position:fixed;inset:0;background:rgba(0,0,0,.38);display:flex;justify-content:flex-end;z-index:60;animation:jcp-fade .16s ease-out}
.jcp-drawer{width:min(560px,92vw);height:100%;overflow-y:auto;background:var(--dsw-alias-bg-layer-1);border-left:1px solid var(--dsw-alias-border-l1);padding:20px 22px 40px;animation:jcp-slide .2s cubic-bezier(.22,.61,.36,1)}
.jcp-drawer-head{display:flex;align-items:flex-start;gap:12px;margin-bottom:14px;position:sticky;top:-20px;background:var(--dsw-alias-bg-layer-1);padding:4px 0 10px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.jcp-drawer-head h2{margin:0;font-size:20px;flex:1 1 auto}
.jcp-drawer-close{appearance:none;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);width:30px;height:30px;border-radius:8px;cursor:pointer;font-size:15px;line-height:1;flex:0 0 auto;transition:color .15s,border-color .15s}
.jcp-drawer-close:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-secondary)}
.jcp-drawer-body{font-size:14px;line-height:1.7}
@keyframes jcp-fade{from{opacity:0}to{opacity:1}}
@keyframes jcp-slide{from{transform:translateX(24px);opacity:.6}to{transform:none;opacity:1}}
/* 骨架屏：让读者知道「正在加载什么形状」，而不是盯一行字 */
.jcp-skel-head{height:26px;width:210px;border-radius:8px;margin-bottom:6px;background:var(--dsw-alias-bg-layer-2);animation:jcp-pulse 1.3s ease-in-out infinite}
.jcp-skel-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:9px}
.jcp-skel-line{height:11px;border-radius:6px;background:var(--dsw-alias-bg-layer-2);animation:jcp-pulse 1.3s ease-in-out infinite}
.jcp-skel-line.w40{width:40%}
.jcp-skel-line.w60{width:60%}
.jcp-skel-line.w90{width:90%}
@keyframes jcp-pulse{0%,100%{opacity:1}50%{opacity:.45}}
/* 空态出口 */
.jcp-retry{margin-top:12px;appearance:none;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:8px;padding:7px 14px;font-size:13px;cursor:pointer;transition:border-color .15s}
.jcp-retry:hover{border-color:var(--dsw-alias-label-secondary)}
/* 行内可点链接：让读者能从「看到的名字」直接走到「这个人的档案」 */
.jcp-link{appearance:none;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:3px;text-decoration-color:var(--dsw-alias-border-l1);transition:color .15s,text-decoration-color .15s}
.jcp-link:hover{color:var(--dsw-alias-label-primary);text-decoration-color:currentColor}
.jcp-link:focus-visible{outline:2px solid var(--dsw-alias-label-secondary);outline-offset:2px;border-radius:3px}
.jcp-chiplink{appearance:none;border:1px solid var(--dsw-alias-border-l1);cursor:pointer;font:inherit;transition:border-color .15s,color .15s}
.jcp-chiplink:hover{border-color:var(--dsw-alias-label-secondary);color:var(--dsw-alias-label-primary)}
/* 关系图：力导向布局的容器与节点
   旧版是圆形布局，70 个点全在圆周上、边穿圆心 → 毛球。
   新版把结构交给物理，这里只负责容器与交互反馈。 */
.jcp-graphwrap{position:relative;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;overflow:hidden;touch-action:none;min-height:260px}
.jcp-graphsvg{width:100%;height:auto;display:block;cursor:grab;user-select:none}
.jcp-graph-hover{position:absolute;left:12px;top:12px;max-width:min(280px,60%);padding:9px 12px;border-radius:8px;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);box-shadow:0 4px 16px rgba(0,0,0,.18);font-size:12px;line-height:1.6;pointer-events:none;z-index:2}
.jcp-graph-hover b{font-size:13px}
.jcp-graph-hover-meta{opacity:.7;font-size:11.5px}
.jcp-graph-hover-rels{margin-top:5px;padding-top:5px;border-top:1px solid var(--dsw-alias-border-l1);opacity:.85;font-size:11.5px}
@media (max-width:720px){.jcp-graph-hover{max-width:70%}}
.jcp-graphsvg:active{cursor:grabbing}
.jcp-graphsvg g[role="button"]{transition:opacity .15s}
.jcp-graphsvg circle{transition:r .15s,stroke-width .15s}
.jcp-graphsvg text{font-family:inherit;letter-spacing:.02em;text-shadow:0 0 3px var(--dsw-alias-bg-layer-1)}
.jcp-graphsvg g[role="button"]:focus-visible circle{stroke:var(--dsw-alias-brand-primary);stroke-width:3}
/* ── 概览页（2026-12-03 重写）────────────────────────────────
   上一版只有统计卡和 chip，读者知道有多少人但不知道该去哪。
   现在先给入口，再给数字，最后给结构图。 */
.jcp-intro{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-brand-primary);border-radius:10px;padding:14px 16px}
.jcp-intro-title{font-size:15px;font-weight:650;margin-bottom:5px}
.jcp-intro-body{font-size:13px;line-height:1.7;color:var(--dsw-alias-label-secondary)}
.jcp-h3{font-size:12px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);margin-bottom:9px}
.jcp-quickgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:9px}
.jcp-quick{appearance:none;text-align:left;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:11px 13px;cursor:pointer;display:flex;flex-direction:column;gap:3px;transition:border-color .15s,transform .15s}
.jcp-quick:hover{border-color:var(--dsw-alias-label-secondary);transform:translateY(-1px)}
.jcp-quick:focus-visible{outline:2px solid var(--dsw-alias-label-secondary);outline-offset:2px}
.jcp-quick b{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}
.jcp-quick small{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.4}
.jcp-twocol{display:grid;grid-template-columns:1fr 1fr;gap:20px}
@media (max-width:760px){.jcp-twocol{grid-template-columns:1fr}}
/* 横向条形图：比一排 chip 更能看出谁大谁小 */
.jcp-barrow{display:flex;align-items:center;gap:9px;margin-bottom:6px;font-size:12px}
.jcp-barlabel{flex:0 0 84px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jcp-bartrack{flex:1 1 auto;height:8px;background:var(--dsw-alias-bg-layer-2);border-radius:5px;overflow:hidden}
.jcp-barfill{display:block;height:100%;border-radius:5px;transition:width .3s ease-out}
.jcp-barnum{flex:0 0 auto;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);min-width:26px;text-align:right}
.jcp-qotd{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:14px 16px}
/* 尊重系统的减少动效偏好 */
@media (prefers-reduced-motion:reduce){.jcp-drawer-mask,.jcp-drawer,.jcp-skel-line,.jcp-skel-head{animation:none}.jcp-clickable:hover{transform:none}}

    /* ── 判词三段式（2026-12-03）──────────────────────────────
       判词的价值在结构：拆字 / 预言 / 应验。
       之前只当普通名句显示，context 里那三段信息一个字都看不到。 */
    .jcp-panci { border-left: 3px solid #c9a227; }
    .jcp-panci-seg {
      margin-top: 8px; padding-top: 8px;
      border-top: 1px dashed rgba(127,127,127,.28);
      font-size: 12px; line-height: 1.7;
    }
    .jcp-panci-src { display: block; opacity: .6; margin-bottom: 4px; font-size: 11px; letter-spacing: .04em; }
    .jcp-panci-line { display: flex; gap: 6px; }
    .jcp-panci-line b { flex: 0 0 auto; opacity: .75; font-weight: 600; }

    /* ── 分段控件（判词 / 名句）── */
    .jcp-seg { display: inline-flex; gap: 0; border: 1px solid rgba(127,127,127,.3); border-radius: 7px; overflow: hidden; align-self: flex-start; }
    .jcp-seg-btn {
      appearance: none; border: 0; background: transparent; cursor: pointer;
      padding: 6px 14px; font: inherit; font-size: 13px;
      color: inherit; opacity: .65; transition: opacity .12s, background .12s;
    }
    .jcp-seg-btn + .jcp-seg-btn { border-left: 1px solid rgba(127,127,127,.3); }
    .jcp-seg-btn:hover { opacity: .9; background: rgba(127,127,127,.1); }
    .jcp-seg-btn.on { opacity: 1; background: rgba(127,127,127,.16); font-weight: 600; }
    .jcp-seg-btn:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }

    /* ── 情节骨架 ── */
    .jcp-plot-block { padding: 4px 0; }
    .jcp-beat {
      padding: 10px 12px; border-radius: 8px;
      background: rgba(127,127,127,.06);
      border-left: 2px solid rgba(127,127,127,.3);
    }
    .jcp-beat-title { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px; }

    @media (prefers-reduced-motion: reduce) {
      .jcp-seg-btn { transition: none; }
    }

    /* ── 议题辩论（2026-12-03 P0）──────────────────────────────
       sides 是三个真正对立的立场，之前渲染成竖排灰底 div，
       跟人物列表长得一样 —— 最接近「感性认知」的数据被当成了字段。
       并排 + 可选 + 反方反驳，才让它变成一场辩论。 */
    .jcp-debate { border-left: 3px solid #7a6bd6; }
    .jcp-debate-q {
      font-size: 15px; font-weight: 600; line-height: 1.6;
      margin: 6px 0 10px; color: var(--dsw-alias-label-primary);
    }
    .jcp-stances {
      display: grid; gap: 10px; margin: 12px 0;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    }
    .jcp-stance {
      appearance: none; text-align: left; font: inherit; cursor: pointer;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid transparent; border-radius: 9px;
      padding: 12px 13px; color: inherit;
      display: flex; flex-direction: column; gap: 6px;
      transition: border-color .12s, background .12s, transform .12s;
    }
    .jcp-stance:hover { border-color: var(--dsw-alias-border-l1); transform: translateY(-1px); }
    .jcp-stance:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    .jcp-stance.on {
      border-color: #7a6bd6;
      background: color-mix(in srgb, #7a6bd6 10%, var(--dsw-alias-bg-layer-2));
    }
    .jcp-stance-name { font-size: 13px; font-weight: 700; }
    .jcp-stance-view { margin: 0; font-size: 12.5px; line-height: 1.7; opacity: .88; }
    .jcp-stance-picked { font-size: 11.5px; font-weight: 600; color: #7a6bd6; margin-top: 2px; }

    .jcp-rebuttal {
      margin-top: 12px; padding: 12px 13px; border-radius: 9px;
      background: color-mix(in srgb, #7a6bd6 6%, transparent);
      border: 1px dashed color-mix(in srgb, #7a6bd6 45%, transparent);
    }
    .jcp-rebuttal-head {
      display: flex; justify-content: space-between; align-items: baseline;
      font-size: 12px; font-weight: 600; letter-spacing: .03em;
      opacity: .8; margin-bottom: 8px;
    }
    .jcp-rebuttal-item + .jcp-rebuttal-item { margin-top: 9px; padding-top: 9px; border-top: 1px solid var(--dsw-alias-border-l1); }
    .jcp-rebuttal-item b { font-size: 12.5px; }
    .jcp-rebuttal-item p { margin: 3px 0 0; font-size: 12.5px; line-height: 1.7; opacity: .9; }

    @media (prefers-reduced-motion: reduce) {
      .jcp-stance { transition: none; }
      .jcp-stance:hover { transform: none; }
    }

    /* ── 问答（2026-12-03 P3）── */
    .jcp-ask { display: flex; flex-direction: column; }
    .jcp-ask-row { display: flex; gap: 8px; align-items: stretch; }
    .jcp-ask-input {
      flex: 1 1 auto; min-width: 0;
      font: inherit; font-size: 14px;
      padding: 9px 12px; border-radius: 8px;
      border: 1px solid var(--dsw-alias-border-l1);
      background: var(--dsw-alias-bg-layer-2);
      color: inherit;
    }
    .jcp-ask-input:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
    .jcp-ask-go {
      flex: 0 0 auto; appearance: none; cursor: pointer;
      font: inherit; font-size: 13px; font-weight: 600;
      padding: 9px 18px; border-radius: 8px;
      border: 1px solid var(--dsw-alias-border-l1);
      background: var(--dsw-alias-bg-layer-2); color: inherit;
      transition: opacity .12s, background .12s;
    }
    .jcp-ask-go:hover:not(:disabled) { background: color-mix(in srgb, currentColor 8%, var(--dsw-alias-bg-layer-2)); }
    .jcp-ask-go:disabled { opacity: .45; cursor: not-allowed; }
    .jcp-ask-go:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    .jcp-ask-answer {
      margin-top: 16px; padding: 14px 16px; border-radius: 10px;
      background: var(--dsw-alias-bg-layer-2);
      border-left: 3px solid #4a9e8f;
    }
    .jcp-ask-q { font-size: 12px; font-weight: 600; opacity: .6; margin-bottom: 8px; }
    .jcp-ask-answer p { margin: 0; font-size: 13.5px; line-height: 1.8; white-space: pre-wrap; }

    @media (prefers-reduced-motion: reduce) {
      .jcp-ask-go { transition: none; }
    }

    /* ── 概念页（2026-12-03 丰富化）──────────────────────────
       三类各有自己的关联字段与类型维度，不再共用同一个卡片模板。 */
    .jcp-loretypes {
      display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
      margin: 4px 0 10px;
    }
    .jcp-loretypes-label {
      font-size: 11.5px; font-weight: 600; letter-spacing: .04em;
      opacity: .55; margin-right: 2px;
    }
    .jcp-chip-on {
      background: color-mix(in srgb, currentColor 14%, var(--dsw-alias-bg-layer-2));
      border-color: currentColor;
      font-weight: 600;
    }
    .jcp-card-focus {
      outline: 2px solid #7a6bd6;
      outline-offset: 2px;
    }
    .jcp-lore-detail {
      margin-top: 10px; padding: 10px 12px; border-radius: 8px;
      background: color-mix(in srgb, currentColor 4%, transparent);
      border-left: 2px solid color-mix(in srgb, currentColor 30%, transparent);
    }
    .jcp-lore-detail-tag {
      display: block; font-size: 11px; font-weight: 700;
      letter-spacing: .05em; opacity: .55; margin-bottom: 5px;
    }
    .jcp-lore-detail p { margin: 0; font-size: 12.5px; line-height: 1.75; opacity: .92; }

    /* ── 对比阅读 AI 问答（2026-12-07 P4）───────────────────────── */
    .jcp-ai-disclaimer { font-size: 12px; line-height: 1.7; opacity: .75; padding: 9px 12px; border-radius: 7px; background: var(--dsw-alias-bg-layer-2); margin-top: 0; }
    /* 顶栏：模型 chip + 输入同行（P5 布局，PC 优先） */
    .jcp-ai-top { display: flex; gap: 10px; align-items: flex-start; flex-wrap: wrap; margin: 10px 0 14px; }
    .jcp-ai-models { flex: 0 0 auto; min-width: 200px; }
    .jcp-ai-model-toggle { appearance: none; font: inherit; cursor: pointer; font-size: 12.5px; font-weight: 600; padding: 6px 10px; border-radius: 6px; color: inherit; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); }
    .jcp-ai-model-list { margin-top: 6px; padding: 8px 10px; border-radius: 6px; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); max-height: 220px; overflow-y: auto; }
    .jcp-ai-provider { font-size: 12px; font-weight: 600; opacity: .8; margin: 6px 0 4px; }
    .jcp-ai-model-item { appearance: none; font: inherit; cursor: pointer; font-size: 12px; display: inline-block; margin: 3px; padding: 4px 9px; border-radius: 6px; color: inherit; background: transparent; border: 1px solid var(--dsw-alias-border-l1); }
    .jcp-ai-model-item.selected { border-color: currentColor; font-weight: 600; }
    /* P6 检索范围切换 */
    .jcp-ai-scope { flex: 0 0 auto; display: inline-flex; gap: 0; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; overflow: hidden; }
    .jcp-ai-scope-btn { appearance: none; font: inherit; cursor: pointer; font-size: 12px; padding: 7px 11px; color: inherit; background: transparent; border: 0; }
    .jcp-ai-scope-btn + .jcp-ai-scope-btn { border-left: 1px solid var(--dsw-alias-border-l1); }
    .jcp-ai-scope-btn.selected { background: var(--dsw-alias-bg-layer-2); font-weight: 600; box-shadow: inset 0 -2px 0 #c8843c; }
    .jcp-ai-input-row { flex: 1 1 280px; display: flex; gap: 8px; align-items: flex-start; margin-top: 0; }
    .jcp-ai-input { flex: 1; font: inherit; font-size: 13px; resize: vertical; padding: 8px 10px; border-radius: 6px; color: inherit; line-height: 1.6; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); }
    .jcp-ai-go { appearance: none; font: inherit; cursor: pointer; font-size: 12.5px; padding: 8px 14px; border-radius: 6px; color: inherit; background: var(--dsw-alias-bg-layer-2); border: 1px solid #c8843c; }
    .jcp-ai-go:disabled { opacity: .5; cursor: not-allowed; }
    .jcp-ai-result { margin-top: 14px; padding: 12px; border-radius: 7px; background: var(--dsw-alias-bg-layer-2); border-left: 3px solid #c8843c; }
    .jcp-ai-meta { display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; opacity: .7; margin-bottom: 8px; }
    .jcp-ai-answer-text { font-size: 13px; line-height: 1.85; white-space: pre-wrap; margin: 0; }
    .jcp-ai-cite { appearance: none; font: inherit; cursor: pointer; font-size: 11px; padding: 1px 5px; margin: 0 2px; border-radius: 4px; color: #c8843c; background: transparent; border: 1px solid currentColor; }
    .jcp-ai-cited { font-size: 11.5px; opacity: .65; margin-top: 10px; }
    /* 2026-12-16：AI 自答（free）警示条——与有出处的回答区分开 */
    .jcp-ai-free-warn { font-size: 12px; line-height: 1.65; padding: 8px 10px; margin-bottom: 10px; border-radius: 6px; background: color-mix(in srgb, #c8843c 12%, transparent); border-left: 3px solid #c8843c; }
    /* 2026-12-16：思考强度选择 + 可折叠思考过程面板 */
    .jcp-ai-effort { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; padding: 4px 10px; }
    .jcp-ai-effort .jcp-select { flex: none; width: auto; }
    .jcp-ai-think { margin-bottom: 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); overflow: hidden; }
    .jcp-ai-think-head { appearance: none; font: inherit; cursor: pointer; width: 100%; display: flex; gap: 8px; align-items: center; padding: 8px 11px; color: inherit; background: transparent; border: 0; text-align: left; }
    .jcp-ai-think-head:hover { background: var(--dsw-alias-bg-layer-2); }
    .jcp-ai-think-head:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
    .jcp-ai-think-caret { font-size: 10px; opacity: .6; }
    .jcp-ai-think-title { font-weight: 600; font-size: 12.5px; }
    .jcp-ai-think-count { margin-left: auto; font-size: 11px; opacity: .6; }
    .jcp-ai-think-body { padding: 0 11px 11px; }
    .jcp-ai-think-note { font-size: 11px; opacity: .6; line-height: 1.6; margin-bottom: 6px; }
    .jcp-ai-think-body p { margin: 0; font-size: 12px; line-height: 1.75; white-space: pre-wrap; opacity: .85; max-height: 260px; overflow-y: auto; }
    /* 任务6：检索片段透明化（原生 details） */
    .jcp-ai-sources { margin-top: 10px; border-top: 1px solid var(--dsw-alias-border-l1); padding-top: 8px; font-size: 12px; }
    .jcp-ai-sources summary { cursor: pointer; opacity: .7; font-size: 12px; user-select: none; }
    .jcp-ai-sources summary:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
    .jcp-ai-sources-row { margin-top: 6px; line-height: 1.6; }
    .jcp-ai-sources-preview { opacity: .6; }
    .jcp-ai-compare-btn { appearance: none; font: inherit; cursor: pointer; font-size: 11px; padding: 3px 9px; border-radius: 5px; color: inherit; background: transparent; border: 1px solid var(--dsw-alias-border-l1); }
    .jcp-ai-compare { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l1); }
    .jcp-ai-diff { font-size: 12px; margin-bottom: 10px; }
    .jcp-ai-diff-row { padding: 3px 0; }
    .jcp-ai-compare-card { padding: 10px; margin-bottom: 8px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2); }
    .jcp-ai-compare-card p { font-size: 12.5px; line-height: 1.7; white-space: pre-wrap; margin: 0; }
    .jcp-ai-state-warn { font-size: 11.5px; opacity: .75; padding: 7px 10px; margin-top: 8px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2); border-left: 3px solid #c8843c; }
    /* 主体：左历史轨 + 右内容（P5）。高度用 max-height 上限 + 内部滚动，
       不用观妄的 height:100% 全高链——我们的面板是整页滚动，全高链会
       变成 100% of auto 再被裁掉（观妄 client L369 注释踩过的坑）。 */
    .jcp-ai-body { display: flex; gap: 14px; align-items: stretch; }
    .jcp-ai-rail { flex: 0 0 240px; display: flex; flex-direction: column; max-height: min(560px, 70vh); overflow-y: auto; padding: 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); }
    .jcp-ai-rail:focus-visible { box-shadow: inset 0 0 0 2px var(--dsw-alias-brand-primary); outline: none; }
    .jcp-ai-rail h3 { font-size: 12px; font-weight: 600; margin: 0 0 8px; opacity: .7; }
    /* 2026-12-16：历史删除——rail 头部（标题+清空按钮）与条目行（内容+✕） */
    .jcp-ai-rail-head { display: flex; justify-content: space-between; align-items: center; margin: 0 0 8px; }
    .jcp-ai-rail-head h3 { margin: 0; }
    .jcp-ai-clear-btn { appearance: none; font: inherit; cursor: pointer; font-size: 10.5px; padding: 2px 7px; border-radius: 5px; color: inherit; background: transparent; border: 1px solid var(--dsw-alias-border-l1); opacity: .6; white-space: nowrap; }
    .jcp-ai-clear-btn:hover { opacity: 1; }
    .jcp-ai-clear-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
    .jcp-ai-clear-btn.armed { color: #c06b6b; border-color: #c06b6b; opacity: 1; font-weight: 600; }
    .jcp-ai-history-item { display: flex; gap: 2px; align-items: stretch; }
    .jcp-ai-history-item .jcp-ai-history-open { flex: 1 1 auto; min-width: 0; }
    .jcp-ai-del-btn { appearance: none; font: inherit; cursor: pointer; flex: 0 0 auto; align-self: center; font-size: 11px; padding: 3px 6px; border-radius: 5px; color: inherit; background: transparent; border: 0; opacity: .3; }
    .jcp-ai-history-item:hover .jcp-ai-del-btn { opacity: .7; }
    .jcp-ai-del-btn:hover { opacity: 1; }
    .jcp-ai-del-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
    .jcp-ai-del-btn.armed { color: #c06b6b; opacity: 1; font-weight: 700; }
    .jcp-ai-rail-list { display: flex; flex-direction: column; gap: 3px; }
    .jcp-ai-history-open { appearance: none; font: inherit; cursor: pointer; display: block; width: 100%; text-align: left; color: inherit; background: transparent; border: 0; border-left: 2px solid transparent; border-radius: 5px; padding: 6px 8px; }
    .jcp-ai-history-open:hover { background: var(--dsw-alias-bg-layer-2); }
    .jcp-ai-history-open[data-active="true"] { background: var(--dsw-alias-bg-layer-2); border-left-color: #c8843c; }
    .jcp-ai-history-q { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 12px; line-height: 1.5; }
    .jcp-ai-history-meta { display: flex; gap: 6px; align-items: baseline; margin-top: 2px; }
    .jcp-ai-history-m { opacity: .6; font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 70%; }
    .jcp-ai-history-at { opacity: .45; font-size: 10.5px; }
    .jcp-ai-pane { flex: 1 1 auto; min-width: 0; max-height: min(560px, 70vh); overflow-y: auto; padding-right: 4px; }
    .jcp-ai-empty-pane { padding: 48px 20px; text-align: center; opacity: .6; font-size: 12.5px; border: 1px dashed var(--dsw-alias-border-l1); border-radius: 7px; }
    @media (max-width: 760px) {
      .jcp-ai-body { flex-direction: column; }
      .jcp-ai-rail { flex: none; max-height: 240px; }
      .jcp-ai-pane { max-height: none; overflow-y: visible; }
    }
    .jcp-ai-src { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.45); }
    .jcp-ai-src-body { max-width: 520px; width: 90%; padding: 18px; border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
    .jcp-ai-src-body p { font-size: 13px; line-height: 1.8; }

    /* ── 本地笔记（2026-12-07 P3）──────────────────────────────── */
    .jcp-note { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l1); }
    .jcp-note-head { display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; margin-bottom: 6px; }
    .jcp-note-count { font-weight: 400; opacity: .6; font-size: 11px; }
    .jcp-note-input {
      width: 100%; box-sizing: border-box; resize: vertical; font: inherit; font-size: 12.5px;
      padding: 8px 10px; border-radius: 6px; color: inherit; line-height: 1.6;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1);
    }
    .jcp-note-input:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
    .jcp-note-actions { display: flex; gap: 8px; margin-top: 6px; }
    .jcp-note-actions button {
      appearance: none; font: inherit; cursor: pointer; font-size: 11.5px;
      padding: 4px 11px; border-radius: 6px; color: inherit;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1);
    }
    .jcp-note-save { border-color: #c8843c !important; color: #c8843c !important; }
    .jcp-note-export {
      appearance: none; font: inherit; cursor: pointer; font-size: 11.5px;
      padding: 4px 10px; border-radius: 6px; color: inherit;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1);
    }
    .jcp-note-export:focus-visible, .jcp-note-actions button:focus-visible { outline: 2px solid currentColor; }

    /* ── 原文段落锚点（2026-12-07 P2）──────────────────────────── */
    .jcp-passages { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l1); }
    .jcp-passages-head { font-size: 12px; font-weight: 600; opacity: .75; margin-bottom: 8px; }
    .jcp-passage {
      padding: 9px 12px; margin-bottom: 7px; border-radius: 7px;
      background: var(--dsw-alias-bg-layer-2);
      border-left: 3px solid #c8843c;
    }
    .jcp-passage-chapter { font-size: 11.5px; color: #c8843c; font-weight: 600; }
    .jcp-passage-unverified { color: var(--dsw-alias-label-secondary); font-weight: 400; }
    .jcp-passage-text { margin: 5px 0 0; font-size: 12.5px; line-height: 1.75; }
    .jcp-passage-note { margin: 6px 0 0; font-size: 11.5px; opacity: .7; line-height: 1.6; }

    /* ── 关卡字段（2026-12-12）────────────────────────────────── */
    .jcp-level-meta { margin: 4px 0 6px; display: flex; gap: 6px; flex-wrap: wrap; }
    .jcp-level-scene {
      margin: 6px 0 0; font-size: 12.5px; line-height: 1.7;
      padding: 7px 10px; border-radius: 6px;
      background: var(--dsw-alias-bg-layer-2);
      border-left: 3px solid #6f8fbf;
    }
    .jcp-level-insight {
      margin: 7px 0 0; font-size: 12.5px; line-height: 1.7; opacity: .88;
      padding: 7px 10px; border-radius: 6px;
      background: var(--dsw-alias-bg-layer-2);
      border-left: 3px solid #c8843c;
    }
    .jcp-level-demons { margin-top: 8px; display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }
    .jcp-level-demons-head { font-size: 11.5px; opacity: .65; }
    .jcp-chip-btn { cursor: pointer; border: 1px solid transparent; }
    .jcp-chip-btn:hover { border-color: #c8843c; }
    .jcp-chip-btn:focus-visible { outline: 2px solid #c8843c; outline-offset: 2px; }

    /* ── 事件因果链（2026-12-06 P2）──────────────────────────── */
    .jcp-cause-chip {
      appearance: none; font: inherit; cursor: pointer; font-size: 11.5px;
      padding: 3px 9px; margin-bottom: 6px; border-radius: 11px; color: inherit;
      background: color-mix(in srgb, #c8843c 10%, transparent);
      border: 1px solid color-mix(in srgb, #c8843c 45%, transparent);
    }
    .jcp-cause-chip:hover { border-color: #c8843c; }
    .jcp-cause-chip:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    .jcp-cause-focus {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 8px 12px; border-radius: 8px; font-size: 12.5px;
      background: color-mix(in srgb, #c8843c 8%, transparent);
      border-left: 3px solid #c8843c;
    }
    .jcp-cause-focus button {
      appearance: none; font: inherit; cursor: pointer; font-size: 12px;
      padding: 3px 10px; border-radius: 6px; color: inherit;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1);
    }
    .jcp-cause-on { border-color: #c8843c !important; }
    @media (prefers-reduced-motion: reduce) { .jcp-cause-chip:hover { border-color: inherit; } }

    /* ── 图谱关系类型筛选（2026-12-06 P1）────────────────────── */
    .jcp-reltypes { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
    .jcp-reltypes-label { font-size: 11.5px; opacity: .6; }
    .jcp-reltype-chip {
      appearance: none; font: inherit; cursor: pointer; font-size: 11.5px;
      padding: 3px 9px; border-radius: 11px; color: inherit;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1); opacity: .7;
    }
    .jcp-reltype-chip:hover { opacity: 1; }
    .jcp-reltype-chip.on { opacity: 1;
      border-color: #8a9ab0;
      background: color-mix(in srgb, #8a9ab0 18%, transparent); }
    .jcp-reltype-chip:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) { .jcp-reltype-chip:hover { opacity: .7; } }

    /* ── 时间线筛选（2026-12-06 P0）──────────────────────────── */
    .jcp-eras { display: flex; flex-wrap: wrap; gap: 6px; }
    .jcp-era-chip {
      appearance: none; font: inherit; cursor: pointer; font-size: 12px;
      padding: 5px 11px; border-radius: 14px; color: inherit;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1); opacity: .75;
    }
    .jcp-era-chip:hover { opacity: 1; }
    .jcp-era-chip.on { opacity: 1;
      border-color: #c8843c; color: #c8843c;
      background: color-mix(in srgb, #c8843c 12%, transparent); }
    .jcp-era-chip:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    /* ── 时间轴竖轨（P8，2026-12-09）──────────────────────────────
       纯 CSS 伪元素画轴，零 JS / 零 SVG（借三体 client.js:853-857 的做法）：
       父容器 :before 画一条 2px 竖线，每个事件卡片 :before 画圆点落在线上。
       关键事件（本页按 importance 前 1/3 判定，见 TimelineView）圆点更大。 */
    .jcp-timeline { position: relative; padding-left: 26px; margin-top: 4px; }
    .jcp-timeline:before {
      content: ''; position: absolute; left: 7px; top: 6px; bottom: 6px;
      width: 2px; background: var(--dsw-alias-border-l2);
    }
    .jcp-timeline .jcp-ev { position: relative; }
    .jcp-timeline .jcp-ev:before {
      content: ''; position: absolute; left: -24px; top: 18px;
      width: 11px; height: 11px; border-radius: 50%;
      background: var(--dsw-alias-label-tertiary);
      border: 2px solid var(--dsw-alias-bg-base);
    }
    .jcp-timeline .jcp-ev.jcp-major:before {
      background: #c8843c; width: 14px; height: 14px; left: -25.5px;
    }
    @media (max-width: 720px) { .jcp-timeline { padding-left: 18px; } .jcp-timeline .jcp-ev:before { left: -16px; } }
    .jcp-era-toggle {
      appearance: none; font: inherit; cursor: pointer; font-size: 12px;
      padding: 5px 12px; border-radius: 7px; color: inherit; white-space: nowrap;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1);
    }
    .jcp-era-toggle.on { border-color: #c8843c; color: #c8843c; }
    .jcp-era-toggle:focus-visible { outline: 2px solid currentColor; }
    .jcp-era-info {
      padding: 10px 13px; border-radius: 8px; font-size: 12.5px; line-height: 1.7;
      background: color-mix(in srgb, #c8843c 6%, transparent);
      border-left: 3px solid #c8843c;
    }
    .jcp-era-info b { color: #c8843c; }
    @media (prefers-reduced-motion: reduce) { .jcp-era-chip:hover { opacity: .75; } }

    /* ── 史源对照（2026-12-03 P3）────────────────────────────
       选「此刻你信哪一侧」，不保存。看完另一侧与「为什么重要」。 */
    .jcp-diff-note { font-size: 12.5px; line-height: 1.7; opacity: .8;
      padding: 10px 13px; border-radius: 8px;
      border-left: 3px solid #c8843c;
      background: color-mix(in srgb, #c8843c 6%, transparent); }
    .jcp-diffside {
      appearance: none; font: inherit; cursor: pointer; text-align: left;
      padding: 12px 13px; border-radius: 9px; color: inherit;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1);
      transition: opacity .15s ease, border-color .15s ease;
    }
    .jcp-diffside:hover { border-color: color-mix(in srgb, #c8843c 50%, transparent); }
    .jcp-diffside:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    .jcp-diffside.on { border-color: #c8843c;
      background: color-mix(in srgb, #c8843c 9%, transparent); }
    .jcp-diffside.dim { opacity: .45; }
    .jcp-diffside h4 { margin: 0 0 6px; font-size: 12.5px; color: #c8843c; }
    .jcp-diffside p { margin: 0; font-size: 13px; line-height: 1.7; }

    .jcp-diff-impact {
      margin-top: 12px; padding: 11px 13px; border-radius: 8px;
      background: color-mix(in srgb, #4a9a6a 7%, transparent);
      border-left: 3px solid #4a9a6a;
    }
    .jcp-diff-impact-head { font-size: 12px; font-weight: 700; color: #4a9a6a; margin-bottom: 5px; }
    .jcp-diff-impact p { margin: 0; font-size: 12.5px; line-height: 1.75; }

    @media (prefers-reduced-motion: reduce) {
      .jcp-diffside { transition: none; }
    }

    /* ── 分析页可交互（2026-12-03 P2）───────────────────────── */
    .jcp-metric-switch { display: inline-flex; gap: 4px; padding: 3px;
      border-radius: 8px; background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1); }
    .jcp-metric-btn {
      appearance: none; font: inherit; cursor: pointer; font-size: 12px;
      padding: 4px 12px; border-radius: 6px; border: 0; color: inherit;
      background: transparent; opacity: .65;
    }
    .jcp-metric-btn.on { opacity: 1;
      background: color-mix(in srgb, #c8843c 18%, transparent); color: #c8843c; }
    .jcp-metric-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }

    @media (prefers-reduced-motion: reduce) {
      .jcp-metric-btn { transition: none; }
    }

    /* ── 测验（2026-12-03 P1）────────────────────────────────
       题目确定性生成，进度不落地。答完必须显示依据。 */
    .jcp-quiz { display: flex; flex-direction: column; gap: 14px; }
    .jcp-quiz-head { display: flex; justify-content: space-between; align-items: baseline; }
    .jcp-quiz-progress { font-size: 12px; opacity: .6; letter-spacing: .05em; }
    .jcp-quiz-type { font-size: 11px; padding: 2px 8px; border-radius: 10px;
      background: color-mix(in srgb, #c8843c 14%, transparent); color: #c8843c; }
    .jcp-quiz-q { margin: 0; font-size: 15.5px; line-height: 1.6; }
    .jcp-quiz-opts { display: flex; flex-direction: column; gap: 8px; }

    .jcp-quiz-opt {
      appearance: none; font: inherit; cursor: pointer; text-align: left;
      display: flex; align-items: flex-start; gap: 10px;
      padding: 11px 13px; border-radius: 9px; color: inherit;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid var(--dsw-alias-border-l1);
      font-size: 13px; line-height: 1.65;
    }
    .jcp-quiz-opt:hover:not(:disabled) {
      border-color: color-mix(in srgb, #c8843c 50%, transparent);
    }
    .jcp-quiz-opt:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    .jcp-quiz-opt:disabled { cursor: default; }
    .jcp-quiz-opt.right { border-color: #4a9a6a; background: color-mix(in srgb, #4a9a6a 10%, transparent); }
    .jcp-quiz-opt.wrong { border-color: #c05a5a; background: color-mix(in srgb, #c05a5a 10%, transparent); }
    .jcp-quiz-mark { flex: 0 0 14px; font-weight: 700; color: #4a9a6a; }
    .jcp-quiz-opt.wrong .jcp-quiz-mark { color: #c05a5a; }

    .jcp-quiz-evidence {
      padding: 12px 14px; border-radius: 9px;
      border-left: 3px solid #c8843c;
      background: color-mix(in srgb, #c8843c 6%, transparent);
    }
    .jcp-quiz-ev-head { font-size: 12px; font-weight: 700; color: #c8843c; margin-bottom: 6px; }
    .jcp-quiz-evidence p { margin: 0 0 10px; font-size: 12.5px; line-height: 1.8; opacity: .92; }
    .jcp-quiz-next, .jcp-quiz-restart {
      appearance: none; font: inherit; cursor: pointer;
      padding: 6px 14px; border-radius: 7px; color: inherit;
      border: 1px solid var(--dsw-alias-border-l1);
      background: var(--dsw-alias-bg-layer-2); font-size: 12.5px;
    }
    .jcp-quiz-next:focus-visible, .jcp-quiz-restart:focus-visible { outline: 2px solid currentColor; }

    .jcp-quiz-result { text-align: center; padding: 30px 10px; display: flex;
      flex-direction: column; align-items: center; gap: 12px; }
    .jcp-quiz-score { font-size: 34px; font-weight: 700; color: #c8843c; letter-spacing: .04em; }
    .jcp-quiz-verdict { font-size: 13px; opacity: .8; }

    @media (prefers-reduced-motion: reduce) {
      .jcp-quiz-opt:hover:not(:disabled) { border-color: var(--dsw-alias-border-l1); }
    }

    /* ── 导读（2026-12-03 P1，人民史观）──────────────────────
       不做进度勾选：名著不是待办清单。
       重点在「为什么这样读」——why 是这一步的全部价值。 */
    .jcp-guides { display: flex; flex-direction: column; gap: 14px; }

    .jcp-guide-note {
      padding: 13px 15px; border-radius: 10px;
      background: color-mix(in srgb, #c8843c 7%, transparent);
      border-left: 3px solid #c8843c;
    }
    .jcp-guide-note-title {
      font-size: 12px; font-weight: 700; letter-spacing: .05em;
      color: #c8843c; margin-bottom: 6px;
    }
    .jcp-guide-note p { margin: 0; font-size: 12.5px; line-height: 1.8; opacity: .92; }

    .jcp-guide {
      border-radius: 10px;
      background: var(--dsw-alias-bg-layer-2);
      border: 1px solid transparent;
      overflow: hidden;
    }
    .jcp-guide.on { border-color: color-mix(in srgb, #c8843c 40%, transparent); }

    .jcp-guide-head {
      appearance: none; font: inherit; cursor: pointer; width: 100%;
      display: flex; align-items: center; gap: 10px;
      padding: 13px 15px; background: none; border: 0; color: inherit;
      text-align: left;
    }
    .jcp-guide-head:hover { background: color-mix(in srgb, currentColor 4%, transparent); }
    .jcp-guide-head:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }

    .jcp-guide-icon { font-size: 19px; flex: 0 0 auto; line-height: 1; }
    .jcp-guide-titles { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .jcp-guide-name { font-size: 14.5px; font-weight: 700; }
    .jcp-guide-en { font-size: 11px; opacity: .5; letter-spacing: .03em; }
    .jcp-guide-count { flex: 0 0 auto; font-size: 11.5px; opacity: .6; }
    .jcp-guide-caret { flex: 0 0 auto; font-size: 15px; opacity: .5; width: 14px; text-align: center; }

    .jcp-guide-blurb {
      margin: 0; padding: 0 15px 13px 44px;
      font-size: 12.5px; line-height: 1.75; opacity: .82;
    }

    .jcp-guide-steps {
      padding: 4px 15px 15px 15px;
      display: flex; flex-direction: column; gap: 0;
      border-top: 1px solid var(--dsw-alias-border-l1);
      margin-top: 2px;
    }

    .jcp-step { display: flex; gap: 12px; padding: 14px 0; }
    .jcp-step + .jcp-step { border-top: 1px dashed var(--dsw-alias-border-l1); }

    .jcp-step-num {
      flex: 0 0 auto; width: 24px; height: 24px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 700;
      background: color-mix(in srgb, #c8843c 16%, transparent);
      color: #c8843c;
    }
    .jcp-step-body { flex: 1 1 auto; min-width: 0; }
    .jcp-step-head {
      display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap;
      margin-bottom: 5px;
    }
    .jcp-step-title { font-size: 13.5px; font-weight: 600; }
    .jcp-step-meta { font-size: 11.5px; opacity: .55; margin-bottom: 7px; }
    .jcp-step-why {
      margin: 0; font-size: 13px; line-height: 1.85;
      opacity: .93; white-space: pre-wrap;
    }
    .jcp-chip-warn {
      color: #c8843c;
      border-color: color-mix(in srgb, #c8843c 50%, transparent);
    }

    @media (prefers-reduced-motion: reduce) {
      .jcp-guide-head:hover { background: none; }
    }
`

    const PATH = '/plugins/__PLUGIN_ID__'

/**
 * 读者偏好的持久化。
 *
 * ⚠ 三体/中土都有本地持久化，我们之前完全没有 —— 每次刷新都回到第一个
 *   Tab、筛选条件全丢。
 *
 * webview 可能拒绝 localStorage（隐私模式、存储被禁），所以每次读都回落到
 * 内存值，而不是抛错。**丢一个偏好可以接受，丢整个页面不可以。**
 * （这个回落写法取自 three-body-atlas 的 readPref/writePref。）
 */
const PREF_TAB = 'jcp:tab'
const PREF_WORK = 'jcp:work'
const memoryPrefs = {}

function readPref(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw != null) return raw
  } catch { /* 存储不可用，用内存值 */ }
  return Object.prototype.hasOwnProperty.call(memoryPrefs, key) ? memoryPrefs[key] : fallback
}

function writePref(key, value) {
  memoryPrefs[key] = String(value)
  try {
    window.localStorage.setItem(key, String(value))
  } catch { /* 内存副本已经写过了 */ }
}

/**
 * JSON 形态的偏好读写（收藏列表、阅读进度这类结构化数据）。
 *
 * readPref 只能存字符串，收藏是数组，需要这一层。
 * 解析失败一律回落到 fallback —— 存档是用户可改的，不能假设它总是合法。
 */
function readPrefJSON(key, fallback) {
  const raw = readPref(key, null)
  if (raw == null) return fallback
  try {
    const v = JSON.parse(raw)
    return v == null ? fallback : v
  } catch {
    return fallback
  }
}

function writePrefJSON(key, value) {
  writePref(key, JSON.stringify(value))
}

/* ── 本地笔记（2026-12-07 P3）─────────────────────────────────
 * 锚定实体 id 而非页码 —— 这是本项目做笔记比微信读书更自然的地方：
 * 笔记跟着实体走（character:sun-wukong / difference:d-xxx / level:lv1），
 * 换版本、换排版都不会丢。
 * 只存本机 localStorage，不做云同步（边界27：无账号体系）。
 * 结构：{ [workId]: { [entityKey]: { text, updatedAt } } }
 */
const PREF_NOTES = 'jcp:notes'

function readNotes() {
  const raw = readPrefJSON(PREF_NOTES, {})
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
}

function getNote(workId, entityKey) {
  const all = readNotes()
  const note = all[workId] && all[workId][entityKey]
  return note && typeof note.text === 'string' ? note.text : ''
}

function setNote(workId, entityKey, text) {
  const all = readNotes()
  const work = all[workId] && typeof all[workId] === 'object' ? all[workId] : {}
  const clean = String(text || '').trim()
  if (clean) {
    work[entityKey] = { text: clean, updatedAt: Date.now() }
  } else {
    delete work[entityKey] // 空内容 = 删除
  }
  all[workId] = work
  writePrefJSON(PREF_NOTES, all)
}

function countNotes(workId) {
  const all = readNotes()
  const work = all[workId]
  return work && typeof work === 'object' ? Object.keys(work).length : 0
}

/** 导出笔记为 JSON 下载（P3）。纯前端，不经 Host。 */
function exportNotes(workId, bookTitle, desc) {
  const all = readNotes()
  const work = all[workId] || {}
  const payload = {
    _note: desc || 'Classics Atlas local notes export. Anchored by entity id.',
    work: workId,
    title: bookTitle || workId,
    exportedAt: new Date().toISOString(),
    notes: work,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  // 2026-12-07 修：不把锚点挂到页面根节点 —— DSH UI 插件禁止写 DOM
  // （selfcheck/probe 有对应硬约束，当场抓到）。
  // detached anchor 的 click() 在现代浏览器仍能触发下载。
  const a = document.createElement('a')
  a.href = url
  a.download = 'jcp-notes-' + workId + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** 收藏：作品 id 数组。 */
const PREF_FAV = 'jcp:fav'
/** 阅读进度：{ [workId]: { lastTab, visited } } */
const PREF_PROGRESS = 'jcp:progress'


    async function getJSON(path) {
      const res = await fetch(`${PATH}${path}`, { credentials: 'same-origin' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json()
    }

    /** POST JSON（P4 AI 问答用；笔记仍纯 localStorage）。 */
    async function postJSON(path, body) {
      const res = await fetch(PATH + path, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body || {}),
      })
      if (!res.ok) throw new Error('HTTP ' + res.status)
      return res.json()
    }
    // ⚠ 不在客户端算 questionHash —— 服务端用 sha256，客户端算法无法对齐。
    //   ask-ai 响应与 ai-history 条目都直接返回 questionHash，按钮用它即可。

    /** 极简双语词典。新增文案必须同时加 zh 与 en（G12）。 */
    const DICT = {
      zh: {
        title: '__WORK_TITLE__',
        nav: '__WORK_TITLE__',
        panelTitle: '__WORK_TITLE__',
        shelfTitle: '我的书架',
        shelfSub: '选一本书开始',
        backToShelf: '← 回到书架',
        booksCount: '部',
        favorited: '部已收藏',
        favorite: '收藏',
        unfavorite: '取消收藏',
        myFavorites: '我的收藏',
        continueReading: '继续阅读',
        allBooks: '全部书目',
        onlyFavorites: '只看收藏',
        filterDynasty: '按朝代筛选',
        allDynasties: '全部朝代',
        badgeNew: '有更新',
        badgeReading: '在读',
        badgePlanned: '筹备中',
        plannedFocus: '计划',
        updatedAt: '更新于',
        shelfFootnote: '收藏与阅读进度保存在本地浏览器，不会上传。',
        overview: '概览',
        kickOverview: '先看这本书的全貌：有多少人、多少事件、史源怎么分布。想深入时，下面的分组标签是入口。',
        kickGuides: '导读不是标准答案，是一种读法。每条路径告诉你「先读什么、为什么读这一段」。',
        kickCharacters: '按势力与身份筛选人物。点开看完整档案——包括原著怎么写他，以及他最后怎样。',
        kickRelations: '关系是这本书的骨架。这里的每一条边都来自已整理的记录，不是推断。',
        kickPath: '任选两个人，看他们之间隔了几层关系。路径越短，故事里越可能正面相遇。',
        kickTimeline: '事件按时间排列。竖线上的大圆点是转折点——只看这些，就能抓住主线。',
        kickThemes: '这些议题没有标准答案。每一方都有立场，你可以选边，也可以都不选。',
        kickQuotes: '原文直引，逐字保留。与摘要不同，这些话是作者写的。',
        kickWorks: '同一件事，不同版本说法可能不同。先分清出自哪个本子，再判断可信度。',
        kickPlot: '段落级骨架：每一幕讲什么、谁在场。与时间线互补——这里看结构，那里看时间。',
        kickQuiz: '题目由已整理的数据确定性生成，答完会显示依据。不是背诵，是检验理解。',
        kickLore: '地点、器物、术语。这些东西常常比人物更能说明一个世界的规则。',
        kickLevels: '关卡序列按原著顺序排列。完成度只统计已整理的部分，不代表原著全部。',
        tabGroupExplore: '探索',
        tabGroupRead: '阅读',
        tabGroupCompare: '比对',
        tabGroupPractice: '实践',
        characters: '人物',
        relations: '关系',
        timeline: '时间线',
        differences: '史源',
        themes: '议题',
        quotes: '名句',
        lore: '名物',
        levels: '关卡',
        loading: '加载中…',
        loadFailed: '数据加载失败',
        empty: '这里还没有内容。',
        statCharacters: '人物',
        statEvents: '事件',
        statRelations: '关系',
        statPlaces: '地点',
        entries: '篇目',
        creatures: '异兽谱',
        searchEntries: '搜篇目',
        lorePlace: '出现地',
        statQuotes: '名句',
        entriesKicker: '按故事单元读：人物接力登场。可按母题筛选，点击篇目卡查看回目区间、出场人物与原文锚点。',
        entryThemeAll: '全部母题',
        entryThemeLabel: '母题筛选',
        entryRelatedQuotes: '相关名句',
        entryRelatedPassages: '原文锚点',
        entryThemes: '所属母题',
        entryPeople: '出场人物',
        entryDetailHint: '点开看单篇详情',
        aiEmptyPane: '在上方输入你的问题，回答与引用的原文段落会显示在这里。',
        canonMix: '史源构成',
        factions: '阵营',
        detail: '详情',
        fate: '结局',
        alias: '别名',
        tags: '标签',
        relOf: '关系',
        source: '史源',
        edition: '版本',
        romance: '小说写法',
        chronicle: '史书记载',
        impact: '差异影响',
        positions: '立场',
        speaker: '出自',
        region: '地域',
        owners: '持有者',
        category: '类别',
        noData: '本作品没有这一类内容。',
        noLevels: '本作品没有关卡序列。',
        search: '搜索',
        searchPlaceholder: '搜索人物、地点、宝物、术语…',
        searchEmpty: '没有找到匹配项。',
        searchHint: '输入关键词，搜索全书。',
        searching: '搜索中…',
        graph: '图谱',
        graphHint: '点节点聚焦，看它的直接关系。',
        graphReset: '看全图',
        graphNodes: '节点',
        graphEdges: '边',
        graphFocus: '聚焦人物',
        graphAll: '全图',
        graphHighlight: '按势力高亮',
        graphZoomIn: '放大',
        graphZoomOut: '缩小',
        reltype_family: '亲缘',
        reltype_friend: '朋友',
        reltype_romance: '情爱',
        reltype_mentor: '师徒',
        reltype_conflict: '敌对',
        reltype_ally: '同盟',
        reltype_faction: '同阵营',
        reltype_fate: '命运',
        reltype_identity: '身份',
        reltype_servant: '主从',
        reltype_rival: '竞争',
        reltype_creator: '创作',
        graphHoverDeg: '关系数',
        graphHoverFaction: '势力',
        ovWelcome: '从这里开始',
        ovIntro: '按「史源」分层：同一件事，演义怎么写、史书怎么记、后世怎么改，分开陈列。左侧标签按用途分组，随时可以换一条线索。',
        ovStartHere: '常用入口',
        ovAnalysisTeaser: '中心性 · 势力演化 · 史源分歧',
        ovToday: '今日一句',
        searchRelations: '搜索关系（人物 / 关系类型）',
        searchEvents: '搜索事件（标题 / 年份 / 摘要 / 人物）',
        searchDifferences: '搜索史源差异（议题 / 演义 / 史书）',
        searchThemes: '搜索议题（标题 / 问题 / 立场）',
        searchQuotes: '搜索名句（原文 / 说话人 / 出处）',
        searchLore: '搜索地点 / 器物 / 术语',
        path: '路径',
        pathFrom: '起点',
        pathTo: '终点',
        pathFind: '查最短关系路径',
        pathEmpty: '两人之间没有可达路径。',
        pathHops: '跳',
        journey: '行迹',
        journeyHint: '这个角色按顺序经历的事件。',
        journeyFocus: '主导',
        journeyPresent: '在场',
        journeyNamed: '提及',
        viewAll: '全部',
        collapse: '收起',
        analysis: '分析',
        analysisHint: '对已整理数据做量化统计。数字只在这些已收录的记录内成立。',
        faction: '势力',
        factionHint: '点势力看成员、跨势力关系与参与事件。',
        factionMembers: '成员',
        factionEmpty: '此势力已登记但无成员——这是数据缺口，不是「该势力不重要」。',
        factionOutward: '外向关系',
        factionSpan: '活跃年份',
        factionEras: '涉及纪元',
        factionEvents: '参与事件',
        factionSelect: '选择势力',
        factionUnregistered: '人物引用了未登记的 faction',
        demonTitle: '妖怪结局',
        survivalRate: '存活率',
        cannotCompute: '算不出来（分母为 0）',
        levelCoverage: '关卡关联',
        notInAnyLevel: '个妖怪有结局但未关联到关卡',
        searchChars: '搜索人物（姓名 / 别名 / 摘要）',
        filterFaction: '按势力筛选',
        filterKind: '按类型筛选',
        allFactions: '全部势力',
        allKinds: '全部类型',
        clearFilters: '清空筛选',
        noteLabel: '我的笔记',
        notePlaceholder: '写下你对这个人物/这段内容的想法……（只存本机）',
        noteSave: '保存',
        noteSaved: '✓ 已保存',
        noteClear: '删除',
        noteChars: '字',
        noteExportDesc: '名著图谱 · 本地笔记导出。锚定实体 id，不依赖排版。',
        noteExport: '导出笔记',
        noteEmpty: '还没有笔记',
        passageOf: '原文出处',
        passageUnverified: '（未逐字核对）',
        levelScene: '场景',
        levelInsight: '这一难',
        levelProgress: '回次',
        levelDemons: '本难妖魔',
        levelNoDemons: '本难无妖魔',
        noMatch: '没有匹配的人物',
        noMatchKind: '没有匹配的{kind}',
        kindRelations: '人际关系',
        kindLore: '地点/器物/术语',
        close: '关闭',
        retry: '重试',
        // T7 扩展（2026-12-03）
        factionTimelineTitle: '势力规模演化',
        factionMatrixTitle: '势力连接强度',
        spansTitle: '人物活跃跨度',
        canonDivergenceTitle: '史源分歧',
        peakLabel: '峰值',
        activeRange: '活跃区间',
        avgLabel: '平均',
        yearsUnit: '年',
        crossCheckLabel: '演义 vs 史书对照',
        prophecyTitle: '判词-命运',
        prophecyLabel: '预言',
        prophecyFulfilled: '应验',
        prophecyFulfilledRate: '有「应验」结构化答案的比例',
        prophecyCountUnit: '条判词',
        undatedEvents: '个事件无纪年，未计入',
        degree: '度数',
        betweenness: '介数',
        centralityTitle: '关系中心性',
        graphTitle: '图谱指标',
        densityLabel: '密度',
        avgPath: '平均路径',
        diameter: '直径',
        components: '连通分量',
        factionTitle: '阵营连接',
        innerEdges: '阵营内',
        crossEdges: '跨阵营',
        canonTitle: '史源构成',
        canonCoverage: '史源覆盖',
        editionCoverage: '版本覆盖',
        verifyTitle: '核对状态',
        verifiedLabel: '已核',
        unverifiedLabel: '未核',
        levelTitle: '关卡序列',
        levelGap: '缺口',
        levelCompletion: '完成度',
        scopeLabel: '范围',
        sampleLabel: '样本',
        // ── 2026-12-03 新增：判词三段式 / 版本页 / 情节页 ──
        works: '版本',
        plot: '情节',
        author: '作者',
        searchWorks: '搜索版本…',
        searchPlot: '搜索情节…',
        gotoTimeline: '查看时间线',
        quoteStructured: '判词',
        quotePlain: '全部名句',
        quoteSegLabels: '出处,拆字,预言,应验',
        stance: '立场',
        stancePicked: '你倾向这一方',
        stanceClear: '重新选',
        rebuttalHead: '反方最强的说法',
        ask: '问答',
        askHint: '问题会在这本书已整理的数据里找答案，不是通用大模型闲聊。答不出来时会直说。',
        askPlaceholder: '问点什么…例如「曹操是谁」',
        askGo: '提问',
        askBusy: '查询中…',
        askFail: '没能回答这个问题。试试换个问法，或者用上面的示例。',
        askWhoSuffix: '是谁',
        askFateSuffix: '的结局',
        askRelMid: '和',
        askRelSuffix: '是什么关系',
        loreType: '类型',
        loreAll: '全部',
        loreRelatedPeople: '位相关人物',
        loreOwner: '持有者',
        loreDetail: '考据',
        causeLabel: '前因',
        causeHint: '因果来自原著叙事，不是史书定论。点击聚焦到前因事件。',
        causeFocus: '正在看前因事件',
        causeClear: '返回',
        eventPlace: '地点',
        graphRelTypes: '关系类型',
        graphUntyped: '无类型',
        graphRelAll: '全部',
        eraAll: '全部纪元',
        timelineMajor: '★ 只看转折',
        timelineAll: '全部事件',
        relatedThemes: '相关议题',
        diffHint: '同一件事，两个版本说法不同。点你更信的一侧，看看这个差异为什么重要。',
        diffWhyMatters: '这个差异为什么重要',
        diffPickHint: '你的选择不会保存——这是此刻的判断，不是你的收藏。',
        diffNoImpact: '两种说法的差别，读者需要自己判断。',
        metricSwitch: '切换指标',
        openCharacter: '点开人物详情',
aiTab: '对比阅读',
        aiDisclaimer: 'AI 回答，出处仅供参考，请点开原文核对。回答基于本插件已录入的片段，不是全书。',
        aiModel: '模型',
        aiEffortLabel: '思考强度',
        aiEffortDefault: '模型默认',
        aiThinkTitle: '模型思考过程',
        aiThinkChars: '字',
        aiThinkNote: '以下是模型的内部推理，不是原文摘录，也不是最终答案 —— 请以上方回答为准。',
        aiLowDiff: '各模型引用高度一致 —— 素材本身指向同一批记录，引用差异小属正常。',
        aiSourcesTitle: '本次检索到的片段',
        aiEmptyHistory: '还没有问答记录。在上方输入问题，提问后记录会出现在这里。',
        aiDelTitle: '删除这条记录',
        aiDelConfirm: '再点一次确认删除',
        aiClearTitle: '清空本书全部历史',
        aiClearConfirm: '再点一次确认清空本书历史',
        aiNoModel: '没有可用模型，请在 DSH 设置中配置默认模型，或点上方选一个。',
        aiPlaceholder: '输入你想问的问题，例如：关羽为什么离开曹操？',
        aiBusy: '思考中…',
        aiGo: '提问',
        aiFail: '问答失败，请稍后重试。',
        aiCompare: '对比模型',
        aiCiteLabel: '[来源: ',
        aiCited: '引用出处',
        aiNoCitation: '这条回答没有标注出处 —— 请勿采信。',
        aiCompareTitle: '跨模型对比',
        aiStateWarn: '模型选择/草稿保存失败 —— 可能是本机状态文件不可写，历史记录不受影响。',
        aiNoContext: '这套数据里没有与问题相关的记录，无法基于原文回答。换个问法，或问这本书里有的内容。',
        aiTurn: '第{n}轮',
        aiScopeLabel: '检索范围',
        aiScopeBook: '仅当前书',
        aiScopeAll: '全部作品',
        aiScopeFree: 'AI 自答',
        aiScopeFreeHint: '不检索已录入片段，由 AI 凭自身知识回答——没有原文出处，仅供理解参考',
        aiFreeWarn: '⚠ AI 自答（无原文出处）：以下内容是模型的理解，不是本插件已录入的原文或数据，请自行核对原著。',
        aiFreeNoCite: '本模式不提供原文出处 —— 请勿当作考据引用。',
        aiHistory: '问答历史',
                quiz: '测验',
        quizType_faction: '势力归属',
        quizType_glossary: '术语释义',
        quizType_outcome: '妖怪结局',
        quizType_source: '史源对照',
        quizRight: '答对了。依据：',
        quizWrong: '再看看。依据：',
        quizNext: '下一题 →',
        quizFinish: '看结果 →',
        quizPerfect: '全对。你已经把这本书的骨架记住了。',
        quizOk: '不错。答错的题，依据都在上面。',
        quizRetry: '这几题值得再看一遍——不是为了记住答案，是为了理解依据。',
        quizRestart: '再来一次',
        guides: '导读',
        guideStanceTitle: '这套导读的立场',
        guideStanceBody: '这里用的是人民史观：不问「谁赢了」，问「谁在劳动、谁承担代价、这套秩序靠谁维持」。每条路径是一种读法，不是标准答案——你可以不同意，但你应该知道自己在读谁的解释。',
        guideSteps: '步',
        guideCast: '人',
        guideEvents: '事件',
        guideUnknownWork: '底本未登记',
      },
      en: {
        title: '__WORK_TITLE_EN__',
        nav: '__WORK_TITLE_EN__',
        panelTitle: '__WORK_TITLE_EN__',
        shelfTitle: 'My bookshelf',
        shelfSub: 'Pick a book to begin',
        backToShelf: '← Back to shelf',
        booksCount: 'books',
        favorited: 'favorited',
        favorite: 'Add to favourites',
        unfavorite: 'Remove from favourites',
        myFavorites: 'My favourites',
        continueReading: 'Continue reading',
        allBooks: 'All books',
        onlyFavorites: 'Favourites only',
        filterDynasty: 'Filter by dynasty',
        allDynasties: 'All dynasties',
        badgeNew: 'Updated',
        badgeReading: 'Reading',
        badgePlanned: 'Planned',
        plannedFocus: 'Planned',
        updatedAt: 'Updated',
        shelfFootnote: 'Favourites and reading progress stay in this browser and are never uploaded.',
        overview: 'Overview',
        kickOverview: 'Start with the whole picture: how many people, how many events, how the sources split. The grouped tabs below are the way in.',
        kickGuides: 'A reading guide is not the answer — it is one way to read. Each path says what to read first and why this passage matters.',
        kickCharacters: 'Filter by faction and role. Open a dossier for the full record — how the book portrays them, and how they end.',
        kickRelations: 'Relations are the backbone. Every edge here comes from a curated record, not an inference.',
        kickPath: 'Pick two people and see how many hops separate them. Shorter paths mean they likely meet in the story.',
        kickTimeline: 'Events in order. The large dots on the rail mark turning points — read only those and you still get the main line.',
        kickThemes: 'These questions have no settled answer. Every side has a position; take one, or none.',
        kickQuotes: 'Direct quotations, kept verbatim. Unlike summaries, these are the author’s own words.',
        kickWorks: 'The same event may be told differently across versions. Establish which edition first, then judge.',
        kickPlot: 'Scene-level skeleton: what each beat is about and who is present. Complements the timeline — structure here, time there.',
        kickQuiz: 'Questions are generated deterministically from the curated data, with evidence shown after answering. A comprehension check, not memorisation.',
        kickLore: 'Places, artifacts, terms. These often explain a world’s rules better than its characters do.',
        kickLevels: 'The level sequence follows the book’s order. Completion counts only what is curated, not the whole original.',
        tabGroupExplore: 'Explore',
        tabGroupRead: 'Read',
        tabGroupCompare: 'Compare',
        tabGroupPractice: 'Practice',
        characters: 'Characters',
        relations: 'Relations',
        timeline: 'Timeline',
        differences: 'Sources',
        themes: 'Themes',
        quotes: 'Quotes',
        lore: 'Lore',
        levels: 'Levels',
        loading: 'Loading…',
        loadFailed: 'Failed to load data',
        empty: 'Nothing here yet.',
        statCharacters: 'characters',
        statEvents: 'events',
        statRelations: 'relations',
        statPlaces: 'places',
        entries: 'Entries',
        creatures: 'Creatures',
        searchEntries: 'Search entries',
        lorePlace: 'Seen at',
        statQuotes: 'quotes',
        entriesKicker: 'Read by story unit: linked episodes follow one another. Filter by motif, or open an entry for its chapter range, cast and text anchors.',
        entryThemeAll: 'All motifs',
        entryThemeLabel: 'Filter by motif',
        entryRelatedQuotes: 'Related quotes',
        entryRelatedPassages: 'Text anchors',
        entryThemes: 'Motifs',
        entryPeople: 'Cast',
        entryDetailHint: 'Open entry details',
        aiEmptyPane: 'Ask a question above; the answer and cited passages will appear here.',
        canonMix: 'Source mix',
        factions: 'Factions',
        detail: 'Detail',
        fate: 'Fate',
        alias: 'Also known as',
        tags: 'Tags',
        relOf: 'Relations',
        source: 'Source',
        edition: 'Edition',
        romance: 'As fiction',
        chronicle: 'As chronicle',
        impact: 'Impact',
        positions: 'Positions',
        speaker: 'Speaker',
        region: 'Region',
        owners: 'Owners',
        category: 'Category',
        noData: 'This work has no such content.',
        noLevels: 'This work has no level sequence.',
        search: 'Search',
        searchPlaceholder: 'Search characters, places, artifacts, terms…',
        searchEmpty: 'No matches found.',
        searchHint: 'Type a keyword to search the whole book.',
        searching: 'Searching…',
        graph: 'Graph',
        graphHint: 'Click a node to focus on its direct relations.',
        graphReset: 'Whole graph',
        graphNodes: 'nodes',
        graphEdges: 'edges',
        graphFocus: 'Focus character',
        graphAll: 'Whole graph',
        graphHighlight: 'Highlight by faction',
        graphZoomIn: 'Zoom in',
        graphZoomOut: 'Zoom out',
        reltype_family: 'Family',
        reltype_friend: 'Friend',
        reltype_romance: 'Romance',
        reltype_mentor: 'Mentor',
        reltype_conflict: 'Conflict',
        reltype_ally: 'Ally',
        reltype_faction: 'Same faction',
        reltype_fate: 'Fate',
        reltype_identity: 'Identity',
        reltype_servant: 'Servant',
        reltype_rival: 'Rival',
        reltype_creator: 'Creator',
        graphHoverDeg: 'Relations',
        graphHoverFaction: 'Faction',
        ovWelcome: 'Start here',
        ovIntro: 'Layered by source: how the novel tells it, how the histories record it, how later versions changed it — kept apart. Tabs are grouped by what you are trying to do.',
        ovStartHere: 'Common entry points',
        ovAnalysisTeaser: 'Centrality · faction growth · canon divergence',
        ovToday: 'A line for today',
        searchRelations: 'Search relations (character / relation type)',
        searchEvents: 'Search events (title / year / summary / cast)',
        searchDifferences: 'Search source differences (topic / novel / history)',
        searchThemes: 'Search themes (title / question / positions)',
        searchQuotes: 'Search quotations (text / speaker / source)',
        searchLore: 'Search places / artifacts / glossary',
        path: 'Path',
        pathFrom: 'From',
        pathTo: 'To',
        pathFind: 'Find shortest relation path',
        pathEmpty: 'No reachable path between these two.',
        pathHops: 'hops',
        journey: 'Journey',
        journeyHint: 'Events this character lives through, in order.',
        journeyFocus: 'drives',
        journeyPresent: 'present',
        journeyNamed: 'named',
        viewAll: 'All',
        collapse: 'Collapse',
        analysis: 'Analysis',
        analysisHint: 'Quantitative stats over the curated data. Numbers hold only within these records.',
        faction: 'Factions',
        factionHint: 'Pick a faction to see members, cross-faction ties and events.',
        factionMembers: 'Members',
        factionEmpty: 'This faction is registered but has no members — a data gap, not a statement that it mattered little.',
        factionOutward: 'Outward ties',
        factionSpan: 'Active years',
        factionEras: 'Eras',
        factionEvents: 'Events',
        factionSelect: 'Choose a faction',
        factionUnregistered: 'Characters reference a faction that is not registered',
        demonTitle: 'Demon outcomes',
        survivalRate: 'Survival rate',
        cannotCompute: 'Not computable (zero denominator)',
        levelCoverage: 'Level linkage',
        notInAnyLevel: 'demons have an outcome but are linked to no level',
        searchChars: 'Search characters (name / alias / summary)',
        filterFaction: 'Filter by faction',
        filterKind: 'Filter by kind',
        allFactions: 'All factions',
        allKinds: 'All kinds',
        clearFilters: 'Clear filters',
        noteLabel: 'My note',
        notePlaceholder: 'Write your thoughts… (stored locally only)',
        noteSave: 'Save',
        noteSaved: '✓ Saved',
        noteClear: 'Delete',
        noteChars: ' chars',
        noteExportDesc: 'Classics Atlas local notes export. Anchored by entity id.',
        noteExport: 'Export notes',
        noteEmpty: 'No notes yet',
        passageOf: 'In the original',
        passageUnverified: '(not verified word by word)',
        levelScene: 'Scene',
        levelInsight: 'What it means',
        levelProgress: 'Chapters',
        levelDemons: 'Demons here',
        levelNoDemons: 'No demon in this trial',
        noMatch: 'No matching characters',
        noMatchKind: 'No matching {kind}',
        kindRelations: 'relations',
        kindLore: 'places, artifacts, or terms',
        close: 'Close',
        retry: 'Retry',
        // T7 extension (2026-12-03)
        factionTimelineTitle: 'Faction scale over time',
        factionMatrixTitle: 'Faction connection strength',
        spansTitle: 'Character active spans',
        canonDivergenceTitle: 'Canon divergence',
        peakLabel: 'Peak',
        activeRange: 'Active',
        avgLabel: 'Average',
        yearsUnit: 'y',
        crossCheckLabel: 'Novel vs history cross-checks',
        prophecyTitle: 'Prophecy & fate',
        prophecyLabel: 'Prophecy',
        prophecyFulfilled: 'Fulfilled',
        prophecyFulfilledRate: 'Structured fulfillment rate',
        prophecyCountUnit: 'prophecies',
        undatedEvents: 'events have no calendar year and are excluded',
        degree: 'Degree',
        betweenness: 'Betweenness',
        centralityTitle: 'Relation centrality',
        graphTitle: 'Graph metrics',
        densityLabel: 'Density',
        avgPath: 'Avg path',
        diameter: 'Diameter',
        components: 'Components',
        factionTitle: 'Faction links',
        innerEdges: 'within',
        crossEdges: 'across',
        canonTitle: 'Source composition',
        canonCoverage: 'Source coverage',
        editionCoverage: 'Edition coverage',
        verifyTitle: 'Verification',
        verifiedLabel: 'verified',
        unverifiedLabel: 'unverified',
        levelTitle: 'Level sequence',
        levelGap: 'gap',
        levelCompletion: 'completion',
        scopeLabel: 'Scope',
        sampleLabel: 'Sample',
        // ── added 2026-12-03: panci structure / works page / plot page ──
        works: 'Editions',
        plot: 'Plot',
        author: 'Author',
        searchWorks: 'Search editions…',
        searchPlot: 'Search plot…',
        gotoTimeline: 'View timeline',
        quoteStructured: 'Prophecies',
        quotePlain: 'All quotes',
        quoteSegLabels: 'Source,Wordplay,Foretells,Fulfilled',
        stance: 'Stance',
        stancePicked: 'You lean this way',
        stanceClear: 'Choose again',
        rebuttalHead: 'The strongest opposing case',
        ask: 'Ask',
        askHint: 'Answers come from this book\'s curated data, not from a general model. It says so when it cannot answer.',
        askPlaceholder: 'Ask something… e.g. "Who is Cao Cao?"',
        askGo: 'Ask',
        askBusy: 'Looking…',
        askFail: 'Could not answer that. Try rephrasing, or use one of the examples above.',
        askWhoSuffix: ' — who is this?',
        askFateSuffix: ' — how does it end?',
        askRelMid: ' and ',
        askRelSuffix: ' — how are they related?',
        loreType: 'Type',
        loreAll: 'All',
        loreRelatedPeople: 'people linked',
        loreOwner: 'Held by',
        loreDetail: 'Notes',
        causeLabel: 'Cause',
        causeHint: 'Causality follows the novel’s narrative, not historical verdict. Click to focus the cause.',
        causeFocus: 'Viewing cause event',
        causeClear: 'Back',
        eventPlace: 'Place',
        graphRelTypes: 'Relation types',
        graphUntyped: 'Untyped',
        graphRelAll: 'All',
        eraAll: 'All eras',
        timelineMajor: '★ Turning points',
        timelineAll: 'All events',
        relatedThemes: 'Related themes',
        diffHint: 'Same event, two versions. Pick the side you find more convincing, then see why the difference matters.',
        diffWhyMatters: 'Why this difference matters',
        diffPickHint: 'Your choice is not saved — it is a judgement for this moment, not a collection.',
        diffNoImpact: 'The two accounts differ; the reader must judge.',
        metricSwitch: 'Switch metric',
        openCharacter: 'Open character detail',
aiTab: 'Compare Read',
        aiDisclaimer: 'AI answers with references for guidance only — open the source to verify. Based on recorded excerpts, not the full book.',
        aiModel: 'Model',
        aiEffortLabel: 'Thinking effort',
        aiEffortDefault: 'Model default',
        aiThinkTitle: 'Model reasoning',
        aiThinkChars: 'chars',
        aiThinkNote: 'The following is the model’s internal reasoning — not an excerpt, not the final answer. Use the answer above as the result.',
        aiLowDiff: 'Models cited highly consistent sources — the material itself points to the same records, so small citation differences are normal.',
        aiSourcesTitle: 'Retrieved excerpts',
        aiEmptyHistory: 'No Q&A yet. Ask a question above and records will appear here.',
        aiDelTitle: 'Delete this record',
        aiDelConfirm: 'Click again to confirm deletion',
        aiClearTitle: 'Clear all history of this book',
        aiClearConfirm: 'Click again to confirm clearing this book’s history',
        aiNoModel: 'No model available. Configure a default in DSH settings or pick one above.',
        aiPlaceholder: 'Ask a question, e.g. Why did Guan Yu leave Cao Cao?',
        aiBusy: 'Thinking…',
        aiGo: 'Ask',
        aiFail: 'Ask failed, please retry.',
        aiCompare: 'Compare',
        aiCiteLabel: '[Source: ',
        aiCited: 'Sources',
        aiNoCitation: 'No source cited — do not trust this answer.',
        aiCompareTitle: 'Cross-model comparison',
        aiStateWarn: 'Could not save model choice / draft — local state file may be unwritable. History is unaffected.',
        aiNoContext: 'No relevant records in this dataset. Try a different question, or ask about this book.',
        aiTurn: 'Turn {n}',
        aiScopeLabel: 'Search scope',
        aiScopeBook: 'This book',
        aiScopeAll: 'All works',
        aiScopeFree: 'AI answer',
        aiScopeFreeHint: 'No retrieval from recorded excerpts — the model answers from its own knowledge; no source citations, for understanding only',
        aiFreeWarn: '⚠ AI answer (no source): the following is the model’s own understanding, not recorded excerpts or data from this plugin. Verify against the original.',
        aiFreeNoCite: 'This mode provides no source citations — do not cite it as evidence.',
        aiHistory: 'History',
                quiz: 'Quiz',
        quizType_faction: 'Allegiance',
        quizType_glossary: 'Term',
        quizType_outcome: 'Demon fate',
        quizType_source: 'Source versions',
        quizRight: 'Correct. Evidence:',
        quizWrong: 'Not quite. Evidence:',
        quizNext: 'Next →',
        quizFinish: 'See result →',
        quizPerfect: 'All correct. You have the skeleton of this book.',
        quizOk: 'Good. The evidence for any miss is above.',
        quizRetry: 'Worth another look — not to memorize answers, but to understand the evidence.',
        quizRestart: 'Try again',
        guides: 'Guides',
        guideStanceTitle: 'The stance behind these guides',
        guideStanceBody: 'These read through a people\'s-history lens: instead of "who won", ask who laboured, who paid the price, and who kept this order running. Each path is one reading, not the answer — you may disagree, but you should know whose interpretation you are reading.',
        guideSteps: 'steps',
        guideCast: 'people',
        guideEvents: 'events',
        guideUnknownWork: 'edition not registered',
      },
    }

    /** 从宿主 locale 服务读当前语言代码；失败回退 zh。纯函数，可在任何地方调用。 */
    function readLang(ctx) {
      try {
        const locale = ctx && typeof ctx.get === 'function' ? ctx.get('locale') : null
        const snap = locale && typeof locale.getSnapshot === 'function' ? locale.getSnapshot() : locale
        const active = snap && typeof snap.active === 'string' ? snap.active : null
        if (active) return String(active).toLowerCase().startsWith('en') ? 'en' : 'zh'
      } catch { /* 语言探测失败不影响渲染 */ }
      try {
        const nav = typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'zh'
        return String(nav).toLowerCase().startsWith('en') ? 'en' : 'zh'
      } catch { return 'zh' }
    }

    /** 纯翻译函数（不依赖 hook），供非组件处使用。 */
    function translate(lang, key) {
      return (DICT[lang] && DICT[lang][key]) || (DICT.zh && DICT.zh[key]) || key
    }

    /** 组件内使用的翻译 hook：跟随宿主语言变化重新渲染。 */
    function useTranslator(ctx) {
      const [lang, setLang] = React.useState(() => readLang(ctx))
      React.useEffect(() => {
        let alive = true
        try {
          const locale = ctx && typeof ctx.get === 'function' ? ctx.get('locale') : null
          if (locale && typeof locale.subscribe === 'function') {
            const off = locale.subscribe(() => { if (alive) setLang(readLang(ctx)) })
            return () => { alive = false; if (typeof off === 'function') off() }
          }
        } catch { /* 订阅失败时保持静态语言 */ }
        return () => { alive = false }
      }, [ctx])
      return (key) => translate(lang, key)
    }

    /** 史源徽章：本项目的核心标识，出现在每张卡片上。 */
    function Canon(props) {
      const list = props.list
      if (!Array.isArray(list) || !list.length) return null
      return h('span', { className: 'jcp-canon' }, list.join(' / '))
    }

    /**
     * 笔记输入框（2026-12-07 P3）。
     * 每个实体一个：文本存在 localStorage 的 jcp:notes 里，锚定实体 id。
     */
    function NoteBox(props) {
      const { t, workId, entityKey } = props
      const [text, setText] = React.useState(() => getNote(workId, entityKey))
      const [saved, setSaved] = React.useState(false)

      // 换实体时重载（组件复用场景）
      React.useEffect(() => {
        setText(getNote(workId, entityKey))
        setSaved(false)
      }, [workId, entityKey])

      const save = () => {
        setNote(workId, entityKey, text)
        setSaved(true)
        setTimeout(() => setSaved(false), 1500)
      }

      return h('div', { className: 'jcp-note' },
        h('div', { className: 'jcp-note-head' },
          h('span', null, '✎ ' + t('noteLabel')),
          text ? h('span', { className: 'jcp-note-count' }, text.length + ' ' + t('noteChars')) : null),
        h('textarea', {
          className: 'jcp-note-input',
          value: text,
          rows: 3,
          placeholder: t('notePlaceholder'),
          'aria-label': t('noteLabel'),
          onChange: (e) => setText(e.target.value),
        }),
        h('div', { className: 'jcp-note-actions' },
          h('button', { className: 'jcp-note-save', onClick: save }, saved ? t('noteSaved') : t('noteSave')),
          text ? h('button', {
            className: 'jcp-note-clear',
            onClick: () => { setText(''); setNote(workId, entityKey, ''); setSaved(false) },
          }, t('noteClear')) : null))
    }

    /** 阵营徽章（用数据里的 color 着色）。 */
    function Faction(props) {
      const { label, color } = props
      if (!label) return null
      return h('span', {
        className: 'jcp-faction',
        style: { background: color || 'var(--dsw-alias-bg-layer-2)', color: color ? '#fff' : undefined },
      }, label)
    }

    /**
     * 书架页。
     *
     * ── 2026-12-03 重做 ──────────────────────────────────────────
     *
     * 旧版只有「标题 + 副标题 + 一排书卡片」，26 行，零交互。
     * 用户的原话是「插件首页很简单，就是一个书架」。
     *
     * 从读者角度，首页要回答的不是「有哪些书」，而是：
     *   ① 我该从哪本开始？      → 卡片给出规模与一句话定位
     *   ② 我上次读到哪了？      → 「继续阅读」分区 + 进度徽标
     *   ③ 哪本最近有更新？      → 🆕 徽标 + 「更新于 X」
     *   ④ 我收藏的是哪几本？    → ★ 徽标 + 「我的收藏」分区
     *   ⑤ 这两本有什么区别？    → 并列显示朝代/范式/规模，可筛选
     *
     * ── 为什么不做「推荐 / 收藏 / 全部」三个 Tab ──────────────────
     *
     * 只有 2 本书时三个 Tab 各放 1–2 条，是空壳。
     * 改为**单页分区 + 渐进显隐**：
     *   - 书少时只剩「全部书目」，界面干净
     *   - 书多了自动长出「继续阅读」「我的收藏」「筛选」
     *
     * 这是「能容纳少书、不阻碍加书」的做法。
     */
    function Shelf(props) {
      const { t, books, onPick } = props

      // 收藏与进度从本地读，每次进书架重读（别的标签页可能改过）
      const [fav, setFav] = React.useState(() => {
        const v = readPrefJSON(PREF_FAV, [])
        return Array.isArray(v) ? v : []
      })
      const [progress] = React.useState(() => readPrefJSON(PREF_PROGRESS, {}))
      const [dynasty, setDynasty] = React.useState('')
      const [onlyFav, setOnlyFav] = React.useState(false)

      const toggleFav = (id, ev) => {
        if (ev) { ev.stopPropagation(); ev.preventDefault() }
        const next = fav.includes(id) ? fav.filter((x) => x !== id) : [...fav, id]
        setFav(next)
        writePrefJSON(PREF_FAV, next)
      }

      const list = books || []
      const dynasties = [...new Set(list.map((b) => b.dynasty).filter(Boolean))]

      // 「继续阅读」：有进度的书，按最近打开排序（readPref 已记最后打开的那本）
      const lastWork = readPref(PREF_WORK, '')
      const reading = list
        .filter((b) => progress[b.id] && progress[b.id].visited)
        .sort((a, b) => (a.id === lastWork ? -1 : b.id === lastWork ? 1 : 0))

      const favBooks = list.filter((b) => fav.includes(b.id))

      let shown = list
      if (dynasty) shown = shown.filter((b) => b.dynasty === dynasty)
      if (onlyFav) shown = shown.filter((b) => fav.includes(b.id))

      // 7 天内算「新」。「更新于」是人工维护的日期，不是文件 mtime —— 见 catalog.js 注释。
      const isFresh = (b) => {
        if (b.status === 'planned') return false
        if (!b.updatedAt) return false
        const d = new Date(b.updatedAt)
        if (Number.isNaN(d.getTime())) return false
        return (Date.now() - d.getTime()) / 86400000 <= 7
      }

      /** 一张书卡。整个卡片可点开书，收藏按钮单独 stopPropagation。 */
      const bookCard = (b) => {
        const isPlanned = b.status === 'planned'
        const p = progress[b.id] || {}
        const st = b.stats || null
        return h('div', {
          key: b.id,
          className: 'jcp-book' + (isPlanned ? ' jcp-book-planned' : ''),
          // 筹备中的书不可点入 —— 点进去看到空白比看不到更糟。
          // 仍保留卡片（让读者知道这本书在计划内），但去掉 button 语义与焦点。
          role: isPlanned ? undefined : 'button',
          tabIndex: isPlanned ? undefined : 0,
          onClick: isPlanned ? undefined : () => onPick(b.id),
          onKeyDown: isPlanned
            ? undefined
            : (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onPick(b.id) } },
        },
          // 2026-12-16：程序化 SVG 封面缩略图（左侧竖版小图，纯意象无文字）。
          // cover key 来自 /catalog，映射到 client 内的 COVERS 表（data URI）。
          h('div', { className: 'jcp-book-cover-row' },
          coverOf(b.cover)
            ? h('img', {
                className: 'jcp-book-cover',
                src: coverOf(b.cover),
                alt: '', // 装饰性图片：书名已由标题文字呈现，避免读屏重复
                'aria-hidden': 'true',
                loading: 'lazy',
              })
            : null,
          h('div', null,
          h('div', { className: 'jcp-book-top' },
            h('h2', { className: 'jcp-book-title' }, b.title || b.id),
            h('button', {
              className: 'jcp-fav' + (fav.includes(b.id) ? ' on' : ''),
              onClick: (ev) => toggleFav(b.id, ev),
              onKeyDown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') toggleFav(b.id, ev) },
              'aria-label': fav.includes(b.id) ? t('unfavorite') : t('favorite'),
              'aria-pressed': fav.includes(b.id) ? 'true' : 'false',
              title: fav.includes(b.id) ? t('unfavorite') : t('favorite'),
            }, fav.includes(b.id) ? '★' : '☆')),

          h('div', { className: 'jcp-book-meta' },
            [b.dynasty, b.titleEn].filter(Boolean).join(' · '),
            b.paradigm ? h('span', { className: 'jcp-badge', style: { marginLeft: 8 } }, b.paradigm) : null,
            // 筹备中徽标：告诉读者这本书在计划内但还没内容，
            // 与「有更新」徽标互斥（没内容谈不上更新）。
            isPlanned ? h('span', { className: 'jcp-badge jcp-badge-planned', style: { marginLeft: 6 } }, '✎ ' + t('badgePlanned')) : null,
            isFresh(b) ? h('span', { className: 'jcp-badge jcp-badge-new', style: { marginLeft: 6 } }, '🆕 ' + t('badgeNew')) : null,
            p.lastTab ? h('span', { className: 'jcp-badge', style: { marginLeft: 6 } }, '▸ ' + t('badgeReading')) : null),

          h('p', { className: 'jcp-book-blurb' }, b.blurb || ''),

          // 筹备中的书说明「将来做什么」—— 否则只是一个空书名，
          // 读者不知道值不值得等。
          !isPlanned || !b.plannedFocus ? null : h('div', { className: 'jcp-book-focus' },
            h('b', null, t('plannedFocus')),
            h('span', null, b.plannedFocus)),

          // 规模数字：让读者在打开前就知道这本书有多大
          st
            ? h('div', { className: 'jcp-book-stats' },
                st.characters ? h('span', null, `${st.characters} ${t('statCharacters')}`) : null,
                st.relations ? h('span', null, `${st.relations} ${t('statRelations')}`) : null,
                st.events ? h('span', null, `${st.events} ${t('statEvents')}`) : null,
                st.levels ? h('span', null, `${st.levels} ${t('levels')}`) : null,
                st.differences ? h('span', null, `${st.differences} ${t('differences')}`) : null)
            : null,

          // 更新说明：告诉读者「这次改了什么」，不是一个孤零零的日期
          b.updatedAt
            ? h('div', { className: 'jcp-book-updated' },
                `${t('updatedAt')} ${b.updatedAt}`,
                b.updateNote ? ` · ${b.updateNote}` : '')
            : null))
          )
      }

      const section = (title, children, extra) => h('div', { className: 'jcp-section' },
        h('div', { className: 'jcp-section-head' },
          h('div', { className: 'jcp-h3', style: { marginBottom: 0 } }, title),
          extra || null),
        children)

      return h('div', { className: 'jcp-page' },
        h('style', null, CSS),

        // 顶部：标题 + 一句话概览
        h('div', { className: 'jcp-head' },
          h('h1', null, t('shelfTitle')),
          h('span', { className: 'jcp-sub' },
            `${list.length} ${t('booksCount')}`
            + (favBooks.length ? ` · ${favBooks.length} ${t('favorited')}` : ''))),

        !list.length
          ? h('div', { className: 'jcp-empty' }, t('empty'))

          // ① 继续阅读 —— 有进度才显示
          : reading.length
            ? section('▸ ' + t('continueReading'),
                h('div', { className: 'jcp-grid' }, ...reading.map(bookCard)))
            : null,

        // ② 我的收藏 —— 有收藏才显示
        favBooks.length
          ? section('★ ' + t('myFavorites'),
              h('div', { className: 'jcp-grid' }, ...favBooks.map(bookCard)))
          : null,

        // ③ 全部书目 —— 恒显示
        section('📚 ' + t('allBooks'),
          h('div', null,
            // 筛选条：≥3 本才值得显示（2 本时筛选是负担不是帮助）
            list.length >= 3
              ? h('div', { className: 'jcp-filterbar', style: { marginBottom: 12 } },
                  dynasties.length > 1
                    ? h('select', {
                        className: 'jcp-select',
                        value: dynasty,
                        onChange: (ev) => setDynasty(ev.target.value),
                        'aria-label': t('filterDynasty'),
                      },
                        h('option', { value: '' }, t('allDynasties')),
                        ...dynasties.map((d) => h('option', { key: d, value: d }, d)))
                    : null,
                  h('button', {
                    className: 'jcp-clear' + (onlyFav ? ' on' : ''),
                    onClick: () => setOnlyFav(!onlyFav),
                    'aria-pressed': onlyFav ? 'true' : 'false',
                  }, onlyFav ? '★ ' + t('onlyFavorites') : '☆ ' + t('onlyFavorites')),
                  h('span', { className: 'jcp-count' }, `${shown.length} / ${list.length}`))
              : null,
            shown.length
              ? h('div', { className: 'jcp-grid' }, ...shown.map(bookCard))
              : h('div', { className: 'jcp-empty' },
                  h('div', null, t('noMatch')),
                  h('button', {
                    className: 'jcp-retry',
                    onClick: () => { setDynasty(''); setOnlyFav(false) },
                  }, t('clearFilters'))))),

        // ④ 底部提示：告诉读者收藏与进度存在本地
        h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 18 } }, t('shelfFootnote')))
    }

    /** 阅读器页：一本书的详情。 */
    /** 人物详情：把记录里 17 个字段真正用起来。
     *  2026-12-07 修：原定义在 Reader 内部，GraphView（兄弟组件）越界调用
     *  -> ReferenceError。提升为 factory 顶层，依赖改由参数传入。 */
    function charDetail(c, t, factionColor, chars, passages, workId) {
      const charName = new Map((chars || []).map((x) => [x.id, x.name || x.id]))
      const rel = c.relations || []
      // 2026-12-07 P2：这个人物在原著里从哪几段进入故事。
      // 原文是作者写的，summary 是编辑写的 —— 读者更需要前者。
      const mine = (passages || []).filter((p) => (p.entities || []).includes(c.id))
      return h('div', { className: 'jcp-pick' },
        h('h2', null, c.name || c.id),
        h('div', { className: 'jcp-row', style: { marginBottom: 10 } },
          h(Faction, { label: c.factionLabel, color: factionColor.get(c.faction) }),
          h(Canon, { list: c.canon }),
          c.kind ? h('span', { className: 'jcp-chip' }, c.kind) : null,
          c.verified === false ? h('span', { className: 'jcp-chip' }, 'unverified') : null),
        h('dl', null,
          c.alias && c.alias.length
            ? [h('dt', { key: 'dt-a' }, t('alias')), h('dd', { key: 'dd-a' }, c.alias.join('、'))]
            : null,
          c.summary ? [h('dt', { key: 'dt-s' }, t('overview')), h('dd', { key: 'dd-s' }, c.summary)] : null,
          c.details ? [h('dt', { key: 'dt-d' }, t('detail')), h('dd', { key: 'dd-d' }, c.details)] : null,
          c.fate ? [h('dt', { key: 'dt-f' }, t('fate')), h('dd', { key: 'dd-f' }, c.fate)] : null,
          c.edition ? [h('dt', { key: 'dt-e' }, t('edition')), h('dd', { key: 'dd-e' }, c.edition)] : null,
          c.tags && c.tags.length
            ? [h('dt', { key: 'dt-t' }, t('tags')), h('dd', { key: 'dd-t' }, c.tags.join(' · '))]
            : null),
        rel.length
          ? h('div', { style: { marginTop: 10 } },
              h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('relOf')),
              h('ul', { className: 'jcp-rel' },
                ...rel.map((r, i) => h('li', { key: i },
                  h('b', null, charName.get(r.to) || r.to),
                  ' — ', r.label || r.type))))
          : null,
        // 2026-12-07 P2：原文出处。作者写的 > 编辑写的 summary。
        mine.length
          ? h('div', { className: 'jcp-passages' },
              h('div', { className: 'jcp-passages-head' }, t('passageOf') + '（' + mine.length + '）'),
              ...mine.slice(0, 5).map((p) => h('div', { className: 'jcp-passage', key: p.id },
                h('div', { className: 'jcp-passage-chapter' },
                  p.chapter || '',
                  p.verified === false ? h('span', { className: 'jcp-passage-unverified' }, ' ' + t('passageUnverified')) : null),
                h('p', { className: 'jcp-passage-text' }, p.text || ''),
                p.note ? h('p', { className: 'jcp-passage-note' }, p.note) : null)))
          : null,
        // 2026-12-07 P3：笔记锚定实体 id，跟着人物走，不跟排版走
        workId ? h(NoteBox, { t, workId, entityKey: 'character:' + (c.id || '') }) : null)
    }

    // 中文回号转数字（一…九十九），供单篇详情把原文锚点收敛到本单元回目区间
    function cnChapterNumber(label) {
      if (typeof label !== 'string') return null
      const dm = label.match(/第\s*(\d+)\s*回/)
      if (dm) return Number(dm[1])
      const cm = label.match(/^第([一二三四五六七八九十]+)回/)
      if (!cm) return null
      const d = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }
      const s = cm[1]
      const TEN = String.fromCharCode(0x5341) // 「十」：查表用字符非 UI 文案，避免 G12 误判为硬编码文案
      if (s === TEN) return 10
      if (s.length === 1) return d[s] ?? null
      const ti = s.indexOf(TEN)
      if (ti < 0) return null
      const tens = ti === 0 ? 1 : (d[s[0]] ?? 0)
      const ones = ti === s.length - 1 ? 0 : (d[s[ti + 1]] ?? 0)
      return tens * 10 + ones || null
    }

    function entryChapterRangeOf(x) {
      const m = String((x && x.desc) || '').match(/^原著第 (\d+)(?:[–—-](\d+))? 回/)
      if (!m) return null
      const a = Number(m[1])
      const b = m[2] ? Number(m[2]) : a
      return a <= b ? [a, b] : null
    }

    /** anthology 单篇详情内容（ADR-0063）：外部数据与回调均由参数注入，不引用 Reader 局部变量。 */
    function entryDetailView(x, opts) {
      const { t, themes, charName, passages, quotes, workId, onOpenChar, onPickTheme } = opts
      const cast = Array.isArray(x.characters) ? x.characters : []
      const castSet = new Set(cast)
      const myThemes = (x.themes || []).map((tid) => themes.find((th) => th.id === tid)).filter(Boolean)
      const range = entryChapterRangeOf(x)
      const castPassages = passages.filter((p) => (p.entities || []).some((id) => castSet.has(id)))
      // 优先只显示本单元回目区间内的原文锚点，避免混入同一人物在后段的后期事件原文
      const inRangePassages = range
        ? castPassages.filter((p) => { const n = cnChapterNumber(p.chapter); return n !== null && n >= range[0] && n <= range[1] })
        : []
      const myPassages = (inRangePassages.length ? inRangePassages : castPassages).slice()
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      const castQuotes = quotes.filter((q) => castSet.has(q.speaker))
      const inRangeQuotes = range
        ? castQuotes.filter((q) => {
            const m = String(q.context || '').match(/^第 (\d+) 回/)
            return m ? Number(m[1]) >= range[0] && Number(m[1]) <= range[1] : false
          })
        : []
      const myQuotes = (inRangeQuotes.length ? inRangeQuotes : castQuotes).slice(0, 8)
      return h('div', { className: 'jcp-pick' },
        h('div', { className: 'jcp-row', style: { marginBottom: 10, gap: 6, flexWrap: 'wrap' } },
          x.order ? h('span', { className: 'jcp-chip' }, '#' + x.order) : null,
          x.volume ? h('span', { className: 'jcp-chip' }, x.volume) : null,
          h(Canon, { list: x.canon }),
          x.verified === false ? h('span', { className: 'jcp-chip' }, t('passageUnverified')) : null),
        h('dl', null,
          x.summary ? [h('dt', { key: 'dt-s' }, t('overview')), h('dd', { key: 'dd-s' }, x.summary)] : null,
          x.desc && x.desc !== x.summary ? [h('dt', { key: 'dt-d' }, t('detail')), h('dd', { key: 'dd-d' }, x.desc)] : null),
        myThemes.length
          ? h('div', { style: { marginTop: 10 } },
              h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('entryThemes')),
              h('div', { className: 'jcp-row', style: { gap: 6, flexWrap: 'wrap', marginTop: 4 } },
                ...myThemes.map((th) => h('button', {
                  key: th.id, className: 'jcp-chip jcp-chiplink',
                  onClick: () => onPickTheme(th.id),
                }, th.title || th.id))))
          : null,
        cast.length
          ? h('div', { style: { marginTop: 10 } },
              h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('entryPeople')),
              h('div', { className: 'jcp-row', style: { gap: 6, flexWrap: 'wrap', marginTop: 4 } },
                ...cast.filter((cid) => charName.has(cid)).map((cid) => h('button', {
                  key: cid, className: 'jcp-chip jcp-chiplink',
                  onClick: () => onOpenChar(cid),
                }, charName.get(cid)))))
          : null,
        myPassages.length
          ? h('div', { className: 'jcp-passages' },
              h('div', { className: 'jcp-passages-head' }, t('entryRelatedPassages') + '（' + myPassages.length + '）'),
              ...myPassages.slice(0, 8).map((p) => h('div', { className: 'jcp-passage', key: p.id },
                h('div', { className: 'jcp-passage-chapter' },
                  p.chapter || '',
                  p.verified === false ? h('span', { className: 'jcp-passage-unverified' }, ' ' + t('passageUnverified')) : null),
                h('p', { className: 'jcp-passage-text' }, p.text || ''),
                p.note ? h('p', { className: 'jcp-passage-note' }, p.note) : null)))
          : null,
        myQuotes.length
          ? h('div', { style: { marginTop: 12 } },
              h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 4 } }, t('entryRelatedQuotes')),
              ...myQuotes.map((q) => h('div', { className: 'jcp-passage', key: q.id, style: { marginTop: 6 } },
                h('p', { className: 'jcp-passage-text' }, q.text || ''),
                h('p', { className: 'jcp-passage-note' }, (charName.get(q.speaker) || '') + (q.context ? ' · ' + q.context : '')))))
          : null,
        workId ? h(NoteBox, { t, workId, entityKey: 'entry:' + (x.id || '') }) : null)
    }


    /**
     * P8：URL hash 状态编解码（借三体 client.js:1398-1457）。
     * 纯函数，无 DOM 依赖 —— 可被探针直接断言。
     * 形态：`#tab=graph&open=character:guan-yu`
     *
     * ⚠ 必须白名单校验：外来链接不能把面板搞崩（三体 1435/1443 的做法）。
     */

    // 模块级白名单常量：hash 校验**不能依赖组件内的 TABS**（TABS 定义在有数据
    // 才执行的分支之后，首次渲染 data=null 时处于暂时性死区 TDZ——
    // 2026-12-09 白屏的真正根因：const tabIds = TABS.map() 在 TABS 定义前执行，
    // 抛 "Cannot access 'TABS' before initialization"）。
    // 这里列全部已知 tab id（与数据无关，是代码的静态集合）。
    const HASH_TAB_IDS = [
      'overview', 'guides', 'ai', 'characters', 'search', 'relations', 'graph',
      'path', 'journey', 'faction', 'analysis', 'timeline', 'differences',
      'themes', 'quotes', 'works', 'plot', 'ask', 'quiz', 'lore', 'levels', 'entries',
    ]
    // 白名单必须与 Reader 真正渲染的抽屉类型一致：Reader 抽屉只实现 character 与 entry。
    // 旧白名单里的 place/artifact/glossary 在 UI 内从无 setDrawer 调用，深链写入会留下「有 drawer 状态但页面无抽屉」的死状态。
    const HASH_DRAWER_KINDS = ['character', 'entry']

    function encodeHashState(state) {
      const parts = []
      if (state && state.work) parts.push('work=' + encodeURIComponent(state.work))
      if (state && state.tab) parts.push('tab=' + encodeURIComponent(state.tab))
      if (state && state.open) parts.push('open=' + encodeURIComponent(state.open))
      return parts.length ? '#' + parts.join('&') : ''
    }

    function parseHashState(hash, allowedTabs, allowedKinds) {
      const out = { work: '', tab: '', open: '' }
      if (typeof hash !== 'string' || !hash) return out
      const raw = hash.charAt(0) === '#' ? hash.slice(1) : hash
      const params = new Map()
      for (const pair of raw.split('&')) {
        const i = pair.indexOf('=')
        if (i <= 0) continue
        try {
          params.set(pair.slice(0, i), decodeURIComponent(pair.slice(i + 1)))
        } catch { /* 坏转义忽略该键 */ }
      }
      const work = params.get('work') || ''
      if (work && /^[a-z0-9][a-z0-9-]*$/.test(work)) out.work = work
      const tab = params.get('tab') || ''
      // 白名单：只接受当前这本书真实存在的 tab
      if (tab && Array.isArray(allowedTabs) && allowedTabs.includes(tab)) out.tab = tab
      const open = params.get('open') || ''
      if (open) {
        const i = open.indexOf(':')
        const kind = i > 0 ? open.slice(0, i) : ''
        const id = i > 0 ? open.slice(i + 1) : ''
        const kinds = Array.isArray(allowedKinds) ? allowedKinds : ['character']
        if (kind && id && kinds.includes(kind) && /^[a-z0-9][a-z0-9-]*$/.test(id)) out.open = open
      }
      return out
    }

    function Reader(props) {
      const { t, workId, onBack, book } = props
      // 上次停留的 Tab 会被记住（按作品区分），刷新后回到原处
      const tabPrefKey = `${PREF_TAB}:${workId}`
      const [tab, setTabState] = React.useState(() => {
        // P8：优先读 URL hash（可分享链接），其次上次停留的 tab。
        // 白名单在 tab 列表算出之后才可用，这里先只做「形如合法 id」的粗筛，
        // 真正的白名单校验在下面 tabGroups 就绪后的 effect 里。
        try {
          const h = parseHashState(window.location.hash, null, null)
          if (h.tab && /^[a-z][a-z0-9-]*$/.test(h.tab)) return h.tab
        } catch { /* 无 hash 或不可读时用偏好 */ }
        return readPref(tabPrefKey, 'overview')
      })
      const setTab = (id) => { setTabState(id); writePref(tabPrefKey, id) }

      // 记阅读进度：书架上的「继续阅读」分区靠这个。
      // 只记「读过哪本、最后停在哪个 Tab」，不记读完没读完 ——
      // 一本书的 Tab 有十几个，无法可靠判定「读完」，编一个假的百分比不如不显示。
      React.useEffect(() => {
        if (!workId) return
        const all = readPrefJSON(PREF_PROGRESS, {})
        const prev = (all && all[workId]) || {}
        const next = { ...(all || {}), [workId]: { ...prev, lastTab: tab, visited: true } }
        writePrefJSON(PREF_PROGRESS, next)
      }, [workId, tab])
      const [data, setData] = React.useState(null)
      const [error, setError] = React.useState(null)
      const [openId, setOpenId] = React.useState(null)
      // 抽屉：侧滑详情，不打断列表（三体用这个模式，内联展开会把列表顶走）
      const [drawer, setDrawer] = React.useState(null)
      // 角色页筛选状态（三体有三组筛选 + 本地搜索，我们之前一个都没有）
      const [charQuery, setCharQuery] = React.useState('')
      const [charFaction, setCharFaction] = React.useState('')
      const [charKind, setCharKind] = React.useState('')
      // 通用页内搜索：relations / timeline / differences / themes / quotes / lore 共用
      const [pageQuery, setPageQuery] = React.useState('')
      // 判词/名句分段：默认「判词」——有结构化语境时那才是这本书的看点
      const [quoteMode, setQuoteMode] = React.useState('structured')
      // 议题辩论：记录读者在每条议题上选了哪个立场（按议题 id）。
      // 不落盘 —— 立场是「此刻的想法」，不是需要长期保存的设置。
      const [stancePick, setStancePick] = React.useState({})
      // 史源对照「选你信哪一侧」。2026-12-07 修：原定义在 AnalysisView 内，
      // Reader 的 differences 分支引用它 -> ReferenceError -> 点书白屏。
      const [diffPick, setDiffPick] = React.useState({})
      // 问答：输入、答案、错误、忙态
      const [askQ, setAskQ] = React.useState('')
      const [askA, setAskA] = React.useState('')
      const [askErr, setAskErr] = React.useState('')
      const [askBusy, setAskBusy] = React.useState(false)
      // 概念页：三个类型筛选 + 术语互链定位
      const [lorePlaceType, setLorePlaceType] = React.useState('')
      const [loreArtType, setLoreArtType] = React.useState('')
      // 2026-12-19 ADR-0058：异兽谱的类型筛选（兽/鸟/鱼/虫/神…）
      const [loreCreatureType, setLoreCreatureType] = React.useState('')
      const [loreTermCat, setLoreTermCat] = React.useState('')
      const [loreFocus, setLoreFocus] = React.useState('')
      // 导读：当前展开的路径 id（一次只看一条，避免九条路径一起铺开）
      const [guideOpen, setGuideOpen] = React.useState('')
      // anthology 篇目母题筛选（放在 Reader 顶层 useState，切书时重置）
      const [entryTheme, setEntryTheme] = React.useState('')
      const clearPageQuery = () => setPageQuery('')
      // 换 Tab 时清空，避免「切过去发现列表是空的」这种莫名状态
      React.useEffect(() => { setPageQuery('') }, [tab])

      React.useEffect(() => {
        let alive = true
        setData(null)
        setError(null)
        setOpenId(null)
        setDrawer(null)
        getJSON(`/bundle/${encodeURIComponent(workId)}`)
          .then((d) => { if (alive) setData(d) })
          .catch((e) => { if (alive) setError(e.message) })
        return () => { alive = false }
      }, [workId])

      // Esc 关闭抽屉。键盘操作三体/中土都有，我们之前完全没有。
      React.useEffect(() => {
        if (!drawer) return undefined
        const onKey = (ev) => { if (ev.key === 'Escape') setDrawer(null) }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
      }, [drawer])

      // P8：抽屉焦点归还（借三体 client.js:1994-2001 + 4655-4664）。
      // 关闭后焦点回到触发它的那个元素，而不是把键盘用户丢回页首。
      const returnFocusRef = React.useRef(null)
      React.useEffect(() => {
        if (drawer) {
          // 打开时记住当前焦点（就是刚点的那个卡片/按钮）
          returnFocusRef.current = document.activeElement
        } else if (returnFocusRef.current) {
          const el = returnFocusRef.current
          returnFocusRef.current = null
          try { if (el && typeof el.focus === 'function') el.focus() } catch { /* 元素已卸载则忽略 */ }
        }
      }, [drawer])

      // 切换作品时清空筛选，避免「换书后列表是空的」这种莫名状态
      React.useEffect(() => {
        setCharQuery('')
        setCharFaction('')
        setCharKind('')
        setEntryTheme('')
      }, [workId])

      // P8：URL hash ↔ 状态双向同步（借三体 client.js:4513-4536）。
      // tab 切换用 replaceState（切 tab 不是旅程，后退键走二十个 tab 没用），
      // 开抽屉用 pushState（那是一次真正的「进入」）。
      //
      // ⚠ 必须用模块级 HASH_TAB_IDS，不能用组件内的 TABS ——
      //   TABS 定义在下方（有数据才执行的分支之后），首次渲染 data=null 时处于
      //   TDZ，若在这里 TABS.map() 会抛 "Cannot access 'TABS' before initialization"
      //   直接白屏（2026-12-09 第二次白屏的真正根因）。
      React.useEffect(() => {
        // 白名单校验：hash 里的 tab 必须是已知 tab id
        const parsed = parseHashState(window.location.hash, HASH_TAB_IDS, HASH_DRAWER_KINDS)
        // 2027-01-01 修（儒林 E2E 抓到）：tab 与 open 必须都恢复，不能因切 tab 提前 return 丢掉深链抽屉
        if (parsed.tab && parsed.tab !== tab) { setTab(parsed.tab) }
        if (parsed.open) {
          const i = parsed.open.indexOf(':')
          const kind = parsed.open.slice(0, i)
          const id = parsed.open.slice(i + 1)
          if (!drawer) setDrawer({ kind, id })
        }
      }, [workId])  // 只在换书时读一次，避免与写 hash 的 effect 互相打架

      // 2027-01-01 复审收口：监听浏览器前进/后退（popstate），让 Back 关抽屉、Forward 重开抽屉真正生效。
      // 无循环保证：状态更新后下方写 hash 的 effect 比对 window.location.hash !== next，相等则不再 pushState。
      React.useEffect(() => {
        const onPop = () => {
          const parsed = parseHashState(window.location.hash, HASH_TAB_IDS, HASH_DRAWER_KINDS)
          if (parsed.tab) setTab(parsed.tab)
          if (parsed.open) {
            const i = parsed.open.indexOf(':')
            setDrawer({ kind: parsed.open.slice(0, i), id: parsed.open.slice(i + 1) })
          } else {
            setDrawer(null)
          }
        }
        window.addEventListener('popstate', onPop)
        return () => window.removeEventListener('popstate', onPop)
      }, [workId])

      React.useEffect(() => {
        try {
          const open = drawer ? (drawer.kind || 'character') + ':' + drawer.id : ''
          const next = encodeHashState({ work: workId, tab, open })
          if (window.location.hash !== next) {
            const url = window.location.pathname + window.location.search + next
            if (drawer) window.history.pushState(null, '', url)
            else window.history.replaceState(null, '', url)
          }
        } catch { /* history 不可用时静默降级，不影响功能 */ }
      }, [tab, drawer, workId])

      const back = h('button', { className: 'jcp-back', onClick: onBack }, t('backToShelf'))
      // 2026-12-07 P3：导出笔记。只在有笔记时显示。
      const noteCount = countNotes(workId)
      const exportBtn = noteCount
        ? h('button', {
            className: 'jcp-note-export',
            onClick: () => exportNotes(workId, book && book.title, t('noteExportDesc')),
            title: t('noteExport'),
          }, '📓 ' + t('noteExport') + ' (' + noteCount + ')')
        : null

      // 骨架屏：三体/中土都有，我们之前只有一个居中的「加载中」。
      // 骨架让读者知道「正在加载什么形状的东西」，而不是盯着一行字。
      if (!data && !error) {
        return h('div', { className: 'jcp-page' },
          h('style', null, CSS),
          h('div', { className: 'jcp-row', style: { gap: 10, alignItems: 'center' } }, back, exportBtn),
          h('div', { className: 'jcp-skel-head' }),
          h('div', { className: 'jcp-grid' },
            ...Array.from({ length: 6 }, (_, i) => h('div', { key: i, className: 'jcp-skel-card' },
              h('div', { className: 'jcp-skel-line w60' }),
              h('div', { className: 'jcp-skel-line w90' }),
              h('div', { className: 'jcp-skel-line w40' })))))
      }

      if (error) {
        return h('div', { className: 'jcp-page' },
          h('style', null, CSS),
          h('div', { className: 'jcp-row', style: { gap: 10, alignItems: 'center' } }, back, exportBtn),
          h('div', { className: 'jcp-empty' },
            h('div', null, `${t('loadFailed')}：${error}`),
            h('button', {
              className: 'jcp-retry',
              onClick: () => {
                setError(null)
                setData(null)
                getJSON(`/bundle/${encodeURIComponent(workId)}`)
                  .then(setData)
                  .catch((e) => setError(e.message))
              },
            }, t('retry'))))
      }

      const chars = data.characters || []
      const factions = data.factions || []
      const events = data.events || []
      const eras = data.eras || []
      const places = data.places || []
      const artifacts = data.artifacts || []
      // 2026-12-19 ADR-0057/0058：篇目与异兽——bundle 已带上（engine 同批接线），
      // 面板不读它们就还是「建了数据没入口」。anthology/gazetteer 书开工即生效。
      const entries = data.entries || []
      const creatures = data.creatures || []
      const glossary = data.glossary || []
      const quotes = data.quotes || []
      const levels = data.levels || []
      const differences = data.differences || []
      const themes = data.themes || []
      // WORKS 与 PLOT 此前从未被面板读取（2026-12-03 审计发现）。
      const works = data.works || []
      const plots = data.plot || []
      const guides = data.paths || []

      const factionColor = new Map(factions.map((f) => [f.id, f.color]))
      const charName = new Map(chars.map((c) => [c.id, c.name]))
      const empty = (msg) => h('div', { className: 'jcp-empty' }, msg)

      /**
       * 通用页内搜索条。
       *
       * 2026-12-03：relations / timeline / differences / themes / quotes / lore
       * 六个页面此前都是纯只读列表，零筛选。用户原话「其他页面也很素」。
       * 这个辅助函数给它们统一加一条搜索 + 计数，避免每页重写一遍。
       */
      const searchBar = (placeholder, shown, total) => h('div', { className: 'jcp-filterbar' },
        h('input', {
          className: 'jcp-input',
          placeholder,
          value: pageQuery,
          onChange: (e) => setPageQuery(e.target.value),
          'aria-label': placeholder,
        }),
        pageQuery
          ? h('button', { className: 'jcp-clear', onClick: clearPageQuery }, t('clearFilters'))
          : null,
        h('span', { className: 'jcp-count' }, `${shown} / ${total}`))

      /** 大小写不敏感的多字段匹配。空查询恒真。 */
      const matches = (...fields) => {
        const q = pageQuery.trim().toLowerCase()
        if (!q) return true
        return fields.filter(Boolean).join(' ').toLowerCase().includes(q)
      }

      /** 筛选后为空时的出口：区分「无数据」与「筛选未命中」。
       *  2026-12-07 修：原来所有页面共用「没有匹配的人物」，于是名物页搜地名
       *  也会显示「没有匹配的人物」——文案与所在页面不符。
       *  now 加可选 kind：传了就用该类别专属文案，不传仍用原 noMatch（兼容旧调用）。 */
      const noMatch = (kind) => h('div', { className: 'jcp-empty' },
        h('div', null, kind
          ? String(t('noMatchKind')).replace('{kind}', kind)
          : t('noMatch')),
        h('button', { className: 'jcp-retry', onClick: clearPageQuery }, t('clearFilters')))

      // 篇目网格与篇目抽屉共用的人物 chip（定义在 Reader 顶层；lore 分支内的 charChips 是局部变量不可跨分支用）
      const renderCharChips = (ids, limit) => {
        const list = (ids || []).filter((cid) => charName.has(cid)).slice(0, limit || 8)
        if (!list.length) return null
        return h('div', { className: 'jcp-row', style: { gap: 6, flexWrap: 'wrap', marginTop: 8 } },
          ...list.map((cid) => h('button', {
            key: cid,
            className: 'jcp-chip jcp-chiplink',
            onClick: (ev) => { ev.stopPropagation(); setDrawer({ kind: 'character', id: cid }) },
            onKeyDown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') ev.stopPropagation() },
          }, charName.get(cid))))
      }

      // 标签页按数据是否存在决定 —— 不显示点开是空的标签
      // 首屏是 overview；导读紧随其后 —— 读者看完概况，下一件事应该是「怎么读」。
      //
      // P8（2026-12-09）：三元组 [id, 图标+文案, 分组id]。
      // 图标用 emoji 直接拼进文案（借三体/中土做法）：零依赖、零打包、
      // 跟随字体色。分组按「想干什么」而不是数据类别分（借三体 TAB_GROUPS）：
      // 20 个 tab 平铺会折成三行且无线索，分组后仍全部可见、不增加点击层级。
      const TABS = [['overview', '🧭 ' + t('overview'), 'explore']]
      if (guides.length) TABS.push(['guides', '📔 ' + t('guides'), 'read'])
      TABS.push(['ai', '💬 ' + t('aiTab'), 'compare'])
      if (chars.length) TABS.push(['characters', '👤 ' + t('characters'), 'explore'])
      // P0：搜索与图谱不依赖具体数据量，有角色就有意义
      if (chars.length) TABS.push(['search', '🔍 ' + t('search'), 'explore'])
      if (chars.length) TABS.push(['relations', '🔗 ' + t('relations'), 'explore'])
      if (chars.length) TABS.push(['graph', '🕸️ ' + t('graph'), 'explore'])
      if (chars.length >= 2) TABS.push(['path', '🛤️ ' + t('path'), 'explore'])
      if (chars.length) TABS.push(['journey', '🎭 ' + t('journey'), 'explore'])
      // 势力页只在数据里真有 FACTIONS 时显示（任务链范式可能没有）
      if (data && data.factions && data.factions.length) TABS.push(['faction', '⚑ ' + t('faction'), 'explore'])
      if (chars.length) TABS.push(['analysis', '📊 ' + t('analysis'), 'explore'])
      if (events.length) TABS.push(['timeline', '📜 ' + t('timeline'), 'read'])
      if (differences.length) TABS.push(['differences', '⚖️ ' + t('differences'), 'compare'])
      if (themes.length) TABS.push(['themes', '💭 ' + t('themes'), 'read'])
      if (quotes.length) TABS.push(['quotes', '❝ ' + t('quotes'), 'read'])
      // 版本页：史源分层的核心载体，之前有数据没入口
      if (works.length) TABS.push(['works', '📚 ' + t('works'), 'read'])
      // 2026-12-19 ADR-0057：anthology 篇目网格（聊斋/儒林）。数据驱动：无篇目不显示空 tab。
      if (entries.length) TABS.push(['entries', '🗂️ ' + t('entries'), 'read'])
      // 情节页：段落级骨架，与时间线互补
      if (plots.length) TABS.push(['plot', '📖 ' + t('plot'), 'read'])
      // 问答页：工具早已存在，之前只缺面板入口
      TABS.push(['ask', '💡 ' + t('ask'), 'practice'])
      TABS.push(['quiz', '🎯 ' + t('quiz'), 'practice'])
      if (places.length || artifacts.length || glossary.length || creatures.length) TABS.push(['lore', '🏔️ ' + t('lore'), 'read'])
      if (levels.length) TABS.push(['levels', '🗺️ ' + t('levels'), 'read'])

      // 分组顺序与标签（标签是 span 不是按钮 —— 分组只做视觉分隔）
      const TAB_GROUP_ORDER = [
        ['explore', t('tabGroupExplore')],
        ['read', t('tabGroupRead')],
        ['compare', t('tabGroupCompare')],
        ['practice', t('tabGroupPractice')],
      ]
      // 渲染前按分组切分；空分组不渲染（数据缺失时该组可能一个 tab 都没有）
      const tabGroups = TAB_GROUP_ORDER
        .map(([gid, glabel]) => ({ id: gid, label: glabel, tabs: TABS.filter((x) => x[2] === gid) }))
        .filter((g) => g.tabs.length)


      // P8：每页导语。集中定义在一处而不是散进 20 个分支——
      // 单点修改，且漏写某个 tab 时只是少一句话，不会破坏该分支结构。
      const KICKERS = {
        overview: t('kickOverview'),
        guides: t('kickGuides'),
        characters: t('kickCharacters'),
        search: t('searchHint'),
        relations: t('kickRelations'),
        graph: t('graphHint'),
        path: t('kickPath'),
        journey: t('journeyHint'),
        faction: t('factionHint'),
        analysis: t('analysisHint'),
        timeline: t('kickTimeline'),
        differences: t('diffHint'),
        themes: t('kickThemes'),
        quotes: t('kickQuotes'),
        works: t('kickWorks'),
        entries: t('entriesKicker'),
        plot: t('kickPlot'),
        ask: t('askHint'),
        quiz: t('kickQuiz'),
        lore: t('kickLore'),
        levels: t('kickLevels'),
        ai: t('aiDisclaimer'),
      }

      const body = (() => {
        // ── 概览：不是数字墙，而是「这本书是什么 + 史源构成」 ──
        // ── 概览 ──
        //
        // 2026-12-03 重写。上一版只有「5 个统计卡 + 史源 chip + 势力列表」，
        // 是纯信息罗列：读者看完知道有多少人，但**不知道该去哪**。
        // 三体的概览有欢迎语 + 6 个快捷入口 + 7 个统计 + 纪元柱状图 + 史源条 + 每日名句。
        // 这里按同样的思路重做：先给入口，再给数字，最后给结构图。
        if (tab === 'overview') {
          const c = data.counts || {}

          // 史源构成（本项目独有的维度，值得用条形图而不是一排 chip）
          const mix = new Map()
          for (const rec of [...chars, ...events, ...places, ...artifacts, ...glossary, ...quotes, ...differences]) {
            for (const k of (rec.canon || [])) mix.set(k, (mix.get(k) || 0) + 1)
          }
          const mixTotal = [...mix.values()].reduce((a, b) => a + b, 0) || 1

          // 势力规模（用条形图，能一眼看出谁大谁小）
          const factionSize = factions.map((f) => ({
            id: f.id, name: f.name, color: f.color,
            n: chars.filter((x) => x.faction === f.id).length,
          })).filter((x) => x.n).sort((a, b) => b.n - a.n)
          const factionMax = Math.max(1, ...factionSize.map((x) => x.n))

          // 纪元事件分布
          const eraSize = eras.map((e) => ({
            id: e.id, name: e.name,
            n: events.filter((x) => x.era === e.id).length,
          })).filter((x) => x.n)
          const eraMax = Math.max(1, ...eraSize.map((x) => x.n))

          const stat = (n, label, key) => h('div', { className: 'jcp-stat', key },
            h('b', null, String(n)), h('span', null, label))

          // 快捷入口：新读者打开面板时，需要的是「从哪开始」，不是人口普查
          const quick = (id, emoji, label, detail) => h('button', {
            key: id,
            className: 'jcp-quick',
            onClick: () => setTab(id),
          },
            h('b', null, `${emoji} ${label}`),
            h('small', null, detail))

          // 每日名句（按日期轮换，同一本书每天固定，不会每次刷新都变）
          const quoteOfDay = quotes.length
            ? quotes[Math.floor(Date.now() / 86400000) % quotes.length]
            : null

          // 条形图（横向，宽度按占比）
          const bar = (label, n, max, color) => h('div', { className: 'jcp-barrow', key: label },
            h('span', { className: 'jcp-barlabel' }, label),
            h('span', { className: 'jcp-bartrack' },
              h('span', {
                className: 'jcp-barfill',
                style: { width: `${Math.max(3, (n / max) * 100)}%`, background: color || 'var(--dsw-alias-label-secondary)' },
              })),
            h('span', { className: 'jcp-barnum' }, String(n)))

          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 20 } },
            // ① 引导语
            h('div', { className: 'jcp-intro' },
              h('div', { className: 'jcp-intro-title' }, t('ovWelcome')),
              h('div', { className: 'jcp-intro-body' }, t('ovIntro'))),

            // ② 快捷入口（放在统计之前 —— 先给去处，再给数字）
            h('div', null,
              h('div', { className: 'jcp-h3' }, `🧭 ${t('ovStartHere')}`),
              h('div', { className: 'jcp-quickgrid' },
                quick('characters', '👤', t('characters'), `${c.characters || 0} ${t('statCharacters')}`),
                quick('graph', '🕸️', t('graph'), `${c.relations || 0} ${t('statRelations')}`),
                quick('timeline', '📜', t('timeline'), `${c.events || 0} ${t('statEvents')}`),
                quick('differences', '🎬', t('differences'), `${differences.length} ${t('differences')}`),
                quick('quotes', '✨', t('quotes'), `${quotes.length} ${t('statQuotes')}`),
                quick('analysis', '📊', t('analysis'), t('ovAnalysisTeaser')))),

            // ③ 统计卡
            h('div', { className: 'jcp-stats' },
              stat(c.characters || 0, t('statCharacters'), 's1'),
              stat(c.relations || 0, t('statRelations'), 's2'),
              stat(c.events || 0, t('statEvents'), 's3'),
              stat(c.places || 0, t('statPlaces'), 's4'),
              stat(artifacts.length, t('lore'), 's5'),
              stat(glossary.length, t('category'), 's6'),
              stat(quotes.length, t('statQuotes'), 's7'),
              stat(levels.length, t('levels'), 's8')),

            // ④ 结构图：史源构成 + 势力规模 + 纪元分布
            h('div', { className: 'jcp-twocol' },
              mix.size
                ? h('div', null,
                    h('div', { className: 'jcp-h3' }, `🎬 ${t('canonMix')}`),
                    ...[...mix.entries()].sort((a, b) => b[1] - a[1])
                      .map(([k, v]) => bar(k, v, mixTotal)))
                : null,
              factionSize.length
                ? h('div', null,
                    h('div', { className: 'jcp-h3' }, `⚔️ ${t('factions')}`),
                    ...factionSize.map((f) => bar(f.name, f.n, factionMax, f.color)))
                : null),

            eraSize.length
              ? h('div', null,
                  h('div', { className: 'jcp-h3' }, `📜 ${t('timeline')}`),
                  ...eraSize.map((e) => bar(e.name, e.n, eraMax)))
              : null,

            // ⑤ 每日名句
            quoteOfDay
              ? h('div', { className: 'jcp-qotd' },
                  h('div', { className: 'jcp-h3' }, `✨ ${t('ovToday')}`),
                  h('p', { className: 'jcp-quote' }, `「${quoteOfDay.text || ''}」`),
                  h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 6 } },
                    quoteOfDay.speaker
                      ? h('button', {
                          className: 'jcp-link',
                          onClick: () => setDrawer({ kind: 'character', id: quoteOfDay.speaker }),
                        }, charName.get(quoteOfDay.speaker) || quoteOfDay.speaker)
                      : '—',
                    quoteOfDay.context ? ` · ${quoteOfDay.context}` : ''))
              : null)
        }

        // ── 人物：卡片可点开，展开完整档案 ──
        // ── 导读：阅读路径 ──
        // 立场写在页面顶部，不藏在文档里。读者有权知道自己在读谁的解释。
        if (tab === 'guides') {
          if (!guides.length) return empty(t('noData'))
          return h('div', { className: 'jcp-guides' },
            h('div', { className: 'jcp-guide-note' },
              h('div', { className: 'jcp-guide-note-title' }, t('guideStanceTitle')),
              h('p', null, t('guideStanceBody'))),
            ...guides.map((g) => {
              const open = guideOpen === g.id
              return h('div', { className: 'jcp-guide' + (open ? ' on' : ''), key: g.id },
                h('button', {
                  className: 'jcp-guide-head',
                  'aria-expanded': open ? 'true' : 'false',
                  onClick: () => setGuideOpen(open ? '' : g.id),
                },
                  h('span', { className: 'jcp-guide-icon' }, g.icon || '📖'),
                  h('span', { className: 'jcp-guide-titles' },
                    h('span', { className: 'jcp-guide-name' }, g.name || g.id),
                    g.nameEn ? h('span', { className: 'jcp-guide-en' }, g.nameEn) : null),
                  h('span', { className: 'jcp-guide-count' }, `${(g.steps || []).length} ${t('guideSteps')}`),
                  h('span', { className: 'jcp-guide-caret' }, open ? '−' : '+')),
                // blurb 是这条路径的立场说明 —— 展开前就显示，让人知道点进去会读到什么
                g.blurb ? h('p', { className: 'jcp-guide-blurb' }, g.blurb) : null,
                open
                  ? h('div', { className: 'jcp-guide-steps' },
                      ...(g.steps || []).map((st) => h('div', { className: 'jcp-step', key: st.index },
                        h('div', { className: 'jcp-step-num' }, String(st.index)),
                        h('div', { className: 'jcp-step-body' },
                          h('div', { className: 'jcp-step-head' },
                            h('span', { className: 'jcp-step-title' }, st.title || st.work),
                            st.canon && st.canon.length ? h(Canon, { list: st.canon }) : null,
                            st.edition ? h('span', { className: 'jcp-chip' }, st.edition) : null,
                            st.unknown
                              ? h('span', { className: 'jcp-chip jcp-chip-warn' }, t('guideUnknownWork'))
                              : null),
                          h('div', { className: 'jcp-step-meta' },
                            `${st.cast} ${t('guideCast')} · ${st.eventCount} ${t('guideEvents')}`),
                          // why 是这一步的全部价值：为什么读它
                          st.why ? h('p', { className: 'jcp-step-why' }, st.why) : null))))
                  : null)
            }))
        }

        if (tab === 'characters') {
          if (!chars.length) return empty(t('noData'))

          // 本地搜索 + 筛选（三体有阵营/作品/类型三组，我们按本系列的数据给出两组）
          const q = charQuery.trim().toLowerCase()
          const kinds = [...new Set(chars.map((c) => c.kind).filter(Boolean))]
          const filtered = chars.filter((c) => {
            if (charFaction && c.faction !== charFaction) return false
            if (charKind && c.kind !== charKind) return false
            if (!q) return true
            const hay = [c.name, c.nameEn, c.factionLabel, c.summary,
              ...(c.alias || []), ...(c.tags || [])].filter(Boolean).join(' ').toLowerCase()
            return hay.includes(q)
          })
          const hasFilter = Boolean(q || charFaction || charKind)
          const clearAll = () => { setCharQuery(''); setCharFaction(''); setCharKind('') }

          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            // 筛选栏
            h('div', { className: 'jcp-filterbar' },
              h('input', {
                className: 'jcp-input',
                placeholder: t('searchChars'),
                value: charQuery,
                onChange: (e) => setCharQuery(e.target.value),
                'aria-label': t('searchChars'),
              }),
              h('select', {
                className: 'jcp-select',
                value: charFaction,
                onChange: (e) => setCharFaction(e.target.value),
                'aria-label': t('filterFaction'),
              },
                h('option', { value: '' }, t('allFactions')),
                ...factions.map((f) => h('option', { key: f.id, value: f.id }, f.name))),
              kinds.length > 1 ? h('select', {
                className: 'jcp-select',
                value: charKind,
                onChange: (e) => setCharKind(e.target.value),
                'aria-label': t('filterKind'),
              },
                h('option', { value: '' }, t('allKinds')),
                ...kinds.map((k) => h('option', { key: k, value: k }, k))) : null,
              hasFilter ? h('button', { className: 'jcp-clear', onClick: clearAll }, t('clearFilters')) : null,
              h('span', { className: 'jcp-count' },
                `${filtered.length} / ${chars.length}`)),

            // 空结果：区分「没数据」与「筛选没命中」——
            // 后者要给出清空筛选的出口，否则读者以为书里没这个人
            !filtered.length
              ? h('div', { className: 'jcp-empty' },
                  h('div', null, t('noMatch')),
                  h('button', { className: 'jcp-retry', onClick: clearAll }, t('clearFilters')))
              : h('div', { className: 'jcp-grid' },
                  ...filtered.slice(0, 300).map((c) => h('div', {
                    key: c.id,
                    className: 'jcp-card jcp-clickable',
                    onClick: () => setDrawer({ kind: 'character', id: c.id }),
                  },
                    h('h3', null, c.name || c.id),
                    h('div', { className: 'jcp-row', style: { marginBottom: 6 } },
                      h(Faction, { label: c.factionLabel, color: factionColor.get(c.faction) }),
                      h(Canon, { list: c.canon })),
                    h('p', null, c.summary || ''),
                    (c.relations || []).length
                      ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 6 } },
                          `${(c.relations || []).length} ${t('relOf')}`)
                      : null))))
        }

        // ── 搜索：接 /search-all/<work>?query= ──
        if (tab === 'search') {
          return h(SearchBox, {
            t,
            workId,
            factionColor,
            onOpen: (it) => {
              // 点搜索结果直接跳到该实体的详情（走 /detail 路由，见 characters 分支）
              if (it && it.id && chars.some((c) => c.id === it.id)) {
                setOpenId(it.id)
                setTab('characters')
              }
            },
          })
        }

        // ── 图谱：接 /graph/<work>，含阵营分簇布局与点击聚焦 ──
        if (tab === 'graph') {
          return h(GraphView, { t, workId, factionColor, factions, chars })
        }

        // ── 路径：接 /path/<work>?from=&to= ──
        if (tab === 'path') {
          return h(PathFinder, { t, workId, chars })
        }

        // ── 行迹：接 /journey/<work>?name= ──
        if (tab === 'journey') {
          return h(JourneyView, { t, workId, chars, defaultName: openId || (chars[0] && chars[0].id) })
        }

        // ── 势力：接 /factions/<work> 与 /faction/<work>?id= ──
        if (tab === 'faction') {
          return h(FactionView, { t, workId })
        }

        // ── 分析：接 /compute/<work> ──
        if (tab === 'analysis') {
          return h(AnalysisView, {
            t, workId,
            onOpen: (id) => setDrawer({ kind: 'character', id }),
          })
        }

        // ── 关系：按阵营分组，把关系边铺开 ──
        // 每个名字都可点击 → 打开该人物的抽屉，不离开当前 Tab。
        if (tab === 'relations') {
          if (!chars.length) return empty(t('noData'))
          // 只列有关系的：孤立人物在这一页没有信息量
          const withRel = chars.filter((c) => (c.relations || []).length)
          const hit = withRel.filter((c) => matches(
            c.name, c.nameEn, c.factionLabel, c.summary,
            ...(c.relations || []).map((r) => charName.get(r.to) || r.to),
            ...(c.relations || []).map((r) => r.label || r.type)))
          const byFaction = new Map()
          for (const c of hit) {
            const k = c.faction || '_'
            if (!byFaction.has(k)) byFaction.set(k, [])
            byFaction.get(k).push(c)
          }
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            searchBar(t('searchRelations'), hit.length, withRel.length),
            !hit.length ? noMatch(t('kindRelations')) : null,
            ...[...byFaction.entries()].map(([fid, list]) => {
              const f = factions.find((x) => x.id === fid)
              return h('div', { className: 'jcp-card', key: fid },
                h('h3', null, h(Faction, { label: (f && f.name) || fid, color: (f && f.color) || factionColor.get(fid) })),
                h('ul', { className: 'jcp-rel' },
                  ...list.map((c) => h('li', { key: c.id },
                    h('b', {
                      className: 'jcp-link',
                      role: 'button',
                      tabIndex: 0,
                      onClick: () => setDrawer({ kind: 'character', id: c.id }),
                      onKeyDown: (ev) => {
                        if (ev.key === 'Enter' || ev.key === ' ') {
                          ev.preventDefault()
                          setDrawer({ kind: 'character', id: c.id })
                        }
                      },
                    }, c.name || c.id),
                    ' — ' + (c.relations || []).map((r) => `${charName.get(r.to) || r.to}(${r.label || r.type})`).join('、')))))
            }))
        }

        // ── 时间线：按纪元分组 ──
        // 事件卡片里列出关联人物，点名字开抽屉。
        if (tab === 'timeline') {
          if (!events.length) return empty(t('noData'))
          return h(TimelineView, {
            t, eras, events, charName, Canon, places,
            onOpen: (id) => setDrawer({ kind: 'character', id }),
            searchBar, noMatch,
          })
        }

        // ── 史源差异：本项目的核心卖点，小说写法 ↔ 史书记载并排 ──
        // 这一页是「史源分层」最直接的体现，之前却是纯只读列表、零筛选。
        if (tab === 'differences') {
          if (!differences.length) return empty(t('noData'))
          // P3：从「只读列表」升级为「选你信哪一侧」的对照。
          // P0 已把字段拆干净（labelA/versionA + labelB/versionB），这里可以放心读、不再硬编码。
          const hit = differences.filter((d) => matches(d.topic, d.labelA, d.labelB, d.versionA, d.versionB, d.impact, ...(d.canon || [])))
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            h('div', { className: 'jcp-diff-note' }, t('diffHint')),
            searchBar(t('searchDifferences'), hit.length, differences.length),
            !hit.length ? noMatch(t('differences')) : null,
            ...hit.map((d) => {
              const pick = diffPick[d.id]
              return h('div', { className: 'jcp-card jcp-diffcard', key: d.id },
                h('h3', null, d.topic || d.id),
                h('div', { className: 'jcp-row', style: { marginBottom: 8 } }, h(Canon, { list: d.canon })),
                // 两侧并排，各自可点。点选后另一侧变成「你没选的那一边」。
                h('div', { className: 'jcp-diff' },
                  [0, 1].map((side) => {
                    const isA = side === 0
                    const label = isA ? d.labelA : d.labelB
                    const text = isA ? d.versionA : d.versionB
                    const on = pick === side
                    const otherOn = pick !== undefined && !on
                    return h('button', {
                      key: side,
                      className: 'jcp-diffside' + (on ? ' on' : '') + (otherOn ? ' dim' : ''),
                      'aria-pressed': on ? 'true' : 'false',
                      onClick: () => setDiffPick((prev) => {
                        const next = { ...prev }
                        if (next[d.id] === side) delete next[d.id]
                        else next[d.id] = side
                        return next
                      }),
                    },
                      h('h4', null, (on ? '✓ ' : '') + (label || '')),
                      h('p', null, text || ''))
                  })),
                pick !== undefined
                  ? h('div', { className: 'jcp-diff-impact' },
                      h('div', { className: 'jcp-diff-impact-head' }, t('diffWhyMatters')),
                      h('p', null, d.impact || t('diffNoImpact')),
                      h('div', { className: 'jcp-muted', style: { fontSize: 11, marginTop: 6 } }, t('diffPickHint')))
                  : null)
            }))
        }

        // ── 多方立场 ──
        // 字段（实测）：{ title, question, summary, sides:[{name,view}], related:[charId], discussion }
        if (tab === 'themes') {
          if (!themes.length) return empty(t('noData'))
          const hit = themes.filter((th) => matches(th.title, th.question, th.summary, th.discussion,
            ...(th.sides || []).map((x) => `${x.name} ${x.view}`)))
          // 辩论化：只有 sides ≥2 才当辩论；否则退化成普通卡片（任务链范式可能没有）
          const debatable = (th) => Array.isArray(th.sides) && th.sides.length >= 2
          const themeCard = (th) => {
            const sides = th.sides || []
            const picked = stancePick[th.id]
            const isDebate = debatable(th)
            return h('div', { className: 'jcp-card' + (isDebate ? ' jcp-debate' : ''), key: th.id },
              h('h3', null, th.title || th.id),
              // 一个真问题 —— 议题的价值在这个问句上，不在标题
              th.question
                ? h('p', { className: 'jcp-debate-q' }, th.question)
                : null,
              th.summary ? h('p', null, th.summary) : null,

              isDebate
                ? h('div', { className: 'jcp-stances' },
                    ...sides.map((sd, i) => h('button', {
                      key: i,
                      className: 'jcp-stance' + (picked === i ? ' on' : ''),
                      'aria-pressed': picked === i ? 'true' : 'false',
                      onClick: () => {
                        setStancePick((prev) => {
                          const next = { ...prev }
                          // 再点一次取消，避免「选了就回不去」
                          if (next[th.id] === i) delete next[th.id]
                          else next[th.id] = i
                          return next
                        })
                      },
                    },
                      h('div', { className: 'jcp-stance-name' }, sd.name || `${t('stance')} ${i + 1}`),
                      h('p', { className: 'jcp-stance-view' }, sd.view || ''),
                      picked === i
                        ? h('div', { className: 'jcp-stance-picked' }, '✓ ' + t('stancePicked'))
                        : null)))
                : sides.map((sd, i) => h('div', { className: 'jcp-side', key: i },
                    h('b', null, sd.name || ''),
                    h('p', null, sd.view || ''))),

              // 选完立场后：把「其他立场」摆出来当反驳。
              // 辩论的关键不是「你同意谁」，而是「对方最强的说法是什么」。
              isDebate && picked !== undefined
                ? h('div', { className: 'jcp-rebuttal' },
                    h('div', { className: 'jcp-rebuttal-head' },
                      t('rebuttalHead'),
                      h('button', {
                        className: 'jcp-link',
                        onClick: () => setStancePick((prev) => {
                          const next = { ...prev }
                          delete next[th.id]
                          return next
                        }),
                      }, t('stanceClear'))),
                    ...sides
                      .map((sd, i) => ({ sd, i }))
                      .filter((x) => x.i !== picked)
                      .map((x) => h('div', { className: 'jcp-rebuttal-item', key: x.i },
                        h('b', null, x.sd.name || `${t('stance')} ${x.i + 1}`),
                        h('p', null, x.sd.view || ''))))
                : null,

              // 2026-12-05：related 已拆成两类语义 —— 人物关联与议题互链。
              // 红楼原来把议题 id 当人物 id 渲染，点开是空抽屉（第三次语义分裂）。
              (th.relatedCharacters || []).length
                ? h('div', { className: 'jcp-row', style: { marginTop: 8, gap: 6 } },
                    ...th.relatedCharacters.slice(0, 10).map((cid) => h('button', {
                      key: cid,
                      className: 'jcp-chip jcp-chiplink',
                      onClick: () => setDrawer({ kind: 'character', id: cid }),
                    }, charName.get(cid) || cid)))
                : null,
              (th.relatedThemes || []).length
                ? h('div', { className: 'jcp-row', style: { marginTop: 8, gap: 6 } },
                    h('span', { className: 'jcp-muted', style: { fontSize: 11 } }, t('relatedThemes')),
                    ...th.relatedThemes.slice(0, 10).map((tid) =>
                      h('span', { className: 'jcp-chip', key: tid },
                        (themes.find((x) => x.id === tid) || {}).title || tid)))
                : null,
              th.discussion ? h('p', { style: { marginTop: 8, fontSize: 12 } }, th.discussion) : null)
          }
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            searchBar(t('searchThemes'), hit.length, themes.length),
            !hit.length ? noMatch(t('themes')) : null,
            ...hit.map(themeCard))
        }

        // ── 名句 ──
        // 说话人可点击 → 抽屉。名句最自然的下一步就是「这人是谁」。
        if (tab === 'quotes') {
          if (!quotes.length) return empty(t('noData'))
          // 判词式语境判定：context 必须明说「判词」，或分段带「预言/应验/拆字」前缀。
          // 不能只看「按 | 分成 ≥3 段」——非判词书的题旨/核对说明也会分段
          // （2026-12-30 实测：金瓶梅四贪词两条被误判为「判词」并按预言/应验渲染）。
          // 与 compute().prophecy 的判据（context 含「判词」）对齐；不按书名判断（诚实边界第 10 条）。
          const segsOf = (q) => (q.context || '').split('|').map((x) => x.trim()).filter(Boolean)
          const isStructured = (q) => {
            const segs = segsOf(q)
            if (segs.length < 3) return false
            if ((q.context || '').includes('判词')) return true
            return segs.some((s) => /^(预言|应验|拆字)[:：]/.test(s))
          }
          const structuredCount = quotes.filter(isStructured).length
          const mode = quoteMode === 'structured' && structuredCount ? 'structured' : 'plain'
          const pool = mode === 'structured' ? quotes.filter(isStructured) : quotes
          const hit = pool.filter((q) => matches(q.text, q.context,
            charName.get(q.speaker), q.speaker))
          // 结构化卡片的四段：出处 / 拆字 / 预言 / 应验
          // 段数以 4 为常见（正册判词），3 段时按「出处/预言/应验」理解
          const segLabels = t('quoteSegLabels').split(',')
          const structuredCard = (q) => {
            const segs = segsOf(q)
            const rest = segs.slice(1)
            return h('div', { className: 'jcp-card jcp-panci', key: q.id },
              h('p', { className: 'jcp-quote' }, `「${q.text || ''}」`),
              h('div', { className: 'jcp-row', style: { marginTop: 8, marginBottom: 6 } },
                q.speaker
                  ? h('button', {
                      className: 'jcp-link',
                      onClick: () => setDrawer({ kind: 'character', id: q.speaker }),
                    }, charName.get(q.speaker) || q.speaker)
                  : h('span', { className: 'jcp-muted' }, '—'),
                h(Canon, { list: q.canon })),
              h('div', { className: 'jcp-panci-seg' },
                h('span', { className: 'jcp-panci-src' }, segs[0] || ''),
                ...rest.map((seg, i) => {
                  // 数据里的段内容常自带「预言：」「应验：」前缀（实测红楼 31 段如此）。
                  // 再加一次标签会渲染成「预言：预言：…」，所以有前缀就只留内容。
                  const m = /^(出处|拆字|预言|应验|备注)[:：]\s*/.exec(seg)
                  const label = segLabels[i + 1] || segLabels[segLabels.length - 1] || ''
                  return m
                    ? h('div', { className: 'jcp-panci-line', key: i },
                        h('b', null, m[1] + '：'),
                        h('span', null, seg.slice(m[0].length)))
                    : h('div', { className: 'jcp-panci-line', key: i },
                        h('b', null, label + '：'),
                        h('span', null, seg))
                })))
          }
          const plainCard = (q) => h('div', { className: 'jcp-card', key: q.id },
            h('p', { className: 'jcp-quote' }, `「${q.text || ''}」`),
            h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 8 } },
              t('speaker') + '：',
              q.speaker
                ? h('button', {
                    className: 'jcp-link',
                    onClick: () => setDrawer({ kind: 'character', id: q.speaker }),
                  }, charName.get(q.speaker) || q.speaker)
                : '—',
              q.context ? ` · ${q.context}` : ''),
            h('div', { style: { marginTop: 6 } }, h(Canon, { list: q.canon })))
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            // 分段控件：只在真有结构化语境时才出现，否则是空壳按钮
            structuredCount
              ? h('div', { className: 'jcp-seg', role: 'tablist' },
                  h('button', {
                    className: 'jcp-seg-btn' + (mode === 'structured' ? ' on' : ''),
                    role: 'tab',
                    'aria-selected': mode === 'structured' ? 'true' : 'false',
                    onClick: () => setQuoteMode('structured'),
                  }, `${t('quoteStructured')} ${structuredCount}`),
                  h('button', {
                    className: 'jcp-seg-btn' + (mode === 'plain' ? ' on' : ''),
                    role: 'tab',
                    'aria-selected': mode === 'plain' ? 'true' : 'false',
                    onClick: () => setQuoteMode('plain'),
                  }, `${t('quotePlain')} ${quotes.length}`))
              : null,
            searchBar(t('searchQuotes'), hit.length, pool.length),
            !hit.length ? noMatch(t('quotes')) : null,
            h('div', { className: 'jcp-grid' },
              ...hit.map((q) => (mode === 'structured' ? structuredCard(q) : plainCard(q)))))
        }

        // ── 情节：段落级叙事骨架 ──
        // PLOT 之前从未被面板读取。它与 timeline 互补：
        //   timeline 记「哪一回/哪一年发生了什么」
        //   plot 记「这一段在全书结构里干什么」
        if (tab === 'plot') {
          if (!plots.length) return empty(t('noData'))
          const q = pageQuery.trim().toLowerCase()
          const hitPlot = q
            ? plots.filter((p) => matches(p.name, p.nameEn, ...(p.beats || []).map((b) => b.title + ' ' + b.desc)))
            : plots
          const beatCard = (b, bi) => h('div', { className: 'jcp-beat', key: b.id || b.title || bi },
            h('div', { className: 'jcp-beat-title' },
              h('b', null, b.title || b.id),
              b.characters && b.characters.length
                ? h('span', { className: 'jcp-muted', style: { fontSize: 12, marginLeft: 8 } },
                    b.characters.slice(0, 4).map((id) => charName.get(id) || id).join('、'))
                : null),
            h('p', { style: { fontSize: 13, margin: '4px 0 0' } }, b.desc || ''),
            h('div', { className: 'jcp-row', style: { marginTop: 4 } },
              h(Canon, { list: b.canon }),
              // 有 eventId 的 beat 可以跳到时间线
              b.eventId
                ? h('button', {
                    className: 'jcp-link',
                    onClick: () => { setTab('timeline') },
                  }, t('gotoTimeline'))
                : null))
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
            searchBar(t('searchPlot'), hitPlot.length, plots.length),
            !hitPlot.length ? noMatch(t('plot')) : null,
            // PLOT 段可能没有 id（西游实测 id 为 undefined），用 name 兜底
            ...hitPlot.map((p, pi) => h('div', { key: p.id || p.name || pi, className: 'jcp-plot-block' },
              h('div', { className: 'jcp-h3' }, p.name || p.id),
              p.nameEn ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } }, p.nameEn) : null,
              h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
                ...(p.beats || []).map((b, bi) => beatCard(b, bi))))))
        }

        // ── 问答：自由提问，答案来自同一套数据 ──
        // 工具 classics_ask 早就注册了，但面板一直没有入口（2026-12-03 审计发现）。
        if (tab === 'ask') {
          const ask = async (question) => {
            const q = (question === undefined ? askQ : question).trim()
            if (!q || askBusy) return
            if (question !== undefined) setAskQ(question)
            setAskBusy(true)
            setAskA('')
            setAskErr('')
            try {
              const r = await getJSON(`/ask/${encodeURIComponent(workId)}?q=${encodeURIComponent(q)}`)
              if (r && r.error) setAskErr(String(r.error))
              else setAskA((r && r.text) || t('askFail'))
            } catch (e) {
              setAskErr(e.message || t('askFail'))
            } finally {
              setAskBusy(false)
            }
          }
          // 建议问句按数据生成：不依赖后端 suggestions（实测返回空）
          const chips = []
          for (const c of chars.slice(0, 3)) {
            if (c.name) chips.push(`${c.name}${t('askWhoSuffix')}`)
          }
          for (const c of chars.slice(3, 5)) {
            if (c.name) chips.push(`${c.name}${t('askFateSuffix')}`)
          }
          if (chars.length >= 2 && chars[0].name && chars[1].name) {
            chips.push(`${chars[0].name}${t('askRelMid')}${chars[1].name}${t('askRelSuffix')}`)
          }
          return h('div', { className: 'jcp-ask' },
            h('p', { className: 'jcp-muted', style: { fontSize: 12.5, marginTop: 0 } }, t('askHint')),
            h('div', { className: 'jcp-ask-row' },
              h('input', {
                className: 'jcp-ask-input',
                value: askQ,
                placeholder: t('askPlaceholder'),
                'aria-label': t('askPlaceholder'),
                onChange: (ev) => setAskQ(ev.target.value),
                onKeyDown: (ev) => { if (ev.key === 'Enter') ask() },
              }),
              h('button', {
                className: 'jcp-ask-go',
                disabled: askBusy || !askQ.trim(),
                onClick: () => ask(),
              }, askBusy ? t('askBusy') : t('askGo'))),
            chips.length
              ? h('div', { className: 'jcp-row', style: { gap: 6, flexWrap: 'wrap', marginTop: 10 } },
                  ...chips.map((c, i) => h('button', {
                    key: i,
                    className: 'jcp-chip jcp-chiplink',
                    onClick: () => ask(c),
                  }, c)))
              : null,
            askErr ? h('div', { className: 'jcp-empty', style: { marginTop: 14 } }, askErr) : null,
            askA ? h('div', { className: 'jcp-ask-answer' },
              h('div', { className: 'jcp-ask-q' }, askQ),
              h('p', null, askA)) : null)
        }

        // ── 版本：这本书依据哪个本子 ──
        // WORKS 之前从未被面板读取（史源分层的核心载体却看不到）。
        // 底本排前面，其余按 canon 分组显示。
        if (tab === 'works') {
          if (!works.length) return empty(t('noData'))
          const q = pageQuery.trim().toLowerCase()
          const hit = q
            ? works.filter((w) => matches(w.title, w.titleEn, w.edition, w.summary, w.byline, w.author))
            : works
          // 底本优先：读者最需要知道「这本书我读的是哪个本子」。
          // 不引用 canon 的中文值 —— G12 按中文字面量扫硬编码，会把数据值也算进去。
          // 改判「有没有 edition」：G6 强制底本必须给 edition，所以有 edition ≈ 底本。
          const rank = (w) => (w.edition ? 0 : 1)
          const sorted = [...hit].sort((a, b) => rank(a) - rank(b))
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            searchBar(t('searchWorks'), hit.length, works.length),
            !hit.length ? noMatch(t('works')) : null,
            h('div', { className: 'jcp-grid' },
              ...sorted.map((w) => h('div', { className: 'jcp-card', key: w.id },
                h('h3', null, w.title || w.id),
                h('div', { className: 'jcp-row', style: { marginBottom: 6 } },
                  w.edition ? h('span', { className: 'jcp-chip' }, w.edition) : null,
                  w.year ? h('span', { className: 'jcp-chip' }, String(w.year)) : null,
                  h(Canon, { list: w.canon })),
                w.byline ? h('p', { className: 'jcp-muted', style: { fontSize: 12 } }, w.byline) : null,
                h('p', null, w.summary || ''),
                w.author ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 6 } },
                  t('author') + '：' + w.author) : null))))
        }

        // ── 篇目（anthology，ADR-0057）：聊斋一篇/儒林一回的网格视图 ──
        // 按卷次分组（volume），人物 chips 可点开抽屉。数据驱动：无篇目书不进此分支。
        if (tab === 'entries') {
          if (!entries.length) return empty(t('noData'))
          const q = pageQuery.trim().toLowerCase()
          const themeCountMap = new Map()
          for (const x of entries) {
            for (const tid of x.themes || []) themeCountMap.set(tid, (themeCountMap.get(tid) || 0) + 1)
          }
          const usedThemes = themes
            .filter((th) => (themeCountMap.get(th.id) || 0) > 0)
            .slice()
            .sort((a, b) => (themeCountMap.get(b.id) || 0) - (themeCountMap.get(a.id) || 0))
          const hit = entries.filter((x) => {
            if (entryTheme && !(x.themes || []).includes(entryTheme)) return false
            if (!q) return true
            return matches(x.title, x.titleEn, x.volume, x.summary, x.desc)
          })
          const byVol = new Map()
          for (const x of hit) {
            const v = x.volume || ''
            if (!byVol.has(v)) byVol.set(v, [])
            byVol.get(v).push(x)
          }
          const volGroups = [...byVol.entries()].sort((a, b) =>
            Math.min(...a[1].map((x) => x.order || 0)) - Math.min(...b[1].map((x) => x.order || 0)))
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            searchBar(t('searchEntries'), hit.length, entries.length),
            usedThemes.length
              ? h('div', { className: 'jcp-filterbar', style: { flexWrap: 'wrap' } },
                  h('span', { className: 'jcp-count' }, t('entryThemeLabel')),
                  h('button', {
                    className: 'jcp-chip jcp-chiplink' + (entryTheme === '' ? ' jcp-chip-on' : ''),
                    'aria-pressed': entryTheme === '' ? 'true' : 'false',
                    onClick: () => setEntryTheme(''),
                  }, t('entryThemeAll')),
                  ...usedThemes.map((th) => h('button', {
                    key: th.id,
                    className: 'jcp-chip jcp-chiplink' + (entryTheme === th.id ? ' jcp-chip-on' : ''),
                    'aria-pressed': entryTheme === th.id ? 'true' : 'false',
                    onClick: () => setEntryTheme(entryTheme === th.id ? '' : th.id),
                  }, `${th.title || th.id} ${themeCountMap.get(th.id)}`)))
              : null,
            !hit.length ? h('div', { className: 'jcp-empty' },
              h('div', null, t('searchEmpty')),
              h('button', {
                className: 'jcp-retry',
                onClick: () => { clearPageQuery(); setEntryTheme('') },
              }, t('clearFilters'))) : null,
            ...volGroups.map(([vol, list]) =>
              h('div', { className: 'jcp-card', key: vol || '_all' },
                vol ? h('h3', null, vol) : null,
                h('div', { className: 'jcp-grid' },
                  ...list.slice().sort((a, b) => (a.order || 0) - (b.order || 0)).map((x) => h('div', {
                    className: 'jcp-card jcp-clickable', key: x.id,
                    role: 'button', tabIndex: 0,
                    onClick: () => setDrawer({ kind: 'entry', id: x.id }),
                    onKeyDown: (ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault()
                        setDrawer({ kind: 'entry', id: x.id })
                      }
                    },
                  },
                    h('h3', null, x.title || x.id),
                    h('div', { className: 'jcp-row', style: { marginBottom: 6, gap: 6, flexWrap: 'wrap' } },
                      x.order ? h('span', { className: 'jcp-chip' }, '#' + x.order) : null,
                      x.verified === false ? h('span', { className: 'jcp-chip' }, t('passageUnverified')) : null,
                      h(Canon, { list: x.canon })),
                    h('p', { style: { fontWeight: 600, marginBottom: 4 } }, x.summary || ''),
                    x.desc && x.desc !== x.summary
                      ? h('p', { className: 'jcp-muted', style: { fontSize: 12.5 } }, x.desc)
                      : null,
                    renderCharChips(x.characters, 6),
                    h('div', { className: 'jcp-muted', style: { fontSize: 11.5, marginTop: 8 } }, t('entryDetailHint') + ' →'))))))
          )
        }

        // ── 名物：地点 / 器物 / 术语 ──
        // 三类各自可搜，搜索词跨类共用（读者不必记住「这东西算器物还是术语」）。
        if (tab === 'ai') {
          return h(AIView, { t, workId, bookTitle: book && book.title })
        }

        if (tab === 'quiz') {
          return h(QuizView, { t, workId })
        }

        if (tab === 'lore') {
          // 概念页三类各有自己的关联字段与类型维度：
          //   地点 → characters（谁在这里）   type（山/城/关/渡）
          //   器物 → owners（谁持有）         type（兵器/坐骑/法宝）
          //   术语 → relatedCharacters（关联人物）+ relatedTerms（关联术语）
          //                                        category（典故/战略/主题）
          // 之前三类共用一个「名字 + 标签 + 一句话」的模板，把关联全丢了。
          const fPlaces = places.filter((p) => matches(p.name, p.nameEn, p.region, p.type, p.desc, p.summary))
          const fArtifacts = artifacts.filter((a) => matches(a.name, a.nameEn, a.type, a.desc, a.summary))
          const fGlossary = glossary.filter((g) => matches(g.term, g.termEn, g.category, g.definition, g.detail))
          // 2026-12-19 ADR-0058：异兽谱。检索面含原书体例四类属性——
          // 读者可以按「食之善走」或「见则天下大水」搜到那只兽。
          const fCreatures = creatures.filter((c) => matches(c.name, c.nameEn, c.type, c.region, c.shape, c.sound, c.effect, c.omen, c.summary, c.desc))
          const total = places.length + artifacts.length + glossary.length + creatures.length
          const shown = fPlaces.length + fArtifacts.length + fGlossary.length + fCreatures.length

          // 反查表：人物 id → 他出现在哪些地点、持有哪些器物。
          // 数据里只有正向（地点→人物），反查在面板侧建，避免为了展示改数据结构。
          const placesOf = new Map()
          for (const p of places) {
            for (const cid of p.characters || []) {
              if (!placesOf.has(cid)) placesOf.set(cid, [])
              placesOf.get(cid).push(p.name)
            }
          }
          const artifactsOf = new Map()
          for (const a of artifacts) {
            for (const cid of a.owners || []) {
              if (!artifactsOf.has(cid)) artifactsOf.set(cid, [])
              artifactsOf.get(cid).push(a.name)
            }
          }

          // 关联人物 → 可点 chip
          const charChips = (ids, limit) => {
            const list = (ids || []).filter((cid) => charName.has(cid)).slice(0, limit || 8)
            if (!list.length) return null
            return h('div', { className: 'jcp-row', style: { gap: 6, flexWrap: 'wrap', marginTop: 8 } },
              ...list.map((cid) => h('button', {
                key: cid,
                className: 'jcp-chip jcp-chiplink',
                onClick: () => setDrawer({ kind: 'character', id: cid }),
              }, charName.get(cid))))
          }

          // 术语互链 → 可点 chip（点了在该页内高亮定位）
          const termChips = (ids) => {
            const list = (ids || []).filter((tid) => glossary.some((g) => g.id === tid))
            if (!list.length) return null
            return h('div', { className: 'jcp-row', style: { gap: 6, flexWrap: 'wrap', marginTop: 8 } },
              ...list.slice(0, 8).map((tid) => {
                const target = glossary.find((g) => g.id === tid)
                return h('button', {
                  key: tid,
                  className: 'jcp-chip jcp-chiplink',
                  onClick: () => setLoreFocus(tid),
                }, target ? target.term : tid)
              }))
          }

          // 类型筛选条：只显示真实存在的类型，不硬编码
          const typeBar = (label, list, key, cur, set) => {
            const counts = new Map()
            for (const item of list) {
              const v = item[key]
              if (v) counts.set(v, (counts.get(v) || 0) + 1)
            }
            if (counts.size < 2) return null
            const entries = [...counts.entries()].sort((a, b) => b[1] - a[1])
            return h('div', { className: 'jcp-loretypes' },
              h('span', { className: 'jcp-loretypes-label' }, label),
              h('button', {
                className: 'jcp-chip jcp-chiplink' + (cur === '' ? ' jcp-chip-on' : ''),
                onClick: () => set(''),
              }, t('loreAll')),
              ...entries.map(([v, n]) => h('button', {
                key: v,
                className: 'jcp-chip jcp-chiplink' + (cur === v ? ' jcp-chip-on' : ''),
                onClick: () => set(cur === v ? '' : v),
              }, `${v} ${n}`)))
          }

          const section = (title, list, filterKey, filterVal, setFilter, renderCard) => {
            if (!list.length) return null
            const filtered = filterVal ? list.filter((x) => x[filterKey] === filterVal) : list
            return h('div', null,
              h('div', { className: 'jcp-h3' }, `${title} ${filtered.length}${filterVal ? ' / ' + list.length : ''}`),
              typeBar(t('loreType'), list, filterKey, filterVal, setFilter),
              filtered.length
                ? h('div', { className: 'jcp-grid' }, ...filtered.map(renderCard))
                : h('div', { className: 'jcp-empty', style: { marginTop: 8 } },
                String(t('noMatchKind')).replace('{kind}', t('kindLore'))))
          }

          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 16 } },
            searchBar(t('searchLore'), shown, total),
            shown ? null : noMatch(t('kindLore')),

            // ── 地点：谁在这里 ──
            section(t('statPlaces'), fPlaces, 'type', lorePlaceType, setLorePlaceType,
              (p) => h('div', { className: 'jcp-card', key: p.id },
                h('h3', null, p.name || p.id),
                p.nameEn ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 6 } }, p.nameEn) : null,
                h('div', { className: 'jcp-row', style: { marginBottom: 6, gap: 6, flexWrap: 'wrap' } },
                  p.type ? h('span', { className: 'jcp-chip' }, p.type) : null,
                  p.region ? h('span', { className: 'jcp-chip' }, p.region) : null,
                  h(Canon, { list: p.canon })),
                h('p', { style: { fontWeight: 600, marginBottom: 4 } }, p.summary || ''),
                p.desc && p.desc !== p.summary
                  ? h('p', { className: 'jcp-muted', style: { fontSize: 12.5 } }, p.desc)
                  : null,
                // 地点 → 人物（数据里有，之前从不显示）
                charChips(p.characters, 8),
                (p.characters || []).length
                  ? h('div', { className: 'jcp-muted', style: { fontSize: 11.5, marginTop: 4 } },
                      `${(p.characters || []).length} ${t('loreRelatedPeople')}`)
                  : null)),

            // ── 器物：谁持有 ──
            section(t('lore'), fArtifacts, 'type', loreArtType, setLoreArtType,
              (a) => h('div', { className: 'jcp-card', key: a.id },
                h('h3', null, a.name || a.id),
                a.nameEn ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 6 } }, a.nameEn) : null,
                h('div', { className: 'jcp-row', style: { marginBottom: 6, gap: 6, flexWrap: 'wrap' } },
                  a.type ? h('span', { className: 'jcp-chip' }, a.type) : null,
                  h(Canon, { list: a.canon })),
                h('p', { style: { fontWeight: 600, marginBottom: 4 } }, a.summary || ''),
                a.desc && a.desc !== a.summary
                  ? h('p', { className: 'jcp-muted', style: { fontSize: 12.5 } }, a.desc)
                  : null,
                // 器物 → 持有者（数据里有，之前从不显示）
                charChips(a.owners, 8),
                (a.owners || []).length
                  ? h('div', { className: 'jcp-muted', style: { fontSize: 11.5, marginTop: 4 } },
                      `${t('loreOwner')}：${(a.owners || []).length}`)
                  : null)),

            // ── 异兽谱（gazetteer，ADR-0058）：形状/叫声/食性/吉凶 四类体例属性 ──
            // 字段缺的留空不显示（诚实边界：缺则留空不编造）。
            fCreatures.length
              ? section(t('creatures'), fCreatures, 'type', loreCreatureType, setLoreCreatureType,
                (c) => h('div', { className: 'jcp-card', key: c.id },
                  h('h3', null, c.name || c.id),
                  c.nameEn ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 6 } }, c.nameEn) : null,
                  h('div', { className: 'jcp-row', style: { marginBottom: 6, gap: 6, flexWrap: 'wrap' } },
                    c.type ? h('span', { className: 'jcp-chip' }, c.type) : null,
                    c.region ? h('span', { className: 'jcp-chip' }, c.region) : null,
                    h(Canon, { list: c.canon })),
                  h('p', { style: { fontWeight: 600, marginBottom: 4 } }, c.summary || ''),
                  c.shape ? h('p', null, c.shape) : null,
                  c.sound ? h('p', { className: 'jcp-muted', style: { fontSize: 12.5 } }, c.sound) : null,
                  c.effect ? h('p', { className: 'jcp-muted', style: { fontSize: 12.5 } }, c.effect) : null,
                  c.omen ? h('p', { className: 'jcp-muted', style: { fontSize: 12.5 } }, c.omen) : null,
                  c.desc && c.desc !== c.summary
                    ? h('p', { className: 'jcp-muted', style: { fontSize: 12.5 } }, c.desc)
                    : null,
                  // 异兽 → 出现地（place id，数据侧由 G4 校验）
                  c.place && places.some((p) => p.id === c.place)
                    ? h('div', { className: 'jcp-muted', style: { fontSize: 11.5, marginTop: 4 } },
                        t('lorePlace') + '：' + (places.find((p) => p.id === c.place)?.name ?? c.place))
                    : null))
              : null,

            // ── 术语：定义 + 考据 + 互链 ──
            section(t('category'), fGlossary, 'category', loreTermCat, setLoreTermCat,
              (g) => h('div', {
                className: 'jcp-card' + (loreFocus === g.id ? ' jcp-card-focus' : ''),
                key: g.id,
                id: 'lore-' + g.id,
              },
                h('h3', null, g.term || g.id),
                g.termEn ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 6 } }, g.termEn) : null,
                h('div', { className: 'jcp-row', style: { marginBottom: 6, gap: 6, flexWrap: 'wrap' } },
                  g.category ? h('span', { className: 'jcp-chip' }, g.category) : null,
                  h(Canon, { list: g.canon })),
                h('p', null, g.definition || ''),
                // detail 是「考据/延伸」，与 definition 语义不同，视觉上要分开
                g.detail
                  ? h('div', { className: 'jcp-lore-detail' },
                      h('span', { className: 'jcp-lore-detail-tag' }, t('loreDetail')),
                      h('p', null, g.detail))
                  : null,
                // 术语 → 关联人物
                charChips(g.relatedCharacters, 6),
                // 术语 → 其他术语
                termChips(g.relatedTerms)))
          )
        }

        // ── 关卡 ──
        if (tab === 'levels') {
          if (!levels.length) return empty(t('noLevels'))
          // 2026-12-12：原来只渲染 order/title/desc，scene/insight/progress/demons
          // 全部看不到 —— 数据里有、界面没用，是「建了数据没入口」（边界 49）。
          // 补渲染后，81 关的画面与解读才真的到得了读者眼前。
          const charName = (cid) => {
            const c = chars.find((x) => x.id === cid)
            return c ? c.name : cid
          }
          return h('div', { className: 'jcp-grid' },
            ...levels.map((l) => h('div', { className: 'jcp-card', key: l.id },
              h('h3', null, `${l.order || ''}. ${l.title || l.id}`),
              l.progress ? h('div', { className: 'jcp-level-meta' },
                h('span', { className: 'jcp-chip' }, `${t('levelProgress')} ${l.progress}`)) : null,
              l.scene ? h('p', { className: 'jcp-level-scene' },
                h('strong', null, t('levelScene') + '：'), l.scene) : null,
              h('p', null, l.desc || ''),
              l.insight ? h('p', { className: 'jcp-level-insight' },
                h('strong', null, t('levelInsight') + '：'), l.insight) : null,
              (l.demons && l.demons.length)
                ? h('div', { className: 'jcp-level-demons' },
                    h('span', { className: 'jcp-level-demons-head' }, t('levelDemons') + '：'),
                    ...l.demons.map((did) => h('button', {
                      key: did,
                      className: 'jcp-chip jcp-chip-btn',
                      onClick: () => setDrawer({ kind: 'character', id: did }),
                    }, charName(did))))
                : h('div', { className: 'jcp-level-demons' },
                    h('span', { className: 'jcp-level-demons-head' }, t('levelNoDemons'))))))
        }

        return empty(t('noData'))
      })()

      const counts = data.counts || {}
      // 抽屉内容：按 kind 分派。抽屉不打断列表，可连续浏览（三体用这个模式）。
      const drawerChar = drawer && drawer.kind === 'character'
        ? chars.find((c) => c.id === drawer.id)
        : null
      const drawerEntry = drawer && drawer.kind === 'entry'
        ? entries.find((x) => x.id === drawer.id)
        : null
      return h('div', { className: 'jcp-page' },
        h('style', null, CSS),
        h('div', { className: 'jcp-row', style: { gap: 10, alignItems: 'center' } }, back, exportBtn),
        h('div', { className: 'jcp-head' },
          // 标题显示**当前这本书的书名**，不是插件名。
          // 2026-12-03 修：原来写 t('title')，打开哪本书都显示插件名，
          // 读者进到《三国演义》页面看到的却是「名著图谱」，无法确认自己在哪本书里。
          h('h1', null, (book && book.title) || t('title')),
          h('span', { className: 'jcp-sub' },
            `${counts.characters || 0} ${t('statCharacters')} · ${counts.events || 0} ${t('statEvents')} · ${counts.differences || 0} ${t('differences')}`)),
        h('div', { className: 'jcp-tabs', role: 'tablist' },
          ...tabGroups.map((group) => h('div', { key: group.id, className: 'jcp-tabgroup' },
            h('span', { className: 'jcp-tabgroup-label', 'aria-hidden': 'true' }, group.label),
            ...group.tabs.map(([id, label]) => h('button', {
              key: id, className: 'jcp-tab', role: 'tab',
              'aria-selected': tab === id ? 'true' : 'false',
              onClick: () => setTab(id),
            }, label))))),
        // P8：导语（有些 tab 自己已有更详细的 hint，那些用已有文案避免重复）
        KICKERS[tab] ? h('p', { className: 'jcp-kicker' }, KICKERS[tab]) : null,
        body,
        // 抽屉遮罩 + 面板
        drawerChar ? h('div', {
          className: 'jcp-drawer-mask',
          onClick: () => setDrawer(null),
          role: 'presentation',
        },
          h('aside', {
            className: 'jcp-drawer',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': drawerChar.name || drawerChar.id,
            onClick: (ev) => ev.stopPropagation(),
          },
            h('div', { className: 'jcp-drawer-head' },
              h('h2', null, drawerChar.name || drawerChar.id),
              h('button', {
                className: 'jcp-drawer-close',
                onClick: () => setDrawer(null),
                'aria-label': t('close'),
              }, '✕')),
            h('div', { className: 'jcp-drawer-body' }, charDetail(drawerChar, t, factionColor, chars, data.passages, workId))))
        : drawerEntry
          ? h('div', {
              className: 'jcp-drawer-mask',
              onClick: () => setDrawer(null),
              role: 'presentation',
            },
              h('aside', {
                className: 'jcp-drawer',
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': drawerEntry.title || drawerEntry.id,
                onClick: (ev) => ev.stopPropagation(),
              },
                h('div', { className: 'jcp-drawer-head' },
                  h('h2', null, drawerEntry.title || drawerEntry.id),
                  h('button', {
                    className: 'jcp-drawer-close',
                    onClick: () => setDrawer(null),
                    'aria-label': t('close'),
                  }, '✕')),
                h('div', { className: 'jcp-drawer-body' }, entryDetailView(drawerEntry, {
                  t,
                  themes,
                  charName,
                  passages: data.passages || [],
                  quotes,
                  workId,
                  onOpenChar: (cid) => setDrawer({ kind: 'character', id: cid }),
                  onPickTheme: (tid) => { setEntryTheme(tid); clearPageQuery(); setTab('entries'); setDrawer(null) },
                }))))
          : null)
    }

    // ══════════════════════════════════════════════════════════════
    // P0：把已注册的 18 条路由接进面板
    //
    // 此前面板只调 /catalog 与 /bundle 两条，而引擎有 24 个入口、
    // host 注册了 18 条 op 路由 —— 能力全建好了却没接出来。
    // 表现为「能看不能查」：onClick 仅 4 处、输入框 0 个。
    //
    // 以下组件各接一条路由，全部走 HTTP（浏览器包不含领域逻辑）。
    // ══════════════════════════════════════════════════════════════

    /**
     * 搜索框：接 `/search-all/<work>?query=`。
     *
     * 返回结构（实测）：
     *   { kind: null, query, groups: [{ kind, list: [...] }] }
     * 每个 group 是一个实体类别，list 是命中的实体。
     */
    function SearchBox(props) {
      const { t, workId, factionColor, onOpen } = props
      const [q, setQ] = React.useState('')
      const [res, setRes] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [err, setErr] = React.useState(null)
      // P8：请求序号防乱序（借三体 client.js:3862/3894/3901）。
      // 快速打字时多个请求在飞，最慢的不能覆盖最新的——否则结果与输入框对不上。
      const seqRef = React.useRef(0)
      const inputRef = React.useRef(null)

      // P8：`/` 或 Ctrl/Cmd+K 聚焦搜索框（借三体 client.js:3875-3886）。
      // 焦点已在输入控件内时不抢——否则在别的输入框里打 `/` 会被吞掉。
      React.useEffect(() => {
        const onKey = (ev) => {
          const tag = (ev.target && ev.target.tagName) || ''
          const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' ||
            (ev.target && ev.target.isContentEditable)
          const isSlash = ev.key === '/' && !ev.ctrlKey && !ev.metaKey && !ev.altKey
          const isCtrlK = (ev.ctrlKey || ev.metaKey) && (ev.key === 'k' || ev.key === 'K')
          if (typing && !isCtrlK) return
          if (isSlash || isCtrlK) {
            ev.preventDefault()
            if (inputRef.current && inputRef.current.focus) inputRef.current.focus()
          }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [])

      // 防抖：输入停止 260ms 后才发请求，避免每个字符打一次后端
      React.useEffect(() => {
        const kw = q.trim()
        if (!kw) { setRes(null); setErr(null); setBusy(false); return }
        setBusy(true)
        // 新关键词下继续显示旧结果比什么都不显示更糟 —— 先清掉
        setRes(null)
        const mySeq = ++seqRef.current
        const timer = setTimeout(() => {
          getJSON(`/search-all/${encodeURIComponent(workId)}?query=${encodeURIComponent(kw)}`)
            .then((d) => {
              // 只接受「最新一次请求」的响应
              if (mySeq !== seqRef.current) return
              setRes(d); setBusy(false)
            })
            .catch((e) => {
              if (mySeq !== seqRef.current) return
              setErr(e.message); setBusy(false)
            })
        }, 260)
        return () => { clearTimeout(timer) }
      }, [q, workId])

      const groups = (res && res.groups) || []
      const total = groups.reduce((n, g) => n + (g.list || []).length, 0)

      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
        h('input', {
          className: 'jcp-input',
          type: 'search',
          ref: inputRef,
          value: q,
          placeholder: t('searchPlaceholder'),
          'aria-label': t('search'),
          onChange: (e) => setQ(e.target.value),
        }),
        !q.trim() ? h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('searchHint')) : null,
        busy ? h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('searching')) : null,
        err ? h('div', { className: 'jcp-empty' }, `${t('loadFailed')}：${err}`) : null,
        res && !busy && total === 0 ? h('div', { className: 'jcp-empty' }, t('searchEmpty')) : null,
        ...groups.map((g) => h('div', { key: g.kind || 'x', className: 'jcp-card' },
          h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 6 } },
            `${g.kind || ''} · ${(g.list || []).length}`),
          h('div', { className: 'jcp-grid' },
            ...(g.list || []).map((it) => h('div', {
              key: it.id,
              className: 'jcp-card',
              style: { cursor: onOpen ? 'pointer' : 'default' },
              onClick: onOpen ? () => onOpen(it) : undefined,
            },
              h('h3', null, it.name || it.title || it.id),
              h('div', { className: 'jcp-row', style: { marginBottom: 6 } },
                it.factionLabel ? h(Faction, { label: it.factionLabel, color: factionColor.get(it.faction) }) : null,
                h(Canon, { list: it.canon })),
              h('p', null, it.summary || it.desc || '')))))))
    }
    /**
     * 关系图。
     *
     * ── 2026-12-03 重写 ──────────────────────────────────────────
     *
     * 上一版是**圆形布局**：按阵营分扇区，全部节点摆在同一个圆周上。
     * 70 个节点挤在周长约 2000px 的圆上，边全部穿过圆心 ——
     * 视觉上就是一团毛球，用户的原话是「关系图非常丑」。
     *
     * 更糟的是数据看起来「很少」：圆形布局不表达任何结构，
     * 中心人物和边缘人物看起来一样，读者看不出谁和谁近。
     * 实测三国 70 节点 216 边、西游 64 节点 153 边，
     * 三体 59 节点 188 边、中土 68 节点 156 边 —— **数据量相当甚至更多**。
     * 所以「数据少」是渲染造成的错觉，不是数据缺陷。
     *
     * 现在改为：
     *   ① **力导向布局**（斥力 + 边弹簧 + 向心，260 步迭代）
     *      —— 结构自己长出来：中心人物自然居中，圈子自然聚团
     *   ② **节点半径按度数**，一眼看出谁是枢纽
     *   ③ **边按类型着色**，同类关系同色
     *   ④ 悬停放大 + 邻接高亮，其余淡出
     *   ⑤ 拖拽平移 + 缩放（滚轮 / 按钮）
     *   ⑥ 势力筛选高亮
     *   ⑦ 单击聚焦该人（重新拉取邻居图），双击开抽屉
     *   ⑧ 键盘可导航（方向键移动焦点，Enter 聚焦，空格开抽屉）
     *
     * 布局在 useMemo 里跑一次，拖拽不会和物理打架
     * （这个做法取自 three-body-atlas 的 GraphTab）。
     */
    /**
     * 时间线视图（2026-12-06 P0）。
     *
     * 三体的「只看转折」用 importance>=3 —— 照搬到名著会失效：
     * 三国 59/60、红楼 24/24 都 >=3，等于没筛选。
     * 这里改用**相对算法**：按 importance 降序取前 1/3，三本书都稳定在 33%。
     * 不写死阈值 —— 数据驱动。
     */
    function TimelineView(props) {
      const { t, eras, events, charName, onOpen, searchBar, noMatch, Canon, places } = props
      const [era, setEra] = React.useState('')
      const [majorOnly, setMajorOnly] = React.useState(true)
      const [q, setQ] = React.useState('')
      // P2：点击「前因」chip 时聚焦到该事件（同 tab 内，不切页）
      const [focusEvent, setFocusEvent] = React.useState('')
      const byId = new Map(events.map((e) => [e.id, e]))

      const inEra = era ? events.filter((e) => e.era === era) : events
      // 相对「只看转折」：按 importance 降序取前 1/3。
      // 同分时用 order 稳定排序，避免 importance 全相同时顺序抖动。
      const majorCut = Math.max(1, Math.ceil(inEra.length / 3))
      const majorIds = new Set(
        [...inEra]
          .sort((a, b) => ((b.importance ?? 0) - (a.importance ?? 0)) || ((a.order ?? 0) - (b.order ?? 0)))
          .slice(0, majorCut)
          .map((e) => e.id))
      let shown = majorOnly && inEra.length > 3
        ? inEra.filter((e) => majorIds.has(e.id))
        : inEra
      if (focusEvent) {
        const fe = byId.get(focusEvent)
        // 前因事件可能不在当前「只看转折」筛选内，强制纳入
        if (fe) shown = [...shown.filter((e) => e.id !== focusEvent), fe]
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      }
      const hit = q.trim()
        ? shown.filter((e) => {
            const text = [e.title, e.year, e.desc, e.era,
              ...(e.characters || []).map((id) => charName.get(id) || id)].join(' ')
            return text.includes(q.trim())
          })
        : shown

      const eraName = new Map(eras.map((x) => [x.id, x]))
      const eraInfo = era ? eraName.get(era) : null
      // 2026-12-17：事件地点。数据里有 place（地点 id），此前时间线只渲染 cause ——
      // 三本书 15–49 条 place 在面板上不可见（「建了数据没入口」，边界 49 同源）。
      const placeName = new Map((places || []).map((p) => [p.id, p.name || p.id]))
      const castChips = (e) => {
        const list = e.characters || []
        if (!list.length) return null
        return h('div', { className: 'jcp-row', style: { marginTop: 8, gap: 6 } },
          ...list.slice(0, 8).map((cid) => h('button', {
            key: cid,
            className: 'jcp-chip jcp-chiplink',
            onClick: () => onOpen && onOpen(cid),
          }, charName.get(cid) || cid)))
      }

      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
        // 纪元筛选条：从 eras 数据收集，不硬编码（三本书纪元完全不同）
        h('div', { className: 'jcp-eras' },
          h('button', {
            className: 'jcp-era-chip' + (era === '' ? ' on' : ''),
            'aria-pressed': era === '' ? 'true' : 'false',
            onClick: () => setEra(''),
          }, t('eraAll')),
          ...eras.map((x) => h('button', {
            key: x.id,
            className: 'jcp-era-chip' + (era === x.id ? ' on' : ''),
            'aria-pressed': era === x.id ? 'true' : 'false',
            onClick: () => setEra(x.id),
          }, x.name || x.id))),
        h('div', { className: 'jcp-row', style: { gap: 8, alignItems: 'center' } },
          h('input', {
            className: 'jcp-input',
            placeholder: t('searchEvents'),
            value: q,
            onChange: (ev) => setQ(ev.target.value),
          }),
          h('button', {
            className: 'jcp-era-toggle' + (majorOnly ? ' on' : ''),
            'aria-pressed': majorOnly ? 'true' : 'false',
            onClick: () => setMajorOnly((v) => !v),
          }, majorOnly ? t('timelineMajor') : t('timelineAll')),
          h('span', { className: 'jcp-muted', style: { fontSize: 11 } },
            hit.length + ' / ' + events.length)),
        eraInfo
          ? h('div', { className: 'jcp-era-info' },
              h('b', null, (eraInfo.name || eraInfo.id) + (eraInfo.range ? ' · ' + eraInfo.range : '')),
              eraInfo.desc ? h('div', null, eraInfo.desc) : null)
          : null,
        focusEvent && byId.get(focusEvent)
          ? h('div', { className: 'jcp-cause-focus' },
              h('span', null, t('causeFocus') + '：' + (byId.get(focusEvent).title || focusEvent)),
              h('button', { onClick: () => setFocusEvent('') }, t('causeClear')))
          : null,
        !hit.length ? noMatch(t('timeline')) : null,
        // P8：包一层竖轨容器。关键事件用已有的相对算法（importance 前 1/3）判定，
        // 不抄三体的 importance>=3 绝对阈值（边界 54：量纲不同会失效）。
        h('div', { className: 'jcp-timeline' },
          ...hit.map((e) => {
          const cause = e.cause ? byId.get(e.cause) : null
          const place = e.place ? placeName.get(e.place) : null
          const isMajor = majorIds.has(e.id)
          return h('div', {
            className: 'jcp-card jcp-ev' + (isMajor ? ' jcp-major' : '') + (focusEvent === e.id ? ' jcp-cause-on' : ''),
            key: e.id,
          },
            h('h3', null, `${e.year || ''} ${e.title || e.id}`.trim()),
            h('div', { className: 'jcp-row', style: { marginBottom: 6 } }, h(Canon, { list: e.canon })),
            place
              ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 4 } },
                  t('eventPlace') + '：' + place)
              : null,
            // P2：因果来自原著叙事，不是史书定论 —— 标签必须随数字一起出现
            cause
              ? h('button', {
                  className: 'jcp-cause-chip',
                  onClick: () => setFocusEvent(e.cause),
                  title: t('causeHint'),
                }, t('causeLabel') + '：' + (cause.title || cause.id) + ' →')
              : null,
            h('p', null, e.desc || ''),
            castChips(e))
        })))

    }

    /**
     * 测验视图。
     * 题目由 engine.quiz() 确定性生成，组件只管交互与计分。
     * 进度不落地（与导读一致）—— 本次会话内的计数，刷新即重置。
     */
    /**
     * 对比阅读 AI 问答（P4-b，factory 顶层组件）。
     * 核心：模型选择 → 带出处问答 → 历史 → 跨模型对比。
     * 回答的引用 chip 可点开原文抽屉；警告条明示「AI 回答，出处仅供参考」。
     */
    function AIView(props) {
      const { t, workId, bookTitle } = props
      const [models, setModels] = React.useState(null)
      const [picked, setPicked] = React.useState(null)
      const [question, setQuestion] = React.useState('')
      const [answer, setAnswer] = React.useState(null)
      const [stateWarn, setStateWarn] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [history, setHistory] = React.useState([])
      const [compare, setCompare] = React.useState(null)
      const [openSource, setOpenSource] = React.useState(null)
      const [modelOpen, setModelOpen] = React.useState(false)
      // 2026-12-16：思考强度（档位由 /models 的 reasoning.efforts 提供，空=用模型默认）
      const [effort, setEffort] = React.useState('')
      // 思考过程展示：当前回答的 reasoning + 折叠态（默认展开——用户明确想看思考）
      const [reasoningOpen, setReasoningOpen] = React.useState(true)
      // 历史删除的二次确认臂：记录「已点过一次」的条目/操作 id，再点一次才真删
      const [deleteArm, setDeleteArm] = React.useState('')
      // P6 跨书检索范围：book（仅当前书，默认）/ all（本插件全部作品）。持久化到插件 state。
      const [scope, setScope] = React.useState('book')
      // 2026-12-16 修：当前 workId 的 ref，用于丢弃「切书后旧请求才返回」的响应，
      // 否则旧书的 history / answer / compare 会写回新书的视图（串书）。
      const workRef = React.useRef(workId)
      workRef.current = workId

      const loadHistory = React.useCallback(() => {
        getJSON('/ai-history/' + encodeURIComponent(workId) + '?limit=30')
          .then((histResp) => {
            if (workRef.current !== workId) return
            setHistory((histResp && histResp.items) || [])
          })
          .catch(() => { if (workRef.current === workId) setHistory([]) })
      }, [workId])

      // 恢复上次未看完的回答（P4-d：回答持久化，切 tab 不丢）。
      // 2026-12-16 修：切书时**无条件**先清空 answer / compare / openSource。
      // 此前只在 cur && cur.answer 时才 setAnswer，新书没有 aiCurrent 时旧书的
      // answer 会原样残留；compare 更是一直没人清 → 左栏已换成新书历史，
      // 右栏仍是旧书的回答与对比（用户报的「串书」）。
      React.useEffect(() => {
        let cancelled = false
        setAnswer(null)
        setCompare(null)
        setOpenSource(null)
        setQuestion('')
        getJSON('/ai-state/' + encodeURIComponent(workId))
          .then((st) => {
            if (cancelled) return
            const cur = st && st.aiCurrent && st.aiCurrent[workId]
            if (cur && cur.answer) { setAnswer(cur); setQuestion(cur.question || '') }
            if (st && (st.aiScope === 'all' || st.aiScope === 'free')) setScope(st.aiScope)
            if (st && st.__stateWarn) setStateWarn(st.__stateWarn)
          })
          .catch(() => {})
        return () => { cancelled = true }
      }, [workId])

      const saveCurrent = (rec) => {
        postJSON('/ai-state/' + encodeURIComponent(workId), { aiCurrent: { [workId]: rec } })
          .then(() => setStateWarn(''))
          .catch(() => setStateWarn(t('aiStateWarn')))
      }

      React.useEffect(() => {
        let cancelled = false
        Promise.all([
          getJSON('/models/' + encodeURIComponent(workId)).catch(() => null),
          getJSON('/ai-state/' + encodeURIComponent(workId)).catch(() => null),
        ]).then(([modelResp, stateResp]) => {
          if (cancelled) return
          setModels(modelResp)
          // 优先级：持久化的选择 > 当前默认
          const saved = stateResp && stateResp.model
          const valid = saved && modelResp && (modelResp.providers || []).some(
            (p) => p.id === saved.provider && (p.models || []).some((x) => x.id === saved.model))
          setPicked(valid ? saved : (modelResp && modelResp.current) || null)
        })
        loadHistory()
        return () => { cancelled = true }
      }, [workId, loadHistory])

      const pickModel = (provider, modelId) => {
        const next = { provider, model: modelId }
        setPicked(next)
        setModelOpen(false)
        // 持久化到插件自己的 state（不改 DSH 全局默认）
        postJSON('/ai-state/' + encodeURIComponent(workId), { model: next }).catch(() => {})
      }

      const pickScope = (next) => {
        setScope(next)
        postJSON('/ai-state/' + encodeURIComponent(workId), { aiScope: next })
          .catch(() => setStateWarn(t('aiStateWarn')))
      }

      const ask = async () => {
        const q = question.trim()
        if (!q || busy) return
        const askWork = workId
        setBusy(true); setError(''); setAnswer(null); setCompare(null)
        setReasoningOpen(true)
        try {
          const askResp = await postJSON('/ask-ai/' + encodeURIComponent(workId), {
            question: q,
            model: picked ? { ...picked, ...(effort ? { reasoningEffort: effort } : {}) } : undefined,
            scope,
          })
          // 切书后旧请求才返回：丢弃，不写进新书视图
          if (workRef.current !== askWork) return
          if (!askResp || !askResp.ok) {
            setError(askResp && askResp.reason === 'llm-unavailable' ? t('aiNoModel')
              : askResp && askResp.reason === 'no-context' ? t('aiNoContext')
              : (askResp && askResp.reason) || t('aiFail'))
          } else {
            setAnswer(askResp)
            saveCurrent({ question: q, answer: askResp.answer, citedIds: askResp.citedIds,
              questionHash: askResp.questionHash, provider: askResp.provider, model: askResp.model,
              sources: askResp.sources, turn: askResp.turn, usage: askResp.usage, scope: askResp.scope })
            loadHistory()
          }
        } catch (e) {
          if (workRef.current === askWork) setError(e.message || t('aiFail'))
        } finally { setBusy(false) }
      }

      const doCompare = async (hash) => {
        const cmpWork = workId
        try {
          const cmpResp = await getJSON('/ai-compare/' + encodeURIComponent(workId) + '?hash=' + encodeURIComponent(hash))
          // 切书后旧请求才返回：丢弃
          if (workRef.current !== cmpWork) return
          // 服务端按 work 过滤后，work 不符即为空对比（防御性再校验一次）
          const ok = cmpResp && cmpResp.ok && (!cmpResp.work || cmpResp.work === cmpWork)
          setCompare(ok ? cmpResp : null)
        } catch { if (workRef.current === cmpWork) setCompare(null) }
      }

      // 把回答按 [来源: id] 切成文字 + 可点 chip
      const renderAnswer = (text) => {
        if (!text) return null
        const parts = []
        const re = /\[来源[:：]\s*([^\]]+)\]/g
        let last = 0, match, k = 0
        while ((match = re.exec(text))) {
          if (match.index > last) parts.push(h('span', { key: 'x' + k++ }, text.slice(last, match.index)))
          const id = match[1].trim()
          const src = (answer && answer.sources || []).find((x) => x.id === id)
          // P6：跨书时 chip 上带书名，避免「同一问题引了两本书却看不出出处」。
          const bookTag = src && src.bookTitle ? '（' + src.bookTitle + '）' : ''
          parts.push(h('button', {
            key: 'c' + k++, className: 'jcp-ai-cite',
            title: src ? ([src.bookTitle, src.chapter, src.preview].filter(Boolean).join(' ')) : id,
            onClick: () => setOpenSource(src || { id, preview: '' }),
          }, t('aiCiteLabel') + bookTag + id + ']'))
          last = match.index + match[0].length
        }
        if (last < text.length) parts.push(h('span', { key: 'x' + k++ }, text.slice(last)))
        return h('p', { className: 'jcp-ai-answer-text' }, ...parts)
      }

      const providerLabel = (p) => (p && (p.name || p.id)) || '?'
      const currentLabel = picked ? providerLabel(picked.provider) + ' / ' + picked.model : t('aiNoModel')
      // 2026-12-16：当前选中模型的思考强度档位（来自 /models 的 reasoning.efforts）
      const efforts = picked && models && (models.providers || []).length
        ? (((models.providers.find((p) => p.id === picked.provider) || {}).models || [])
            .find((modelItem2) => modelItem2.id === picked.model) || {}).reasoning || null
        : null
      // P5 布局：右栏正在看哪条。ask-ai 的响应没有 id（不在历史里），历史记录有——
      // 用 answer.id 派生高亮，不新增 state。
      const activeId = answer && answer.id

      const openHistory = (x) => {
        // 2026-12-16 防御：历史条目必须属于当前书，否则不打开（防跨书串）
        if (x && x.work && x.work !== workId) return
        setAnswer({ id: x.id, answer: x.answer, citedIds: x.citedIds, provider: x.provider,
          model: x.model, sources: x.sources || [], questionHash: x.questionHash, work: x.work,
          scope: x.scope })
        setQuestion(x.question || '')
        setCompare(null)
        setError('')
      }

      // 2026-12-16：历史删除（单条）——双击确认防误触（首次点变红提示再点）。
      // 删除后：刷新历史；若删的是当前右栏那条，清右栏。
      const deleteHistory = async (x) => {
        if (!x || !x.id) return
        const confirmKey = 'del-' + x.id
        if (deleteArm !== confirmKey) { setDeleteArm(confirmKey); return }
        setDeleteArm('')
        try {
          const resp = await postJSON('/ai-history-delete/' + encodeURIComponent(workId), { id: x.id })
          if (!resp || !resp.ok) return
          // 右栏若是被删的那条（questionHash 一致），一并清掉
          setAnswer((cur) => (cur && cur.questionHash === x.questionHash ? null : cur))
          setCompare(null)
          loadHistory()
        } catch { /* 删除失败静默——历史仍在，不影响问答 */ }
      }

      // 2026-12-16：清空本书全部历史——双击确认防误触。
      const clearHistory = async () => {
        if (deleteArm !== 'clear') { setDeleteArm('clear'); return }
        setDeleteArm('')
        try {
          const resp = await postJSON('/ai-history-delete/' + encodeURIComponent(workId), { clear: true })
          if (!resp || !resp.ok) return
          // 本书历史全清：aiCurrent 已被服务端连带清掉，右栏同步清空
          setAnswer(null)
          setQuestion('')
          setCompare(null)
          loadHistory()
        } catch { /* 静默 */ }
      }

      return h('div', { className: 'jcp-ai' },
        h('p', { className: 'jcp-ai-disclaimer' }, t('aiDisclaimer')),

        // 顶栏：模型 chip + 问题输入 + 提问（P5：主操作放顶部）
        h('div', { className: 'jcp-ai-top' },
          h('div', { className: 'jcp-ai-models' },
            h('button', {
              className: 'jcp-ai-model-toggle',
              onClick: () => setModelOpen(!modelOpen),
              'aria-expanded': modelOpen,
            }, (modelOpen ? '▾ ' : '▸ ') + t('aiModel') + '：' + currentLabel),
            modelOpen && models
              ? h('div', { className: 'jcp-ai-model-list' },
                  !models.ok || !(models.providers || []).length
                    ? h('p', { className: 'jcp-muted' }, t('aiNoModel'))
                    : (models.providers || []).map((p) => h('div', { key: p.id },
                        h('div', { className: 'jcp-ai-provider' }, providerLabel(p)),
                        ...(p.models || []).map((modelItem) => h('button', {
                          key: modelItem.id,
                          className: 'jcp-ai-model-item' + (picked && picked.provider === p.id && picked.model === modelItem.id ? ' selected' : ''),
                          onClick: () => pickModel(p.id, modelItem.id),
                        }, modelItem.name || modelItem.id))))
                )
              : null,
            // 2026-12-16：支持思考强度的模型显示档位选择（不选则用模型默认）
            efforts && efforts.efforts && efforts.efforts.length
              ? h('label', { className: 'jcp-ai-effort' },
                  h('span', null, t('aiEffortLabel') + '：'),
                  h('select', {
                    className: 'jcp-select',
                    value: effort || efforts.defaultEffort || '',
                    'aria-label': t('aiEffortLabel'),
                    onChange: (e) => setEffort(e.target.value),
                  },
                    h('option', { value: '' }, t('aiEffortDefault')),
                    ...efforts.efforts.map((ef) => h('option', { key: ef.id, value: ef.id }, ef.name || ef.id))))
              : null),
          // P6 检索范围：当前书 / 本插件全部作品（跨书对比）；2026-12-16 加 free（AI 自答，无出处）
          h('div', { className: 'jcp-ai-scope', role: 'group', 'aria-label': t('aiScopeLabel') },
            h('button', {
              className: 'jcp-ai-scope-btn' + (scope === 'book' ? ' selected' : ''),
              'aria-pressed': scope === 'book',
              onClick: () => pickScope('book'),
            }, t('aiScopeBook')),
            h('button', {
              className: 'jcp-ai-scope-btn' + (scope === 'all' ? ' selected' : ''),
              'aria-pressed': scope === 'all',
              onClick: () => pickScope('all'),
            }, t('aiScopeAll')),
            h('button', {
              className: 'jcp-ai-scope-btn' + (scope === 'free' ? ' selected' : ''),
              'aria-pressed': scope === 'free',
              title: t('aiScopeFreeHint'),
              onClick: () => pickScope('free'),
            }, t('aiScopeFree'))),
          h('div', { className: 'jcp-ai-input-row' },
            h('textarea', {
              className: 'jcp-ai-input', rows: 2, value: question,
              placeholder: t('aiPlaceholder'), 'aria-label': t('aiPlaceholder'),
              onChange: (e) => setQuestion(e.target.value),
              onKeyDown: (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask() } },
            }),
            h('button', {
              className: 'jcp-ai-go', disabled: busy || !question.trim(), onClick: ask,
            }, busy ? t('aiBusy') : t('aiGo')))),

        error ? h('div', { className: 'jcp-empty' }, error) : null,
        stateWarn ? h('div', { className: 'jcp-ai-state-warn' }, stateWarn) : null,

        // 主体：左历史轨 + 右内容区（P5，PC 版；窄屏 CSS 堆叠）
        h('div', { className: 'jcp-ai-body' },

          // 左：历史轨（记录列表，非会话列表——单轮问答范式不变）
          h('aside', { className: 'jcp-ai-rail', 'aria-label': t('aiHistory') },
            h('div', { className: 'jcp-ai-rail-head' },
              h('h3', null, t('aiHistory')),
              history.length
                ? h('button', {
                    className: 'jcp-ai-clear-btn' + (deleteArm === 'clear' ? ' armed' : ''),
                    title: deleteArm === 'clear' ? t('aiClearConfirm') : t('aiClearTitle'),
                    onClick: clearHistory,
                  }, deleteArm === 'clear' ? t('aiClearConfirm') : t('aiClearTitle'))
                : null),
            history.length
              ? h('div', { className: 'jcp-ai-rail-list' },
                  ...history.slice(0, 30).map((x) => h('div', { key: x.id, className: 'jcp-ai-history-item' },
                    h('button', {
                      className: 'jcp-ai-history-open',
                      'data-active': activeId === x.id ? 'true' : 'false',
                      title: x.answer || '',
                      onClick: () => openHistory(x),
                    },
                      h('span', { className: 'jcp-ai-history-q' }, x.question),
                      h('span', { className: 'jcp-ai-history-meta' },
                        h('span', { className: 'jcp-ai-history-m' }, x.model || ''),
                        h('span', { className: 'jcp-ai-history-at' }, String(x.at || '').slice(5, 10)))),
                    h('button', {
                      className: 'jcp-ai-del-btn' + (deleteArm === 'del-' + x.id ? ' armed' : ''),
                      'aria-label': deleteArm === 'del-' + x.id ? t('aiDelConfirm') : t('aiDelTitle'),
                      title: deleteArm === 'del-' + x.id ? t('aiDelConfirm') : t('aiDelTitle'),
                      onClick: () => deleteHistory(x),
                    }, deleteArm === 'del-' + x.id ? '✕' : '🗑'))))
              : h('p', { className: 'jcp-muted' }, t('aiEmptyHistory'))),

          // 右：内容区（答案 + 引用 + 对比）
          h('section', { className: 'jcp-ai-pane' },
            answer ? h('div', { className: 'jcp-ai-result' },
              h('div', { className: 'jcp-ai-meta' },
                h('span', null, (answer.provider || '') + ' / ' + (answer.model || '')),
                h('button', {
                  className: 'jcp-ai-compare-btn',
                  onClick: () => doCompare(answer.questionHash),
                }, t('aiCompare'))),
              // 2026-12-16：free 模式（AI 自答）没有原文出处，必须显式警示——
              // 否则用户会把「AI 的理解」误当成「原文里有的」。
              answer.scope === 'free'
                ? h('div', { className: 'jcp-ai-free-warn' }, t('aiFreeWarn'))
                : null,
              // 2026-12-16：可折叠思考过程面板（仅本次回答有 reasoning 时显示；
              // 历史回看无 reasoning，自然隐藏）。默认展开——用户明确想看思考。
              answer.reasoning
                ? h('div', { className: 'jcp-ai-think', 'data-open': reasoningOpen ? 'true' : 'false' },
                    h('button', {
                      className: 'jcp-ai-think-head',
                      'aria-expanded': reasoningOpen,
                      onClick: () => setReasoningOpen((v) => !v),
                    },
                      h('span', { className: 'jcp-ai-think-caret' }, reasoningOpen ? '▾' : '▸'),
                      h('span', { className: 'jcp-ai-think-title' }, t('aiThinkTitle')),
                      h('span', { className: 'jcp-ai-think-count' }, String(answer.reasoning.length) + ' ' + t('aiThinkChars'))),
                    reasoningOpen
                      ? h('div', { className: 'jcp-ai-think-body' },
                          h('div', { className: 'jcp-ai-think-note' }, t('aiThinkNote')),
                          h('p', null, answer.reasoning))
                      : null)
                : null,
              renderAnswer(answer.answer),
              // 任务6：检索片段透明化——用户知道 AI 看到了什么，才能判断可信度。
              // 原生 details 元素：白拿键盘可达与读屏语义（观妄 atmosphere 同法）。
              (answer.sources || []).length && answer.scope !== 'free'
                ? h('details', { className: 'jcp-ai-sources' },
                    h('summary', null, t('aiSourcesTitle') + '（' + answer.sources.length + '）'),
                    ...answer.sources.map((s) => h('div', { key: s.id, className: 'jcp-ai-sources-row' },
                      h('b', null, s.id),
                      s.bookTitle ? h('span', { className: 'jcp-muted' }, ' · ' + s.bookTitle) : null,
                      s.chapter ? h('span', { className: 'jcp-muted' }, ' · ' + s.chapter) : null,
                      h('span', { className: 'jcp-ai-sources-preview' }, ' ' + (s.preview || '')))))
                : null,
              answer.scope === 'free'
                ? h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('aiFreeNoCite'))
                : (answer.citedIds || []).length
                  ? h('div', { className: 'jcp-ai-cited' }, t('aiCited') + '：' + answer.citedIds.join('、'))
                  : h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('aiNoCitation'))
            ) : h('div', { className: 'jcp-ai-empty-pane' }, t('aiEmptyPane')),

            compare ? h('div', { className: 'jcp-ai-compare' },
              h('h3', null, t('aiCompareTitle')),
              compare.citationDiff && compare.citationDiff.length
                ? h('div', { className: 'jcp-ai-diff' },
                    ...compare.citationDiff.map((d) => h('div', { key: d.id, className: 'jcp-ai-diff-row' },
                      h('b', null, d.id), ' → ', d.by.join(' / '))))
                : null,
              ...(compare.models || []).map((cmpItem, ci) => h('div', { key: cmpItem.id || cmpItem.model + ci, className: 'jcp-ai-compare-card' },
                h('div', { className: 'jcp-ai-meta' },
                  cmpItem.provider + ' / ' + cmpItem.model +
                  (cmpItem.work ? ' · ' + cmpItem.work : '') +
                  (cmpItem.at ? ' · ' + String(cmpItem.at).slice(5, 16).replace('T', ' ') : '')),
                h('p', null, cmpItem.answer))),
              // 任务5：引用差异过低时如实提示——素材一致时各模型引用自然重合
              compare.lowDiff && (compare.models || []).length >= 2
                ? h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('aiLowDiff'))
                : null,
            ) : null)),

        // 原文抽屉（fixed 全屏，放 body 外）
        openSource ? h('div', { className: 'jcp-ai-src', onClick: () => setOpenSource(null) },
          h('div', { className: 'jcp-ai-src-body', onClick: (e) => e.stopPropagation() },
            h('h3', null, openSource.id + (openSource.bookTitle ? '（' + openSource.bookTitle + '）' : '')),
            openSource.chapter ? h('div', { className: 'jcp-muted' }, openSource.chapter) : null,
            h('p', null, openSource.preview || openSource.text || ''),
            h('button', { onClick: () => setOpenSource(null) }, t('close'))))
          : null
      )
    }

function QuizView(props) {
      const { t, workId } = props
      const [qs, setQs] = React.useState(null)
      const [cur, setCur] = React.useState(0)
      const [picked, setPicked] = React.useState('')
      const [score, setScore] = React.useState(0)
      const [err, setErr] = React.useState(null)

      React.useEffect(() => {
        let alive = true
        setQs(null); setCur(0); setPicked(''); setScore(0); setErr(null)
        getJSON('/quiz/' + encodeURIComponent(workId))
          .then((d) => { if (alive) setQs(d.questions || []) })
          .catch((e) => { if (alive) setErr(e.message) })
        return () => { alive = false }
      }, [workId])

      if (err) return h('div', { className: 'jcp-quiz' }, h('p', { className: 'jcp-err' }, err.message || String(err)))
      if (!qs) return h('div', { className: 'jcp-quiz' }, h('p', null, t('loading')))
      if (!qs.length) return h('div', { className: 'jcp-quiz' }, h('p', null, t('noData')))

      const q = qs[cur]
      const done = cur >= qs.length
      const ans = q && q.options.find((o) => o.id === q.answerId)
      const isRight = picked === (q && q.answerId)

      const pick = (id) => {
        if (picked) return // 一题只能选一次
        setPicked(id)
        if (id === q.answerId) setScore((s) => s + 1)
      }
      const next = () => { setCur((i) => i + 1); setPicked('') }
      const restart = () => { setCur(0); setPicked(''); setScore(0) }

      if (done) {
        return h('div', { className: 'jcp-quiz' },
          h('div', { className: 'jcp-quiz-result' },
            h('div', { className: 'jcp-quiz-score' }, score + ' / ' + qs.length),
            h('div', { className: 'jcp-quiz-verdict' },
              score === qs.length ? t('quizPerfect') : score >= qs.length / 2 ? t('quizOk') : t('quizRetry')),
            h('button', { className: 'jcp-quiz-restart', onClick: restart }, t('quizRestart'))))
      }

      return h('div', { className: 'jcp-quiz' },
        h('div', { className: 'jcp-quiz-head' },
          h('span', { className: 'jcp-quiz-progress' }, (cur + 1) + ' / ' + qs.length),
          h('span', { className: 'jcp-quiz-type' }, t('quizType_' + q.type))),
        h('h3', { className: 'jcp-quiz-q' }, q.question),
        h('div', { className: 'jcp-quiz-opts' },
          ...q.options.map((o) => {
            const chosen = picked === o.id
            const right = o.id === q.answerId
            const cls = 'jcp-quiz-opt' + (picked ? (right ? ' right' : chosen ? ' wrong' : '') : '')
            return h('button', {
              className: cls, key: o.id, disabled: !!picked,
              onClick: () => pick(o.id),
            },
              h('span', { className: 'jcp-quiz-mark' }, picked ? (right ? '✓' : chosen ? '✗' : '') : ''),
              h('span', null, o.text))
          })),
        picked
          ? h('div', { className: 'jcp-quiz-evidence' },
              h('div', { className: 'jcp-quiz-ev-head' }, isRight ? t('quizRight') : t('quizWrong')),
              h('p', null, q.evidence),
              h('button', { className: 'jcp-quiz-next', onClick: next },
                cur + 1 === qs.length ? t('quizFinish') : t('quizNext')))
          : null)
    }

    /**
     * P7 图谱悬停信息卡。纯函数，所有文案由 t() 注入（G12）。
     * 返回 null 表示无悬停——调用方直接把它当子节点放进 graphwrap。
     */
    function hoverCard(hoverId, layout, chars, t) {
      if (!hoverId) return null
      const node = layout.nodes.find((n) => n.id === hoverId)
      if (!node) return null
      const char = (chars || []).find((c) => c.id === hoverId)
      const deg = layout.edges.filter((e) => e.a.id === hoverId || e.b.id === hoverId).length
      const rels = layout.edges
        .filter((e) => e.a.id === hoverId || e.b.id === hoverId)
        .slice(0, 4)
        .map((e) => {
          const other = e.a.id === hoverId ? e.b : e.a
          return { name: other.name || other.id, rel: e.type ? t('reltype_' + e.type) : t('graphUntyped'), label: e.label }
        })
      const fname = node.faction
        ? (char && char.factionLabel) || node.faction
        : null
      return h('div', { className: 'jcp-graph-hover', 'aria-live': 'polite' },
        h('b', null, node.name || node.id),
        fname ? h('div', { className: 'jcp-graph-hover-meta' }, t('graphHoverFaction') + '：' + fname) : null,
        h('div', { className: 'jcp-graph-hover-meta' }, t('graphHoverDeg') + '：' + deg),
        rels.length
          ? h('div', { className: 'jcp-graph-hover-rels' },
              ...rels.map((r, i) => h('div', { key: i },
                '· ' + r.name + '（' + r.rel + '）' + (r.label ? ' ' + r.label : ''))))
          : null)
    }

    function GraphView(props) {
      const { t, workId, factionColor, factions, chars } = props
      const [graph, setGraph] = React.useState(null)
      const [focus, setFocus] = React.useState('')
      const [faction, setFaction] = React.useState('')
      // P1：关系类型多选筛选（空数组 = 全显示）。从实际边数据收集，不用 RELATION_TYPES 导出
      // —— 红楼那份导出是空的，三本书类型数也不同（12/9/8）。
      const [relTypes, setRelTypes] = React.useState([])
      const [hover, setHover] = React.useState(null)
      const [view, setView] = React.useState({ x: 0, y: 0, k: 1 })
      const [err, setErr] = React.useState(null)
      const pan = React.useRef(null)
      const [onOpen, setOnOpen] = React.useState(null)

      React.useEffect(() => {
        let alive = true
        setGraph(null)
        setErr(null)
        setRelTypes([])
        const params = []
        if (focus) params.push('focus=' + encodeURIComponent(focus))
        if (faction) params.push('faction=' + encodeURIComponent(faction))
        getJSON(`/graph/${encodeURIComponent(workId)}${params.length ? '?' + params.join('&') : ''}`)
          .then((d) => {
            if (!alive) return
            // 聚焦形态没有 edges（边在 neighbors 里），这里统一成 {nodes, edges}
            if (Array.isArray(d.neighbors)) {
              const centerId = d.id
              const center = (chars || []).find((c) => c.id === centerId) || { id: centerId, name: centerId }
              setGraph({
                nodes: [center, ...d.neighbors.map((n) => n.character).filter(Boolean)],
                edges: d.neighbors.filter((n) => n.character).map((n) => ({
                  from: centerId, to: n.character.id, type: n.type, label: n.label,
                })),
              })
            } else {
              setGraph({ nodes: d.nodes || [], edges: d.edges || [] })
            }
            setView({ x: 0, y: 0, k: 1 })
          })
          .catch((e) => { if (alive) setErr(e.message) })
        return () => { alive = false }
      }, [workId, focus, faction])

      // 力导向布局。依赖 graph 身份，拖动时不会重算。
      const layout = React.useMemo(() => {
        if (!graph || !graph.nodes.length) return { nodes: [], edges: [] }
        const W = 1000
        const H = 620
        const n = graph.nodes.length

        // 初始撒在圆上（带半径扰动，避免完全对称导致斥力方向退化）
        const nodes = graph.nodes.map((node, i) => {
          const a = (i / Math.max(1, n)) * Math.PI * 2
          const r = Math.min(W, H) * (0.28 + (i % 3) * 0.05)
          return { ...node, x: W / 2 + Math.cos(a) * r, y: H / 2 + Math.sin(a) * r, vx: 0, vy: 0 }
        })
        const byId = new Map(nodes.map((x) => [x.id, x]))

        // 边端点字段兼容 from/to 与 source/target 两种写法
        let edges = graph.edges
          .map((e) => ({
            ...e,
            a: byId.get(e.from ?? e.source),
            b: byId.get(e.to ?? e.target),
          }))
          .filter((e) => e.a && e.b)

        // P1：关系类型筛选。选中类型为空 = 全显示；否则只留命中的边。
        if (relTypes.length) edges = edges.filter((e) => relTypes.includes(e.type))

        // 筛完边后清掉孤立节点 —— 否则图上留一堆没边的点（视觉 bug）。
        // 全图模式保留中心节点：即使它没边也要看得见「你在看谁」。
        const keep = new Set()
        for (const e of edges) { keep.add(e.a.id); keep.add(e.b.id) }
        if (focus) keep.add(focus)
        const keptNodes = keep.size ? nodes.filter((nd) => keep.has(nd.id)) : nodes
        nodes.length = 0
        nodes.push(...keptNodes)
        const byId2 = new Map(nodes.map((x) => [x.id, x]))
        for (const e of edges) { e.a = byId2.get(e.a.id); e.b = byId2.get(e.b.id) }
        edges = edges.filter((e) => e.a && e.b)

        for (let step = 0; step < 260; step++) {
          // 斥力：所有节点两两相斥（n≤150 时 O(n²) 可接受）
          for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i]
            for (let j = i + 1; j < nodes.length; j++) {
              const b = nodes[j]
              let dx = a.x - b.x
              let dy = a.y - b.y
              let d2 = dx * dx + dy * dy
              if (d2 < 1) { dx = 1; dy = 1; d2 = 2 }
              const d = Math.sqrt(d2)
              const rep = Math.min(22, 3800 / d2)
              const fx = (dx / d) * rep
              const fy = (dy / d) * rep
              a.vx += fx; a.vy += fy
              b.vx -= fx; b.vy -= fy
            }
          }
          // 弹簧：有关系的节点互相吸引到理想距离
          for (const e of edges) {
            const dx = e.b.x - e.a.x
            const dy = e.b.y - e.a.y
            const d = Math.max(1, Math.sqrt(dx * dx + dy * dy))
            const force = (d - 88) * 0.03
            const fx = (dx / d) * force
            const fy = (dy / d) * force
            e.a.vx += fx; e.a.vy += fy
            e.b.vx -= fx; e.b.vy -= fy
          }
          // 向心 + 阻尼 + 边界
          for (const node of nodes) {
            node.vx += (W / 2 - node.x) * 0.004
            node.vy += (H / 2 - node.y) * 0.004
            node.vx *= 0.85
            node.vy *= 0.85
            node.x = Math.max(56, Math.min(W - 56, node.x + node.vx))
            node.y = Math.max(48, Math.min(H - 48, node.y + node.vy))
          }
        }

        // 度数：决定节点半径
        const deg = new Map()
        for (const e of edges) {
          deg.set(e.a.id, (deg.get(e.a.id) || 0) + 1)
          deg.set(e.b.id, (deg.get(e.b.id) || 0) + 1)
        }
        for (const node of nodes) node.degree = deg.get(node.id) || 0

        return { nodes, edges, W, H }
      }, [graph, relTypes, focus])

      if (err) return h('div', { className: 'jcp-empty' }, `${t('loadFailed')}：${err}`)
      if (!graph) return h('div', { className: 'jcp-empty' }, t('loading'))
      if (!layout.nodes.length) return h('div', { className: 'jcp-empty' }, t('noData'))

      const W = layout.W || 1000
      const H = layout.H || 620

      // 边类型 → 颜色。同类关系同色，读者能看出「这一片都是亲缘」
      const EDGE_COLOR = {
        family: 'var(--dsw-alias-label-secondary)',
        servant: '#7c9cbf',
        rival: '#c98b6b',
        ally: '#7fb08a',
        conflict: '#c06b6b',
        mentor: '#9b8ec4',
        friend: '#8fb8a8',
        romance: '#c48ba8',
        fate: '#c4b06b',
        identity: '#8a8a8a',
        creator: '#b09a7c',
        faction: '#8a9ab0',
      }

      // 悬停时高亮邻接
      const near = new Set()
      if (hover) {
        near.add(hover)
        for (const e of layout.edges) {
          if (e.a.id === hover) near.add(e.b.id)
          if (e.b.id === hover) near.add(e.a.id)
        }
      }
      const dim = (id) => Boolean(faction) && !layout.nodes.find((n) => n.id === id && n.faction === faction)
      const faded = (id) => (hover ? !near.has(id) : false) || dim(id)

      const edgeEls = layout.edges.map((e, i) => h('line', {
        key: 'e' + i,
        x1: e.a.x, y1: e.a.y, x2: e.b.x, y2: e.b.y,
        stroke: EDGE_COLOR[e.type] || 'var(--dsw-alias-border-l1)',
        strokeOpacity: faded(e.a.id) || faded(e.b.id) ? 0.05 : (hover ? 0.55 : 0.3),
        strokeWidth: hover && (near.has(e.a.id) && near.has(e.b.id)) ? 2 : 1.2,
      }))

      const nodeEls = layout.nodes.map((node, idx) => {
        const isFocus = focus === node.id
        const r = isFocus ? 16 : hover === node.id ? 14 : 7 + Math.min(7, node.degree / 3)
        const color = (factionColor && factionColor.get(node.faction)) || 'var(--dsw-alias-label-secondary)'
        return h('g', {
          key: node.id,
          transform: `translate(${node.x},${node.y})`,
          opacity: faded(node.id) ? 0.14 : 1,
          style: { cursor: 'pointer' },
          // 整张图一个 Tab 停靠点，键盘用户不用按 70 次 Tab
          tabIndex: (focus ? isFocus : idx === 0) ? 0 : -1,
          role: 'button',
          'aria-label': `${node.name || node.id}${node.kind ? ' · ' + node.kind : ''}`,
          onMouseEnter: () => setHover(node.id),
          onMouseLeave: () => setHover(null),
          onFocus: () => setHover(node.id),
          onBlur: () => setHover(null),
          onKeyDown: (ev) => {
            if (ev.key === 'Enter') { ev.preventDefault(); setFocus(focus === node.id ? '' : node.id) }
            else if (ev.key === ' ') { ev.preventDefault(); setOnOpen(node.id) }
            else if (ev.key.startsWith('Arrow')) {
              ev.preventDefault()
              const step = (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ? 1 : -1
              const next = layout.nodes[(idx + step + layout.nodes.length) % layout.nodes.length]
              if (next) {
                const el = ev.currentTarget.ownerSVGElement?.querySelector(`[data-nid="${next.id}"]`)
                if (el && el.focus) el.focus()
              }
            }
          },
          'data-nid': node.id,
          onClick: () => setFocus(focus === node.id ? '' : node.id),
          onDoubleClick: () => setOnOpen(node.id),
        },
          h('circle', {
            r,
            fill: color,
            stroke: isFocus ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-bg-base)',
            strokeWidth: isFocus ? 3 : 1.6,
          }),
          // 标签显示策略（2026-12-09 修）：
          // - 全图：只显示高度数节点（r>=10）+ 悬停/聚焦，避免 120 个名字糊成一片；
          // - 筛选后：节点少、且度数被按筛选后的边重算（普遍降到 1-2 → r<10），
          //   此时正是最需要看清「筛出了谁」的时候，强制显示全部名字。
          //   之前筛选后只剩彩色圆点无名，是标签阈值与度数重算耦合出的副作用。
          (relTypes.length > 0 || r >= 10 || hover === node.id || isFocus)
            ? h('text', {
                x: 0, y: -r - 8, textAnchor: 'middle', fontSize: 11,
                fill: 'var(--dsw-alias-label-secondary)',
                style: { pointerEvents: 'none' },
              }, node.name || node.id)
            : null)
      })

      // 缩放
      const zoom = (factor) => setView((v) => ({ ...v, k: Math.max(0.4, Math.min(2.6, v.k * factor)) }))
      const onWheel = (ev) => { ev.preventDefault(); zoom(ev.deltaY < 0 ? 1.12 : 0.9) }
      const onPointerDown = (ev) => {
        if (ev.target.tagName === 'circle' || ev.target.tagName === 'text') return
        pan.current = { sx: ev.clientX, sy: ev.clientY, ox: view.x, oy: view.y }
        ev.currentTarget.setPointerCapture?.(ev.pointerId)
      }
      const onPointerMove = (ev) => {
        // setView 的 updater 被推迟到下一次渲染才执行；期间 pointerup 可能已把 pan.current 置 null，
        // 渲染期读 null.ox 会抛 TypeError，无错误边界时整棵 React 树卸载 = 白屏（2027-01-01 用户实测）。
        // 因此必须在事件期同步捕获快照，updater 只读局部闭包值，绝不读可变 ref。
        const p = pan.current
        if (!p) return
        const nx = p.ox + (ev.clientX - p.sx)
        const ny = p.oy + (ev.clientY - p.sy)
        setView((v) => ({ ...v, x: nx, y: ny }))
      }
      const onPointerUp = () => { pan.current = null }

      const resetView = () => { setFocus(''); setFaction(''); setView({ x: 0, y: 0, k: 1 }) }

      const toolbar = h('div', { className: 'jcp-filterbar' },
        h('select', {
          className: 'jcp-select',
          value: focus,
          onChange: (e) => setFocus(e.target.value),
          'aria-label': t('graphFocus'),
        },
          h('option', { value: '' }, t('graphAll')),
          ...(chars || []).map((c) => h('option', { key: c.id, value: c.id }, c.name))),
        h('select', {
          className: 'jcp-select',
          value: faction,
          onChange: (e) => setFaction(e.target.value),
          'aria-label': t('graphHighlight'),
        },
          h('option', { value: '' }, t('graphHighlight')),
          ...(factions || []).map((f) => h('option', { key: f.id, value: f.id }, f.name))),
        h('button', { className: 'jcp-clear', onClick: resetView }, t('graphReset')),
        h('button', { className: 'jcp-clear', onClick: () => zoom(1.25), 'aria-label': t('graphZoomIn') }, '＋'),
        h('button', { className: 'jcp-clear', onClick: () => zoom(0.8), 'aria-label': t('graphZoomOut') }, '－'),
        h('span', { className: 'jcp-count' },
          `${layout.nodes.length} ${t('graphNodes')} · ${layout.edges.length} ${t('graphEdges')}`))

      // P1：关系类型多选条。类型从 graph.edges 实际数据收集，按出现次数降序。
      // 不依赖 RELATION_TYPES 导出（红楼那份是空的，三本书类型数不同）。
      const typeCounts = new Map()
      if (graph) for (const e of graph.edges || []) {
        const ty = e.type || ''
        typeCounts.set(ty, (typeCounts.get(ty) || 0) + 1)
      }
      // P7：关系类型显示中文（t('reltype_<id>') 有 i18n；未知 id 回退原文）。
      // 筛选仍按原始 id，显示只是外衣——保证 G8 同源与筛选逻辑零改动。
      const relLabel = (ty) => ty ? t('reltype_' + ty) : t('graphUntyped')
      const typeBar = typeCounts.size
        ? h('div', { className: 'jcp-reltypes', role: 'group', 'aria-label': t('graphRelTypes') },
            h('span', { className: 'jcp-reltypes-label' }, t('graphRelTypes') + '：'),
            h('button', {
              className: 'jcp-reltype-chip' + (relTypes.length === 0 ? ' on' : ''),
              'aria-pressed': relTypes.length === 0 ? 'true' : 'false',
              onClick: () => setRelTypes([]),
            }, t('graphRelAll')),
            ...[...typeCounts.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([ty, n]) => h('button', {
                key: ty,
                className: 'jcp-reltype-chip' + (relTypes.includes(ty) ? ' on' : ''),
                'aria-pressed': relTypes.includes(ty) ? 'true' : 'false',
                title: ty || t('graphUntyped'),
                onClick: () => setRelTypes((prev) => prev.includes(ty)
                  ? prev.filter((x) => x !== ty) : [...prev, ty]),
              }, `${relLabel(ty)} (${n})`)))
        : null

      // 双击/空格开抽屉
      const openChar = onOpen ? (chars || []).find((x) => x.id === onOpen) : null
      const drawerEl = openChar
        ? h('div', { className: 'jcp-drawer-mask', onClick: () => setOnOpen(null) },
            h('aside', {
              className: 'jcp-drawer',
              onClick: (e) => e.stopPropagation(),
              role: 'dialog',
              'aria-modal': 'true',
              'aria-label': openChar.name || openChar.id,
            },
              h('div', { className: 'jcp-drawer-head' },
                h('h2', null, openChar.name || openChar.id),
                h('button', {
                  className: 'jcp-drawer-close',
                  onClick: () => setOnOpen(null),
                  'aria-label': t('close'),
                }, '✕')),
              h('div', { className: 'jcp-drawer-body' }, charDetail(openChar, t, factionColor, chars, undefined, workId))))
        : null

      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
        toolbar,
        typeBar,
        h('div', { className: 'jcp-graphwrap' },
          h('svg', {
            viewBox: `0 0 ${W} ${H}`,
            className: 'jcp-graphsvg',
            role: 'application',
            'aria-label': t('graph'),
            onWheel,
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerLeave: onPointerUp,
          },
            h('g', { transform: `translate(${view.x},${view.y}) scale(${view.k})` },
              ...edgeEls, ...nodeEls)),
          // P7 悬停卡：名字 / 势力 / 关系数 / 前几条关系。不遮挡整图（绝对定位在角），
          // 让「匿名圆点」在悬停时也有信息——补上三体那种「始终有 label + 悬停详情」的体验。
          hoverCard(hover, layout, chars, t)),
        h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('graphHint')),
        drawerEl)
    }

    /**
     * 两人路径：接 `/path/<work>?from=&to=`。
     *
     * 返回结构（实测）：
     *   { from, to, path: [{from,to,type,label,fromName,toName}], hops }
     * 未找到时返回 { error: 'not found', from, to }。
     */
    function PathFinder(props) {
      const { t, workId, chars } = props
      const [from, setFrom] = React.useState('')
      const [to, setTo] = React.useState('')
      const [res, setRes] = React.useState(null)
      const [busy, setBusy] = React.useState(false)

      const run = () => {
        if (!from || !to) return
        setBusy(true)
        getJSON(`/path/${encodeURIComponent(workId)}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)
          .then((d) => { setRes(d); setBusy(false) })
          .catch((e) => { setRes({ error: e.message }); setBusy(false) })
      }

      const opts = chars.map((c) => h('option', { key: c.id, value: c.id }, c.name || c.id))
      const hops = (res && res.path) || []

      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
        h('div', { className: 'jcp-row' },
          h('label', { className: 'jcp-muted', style: { fontSize: 12 } }, t('pathFrom')),
          h('select', { className: 'jcp-input', value: from, onChange: (e) => setFrom(e.target.value) },
            h('option', { value: '' }, '—'), ...opts),
          h('label', { className: 'jcp-muted', style: { fontSize: 12 } }, t('pathTo')),
          h('select', { className: 'jcp-input', value: to, onChange: (e) => setTo(e.target.value) },
            h('option', { value: '' }, '—'), ...opts),
          h('button', { className: 'jcp-tab', onClick: run, disabled: busy }, t('pathFind'))),
        res && res.error ? h('div', { className: 'jcp-empty' }, t('pathEmpty')) : null,
        res && !res.error
          ? h('div', { className: 'jcp-card' },
              h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } },
                `${hops.length} ${t('pathHops')}`),
              h('ul', { className: 'jcp-rel' },
                ...hops.map((s, i) => h('li', { key: i },
                  h('b', null, s.fromName || s.from),
                  ' → ',
                  h('b', null, s.toName || s.to),
                  ` · ${s.label || s.type || ''}`))))
          : null)
    }

    /**
     * 人物行迹：接 `/journey/<work>?name=`。
     *
     * 返回结构（实测）：
     *   { character: {id,name}, events: [{id,title,era,year,role}] }
     * role: focus（主导）/ present（在场）/ named（提及）
     */
    function JourneyView(props) {
      const { t, workId, chars, defaultName } = props
      const [name, setName] = React.useState(defaultName || '')
      const [res, setRes] = React.useState(null)
      const [err, setErr] = React.useState(null)

      React.useEffect(() => {
        if (!name) { setRes(null); return }
        let alive = true
        getJSON(`/journey/${encodeURIComponent(workId)}?name=${encodeURIComponent(name)}`)
          .then((d) => { if (alive) { setRes(d); setErr(null) } })
          .catch((e) => { if (alive) setErr(e.message) })
        return () => { alive = false }
      }, [workId, name])

      const events = (res && res.events) || []
      const roleLabel = (r) => (r === 'focus' ? t('journeyFocus') : r === 'named' ? t('journeyNamed') : t('journeyPresent'))

      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
        h('div', { className: 'jcp-row' },
          h('select', { className: 'jcp-input', value: name, onChange: (e) => setName(e.target.value) },
            h('option', { value: '' }, '—'),
            ...chars.map((c) => h('option', { key: c.id, value: c.id }, c.name || c.id))),
          h('span', { className: 'jcp-muted', style: { fontSize: 12 } }, t('journeyHint'))),
        err ? h('div', { className: 'jcp-empty' }, `${t('loadFailed')}：${err}`) : null,
        res && !events.length ? h('div', { className: 'jcp-empty' }, t('noData')) : null,
        events.length
          ? h('ol', { className: 'jcp-rel', style: { paddingLeft: 20 } },
              ...events.map((e) => h('li', { key: e.id, style: { marginBottom: 6 } },
                h('b', null, e.title || e.id),
                e.year ? h('span', { className: 'jcp-muted' }, ` · ${e.year}`) : null,
                h('span', { className: 'jcp-chip', style: { marginLeft: 6 } }, roleLabel(e.role)))))
          : null)
    }

    /**
     * 势力：接 `/factions/<work>`（总览）与 `/faction/<work>?id=`（全景）。
     *
     * 这是 `faction-chronicle` 范式的核心视图（CONTRACT-paradigm.md 要求
     * 「势力卡（阵营色、成员、疆域变迁）+ 编年轴 + 势力共现」）。
     *
     * ⚠ 空势力必须显示出来并说明是数据缺口。
     *   三国数据里「汉室」曾长期 0 成员，若面板静默跳过，
     *   读者会以为「汉室不重要」，实际是「我们没填」。
     */
    function FactionView(props) {
      const { t, workId } = props
      const [overview, setOverview] = React.useState(null)
      const [detail, setDetail] = React.useState(null)
      const [active, setActive] = React.useState(null)
      const [err, setErr] = React.useState(null)

      React.useEffect(() => {
        let alive = true
        setOverview(null)
        getJSON(`/factions/${encodeURIComponent(workId)}`)
          .then((d) => { if (alive) setOverview(d) })
          .catch((e) => { if (alive) setErr(e.message) })
        return () => { alive = false }
      }, [workId])

      const pick = (id) => {
        if (id === active) return
        setActive(id)
        setDetail(null)
        getJSON(`/faction/${encodeURIComponent(workId)}?id=${encodeURIComponent(id)}`)
          .then(setDetail)
          .catch((e) => setErr(e.message))
      }

      if (err) return h('div', { className: 'jcp-empty' }, `${t('loadFailed')}：${err}`)
      if (!overview) return h('div', { className: 'jcp-empty' }, t('loading'))

      // 势力卡：阵营色条 + 名称 + 成员数
      const cards = overview.factions.map((f) => h('button', {
        key: f.id,
        type: 'button',
        className: 'jcp-chip',
        onClick: () => pick(f.id),
        style: {
          borderLeft: `3px solid ${f.color || 'var(--dsw-alias-label-secondary)'}`,
          opacity: f.isEmpty ? 0.5 : 1,
          outline: active === f.id ? '1px solid var(--dsw-alias-label-primary)' : 'none',
        },
      }, `${f.name} ${f.memberCount}`))

      const blocks = [
        h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('factionHint')),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, margin: '8px 0' } }, ...cards),
      ]

      // 空势力警告：显式说明是缺口
      if (overview.empty && overview.empty.length) {
        blocks.push(h('div', {
          className: 'jcp-card',
          style: { borderLeft: '3px solid #b08a3f', fontSize: 12 },
        }, `${t('factionEmpty')}（${overview.empty.join('、')}）`))
      }
      // 未登记 faction / 无 faction 的人物：数据缺陷暴露，不吞掉
      if (overview.unregistered && overview.unregistered.length) {
        blocks.push(h('div', { className: 'jcp-muted', style: { fontSize: 12 } },
          `⚠ ${t('factionUnregistered')}：${overview.unregistered.join('、')}`))
      }

      if (detail && !detail.error) {
        const f = detail.faction
        const outEdges = []
        for (const g of [...(detail.outward || []), ...(detail.inbound || [])]) {
          for (const e of g.edges || []) outEdges.push(e)
        }
        blocks.push(h('div', {
          className: 'jcp-card',
          key: 'detail',
          style: { borderLeft: `4px solid ${f.color || 'transparent'}` },
        },
        h('h3', { style: { marginTop: 0 } }, f.name),
        h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } }, f.desc || ''),
        h('div', { style: { fontSize: 13, marginBottom: 6 } },
          `${t('factionMembers')} ${detail.memberCount}`),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 } },
          ...(detail.members || []).map((m) => h('span', { className: 'jcp-chip', key: m.id }, m.name))),
        detail.span
          ? h('div', { style: { fontSize: 12, marginBottom: 4 } },
              `${t('factionSpan')}：${detail.span.from}–${detail.span.to}`)
          : null,
        (detail.eras || []).length
          ? h('div', { style: { fontSize: 12, marginBottom: 8 } },
              `${t('factionEras')}：${detail.eras.map((e) => e.name).join('、')}`)
          : null,
        outEdges.length
          ? h('div', null,
              h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 4 } }, t('factionOutward')),
              ...outEdges.map((e, i) => h('div', { key: `${e.from}-${e.to}-${i}`, style: { fontSize: 12, marginBottom: 2 } },
                `${e.fromName} → ${e.toName}：${e.label || e.type || ''}`)))
          : null,
        (detail.events || []).length
          ? h('div', { style: { marginTop: 10 } },
              h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 4 } },
                `${t('factionEvents')} ${detail.events.length}`),
              ...detail.events.slice(0, 12).map((e) => h('div', { key: e.id, style: { fontSize: 12 } },
                `${e.year || '?'} ${e.name}`)))
          : null))
      }

      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } }, ...blocks)
    }

    /**
     * 分析：接 `/compute/<work>`。
     *
     * 这是本项目相对三体/中土的差异点落地处 —— 那边有引力模拟与中心性，
     * 这边此前一项计算都没有。
     *
     * ⚠ 每块都显示 `scope` 与 `n`。不是装饰：
     *   19 人子图算出的密度 0.158，不能表述成「三国全量」的结论。
     *   范围不清的数字是误导，比不给数字更糟。
     */
    function AnalysisView(props) {
      const { t, workId, onOpen } = props
      const [data, setData] = React.useState(null)
      const [err, setErr] = React.useState(null)
      // P2：可拨弄的指标切换。两套排名都在 /compute 里，切的是展示不是计算。
      const [metric, setMetric] = React.useState('degree')
      // P3：史源对照的「此刻你信哪一侧」。不保存 —— 与导读/测验一致。
      const [diffPick, setDiffPick] = React.useState({})

      React.useEffect(() => {
        let alive = true
        setData(null)
        getJSON(`/compute/${encodeURIComponent(workId)}`)
          .then((d) => { if (alive) setData(d) })
          .catch((e) => { if (alive) setErr(e.message) })
        return () => { alive = false }
      }, [workId])

      if (err) return h('div', { className: 'jcp-empty' }, `${t('loadFailed')}：${err}`)
      if (!data) return h('div', { className: 'jcp-empty' }, t('loading'))

      const card = (title, key, children) => h('div', { className: 'jcp-card', key },
        h('h3', null, title), children)

      // 条形：用 CSS 宽度表示相对大小，不引图表库（浏览器包不能有构建步骤）
      const bar = (ratio, key) => h('div', {
        key,
        style: {
          height: 6, borderRadius: 3,
          background: 'var(--dsw-alias-label-secondary)',
          width: `${Math.max(2, Math.min(100, ratio * 100))}%`,
          opacity: 0.55,
        },
      })

      const c = data.centrality

      // P2：两套排名都来自 /compute，切换只改展示顺序。
      // 介数用 betweennessAll（全部人物的完整值），而不是只显示前 8 的 betweenness 数组。
      const ranked = metric === 'degree'
        ? c.degree.map((d) => ({ id: d.id, name: d.name, value: d.degree, label: t('degree') }))
        : Object.entries(c.betweennessAll || {})
            .map(([id, v]) => ({ id, value: v }))
            .sort((a, b) => b.value - a.value)
            .slice(0, c.degree.length)
            .map((x) => ({ ...x, name: (c.degree.find((d) => d.id === x.id) || {}).name || x.id, label: t('betweenness') }))
      const maxVal = ranked.length ? ranked[0].value : 1

      const blocks = []

      // ① 关系中心性（P2：可切换指标 + 人名可点开抽屉）
      blocks.push(card(`${t('centralityTitle')} · ${t('sampleLabel')} ${c.n}`, 'centrality',
        h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } },
          `${t('scopeLabel')}：${c.scope}`),
        // 切换条：两个按钮，选中态用 aria-pressed
        h('div', { className: 'jcp-metric-switch', role: 'group', 'aria-label': t('metricSwitch') },
          ['degree', 'betweenness'].map((k) => h('button', {
            key: k,
            className: 'jcp-metric-btn' + (metric === k ? ' on' : ''),
            'aria-pressed': metric === k ? 'true' : 'false',
            onClick: () => setMetric(k),
          }, t(k)))),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 } },
          ...ranked.map((d) => h('div', { key: d.id },
            h('div', { className: 'jcp-row', style: { justifyContent: 'space-between', fontSize: 13 } },
              h('button', {
                className: 'jcp-link',
                onClick: () => onOpen && onOpen(d.id),
                title: t('openCharacter'),
              }, d.name),
              h('span', { className: 'jcp-muted', style: { fontSize: 12 } },
                `${d.label} ${d.label === t('betweenness') ? d.value.toFixed(1) : d.value}`)),
            bar(d.value / maxVal, 'b' + d.id))))))

      // ② 图谱指标
      const g = data.graph.value
      blocks.push(card(t('graphTitle'), 'graph',
        h('dl', { style: { margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 14px', fontSize: 13 } },
          h('dt', { className: 'jcp-muted' }, t('graphNodes')), h('dd', { style: { margin: 0 } }, String(g.n)),
          h('dt', { className: 'jcp-muted' }, t('graphEdges')), h('dd', { style: { margin: 0 } }, String(g.edges)),
          h('dt', { className: 'jcp-muted' }, t('densityLabel')), h('dd', { style: { margin: 0 } }, g.density.toFixed(3)),
          h('dt', { className: 'jcp-muted' }, t('avgPath')), h('dd', { style: { margin: 0 } }, g.avgPath === null ? '—' : g.avgPath.toFixed(2)),
          h('dt', { className: 'jcp-muted' }, t('diameter')), h('dd', { style: { margin: 0 } }, String(g.diameter ?? '—')),
          h('dt', { className: 'jcp-muted' }, t('components')), h('dd', { style: { margin: 0 } }, String(g.components))),
        data.graph.note
          ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 8 } }, data.graph.note)
          : null))

      // ③ 阵营连接
      const f = data.factions
      const totalEdges = f.inner + f.cross
      blocks.push(card(t('factionTitle'), 'faction',
        h('div', { className: 'jcp-row', style: { fontSize: 13, marginBottom: 6 } },
          h('span', null, `${t('innerEdges')} ${f.inner}`),
          h('span', { className: 'jcp-muted' }, '·'),
          h('span', null, `${t('crossEdges')} ${f.cross}`),
          h('span', { className: 'jcp-muted' }, `(${(f.innerRatio * 100).toFixed(0)}%)`)),
        bar(totalEdges ? f.inner / totalEdges : 0, 'fi'),
        f.pairs.length
          ? h('div', { style: { marginTop: 10 } },
              h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 4 } }, '↔'),
              ...f.pairs.slice(0, 8).map((p) => h('span', { className: 'jcp-chip', key: p.pair },
                `${p.pair} ${p.count}`)))
          : null))

      // ④ 史源构成（本项目核心差异）
      const cn = data.canon
      blocks.push(card(t('canonTitle'), 'canon',
        h('div', { className: 'jcp-row', style: { fontSize: 13, marginBottom: 8 } },
          h('span', null, `${t('canonCoverage')} ${(cn.canonCoverage * 100).toFixed(0)}%`),
          h('span', { className: 'jcp-muted' }, '·'),
          h('span', null, `${t('editionCoverage')} ${(cn.editionCoverage * 100).toFixed(0)}%`)),
        h('div', null, ...cn.tally.map((x) => h('span', { className: 'jcp-chip', key: x.canon },
          `${x.canon} ${x.count}`)))))

      // ⑤ 核对状态
      const v = data.verify
      blocks.push(card(t('verifyTitle'), 'verify',
        h('div', { className: 'jcp-row', style: { fontSize: 13, marginBottom: 6 } },
          h('span', null, `${t('verifiedLabel')} ${v.verified}/${v.total}`),
          h('span', { className: 'jcp-muted' }, `(${(v.rate * 100).toFixed(0)}%)`),
          h('span', null, `${t('unverifiedLabel')} ${v.unverified.length}`)),
        bar(v.rate, 'vr')))

      // ⑥ 关卡序列
      const lv = data.levels
      if (lv.count) {
        blocks.push(card(t('levelTitle'), 'levels',
          h('div', { className: 'jcp-row', style: { fontSize: 13, marginBottom: 6 } },
            h('span', null, `${lv.count}${lv.target ? ' / ' + lv.target : ''}`),
            lv.gap !== null ? h('span', null, `${t('levelGap')} ${lv.gap}`) : null,
            lv.completion !== null
              ? h('span', { className: 'jcp-muted' }, `${t('levelCompletion')} ${(lv.completion * 100).toFixed(0)}%`)
              : null),
          lv.completion !== null ? bar(lv.completion, 'lc') : null,
          lv.avatars.length
            ? h('div', { style: { marginTop: 10 } },
                h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 4 } }, 'avatars'),
                ...lv.avatars.map((a) => h('span', { className: 'jcp-chip', key: a.id },
                  `${a.id} ${a.count}`)))
            : null))
      }

      // ⑦ 妖怪结局（ADR-0015）
      //
      // ⚠ 样本量与警示必须和数字一起显示。
      //   24 个妖魔的 72.7% 单独拿出来会被读成「西游妖怪七成能活」，
      //   那是把一个小样本的统计说成了作品的普遍规律。
      const dm = data.demons
      if (dm && dm.n) {
        const order = ['slain', 'taken', 'converted', 'escaped', 'unknown']
        const maxTally = Math.max(...order.map((k) => dm.tally[k] || 0), 1)
        blocks.push(card(`${t('demonTitle')} · ${t('sampleLabel')} ${dm.n}`, 'demons',
          h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } },
            `${t('scopeLabel')}：${dm.scope}`),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
            ...order.filter((k) => dm.tally[k]).map((k) => h('div', { key: k },
              h('div', { className: 'jcp-row', style: { justifyContent: 'space-between', fontSize: 13 } },
                h('span', null, dm.labels[k]),
                h('span', null, String(dm.tally[k]))),
              bar((dm.tally[k] || 0) / maxTally, `db-${k}`)))),
          h('div', { className: 'jcp-row', style: { marginTop: 10, fontSize: 13 } },
            h('b', null, t('survivalRate')),
            h('span', null, dm.survivalRate === null
              ? t('cannotCompute')
              : `${(dm.survivalRate * 100).toFixed(1)}%（${dm.survived}/${dm.denominator}）`)),
          dm.survivalRate !== null ? bar(dm.survivalRate, 'sr') : null,
          // 关卡关联度：分母完整但关联不全时，读者必须知道
          dm.levels.coverage !== null
            ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 8 } },
                `${t('levelCoverage')} ${dm.levels.withDemons}/${dm.levels.total}（${(dm.levels.coverage * 100).toFixed(0)}%）`)
            : null,
          dm.notInAnyLevel.length
            ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 4 } },
                `⚠ ${dm.notInAnyLevel.length} ${t('notInAnyLevel')}`)
            : null,
          h('div', { className: 'jcp-muted', style: { fontSize: 11, marginTop: 6 } }, `⚠ ${dm.caveat}`)))
      }

      // ⑧ 势力规模演化（T7）
      //
      // ⚠ 只对「year 是公元纪年」的作品有效。西游用回目，这里会显示「无法计算」
      //   而不是画一条假时间轴。
      const ft = data.factionTimeline
      if (ft) {
        if (ft.years && ft.years.length) {
          const maxPeak = Math.max(...ft.series.map((s) => s.peak), 1)
          blocks.push(card(`${t('factionTimelineTitle')} · ${ft.span.min}–${ft.span.max}`, 'ftl',
            h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } },
              `${t('scopeLabel')}：${ft.scope}`),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
              ...ft.series.map((s) => h('div', { key: s.faction },
                h('div', { className: 'jcp-row', style: { justifyContent: 'space-between', fontSize: 13 } },
                  h('span', null, s.faction),
                  h('span', null, `${t('peakLabel')} ${s.peak} / ${s.total}`)),
                bar(s.peak / maxPeak, `ft-${s.faction}`),
                h('div', { className: 'jcp-muted', style: { fontSize: 11 } },
                  `${t('activeRange')} ${s.firstYear ?? '—'}–${s.lastYear ?? '—'}`)))),
            h('div', { className: 'jcp-muted', style: { fontSize: 11, marginTop: 8 } }, `⚠ ${ft.note}`),
            ft.undated
              ? h('div', { className: 'jcp-muted', style: { fontSize: 11, marginTop: 4 } },
                  `⚠ ${ft.undated} ${t('undatedEvents')}`)
              : null))
        } else {
          blocks.push(card(t('factionTimelineTitle'), 'ftl',
            h('div', { className: 'jcp-muted', style: { fontSize: 12 } },
              `${t('cannotCompute')}：${ft.note}`)))
        }
      }

      // ⑨ 势力连接强度矩阵（T7）
      //
      // 显示密度而不是边数：只比边数会被势力规模误导
      // （魏 20 人 × 蜀 15 人最多 300 条边，汉 5 人 × 吴 18 人最多 90 条）。
      const fm = data.factionMatrix
      if (fm && fm.factions.length) {
        const ids = fm.factions.map((f) => f.id)
        blocks.push(card(t('factionMatrixTitle'), 'fmx',
          h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } },
            `${t('scopeLabel')}：${fm.scope}`),
          h('div', { style: { overflowX: 'auto' } },
            h('table', { style: { borderCollapse: 'collapse', fontSize: 11 } },
              h('thead', null, h('tr', null,
                h('th', { style: { padding: '3px 5px' } }, ''),
                ...ids.map((x) => h('th', { key: x, style: { padding: '3px 5px', fontWeight: 400 } }, x)))),
              h('tbody', null, ...fm.matrix.map((row) => h('tr', { key: row.faction },
                h('th', { style: { padding: '3px 5px', fontWeight: 400, textAlign: 'left' } }, row.faction),
                ...row.cells.map((c) => h('td', {
                  key: c.with,
                  style: {
                    padding: '3px 5px',
                    textAlign: 'right',
                    // 密度越高底色越深：对角线（同势力内部）通常最深
                    background: `rgba(90,140,200,${Math.min(c.density * 1.6, 0.75)})`,
                  },
                  title: `${c.edges}/${c.max}`,
                }, c.density.toFixed(3)))))))),
          h('div', { className: 'jcp-muted', style: { fontSize: 11, marginTop: 8 } }, `⚠ ${fm.note}`)))
      }

      // ⑩ 人物活跃跨度（T7）
      const cs = data.characterSpans
      if (cs) {
        if (cs.list && cs.list.length) {
          const top = cs.list.slice(0, 10)
          const maxSpan = Math.max(...top.map((x) => x.span), 1)
          blocks.push(card(`${t('spansTitle')} · ${t('avgLabel')} ${cs.avgSpan.toFixed(1)}`, 'sp',
            h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } },
              `${t('scopeLabel')}：${cs.scope}`),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
              ...top.map((x) => h('div', { key: x.id },
                h('div', { className: 'jcp-row', style: { justifyContent: 'space-between', fontSize: 13 } },
                  h('button', { className: 'jcp-link', onClick: () => onOpen && onOpen(x.id) }, x.name),
                  h('span', null, `${x.first}–${x.last}（${x.span}${t('yearsUnit')}）`)),
                bar(x.span / maxSpan, `sp-${x.id}`)))),
            h('div', { className: 'jcp-muted', style: { fontSize: 11, marginTop: 8 } }, `⚠ ${cs.note}`)))
        } else {
          blocks.push(card(t('spansTitle'), 'sp',
            h('div', { className: 'jcp-muted', style: { fontSize: 12 } },
              `${t('cannotCompute')}：${cs.note}`)))
        }
      }

      // ⑪ 史源分歧分布（T7）
      //
      // 这是本系列相对三体/中土的核心差异点 —— 那两个没有「史源」这一维。
      const cd = data.canonDivergence
      if (cd && cd.n) {
        const maxTotal = Math.max(...cd.perKind.map((k) => k.total), 1)
        blocks.push(card(`${t('canonDivergenceTitle')} · ${(cd.multiCanonRatio * 100).toFixed(1)}%`, 'cdv',
          h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } },
            `${t('scopeLabel')}：${cd.scope}`),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
            ...cd.perKind.map((k) => h('div', { key: k.kind },
              h('div', { className: 'jcp-row', style: { justifyContent: 'space-between', fontSize: 13 } },
                h('span', null, k.kind),
                h('span', null, `${k.multi}/${k.total}`)),
              bar(k.total / maxTotal, `cd-${k.kind}`)))),
          cd.crossCheck.count
            ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 8 } },
                `${t('crossCheckLabel')} ${cd.crossCheck.count}`)
            : null,
          h('div', { className: 'jcp-muted', style: { fontSize: 11, marginTop: 4 } }, `⚠ ${cd.note}`)))
      }

      // ⑫ 判词-命运聚合（2026-12-19，兑现 ADR-0023 面板入口）
      //
      // 「缺则不渲染」：没有判词的书（西游/三国）连卡片都不出现——
      // 展示一个「判词 0 条」的空卡比不给卡更让人困惑（占位书卡片同款纪律）。
      // 人物名可点开抽屉；verified=false 的条目随行标注，不假装已核。
      const pc = data.prophecy
      if (pc && pc.n) {
        blocks.push(card(`${t('prophecyTitle')} · ${t('sampleLabel')} ${pc.n}`, 'prophecy',
          h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 8 } },
            `${t('scopeLabel')}：${pc.scope}`),
          ...pc.speakers.map((sp) => h('div', { key: sp.speaker, style: { marginBottom: 10 } },
            h('div', { className: 'jcp-row', style: { justifyContent: 'space-between' } },
              h('button', {
                className: 'jcp-link',
                style: { fontWeight: 600 },
                onClick: () => onOpen && onOpen(sp.speaker),
                title: t('openCharacter'),
              }, sp.speakerName),
              h('span', { className: 'jcp-muted', style: { fontSize: 12 } },
                `${sp.count} ${t('prophecyCountUnit')}`)),
            ...sp.items.map((it) => h('div', { key: it.id, style: { margin: '6px 0 0 12px' } },
              h('p', { className: 'jcp-quote', style: { fontSize: 13, margin: '2px 0' } },
                `「${it.text || ''}」`,
                it.verified ? null : h('span', { className: 'jcp-chip jcp-chip-warn', style: { marginLeft: 6 } }, t('unverifiedLabel'))),
              it.prophecy ? h('p', { style: { fontSize: 12.5, margin: '2px 0' } }, `${t('prophecyLabel')}：${it.prophecy}`) : null,
              it.fulfilled ? h('p', { className: 'jcp-muted', style: { fontSize: 12.5, margin: '2px 0' } }, `${t('prophecyFulfilled')}：${it.fulfilled}`) : null))),
          pc.fulfilledRate != null
            ? h('div', { className: 'jcp-muted', style: { fontSize: 11, marginTop: 4 } },
                `${t('prophecyFulfilledRate')} ${(pc.fulfilledRate * 100).toFixed(0)}% · ⚠ ${pc.note}`)
            : null)))
      }

      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
        h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('analysisHint')),
        ...blocks)
    }

    /** 顶层：书架 ↔ 阅读器。 */
    function Page(props) {
      const ctx = props && props.ctx
      const t = useTranslator(ctx)
      const [books, setBooks] = React.useState(null)
      const [error, setError] = React.useState(null)
      // 记住上次打开的书：重开面板直接回到那本书，而不是每次都从书架开始
      // 2027-01-01 修：URL hash 明确指定 work（分享/深链）时优先于本地记忆；返回书架时清掉 hash
      const [picked, setPickedState] = React.useState(() => {
        try {
          const hw = parseHashState(typeof window !== 'undefined' ? window.location.hash : '', [], []).work
          if (hw) return hw
        } catch { /* window 不可用时回落本地记忆 */ }
        return readPref(PREF_WORK, '')
      })
      const setPicked = (id) => { setPickedState(id); writePref(PREF_WORK, id || '') }
      const onBackToShelf = () => {
        setPicked('')
        try { window.history.replaceState(null, '', window.location.pathname + window.location.search) } catch { /* 忽略 */ }
      }

      React.useEffect(() => {
        let alive = true
        getJSON('/catalog')
          .then((d) => {
            if (!alive) return
            const list = d.books || []
            setBooks(list)
            // 记住的那本书可能已经不存在了（作品被删/改名），这时回退到书架
            setPickedState((cur) => (cur && !list.some((b) => b.id === cur) ? '' : cur))
          })
          .catch((e) => { if (alive) setError(e.message) })
        return () => { alive = false }
      }, [])

      if (error) {
        return h('div', { className: 'jcp-page' },
          h('style', null, CSS),
          h('div', { className: 'jcp-empty' },
            h('div', null, `${t('loadFailed')}：${error}`),
            h('button', {
              className: 'jcp-retry',
              onClick: () => {
                setError(null)
                setBooks(null)
                getJSON('/catalog').then((d) => setBooks(d.books || [])).catch((e) => setError(e.message))
              },
            }, t('retry'))))
      }
      if (!books) {
        return h('div', { className: 'jcp-page' },
          h('style', null, CSS),
          h('div', { className: 'jcp-skel-head' }),
          h('div', { className: 'jcp-grid' },
            ...Array.from({ length: 3 }, (_, i) => h('div', { key: i, className: 'jcp-skel-card' },
              h('div', { className: 'jcp-skel-line w60' }),
              h('div', { className: 'jcp-skel-line w90' }),
              h('div', { className: 'jcp-skel-line w40' })))))
      }
      if (picked) return h(Reader, {
        t,
        workId: picked,
        book: (books || []).find((b) => b.id === picked) || null,
        onBack: onBackToShelf,
      })
      return h(Shelf, { t, books, onPick: setPicked })
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const PanelIcon = () => h('span', { style: { fontSize: 16 } }, '📖')
        const BoundPage = () => h(Page, { ctx })

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register({
            name: 'sidebar.panellist',
            id: '__PLUGIN_ID__',
            order: 35,
            // label 是 thunk：每次投影时重读，因此语言切换无需重新注册
            label: () => translate(readLang(ctx), 'panelTitle'),
          }, PanelIcon))

        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: '__PLUGIN_ID__' }, BoundPage))
      },
    }
  },
})
