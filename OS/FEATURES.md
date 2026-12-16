# 功能清单（Features）

> 单一视图回答：「当前插件到底有哪些能力、状态如何、由哪条门禁守着」。
> 与 `STATUS.md` 分工：STATUS 讲「做到哪了」（动态），本文讲「有哪些功能」（相对稳定）。

---

## 一、已实现能力（v1.4，合集实例：西游记 + 三国演义）

### 1.1 Host 半部（`plugins/_template/index.js`）

| 能力 | 说明 | 状态 | 门禁 |
|---|---|---|---|
| Agent 工具注册 | 10 个工具（search/detail/relation/timeline/graph/levels/journey/theme/meta/ask），**全部接受可选 `work` 参数**；面板与工具走同一 engine 聚合入口 | ✅ | G8 / G17 |
| HTTP 路由 | **恒定 19 条**：1 条 `exact` 书架 + 18 条 `prefix` 操作路由（`/<op>/<work>`）。DSH 不支持 `:param`，故 op 段静态、work 段由 handler 切。不随书数增长 | ✅ | 实例 selfcheck |
| 路由访问检查 | DSH 0.3.0：路由声明 `auth: 'required'`，宿主 `webserver/authorize` 完成认证（未认证 401）；旧版 `requestRejection` 仅留兼容兜底 | ✅ | 实测未认证 curl 返回 401 |
| 同源数据 | 面板与工具共用 engine，不可能「显示 A 答 B」 | ✅ | G8 |
| 多书隔离 | 每本书一份 `createEngine(data)`，缓存于 `engines.js`。查三国不会命中西游记 | ✅ | 实例 selfcheck |
| 实体解析统一 | `resolveId(kind,key)` 接受 id / 中文名 / 英文名 / 别名；所有入口共用 | ✅ | G19 |
| 分级遮蔽接口 | `tierSummary` 路由 + 白名单遮蔽**框架** | ⚠️ 框架在、规则空；**已决策不实现**（结局是文化常识，需求由 DIFFERENCES 页承载，见 REGISTERS T-1） | G9 |

### 1.2 Client 半部（`plugins/_template/client.js`）

| 能力 | 说明 | 状态 | 门禁 |
|---|---|---|---|
| 模块形态 | `window.__ModuleLoader__.load({id, factory(require)})` | ✅ | G16 |
| React 面板 | **两级**：书架页（书目卡片）→ 阅读器页（4 标签页）。主题变量，窄屏断点 | ⚠️ 结构已过 probe，**未人工目视** | probe |
| 双语 | 界面文案走 `t()`，跟随宿主 locale | ✅ | G12 |
| 存档校验 | 纯函数版本化校验（浏览器与测试共用） | ✅ | 实例 selfcheck |
| 侧边栏注册 | `sidebar.panellist` 用 `id`/`order`/`label`（宿主 catalog 契约） | ✅ | probe / G16 |

### 1.3 数据与内容

| 能力 | 说明 | 状态 | 门禁 |
|---|---|---|---|
| 五类史源 | 底本/史书/续书/影视/游戏 | ✅ | G6 |
| 六类基础实体 | 人物/事件/地点/术语/名句/作品（+宝物/技术/纪元/议题/差异/关卡等） | ✅ | G2 |
| 西游记数据 | 18 人物 / 50 关系 / 17 事件 / 11 地点 / 10 宝物 / 8 术语 / 10 名句 / 20 关卡 / 3 议题 / 6 差异 | ✅ | G11 |
| 三国演义数据 | 19 人物 / 47 关系 / 19 事件 / 8 地点 / 5 宝物 / 7 术语 / 5 名句 / 6 纪元 / 4 叙事弧 / 3 议题 / 4 差异（`faction-chronicle`，无关卡序列） | ✅ 最小样本 | G11 / G13 |
| 加书流程 | 写 `data/<work>/` 六个文件 + `catalog.js` 加一条 → 完成。**代码零改动**（2026-12-02 实测） | ✅ | 实例 selfcheck |
| 图谱算法 | 关系图 / 最短路径 / 邻居 / 计数 | ✅ | 实例 selfcheck |

### 1.4 OS 机制

| 能力 | 说明 | 状态 |
|---|---|---|
| 14 条门禁 | G1–G13 + G16，全部可执行 | ✅ |
| 自证 | `selftest.mjs` 38 项（含 V5 全门禁同时通过） | ✅ |
| 契约生成 | `extract-contract.mjs` 抽取字段并集；`gen-claims.mjs` 生成数字块 | ✅ |
| 母版工具 | `stamp-template` / `new-work` / `refresh-work` | ✅ |
| 权威清单 | `facts.json`（作品登记、豁免、基线、分母欠账） | ✅ |

---

## 二、规划中能力（未实现，按优先级）

| 能力 | 对应方案 | 状态 | 前置 |
|---|---|---|---|
| **多底本实战**（红楼梦脂/程甲/程乙） | `planning/10` 期 2 | ⬜ | 期 0 契约补齐 |
| **faction-chronicle 范式**（三国） | 同上 期 1 | ⬜ | 同上 |
| **C 层 `avatars` 数据** | `planning/09` 期 4/5 | ⬜ | G18 |
| **A 用户态书架**（Host 侧 shelf.json） | `planning/09` 期 1 | ⬜ | storageDomain 探针 |
| **单插件多作品** | `planning/06` / `09` 期 2 | ⬜ | A 用户态 |
| **B 读者类型** | `planning/09` 期 3 | ⬜ | 单插件多作品 |
| **C 层 EVENTS 复用** | `planning/10` 期 6 | ⬜ | 契约 + G18 |
| **G17 用户态同源 / G18 C 层不变式 / G19 字段消费点** | 审核报告 | ⬜ | 各自前置 |

---

## 三、明确不做（边界）

| 项 | 理由 |
|---|---|
| 剧透遮蔽的**实际规则** | 结局是文化常识；价值在 DIFFERENCES 对照而非藏起来（见 REGISTERS T-1） |
| 每本都做满 C 层 | 成本 120–220 人日，不可行（`planning/08`） |
| 跨作品实体（玉皇大帝双体系） | 价值要 5–6 本后显现，留 v3 |
| 实时数据接入 / 开放式 LLM 生成叙事 | `AGENTS.md` §1 明确不做 |

---

## 维护规则

新增功能时同步更新「状态」与「门禁」两列；功能下线时标「已废弃」并注明替代项，不直接删除。
