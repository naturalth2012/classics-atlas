# AGENTS.md · DeepSeekBook 工程入口

> 面向新加入的人或 AI 会话。**读完本文件应能在 10 分钟内定位代码、跑通门禁、知道规矩。**
> 详细事实见 [progress/](./progress/)；本文只做入口与硬约束。
> 结构参照 `D:\code\gdm-main` 的 `AGENTS.md`，按本项目规模裁剪。

---

## 1. 项目是什么

**JCP（Classics Plugins）＝ 中国古代名著的系列插件**，跑在 DeepSeek Harness 上。

每个作品是一个独立可安装的 DSH 插件（侧边栏面板 + Agent 工具），把一个名著整理成**可探索、可查询、可复核**的知识图谱。

**与既有两个图鉴的区别**（`D:\DeepseekAPP` 里的三体/中土）：

| 维度 | 三体 / 中土 | 名著系列 |
|---|---|---|
| 核心问题 | **剧透**门控（别提前告诉读者结局） | **史源**分层（脂本还是程甲本？演义还是三国志？） |
| 文本版权 | 只能标 `verbatim:false` 或极短摘句 | **公有领域**，可逐字直引、可做原文对照 |
| 可运行的论证 | 引力模拟（物理） | 关系中心性 / 图谱指标 / 史源构成 / 关卡缺口（纯计算，可复算） |
| 人物规模 | 59 / 68 | 三国 1200+，必须硬切核心圈 |
| 面板范式 | 一套 | **五套**（任务链/势力编年/关系社群/选集/地理志） |

**不做**：非名著的通用小说工具、开放式 LLM 生成叙事（那会脱离原著且无法验证）、实时数据接入。

---

## 2. 目录地图（三分：机制 / 产物 / 过程）

```
DeepSeekBook/
├─ AGENTS.md                     本文件（统一 AI 核心指南，唯一入口）
├─ README.md                     人读的简介
│
├─ OS/                           ★ 独立运行机制（改这里不影响任何插件运行）
│  ├─ JCP-OS.md                  宪法 v1.14：28 门禁 + 3 纪律 + V1–V5
│  ├─ CONTRACT-data.md           数据契约（五类史源、字段语义、增删流程）
│  ├─ CONTRACT-paradigm.md       五范式契约
│  ├─ contract-fields.json       契约的机器可读副本（G2 直接判定）
│  ├─ facts.json                 权威清单（作品登记、豁免、基线、分母欠账）
│  ├─ gates/
│  │  ├─ lib/core.mjs            公共层（载入、计数、SPOILER_KIND、路径常量）
│  │  ├─ run.mjs                 总调度 + V3a/V3b/V4
│  │  ├─ selftest.mjs            V1+V5 自证（110 项）
│  │  ├─ gen-claims.mjs          G11 生成器
│  │  ├─ extract-contract.mjs    契约抽取器
│  │  └─ g1…g30-*.mjs            28 条门禁，各自独立
│  └─ tools/
│     ├─ stamp-template.mjs      母版盖章
│     ├─ new-work.mjs            从母版生成实例
│     └─ refresh-work.mjs        母版 → 实例刷新（保护数据）
│
├─ plugins/                      ★ 插件（每个作品一个独立可安装包）
│  ├─ _template/                 母版（唯一真源，实例由它生成，不得反向修改）
│  │  ├─ engine.js               纯查询 + 图算法（零 I/O、零网络、零 await）
│  │  ├─ compute.js              纯计算：中心性/图谱指标/史源构成/关卡缺口（可复算）
│  │  ├─ index.js                Host：22 路由（1 书架 + 21 操作，带访问检查）+ 12 Agent 工具
│  │  ├─ client.js               Client：React 面板，无 JSX、无构建步骤
│  │  ├─ spoiler.js              分级遮蔽（白名单语义，默认关闭）
│  │  ├─ storage.js              存档校验纯函数（浏览器与测试共用）
│  │  ├─ data/                   数据层（按知识域拆分）
│  │  ├─ scripts/{selfcheck,probe,verify-compute}.mjs
│  │  ├─ locale/{zh,en}.json     cordis.patch.yml   package.json
│  │  └─ TEMPLATE-VERSION        母版哈希（盖章产物）
│  └─ classics/                  合集实例（西游记 + 三国演义，同插件多书）
│
└─ progress/                     ★ 过程与决策（不作为事实源）
   ├─ README.md                  分工表（想知道什么去哪）
   ├─ STATUS.md                  **唯一状态源**
   ├─ ROADMAP.md                 阶段路线 M0–M4 + 阶段陷阱
   ├─ adr/                       架构决策记录
   ├─ releases/                  可复核的版本事实
   ├─ reports/                   一次性报告（审计、落地记录）
   ├─ planning/                  方案（草案→定稿；被实现后标注被取代）
   └─ logs/                      按月工作日志
```

**三条边界**（违反会导致事实源失效）：

1. `OS/` 是**机制**，删掉它插件照样跑 —— 它只是检查器，不是运行时依赖。
2. `plugins/_template` 是**唯一真源**；`plugins/<id>` 只能由它生成或刷新，**禁止反向定义**。
3. `progress/planning/` 是**方案**，`OS/CONTRACT-*.md` 是**契约**。方案一经实现即被契约取代，文首须标注「已被 XXX 取代」。

---

## 3. 路径约定

`OS/facts.json` 里每个作品的 `dir` 有三种形态，由 `lib/core.mjs` 的 `resolveWorkDir()` 统一解析：

| 形态 | 例 | 用途 |
|---|---|---|
| `plugin:<id>` | `plugin:classics` → `plugins/classics` | **本系列作品（推荐）**，逻辑 id 与物理路径解耦 |
| 相对路径 | `../DeepseekAPP/three-body-atlas` | 外部参照件（advisory，可移植；缺失时门禁降级为 WARN） |
| 绝对路径 | `D:/DeepseekAPP/three-body-atlas` | 允许但不推荐（换机器即失效） |

`lib/core.mjs` 里的三个路径常量，改目录只改这一处：

```js
export const TEMPLATE_DIR = path.join(PLUGINS_DIR, '_template')
export const PLUGINS_DIR  = path.join(ROOT, 'plugins')
export const PROGRESS_DIR = path.join(ROOT, 'progress')
```

---

## 4. 常用命令

```bash
# 门禁（退出码 0 = 无 ERROR）
node OS/gates/run.mjs                      # 全部 28 条
node OS/gates/run.mjs G4 G11               # 只跑指定
node OS/gates/run.mjs --work xiyouji       # 只跑某作品（多书同插件时按 work id）
node OS/gates/run.mjs --verbose            # 连 WARN 也全列

# 门禁自证（V1 单条 + V5 全门禁同时通过）
node OS/gates/selftest.mjs
node OS/gates/selftest.mjs -v              # 逐条列出

# 母版 → 实例
node OS/tools/stamp-template.mjs           # 改完 _template 后必须盖章
node OS/tools/new-work.mjs --id <slug> --name <中文名> --paradigm <范式> --prefix <前缀>
node OS/tools/refresh-work.mjs --all       # 母版改动后刷新全部实例
node OS/tools/refresh-work.mjs --id xiyouji --dry   # 只看会动哪些文件

# 实例自检
cd plugins/classics
node scripts/selfcheck.mjs                 # 数据完整性 + 引擎行为 + 清单
node scripts/probe.mjs                     # 无浏览器渲染探针（结构，不含视觉）

# G11 的 CLAIMS 块（数字由机器生成，勿手改）
node OS/gates/gen-claims.mjs [workId]

# 契约初稿抽取（改契约前先看真实字段并集）
node OS/gates/extract-contract.mjs
```

---

## 5. 硬约束（违反必出问题）

1. **路由必须声明访问策略**（DSH 0.3.0 起）。`webServer.register` 的 `auth` 字段接受 `'anonymous' | 'required' | 'deny'`（或同步选择器），**默认 `'required'`**；宿主的 `webserver/authorize` 在 handler 之前完成认证，通过后把 `peer` 作为 handler 的第三个参数传入。母版显式写 `auth: 'required'`（不依赖默认值变化）。**旧 API `ctx.connection.requestRejection` 在 DSH 0.2.2-rc.2 已被移除**（升级指南：Use `admit` instead of `requestRejection`），不要再依赖它做准入；`makeGuard` 里只保留对旧版本 DSH 的兼容兜底。`auth: 'anonymous'` 只用于免凭据的资源/登录端点，`'deny'` 用于封禁路由。（实测：中土图鉴 23 条路由缺此检查，对无浏览器头部的请求返回 200 全量数据。）

2. **面板与工具必须调同一批 engine 入口**。不是「差不多就行」——G8 会判。母版的做法是把分派集中到 `searchAny` / `detailAny` 聚合入口，让同源成为**结构事实**而非人工承诺。计算同理：面板的分析页与 `classics_compute` 工具都走 `engine.compute()`。

3. **母版单向流**。改骨架只有两条合法路径：① 改 `plugins/_template` → 盖章 → 刷新实例；② 实例里发现的通用改进 → 写进母版 → 向下刷新。**禁止**在实例里改骨架。G1 会抓。

4. **内容文件绝不被母版覆盖**。`OS/tools/refresh-work.mjs` 的 `CONTENT` 白名单硬编码了 `data/*/<域>.js`（多书时按书分目录）、`data/index.js`、`catalog.js`、`README*.md` / `icon.svg`。新增内容文件时必须同步加进去，**否则会被空骨架覆盖**——这是本机制唯一不可逆的操作。

5. **契约字段不外溢**。数据里出现 `contract-fields.json` 未登记的键 ⇒ G2 ERROR。新增字段的流程是「改契约 → 改本文 → 全实例跟随」，不是「先用了再说」。

6. **id 规则**：`^[a-z0-9][a-z0-9-]*$`。同作品**同类别**内唯一；同作品**跨类别**允许（三体 `singer` 既是阵营又是人物）；**跨作品**必须唯一，否则是复制数据忘了改 id。名著跨版本重名用前缀区分（`sanguo-zhangfei`）。

7. **`canon` 用五类封闭取值域**：`底本` / `史书` / `续书` / `影视` / `游戏`。写「原著」「小说」「官方」一律 G6 ERROR。`works` 里的底本条目不写 `edition` 也是 ERROR。

8. **文档数字由机器生成**。README 的 `<!-- CLAIMS -->` 块只能由 `gen-claims.mjs` 写，手改会被 G11 抓。散文里写「N 位角色」这类数字，超过实测即 ERROR。

9. **UI 新增文案必须走 `t()`**。G12 是基线 + 增量：`plugins/<id>/baseline/cjk-literals.txt` 里的存量不动，**新增的一个都不许漏**。基线只减不增。

10. **不要给核心圈塞人**。进图谱（有 ≥1 条关系、非 `silent`）的人物数 ≤ 150（G5）。三国的正确做法是核心 120 进图谱、其余 1080 进名录（`silent: true`）。

11. **`npm` 包名用 scoped + `publishConfig.access: public`**，否则市场读不到。`engines.dsh` 用**当前运行版本作下界并带 prerelease 后缀**（2026-12-28 起 `^0.4.0-rc.1`；DSH 运行版本用 `cordis_inspect Runtime.getVersion` 查，不要从 profile 的 node_modules 猜），**不要用裸 `>=`**——那会接受 0.5.0，而 0.5 换 API 时声明拦不住。`^0.4.0-rc.1` 等价 `>=0.4.0-rc.1 <0.5.0-0`：接受 0.4.0-rc.1 及后续 0.4.x，拒绝 0.5。升级大版本时同步改这里与 `_template/package.json`（走母版盖章+刷新）。

12. **`plugin_manager` 会改 profile**。`install_bundle` / `remove_bundle` / `set_plugin` 影响该 profile 下**全部会话**，执行前必须用户确认。

13. **实体解析必须走统一入口**。引擎里凡接受实体标识的函数（`id` / `name` / `query` / `from` / `to` / `focus`），一律调 `resolveId(kind, key)`，**不要自己写一份姓名匹配**。`kind` 用复数（`characters`），与 `INDEX` 的键一致——传单数会让 `INDEX[kind]` 为 undefined 而**静默返回原值**，代码看起来完全正确但从未生效。G19 会判。

---

## 6. 28 条门禁速查

| # | 门禁 | 判什么 | 失败意味着 |
|---|---|---|---|
| **G1** | 母版漂移 | 母版哈希自洽 + 实例来源哈希 == 母版 + 实例骨架未被私改 | 有人绕过了单向流 |
| **G2** | 契约字段 | 实体键 ⊆ `contract-fields.json` | 字段分裂（六作品六套字段名） |
| **G3** | id 唯一 | 形态合规 + 同作品同类唯一 + 跨作品唯一 | 复制数据未改 id |
| **G4** | 引用完整性 | 所有指向性字段可解析 | 删人物忘清关系边 |
| **G5** | 核心圈上限 | 进图谱人物 ≤ 150 | 图谱变毛球 |
| **G6** | 史源分类 | `canon` ∈ 五类；底本须给 `edition` | 说不出是哪个本子 |
| **G7** | 未核率 | `verified:false` 占比不上升（`mode` 可配） | 靠堆量刷完成度 |
| **G8** | 面板/工具同源 | 供面板读的函数必须有对应工具（豁免白名单除外） | 面板显示 A、对话回答 B |
| **G9** | 分级单调性 | 提高档位不能让内容消失 | 遮蔽实现写成「恰好等于」 |
| **G10** | 分母可达性 | 「N 难/N 将/N 回」须有到达路径或登记欠账 | 写 81 难只做 60 关还不说 |
| **G11** | 文档数字 | CLAIMS 块 == 实测；散文数字不得超实测 | 抄了别的作品的数字 |
| **G12** | UI i18n | 无**新增**硬编码中文；基线只减不增 | 新控件忘了走 `t()` |
| **G13** | 范式合规 | `facts.paradigm` ∈ 五范式；该范式的必需导出非空 | 声明任务链却没有关卡序列 |
| **G16** | client 模块形态 | `window.__ModuleLoader__.load` 外壳 + 无 ESM 顶层导出 + `require('react')` + 模块 id == 包名 | 面板全空白（浏览器 SyntaxError） |
| **G17** | Host 工具形态 | 工具入参 schema 用 `parameters:`（含 `type: 'object'`），不用 `input:` | 工具全部注册失败，每轮对话报同一错误 |
| **G18** | C 层不变式 | 每幕 `canon:true` 选项 ∈ {0,1}；为 0 须 `noCanon:true`；`tone` 合法 | 「对照原著」的卖点失效 |
| **G19** | 实体解析一致性 | 接受实体标识的引擎入口，传 id / 中文名 / 别名都必须能解析 | 对话能查、工具查不到（本族已犯 6 次） |
| **G20** | client↔host 路由联测 | client.js 请求的每个路径都必须能命中 host 注册的 exact/prefix 路由；两侧 BASE 必须一致 | 面板能开但点进去全 404（插件完全不可用） |
| **G21** | 面板字段契约 | client 从路由响应读的每个顶层字段，必须真实存在于该路由的某个形态 | 字段名写错不抛错，只是静默渲染空白 |
| **G22** | 范式工具契约 | 按 `facts.paradigm` 检查 CONTRACT-paradigm.md 要求的工具是否真的注册 | 契约写了「必须有 *_faction 工具」但没人执行 |
| **G23** | 结局类型契约 | `outcome` ∈ 五值域；demon 必须有 outcome；非 unknown 须有 fate；outcome 与 fate 不得方向性矛盾 | 存活率只能靠正则猜 fate，实测会猜错 |
| **G24** | 关卡序列完整性 | `order` 必须是 1..N 连续；`id` 编号须与 `order` 对应；不得超过 `LEVEL_TARGET` | 关卡顺序错乱、完成度算错（20→40 数字在涨、语义已偏） |
| **G25** | 关卡字段实质内容 | `scene` 不得等于 `title`、`desc` 不得等于 `insight`（占比 ≤10%） | 字段填了但都是占位，81 关看起来完整实为 61 关空壳 |
| **G26** | 同类别同名实体 | 同作品同类别内 `name`/`title`/`term` 不得重复 | 同一实体被建了两个 id，G3 看不到（两个 id 都唯一） |
| **G27** | 面板交互密度下限 | 交互元素 ≥40、输入控件 ≥9、CSS 规则 ≥100；三态齐全；有抽屉+Esc；有 focus-visible 与 prefers-reduced-motion | 数据全对但页面只能看不能操作（本项目「合法但不正确」第三次） |
| **G28** | 引用字段语义唯一性 | 同一引用字段跨作品必须解析到同一实体类别 | 字段名相同但含义分裂（已抓 3 次） |
| **G29** | 数据可加载性 | 登记作品的 dataModules 必须存在、可 import、导出非空 | 数据语法损坏时其余门禁静默跳过，假绿 |
| **G30** | 范式选择正确性 | 作品 id 必须 ∈ `facts.paradigms[paradigm].appliesTo` 白名单（外部参照件豁免） | 范式错配（水浒式）当场红，不再靠人工审核发现 |

**V1–V5 是 OS 自己的判据**：V1 每条门禁有 golden+mutant 双 fixture；V2 回显含定位与实测值；**V3a** 代码面文档 ≤ 代码 × 0.5；**V3b** 过程面（`progress/`）≤ 代码 × 1.0；V4 `facts.json` 的数字可复算；**V5 全部 28 条必须能同时通过同一份完整 fixture**。

> **V5 是 2026-11-29 自审加的，不是原本就有的。** 原因：V1 的 86 项 fixture 全是「gateX/golden」与「gateX/mutant」——每次只跑一条，所以能证明「每条门禁会对自己的缺陷变红」，但**不能证明「同时满足全部门禁是可能的」**。G2×G6 的死锁正是这么漏掉的（写 `edition` ⇒ G2 红，不写 ⇒ G6 红）。这就是 oxniu 记录的「分项断言只验每一步对不对、不验整体还成立吗」。

---

## 7. 代码入口速查

| 关注点 | 位置 |
|---|---|
| 门禁调度与 V3/V4 | `OS/gates/run.mjs` |
| 门禁公共层（载入/计数/路径/SPOILER_KIND） | `OS/gates/lib/core.mjs` |
| 门禁自证（改门禁后必跑） | `OS/gates/selftest.mjs` |
| CLAIMS 生成（对标 oxniu `gen-index-counts`） | `OS/gates/gen-claims.mjs` |
| 契约抽取（改契约前先跑） | `OS/gates/extract-contract.mjs` |
| 母版引擎（查询/图算法/聚合入口） | `plugins/_template/engine.js` |
| 母版计算层（中心性/图谱指标/史源/关卡） | `plugins/_template/compute.js` |
| 母版 Host（路由 + 工具 + 访问检查） | `plugins/_template/index.js` |
| 母版面板（React，无构建） | `plugins/_template/client.js` |
| 分级遮蔽（白名单语义） | `plugins/_template/spoiler.js` |
| 存档校验（浏览器与测试共用一份） | `plugins/_template/storage.js` |
| 数据契约（字段 + 五类史源） | `OS/CONTRACT-data.md` |
| 五范式接口 | `OS/CONTRACT-paradigm.md` |
| 权威清单 | `OS/facts.json` |
| 当前状态 | `progress/STATUS.md` |
| 阶段路线与陷阱 | `progress/ROADMAP.md` |
| 决策记录 | `progress/adr/README.md` |

---

## 8. 文档导航

| 想知道 | 去读 |
|---|---|
| 现在做到哪、卡在哪 | [progress/STATUS.md](progress/STATUS.md)（**唯一状态源**） |
| 某个词什么意思 | [OS/GLOSSARY.md](OS/GLOSSARY.md)（术语表） |
| 插件有哪些能力、状态如何 | [OS/FEATURES.md](OS/FEATURES.md)（功能清单） |
| 有什么风险、欠了什么债 | [OS/REGISTERS.md](OS/REGISTERS.md)（风险与技术债登记册） |
| 阶段怎么分、出口条件 | [progress/ROADMAP.md](progress/ROADMAP.md) |
| 为什么用 Node 不用 PowerShell | [adr/0002](progress/adr/0002-gates-in-node-not-powershell.md) |
| 为什么 G12 是增量而非绝对 | [adr/0003](progress/adr/0003-g12-incremental-baseline.md) |
| 为什么两个旧图鉴不参与退出码 | [adr/0004](progress/adr/0004-advisory-scope-for-existing-plugins.md) |
| 为什么目录三分 | [adr/0007](progress/adr/0007-directory-os-plugins-progress.md) |
| OS 全文（17 门禁 + 纪律） | [OS/JCP-OS.md](OS/JCP-OS.md) |
| 数据字段与史源口径 | [OS/CONTRACT-data.md](OS/CONTRACT-data.md) |
| 五范式怎么选 | [OS/CONTRACT-paradigm.md](OS/CONTRACT-paradigm.md) |
| 某次发布的门禁数字/回滚 | [progress/releases/](progress/releases/README.md) |
| 立项分析与早期规划 | [progress/planning/](progress/planning/) |
| 某天具体做了什么 | [progress/logs/](progress/logs/) |

---

## 9. 变更分级与门禁

| 级别 | 典型变更 | 必需动作 |
|---|---|---|
| **L0 内容/文案** | 补人物、改摘要、加名句 | 改 `data/*.js` → `node OS/gates/run.mjs` → 必要时 `gen-claims` |
| **L1 缺陷修复** | 引擎 bug、显示错误 | 修 + 实例 `selfcheck` + 门禁；若改了某个门禁的**判定口径**，升 L2 |
| **L2 功能/口径变更** | 新增门禁、改 G? 的判法、加范式、改契约字段 | ADR + 改契约 + 全实例跟随 + selftest 补 mutant |
| **L3 结构变更** | 目录重构、母版架构、跨作品机制 | ADR + 计划 + 全量复验 + 发布记录 |

判断不准时按更高一级处理。

### 实施门禁

1. 改门禁的**判定口径**必须先有 ADR（「新增一条门禁」不需要，但「已有门禁改了怎么判」需要）；
2. 改契约字段必须先改 `contract-fields.json` 与 `CONTRACT-data.md`，再改数据；
3. 加/改门禁必须同时加 golden + mutant 到 `selftest.mjs`；
4. 提交前 `node OS/gates/run.mjs` 与 `node OS/gates/selftest.mjs` 必须双绿。

### 完成定义（DoD）

- [ ] `node OS/gates/run.mjs` 退出码 0
- [ ] `node OS/gates/selftest.mjs` 全绿（改了门禁时必跑）
- [ ] 受影响实例的 `scripts/selfcheck.mjs` 全绿
- [ ] 改了母版 → 已盖章 + 已 `refresh-work` + CLAIMS 数字未变（证明内容未动）
- [ ] 改了契约 → 全部 `enforce` 实例跟随，且 ADR 已记
- [ ] `progress/STATUS.md` 已更新（**唯一状态源**）
- [ ] 有发布事实 → `progress/releases/` 已记（含验证命令与回滚）
- [ ] 有影响结构的决策 → `progress/adr/` 已记

---

## 10. 多会话交接

一个会话结束前，至少留下：

- 当前目标与已完成内容（→ `STATUS.md`）；
- 未完成项与下一步（→ `STATUS.md` 的「待启动」）；
- 关键文件路径与决策链接（→ `adr/`）；
- 验证命令与最近一次结果（→ `releases/`）；
- 已知风险/阻塞（→ `STATUS.md` 的「已知边界」）。

**优先写入文件，不要只留在会话上下文里。**

---

## 11. 本项目特有的诚实边界

写在这里，防止后来者误以为自己看到的是全部。

1. **数据未联网逐条核对**。`verified: true` 只表示已按史源三分账的第一/第二层核对过；回目号与判词未与底本电子本逐字 diff。当前未核率 28.8%（基线 35%，`mode: report`）。
2. **G7 目前只统计不判定**。无历史值，首版判「不上升」会造成第一次提交必红。M3 起转 `enforce`。
3. **81 难已全部补齐**（81/81，完成度 100%），且每条 `title` 均为原著第 99 回难簿原名，`order` 连续。由 G24 守护序列自洽。
4. **视觉 / 暗色对比度 / 窄屏排版无法静态验证**。`probe.mjs` 只做结构检查。这三项必须在真实浏览器里看。
5. **advisory 的两个既有图鉴不参与退出码**。它们抓到的数字（三体 G12×324、中土 G12×164 等）是「门禁在真实代码上有效」的校准证据，**不是待修项**。
6. **`run.mjs` PASS ≠ 全项目零缺陷**。它只代表 `scope: enforce` 的本系列作品合规。
7. **三项「可运行的论证」中，两项已兑现、一项仍拒绝**。
   - ✅ **妖怪存活率已兑现**（2026-12-02，[ADR-0015](progress/adr/0015-demon-outcome-and-survival-rate.md)）：31 个妖魔、分母 29（排除 unknown）、**存活率 65.5%**（被打死 10 / 被原主收走 16 / 被收编 2 / 逃走 1 / 原著未明写 2），**31 只全部关联到关卡**。此前 ADR-0013 归因为「样本不足」是**判断错误**，真正根因是缺关联字段（`levels[].demons`）与结局无法机检（`characters[].outcome`）。现已补字段并新增 G23 守护。
   - ✅ **判词-命运映射已兑现**（2026-12-03，[ADR-0023](progress/adr/0023-hongloumeng-panci-mapping.md)）：红楼梦开工，**15 条判词全部结构化**，覆盖正册十二钗 12/12 + 副册香菱 + 又副册晴雯/袭人。复用现成 `quotes` 结构（不新增字段）：`speaker` 指向被预言者、`context` 记「判词原文 | 预言什么 | 应验在哪一回」、`verbatim:true` 保证原文直引。判词不是模糊暗示而是逐字对应（「玉带林」倒读谐林黛玉、「子系」合为孙、「人木」合为休、「两地生孤木」合为桂），因此**可机检**。`compute()` 能按人物聚合出「被几句判词预言、应验与否」。
   - ❌ **座次回归**：水浒未开工，仍拒绝。
   - ⚠ 存活率的两条限制：**「有无背景」仍未结构化**（只能从 fate/details 文本读，无法直接做交叉表）；样本量小，不能表述成「西游妖怪的普遍规律」。
   - ⚠ 判词映射的三条限制：**只覆盖 15 人不是全部 50 人**（副册与又副册在原著中本就未列全，这是原著的信息边界不是数据欠账）；**「应验」按程本回目写**（脂本只 80 回，没有黛玉之死、宝玉出家这些情节，所以「应验在哪一回」只能是程本，这本身是立场选择，已在每条 context 注明）；**未核率 0% 不可与三国的 13% 直接比较**（三国 differences 有 30 条历史遗留无 verified 字段，红楼是新写的）。
8. **计算结果的样本量必须随数字一起给出**。`compute()` 每项都带 `scope` 与 `n`；19 人子图的中心性不能表述成「三国全量」的结论。面板与工具都显示范围。
9. **G23 只判方向性矛盾，不判细语义**。`fate` 是自由文本，任何关键词匹配都有边界情况。判得太细会误报，误报会让人关掉门禁。
10. **通用代码里不能写死作品名**。`demonSurvival()` 的 `caveat` 初版写死「不能表述成『西游妖怪的普遍规律』」，而三国也调同一函数（n=0），页面上出现了「西游」二字。第二个作品进来时就会露出来。
11. **G24 只判序列自洽，不判标题是否忠于难簿**。它能抓 order 跳号/重复/id 错位，但抓不到「标题写错了但 order 对」。81 难标题与难簿的一致性目前只靠人工核对（`progress/reports/_verify-81.mjs` 可复跑）。
12. **定位 JS 数组边界不能用 `lastIndexOf`**。2026-12-02 写数据脚本时用 `lastIndexOf('\n]')` 找 `CHARACTERS` 的结尾，但文件里有多个数组，结果 11 个妖怪被插进了 `RELATION_TYPES`。门禁（G2/G3/G4）当场抓到。**教训：数组边界要用该数组自己的结束位置，不能用全文件搜索。**
13. **G25 只判「字段是否互相复制」，不判内容是否准确**。它能抓「scene 等于 title」这类占位，但抓不到「scene 写了一个错的地名」。字段质量的下限有门禁，上限仍靠人工。
14. **「字段填了」不等于「字段有用」**。2026-12-02 补 81 难时 scene/desc 全部是占位，81 关看起来字段齐全，实际 61 关是空壳。G2 判字段存在、G24 判序列自洽，都不管内容。**这是「合法但不正确」的第二次出现**（第一次是 lv25 有两条 demons 行，后者覆盖前者）。
15. **G21 曾对 AnalysisView 完全失明**。`Reader` 与 `AnalysisView` 都用变量名 `data`，但前者读 `/bundle`、后者读 `/compute`。`RESOURCE_READS` 只能登记 `data → bundle`，于是 AnalysisView 的 11 个字段读取**从未被检查**。实测：把 `data.factionTimeline` 改成不存在的字段，G21 仍 PASS。2026-12-03 修（按组件登记 `COMPONENT_READS`）并补回归 fixture。**门禁通过 ≠ 门禁覆盖。**
16. **fixture 缺陷会伪装成门禁通过，这是第四次**。G21 的 fixture 里 work id 是 `__WORK_SLUG__`（母版占位符），而 `ctxFor` 传的是 `'fixture'`，于是 `/compute/fixture` 返回 `{error:'unknown work'}`，被 `if (body.error) continue` 跳过 → `okCount=0` → 整节静默跳过 → mutant 永不失败。修法是先从 `/catalog` 取真实 work id（注意 catalog 是 **exact** 路由且返回字段叫 `books` 不是 `works`）。
17. **断言必须写进母版，不能只写实例**。2026-12-03 把 T7 断言写进实例 selfcheck（694 项），随后 `refresh-work` 用母版骨架覆盖实例，断言静默消失（回到 671 项）。母版是唯一真源，实例的骨架文件随时会被覆盖。
18. **T7 的三项时间类计算只在「year 是公元纪年」的作品上有意义**。三国 year='184'，西游 year='第 24–26 回'。`parseYear()` 对回目返回 null，于是西游的 `factionTimeline`/`characterSpans` 返回 `n=0` 加一句「无法计算」，**不是算出假时间轴**。这是正确的失败方式。
19. **T7 的「活跃」是代理指标**。原著不记生卒年，「某年活跃」只表示「该人物至少参与一个该年事件」，不是「该年活着」。势力演化图不能读成人口曲线。
20. **三国 `other` 势力在 200 年后无活跃，是数据覆盖不足**。样本只有 38 个事件，群雄（刘表、马腾等）在 200 年后的活动没被收录。这是数据欠账，不是计算错误，也不打算靠编造事件填补。
21. **「合法但不正确」已出现三次，这是判据设计的结构性盲区**。① `lv25` 两条 `demons` 行（每行单独合法）；② 61 关 `scene===title` 占位（字段都在、序列自洽）；③ 面板交互密度只有对标的 12%（25 条门禁全绿）。三次都是「所有门禁都通过，但东西不能用」。**门禁擅长判「有没有」，不擅长判「有没有用」。** G25/G26/G27 分别补上了这三处，但这个盲区本身没有消失 —— 下一种「合法但不正确」会换个地方出现。
22. **G27 只判静态存在，不判好用**。有抽屉不代表抽屉好用，有搜索不代表搜得准，交互元素够多不代表流程顺畅。这条门禁能防「功能被删掉」，不能证明「体验良好」。阈值取的是「修复后实测值的一半左右」，目的是**防回退**，不是逼着追平三体（120 vs 我们 29）。
23. **视觉验证至今仍未做过**。边界第 4 条从项目开始就写着「视觉/暗色对比度/窄屏排版必须在真实浏览器里看」，2026-12-03 这次补了骨架屏、抽屉、焦点环、`prefers-reduced-motion`，但**依然没有打开浏览器看过一眼**。补的全是结构，不是观感。这一条是「已登记但未执行」的欠账，不是「已解决」。
24. **SKELETON 文件回母版时必须保留占位符**。2026-12-03 我把实例的 `client.js` 直接 copy 到母版，把 `__PLUGIN_ID__` / `__PACKAGE_NAME__` / `__WORK_TITLE__` 全替换成了实例的实际值。后果：G16 判「模块 id == 包名」失败、G20 判「路径命中路由」失败、将来 `new-work` 生成的新实例 `PATH` 会指向 classics-atlas。**正确流程是「在母版里改，再向下刷新」，不是「在实例里改，再复制上去」。** 已加验证：与 `git show HEAD` 比对占位符集合，缺一个就报。
25. **门禁数的是源码字面量，不是运行时行为**。G27 的 golden fixture 我写成 `for (let i=0;i<24;i++) rows.push(h('button',{onClick}))`，运行时 24 个按钮、源码只有 1 处 `onClick` → golden 判失败。这不是门禁的 bug：静态分析只能看源码。**写 fixture 时必须按「源码里出现几次」而不是「运行时几个」来算。**
26. **`updatedAt` 是人工维护的日期，不是自动检测的**。2026-12-03 加书架「更新于」时，刻意**不用文件 mtime** —— mtime 在 `git checkout` / 重新 clone / 打包后会变成当前时间，于是所有书都显示「刚更新」，比没有提示更糟。代价是改完数据要手动同步 `catalog.js` 里的日期，忘了就落后于实际。这是「会过期」而不是「会说谎」的取舍。
27. **书架不判定「读完」**。只记「读过哪本」和「最后停在哪个 Tab」。一本书有十几个 Tab，无法可靠判定「读完」——编一个假的百分比不如不显示。收藏与进度都存在本地浏览器，换浏览器或清缓存就没了，没有账号体系也不做云同步。
28. **「推荐」没有实现**。用户建议里提到推荐分区，但只有 2 本书时推荐没有意义，也没有用户行为数据可以支撑推荐算法。等书到 5 本以上再考虑。当前用「继续阅读」和「我的收藏」替代——这两个是确定性信息，不需要算法。
29. **`package.json` 的 `files` 数组曾漏掉运行时文件**。2026-12-03 查证发现缺 `compute.js` / `engines.js` / `catalog.js`，还引用了集合化改造前的旧路径 `data/characters.js`。**这意味着打包发布后插件根本起不来**（`index.js` import `engines.js` 会失败）。已改通配并验证 21 个运行时文件全覆盖。教训：逐个列文件的写法在结构改造时必然漏同步，能用通配就不要逐条列。
30. **`preview.svg` 通过的是静态检查，不是视觉检查**。尺寸/viewBox/无文字/无外部资源/标签平衡/大小都验过，但**没有在浏览器里看过它渲染出来什么样**。诚实边界第 23 条依然成立：整个项目的视觉验证至今一次都没做过。

31. **占位书是「看得见但打不开」**。2026-12-03 上架 6 部筹备中的书（山海经/水浒/红楼/聊斋/金瓶梅/儒林外史），卡片保留但去掉 `role`/`tabIndex`/`onClick`，不可点入。这是有意的取舍：点进去看到空白比看不到更糟。代价是书架上有 6 张不可点的卡片，可能让人以为功能坏了。缓解措施是「✎ 筹备中」徽标 + `plannedFocus` 说明。用 `scope: advisory` 让它们不阻塞门禁退出码，开工时改一个字转 `enforce`。
32. **三国 230s–250s 的事件仍然稀疏（各 1–2 条）**。那是姜维北伐期，演义本身事件密度就低（九伐中原反复拉锯，单次战役戏剧性弱）。为了凑数给每次北伐编一条，会让时间线变机械、降低而非提升信息密度。这是有意保留的空白，与边界第 20 条同源：**数据欠账不靠编造填补**。
33. **史源差异只做了「演义 vs 三国志」二元对照**。没有区分毛宗岗本与嘉靖本的异文，也没有《三国志平话》与元杂剧的层次。三源以上对照会让每条的字段结构复杂很多（三个版本互有出入时怎么并排？），暂不做。当前 30 组全部是「演义说 A，史书说 B」的二元结构。
34. **`differences` 不在 G26 的检查范围内**。2026-12-03 手工发现既有数据里 `d-kongcheng` 与 `d-kongcheng2` 是同一事件的两条记录（都是空城计），已删较简的一条。G26 只查 `characters`/`places` 等实体类别的同名，不查 `differences`。要不要扩展是个开放问题——差异的「同名」判定比实体更模糊（同一事件的两种表述算不算重复？）。
35. **`loadBook()` 的注释曾与实现不符**。「@returns 找不到返回 null，不抛」写在注释里，但实现直接 `await book.load()`，占位书会让它抛 `ERR_MODULE_NOT_FOUND`，进而让 `/catalog` 的 `Promise.all` 整体 500。2026-12-03 加占位书时才发现。**注释与实现不符是最难发现的缺陷类型**——读代码的人会相信注释，不会去验证。已改为 `typeof book.load !== 'function'` 短路 + `try/catch` 兜底。
36. **判词-命运映射的「应验」按程本回目写**。脂本只存 80 回，没有黛玉之死、宝玉出家、贾府抄没这些情节，所以「应验在哪一回」只能是程高本的第 81–120 回。这不是笔误，是**立场选择**：判词预言的是脂本结局，但可查证的文本只有程本。每条 `context` 已注明。同理，`media: '史书'` 这个字段名是为三国（演义 vs 史书）设计的，套在红楼（脂本 vs 程本）上语义不贴切——改名会触发契约变更（L2），暂不改，在 README 里说明。
37. **红楼的势力划分是「家族」不是「政治阵营」**。贾/薛/史/王/他姓/空门——与三国的蜀/魏/吴性质不同。范式同为 `relation-community`，但网络的语义不同：三国的边是「同盟/敌对」，红楼的边是「血缘/主仆/情爱」。同一个 `compute()` 算出的中心性，在两种网络里的含义不能直接类比。
38. **同插件多书时，改一个 faction id 要改 50 处**。2026-12-03 开工红楼时，为避免跨作品 id 重复把 `other` 改成 `hlm-other`，结果 50 个人物的 `faction` 字段全部要跟着改——因为 `faction` 存的是 id 不是 label。**id 即引用，改 id 不是改一处。** 这条与边界第 6 条（id 跨作品必须唯一）是同一枚硬币的两面：唯一性要求加前缀，引用关系又让加前缀变成批量操作。
39. **多书插件的每本书要在 `facts.json` 里登记四项**：`dataModules`（数据入口）、`claimsFile`（G11 读哪个 README）、`unverifiedBaseline`（G7 基线）、`scope`（advisory/enforce）。漏任何一项都有一个门禁报错，且**报错信息不会说「你漏了登记」**——G13 会说「导出为空」，G11 会说「数字不符」。2026-12-03 开工红楼时四项漏了三项，逐个踩。
40. **`engine.bundle()` 与 engine 的其它入口会不同步**。2026-12-03 加情节页时，`engine` 有 `plot()`、`/plot` 路由也存在，**但 `bundle()` 的返回对象里没有 plot** —— 于是路由能取到、面板走 bundle 取不到。G21 抓到了（「data.plot 在 /bundle 返回结构中不存在」）。这是「能力建了但取不到数据」的第二层：第一层是「数据建了但没入口」（WORKS/PLOT），第二层是「入口建了但聚合接口没带上」。**加新的数据域时，bundle 是最容易漏的一处。**
41. **G2 只判「未登记字段」，不判「登记了的必需字段是否齐全」**。契约 `plot.allow` 含 `id`，而西游的 PLOT 段 `id` 是 `undefined`，G2 照样 PASS。allow 是白名单不是必需清单。结果是 `React` 的 `key` 拿到 undefined 会警告、按 id 索引的逻辑会静默失效。**已补数据 + 渲染层加兜底（`p.id || p.name || pi`），但门禁盲区本身还在。**
42. **注释写进 i18n 资源表会让 G12 误判**。G12 的键提取正则是 `(?:^|[{,])\s*key\s*:\s*(?!\{)`，要求键**前面紧邻 `{` 或 `,`**。我在 zh 块最后一个键前加了一行注释（末尾是汉字「对应」），于是下一行的键抓不到 → 报「1 个键只有 en、缺 zh 原文」。**这不是 G12 的 bug**：注释本就不该出现在资源表内部。教训是「资源表里不要写注释」，或者把说明移到块外。
43. **数据自带前缀时界面不能再加标签**。红楼 31 段 context 自带「预言：」「应验：」前缀，界面若再加一次标签会渲染成「预言：预言：才高而命薄」。**这个缺陷门禁全绿、逻辑看着也对，只有跑真实数据才暴露** —— 属于「合法但不正确」的第五次出现（前四次见边界第 21 条）。修法是渲染前检测前缀，有则只留内容。
44. **门禁判「形态对不对」，探针判「我的理解对不对」**。2026-12-03 写新视图探针时挂了 4 项，全是我的假设错：以为红楼只有 15 条判词是多段（实际 19 条）、以为西游没有 PLOT（实际有 1 段 14 beat）、以为西游不显示 plot tab（实际显示）。**如果只看门禁全绿就交付，这三个认知错误会写进文档。** 探针不是门禁的补充，是另一个方向的检查。
45. **字符串替换会静默吃掉相邻代码块**。2026-12-03 补 plot 渲染块时，我拿「works 块」当替换锚点，结果把 works 的代码体整个替换掉了。后果：`TABS.push(['works'])` 还在（tab 显示），但 `if (tab === 'works')` 分支不存在（点进去空白）。**门禁全绿、探针全过** —— 因为探针只验数据齐不齐，不验「tab 有没有渲染代码」。已给探针加「注册 ↔ 分支必须成对」的检查（16 个 tab 全过）。教训：**用大段代码当替换锚点时，先确认锚点不会被后续替换吃掉**；改完要 grep 一遍「注册的入口都有对应实现」。
46. **G12 报硬编码时，正确方向是「绕开这个字面量」不是「换个地方写」**。`w.canon.includes('底本')` 里的 `'底本'` 是 canon 的**数据值**，不是 UI 文案，但 G12 按中文字面量扫，不区分两者。第一次修法是把五类 canon 集中成 `const CANON = { BASE: '底本', ... }` —— **3 个 ERROR 变成 15 个**（五个中文值各算一处）。第二次修法才对：不引用 canon 值，改判 `w.edition ? 0 : 1`（G6 强制底本必须有 edition，所以「有 edition」≈「底本」），一个中文字面量都不引入。
47. **「同一字段名在不同作品里指向不同类别」没有门禁能主动发现**。2026-12-03 发现 `glossary.related` 在西游/三国指人物（19 处）、在红楼指术语（23 处）。**G2 只判「键是否登记在 allow 里」，不判语义；G4 只判「引用能否解析到目标类别」，但 `related` 不在它的检查范围** —— 于是这个分裂活了很久。**发现它纯属偶然**：我审计概念页时看到红楼 23 处引用全部解析失败，才追到根因。修法是拆成 `relatedCharacters` / `relatedTerms` 两个语义唯一的字段，并补了一个 G2 mutant 防止旧字段回归。但**主动检测仍然没有**：要发现「下一个语义分裂」，需要一条新门禁去扫「同名字段在不同作品里解析到不同类别的比例」，这条门禁未做。与第 21/43 条同源 —— 门禁擅长判「有没有」，不擅长判「同一个东西是不是同一个意思」。
48. **导读是解读，不是事实**。2026-12-03 加的人民史观导读（`data/*/paths.js`），每步的 `why` 是**我的解读**，不是原著明写。其中只有一处是可复算的：西游「有背景 12 只打死 0 / 无背景 19 只打死 10」——探针 `_verify-guides.mjs` 第 5 节复算这组数字。其余（如「曹雪芹写贾府的奢靡是有账本的」「屯田制实质是用国家权力重新分配土地与人力」）都是基于史实的推论，**不是原文**。立场本身印在页面顶部（「不是标准答案，你可以不同意」），所以读者知道这是谁的解释——但这不改变「它是解释」这个性质。**不要把导读当作考据引用。** 与第 33 条（史源差异只做二元对照）同源：本项目擅长说「数据里有什么」，说「这意味什么」时只能给一种读法并标明它。
49. **「建了能力但取不到」已经出现三次，这是同一种错误**。① 2026-12-03 加情节页时 `engine.bundle()` 漏了 `plot`（边界第 40 条）；② 同一天加导读时 `function paths()` 写好了，但忘了加进 `createEngine` 的返回对象与默认实例导出，结果 `e.paths is not a function`；③ 同一次还从三体搬了 `WORK_BY_ID` 与 `tierOfWork` 两个**本项目不存在的函数名**，运行时 `ReferenceError`。**三次都是门禁全绿、只有跑真实路由才暴露** —— G1–G27 没有一条执行运行时路径。教训：加新的 engine 入口时，必须同时检查四处（内部函数定义 / `createEngine` 返回对象 / 默认实例 `export const` / `bundle()`），漏任何一处都是「写了但调不到」。而且**从别的项目搬代码时，函数名不能想当然** —— 三体有 `WORK_BY_ID`、`tierOfWork`、`pathGuide`，本项目是 `INDEX.works`、`works[].tier`、`paths`。
50. **语义分裂第二次出现：`differences` 的 `book`/`screen`/`media`**。2026-12-03 发现三国 30 条的 `book`=演义、`screen`=三国志（史书）、`media`='史书'，而红楼 8 条的 `book`=脂本、`screen`=程本、`media` 仍是 '史书'——**38 条里没有一条是影视，`screen` 字段名却叫「影视」，红楼根本没有史书，`media` 全错**。更严重的是面板把两边硬编码成「小说写法 / 史书记载」，**红楼两边都是小说，页面在说谎**。与边界第 47 条（`glossary.related`）是同一模式：G2 只判键登记、不判语义，三个键都在 allow 里，于是错了很久。**两次都不是门禁发现的**：第 47 次靠「引用解析失败」偶然发现，这次靠「准备做史源对照时才逐条读数据」发现。修法同第 47 条——拆成 `labelA`/`versionA` + `labelB`/`versionB`，让数据自述身份，UI 不再硬编码；删 `media`。补 G2 mutant。**结论：边界 47 说的「主动检测没有」仍然成立，而且已经第二次证明它会复发。**
51. **「合法但不正确」第六次：测验答案恒在第一个位置**。2026-12-03 加测验时，`mk()` 用 `id:"ans"` 作答案标识，再按 id 排序 —— 结构完全合法、四选一、evidence 齐全、门禁全绿。但 `ans` 按字母序恒排第一，**12 道题答案全在位置 0**，用户第三次就会发现「选第一个」。**这是静态结构检查抓不到的**：选项数量对、答案标记对、不重复——每一项都合法，唯独「位置有规律」。探针 `_verify-quiz.mjs` 专门加了「答案位置不全是同一个」这一项才抓到。修法是按题号轮转位置。**与前五次同源**：门禁擅长判「有没有」，不擅长判「有没有规律可利用」。新增经验：**凡涉及「选项/排序」的生成，都要检查位置分布，不能只检查内容正确。** 另：同一次探针还暴露探针自身的 metric 错——短标签（3字 vs 2字）用「长度比例 33%」判失衡是数学失真，2/3 字视觉上无从判断，改用绝对字差。探针也需要探针（与第 44 条同源）。
52. **契约改了，门禁跟了，探针没跟**。2026-12-03 P0 把 `differences.book/screen` 拆成 `labelA/versionA + labelB/versionB`，契约、数据、母版 UI、selftest fixture 与 mutant 全部同步，25 条门禁与 88 项自证全绿。但 `_verify-hlm.mjs` 第 104 行还写着 `check('全部有 book + screen', di.every(d => d.book && d.screen))` —— **探针永远失败，不是数据回归，是探针断言没跟上 L2 契约变更**。这与 V5 抓的「契约改了 fixture 没跟」是同一模式，只是发生在探针层：V5 有 mutant 守着 selftest.mjs，探针没有类似机制。**结论：改契约字段时，除了「契约→数据→UI→selftest」，还要 grep 全部 `progress/reports/_verify-*.mjs` 里的旧字段名。** 这次靠最终回归才抓到——如果只跑门禁就交付，会带着一个假失败。
53. **语义分裂第三次出现：`themes.related` 在三国指人物、红楼指议题**。2026-12-05 建 G28 探测时抓到：三国 3 条议题的 `related` 指向人物 id（关羽/刘备/曹操等 8 处），红楼 4 条议题的 `related` 指向**其他议题 id**（t-qing/t-nvxing 等 8 处，构成议题互链图）。UI 把两类 id 一律当人物 id 渲染，红楼点开议题关联是**空抽屉**。这是边界 47（glossary.related）与 50（differences.book/screen/media）之后的第三次，G2/G4 依旧全绿。**这次不是偶然发现**：先写探测证明门禁该存在，探测直接抓到活缺陷，再把探测变成 G28。修法同前两次——拆成 `relatedCharacters` + `relatedThemes` 两个语义唯一字段。G28 声明「引用字段→期望实体类别」表，逐 enforce 作品统计落点，跨作品不一致即 ERROR；跳过 advisory（边界5）、忽略 id 跨类别复用（边界6）与悬空（G4 职责）。顺手修了 G4 自己——它第 77–81 行还在检查边界 47 就删掉的 `glossary[].related`，**守门人还盯着旧门**。G28 自身第一次跑也暴露两个缺陷：返回 `{errors,warnings}` 不符合 run.mjs 的数组契约、advisory 的合法 id 复用造成 5 个假阳性——**门禁自己也需要 golden+mutant 验证**。局限：G28 只覆盖 11 个已知字段（新字段不登记就看不到，与 G4 同弱点），只判跨作品不一致（全作品都错不报）。
54. **照搬别家的阈值会让筛选失效：「合法但不正确」第七次**。2026-12-06 对比三体时看到它的时间线用 `importance>=3` 做「只看转折」，我第一反应是照搬。实测才发现：三国 59/60、红楼 24/24 的事件 importance 都 ≥3，照搬等于没筛选；改用中位数阈值在三国/红楼又得到 0 条（median=5，`>median` 全灭）。**同一个数字阈值，在不同数据的作品上从「筛掉 87%」变成「筛掉 0%」和「筛掉 100%」** —— 阈值本身合法、代码也对，但语义完全失效。修法：改用相对算法（按 importance 降序取前 1/3），三本书都稳定 33%，不写死数字。**教训：从别的项目搬「阈值」比搬「函数名」（边界49）更危险——函数名错了会当场报错，阈值错了静默失效，门禁全绿。** 凡涉及阈值，都要在全部作品上实测分布，不能假设「他们的量纲和我们一样」。与前六次同源：门禁擅长判「有没有」，不擅长判「有没有用」。另：同一次 P2 验证里，探针只查「后果侧 desc 有无因果词」，漏掉因果词写在「前因侧」的情况（张飞遇害 desc 末尾「夷陵之败由此埋因」），把 5 条真因果误判成无据——**探针也需要探针**（边界44/51 同类）。
55. **兄弟组件越界引用局部变量 = 确定的运行时崩溃，门禁全绿也抓不到**。2026-12-07 Reader 点书白屏：differences 分支引用 `diffPick`，但它只定义在兄弟组件 `AnalysisView` 内——`ReferenceError` 必然发生，整页白屏。同类还有两处：`charDetail` 定义在 Reader 内却被 GraphView 越界调用；GraphView 解构的 `factions` 从未被 Reader 传入。**三个 bug 全部来自 12-03 的改动，用户误以为是昨晚的改动**——真实触发条件是 localStorage 记住的 tab 恰好落在 differences（清缓存或停在 overview 就不复现）。`node --check` 只验语法、G16/G20/G21 只验形态/路由/字段，**没有任何门禁做词法作用域分析**。这是「门禁通过 ≠ 门禁覆盖」（边界15）的新一例：**变量在词法作用域里不存在，静态全合法、运行时才炸**。修法：state 移到真正的使用者组件；共享函数提升到 factory 顶层并把依赖改为参数（注意别传调用方也没有的变量——GraphView 没有 `charName`，改传 `chars` 由函数内部构造 Map）。新增 `_verify-scope.mjs`（31 项）做作用域回归。**教训：排查时若「模拟全过但真实 UI 挂」，优先怀疑作用域/引用，而不是继续加模拟**——DSH 官方验证文档明确禁止用模拟 React/DOM 替代真实浏览器，模拟全过恰恰说明它覆盖不到真实故障点。这次真正定位靠的是独立代码审查的词法作用域分析，不是我写的十几个 mini-React 模拟。另：安装目录 `~/.dsh/profiles/desktop/node_modules/@naturalth2012/classics-atlas` 是指向工作目录的 Junction，改工作目录即生效，无需 Copy（曾误报「无法用自身覆盖」）。
56. **功能审核发现「没有原文」比「图论算得准」重要得多**。2026-12-07 做多软件对比审核时发现：名著插件最独特的能力是图论中心性（西游孙悟空介数 1257），但**读者不需要算就知道孙悟空是中心**；它输得最惨的是「一个字原文都没有」——古籍软件有全文检索，微信读书有完整原文。**需求密度最高的能力恰好是投入最多的能力的反面**。修法：加 `passages` 原文段落锚点（三本各 15 段），`entities` 关联人物，人物抽屉显示「原文出处」。**关键取舍：不做全文阅读器**——那是微信读书的赛道，需要排版引擎；只做高价值段落锚点，让「作者写的」压过「编辑写的 summary」。另一条诚实纪律：**原文未经电子底本逐字 diff**，未核对的段落标 `verified:false` 并在面板显示「（未逐字核对）」——西游 11/15、三国 8/15 都标了。**「说了多少」不重要，「哪些话是确定的」能被看见才重要**。另：G8 第一次拦住真实缺陷——加了 `/passages` 路由却没加 Agent 工具，报「面板可见、对话不可达」（边界 49「建了能力但取不到」的反向：这次是「建了入口但没工具」）。还有：改 `charDetail` 签名后两个旧探针假失败（边界 52 复发）——接口变更必须 grep 全部探针。
57. **selfcheck/probe 是源码字面量检查，注释也会命中**。2026-12-07 P3 做本地笔记导出时用了 `document.body.appendChild(a)` 触发下载，被 `assert(!client.includes('document.body'))` 当场抓到——这是硬约束（UI 插件不得写 DOM），修法是用 detached anchor 直接 `a.click()`。**但改完代码后探针仍失败**：我的注释里写了「不 append 到 document.body」这句话，字符串包含检查连注释一起算。改注释措辞才通过。**经验：本项目的静态判据看的是源码文本，不是语义；注释里的关键字也会触发**。同类：边界25（G27 数的是源码字面量不是运行时行为）、边界42（注释写进 i18n 表让 G12 误判）。另：模块级函数（factory 顶层但不在组件内）里写中文会触发 G12——它没有 t，中文必须由调用方以参数注入（本轮 `exportNotes` 的 `desc` 参数）。还有：边界52 第三次复发——`charDetail` 签名又加 `workId` 参数，三个旧探针假失败；**接口变更必须 grep 全部探针**，这条已经三次证明会复发。
58. **新增母版文件必须同步进 SKELETON 清单，否则实例里根本不存在**。2026-12-07 P4 加 AI 问答三模块（ai-store/ai-history/ai-llm），改完母版、盖章、refresh 后 G20 报 `Cannot find module .../ai-store.js`——refresh 只复制 SKELETON 里列出的文件，新模块没登记，实例里压根没有这三个文件。修法是把它们加进 `OS/gates/g1-template-drift.mjs` 的 `SKELETON` 数组。**这与边界29（package.json files 漏运行时文件）是同一模式的两处**：一处管打包发布，一处管母版→实例刷新。清单漏一项，该文件在实例里就等于不存在——而且报错信息不会说「你忘了登记 SKELETON」，只会说模块找不到。另：G20 会**真的执行 apply()**，所以新增 import 缺失会在门禁阶段当场暴露（这是 G20 的价值）。
59. **公共领域电子本本身可能是残缺/错拼本，引用或核对前先跑「语料完整性预检」；URL hash 深链要三参数齐全才算可分享**。2027-01-01 开工《儒林外史》（[ADR-0063](progress/adr/0063-rulinsh-launch.md)）时实测 Project Gutenberg **#24032 在第 1 回后直接跳第 12 回（缺第 2–11 回）且第 21 回重复粘贴两次**——若像金瓶梅 ADR-0062 那样先凭记忆写数据再拿它核对，核心前半部会被误判成「不存在」。后改用维基文库逐回校录本并把所有引文做成脚本从底本直接切片（零手打）。同次真实浏览器 E2E 抓到存量 hash 深链三处断点：切 tab 提前 `return` 丢 `open`、hash 不写 `work` 导致外层 `Page` 冷启动停在书架、白名单含 Reader 未实现的抽屉类型造成「有状态无渲染」。修后 hash 统一携带 `work/tab/open` 并监听 `popstate`；**分享深链验证必须用整页冷加载（换查询参数），不能用同文档改 hash 冒充刷新**。另外，首次对插件做了真实无头浏览器对比度/几何机检（抽屉对比度 19.27:1 / 13.62:1），但截图人眼审看仍需具备图像输入能力的模型或人工完成——边界第 23 条的「人眼看图」不能拿「机器量对比度」冒充。
60. **React setState 的 updater 在渲染期才执行，绝不可读可变 ref——事件期同步快照**。2027-01-01 用户实测「拖动图谱后整个插件白屏」：`onPointerMove` 写 `setView((v) => ({ ...v, x: pan.current.ox + ... }))`，updater 被推迟到渲染期才执行，而同一事件序列里 `onPointerUp` 已把 `pan.current` 置 `null` → 渲染期 `null.ox` TypeError → 无错误边界整棵 React 树卸载。缺陷自 2026-12-03 力导向图改版起存在 29 天、门禁全绿——G1–G30 与 selfcheck/probe 都是静态检查，不执行交互路径（「合法但不正确」第 9 次），只有真实无头浏览器合成指针事件序列才跑红（`Cannot read properties of null (reading 'ox')`，堆栈经 `GraphView → useState` 证明异常发生在渲染期而非事件期）。修法：事件期同步捕获快照 `const p = pan.current; if (!p) return; ...`，updater 只读局部闭包值。连带两条测试基建教训：① CDP `Runtime.evaluate` 的 `returnByValue:true` 不能返回 DOM 节点（报 `Object reference chain is too long`），断言请返回字符串/布尔；② 合成 `PointerEvent` 没有活跃 pointer，直接派发会让真实的 `setPointerCapture` 抛 `NotFoundError` 污染错误计数——测试期对 `svg.setPointerCapture` 打桩并在 `finally` 还原。
