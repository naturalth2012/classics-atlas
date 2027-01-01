# STATUS · 当前状态

> **本项目唯一状态源**。任何「做到哪了」只改这里，其余文档引用本文而不复制。
> 更新时间：2027-01-01 ｜ 当前阶段：**《儒林外史》开工（首个 anthology 选集实例 + 母版选集闭环与深链修复）+ 书籍 OS 全面审核完成 + DSH 0.4.0 适配**

---

## 元信息

| 项 | 值 |
|---|---|
| 当前阶段 | **M2 完成 + 五书内容就绪 + 首个 anthology 选集范式落地 + DSH 0.4.0 适配**（M0 契约 ✅ / M1 母版 ✅ / M2 集合化 ✅ + 面板接线 ✅ + 计算层 ✅ + 三国内容 ✅ + 红楼内容完善 ✅ + 金瓶梅开工 ✅ + 儒林外史开工 ✅ + OS 多书承载机制 ✅ / M3 待启动） |
| WIP | **0** / 上限 2 |
| 阻塞 | **0** |
| 门禁 | `node OS/gates/run.mjs` → **28 条全 PASS**（G1–G13、G16–G30，5 本 enforce 书含 rulinsh），V3a/V3b/V4 PASS，退出码 0 |
| 自证 | `node OS/gates/selftest.mjs` → **110 项**通过，0 失败（2027-01-01 实测） |
| 实例自检 | `selfcheck` **686** 项 / `probe` **50** 项，0 失败（2027-01-01 0.1.5 图谱修复后实测） |
| DSH 版本 | 运行时 **0.4.0-rc.1**（2026-12-28 `cordis_inspect Runtime.getVersion` 实测）；插件版本 **0.1.5**（2027-01-01 图谱拖拽 pan 竞态白屏修复随版本发布，提交号与 Pages 实测见[发布记录 §8](releases/2027-01-01-rulinsh.md)），`engines.dsh: ^0.4.0-rc.1` |
| 文档/代码比 | **V3a 0.06**（代码面 ≤0.5）· **V3b 0.40**（过程面 ≤1.0，2027-01-01 第三轮审计后实测） |
| 目录结构 | `OS/`（机制）+ `plugins/`（产物）+ `progress/`（过程）+ 根 `AGENTS.md` |
| OS 版本 | **v1.14**（契约 v1.5.x：ENTRIES/creatures 类别 + G13/G22 与范式契约严格对齐 + 判词聚合 prophecyProfile；本次补 G11 篇目行校验） |
| 契约版本 | **v1.5.1**（`OS/contract-fields.json` 实测版本，本次未改契约字段白名单） |

## 一句话状态

🟢 **单插件多书 + 面板接线 + 计算层 + OS 多书承载机制 + 选集范式都跑通了**：一个 `classics-atlas` 插件装 **5 本就绪书**（西游记/三国演义/红楼梦/金瓶梅/儒林外史）+ **3 部占位书**（山海经/水浒传/聊斋志异），**17 个工具、31 条路由**（1 条书架 exact + 30 条操作 prefix，其中 24 个 OPS 前缀与 6 条 AI 专用前缀）恒定不随书数增长；面板二十余个标签页按各书数据显隐（儒林含「篇目」网格、母题过滤与单篇详情抽屉）；`compute()` 做**可复算统计**（中心性/图谱指标/史源构成/关卡缺口/妖怪存活率/**判词聚合**）。

### 2027-01-01 · 《儒林外史》开工（第 5 本就绪、首个 anthology 实例，ADR-0063）

按 [执行方案](planning/13-儒林外史执行方案.md) 与 [ADR-0063](adr/0063-rulinsh-launch.md) 完成 Stage 0–5，验证事实与回滚见 [发布记录](releases/2027-01-01-rulinsh.md)。

- **底本先行拦截重大事故**：实测 Project Gutenberg #24032 为残卷错拼本（第 1 回后直接跳第 12 回、缺第 2–11 回，第 21 回重出两次且 OCR 缺字多），弃用作主底本；改用**中文维基文库 56 回逐回校录本**（清洗后全文 SHA-256 `a450e6b9…5eb`），全部 `QUOTES`（25 条）与 `PASSAGES`（26 段）由脚本从底本连续切片产生，100% 逐字命中核对（342 项断言）。
- **数据**：`plugins/classics/data/rulinsh/` 八文件——77 人核心圈（全 `rls-` 前缀）/ 194 条双向关系（97 无向边）/ 66 个锚点事件（因果 `cause` 全部指向更早事件）/ 24 地点 / 23 术语 / 25 名句（speaker 100% 核对为真实人物原话，判词判据命中 0）/ 26 原文段落 / 2 版本 / 5 纪元 / **37 个故事单元 `ENTRIES`**（区间并集严格等于 1..56）/ 8 母题 `THEMES` / 6 差异 / 5 弧线 / 4 导读。未核率 **17/238 = 7.1%**（基线 12%，report）。第 56 回幽榜单列尾声并注原作争议，区分 **91 候选名册 vs 55 钦点黄榜**（三鼎甲虞育德/庄尚志/杜仪，沈琼枝三甲第一且唯一女子，周进范进不在 55 人黄榜）。
- **母版选集闭环**（走 `_template` → 盖章 → refresh，未增工具与路由）：`OPS.detail` 支持 `kind` 白名单透传（与 `classics_detail(kind='entry')` 共用 `engine.detailAny`）；面板篇目网格加母题 chip 过滤、单篇详情抽屉（回目区间收敛原文锚点与名句、人物跳转、母题反筛、`NoteBox` 笔记）、`entry`/`entries` hash 白名单；G11 `gen-claims` 仅在 `entries>0` 时输出「篇目」行且 G11 `LABEL_TO_KEY` 真正校验它（selftest +2 项）；顺手补存量缺失的 `aiEmptyPane` i18n 键、修 `JCP-OS.md` G13 行文档漂移与根 README 的「1+30」路由构成说明。
- **审核修复**：UI/契约只读审核子代理核查 0 确证 Bug（4 条建议采纳 3 条）；事实审核子代理因额度 402 中断后由主线程用底本脚本补完（修正严贡生案「先强押八钱买小猪、后关猪并打断其兄王大腿」的模糊表述并补原文段落、29 处幽榜名次与榜文 100% 机检一致、25/25 说话人归属核实、清理人物 fate 里的编辑批注口吻与误留英文词）。真实浏览器 E2E 额外抓到并修复**存量 hash 深链缺陷**（`Reader` 切 tab 提前 `return` 丢 `open`；`hash` 缺 `work` 参数导致冷启动停在书架不挂 `Reader`）——现在含 `work/tab/open` 的分享链接在清空本地记忆后冷启动可直接打开对应书的单篇抽屉。
- **验证（含第二轮复审收口）**：门禁 28 PASS（rulinsh enforce 0 ERROR）/ selftest **110** / selfcheck **684** / probe **49** / verify-compute 全过；`_verify-rulinsh-text` **342 项**、`_verify-rulinsh` **290 项**、一键自包含真实无头 Edge 浏览器 `_verify-rulinsh-browser` **25 项**全过（浅色/暗色对比度 19.27:1 与 13.62:1，窄屏 390px 无溢出，截图存 `progress/reports/rulinsh-screenshots/` 且经 Pillow 像素统计核验非空图、抽屉不透明白底、暗色暗底）。第二轮复审把上轮留作存量的两项也收口：① `HASH_DRAWER_KINDS` 收窄为 `['character','entry']` 与 Reader 抽屉实现严格一致（消除 `place:` 等深链的「有状态无渲染」死抽屉）；② 增加 `popstate` 监听使浏览器 Back 关抽屉 / Forward 重开生效。插件本地版本预升 `0.1.3 → 0.1.4`。**第三轮审计收口**：补登 `progress/releases/README.md` 发布索引、补写月工作日志 `progress/logs/2027-01.md`、把停在 11 月 v1.4 的 `OS/FEATURES.md` 重写对齐五书/17 工具/31 路由/28 门禁真值、更新编号已漂移的 `OS/REGISTERS.md`（关闭 R-1/R-7，R-6 改欠账登记，T-10 入表并注明旧 G19/G20 编号漂移）；`_verify-rulinsh.mjs` 中相对 `git HEAD` 的对拍改为固化 31 路由 + 17 工具期望表（避免 commit 后退化为「自己比自己恒真」）；浏览器 E2E 增至 **25 项**（含多级抽屉历史连按 Back 的 URL↔界面一致性）。既有 48 个 `_verify-*`/`_probe-*` 相对开工基线**零新增失败**（仍余 `_verify-guides` 2 项与两个 `_probe-sanguo-*` 既存失败）。**0.1.5 轮更新**：浏览器 E2E 增至 **31 项**（新增 6 项图谱拖拽 pan 竞态回归），selfcheck 684→**686**、probe 49→**50**。
- **诚实边界**：CUA 拉起桌面 Edge 时授权弹窗超时，且当前模型不支持图片输入，故浏览器验证采用「真实无头 Edge CDP 驱动 + 计算样式对比度/几何机检」，AI 未肉眼审阅截图 PNG（截图已留供人看）；当前运行中的桌面端窗口未重载，用户重开「名著图谱」面板或刷新后即可在书架点入《儒林外史》。**发布结果**：代码提交 `6907927b7775a168a883d2a06c293d3177146056` 与索引提交 `bf0762f` 已推送 `origin/master`；GitHub Pages 索引与 `plugin_market list_plugins` 实测版本均为 **0.1.4**（`compatible: true`，安装 target 固定 `#6907927…`，本地 `installedVersion` 亦为 0.1.4）。npm 按项目既有策略不发布（市场走 git 源）。用户当前桌面窗口重开「名著图谱」面板或刷新即可看到新版。
- **发布后审核（第四轮）**：三个发布提交与远端市场事实复核**全部成立**（Pages `index.json` 实测 `0.1.4 / 6907927…`；当日 `raw.githubusercontent.com` 不可达，改经 `api.github.com` 按提交读 `package.json` 亦为 0.1.4）；全量门禁与三份儒林探针复跑，数字与发布记录逐项一致。修正 2 处发布前旧口径文案：`OS/FEATURES.md` 版本行、release 回滚注记改为面向已推送提交的 `git revert 6907927 bf0762f` 指引（详见[发布记录 §7](releases/2027-01-01-rulinsh.md)）。**推送结果（已闭环）**：本审计收尾提交推送时曾遇 `github.com:443` 间歇不可达（HTTPS 重试 / HTTP-1.1 降级 / SSH-over-443 无密钥 / 代理探测均不通），17:23 网络恢复后推送成功，`git ls-remote` 权威裁定远端 master 与本地 HEAD `77b7e52` 一致；本行由其后的补记小提交携带推送。无其它待办。
- **0.1.5 图谱拖拽白屏修复（同日）**：用户实测拖动关系图后整个插件白屏。根因：`GraphView` 的 `setView` updater 延迟到渲染期执行且读可变 ref `pan.current`，同一事件序列里 `pointerup` 已把它置 `null` → 渲染期 `null.ox` TypeError → 无错误边界整树卸载；自 2026-12-03 `42cb295` 力导向改版引入，影响全部 5 本书的图谱页（「合法但不正确」第 9 次：静态门禁全绿但真实拖拽必白屏）。修复：`onPointerMove` 事件期同步捕获快照，updater 只读局部闭包值；删死代码 `drag` ref；母版 selfcheck +2 / probe +1 防回归断言。真实无头 Edge 先跑红（树卸载 + `Cannot read properties of null (reading 'ox')`，堆栈经 `GraphView → useState` 证明异常在渲染期）后转绿 **31/31**（+6 项拖拽回归，截图 09 入库）。版本 0.1.4 → **0.1.5**，详见[发布记录 §8](releases/2027-01-01-rulinsh.md)。

**已兑现**：妖怪存活率（31 个妖魔、分母 29、**65.5%**，[ADR-0015](adr/0015-demon-outcome-and-survival-rate.md)）、判词-命运映射（[ADR-0023](adr/0023-hongloumeng-panci-mapping.md)，**计算层 2026-12-19 兑现**：`compute().prophecy` 聚合 15 条判词）。**仍拒绝一项**：座次回归（水浒未开工）。**81 难已全部补齐**（81/81）。

### 2026-12-30 · 《金瓶梅》审核修复（ADR-0062）

按 [ADR-0062](adr/0062-jinpingmei-audit-fix.md) 与 [发布事实](releases/2026-12-30-jinpingmei-audit.md) 执行。独立审核（两份通行本全文逐字比对）找到约 45 处确证错误；28 条门禁与 29 项探针全绿，属「合法但不正确」第 8 次。

- **武松线按原著重写**：第 9 回武松告状不准 → 狮子街大酒楼寻西门庆扑空 → 西门庆跳后楼窗脱身 → 武松误杀李外传刺配孟州；**潘金莲已被计娶入府，并未在灵前被杀**，活到第 87 回才被武松杀死，王婆同死（非官府凌迟）。删去不存在的「武松杀嫂祭兄」事件，改为「武松告状不准」。
- **回目/版本学**：春梅死于第 100 回（非 99）；大姐 92/陈经济 99；武松见哥嫂第 1 回；官哥第 59 回；来保押生辰担第 30 回；词话本刊年 1617（非 1596）；「狮子楼」→「狮子街王鸾酒楼」；第 53–57 回与末回差异改「学界有争议/详略不同」。
- **人物身份约 20 处**：孙雪娥前妻陈氏陪嫁、吴月娘继室填房、西门达生药铺、张胜虞候、李衙内回籍枣强县、云理守补左卫同知、韩爱姐出家为尼、迎春第 81 回送东京、绣春出家、吴典恩巡简、宋惠莲卖棺材宋仁之女、白来抢实名白賚光、郑爱月非临终同宿等。
- **补 `FACTIONS` 13 条**（含新 `jpm-f-zheng` 郑家妓院），51 人 faction 全部登记；势力 tab 恢复、`classics_faction` 不再报未登记。
- **面板判词判据对齐**（母版 `client.js` 改后盖章+刷新）：从「context 按 | 分段 ≥3」改为「含『判词』或带 预言/应验/拆字 前缀」；金瓶梅四贪词不再被误判为判词（0 条），红楼仍 16 条（15 判词+葬花吟）。
- **文案同步**：`README.md`、`market-entry.yml`、`docs/gen-index.mjs`、`docs/index.json`、`DETAIL*.md`、`README-jinpingmei.md` 改 4 就绪/4 筹备；`facts` 补 `proseNumbers:error`。
- **版本与发布**：插件版本 **0.1.2 → 0.1.3**；提交并推送 `master`，重生成 `docs/index.json` 固定到新提交。
- **发布状态**：GitHub `ddae6f4` + 索引 `3b3625f` 已推送，Pages 实测 0.1.3 / commit `ddae6f4`；DSH 插件市场实测 0.1.3 / installedVersion 0.1.3 / git 安装源可用。**npm 从未发布**（npmjs 404，本机无登录凭据；市场走 git 索引，不需要 npm）。
- **验证**：门禁 28 PASS / selftest 108 / selfcheck 673 / probe 44 / verify-compute / `_verify-jinpingmei` **44 项** / `_verify-newviews` 20 项 / `_runtime-smoke` 全过；未核率 39/146 → **34/146 = 23.3%**（基线 30%）。仍存：`_verify-guides.mjs` 2 项与两个 `_probe-sanguo-*` 既存失败（与本批无关）。

### 2026-12-28 · 《金瓶梅》开工（第 4 本就绪，ADR-0061）

按 [ADR-0061](adr/0061-jinpingmei-launch.md) 与 [发布事实](releases/2026-12-28-jinpingmei.md) 执行，零代码改动、只写数据与登记：

- **数据**：`plugins/classics/data/jinpingmei/` 八文件，51 人核心圈（全部 `jpm-` 前缀）/ 186 条关系（图谱去重 122 边）/ 33 个锚点事件 / 13 处地标 / 14 术语 / 14 名句与回目锚点 / 14 原文段落 / 3 系底本（词话本·绣像本·张评本）/ 4 纪元 / 4 议题 / 6 版本差异 / 3 导读路径。`canon`/`edition` 覆盖 100%。
- **登记**：`facts.json` 四项 + `denominators.jinpingmei`（100 回登记 `reachable:false` 欠账，实收 33 锚点事件）；`catalog.js` planned → ready；`README-jinpingmei.md` CLAIMS 机生成；`locale/{zh,en}.json` 描述同步 → `refresh-work --all`。
- **诚实口径**：不伪造判词（`QUOTES` 用回目与四贪题旨、`speaker:'narrator'`），原文未与电子底本逐字 diff 者标 `verified:false`，情节锚点明确标 `verbatim:false`「大意概述，非逐字引文」；未核率 **39/146 = 26.7%**（基线 30.0%，report）。狮子楼接缝按词话本「武松扑空、误杀李外传」处理，不沿用水浒「斗杀西门庆」。
- **验证**：门禁 28 PASS / selftest 108 / selfcheck 673 / probe 44 / verify-compute / `_verify-jinpingmei` 29 项全过；引擎实测度中心性西门庆 37、潘金莲 15、吴月娘 14，武松→庞春梅 2 跳；`resolveId` 中文名/id/别名全通。
- **已知边界**：39 个 `_verify-*` 中 `_verify-guides.mjs` 2 项失败为**开工前既存**的西游「有背景 12/无背景 19」陈旧断言（实测 14/17），与本作无关。

### 2026-12-28 · DSH 0.4.0-rc.1 适配（插件 0.1.2）

- **触发**：DSH 运行时升至 **0.4.0-rc.1**（`cordis_inspect Runtime.getVersion` 实测）。插件旧声明 `^0.3.0-rc.2` 的 SemVer 上界为 `<0.4.0-0`，会拒绝 0.4 → 必须更新 `engines.dsh`。
- **API 面核对**（升级指南 `v0.3.0-rc.4`、`v0.4.0-alpha.1`、`alpha.2`、`alpha.3`）：插件用到的 `ctx.tools.register`、`ctx.inject(['tools'])`、`ctx.inject(['webServer','connection'])`、`webServer.register({auth:'required'})`、`ctx.get('llm')` / `listProviders` / `listModels` / `resolveModelInfo` / `stream`、`ctx.slots.register/inject`、`window.__ModuleLoader__.load` 在 0.4.0-rc.1 均保留。受影响面（timer → `std:timer`、`ctx.on` 第三参 `EventOptions`、关联服务键 `:`、auxiliary-model、LLM 类型声明 `/types`）**本插件未使用**，因此无需改插件代码。
- **改动**：`plugins/_template/package.json` 的 `engines.dsh` → `^0.4.0-rc.1`；盖章 + `refresh-work --all`；`plugins/classics/package.json` 版本 `0.1.1` → `0.1.2`；`AGENTS.md`、`README.md` 当前版本描述同步。
- **验证**：门禁 28 PASS / selftest 108 / selfcheck 673 / probe 44 / verify-compute 全过；运行时 `include:classics-atlas enabled=true fiberPhase=active`，`classics_search`、`classics_meta`、`classics_compute` 实测正常；未认证 `/plugins/classics-atlas/catalog` 返回 401。
- **发布**：推送 `master` 后重生成 `docs/index.json` 固定到新提交；awesome-dsh-plugin 已收录条目 URL 指向 `tree/master/plugins/classics`，随 `master` 更新生效。发布记录见 [progress/releases/2026-12-28-dsh-0.4.0.md](releases/2026-12-28-dsh-0.4.0.md)。

### 2026-12-19 · 书籍 OS 全面审核 + 多书承载机制补齐（ADR-0056~0059）

按 [书籍OS全面审核](reports/书籍OS全面审核-20261219.md) 执行，核心原则：**所有修复落在 OS/契约/母版层，让同一套机制天然承载多书**。

- **Phase A · G1 违规修复**（`8aee0c4`）：三个会话外提交私改实例骨架（package.json/locale），门禁 FAIL 9 ERROR。回写母版 → locale detail 占位符按语言区分（`__DETAIL_ZH__/__DETAIL_EN__`）→ 盖章刷新，门禁恢复绿。
- **Phase B1 · 范式错配纠正**（`d61ef62`，[ADR-0056](adr/0056-rulinsh-anthology-paradigm.md)）：水浒 facts 改 faction-chronicle（契约 P2 本就列水浒）；儒林定为 anthology（鲁迅「虽云长篇，颇同短制」），契约 P3/P4 适用列表同步双改。
- **Phase B2 · ENTRIES 导出**（`e37e722`，[ADR-0057](adr/0057-anthology-entries-export.md)）：解 anthology「WORKS 当篇目」的 G2×G6 范式层死锁——篇目用独立 `ENTRIES`（不含 edition，进 EDITION_FREE），契约 v1.4.0、G4 登记引用校验、G13 anthology 查 entries+themes，selftest 101 项。
- **Phase B3 · creatures 类别**（`4dde7a7`，[ADR-0058](adr/0058-gazetteer-creatures-category.md)）：山海经异兽用独立 `CREATURES`（shape/sound/effect/omen 四类生物属性结构化，含 edition），不挂 artifacts，契约 v1.5.0，selftest 104 项。
- **Phase B4 · G13/G22 与契约严格对齐**（`f71eb6e`，[ADR-0059](adr/0059-paradigm-gate-alignment.md)）：补 task-chain glossary / faction-chronicle works / relation-community glossary+quotes 三处必需导出缺口；task-chain 工具名统一 levels+timeline；selftest 105 项（含 relation-community 缺 QUOTES mutant）。审核时抓到 golden fixture 本身只满足旧最低要求——fixture 也要跟契约升级。
- **Phase C · 占位书门禁规范化**（`fba72d7`）：G11 跳过无 dataModules 的作品（消 5 书 × 13 = 65 条假 WARN——占位书没有数字承诺）；G29/G13/G22 的「已登记未开工」提示保留（有信息量）；五书开工规划写入 facts `_why` 备忘（分母/范式/导出规划，非承诺）。
- **Phase D · 诚实性修补**（`a221f34`）：① ADR-0023 计算层兑现——`prophecyProfile` 判词聚合（红楼 15 条全聚合、预言/应验结构化提取、无判词书返回 n=0/null，通用代码不写死作品名）；② 妖怪零样本 caveat 精确化（n=0 ≠ 样本量小）；③ STATUS passages 数字 11/15→12/15 校正；④ 市场文案注明关系口径（153 条关系条目 = 图谱去重 130 边）。

**验证**（2026-12-19 实测）：门禁 27 PASS / selftest **105**（99→105，+6 fixture）/ selfcheck 673 / probe 44 / verify-compute 全过；红楼 prophecy n=15 fulfilled=15 speakers=15，西游/三国 n=0。契约 v1.5.0。

**遗留**（审核报告 §4 完整清单）：~~范式**选择**正确性仍无机器门禁~~（已闭环：**G30** 上线，[ADR-0060](adr/0060-g30-paradigm-fit-gate.md)，appliesTo 白名单，反向实测水浒错配当场红）；~~视觉验证仍未做~~（已关闭：用户真实浏览器核对通过，[报告](reports/视觉验证-20261219.md)，含本轮 A1 判词卡两书对照）；未来五书四项登记推迟到各自开工时。

### 2026-12-19 · ENTRIES/CREATURES 执行面接线（多角色审核闭环，工具 16→17）

多角色模拟审核发现：契约/门禁已要求 ENTRIES/CREATURES，但引擎不消费——「数据建了取不到」（边界 49）会在未来书开工当天重演。本批铺完执行面，**未来书填数据即上架**：

- **engine.js 全链路**：解构 + INDEX（entries/creatures）+ entryDetail/creatureDetail（走统一 resolveId，title 候选名已覆盖）+ DETAIL_FNS 扩 entry/creature kind + searchAll 分组（异兽检索面含 shape/sound/effect/omen——按「食之善走」能搜到狌狌）+ bundle/counts。createEngine 返回对象与默认实例导出四处同查（边界 49 教训）。
- **index.js**：`classics_place` 独立工具上线（G22 判 *_place，advisory 的 shanhaijing G22×1 **消失**）；detail 工具 kind 枚举扩 entry/creature。
- **client.js**：lore 页加「异兽谱」区（类型筛选 + 四类体例属性 + 出现地反查，字段缺则不渲染——缺则留空不编造）；新「篇目」tab（按 volume 分组网格 + order 序号 + 人物 chips，数据驱动无空 tab）。
- **数字同步**：README/STATUS/插件 README/locale/market-entry 的「16 工具」全部校正为 **17**（locale 是实例值，refresh 经 __DESCRIPTION__ 占位符联动 package.json）。

**验证**：门禁 28 PASS / selftest 108 / selfcheck 673 / probe 44 / verify-compute 全过；工具 17 注册、place 路径实测命中「水帘洞」；空书 entry 查询正确返回 not found。

### 2026-12-19 · 插件中文名定稿：「名著图谱」（20a52e6 + 13597c4）

多角色审核后用户提出重审名称。实测分析：官方 DSH 插件中文标题全部为纯中文（「自定义插件索引」「插件推荐」），中英混排「名著图鉴 · Classics Atlas」是生态异类；且「图鉴」语义偏看图，与「知识图谱+对话检索」的实际能力有预期差。**定名「名著图谱」**（atlas 对译准确、纯中文、直指核心能力）。

- **改名链路**：实例 locale zh title（占位符真源）→ refresh 联动 panelTitle/package.json → noteExportDesc 显示串 + 注释 → check-copy 断言 → 模板同步盖章刷新；en title（Classics Atlas）不动，包名不动（断链风险为零收益）。
- **顺带修复**：docs/index.json zh title 与 locale 不一致；index.json 重新生成——**版本 0.1.0→0.1.1、commit 8647aaa→20a52e6**（此前市场装到的是旧版）。
- **线上验证**：Pages HTTP 200，live ver 0.1.1 + commit 20a52e6 + zh「名著图谱」；DSH validator VALID，installTarget 指向新 commit。

### 2026-12-19 · 批次二：三书 P1 引用链补全（3ccba5f）

按 [批次二方案](planning/批次二-三书P1引用链补全方案.md)（逐事件映射 + 拒绝清单，先过 G4 id 预校验）执行：

- **西游**：cause 16 条（2 条拒绝：起点/平行线）、details 28 位全部 ≥80 字
- **三国**：cause 24 条（2 条拒绝：起点/同义两面）、place 4 条（2 条拒绝：涿郡无条目）、details 32 位 ≥80 字、fate 2 条（小乔/曹操史评）
- **红楼**：cause 仅 1 条（网状因果不硬挂单线，边界 37 精神——硬挂会歪曲叙事）、place 5 条（7 条拒绝：挂错地点比没有更糟）；绣春囊 owners 保持空 + 注释说明「原著未明写主人正是第七十四回核心悬念，补任何人都是编造」

**执行中门禁当场抓到两个真 bug**：
1. 三国 events 用双引号而替换器按单引号匹配 → 12 条 MISS（改双风格兼容）；
2. 原 details 值内含引号，替换后语法损坏 → G29 当场报「数据无法加载」→ 从 git HEAD 原值重建 3 条（cao-chun/lv-fan/ma-dai），**门禁体系证明数据损坏无法静默入库**。

**结果**：三书 thin details（<60 字）0 条；剩余 no-cause/no-place 全部是有意拒绝项（无前因的起点事件、无对应地标的场景）。G7：西游 8.7%/三国 10.1%/红楼 2.0%。

### 2026-12-19 · 审核方案落地批次一（A1/A2/B1/D2，无新书无市场发布）

按审核方案四工作流执行，用户决策：不开新书、不发布市场。

- **A1 · 判词-命运面板卡片**（`49b3c4b`）：AnalysisView 第 ⑫ 块读 `data.prophecy`——人物名可点开抽屉、判词原文/预言/应验三行、verified=false 随行警示标签、应验率尾注；**缺则不渲染**（西游/三国 n=0 整卡不出现）。DICT 增 5 键 × 双语。G21 真实探路由自动覆盖（AnalysisView→compute 已登记），无需改 G21。
- **A2 · 视觉验证归档**（[报告](reports/视觉验证-20261219.md)）：用户真实浏览器核对 9 项全过（含 A1 新增的两书对照卡）；**诚实边界 23 关闭**，AGENTS 边 23 改写并留教训：欠账要么执行要么改判据。
- **B1 · start-work.mjs 开工登记脚本**（`40331a9`）：边界 39 机械化——四项登记 + 范式必需导出空骨架 + claimsFile（CLAIMS 全 0 + 人工开工清单）一次完成，denominators 有意留给人工（分母须按底本核对）。**实测抓真坑**：dataModules 误指 `data/index.js`（默认书转发入口）→ G3 报 258 条 id 跨作品重复；修正为 `data/<id>/index.js`（与三国/红楼同构）。liaozhai 端到端验证后**按用户决策回退占位态**，脚本保留。
- **D2 · 西游 differences 核对**（8/8 全翻 verified:true）：8 条逐条与权威来源对照（大慈恩寺三藏法师传/大唐西域记卷四卷十一/胡适鲁迅学术公案/原著回目/游戏公开设定），每条补 `verifyNote` 核对依据——**契约 v1.5.1**：differences.allow +verifyNote（转述类条目的核对依据，与直引类的 verbatim 对应），CONTRACT-data §1.0b 表同步。西游未核率 12.0%→**8.7%**。

**验证**：门禁 28 PASS / selftest 108 / selfcheck 673 / probe 44 / verify-compute 全过；G21 对新卡片字段探测通过。

### 2026-12-19 · G30 范式选择正确性门禁 + 文档数字全面自洽（ADE3A23）

审核遗留盲区 3 的闭环，门禁 27→**28** 条、selftest 105→**108** 项：

- **G30 上线**（[ADR-0060](adr/0060-g30-paradigm-fit-gate.md)）：`facts.paradigms` 升级为结构化 `{desc, appliesTo}`；每个系列作品的 paradigm 必须落在该范式的 appliesTo 白名单内。外部参照件（dir 非 `plugin:`）豁免。**反向实测**：水浒临时改回 relation-community → G30 当场红（advisory 汇总 `G30×1`），恢复后 PASS——水浒式错配从此在门禁层暴露，不再依赖人工审核。
- **selftest +3**：G30 golden（作品在白名单内）/ mutant（不在）/ mutant2（空白名单）。实施中又抓到一个 fixture 盲区：`ctxFor` 的 dir 是临时目录绝对路径，被 G30 的参照件豁免跳过——fixture 需覆写 `dir: 'plugin:fixture'`（G30 不读文件系统，dir 是纯字符串判定）。
- **文档数字全面自洽**：STATUS 元信息表（selftest 99→108、16 工具/31 路由/21 标签页、OS v1.14、契约 v1.5.0）；README（28 门禁/108 项/判词聚合补入统计清单）；AGENTS.md（门禁表 +G30、目录图 selftest 108）；JCP-OS v1.14（版本表补 v1.2–v1.13 中断说明 + v1.14 行，§四 G1–G30）；ROADMAP M4 出口条件对齐单条目现实（3 作品投稿/条目互链划掉并注明被 planning/06 取代，CI 已就位 ✅，剩「发现页实测」）；CI yml 28 gates。
- **契约 §四 新增范式流程补第 2/5 步**：登记 appliesTo + 写 ADR（改 appliesTo 与改契约同级）。

**验证**：门禁 28 PASS / selftest 108 / selfcheck 673 / probe 44；G30 反向测试通过。

### 2026-12-19 · 发布前整理（方案 A：当前仓库直接上 GitHub）

按多角色分析的结论执行：**不另建发布仓库**，当前 `D:\DeepSeekBook` 就是唯一长期仓库。7 项本地整理全部完成并逐项过审：

| # | 改动 | 提交 |
|---|---|---|
| 1 | 提交 12-17 遗留工作树（红楼补完 + 0.3.0 适配收尾） | `9f7ae94` |
| 2 | 仓库根补 MIT `LICENSE` | `314c03b` |
| 3 | 重写根 `README.md` 为当前实况（27 门禁 / 3 书 / 16 工具 / 31 路由，修正旧数字） | `314c03b` |
| 4 | advisory 外部参照件路径改为可移植相对路径（`../DeepseekAPP/...`）+ `extract-contract` 从 facts.json 读目录 | `1999f0c` |
| 5 | 母版 `package.json` 标 `private: true`；`refresh-work` / `new-work` 实例化时**去掉**该字段，实例仍可 publish | `9df648a` |
| 6 | 实例补 `publishConfig.access=public` + `repository.directory`（经母版占位符 `__PLUGIN_DIR__`） | `b90366e` |
| 7 | `plugins/classics/README.md` 标题改为合集名「名著图鉴 · Classics Atlas」+ 修正使用说明 | `3a6b1fd` |
| 8 | 新增 `.github/workflows/ci.yml`（27 门禁 + selftest + selfcheck + probe + npm pack 预检） | `50db9a0` |

**审核中发现的两个坑（已修）**：
- 母版 `package.json` 若直接加 `private:true`，`refresh-work` 会把它复制到实例 → `npm publish` 被拒。修法：refresh/new-work 实例化时 strip 掉这一行（模板私有、实例公开）。
- 回滚 template 时 git `core.autocrlf=true` 把 LF 变 CRLF → G1 报「母版内容与 TEMPLATE-VERSION 不符」。修法：规范化回 LF 后重新盖章。

**验证**（2026-12-19 实测）：门禁 27 条 PASS；selftest 99/99；selfcheck 673/0；probe 44/0；verify-compute 全过；`npm pack --dry-run` 51 文件 / 329637 B；实例 `private` 未定义、`publishConfig.access=public`、`repository.directory=plugins/classics`。
**缺 advisory 目录模拟**：把两个外部参照件路径改成不存在 → run.mjs 仍 PASS、selftest 仍 99/99（Linux CI 可跑）。

**待办（需要凭据，未执行）**：建 GitHub 仓库并 push → `npm publish ./plugins/classics` → 生成 `index.json` 发 GitHub Pages → 本地「发现」页实测。

### 2026-12-17 · 红楼梦补完（31 事件 + 26 beat + RELATION_TYPES + 地点渲染）

按 [ADR-0055](adr/0055-hongloumeng-completion.md) 执行，[发布事实](releases/2026-12-17-hongloumeng-completion.md) 记录验证。

- **事件 24→31**：补 7 个原著明写事件（送宫花、比通灵、晴雯撕扇、宝琴岫烟进府、尤三姐自刎、尤二姐吞金、薛蟠娶夏金桂），按回目重排 order 1..31。
- **零事件人物 12→1**：只剩贾珠（全书开场前已亡，信息边界，不编造）。
- **剧情 beat 15→26**：锚定事件 15→25/31（80%）。
- **新增 `RELATION_TYPES` 导出**（12 类，与兄弟书一致）——此前缺 ⇒ `engine.relationTypes` 恒空。
- **修 `hlm-prologue` 纪元范围**：`第 1–5 回`→`第 1–13 回`（其下第 13 回秦可卿之死）。
- **事件地点渲染**（母版单向流）：TimelineView 此前只渲染 `cause`，19 条 `place` 不可见 → 补 `eventPlace` i18n + 渲染，stamp + refresh。
- **扩写最薄内容**：5 个最薄人物 details 全部 ≥80 字（均 104→110）；5 条最薄事件 desc 扩写（均 76→83）。
- **修 ADR 编号冲突**：红楼那份由 0047 更名 0054（0047 已被 DSH 适配占用），引用同步。

**验证**：门禁 27 PASS（G11 的「81」假警告已消）、selftest 99/99、selfcheck 673/0、probe 44/0、`_verify-hlm` **47→53 项全过**（新增第 11 节回归）、全量 `_verify-*` 通过。mutant 验证：纪元范围改回 1–5 回探针报红。

### 2026-12-16 · 红楼梦内容完善（基线审计 → 修复 → 回归）

按 [红楼梦基线审计](reports/红楼梦基线审计-20261216.md) 执行，[ADR-0054](adr/0054-hongloumeng-completeness.md) 记录决策，[发布事实](releases/2026-12-16-hongloumeng-completeness.md) 记录验证。

**修 3 类门禁全绿但确实错的缺陷**：① 47 处 `characters[].works` 对象键 `hou40` 指向不存在的版本 id（G4 只查数组字段、不查对象键——通用门禁盲区，本次靠探针守红楼）；② 3 处 `factionLabel`（尤家/邢家）与 FACTIONS 声明名「他姓」冲突；③ 事件 order 与回目倒挂（诗社 37 回排在葬花 27–28 回前），按回目重排。

**补 4 处关联缺口**：事件 `place` 0→15、`cause` 0→2（均为原著明写）；地点 `faction` 0→8；议题 `discussion`/`relatedCharacters` 0→4；术语 `relatedCharacters` 0→14。零事件人物 17→12，其余 12 人不编造事件（与三国名录层同一纪律）。**不补假坐标、不新增原文段落、不改 tier 遮蔽**。

**验证**：门禁 27 PASS、selftest 99/99、selfcheck 673/0、probe 44/0、`_verify-hlm` **35→47 项全过**（新增第 10 节回归）。mutant 验证：works 键改回 `hou40` 探针立即报红。CLAIMS 未变（不增删实体）。`unverifiedBaseline.hongloumeng` 0→0.021（实测 3/142，全是 paths）。

> **操作事故**：mutant 恢复时用 `git checkout --` 把同文件未提交的真实修复一起撤销，探针变红暴露后重做。教训：mutant 恢复必须精确反向替换，不能用 git checkout（见 ADR-0054 第六节）。

### 2026-12-09 三国内容完善（P0–P4 执行完毕）

按 [三国内容完善分析-20261209.md](reports/三国内容完善分析-20261209.md) 全部执行：

- **P0**：删 3 组重复名句（三国 17→14、西游 16→15）+ 合并 2 组重复事件（60→58）；30 条 `differences` 全标 `verified`；**G26 扩展**查 `quotes.text` 与事件近似标题，selftest 92→96（[ADR-0045](adr/0045-g26-quotes-and-near-titles.md)）。
- **P1**：补 4 个硬缺口人物（司马炎、曹植、曹叡、荀攸）120→124；8 位核心人物 details 从 50–65 字扩到 160–227 字；8 个 imp=5 事件 desc 从 32–47 字扩到 152–208 字。
- **P2**：零事件人物 **63→1**（仅剩「曹操（史评）」）；`cause` **12→32**；剧情弧 beat **11→26**、事件覆盖 **18%→43%**；49 个事件挂 `place`，21 个地点补真实坐标与 faction。
- **P3**：地点 21→25、名句 14→28、议题 3→6；**原文段落保持 15 段不改**——新增段落会变成「情节概述冒充原文」，违反诚实纪律，宁可不扩。
- **P4**：三本书 27 个导读 step 全加 `label`，引擎改用 `step.label` 作标题（母版盖章 + refresh）；`facts.denominators.sanguo` 登记 1080 名录欠账。

**验证**：26 门禁 PASS、selftest 96/96、selfcheck 694/0、probe 44/0。三国未核率 14.2%→10.1%。

### 2026-12-10 · G29 数据可加载性（审核结论实施）

独立审核确认三国数据本身可交付，但发现门禁假绿基础设施欠账：`loadWorkData` 吞错 + 16 条数据型门禁 `if (!data.ok) continue` + `run.mjs` 无兜底 ⇒ 数据语法损坏时门禁仍全绿。已实施 **G29**（[ADR-0046](adr/0046-g29-data-loadability.md)）：登记作品的 dataModules 必须存在、可 import、导出非空。

**验证**：真实假绿复现——临时给 `data/sanguo/paths.js` 加语法错误后 `run.mjs` 报 `[G29] sanguo 数据无法加载`、退出码 1；恢复后 PASS。selftest 96→99（新增 3 项），门禁 26→27 全绿。

### 2026-12-16 · 适配 DSH 0.3.0（engines.dsh 升级 + 路由 auth 迁移）

DSH 运行时升到 **0.3.0-rc.2**（`cordis_inspect Runtime.getVersion` 实测），插件 `engines.dsh: ^0.2.3-alpha.2` 不匹配 → profile 启动拒绝加载（日志：`incompatible with dsh 0.3.0-rc.2 … profile startup denies it`）。

按升级指南核对发现**不能只改版本号**：`connection.requestRejection` 在 0.2.2-rc.2 已移除；`webServer.register` 新增 `auth`（默认 `required`），宿主 `webserver/authorize` 在 handler 前完成认证。已实施（[ADR-0047](adr/0047-dsh-0.3.0-adaptation.md)）：
- 母版 `package.json` → `engines.dsh: ^0.3.0-rc.2`（盖章 + refresh 实例）；
- 路由注册显式 `auth: 'required'`；`makeGuard` 不再调 `admit`（重复认证），仅留旧 `requestRejection` 兼容兜底；
- probe/selfcheck 断言改为查 `auth: 'required'`；AGENTS.md 硬约束 1/11 同步更新。

**验证**：插件 `active`；未认证 curl `/catalog`、`/bundle/sanguo` 均 401；16 个 `classics_*` 工具注册；门禁 27 PASS、selftest 99/99、selfcheck 673/0、probe 44/0。

### 2026-12-16 · 修复对比阅读跨书串数据

用户报告「对比阅读的历史记录不同书籍内容信息会串」。实测确认三处问题（[ADR-0048](adr/0048-cross-book-compare-fix.md)）：
1. `/ai-compare` 路由未按 work 过滤——`/ai-compare/xiyouji?hash=<三国hash>` 返回 `work:"sanguo"` 记录；
2. UI 切书后旧 `answer`/`compare` 残留（新书无 `aiCurrent` 时旧 answer 不清、compare 从不清）；
3. `/ai-history` 无 work 段返回全部书（sanguo+xiyouji 混合）。

**修复**：`compareHistory(state, hash, {work})` 加 work 过滤；`/ai-compare` 传 workId；`/ai-history` 无 work 回退默认书；`AIView` 切书无条件清 `answer/compare/openSource/question` + `workRef` 防竞态 + 对比卡片显示 `· work` + `openHistory` 拒绝非当前书条目。

**验证**：实测跨书 hash 查不到（models=0）、无 work 历史回退默认书；`_verify-p4-ai` 42→52 全过；门禁 27 PASS、selftest 99/99、selfcheck 673/0、probe 44/0。

**审核补漏**：无 work 段的 `/ai-compare?hash=<任意hash>` 会传 `work:''` 跳过过滤（实测可查任意书记录）——已改为回退默认书。

### 2026-12-16 · 对比阅读新增「AI 自答」模式（scope=free）

用户要求增加「由 AI 根据自己的理解回答」的选项。这是对「每条断言可核对」卖点的**有意识放宽**（[ADR-0049](adr/0049-ai-free-answer.md)）：新增第三个 scope 按钮 `AI 自答`，与 `仅当前书`/`全部作品` 并列。

**行为**：free 模式不检索片段、不因无片段拒答、system prompt 改为「凭自身知识回答，开头声明这是 AI 的理解不是原文摘录」、不采纳伪造 `[来源: id]`（`citedIds` 强制 `[]`）、userText 不含「## 资料片段」块；记录带 `scope:'free'`。

**诚实性**：回答区顶部橙色警示条「⚠ AI 自答（无原文出处）：以下内容是模型的理解…请自行核对原著」+ 底部「本模式不提供原文出处 —— 请勿当作考据引用」。

**改动**：`ai-llm.js`（systemPrompt free 分支 + askOnce 跳过 context）、`index.js`（ask-ai 路由/工具/ai-state 支持 free）、`ai-history.js`（记录 scope）、`client.js`（第三按钮 + 4 个 i18n + 警示条 CSS）。

**验证**：`_verify-p9-free.mjs` 31 项全过；实测 free 问无关问题 `ok=true scope="free" citedIds=[]`（LLM 被调用），book 同题 `no-context`；门禁 27 PASS、selftest 99/99、selfcheck 673/0、probe 44/0。

### 2026-12-16 · 显示模型思考过程（reasoning-delta）

用户问「能否显示思考过程？」。核实 DSH `llm.stream` 的 `StreamChunk` 含 `reasoning-delta`（`cordis_inspect` 实测），适配器 `dsh-llm-pi-ai/src/stream.ts` 确实产出——但插件 `consumeStream` 此前只处理 text-delta/usage/finish，思考内容被丢弃（[ADR-0050](adr/0050-reasoning-display.md)）。

**改动**（用户批准建议）：`consumeStream` 收 reasoning-delta → `reasoning`（上限 4000 字截断）；`askOnce` 返回 reasoning；`/ask-ai` 响应带 reasoning（**不写进 aiHistory**，避免记录膨胀）；/models 经 `resolveModelInfo` 暴露 `reasoning.efforts`；工具 schema 的 model 加 `reasoningEffort` 并透传；client 加思考强度下拉 + 可折叠思考面板（默认展开，标注「模型内部推理，非原文非结论」）。

**验证**：`_verify-p10-reasoning.mjs` 26 项全过；实测 mock LLM 产出 reasoning chunk → 路由返回 `reasoning="思考：先看资料片段…" citedIds=["sg-p01"] usage.reasoningTokens=4`，最新历史记录不含 reasoning；门禁 27 PASS、selftest 99/99、selfcheck 673/0、probe 44/0。

**审核补漏**：G21 报 3 处 ERROR——新增的 `find((m) => m.id === picked.model)` 里的局部变量 `m` 被按变量名抓成 models 响应字段读取；改名 `modelItem2` 后恢复。


### 2026-12-16 · AI 对比阅读素材厚度修复（六项）

用户审核反馈「效果很一般」。用真实记录+逐环节实测定位根因：**AI 拿到的素材太薄**——「关羽为什么离开曹操」数据里有完整答案，实际 context 只有 2 条 60 字 summary，details/relations/events/quotes/differences 全被丢弃，passages 匹配是死代码（英文 id），互指边被限额挤出（[ADR-0051](adr/0051-ai-material-depth.md)）。

**六项修复**（每项先方案后执行）：① 人物带 details+relations 边（执行中发现 pushRelations 先 seen.add 再 push 被同一 Set 拒收的真 bug）；② events/differences/quotes 高价值池；③ passages 两级匹配（id→中文名）；④ 互指边优先排序；⑤ 对比同模型保留 2 条+时间戳+lowDiff 提示；⑥ 检索片段透明化（details 折叠）。

**修复前后实测**：「关羽为什么离开曹操」175 字→841 字（含 4 段原文+6 条关系边）；「赤壁之战的经过」108 字→173 字事件含史源对照；「空城计的真相」拒答→229 字演义 vs 史书；互指边进 context。

**验证**：p4-ai 52/p9-free 31/p10 26 探针全过；门禁 27 PASS、selftest 99/99、selfcheck 673/0、probe 44/0。


### 2026-12-16 · 对比阅读历史删除（单条 + 清空本书）

用户问「为什么历史无法手动删除？」——P5 时有记录的推迟（ADR-0040），现在因「错误答案污染多轮记忆」价值上升，实施（[ADR-0052](adr/0052-history-delete.md)）。

**Host**：`POST /ai-history-delete/<work>`，body `{ id }` 删单条 / `{ clear:true }` 清空本书；只删当前 work（跨书禁止）；aiCurrent 按 questionHash 连带清理。为什么不是 HTTP DELETE：DSH WebRoute 无 method 字段。

**Client**：条目 hover 🗑 + 双击确认臂（首次变红显示确认文案再点才删）+ 「清空本书全部历史」按钮；删除后刷新历史、右栏按 questionHash 同步清理。顺手修复 P5 遗留：`aiEmptyHistory` 键从未定义（t() 回退显示 key），补上中英文案。

**验证**：`_verify-p11-delete.mjs` 20 项 + `_p11-runtime.mjs` 10 项运行时实测（子进程隔离，真实 9 条用户记录零污染）：删除/跨书禁止/缺参 400/清空本书全过。门禁 27 PASS、selftest 99/99、selfcheck 673/0、probe 44/0。

**踩坑记录**：探针脚手架按注册顺序命中路由，被 `/ai-history` 抢走 `/ai-history-delete`——DSH 真实语义是最长前缀优先，改后全过（同坑二踩，P9 的 /ask vs /ask-ai 同源）。


### 2026-12-16 · 每本书程序化 SVG 封面

用户问「能否给每本书找一个合适的封面？」——先做可行性分析（[ADR-0053](adr/0053-book-covers.md)），排除网络图片（泄露 IP/离线不可用）、公有领域插图（来源核对工作量大）、AI 生成（不可复现），选 **8 张程序化 SVG**（原创无版权、离线、可审查）。

**技术取舍**：DSH 支持 `require.asset()` 但内容修订版路径需构建工具生成（我们是**无构建手写 bundle**）；G12 会扫含 CJK 的字面量——封面必须**纯图形无文字**。最终用 **data URI 内联**在 client.js 的 `COVERS` 表（8 张共 9.5KB，无 CSP 外链问题）。

**改动**：client.js 加 COVERS + 书架卡片左侧 52×73 竖版缩略图（装饰性 alt=''）；catalog.js 8 本加 `cover` key（CONTENT 白名单，refresh 不覆盖）；/catalog 两分支透传 cover。

**验证**：`_verify-covers.mjs` 8 张全部结构合规（viewBox/尺寸/无 text/script/≥3 图形元素/无 CJK），生成浏览器预览 `progress/reports/covers-preview.html`；/catalog 实测 8 本 cover 正确；门禁 27 PASS、selftest 99/99、selfcheck 673/0、probe 44/0。

**限制**：真实浏览器视觉未验证（边界 23）——手绘观感、窄屏排版需用户确认。

------------

## 已完成

| 阶段 | 内容 | 验收证据 |
|---|---|---|
| **M0 契约** | `OS/CONTRACT-data.md`（五类史源）、`OS/CONTRACT-paradigm.md`（五范式）、`contract-fields.json`、`facts.json` | G1–G19 全部可跑 |
| **M1 母版** | `plugins/_template`：引擎工厂 + catalog + 计算层 + 势力全景 + 12 工具 / 22 路由 / 分级遮蔽 / 存档校验；`TEMPLATE-VERSION` 已盖章（13 骨架文件） | 实例 `selfcheck.mjs` 293 项通过；`probe.mjs` 44 项通过 |
| **OS 落地（v1.0）** | 12 条门禁 + `selftest` + `gen-claims` + `extract-contract` + 三个工具脚本 | 见 `releases/2026-11-29-os-v1.0.md` |
| **目录重构** | `OS/`（机制）/ `plugins/`（插件）/ `progress/`（过程）+ 根 `AGENTS.md` | 门禁全绿（路径改用 `plugin:<id>`） |
| **OS 自审（v1.1）** | 新增 G13 + V5；修 G2×G6 死锁；修 G9 硬编码；拆 V3→V3a/V3b | 门禁 13/13；selftest 34 项 |
| **client 模块形态修复（v1.2）** | 模板 `client.js` 原用 ESM `export function apply`，照模板装出的插件面板会全空白。已重写 + 新增 **G16** | 门禁 14 条；selftest 38 项 |
| **Host 工具形态修复（v1.3）** | 工具定义原用 `input:`，DSH 要 `parameters:` —— 装上去后每轮对话弹同一条错误。修 10 个工具 + 新增 **G17** | 门禁 15 条；`listTools` 正确解析 |
| **gdm 治理三件套** | `OS/GLOSSARY.md` / `OS/FEATURES.md` / `OS/REGISTERS.md` | V3a 0.23，V3b 0.93 |
| **🟢 面板内容可见性重写（v1.5）** | 面板从 4 个标签页扩到 9 个：概览 / 人物 / 关系 / 时间线 / **史源** / **议题** / 名句 / 名物 / 关卡。人物卡片可点开，渲染 `details`/`fate`/`tags`/`alias`/`relations`/`canon` 全部字段。空类别不显示空标签页。G12 加 i18n 资源块豁免（ADR-0011） | `run.mjs` 17/17、`selftest` 55/55、`selfcheck` 275/0、`probe` 44/0 |
| **🔴 集合化改造（v1.4）** | ① 引擎工厂化 `createEngine(data)`（38 例快照字节一致）② `catalog.js` + `data/<work>/` 懒加载 ③ 工具/路由系列化（10 工具、2 路由恒定）④ 书架 + 阅读器两级 UI ⑤ 包改名 `classics-atlas`、目录 `plugins/classics` ⑥ 加三国验证「只写数据」 | 见下方「集合化验收」 |
| **G19 实体解析一致性** | 缺陷族「入口不一致」第 6 次复发，且这次是「解析器写了但 kind 传单数导致静默失效」。新增门禁 + 统一 `resolveId` | golden/mutant 双 fixture；selftest 50 项 |
| **🟢 P0 面板接线（v1.6）** | 面板此前只调 2 条路由（引擎有 24 个入口、host 有 18 条 op 路由）。新增 4 组件接 6 条路由：搜索框 / SVG 图谱（可聚焦）/ 路径查找 / 行迹。标签页 9→13，DICT +22 键（zh/en 各 88）。**新增 G21**（面板字段契约） | onClick 4→9、onChange 0→4、输入框 0→1、下拉 0→3、SVG 0→1、调用路由 2→7 |
| **🟢 P1 计算层（v1.6）** | 新增 `compute.js`（纯函数零 I/O）：关系中心性（度 + Brandes 介数）/ 图谱指标 / 阵营边占比 / 史源构成 / 核对状态 / 关卡缺口 / 内容密度。新增 `/compute/<work>` 路由 + `classics_compute` 工具 + 分析标签页 | 门禁 19 条 PASS、selftest 61 项、selfcheck 293 项、图算法对拍 24/24、分析页字段契约 27/27 |

### P1 计算层：三项承诺的实测结论（2026-12-02 已更正一项）

AGENTS.md 写的是「妖怪存活率 / 座次回归 / 判词-命运映射」。

| 计算 | 当时判断 | 现状 | 结论 |
|---|---|---|---|
| 妖怪存活率 | 4 个妖怪、2 个 fate 为空 → 样本不足 | **31 个妖魔、分母 29、fate 100% 齐全，并新增 `outcome` 结构化字段** | ✅ **已兑现 65.5%** |
| 座次回归 | 两作品都无座次表 | 仍未建 | ✗ 仍拒绝 |
| 判词-命运映射 | 红楼未开工 | 15 条判词全部结构化，覆盖正册十二钗 12/12 + 香菱 + 晴雯 + 袭人 | ✅ **已兑现**（ADR-0023） |

> **ADR-0013 对存活率的归因是错的**：写的是「样本不足」，实际根因是**缺数据通路**——
> `levels` 没有 `demons`、`characters` 没有 `level`，两边根本不连；且结局只在自由文本 `fate` 里，
> 正则猜会猜错（白骨精「现白骨而死」被判成「其他」）。
> 补字段 + 新增 G23 后已可算，见 [ADR-0015](adr/0015-demon-outcome-and-survival-rate.md)。
>
> **教训**：把「算不出来」一律归因为「数据不足」会掩盖真正原因。先分清是缺数据还是缺通路。

实测输出（西游记）：

```
【xiyouji】本作品已收录的 64 位人物子图
  孙悟空  度 40  介数 1257.4      唐僧  度 25  介数 540.1
图谱：64 节点 / 130 边，密度 0.064，平均路径 1.67，直径 3，连通分量 1
阵营边：内 40 / 跨 90（内占比 31%）
史源：canon 覆盖 100%，edition 覆盖 99%
核对：212/230（92%），未核 18 条
关卡：81/81 关，缺口 0，完成度 100%
```

### 集合化验收（关键数字）

| 判据 | 结果 |
|---|---|
| 工具数（加书前后） | **12 → 12**（恒定，每工具带 `work` 参数） |
| 路由数（加书前后） | **22 → 22**（1 条 `exact` 书架 + 21 条 `prefix` 操作 `/<op>/<work>`） |
| 加三国改动的代码行 | **0**（只写 `data/sanguo/` 六个文件 + catalog 加 12 行） |
| 跨书隔离 | 三国查「孙悟空」→「这套数据里没有这条」；三国 `levels` →「本作品没有关卡序列」 |
| 引擎回归 | 38 例快照**字节一致** |
| 实例自检 | 293 项通过 / 0 失败 |
| 运行时验证 | `classics_*` 12 个工具已注册；21 条操作路由逐条实测可用；`classics_ask/detail(glossary)/graph/journey/compute/faction` 实测可用 |

## 进行中（WIP = 0）

**西游记内容审核已执行完毕**（2026-12-12）。原「81 难补齐」WIP 已于 2026-12-02 完成（81/81）。

本次按审核建议顺序补齐（详见 [西游记内容审核-20261212.md](reports/西游记内容审核-20261212.md)）：

| 项 | 改前 | 改后 |
|---|---|---|
| DIFFERENCES | 0 | **8** |
| THEMES | 0 | **4** |
| 原文自相矛盾（verbatim&&!verified） | 7 | **0** |
| kind 混入势力值「妖魔」 | 10 条 | **0** |
| 事件 place / cause | 0 / 0 | **14 / 9** |
| 地点 coords | 0 | **4**（仅现实可考者） |
| 事件双轨重复 | 30（约 20 组） | **26** |
| 重复 demons 键 / beat 无 eventId | 4 / 4 | **0 / 0** |
| 人物缺 fate | 8 | **0（64/64）** |

**验证**：门禁 27 条 PASS、自证 99/99、selfcheck 673/0、probe 44/0、CLAIMS 机生成。

**注意（环境限制）**：DSH 进程内的 ES 模块缓存不会重载已 import 的数据，
因此 `classics_*` 工具与面板仍显示改动前的数据（如 30 条事件、无议题），
**需重启 DSH / 重新加载插件后才与文件一致**。文件本身已是正确状态（已用 node 直接 import 验证）。

**未完成**：原文逐字核对（联网端点 404，未凭印象标 verified）；视觉真机验证（边界 23）。

**第二轮自我复核抓到 3 个自己引入的问题**（已修，详见报告「〇之二」）：
① 2 处事件 `cause` 因果倒置（G4 只判可解析、不判方向）→ 已修 + 新增 `_verify-cause-direction.mjs`；
② THEMES 里「可复算」表述强于实际（无 `background` 结构化字段）→ 已改措辞；
③ 8 条新 DIFFERENCES 中 5 条未经核验就标 `verified:true` → 全部降为 false（现 0/8 true）。
代价：西游未核率 9.4%→12.0%，仍远低于 35% 基线。

**第三轮：`scene` 字段补齐（P2 剩余项）**（详见报告「〇之三」）：
81 关 `scene` 从地名标签（72/81 不足 8 字、中位 4 字）重写为镜头画面，平均 19 字。
第一版写成 `desc` 的换说法（字面不同、语义全同），自检用「字面包含」判 0 重复因而漏掉；
第二版按「画面/经过/意义」三分重写。新增 `_verify-level-fields.mjs`（4 项），
用二元组重合率抓复述，mutant 验证：第一版 0.53 判红、第二版 0.13 通过。

**第四轮：补完 scene 却发现没人看得见**（详见报告「〇之四」）：
关卡页原来只渲染 `order`/`title`/`desc` —— **81 条画面、81 条 insight、40 关妖魔关联
用户一个字都看不到**（边界 49）。已补渲染（走母版：改 `_template/client.js` →
`stamp-template` → `refresh-work --all`；第一次直接改实例被 G1 当场拦住）。
新增 `_verify-iter-fields.mjs` 覆盖 G21 的真实盲区（它只查 `data.*`，不查
`levels.map((l) => l.xxx)` 的迭代变量；mutant `l.sceneBOGUS` G21 PASS、本探针 FAIL）。
该探针写了三版：第一版上百条误报、第二版变量串味、第三版就近匹配后 0 误报。

## 待启动（2026-12-05 实测校正）

> 原表多处已过时，本表按实测数据重写。标注「✅ 已完成」的项不再待启动。
> 2026-12-28 补：金瓶梅已开工（见上文），占位书尚余 4 部（山海经 / 水浒传 / 聊斋志异 / 儒林外史）。

| 项 | 阶段 | 估工 | 说明 |
|---|---|---|---|
| 视觉/暗色/窄屏验证 | M2 | 0.5 人日 | `probe.mjs` 只做结构检查，20 个标签页 / SVG 图谱 / 新增的测验与对照交互未在真实浏览器逐项看过。用户 2026-12-03 反馈「视觉目前还可以」，此项降为低优先 |
| CI | M4 | 0.3 人日 | `.github/workflows` **不存在**（2026-12-05 核实）。GitHub Actions 三 job：Node 门禁 + 实例自检 + 打包预检 |
| G7 转 `enforce` | M3 | 0.2 人日 | 门禁已支持 enforce 模式（实测），但本系列作品仍用 `report`。需要历史基线值才能判「不上升」 |
| 语义分裂主动检测门禁 | M3 | 0.5 人日 | 边界 47/50 两次复发都没有门禁主动发现。需要一条门禁扫「同名字段跨作品解析到不同类别的比例」（未做） |
| ~~红楼梦开工~~ | — | — | ✅ **已完成**（2026-12-03）：50 人、`relation-community` 范式、多底本分支（庚辰/甲戌/程甲/程乙）已实测，ADR-0023/0026/0027 |
| ~~81 难补齐~~ | — | — | ✅ **已完成**：81/81，G24 守护序列，`_verify-81.mjs` 可复跑 |
| ~~三国核心圈扩充~~ | — | — | ✅ **已完成**：120 人进图谱（G5 上限 150），实测有关系 120 |
| ~~T7 四项计算扩展~~ | — | — | ✅ **已完成**：factionTimeline / factionMatrix / characterSpans / canonDivergence 均已在 `compute.js` 实现 |
| ~~P0–P3 功能改进~~ | — | — | ✅ **已完成**（2026-12-03）：语义分裂修复 / 导读 / 测验 / compute 交互 / 史源对照 |

**当前真正待启动的只有 4 项**：CI、G7 转 enforce、语义分裂主动检测门禁、视觉逐项验证。

## 2026-12-09 · 事故修复：P8 白屏（hooks 顺序违规）

**现象**：用户报告插件打不开，重启无效。

**根因**：P8 第6项 URL hash 的两个 useEffect 被我写在 Reader「骨架屏提前
return」之后。首次渲染 data=null 走骨架屏 return → hook 不执行(N)；
数据到达后 hook 执行(N+2) → React 抛 "Rendered more hooks than during
the previous render" → 面板白屏。重启无效因为是代码词法位置错误。

**盲区**：门禁26条/自证92/selfcheck694/probe44 全绿却漏掉——它们都是静态
文本检查，不渲染组件。这是边界55（白屏靠词法作用域分析定位）的同类：
门禁擅长判「有没有」，不擅长判「运行时顺序对不对」。

**修复**：① 两个 effect 移到骨架屏/error 提前 return 之前（母版+刷新实例），
Reader 30 个 hook 现全在首个提前 return 之前；② 新增 _verify-hooks-order.mjs
静态扫描「顶层 return 后是否还有 hook」，判定口径只认组件体缩进层的 return
（避开 useState 初始化回调内的 return），覆盖母版+实例。

**验证**：门禁26 PASS、自证92、selfcheck694、probe44、compute 全绿；
30 个探针全 exit=0（含 hooks 顺序）；边界 1–58 连续。详见 ADR-0044。

**第二轮修复（同日，用户仍白屏）**：第一轮只挪了 hook，漏看它引用的
`const tabIds = TABS.map()` 在原地——TABS 定义在下方（有数据才执行的分支后），
首次渲染处于 TDZ → ReferenceError "Cannot access 'TABS' before initialization" → 白屏。
真正修法：hash 逻辑彻底不依赖组件内 TABS，新增模块级 HASH_TAB_IDS/HASH_DRAWER_KINDS
常量（Reader 之前定义），effect 改用它们；删除 tabIds。
新增 _verify-reader-runtime.mjs（TDZ+hook 风险）与 _runtime-smoke.mjs（真正执行
client.js：模拟 __ModuleLoader__ + React stub，调 factory/apply，实调 Reader 骨架屏首帧，
核对两帧 hook 数一致）——不再是文本匹配。
**验证**：门禁26 PASS、自证92、selfcheck694、probe44、compute 全绿；
31 个 _verify 探针 + runtime-smoke 全通过；边界 1–58 连续。详见 ADR-0044（已补第二轮）。

**限制**：P8 六项观感仍需浏览器确认（边界23）；hooks 探针是静态+Node stub，
非真实浏览器；本轮教训——修运行时缺陷必须沿依赖链核对所有被引用变量的初始化位置。
**限制**：P8 六项观感仍需浏览器确认（边界23）；hooks 探针只抓这一种形态，
彻底解法是 stub React 渲染 + hook 计数跨渲染比对（三体做法），未做。
再次证明静态全绿 ≠ 运行时不炸。

---
## 2026-12-09 · P8 吸收三体/中土六项 UI 模式

**触发**：用户对比两插件后指出「tab 都带图标」「时间线有时间轴」，要求深研还能吸收什么。

**调研**：两子代理分别只读深挖三体(client 260KB)/中土(client 124KB+journey 90KB)，
主代理核实用户点名两项并交叉验证。纠正一处子代理判断：spoiler/storage
「有骨架没接线」不是缺陷——名著遮蔽有意默认关闭（facts spoiler.enabled=false）。

**确认母版已领先不可回退**：prefers-reduced-motion 11(三体0/中土0)、
focus-visible 23(三体1)、骨架屏(三体无)、tab ARIA(中土无)。只吸收呈现层。

**六项实现**（纯 client，host 零改动）：
① 时间轴竖轨（CSS 伪元素，零 JS；关键事件用已有相对算法，不抄三体 importance>=3）；
② tab 图标+四分组（emoji 拼 label；分组标签是 span 非按钮；保留母版 tablist/aria-selected）；
③ 每页导语 KICKERS 映射表（20 tab 中英，单点修改）；
④ 搜索 / 与 Ctrl+K + seqRef 请求序号防乱序；
⑤ 抽屉焦点归还（关闭回原元素）；
⑥ URL hash 分享（纯函数编解码 + 三层白名单校验，外来链接不能搞崩面板）。

**验证**：门禁26 PASS、自证92、selfcheck694、probe44、compute 全绿；
新增 _verify-p8.mjs（42项，含防回退检查）；29 个探针全 exit=0；边界 1–58 连续。
详见 ADR-0043。

**未采纳**：spoiler 接线（有意关闭）、化身玩法（内容成本极高）、复制 Markdown、
动态 viewBox（需 DOM 测量，边界23）、服务端参数钳制（compute 纯计算风险低）。

**待浏览器确认**（边界23）：分组折行、竖轨圆点位置、导语排版、hash 分享表现。

---
## 2026-12-09 · P7 图谱 tab 显示对齐三体

**触发**：用户发现「图谱 tab 分类是英文单词」「大小/信息展示与三体有差别」。

**诊断**：英文分类是数据层 RELATION_TYPES 的英文 id（family/rival…），图例
直接渲染 e.type 没做映射；三体用带 label+color 的对象显示中文 typeLabel。
与三体差异：我们容器无固定高度（图被压成带）、三国 120 节点密度是三体 2×、
多数节点匿名、类型英文——交互不弱，是呈现层落后。

**修复三项**（用户批准全部做）：① 加 12 个 reltype_* i18n 键，图例显示中文+
数量，title 留英文 id，筛选仍按原始 id（G8 零改动）；② 容器固定 540px（窄屏
420px），SVG height:100%（对齐三体 L839）；③ 新增悬停信息卡 hoverCard（工厂
顶层函数，名字/势力/关系数/前4条关系，全部 t() 注入，pointer-events:none +
aria-live）。有意不做动态 viewBox（需 DOM 测量，边界23 禁止模拟验证）。

**验证**：门禁26条 PASS、自证92、selfcheck694、probe44、compute 全绿；
新增 _verify-p7.mjs（19项）；28 个探针全 exit=0；边界 1–58 连续。详见 ADR-0042。

**P7 修订（同日）**：用户反馈「下方空白太多」——固定 540px 正是三体 L2697
注释警告的同款坑（viewBox 1.61 在窄面板图高仅 248–403px，钉死 540 留白 137–292px）。
改为自适应：去固定高度、SVG `height:auto` + `min-height:260px`，零空白。
教训：三体 540px 配的是极宽 stage+动态 viewBox，抄数字不抄机制必踩坑
（与边界54 照搬阈值失效同源）。探针 _verify-p7.mjs 同步更新（边界52）。

**待用户浏览器确认**：自适应高度观感、hover 卡位置（边界23）。
节点标签仍只 r≥10/悬停显示（120节点全开糊一片是有意取舍），靠悬停卡补偿。

---
## 2026-12-07 · P6 AI 跨书检索（对比阅读）

**触发**：用户问「AI 对话是否限定当前插件数据？」→ 确认限定三层（检索/提示/拒答）
后，选择扩展方案 A：跨书检索（不引入自由聊天，P4 边界不变）。

**实现**：顶栏新增 [仅当前书]/[全部作品] 开关（aiScope 持久化）；跨书时每书
配额 4 条、交错合并（实测「当前书优先填满 12」会让另一本一条都进不来，
对比退化）；复合问句检索三措施——连接词拆段 + 中文反向匹配（searchAll 方向
判「问题⊂实体名」，「孙悟空谁更厉害」永不命中，改为扫 bundle 实体名⊂问题）
+ push 配额检查。引用 chip 与抽屉带书名；systemPrompt 跨书模式加对照规则；
记录带 scope；响应带 searchedBooks/failedBooks。

**实测**：「关羽和孙悟空谁更厉害」从拒答/仅三国 → 三国+西游各命中；
"刘备与唐僧" 同上；"关羽"无误带他书。

**验证**：门禁26条 PASS、自证92、selfcheck694、probe44；新增 _verify-p6.mjs
（26项）；27 个探针全 exit=0；边界 1–58 连续。详见 ADR-0041。

**限制**：12 条上限每书 4 条（多书时深度受限，未做相关度动态分配）；
反向匹配不覆盖事件标题；引用仍可能编造 id（正则提取，P4 已知边界）；
新增范围开关视觉未验证（边界23 待用户确认）。

---
## 2026-12-07 · P5 AI 问答布局重排（用户提议）

**提议**：参考观妄「上方模型、下方左记录右内容」。先核实参考对象：观妄实为两个
tab（分析=左表单/右报告，追踪=左记录/右报告），用户建议是合成一屏，更合适，采纳。

**布局**：顶栏=模型 chip+输入+提问（flex-wrap）；下方左历史轨 240px（问题 2 行
截断+模型+日期，data-active 高亮，内部滚动）+ 右内容区（答案/引用/对比，空态
引导）。窄屏 760px 堆叠。历史从 12 条提到 30 条。

**关键取舍**：不用观妄的 height:100% 全高链（我们面板是整页滚动，会踩观妄
L369 注释记载的「100% of auto 被裁掉」坑），改 max-height:min(560px,70vh)+内滚。
纯 client 改动（AIView+CSS），host 零改动。两处有意分歧经用户批准：输入放
顶栏不放左栏；历史删除本轮不做（需动 host，留待下轮）。

**验证**：门禁26条 PASS、自证92、selfcheck694、probe44；_verify-p4d.mjs 更新
（边界52，28→30 项）；26 个探针全 exit=0；边界 1–58 连续。详见 ADR-0040。
**待用户浏览器确认**：内滚与高亮观感（边界23 未消）；max-height 值可调。

---
## 2026-12-07 · P4-d AI 问答差距补齐

**触发**：用户报告「AI 对话与观妄有差距 / 历史沟通没有记录」。
实测记录在盘上（3 条），感知来源是 UI 差距 + 三个真缺陷，诊断报告逐条给出证据。

**修复 7 项**：① 兜底硬塞无关段落删除（诚实性——问「三国有哪些游戏」曾被塞
5 段原文还"引用"了 sg-p01/03/05），无相关片段一律拒答 no-context；
② 回答持久化 aiCurrent（切 tab 不丢）；③ 历史行可展开（60 字预览+回填）；
④ 多轮记忆（最近 3 轮 QA 附进 context，记录带 turn）；
⑤ usage 收集（consumeStream 之前丢弃 usage chunk）；
⑥ engineVersion 读真实 package.json（0.1.0），替代硬编码 '1'；
⑦ ai-state 写失败显示提示条（去静默）。

**环境坑（未修，登记）**：GUI 宿主不设 DSH_PROFILE_DIR → 写 ~/.dsh/classics-atlas；
agent 会话设了 → 指 profiles/desktop/。两套进程读写不同文件。GUI 自写自读一致，暂不改。

**验证**：门禁26条 PASS、自证92、selfcheck694、probe44、compute 全绿；
新增 _verify-p4d.mjs（28项）；26 个探针全 exit=0；边界 1–58 连续。详见 ADR-0039。

---
## 2026-12-07 · P4 AI 问答（Host + Client，已完成）

**用户接受两条边界后启动**：带原文出处的问答 + 引用无法 100% 机检。
核心价值是**跨模型对比阅读**：同一问题换模型，对比各自引用了哪些原文。

**已做**：三模块（ai-store/ai-history/ai-llm）+ 5 路由 + classics_ask_ai 工具。
模块级共享 store（观妄双实例坑）；wrapJson 支持 POST（wrapHandler 只 GET/HEAD）；
工具与路由共用 askOnce/collectSources（G8 同源）。

**subagent 复核纠正了我 5 处接入错误**：tools 块不能分两个、wrapHandler 不收 POST、
webCtx.get 必须 ?.、不新增 engine 导出（G8）、不申请豁免而是加工具。
另更正前一份分析的错误——观妄**确实有**插件内模型选择器（我误读了早期注释）。

**踩坑**：新模块没进 SKELETON → refresh 不复制 → G20 报模块找不到（边界58）。

**验证**：门禁26条 PASS、自证92、selfcheck694、probe44、compute 全绿；
apply() 实测工具16/路由30/schema 正确；边界 1–58。

**P4-b/c（本次）**：Client「对比阅读」tab——模型选择（折叠行，存插件 state 不改 DSH 全局）、
带出处问答（引用 chip 可点开原文抽屉）、跨模型对比（citationDiff 看谁引了谁没引）、历史列表。
两个修正：questionHash 服务端返回（客户端 FNV 与 sha256 不对齐）；引用格式字面量走 t()（G12）。

**G21 教训**：登记 COMPONENT_READS.AIView 后立刻报 21 个 ERROR——全是变量名串味
（m 既是响应又是正则/模型项）。分三轮重命名局部变量后 G21 真正覆盖 AIView，自证 92。
门禁「通过」可能是「没检查到」——主动登记暴露的假失败比沉默通过有价值。

**验证**：门禁26条 PASS、自证92、selfcheck694、probe44、compute 全绿；
新增 _verify-p4-ai.mjs（42项）；全部探针 exit=0；边界 1–58 连续。

**P4 限制**：引用无法 100% 机检（citedIds 是正则提取）；视觉未验证（边界23）；
未接真实 LLM 实测（本会话只能做结构+纯函数验证）；历史 FIFO 100 条。

**P4 全部完成**。详见 ADR-0037 / 0038。

---
## 2026-12-07 · P3 本地笔记落盘

**核心差异**：笔记锚定**实体 id**（`character:guan-yu`），不是页码——
跟着实体走，换版本不丢。这是相对微信读书笔记的结构性优势。

**实现**：`jcp:notes` 存 localStorage，复用 readPrefJSON/writePrefJSON；
空内容=删除；人物抽屉加 NoteBox（textarea + 保存/删除）；
Reader 顶部「导出笔记 (N)」按钮 → Blob + detached anchor → JSON 下载。
不做云同步/账号/社交（边界27）。

**踩坑**：① G12 FAIL×3——模块级 exportNotes 没有 t，中文说明改由调用方传参；
② selfcheck/probe 抓到写 DOM——改 detached anchor 后**注释里的 document.body 仍命中**
字面量检查（边界57）；③ 边界52 第三次复发——charDetail 加 workId，三个旧探针假失败。

**验证**：门禁26条 PASS、自证92、selfcheck694、probe44、compute 全绿；
新增 `_verify-p3-notes.mjs`（33项，含存储逻辑实测）；全部专项探针绿；边界 1–57 连续。

**限制**：只有人物抽屉有笔记入口（差异卡/关卡卡未接）；只存本机；
手动保存非自动；视觉仍未验证（边界23）。详见 ADR-0036。

**P4 ask 接 LLM 已明确暂缓**：触碰「不做开放式 LLM 生成」红线，
且「强制带出处」无法机检——详见审核报告。

---
## 2026-12-07 · P1 缺陷修复 + P2 原文段落锚点

**来源**：功能审核报告 AUDIT-plugin-functionality-2026-12-07。

**P1（已提交 c5b8540）**：修 4 个确认缺陷——
① quiz 答案长度泄露（修前 75%/75%/92%，修后 33%/17%/8%）；
② `export const compute` 缺失（边界49第8次，导出 24→26）；
③ noMatch 文案 8 页共用「没有匹配的人物」→ 按页拆分；
④ canonDivergence 注释说 media（该字段已删）。

**P2（本次）**：原文段落锚点。三本各 15 段，`entities` 关联人物，
人物抽屉显示「原文出处」。契约加 passages，G4/G28 登记，
新路由 `/passages` + 新工具 `classics_passages`。
踩坑：G8 第一次拦住真实缺陷（路由有、工具无）；
改 charDetail 签名后两个旧探针假失败（边界52复发，已修探针）。

**诚实边界**：原文未经电子底本逐字 diff，未核对段落标 `verified:false`
并在面板显示（西游 12/15、三国 8/15、红楼 2/15，2026-12-19 实测校正）。不做全文阅读器。
图谱抽屉无原文块（避免异步复杂度）。视觉仍未验证（边界23）。

**验证**：门禁 26 条 PASS、自证 92、selfcheck 694、probe 44、compute 全绿；
新增 `_verify-p1-fixes.mjs`（21项）+ `_verify-p2-passages.mjs`（55项），
全部专项探针绿；边界 1–56 连续。

**下一步**：P3 本地笔记落盘（localStorage + 实体锚定 + 导出 JSON）。
P4 ask 接 LLM 暂缓（触碰「不做开放式生成」红线，见审核报告）。

---
## 2026-12-07 · Reader 白屏已修复（作用域 bug）

**根因**：differences 分支引用 `diffPick`，但它只定义在兄弟组件 AnalysisView 内 →
`ReferenceError` → 整页白屏。同类两处：`charDetail` 被 GraphView 越界调用；
`factions` 从未传给 GraphView。三个 bug 都来自 12-03，**不是昨晚 P0a/P1/P2**。

**定位**：我写的十几个 mini-React 模拟全过（官方禁止模拟替代浏览器，所以无效）。
独立 subagent bug-hunter 做词法作用域分析，直接抓到 3 个确定 bug。

**修复**（母版 → stamp → refresh）：diffPick state 移进 Reader；charDetail 提升到
factory 顶层并把依赖改为参数（传 chars 而非 charName，因 GraphView 没有后者）；
Reader 调用 GraphView 补传 factions。安装目录是 Junction，改工作目录即生效。

**验证**：门禁 26 条 PASS、自证 92、selfcheck 694、probe 44、verify-compute 全绿；
新增 `_verify-scope.mjs`（31 项，作用域回归）与 `_verify-whitescreen-fix.mjs`（7 项）全过。

**仍未真实浏览器验证**（官方规范）：需用户刷新 GUI 确认。若仍白屏请提供 F12 红色报错。
详见 [ADR-0034](adr/0034-reader-whitescreen-scope.md)。

---
## 2026-12-07 · 未解决：Reader 点书白屏（待用户提供控制台错误）【已由上一节修复】

**症状**：书架正常显示，点书进入阅读器白屏。用户确认在昨晚 P0a/P1/P2 改动后出现。

**已排除（有证据）**：工作树干净、安装副本 MD5 == 工作目录；26 门禁 / 92 自证 /
694 selfcheck / 44 probe 全绿；client.js 模块外壳+factory 加载正常；Host 14 工具、24 路由
实际调用正常；/catalog、/bundle 真实 handler 正常；书架正常本身证明 client 加载链路好的。

**唯一运行时异常信号**：live 检查中 main slot 里 classics-atlas 是唯一 active:false
（其余 12 个面板全 true），sidebar 图标 active:true。但 active 语义未确认，不能当结论。

**关键局限**：DSH 官方验证文档明确禁止用模拟 React/DOM 替代真实浏览器验证。
本轮做的所有渲染模拟（含 hook 顺序、真实 bundle/graph 数据）全过——恰恰说明模拟
覆盖不到真实故障点。无法在此环境打开浏览器看控制台。

**下一步（必须）**：请用户在 GUI 按 F12 看 Console，点书复现，提供红色报错
（找 `slot entry crashed in 'main'` / `Rendered more hooks...` / `Cannot read properties...`
/ 指向 TimelineView/GraphView/Reader 的堆栈），拿到后可直接定位。
备选：给 Reader 加 ErrorBoundary（崩溃时显示具体错误而非整页白屏）；
或按提交 e265636/d8d1c8a/421452b 二分回滚定位。两者都是改代码，未拿到错误前不动手。

**关机前状态**：工作树干净、全部门禁与探针绿；白屏缺陷未修复，等待用户控制台证据。

---
## 2026-12-06 · 对比三体补齐：时间线 / 图谱 / 因果链

**触发**：用户要求「继续审核 OS；对比三体宇宙，分析时间线、人物关系、故事逻辑的改进点」。

**先实测再动手**，关键词密度：时间线 85 vs 37、关系筛选 1 vs 0、事件因果 10 vs 1、剧透门控 255 vs 0。
剧透门控差距是定位差异（名著公有领域，核心是史源分层），**明确不补**；
播放动画/年代跳转是三体模拟器专属，名著事件离散，硬做无意义。

**P0a 时间线可筛选**：三体用 importance>=3，照搬会失效——
三国 59/60、红楼 24/24 都≥3（筛不掉），中位数阈值在三国/红楼又得 0 条（全筛掉）。
改用相对算法（降序取前 1/3），三本都稳定 33%。**这是「合法但不正确」第七次**：
阈值合法、代码对，但语义静默失效。边界 54。

**P1 图谱关系类型筛选**：RELATION_TYPES 导出三本各异（12/12/**0**），不能依赖导出，
从 graph.edges 实际数据收集（西游153边12类/三国352边9类/红楼173边8类）。
多选 chip，全图+聚焦两形态都支持，筛完清孤立节点。踩坑：G12 因硬编码「无类型」FAIL×3（边界46）。

**P2 事件因果链（三国试点）**：只取 desc 明示或演义公认的因果，**不凑数**。
12/60 条事件加 cause 字段，契约 + G4 + G28 + selftest mutant 同步。
事件卡显示「前因」chip 可点击聚焦，并标注「因果来自原著叙事，不是史书定论」。
探针第一版只查后果侧 desc，把 5 条真因果误判（因果词写在张飞遇害的前因侧）→ 探针 bug，两侧都查。

**验证**：门禁 26 条全绿、自证 91→**92**、selfcheck 694、probe 44、verify-compute 全绿、
P0a 探针 21 / P1 探针 20 / P2 探针 17（均新建），其余专项全绿，边界 1–54 连续

**限制**：因果只做三国 12/60（试点）；因果是解读不是考据；不做播放/跳年/剧透门控；视觉仍未验证。

---
## 2026-12-05 · G28：语义唯一性门禁 + 第三次语义分裂

**触发**：OS 审核时发现边界 47/50 记的「主动检测未做」仍是欠账。

**先写探测证明门禁该存在，探测直接抓到活缺陷**：

| 书 | themes.related 指向 |
|---|---|
| 三国 | 人物 id（8 处：关羽/刘备/曹操…） |
| 红楼 | **议题 id**（8 处：t-qing/t-nvxing，议题互链图） |

UI 把两类 id 一律当人物渲染 —— 红楼点开议题关联是**空抽屉**。
这是第三次分裂（前两次：glossary.related、differences），G2/G4 依旧全绿。

**G28**：声明「引用字段→期望实体类别」表，逐 enforce 作品统计落点，跨作品不一致即 ERROR。
跳过 advisory（边界5）、忽略 id 跨类别复用（边界6）与悬空（G4 职责）。

**门禁自身第一次跑暴露两个缺陷**：① 返回 `{errors,warnings}` 不符合 run.mjs 数组契约；
② advisory 合法 id 复用造成 5 个假阳性。已修。**门禁自己也需要 golden+mutant 验证**。

**顺手修 G4**：它第 77–81 行还在检查边界 47 就删掉的 `glossary[].related` —— 守门人盯着旧门。

**验证**：门禁 25→**26** 全绿、自证 86→**91**、selfcheck 694、probe 44、verify-compute 全绿、
专项探针 概念36（从34+2）/ 导读43 / 测验30 / P2 19 / P3 23 / 红楼35 全绿、边界 1–53 连续

**限制**：G28 只覆盖 11 个已知字段（新字段不登记就看不到，与 G4 同弱点）；
只判跨作品不一致（全都错不报）；advisory 跳过；视觉仍未验证。

---
## 2026-12-03 · P3：史源对照页

**触发**：P0→P1→P2→P3 规划。P3 =「项目独有的差异化卖点」。

**为什么差异化**：三体/中土的核心是剧透门控，本系列的核心是史源分层。
这是唯一一个那两个插件没有、我们有的维度——但之前只是一张只读列表。

**数据地基（P0 的直接受益者）**

| 书 | 条数 | 对照类型 |
|---|---:|---|
| 三国 | 30 | 演义↔三国志 ×29，演义↔史书 ×1 |
| 红楼 | 8 | 脂本↔程本 ×8 |
| 西游 | 0 | 不显示这个 tab |

38 条全部有 labelA/versionA/labelB/versionB/impact/canon，无缺、无旧字段残留。
**这是 P0 修好字段后才能放心做的**——原来 screen 装的是史书/程本，UI 照字面渲染成「影视」就会说谎。

**改法**：复用辩论交互但不照搬

- themes 辩论：选立场 → 显示反方最强说法
- 史源对照：选你信哪一侧 → 显示另一侧 + impact（差异为什么重要）
- 选择不保存（与导读/测验一致）：此刻的判断，不是收藏
- 新开 diffPick 状态，独立于 stancePick

**验证**：门禁 25 PASS（V3a 0.08 / V3b 0.39）、自证 88、selfcheck 694、probe 44、verify-compute 全绿、P3 探针 **23 项**（新建）

P3 探针额外确认：不读旧字段 book/screen/media（P0 修复没被回退）、diffPick 独立、选择不落地、4 组 i18n 中英各一处。

**限制**：选择无统计意义（不汇总，边界28同理）；只有两侧无三源对照（边界33）；
impact 是解读不是原文（边界48）；视觉仍未验证。

**P0→P1→P2→P3 全部完成，待最终整体回归审核。**

---
## 2026-12-03 · P2：让 compute 可拨弄

**触发**：P0→P1→P2→P3 规划。P2 =「把 16 个已算好的能力变成体验」。

**诊断**：AnalysisView 读 11 个 compute 字段，但 `onClick=0`、`useState=2`（只有 data/err）。
所有计算结果摊成文字和条形图，**一个都不能点、不能切**。

更浪费的一处：`centrality` 里已经算好了两套排名（度中心性 + betweennessAll 介数中心性），
面板只显示度中心性，把介数当小字附注带过。

**改法（三处，只动面板）**

1. 排名可切换：度 ↔ 介数，切的是展示顺序，不是重新计算
2. 排名人名可点开抽屉（复用现成 setDrawer，父组件传 onOpen）
3. 活跃跨度人名可点（同一机制）

不改数据、不改契约、不加路由 —— `/compute` 已返回全部字段，G21/G8 天然满足；无新 engine 入口（边界 49 不适用）。

**探针确认切换不是假的**：度前 8 与介数前 8 重合度 西游 6/8、三国 5/8、红楼 7/8 —— 确实不同。
三国重合最低：曹操度第 1、介数也第 1，但「谁关系多」与「谁连接不同圈子」排名差异明显。

**验证**：门禁 25 PASS（V3a 0.08 / V3b 0.39）、自证 88、selfcheck 694、probe 44、verify-compute 全绿、P2 探针 **19 项**（新建）
P2 探针额外确认 G21 字段真实性：AnalysisView 读的 11 个字段都在 /compute 中。

**限制**：切换只覆盖中心性一个块（其余 10 块仍静态）；点开的是人物抽屉而非「他在图中的位置」；
介数只取前 8 展示；视觉仍未验证。

**下一步**：P3 史源对照（P0 已备好干净地基）→ 最终整体回归

---
## 2026-12-03 · P1 测验：确定性四选一

**触发**：P0→P1→P2→P3 规划。P1 = 最大的「玩」缺口，纯自动生成。

**素材实测**（每本书 12 题）

| 题型 | 西游 | 三国 | 红楼 | 来源 |
|---|---:|---:|---:|---|
| 势力归属 | 4 | 4 | 4 | faction → faction name |
| 术语释义 | 4 | 4 | 4 | glossary.definition |
| 结局判断 | 4 | 0 | 0 | outcome（只有西游有） |
| 史源对照 | 0 | 4 | 4 | **P0 刚修好的 labelA/versionA/B** |

**四个设计决定**

1. **确定性生成，不随机** —— 随机题无法写进文档、无法复现 bug
2. **答案位置轮转**（0,1,2,3…）—— 探针抓到原来恒为位置 0，用户第三次就会猜到
3. **每题显示 evidence** —— 让测验成为「读懂没有」的检验，不是背选择题
4. **进度不落地** —— 与导读一致，会话内计数，刷新即重置

**探针抓到 8 个问题，3 个真 bug + 1 个探针 metric 错**

- 真 bug：答案位置全 0 → 位置轮转
- 真 bug：evidence 只写 `faction=pilgrim`，选项写「取经人」→ 读者对不上 → evidence 带人名
- 真 bug（轻度）：史源题答案恒为最长 → 选项统一截断 28 字
- 探针错：短标签用比例判长度失衡（3字 vs 2字 = 33% 恒失衡），2/3 字视觉上无从判断 → 改绝对字差

修后 **30 项全过**。

**边界 49 四处检查全做到**：内部函数 / createEngine 返回 / 默认实例导出 / bundle（**故意不进**，题目多会撑首屏，走独立路由）

**验证**：门禁 25 PASS（V3a 0.08 / V3b 0.39）、自证 88、selfcheck 694、probe 44、verify-compute 全绿、测验探针 **30 项**

tab 数 18 → **19**。

**限制**：题目固定（可复核的代价）；史源选项截断到 28 字；三国/红楼无 outcome 题；视觉仍未验证。

**下一步**：P2 compute 可交互 → P3 史源对照

---
## 2026-12-03 · P0：修 differences 的第二次语义分裂

**触发**：规划 P3 史源对照页时逐条读数据，发现字段在说谎。

| 书 | 条数 | book | screen | media |
|---|---:|---|---|---|
| 三国 | 30 | 演义 | **三国志（史书）** | '史书' |
| 红楼 | 8 | 脂本 | **程本** | '史书'（**根本没有史书**） |

`screen` 字面是「影视」，38 条里没有一条是影视。
面板把两边硬编码成「小说写法 / 史书记载」——**红楼两边都是小说，页面在说谎**。

**这是边界 47 的第二次复发**。两次都是 G2 判键登记、不判语义，全绿；两次都不是门禁发现的。

**修法：让数据自述身份**

- `book` → `labelA`（这一侧叫什么）+ `versionA`（这一侧原文）
- `screen` → `labelB` + `versionB`
- `media` → 删除（恒为史书，且对红楼不成立）

改后：三国 labelA=演义×30 / labelB=三国志×29+史书×1；红楼 labelA=脂本×8 / labelB=程本×8。

为什么数据自带标签：`edition` 本来就写着「毛宗岗本 / 三国志」「庚辰本 / 程甲本」，
标签一直在数据里，只是 UI 没读它反而自己硬编。改后加新书不用改 UI。

**执行中两个错误（记账）**

1. 路径找错：假设数据在 `differences.js`，实际三国在 `plot.js`、红楼在 `lore.js`
2. 标签推断错：用「文本里有没有演义二字」推断，13 条被错标成「底本」——
   实际三国 book 侧全部是演义叙事。**标签是设计意图，应按书固定，不按文本猜。**

**验证**：自证 86 → **88**（+2 mutant：旧 related 回归、旧 differences 回归）、数据字段违规 0、边界 1–50 连续

**诚实边界新增**：第 50 条（语义分裂第二次出现）

**限制**：三国 30 条 verified 仍全 undefined（历史欠账，没擅自标已核）；
labelB 有一条泛型「史书」；视觉仍未验证。

**下一步**：P1 测验 → P2 compute 可交互 → P3 史源对照（现在有干净地基了）

---
## 2026-12-03 · P1 导读：人民史观阅读路径

**触发**：用户「P1 导读 请以人民史观帮忙创作」

**立场印在页面上，不藏在文档里**

> 这里用的是人民史观：不问「谁赢了」，问「谁在劳动、谁承担代价、这套秩序靠谁维持」。
> 每条路径是一种读法，不是标准答案——你可以不同意，但你应该知道自己在读谁的解释。

读者有权知道自己在读谁的解释。把立场藏起来假装中立，比明说立场更不诚实。

**三本书各三条路径**

| 书 | 路径 |
|---|---|
| 西游 | 谁在承担代价 / 有背景与没背景 / 被路过的人 |
| 三国 | 消失的人 / 秩序的代价 / 谁被写成了传奇 |
| 红楼 | 这座府邸靠谁运转 / 丫鬟们的命 / 谁在写这本书 |

**最硬的一块是可复算的**：西游 31 个妖魔，有背景 12 只被打死 0，无背景 19 只被打死 10。
探针第 5 节复算这组数字，与导读声称一致。不是印象，是数据能算出来的。

白骨精 vs 大鹏金翅雕：一个没背景、骗三次被棒杀；一个吃了整个狮驼国的人、因为是如来舅父被收走。

**为什么不做进度勾选**（三体有 `PREF_DONE`）

名著不是待办清单。打勾证明「我读过这一段」没有意义，还会诱导人为勾选跳过 `why`——
而 `why` 才是导读的全部价值。改为 `blurb` 展开前就显示，让人知道点进去会读到什么。

**踩了三个坑，门禁全抓不到**（都是运行时错误）

1. `WORK_BY_ID` 不存在 —— 从三体搬来的，本项目是 `INDEX.works`
2. `tierOfWork` 不存在 —— 三体按作品推导档位，本项目读 `works[].tier`
3. `paths` 没暴露到 engine 返回对象 —— `e.paths is not a function`

三个的共同点：**门禁不测运行时**。与边界第 40 条（bundle 漏字段）同源——
「建了能力但取不到」这个模式已出现三次。

**探针抓到两个自身错误**

- 中文数字不算数字：「八十三万曹军」「雍正六年」被判成空泛议论 → 探针 bug，加中文数字字符类
- 位置断言写错 → 实际是**代码错**：guides 用 unshift 抢了首屏，overview 应该是首屏

**验证**：门禁 25 PASS（V3a 0.08 / V3b 0.38）、自证 87、selfcheck 694、probe 44、verify-compute 全绿、导读探针 **43 项**（新建）

**质量指标**：why 平均长度 西游 99 字 / 三国 107 字 / 红楼 90 字；每段都有具体对象（人名/地名/回目/数字）

**诚实边界新增**：第 48 条（导读是解读不是事实）

**仍未做**：P2 测验（可纯自动生成）；每本书只有 3 条路径，是起步不是穷尽

---
## 2026-12-03 · 概念页丰富化 + 修一处语义分裂

**触发**：用户「概念页内容是不是可以更加丰富？」

**先审计：数据很丰富，界面几乎没用**

| 类别 | 数据里有、界面没用的字段 |
|---|---|
| 地点 | `characters`（谁在这里）、`type`（山/城/关）、`region`、`nameEn` |
| 器物 | `owners`（谁持有）、`type`（兵器/坐骑）、`nameEn` |
| 术语 | `related`、`category`（典故/战略）、`detail`（考据）、`termEn` |

三类各有自己的关联字段，界面却用同一个卡片模板 —— 把关联全丢了。

**发现语义分裂（本轮真正的收获）**

| 书 | `glossary.related` 实际指向 |
|---|---|
| 西游记 | 人物（6 处） |
| 三国演义 | 人物（13 处） |
| 红楼梦 | **术语**（23 处） |

同一字段名，两本书指人物，一本指术语。**G2 只判「键是否登记」，不判语义，所以从未报错。**
这是「合法但不正确」的又一次：字段名合法、数据合法、引用全在，但两个消费方会读出不同的东西。

修法：拆成两个名字不同的字段（不是「统一成一种」）
- `relatedCharacters[]` → 人物（西游 6 / 三国 13）
- `relatedTerms[]` → 术语（红楼 23）

不用「统一字段 + type 标记」：那让每个消费方都要判 type，且仍允许混放，语义分裂只是被推迟。
不把红楼改成指人物：它 16 条全是术语互链，强行改就是**编造关联**。

**L2 完整流程**：contract-fields.json → CONTRACT-data.md（新增 §1.0）→ 数据跟随 → selftest fixture 同步 + 补 mutant

第 4 步是 **V5 抓到的**：改完契约后 selftest 报「glossary[g1].related 字段不在契约 allow 集内」。
V1 的 87 项 fixture 每次只跑一条门禁，看不到「契约改了但 fixture 没跟」这种跨文件不一致。

**概念页改了什么**

- 地点：+ type/region/nameEn + 关联人物 chip（可点开抽屉）+ 「N 位相关人物」
- 器物：+ type/nameEn + 持有者 chip + 「持有者：N」
- 术语：+ category/termEn + 关联人物 chip + 术语互链 chip（点了高亮定位）+ 考据块
- 类型筛选条从数据收集，**不硬编码**（实测三本书 type 分别是 14/11/4 种，写死「山/城/关」在红楼会全空）
- `detail` 与 `definition` 视觉分开（前者是考据，后者是定义）
- 反查表在面板侧建，**不改数据结构**（反查是消费方的事）

**验证**：门禁 25 PASS（V3a 0.08 / V3b 0.39）、自证 **87**（+1 mutant）、selfcheck 694、probe 44、verify-compute 全绿、概念页探针 34 项（新建）

**诚实边界新增**：第 47 条（语义分裂无门禁主动检测）

**仍未做**：P1 导读、P2 测验；以及「同一字段名跨作品语义不一致」的主动门禁

---
## 2026-12-03 · 体验层第一刀：议题辩论化 + 问答入口

**触发**：用户「这类小说拆解，我希望以工程模式方式拆解，叠加感性认知的分享」。
前面两轮一直在补数据与接线，但没解决「很素」的根本问题。

**先做了横向审计，不是照着抄**

| 入口 | 三体 | 中土 | 我们 |
|---|---|---|---|
| 导读 guide | ✅ 5 条手写路径 | ✅ | ❌ |
| 测验 quiz | ✅ 自动出题 | — | ❌ |
| 游戏 game | ✅ | — | ❌ |
| 模拟 sim | ✅ 引力仿真 | — | ❌ |
| 角色扮演 avatar | — | ✅ | ❌ |
| 问答 ask | ✅ | ✅ | ❌ 工具有、面板无 |
| 议题 themes | ✅ | ✅ | ⚠️ 有数据、只读 |

**根因**：三体 17 个 tab 里 5 个是体验型，我们 17 个里 0 个。
**所有 tab 都是「查」的形态，没有一个是「玩」或「读进去」的形态** —— 读者打开像打开数据库。

**做了什么**

- **P0 议题辩论化**：三立场并排（不是竖排灰底 div）+ 可选立场 + 选完显示「反方最强的说法」
  - 核心判断：辩论的价值不是「你同意谁」，而是「对方最强的说法是什么」。只让人站队不给反驳，等于站完就走
  - 立场不落盘 —— 立场是「此刻的想法」，不是需要长期保存的设置（与书架收藏不同）
- **P3 问答入口**：`/ask` 路由与 `classics_ask` 工具早已存在，只差面板入口
  - 实测 `engine.suggestions()` 返回空数组，所以建议问句在面板侧按数据生成
  - 答不出来直说（空串 →「问点什么吧」、`asdfgh` →「这套数据里没有这条」），不编答案
- tab 数 15 → **17**，全部有渲染分支

**架构性质验证**（回答用户提问「这是架构性质的？与具体书籍没有功能性关系吧」）

| 验证项 | 结果 |
|---|---|
| client.js 写死书名 | **0 处**（唯一 1 处在注释里当例子） |
| 写死 work id | **0 处** |
| 三本书 THEMES 结构 | **完全一致** |

所有新功能按结构判定不按书名：议题辩论 `sides.length >= 2`、判词三段式 `context 分段 >= 3`。
实测：西游 0 条议题（tab 不显示）、三国 3 条（2 立场）、红楼 4 条（3 立场）。

**验证**：门禁 25 PASS（V3a 0.08 / V3b 0.38）、自证 86、selfcheck 694、probe 44、verify-compute 全绿、P0+P3 探针 17 项（新建）、新视图 20 项、红楼梦 35 项

**诚实边界**：本轮未新增条目，但第 23 条（视觉未验证）依然成立 ——
议题卡片的并排网格、选中态、反驳框虚线边框，**全都没在浏览器里看过**。

**仍未做**：P1 导读（需手写 `PATHS` 策展数据，机器写不出 `why`）、P2 测验（可纯自动生成）

---
## 2026-12-03 · 插件命名与书架信息架构

**做了什么**

- 插件改名：侧边栏从「书架」改为「名著图鉴」（新增 `panelTitle` 键，保留 `shelfTitle` 给书架页自用）
- 书架首页重做：继续阅读 / 我的收藏 / 全部书目三个分区 + 收藏按钮 + 🆕更新徽标 + ▸在读徽标 + 规模数字 + 朝代筛选 + 只看收藏
- 顺带修：Reader 标题原本显示插件名，改为显示当前书名
- `/catalog` 扩展 `stats` / `updatedAt` / `updateNote`（不调 `engineFor`，只读数组长度）
- `updatedAt` 用人工维护常量，**不用文件 mtime**（mtime 在 checkout 后会变，导致所有书都显示「刚更新」）
- `docs/DETAIL.md` 按 DSH 规范重写为单图 + `preview.svg`
- **修严重缺陷**：`package.json` 的 `files` 数组缺 `compute.js` / `engines.js` / `catalog.js`，打包后插件起不来
- G27 阈值 34/7/70 → 40/9/100（实测 48/11/134）

**验证**：门禁 25 PASS（V3a 0.08 / V3b 0.42）、自证 86、selfcheck 694、probe 44、verify-compute 全绿、书架结构 38 项、SVG 12/12、files 覆盖 21/21

**诚实边界新增**：见第 26–29 条

---

## 2026-12-03 · 占位书上架 + 三国深化

**占位书上架（8 部）**

- 书架从 2 部扩到 8 部：西游/三国 ready，山海经/水浒/红楼/聊斋/金瓶梅/儒林外史 planned
- 选书标准：**五范式各有代表作**（task-chain 西游 / faction-chronicle 三国 / gazetteer 山海经 / anthology 聊斋+儒林 / relation-community 水浒+红楼+金瓶梅）
- 用现成的 `scope: advisory` 机制（ERROR 降级 WARN，不影响退出码），**没有新增门禁**
- 占位书不可点入（去掉 role/tabIndex/onClick），显示「✎ 筹备中」+ `plannedFocus`

**修掉三个坑**

1. `loadBook()` 会抛错 → `/catalog` 的 `Promise.all` 让整个书架 500。注释写着「不抛」但实现会抛
2. `DEFAULT_BOOK_ID = BOOKS[0]` 会绑到占位书 → 改为显式 `default: true` 标记，与陈列顺序解耦
3. 占位书能点进去看到空白 → 产品问题，禁点 + 徽标 + plannedFocus

**三国深化**

| 指标 | 前 | 后 |
|---|---|---|
| 人物 | 70 | **120** |
| 关系边 | 216 | **352** |
| 事件 | 38 | **60** |
| 史源差异 | 16 | **30** |

- 事件：先补 211–218 完全空白期（马超起兵/汉中/定军山/水淹七军/白衣渡江），230s–250s 有意保持稀疏（姜维北伐重复结构，凑数会降低信息密度）
- 人物：第一批 11 人由 G4 悬空引用反推（先写事件，门禁报错，才知道缺谁），第二批 39 人按势力均衡
- 史源差异：第一批 14 组里 11 组与既有重复，改策略只挑既有没碰的维度（死亡方式/血缘/官职/因果顺序）
- 最有价值三组：马超起兵因果倒置、魏延反骨无据、赵云官职低于关张马黄
- 顺带删掉既有 1 条重复（`d-kongcheng` 与 `d-kongcheng2` 都是空城计）

**验证**：门禁 25 PASS（V3a 0.08 / V3b 0.37）、自证 86、selfcheck 694、probe 44、verify-compute 全绿、占位书 21 项全过

**过程错误 5 次**（已记入 ADR-0022）：order 与年份不一致 / 先插入再只排旧块 / 字段名猜错 / id 拼写不一致 / 修 id 只处理单引号

---

## 2026-12-03 · 红楼梦开工（P1）

**这是一项「仍拒绝」的兑现，不是又加一本书。**

`AGENTS.md` 诚实边界第 7 条写着「三项可运行的论证，一项已兑现、两项仍拒绝」，
其中「判词-命运映射：红楼梦未开工，仍拒绝」。今天这项不再是拒绝项。

**为什么判词可以做可运行的论证**

判词不是模糊暗示，是逐字对应：
  玉带林中挂 → 倒读谐「林黛玉」
  金簪雪里埋 → 「雪」即「薛」
  子系中山狼 → 「子系」合为「孙」
  一从二令三人木 → 「人木」合为「休」（被休弃）
  两地生孤木 → 「两地」+「木」合为「桂」（夏金桂）
  偶因济刘氏 → 「巧」嵌其名（巧姐）

复用现成的 `quotes` 结构，不新增字段：
  speaker = 被预言的人物 id
  context = 「判词原文 | 预言什么 | 应验在哪一回」
  verbatim = true
`compute()` 因此可按人物聚合出「被几句判词预言、应验与否」。

**脂本 vs 程本：这不是版本差异，是两个故事**

三国是「演义 vs 史书」（虚构 vs 史实）
红楼是「脂本 vs 程本」（同一部书的两个版本系统）

  黛玉死法：泪尽而亡 / 焚稿断痴情
  宝玉结局：先沦乞丐后出家 / 先中举后出家
  贾府结局：白茫茫大地真干净 / 兰桂齐芳家道复初
  香菱结局：被折磨死 / 被扶正后难产亡
  元春死因：虎兕相逢（政治） / 发福致病
  探春远嫁：一去不返 / 嫁得不远还回家

**最关键的是贾府结局**：曹雪芹写「空」，高鹗补「圆」。

**数据**：50 人 / 173 关系 / 24 事件 / 8 地点 / 6 宝物 / 16 术语 /
19 名句（含 15 条判词）/ 6 版本 / 8 差异 / 4 议题 / 6 势力 / 4 纪元
判词覆盖：正册 12/12 + 副册香菱 + 又副册晴雯袭人 = 15 人
未核率 0%

**year 用回目不是公元**：红楼不系年，硬编公元会造假精度。
`parseYear()` 返回 null，时间计算返回 n=0 + 「无法计算」——这是正确的失败方式。

**开工踩到四个坑**（已记 ADR-0023）：
  ① `facts.json` 漏了 `dataModules` → G13 报「导出为空」而数据有 50 人
  ② 跨作品 id 重复 3 个（prologue / jiaxu / other）→ 加 `hlm-` 前缀，
     但改 faction id 连带 50 个人物的 faction 字段全改（id 即引用）
  ③ `artifacts` 没有 `category` 字段 → G2 ERROR（写数据前必须查契约）
  ④ `claimsFile` 没配 → G11 读错 README，12 个 ERROR

**顺带修掉测试设计缺陷**：`_verify-planned.mjs` 写死「ready 2 部 / planned 6 部」，
每开一本书就要改测试。改成动态断言 + 「ready + planned == 总数」。
`engineFor(占位书)` 也从写死 hongloumeng 改成取第一个真正的占位书。

**验证**：门禁 25 PASS（V3a 0.07 / V3b 0.36）、自证 86、selfcheck 694、
probe 44、verify-compute 全绿、红楼梦探针 35、占位书探针 22

---

## 2026-12-03 · 面板补三处「有数据没入口」（ADR-0024）

用户指出方向偏了：一直在补书籍数据，没管插件本身好不好用。
于是做了一次纯功能面审计，不看数据量，只看**能力与呈现的落差**。

**横向对比**

| | 三体 | 中土 | 本插件 |
|---|---|---|---|
| client.js | 260 KB | 125 KB | 125 KB |
| onClick | 86 | 45 | 33 |
| input | 11 | 4 | 3 |

体量已与中土持平，交互密度只有它的 70%、三体的 38%。
**问题不是缺代码，是建好的能力没接进界面。**

**审计发现三处「有数据没入口」**

1. **WORKS 从未被渲染**（三国 4 个版本）。史源分层是本项目与三体/中土的核心区别，
   承载它的 works 数据在界面上一个字都看不到。
2. **PLOT 从未被渲染**（三国 4 段 11 beat）。红楼梦刚写的 4 段情节骨架完全没有入口。
3. **上一轮的判词映射在界面上是隐形的**。面板只把它当普通名句显示，
   context 里「拆字/预言/应验」三段一个字都看不到。**做了数据库，没做界面。**

**三处改动**

- quotes tab 拆成「判词 / 名句」，判词渲染四段式（出处/拆字/预言/应验）
- 新增「版本」tab，底本优先排序
- 新增「情节」tab，段落 → beat，可跳时间线

**判据按结构不按书名**（诚实边界第 10 条）：

  context 按 | 分段 ≥3 → 结构化语境，渲染三段式
  否则 → 普通语境，单行显示

实测：西游 16 条全单段、三国 17 条全单段、红楼 19 条全多段。
三国的「桃园三结义」不会被误拆成表格。

**意外发现**：原以为只有 15 条判词是多段，实测红楼 **19 条全部多段** ——
多出的 4 条是总纲式（好了歌注/葬花吟/芙蓉女儿诔/结尾），同样是「预言—应验」结构。
**按结构判定是对的，按「是不是判词」判定会漏掉它们。**

**执行中暴露四个真实缺陷**

1. **段标签重复渲染**：数据里 31 段自带「预言：」前缀，界面再加一次 → 「预言：预言：…」。
   只有跑真实数据才能发现，门禁全绿但渲染是重影。
2. **engine.bundle() 不含 plot**：G21 抓到。engine 有 plot()、/plot 路由也有，
   但 bundle 返回对象里没有 → 路由能取到，面板取不到。已在 bundle 加 plot。
3. **西游 PLOT 缺 id**：契约 plot.allow 含 id，但 G2 只判「未登记字段」，
   不判「登记了的字段是否齐全」→ 盲区。已补 xy-main-line，渲染层加兜底。
4. **G12：注释写进资源表**：G12 的键提取要求键前紧邻 { 或 ,，
   我在最后一个键前加注释行（末尾是汉字）→ 键抓不到 → 报「缺 zh 原文」。
   注释本就不该出现在资源表内部，已移出。

**探针抓到我的三个假设错误**

| 我的假设 | 实测 |
|---|---|
| 红楼只有 15 条判词是多段 | 19 条全部多段 |
| 西游没有 PLOT | 有，1 段 14 beat |
| 西游不显示 plot tab | 显示 |

门禁判「形态对不对」，探针判「我的理解对不对」。**两者不能互相替代。**

**验收**：门禁 25 PASS（V3a 0.08 / V3b 0.38）、自证 86、selfcheck 694、
probe 44、verify-compute 全绿、新视图探针 17、红楼梦探针 35

**欠账**：input 仍 3 个（G27 阈值 9），本轮只复用 searchBar 未新增输入控件。
视觉仍未验证（边界第 23 条）。

---

## 已知边界（诚实清单）

1. **数据未联网逐条核对。** `verified: true` 表示已按史源三分账的第一/第二层核对，但回目号与判词未逐字 diff 底本电子本。三国未核率 10.1%，西游记 9.4%（基线 35%，`mode: report`）。
2. **G7 尚未判定**，只统计。原因：无历史值，首版判「不上升」会导致第一次提交必红（ADR-0003）。
3. **81 难已全部补齐**（81/81，2026-12-02 完成），每条 `title` 均为原著第 99 回难簿原名，`order` 连续。由 G24 守护序列自洽。
4. **advisory 的两个既有图鉴不参与退出码**（ADR-0004）。三体 G12×324、中土 G12×164 等是校准证据，不是待修项。
5. **中土图鉴的 23 条路由缺 `ctx.connection.requestRejection`** —— 独立安全修复项，未纳入门禁范围。
6. **`EDITION_FREE` 与契约的同步靠人守**（ADR-0009 残留风险）。V5 会在跑 selftest 时抓到，但依据是「fixture 里恰好有 eras/factions」，不是直接比对两处定义。
7. **G10 的完整性依赖 G11 的散文扫描**（`JCP-OS.md` §4.4）。放宽 G11 会连带打开 G10 的洞。
8. **G12 只覆盖面板，不覆盖工具描述**（宿主无 i18n 通道）。
9. **G19 只验证「引擎入口」，不验证工具层**。若工具 handler 自己又写了一份解析（绕过引擎），G19 看不到。当前母版工具都直接调引擎，但这个假设没有门禁保护。
10. **面板 UI 未在真实浏览器验证**。13 个标签页、SVG 图谱（圆周分簇布局）、搜索防抖、人物卡片展开只经过静态结构检查（`probe.mjs` 44 项）、G21 字段契约（27/27）与本地 handler 冒烟测试。**视觉、暗色对比度、窄屏排版必须在真实浏览器里看。**
11. **三国已从「最小样本」升到「可用样本」**（124 人 / 58 事件 / 25 地点 / 30 史源差异，2026-12-09 完善后）。核心圈已达 124（G5 上限 150）；1080 名录层仍未建（边界 18）。东吴线仍偏薄，但不再是「最小样本」。
12. **三项承诺：两项已兑现，一项仍拒绝**。妖怪存活率已实现 **65.5%**（31 妖魔、分母 29，ADR-0015/0016），关卡关联 **40/81 难**（31 只妖魔全部关联）；判词-命运映射已于 2026-12-03 兑现（红楼，ADR-0023）。**仍有两条限制**：存活率的「有无背景」未结构化、样本量小不能推广；座次回归（水浒未开工）仍显式拒绝。
13. **计算结果的样本量必须随数字给出**。`compute()` 每项带 `scope` 与 `n`；19 人子图的中心性不能表述成「三国全量」。面板与工具都显示范围。
14. **G21 只覆盖登记在 `RESOURCE_READS` 的变量**。新增路由接入时若不登记，门禁不检查。同理 `MULTI_SHAPE` 需人工登记多形态路由，否则误报。
15. **图谱布局是圆周分簇，不是力导向**。70 节点 / 179 边已开始拥挤，120 节点时需重新评估或换布局。
16. **G22 只判「工具名存在」，不判工具行为**。工具注册了但返回空结果，G22 看不到。
17. **G22 的判据表需与契约手工同步**。PARADIGM_TOOLS 与 CONTRACT-paradigm.md 是两份定义，改一处忘另一处会分叉。
18. **1080 条 silent 名录未做，且不打算凭记忆编**。那会产生无法核实的假数据。已登记为欠账，不假装在做。
19. **势力页只经过结构验证**。阵营色条、空势力警告的视觉效果未在浏览器确认。
20. **T7 计算扩展已完成**（势力规模演化、连接强度矩阵、人物活跃跨度、史源分歧分布均已进 `compute.js`）；但**西游因 year 用回次而非公元，时间类计算返回 n=0 + 「无法计算」**——这是正确的失败方式，不是缺陷。
21. **4 个探针的假失败已于 12-16 修复**（提交 `9858397`）：`_verify-p0p3`（原断言西游 0 议题）、`_verify-p2-passages`（原断言多数 verbatim）、`_verify-p2c`（原断言三国 12 因果边）、`_verify-quiz`（原断言 12 题）都曾因内容变更而恒红，是边界 52 的实证。**另一例 12-17 修复**：`_verify-p1b` 原断言「红楼 RELATION_TYPES 必须为空」——它守的是当时的缺陷，补齐导出后改为「导出覆盖全部边类型」。**教训：探针里写死「当前没有 X」的断言，会在 X 被补上时变成假失败。**
22. **`characters[].works` 是对象，其键不在 G4 引用校验范围**（2026-12-16 红楼踩到：47 处 `hou40` 指向不存在的版本 id）。G4 逐字段硬编码、只查数组字段；本次靠 `_verify-hlm` 第 10 节守红楼，**通用修复（扩展 G4 查对象键）未做**——是否值得升 L2 是开放问题，与边界 21「门禁擅长判有没有」同源。

## 下一步（2026-12-05 实测校正）

1. **CI**：建 `.github/workflows/ci.yml`，三 job（门禁 / 实例自检 / 打包预检）
2. **语义分裂主动检测门禁**：防止边界 47/50 第三次复发（这是目前最实在的技术债）
3. **G7 转 enforce**：需先固定历史基线
4. **视觉逐项验证**（低优先，用户已反馈「目前还可以」）

> 旧的「补 81 难」「上红楼梦」均已完成，见「待启动」表的 ✅ 标记。
