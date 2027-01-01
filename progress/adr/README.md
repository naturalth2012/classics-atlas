# 架构决策记录（ADR）

本目录记录**耐久的架构决策**：为什么这样选、替代了什么、代价是什么。
实施细节与验证证据在 `releases/` 与 `reports/`；ADR 只保留决策本身。

## 1. 索引

| 编号 | 决策 | 状态 | 日期 |
|---|---|---|---|
| [0001](0001-first-work-xiyouji.md) | 首发作品定为西游记 | 已采纳 | 2026-11-29 |
| [0002](0002-gates-in-node-not-powershell.md) | 门禁用 Node ESM 而非 PowerShell | 已采纳 | 2026-11-29 |
| [0003](0003-g12-incremental-baseline.md) | G12 采用「基线 + 增量」而非绝对门禁 | 已采纳 | 2026-11-29 |
| [0004](0004-advisory-scope-for-existing-plugins.md) | 两个既有图鉴登记为 advisory，不参与退出码 | 已采纳 | 2026-11-29 |
| [0005](0005-template-single-direction-flow.md) | 母版单向流 + 两段式版本戳 | 已采纳 | 2026-11-29 |
| [0006](0006-five-canon-classes.md) | 史源用五类封闭取值域而非自由文本 | 已采纳 | 2026-11-29 |
| [0007](0007-directory-os-plugins-progress.md) | 目录结构三分为 OS / plugins / progress | 已采纳 | 2026-11-29 |
| [0008](0008-aggregate-entry-for-parity.md) | 同源通过 engine 聚合入口实现 | 已采纳 | 2026-11-29 |
| [0009](0009-os-audit-structural-fixes.md) | OS 自审发现的三类结构性缺陷与修法（新增 V5 / G13，收窄 G6，拆 V3） | 已采纳 | 2026-11-29 |
| [0010](0010-single-plugin-multi-book.md) | 单插件多书：引擎工厂化 + catalog 懒加载 + 工具/路由系列化 + 书架两级 UI（含 G19） | 已采纳 | 2026-12-02 |
| [0011](0011-g12-i18n-block-exemption.md) | G12 豁免 i18n 资源块（前提：zh/en 键集合一致） | 已采纳 | 2026-12-02 |
| [0012](0012-g21-client-field-contract.md) | 新增 G21：面板读取字段必须存在于路由响应（含按组件作用域判定、多形态登记） | 已采纳 | 2026-12-02 |
| [0013](0013-compute-layer-and-refused-analyses.md) | 新增 compute.js 做四项可复算统计；明确拒绝三项数据不足的承诺计算 | 已采纳 | 2026-12-02 |
| [0014](0014-g22-paradigm-tools.md) | 新增 G22：范式要求的工具必须注册（含 fixture 不得依赖母版当前缺陷的通则） | 已采纳 | 2026-12-02 |
| [0015](0015-demon-outcome-and-survival-rate.md) | 新增 levels[].demons 与 characters[].outcome + G23；兑现妖怪存活率，并更正 ADR-0013 的拒绝理由 | 已采纳 | 2026-12-02 |
| [0016](0016-81-tribulations-and-g24.md) | 81 难回归原著难簿原名 + 新增 G24 关卡序列完整性 | 已采纳 | 2026-12-02 |
| [0017](0017-level-substance-and-g25.md) | 清理 61 关 scene/desc 占位欠账 + 新增 G25 字段实质内容 | 已采纳 | 2026-12-02 |
| [0018](0018-sanguo-wrapup-g26-and-t7.md) | 三国收尾：14 组同名重复 + G26 + T7 四项计算 + G21 盲区修复 | 已采纳 | 2026-12-03 |
| [0019](0019-ui-interaction-floor-and-g27.md) | 面板体验补强（抽屉/筛选/三态/跳转/持久化）+ G27 交互密度下限 | 已采纳 | 2026-12-03 |
| [0020](0020-graph-overview-and-page-filters.md) | 关系图改力导向 + 概览重做 + 六页筛选 + G27 阈值提高 | 已采纳 | 2026-12-03 |
| [0021](0021-plugin-naming-and-shelf-ia.md) | 插件改名「名著图鉴」+ 书架首页信息架构 + files 数组修复 | 已采纳 | 2026-12-03 |
| [0022](0022-planned-books-and-sanguo-120.md) | 8 部占位书上架 + 三国深化到 120 人/60 事件/30 史源差异 | 已采纳 | 2026-12-03 |
| [0023](0023-hongloumeng-panci-mapping.md) | 红楼梦开工：判词-命运映射兑现（诚实边界第 7 条「仍拒绝」→「已兑现」） | 已采纳 | 2026-12-03 |
| [0024](0024-panel-works-plot-panci.md) | 面板补三处「有数据没入口」：判词三段式 / 版本页 / 情节页 | 已采纳 | 2026-12-03 |
| [0025](0025-themes-debate-and-ask.md) | 体验层第一刀：议题辩论化（三立场并排 + 可选 + 反方反驳）+ 问答入口 | 已采纳 | 2026-12-03 |
| [0026](0026-lore-enrichment-and-semantic-split.md) | 概念页丰富化 + 修一处语义分裂（`glossary.related` 拆成 `relatedCharacters` / `relatedTerms`） | 已采纳 | 2026-12-03 |
| [0027](0027-guides-people-history.md) | P1 导读：人民史观阅读路径（3 书 × 3 路径 × 3 步，立场印在页面上） | 已采纳 | 2026-12-03 |
| [0028](0028-differences-semantic-split.md) | P0：修 differences 的第二次语义分裂（book/screen/media → labelA/versionA + labelB/versionB） | 已采纳 | 2026-12-03 |
| [0029](0029-quiz.md) | P1 测验：确定性四选一（12 题/书，答案位置轮转，每题带 evidence） | 已采纳 | 2026-12-03 |
| [0030](0030-compute-interactive.md) | P2：让 compute 可拨弄（中心性指标可切换 + 人名点开抽屉） | 已采纳 | 2026-12-03 |
| [0031](0031-source-comparison.md) | P3：史源对照页（选你信哪一侧 + 差异为什么重要） | 已采纳 | 2026-12-03 |
| [0032](0032-g28-semantic-gate.md) | G28 语义唯一性门禁 + 第三次语义分裂（themes.related 拆分） | 已采纳 | 2026-12-05 |
| [0033](0033-three-body-gap-closure.md) | 对比三体补齐：时间线筛选 / 图谱关系类型 / 事件因果链 | 已采纳 | 2026-12-06 |
| [0034](0034-reader-whitescreen-scope.md) | Reader 白屏：兄弟组件越界引用局部变量（作用域 bug） | 已采纳 | 2026-12-07 |
| [0035](0035-passages.md) | P2 原文段落锚点：三本各 15 段 + 实体关联 | 已采纳 | 2026-12-07 |
| [0036](0036-notes.md) | P3 本地笔记落盘：实体锚定 + JSON 导出 | 已采纳 | 2026-12-07 |
| [0037](0037-ai-host.md) | P4-a AI 问答 Host：带出处问答 + 跨模型对比记录 | 已采纳 | 2026-12-07 |
| [0038](0038-ai-client.md) | P4-b/c AI 问答 Client：对比阅读 tab + G21 真检查 | 已采纳 | 2026-12-07 |
| [0039](0039-ai-gap-fix.md) | P4-d AI 差距补齐：no-context 拒答 + 回答持久化 + 多轮 + usage | 已采纳 | 2026-12-07 |
| [0040](0040-ai-layout.md) | P5 AI 布局：顶栏输入 + 左历史轨/右内容区（用户提议，参考观妄） | 已采纳 | 2026-12-07 |
| [0041](0041-ai-cross-book.md) | P6 AI 跨书检索：范围开关 + 每书配额 + 中文反向匹配 | 已采纳 | 2026-12-07 |
| [0042](0042-graph-alignment.md) | P7 图谱 tab 对齐三体：中文图例 + 540px + 悬停卡 | 已采纳 | 2026-12-09 |
| [0043](0043-ui-patterns-from-atlases.md) | P8 吸收三体/中土六项：时间轴竖轨+tab图标分组+导语+搜索+焦点+hash | 已采纳 | 2026-12-09 |
| [0044](0044-white-screen-hooks.md) | 事故复盘：hash effect 写在骨架屏 return 后导致白屏 + hooks 顺序探针 | 已采纳 | 2026-12-09 |
| [0045](0045-g26-quotes-and-near-titles.md) | G26 扩展到名句与近似标题 | 已采纳 | 2026-12-09 |
| [0046](0046-g29-data-loadability.md) | G29 数据可加载性门禁 | 已采纳 | 2026-12-10 |
| [0047](0047-dsh-0.3.0-adaptation.md) | 适配 DSH 0.3.0：engines.dsh 升级 + 路由 auth 策略迁移 | 已采纳 | 2026-12-16 |
| [0048](0048-cross-book-compare-fix.md) | 修复对比阅读跨书串数据：compare 按 work 过滤 + 切书清状态 | 已采纳 | 2026-12-16 |
| [0049](0049-ai-free-answer.md) | 对比阅读新增「AI 自答」模式（scope=free，无出处+警示） | 已采纳 | 2026-12-16 |
| [0050](0050-reasoning-display.md) | 显示模型思考过程（reasoning-delta + 折叠面板 + 思考强度） | 已采纳 | 2026-12-16 |
| [0051](0051-ai-material-depth.md) | AI 对比阅读素材厚度修复（六项：details/relations/事件/差异/名句/passages/互指边/对比增强/透明化） | 已采纳 | 2026-12-16 |
| [0052](0052-history-delete.md) | 对比阅读历史删除（单条+清空本书，双击确认+aiCurrent 连带清理） | 已采纳 | 2026-12-16 |
| [0053](0053-book-covers.md) | 每本书程序化 SVG 封面（8 张 data URI + 书架缩略图） | 已采纳 | 2026-12-16 |
| [0054](0054-hongloumeng-completeness.md) | 红楼梦内容完善：修 3 类真实缺陷 + 补 4 处关联缺口（编号由 0047 更正，0047 已被 DSH 适配占用） | 已采纳 | 2026-12-16 |
| [0055](0055-hongloumeng-completion.md) | 红楼梦补完：31 事件 + 26 beat + RELATION_TYPES + 纪元范围 + 地点渲染 | 已采纳 | 2026-12-17 |
| [0056](0056-rulinsh-anthology-paradigm.md) | 儒林外史范式定为 anthology + 水浒改 faction-chronicle（纠正契约适用列表错配） | 已采纳 | 2026-12-19 |
| [0057](0057-anthology-entries-export.md) | anthology 篇目用独立 ENTRIES 导出，与版本元数据 WORKS 语义分离（解 G2×G6 范式层死锁） | 已采纳 | 2026-12-19 |
| [0058](0058-gazetteer-creatures-category.md) | gazetteer 异兽用独立 creatures 类别，不挂 artifacts（生物属性结构化） | 已采纳 | 2026-12-19 |
| [0059](0059-paradigm-gate-alignment.md) | G13/G22 与范式契约严格对齐（补齐三处必需导出缺口 + task-chain 工具名统一） | 已采纳 | 2026-12-19 |
| [0060](0060-g30-paradigm-fit-gate.md) | 新增 G30 范式选择正确性门禁（appliesTo 白名单，盲区 3 闭环，27→28 条） | 已采纳 | 2026-12-19 |
| [0061](0061-jinpingmei-launch.md) | 《金瓶梅》开工：51 人世情网络 + 三系底本对照 + 不伪造判词与逐字原文的诚实口径 | 已采纳（部分口径被 0062 修正） | 2026-12-28 |
| [0062](0062-jinpingmei-audit-fix.md) | 《金瓶梅》审核修复：武松线按原著重写、回目/版本学纠正、面板判词判据对齐、补 FACTIONS | 已采纳 | 2026-12-30 |
| [0063](0063-rulinsh-launch.md) | 《儒林外史》开工：首个 anthology 实例落地 + 母版选集闭环（单篇抽屉/母题过滤/OPS.detail kind）+ 底本先行核对口径 | 已采纳 | 2027-01-01 |

## 2. 何时必须写 ADR

满足任一条件即必须新增 ADR：

- 数据模型、字段契约、id 规则；
- 门禁的**判定口径**（不是新增一条门禁，而是已有门禁改了怎么判）；
- 目录结构、母版与实例的关系；
- 与既有插件/外部参照件的边界；
- 任何「以后有人会问为什么」的选择。

缺陷修复、文案调整、纯内容增补**不需要** ADR。

## 3. 编号与格式

- 文件名：`NNNN-短横线英文标题.md`，四位补零，从 0001 起。
- 编号一经分配永不重排；被取代的 ADR 保留原文件，在索引与文首标注「被 NNNN 取代」。
- 正文模板：

```markdown
# ADR-NNNN · 标题

- 状态：已采纳 / 已取代（被 NNNN）/ 已废弃
- 日期：YYYY-MM-DD
- 影响面：门禁 G? / 契约 / 目录结构 / 母版

## 背景
（是什么问题迫使要做这个选择）

## 决策
（选了什么，一句话）

## 替代方案与被否决的理由
（至少列一个真实考虑过的替代）

## 代价
（这条决策让什么变差 / 放弃了什么）

## 验证
（怎么确认这个决策是对的；可执行命令或实测数字）
```
