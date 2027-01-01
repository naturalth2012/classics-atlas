# 功能清单（Features）

> 单一视图回答：「当前插件到底有哪些能力、状态如何、由哪条门禁守着」。
> 与 `STATUS.md` 分工：STATUS 讲「做到哪了」（动态），本文讲「有哪些功能」（相对稳定）。
> **维护记录**：2027-01-01 复核重写。本文件此前停在 2026-12-02 的 v1.4 快照（写 10 工具 / 19 路由 / 14 门禁 / 西游 20 关），与现状严重漂移；现已按五本就绪书、首个 anthology 落地后的真实代码与门禁重写。下方数字均可用 `node OS/gates/run.mjs`、实例 `scripts/selfcheck.mjs` / `probe.mjs` 及运行时 `apply()` 注册计数复核。

---

## 一、已实现能力（当前状态：单插件五本就绪书 + 三本就绪筹备书）

- 插件包：`@naturalth2012/classics-atlas`（version `0.1.5`，已发布上线；0.1.5 为图谱拖拽 pan 竞态白屏修复版，根因/复现/验证/回滚见 progress/releases/2027-01-01-rulinsh.md §8）。
- 书架 **8 部**：已就绪 **5 部**（西游记 / 三国演义 / 红楼梦 / 金瓶梅 / **儒林外史**），筹备中不可点入 **3 部**（山海经 / 水浒传 / 聊斋志异）。

### 1.1 Host 半部（`plugins/_template/index.js`）

| 能力 | 说明 | 状态 | 门禁 |
|---|---|---|---|
| Agent 工具注册 | **17 个工具**（`search` / `passages` / `detail` / `place` / `relation` / `timeline` / `graph` / `levels` / `journey` / `theme` / `meta` / `ask` / `quiz` / `guides` / `compute` / `faction` / `ask_ai`），入参统一 `parameters:` schema，支持跨作品 `work` 参数；`detail` 的 `kind` 含 `entry` / `creature` | ✅ | G8 / G17 / G22 |
| HTTP 路由 | **恒定 31 条**（运行时 `apply()` 实测）：1 条 `exact` 书架（`/catalog`）+ **30 条 `prefix` 操作路由**（其中 **24 个 `OPS` 操作** + **6 条 AI 专用路由**：models / ai-state / ask-ai / ai-history / ai-history-delete / ai-compare）。`OPS.detail` 支持 `kind` 白名单透传，与 `classics_detail` 同调 `engine.detailAny` | ✅ | G8 / G20 / `_verify-rulinsh.mjs` 固定表对拍 |
| 路由访问检查 | DSH 0.3.0+：路由显式声明 `auth: 'required'`，宿主 `webserver/authorize` 完成认证（无认证 curl 实测 401），通过后 `peer` 作为第三参传入 | ✅ | G20 / 实测 |
| 同源数据与实体解析 | 面板与工具共用 engine；`searchAny` / `detailAny` 集中分派；`resolveId(kind, key)`（复数 `kind`）支持 id / 中文名 / 英文名 / 别名 | ✅ | G8 / G19 |
| AI 问答宿主能力 | 面板与工具经 `ask` / `ask_ai`（scope=book / all / free，带引用出处 `citedIds` 与思考链展示），历史本地存储与删除、跨书对比；只有 `classics_ask_ai` 发起模型请求 | ✅ | 实例 selfcheck / probe |

### 1.2 Client 半部（`plugins/_template/client.js`）

| 能力 | 说明 | 状态 | 门禁 |
|---|---|---|---|
| 模块形态与挂载 | `window.__ModuleLoader__.load({id, factory(require)})`，`require('react')` 无 JSX 无构建，`slots.inject('sidebar.panellist' / 'main')` 挂载书架与阅读器两级视图 | ✅ | G16 / probe |
| 阅读器标签与分组 | 标签按数据存在与否显隐、按 explore/read/compare/practice 分组，含概览、导读、人物、搜索、关系、图谱、路径、角色所历、势力（有数据时）、分析、时间线、差异、议题、名句、版本、**篇目（anthology）**、情节、AI、问答、测验、名物、关卡等 | ✅ | G27 / probe |
| 选集篇目闭环（anthology） | 篇目按 `volume` 分组卡片网格 + 文本搜索 + **母题 chip 过滤**；点击卡片打开**单篇详情抽屉**（回目区间收敛的原文锚点与相关名句、人物 chips 跳转、母题反筛跳转、`NoteBox` 笔记、Esc/遮罩关闭） | ✅ | G27 + `_verify-rulinsh.mjs` + `_verify-rulinsh-browser.mjs` |
| URL hash 分享深链与导航 | `encodeHashState` / `parseHashState` 携带 `work` / `tab` / `open`（白名单校验，抽屉类型白名单 `['character', 'entry']` 与实际抽屉实现一致）；支持清空本地记忆后**整页冷加载直达指定书的 tab 与单篇抽屉**，并监听 `popstate` 支持浏览器 Back 关抽屉 / Forward 重开 | ✅ | selfcheck + E2E（含多级 Back 一致性） |
| 本地笔记与进度 | 人物与篇目抽屉内 `NoteBox` 笔记（存 localStorage，支持导出）、书架阅读进度与收藏（纯本机，不做云同步） | ✅ | 实例 selfcheck |
| i18n 与无障碍 | `DICT.zh` / `DICT.en` 键集严格相等，新增 UI 文案全部走 `t()`；抽屉键盘 Esc、焦点归还、`focus-visible`、`prefers-reduced-motion` | ✅ | G12 / G27 |

### 1.3 五范式与数据内容

| 范式 | 落地作品 | 状态 | 核心特色与判据 |
|---|---|---|---|
| `task-chain`（P1） | **西游记** | ✅ | 81 难完整难簿原名（G24/G25 守护序列与字段实质），`LEVELS` 关联妖怪 `demons` |
| `faction-chronicle`（P2） | **三国演义** | ✅ | 124 核心人物 / 势力与编年轴 / 30 组演义 vs 史书对照（`labelA/versionA` 结构） |
| `relation-community`（P3） | **红楼梦、金瓶梅** | ✅ | 红楼家族关系与 15 条判词映射（判词判据与面板一致）；金瓶梅 51 人世情网络 + 词话/绣像/张评三系底本 |
| `anthology`（P4） | **儒林外史**（首落地） | ✅ | 37 个故事单元覆盖全部 56 回（区间并集机检），77 人核心圈，底本切片引文逐字核对，区分幽榜 91 候选与 55 黄榜 |
| `gazetteer`（P5） | 山海经（筹备中） | ⬜ | `CREATURES` 类别、契约与门禁已建（ADR-0058），数据未开工，书架为不可点占位卡 |

通用能力：五类 `canon` 封闭取值域（G6）、`WORKS` 与 `ENTRIES` 语义分离（ADR-0057）、`PASSAGES` 原文段落锚点（按人物关联，`entities → characters` 受 G28 守护）、`THEMES` 多方立场、`DIFFERENCES` 自述身份字段、`PATHS` 导读（显式声明为策展解读非考据）、`compute()` 可复算统计（每项带 `n` 与 `scope`，无公元纪年时时间轴计算诚实返回 `n=0`）。

### 1.4 OS 机制

| 能力 | 说明 | 状态 |
|---|---|---|
| 门禁体系 | **28 条门禁**（G1–G13、G16–G30）+ V1–V5 自证体系，当前全 PASS（退出码 0） | ✅ |
| 门禁自证 | `selftest.mjs` **110 项**（含 G11 篇目行 golden/mutant、G13 anthology ENTRIES golden 与 WORKS 冒充 mutant、V5 全门禁同时通过） | ✅ |
| 契约与工具 | `contract-fields.json` v1.5.1（含 `entries` / `creatures`）；`gen-claims.mjs`（选集 `entries>0` 时追加「篇目」行）；`start-work.mjs` 仅供骨架参考（儒林采用数据先行后原子转 enforce，见 ADR-0063） | ✅ |
| 母版单向流 | `stamp-template.mjs` 盖章 + `refresh-work.mjs` 刷新实例（只替换 `SKELETON`，`data/<workId>/*.js` 不在骨架清单内永不覆盖） | ✅（G1） |
| 语义与浏览器验证 | 实例 `selfcheck.mjs`（686 项）+ `probe.mjs`（50 项）+ 各书 `_verify-*.mjs` 探针；儒林另附一键自包含真实无头 Edge E2E `_verify-rulinsh-browser.mjs`（31 项，含图谱拖拽 pan 竞态回归；真实 `client.js` + 真实 Host 路由 handler） | ✅ |

---

## 二、尚未实现 / 未开工能力

| 能力 | 状态 | 说明 |
|---|---|---|
| 山海经（gazetteer）、水浒传（faction-chronicle）、聊斋志异（anthology）数据创作 | ⬜ 筹备中 | 书架占位卡片不可点入（`facts.json` 标 `scope: 'advisory'`），范式与契约已就位，按需按儒林开工范式启动 |
| `gazetteer` 范式真实实例落地 | ⬜ 待山海经 | 契约/门禁已就绪，待实例验证（参照本次 anthology 先补母版再接数据的经验） |
| 座次回归（水浒「可运行的论证」） | ❌ 仍拒绝 | 水浒未开工，缺座次结构化数据 |
| 剧透分级遮蔽（`spoiler` 实际拦截） | ⚠️ 框架在、决策不启用 | `spoiler.enabled=false`，名著结局按史源/差异对照呈现而非剧透门控（见 `OS/REGISTERS.md` T-1） |
| 云同步笔记/进度、跨设备账号体系 | ❌ 不做 | 本地纯离线设计，笔记与进度只存本机 localStorage |

---

## 三、明确不做（边界）

- 不做开放式 LLM 生成叙事或篡改原著事实的再创作（`ask_ai` 仅限基于检索片段的回答并标引用出处，`scope:free` 明示无原文出处仅供理解参考）。
- 不做全文阅读器/排版引擎（只做高价值 `PASSAGES` 原文锚点）。
- 不把 `tier` 字段用于未启用的剧透遮蔽；不为了填满分母编造未核实的人名、判词或引文。
