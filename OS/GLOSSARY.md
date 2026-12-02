# 术语表（Glossary）

> 面向 AI 会话与新读者。每条给**定义 / 出处 / 谁在用**，不重复正文。
> 与 `AGENTS.md` 配套：AGENTS 讲规矩，本文讲「规矩里的词是什么意思」。

---

## A · 架构与目录

| 术语 | 定义 | 出处 | 谁在用 |
|---|---|---|---|
| **JCP** | Classics Plugins，中国古代名著插件系列的项目代号 | `AGENTS.md` §1 | 全部文档 |
| **OS** | `OS/` 目录，独立运行机制（门禁、契约、权威清单、工具脚本）。删掉它插件照样跑 | `AGENTS.md` §2 | 门禁体系 |
| **三分结构** | 机制（`OS/`）/ 产物（`plugins/`）/ 过程（`progress/`）的顶层划分 | ADR-0007 | 全仓 |
| **母版** | `plugins/_template/`，唯一真源。实例只能由它生成或刷新，禁止反向定义 | ADR-0005 | `new-work` / `refresh-work` |
| **实例** | `plugins/<id>/`，由母版生成的可安装插件目录 | `AGENTS.md` §2 | G1 母版漂移 |
| **advisory** | 外部参照件的 scope。结果照常输出但不影响退出码 | ADR-0004 | `facts.works[].scope` |
| **enforce** | 本系列作品的 scope。任一门禁 ERROR ⇒ 退出码 1 | ADR-0004 | 同上 |
| **`plugin:<id>`** | `facts.json` 里的路径 scheme，解析为 `plugins/<id>`，让逻辑 id 与物理路径解耦 | `AGENTS.md` §3 | `resolveWorkDir()` |
| **合集插件** | 一个插件包内装多本书（`catalog.js` 列书、`data/<work>/` 分数据）。与「一书一插件」相对 | ADR-0010 | `plugins/classics` |
| **`work`** | 一本书的逻辑 id（`xiyouji` / `sanguo`）。工具与路由都带它，省略时用 `DEFAULT_BOOK_ID` | `catalog.js` | 全部 10 个工具 |
| **catalog 层** | 书目元信息（id/书名/朝代/范式/简介），不含正文。书架页只读这一层 | `catalog.js` | `/catalog` 路由 |
| **操作路由** | 18 条静态 `prefix` 路由 `/<op>/<work>`。DSH 不支持 `:param`，故 op 段静态、work 段由 handler 从 pathname 切 | `index.js` | 全部 18 条 |
| **`OPS` 表** | 工作区操作分派表：`op` 名 → 计算函数。加一个操作只加一行，不改路由注册 | `index.js` | 工作区路由 |
| **引擎工厂** | `createEngine(data)` 返回一套绑定该数据的查询函数。多书各持一份，互不干扰 | `engine.js` | `engines.js` |
| **`resolveId(kind, key)`** | 统一实体解析：接受 id / 中文名 / 英文名 / 别名，返回 id。**所有接受实体标识的入口必须走它** | `engine.js` | G19 |
| **书架 / 阅读器** | 面板两级：书架页列全部书，点一本进阅读器页（概览/人物/时间线/关卡） | `client.js` | 面板 UI |

## B · 数据契约

| 术语 | 定义 | 出处 | 谁在用 |
|---|---|---|---|
| **契约** | `OS/CONTRACT-*.md` + `contract-fields.json` + `facts.json`，定义数据长什么样。改契约则全实例跟随 | `JCP-OS.md` §二 | G2 |
| **五类史源** | `canon` 的封闭取值域：底本 / 史书 / 续书 / 影视 / 游戏 | ADR-0006 | G6 |
| **`edition`** | 具体版本名（如「脂评本（庚辰本）」）。works 里的底本条目**总是**必填；多底本作品逐条必填 | `CONTRACT-data.md` §二 | G6 / `EDITION_FREE` |
| **`EDITION_FREE`** | G6 的豁免类别表：`eras`/`factions`/`plot`/`paths`/`avatars`。这些类别的史源继承自容器，**不单独标版本** | ADR-0009 | G6 |
| **`silent`** | 名录级人物标记。`silent:true` 的人不进图谱核心圈、不参与关系校验，但可被事件引用 | `CONTRACT-data.md` §五 | G4 / G5 |
| **核心圈** | 进图谱的人物（有 ≥1 条关系且非 silent），上限 150 | `JCP-OS.md` §四 G5 | G5 |
| **`verified`** | 史源三分账的核对标记。缺省等同 `false`。`true` 表示第一/二层已核 | `CONTRACT-data.md` §三 | G7 |
| **史源三分账** | ①可逐字比对（回目号/判词）②可交叉验证（某役是否史实）③只能人工判断。前两层不许用「未核」搪塞 | `JCP-OS.md` §6.3 | G7 / 内容纪律 |
| **分母** | 对外承诺的 `N 难/N 将/N 回/N 篇`。必须登记在 `facts.denominators`，给到达路径或欠账说明 | `JCP-OS.md` §四 G10 | G10 |

## C · 门禁与判据

| 术语 | 定义 | 出处 | 谁在用 |
|---|---|---|---|
| **V1** | 每条门禁有 golden + mutant 双 fixture，证明「该过的过、该炸的炸」 | `JCP-OS.md` §七 | `selftest.mjs` |
| **V3a / V3b** | 代码面文档 ≤ 代码 ×0.5；过程面（`progress/`）≤ 代码 ×1.0。V3b 曾顶格，已归档历史方案释放额度 | `JCP-OS.md` §七 | `run.mjs` |
| **V5** | 全部 14 条门禁必须**同时**通过同一份完整 fixture。补 V1「只验单条」的结构性盲区 | ADR-0009 | `selftest.mjs` |
| **golden / mutant** | golden = 合规 fixture 必须 PASS；mutant = 注入缺陷的 fixture 必须 FAIL | `JCP-OS.md` §七 | `selftest.mjs` |
| **判据区分度** | 「什么样的错误会让它失败」——写判据前的必答问题。判据若照实现写，会让错误获得虚假确定性 | `JCP-OS.md` §四 | 全部门禁 |
| **`CLAIMS` 块** | README 里的机器生成数字块（`<!-- CLAIMS:BEGIN/END -->`），手改会被 G11 抓 | `JCP-OS.md` §四 G11 | `gen-claims.mjs` |
| **`cjkBaseline`** | G12 的硬编码中文基线值。只减不增；新增中文字面量必须走 `t()` | ADR-0003 | `facts.json` / G12 |

## D · 内容范式

| 术语 | 定义 | 出处 | 谁在用 |
|---|---|---|---|
| **五范式** | `task-chain` / `faction-chronicle` / `relation-community` / `anthology` / `gazetteer` | `CONTRACT-paradigm.md` | G13 |
| **`task-chain`** | 任务链范式（西游 81 难）。必需导出含 `levels` | G13 `PARADIGM_REQUIRED` | 西游记 |
| **`faction-chronicle`** | 势力编年范式（三国）。必需导出含 `factions` | 同上 | 待建三国 |
| **`relation-community`** | 关系社群范式（红楼）。以人物图谱为核心 | 同上 | 待建红楼 |
| **PATHS** | 导读路线（「这本书该怎么读」），属于读者类型 B 层，**不是**代入角色 | ADR-0008 / `CONTRACT-paradigm.md` | G2 / B 层 |
| **avatars** | 可扮演角色（「我进书里当谁」），属于代入角色 C 层。每角色有 `scenes` | `CONTRACT-data.md` | G2 / 待建 G18 |
| **`noCanon`** | C 层场景标记：该幕无原著选项（纯内心戏），须给理由。避免为凑「恰好一个」而造假 | `planning/09` G18a | G18（已建） |
| **G17** | Host 工具形态门禁：工具入参 schema 必须用 `parameters:`（含 `type:'object'`），不能用 `input:` | 2026-12-02 真实缺陷 | `selftest.mjs` |
| **G18** | C 层不变式门禁：每幕 `canon:true` 选项 ∈ {0,1}，为 0 须 `noCanon:true` | `planning/09` | `selftest.mjs` |
| **`parameters`** | DSH 工具契约里承载入参 JSON Schema 的字段名。**写成 `input` 会导致工具注册失败**，宿主每轮报同一错误 | G17 | `index.js` |
| **`tier`（当前不消费）** | 数据里的 1–3 档字段。遮蔽框架在但 `FIELD_SAFETY` 为空，**当前不生效**；已决策不实现遮蔽，名著用 `canon`/DIFFERENCES 区分来源 | REGISTERS T-1 | 仅历史数据保留 |

## E · 读者角色（规划中）

| 术语 | 定义 | 出处 | 状态 |
|---|---|---|---|
| **A 阅读档案** | 书架 / 进度 / 上次读到哪。本质是存储，进 Host 侧 | `planning/07` | **未实现** |
| **B 读者类型** | `beginner` / `film-first` / `scholar`，决定默认标签与遮蔽档位 | `planning/08` | **未实现** |
| **C 代入角色** | 扮演书中人物走进情节，做选择后对照原著 | `planning/08` | **未实现** |
| **`readerType`** | 用户的读者类型偏好。**必须被消费**（映射表一一对应），否则是死字段 | `planning/09` §4.1b | 待建 |

---

## 维护规则

- 新增术语时**同时更新本文与产生它的契约/ADR**，两处不一致以契约为准。
- 本文不写「怎么做」（那是 AGENTS 与契约的事），只写「这个词指什么」。
- 已废弃的术语不删除，标「已废弃 → 替代词」，保留可追溯性。
