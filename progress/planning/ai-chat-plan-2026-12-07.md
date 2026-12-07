# 方案：名著插件「对比阅读 AI 问答」tab

- **日期**：2026-12-07
- **级别**：L3（首次让 LLM 进入面板主流程 + 新持久化 + 多路由）
- **前提**：用户接受「带原文出处的问答」+「引用无法 100% 机检」两条边界
- **定位**：跨模型对比阅读——同一问题换模型，对比各自引用了哪些原文

---

## 〇、对前一份分析的更正

`ANALYSIS-ai-chat-tab-2026-12-07.md` 里我写「观妄没有插件内模型选择器」——**这是错的**。
只读了 `host/llm.js` 的早期注释（Q1 定案），没读前端和后来的 P3 迭代。

事实（重新核实）：
- 观妄 `client/index.js` 有模型选择器（L141 `model.toggleHint`、L952 持久化、L1386 折叠行）
- 显式选择存插件自己的 `/state`，**不改 DSH 全局默认**，模型下线自动回落（L983-985）
- `host/routes.js` 有 `/models` 路由（L567-677）：`llm.listProviders()` + `listModels()` + `resolveModelInfo()`
- `POST /analyze`（L198-317）：面板显式 selection 优先，否则回落 `agentDefaultModel.currentSelection()`
- `host/history.js`：100 条 FIFO、textHash 分组、版本标注

**用户的原始设想完全成立**，下面按这个形态做。

---

## 一、设计总览

### 1.1 与项目定位的关系

不违背「不做开放式 LLM 生成叙事」——我们做的是**基于已检索原文的问答**，不是让模型编故事。
三个约束（用户已接受）：
1. 回答必须基于检索到的带 id 原文片段
2. 每条断言带 `[来源: sg-p11]`，检索不到就明说「这套数据里没有相关记录」
3. 记录链含机器可核对的 `citedIds`——这是对比阅读的核心可机检维度

### 1.2 数据流

```
用户提问 + 选模型
   ↓
Host /ask-ai:
   ① 检索 context：engine.searchAny(q) + engine.passages({character}) + differences
   ② 构造带 id 的原文片段（≤8000 字）
   ③ ctx.get('llm').stream({ provider, model, system, messages, purpose })
   ④ 解析回答中的 [来源: xxx] → citedIds（正则提取，可机检）
   ⑤ 记录 { question, model, citedIds, answer, at }（100 条 FIFO）
   ↓
Client: 回答渲染 + 出处 chip 可点开原文 + 对比视图
```

---

## 二、Host 改动

### 2.1 新模块（仿观妄，精简）

| 文件 | 职责 | 借鉴 |
|---|---|---|
| `llm.js` | `resolveSelection` / `askOnce` / 流消费 / 引用解析 | 观妄 llm.js，去掉高危拦截（名著无毒理风险） |
| `history.js` | `buildRecord` / `appendRecord` / `listHistory` / `compareHistory` | 观妄 history.js，记录字段换成 citedIds |
| `prompt.js` | system prompt：强制引用格式 + 无出处承认不知道 | 自建，参考 analyst.md 的契约纪律 |

### 2.2 新路由（注意 DSH 路由约束）

- `GET /plugins/classics-atlas/models` — 可用模型清单（listProviders + listModels + current）
- `GET/POST /plugins/classics-atlas/ai-state` — 模型选择的持久化（**一个注册内用 req.method 分支**，观妄 routes.js 文件头注明的坑）
- `POST /plugins/classics-atlas/ask-ai` — 问答
- `GET /plugins/classics-atlas/ai-history` — 历史列表（按 question 分组）
- `GET /plugins/classics-atlas/ai-compare` — 同问题跨模型对比

**关键约束**：我们的 `wrapHandler` 只允许 GET/HEAD（index.js:184）；需要扩展或在 OPS 体系外单独注册。参考观妄：同一路径的 GET/POST 必须在**一个注册内**用 `req.method` 分支——重复 (kind,path) 注册会抛错。

### 2.3 存储

**决策（审核修正）：Host 侧 state.json（仿观妄），不用 localStorage。**
理由：
- 跨模型对比记录是「资产」，换浏览器/清缓存不该丢（localStorage 做不到）；
- 我们已有的笔记放 localStorage 是因为它是「随手记」，问答历史不一样；
- 观妄的 `host/store.js` 模式（串行队列 + state.json + 100 条 FIFO）已验证过并发安全。

- 路径：仿观妄 store.js，放插件自己的数据目录（serialize 写，防并发覆盖）
- 上限 100 条 FIFO
- **不改 DSH 全局默认模型**（模型选择存我们自己的 state）
- 模型选择持久化也放同一 state.json（`/ai-state` 路由读写）

### 2.4 Agent 工具

G8 要求「面板可见 ⇒ 对话可达」。

**决策（审核修正）：加 `classics_ask_ai` 工具，不做豁免。**
理由：
- 加豁免要改 G8 判定口径（L2 门禁变更），影响面比加一个工具大；
- 工具版在主会话也有价值——Agent 可以直接调它做「带原文的问答」，而不是裸调 LLM；
- 门禁存在就有道理，绕过它比满足它更危险（边界 21「合法但不正确」的教训）。

工具与路由共用同一个 `askOnce` 函数（G8 同源），工具从 `exec.agent.ctx` 取 llm 服务，
路由从 `webCtx` 取。历史记录也共用同一个 store 实例（观妄 P2-7 的双实例坑：
index.js 必须把 store 传给 registerRoutes，否则两个实例互相覆盖丢更新）。

---

## 三、Client 改动

### 3.1 新 tab：`ai`（对比阅读）

放在 `guides` 之后（第 3 位）——它是内容消费功能，不该埋在后面。

### 3.2 组件结构

```
AITab
├── 模型选择行（折叠）：provider/model 下拉 + 当前模型标识
├── 问题输入（textarea + 发送按钮）
├── 回答区：
│   ├── 模型名 + 时间
│   ├── 回答正文（按 [来源: id] 切成文字 + chip）
│   ├── 出处 chip 可点开原文抽屉（复用 passages 数据）
│   └── 警告条：「AI 回答，出处仅供参考，请点开原文核对」
├── 历史列表（按问题分组，点击回看）
└── 对比视图：同一问题（textHash）下各模型回答并排 + citedIds 差异
```

### 3.3 关键交互

- 出处 chip：点 `[来源: sg-p11]` → 打开一个抽屉显示该 passage 全文（复用 `data.passages`）
- 无出处回答：显示灰色「这套数据里没有相关记录」
- 对比视图：两个模型并排，高亮各自的 citedIds 差异（谁引用了对方没引的段落）
- 模型持久化：存 localStorage (`jcp:ai-model`)，不写 DSH 全局

---

## 四、门禁与验证

| 项 | 处理 |
|---|---|
| G8 豁免 | ADR 说明 + 白名单加 `askAI` |
| G20 路由联测 | 5 条新路由加入 RESOURCE_READS |
| G21 字段契约 | 新响应字段登记 |
| G12 i18n | 全部走 t() |
| 新探针 | `_verify-ai-chat.mjs`：引用解析、历史 FIFO、对比分组、模型回落 |
| 诚实边界 | UI 警告条 + ADR 写清「引用无法 100% 机检」 |

---

## 五、审核（自审）

| 检查 | 结论 |
|---|---|
| 是否违背「不做 LLM 生成叙事」 | ❌ 不违背——基于检索原文，不是编故事 |
| 是否可复核 | ⚠ 部分——citedIds 可机检，回答文本不可 |
| 是否重复 DSH 主会话能力 | ⚠ 部分——但「带出处 + 跨模型对比 + 锚定本书数据」是主会话没有的 |
| 母版单向流 | ✅ 全改 _template → stamp → refresh |
| 是否改 DSH profile | ❌ 不改全局模型；只写自己的 state.json |
| 存储有界 | ✅ 100 条 FIFO |
| 可回滚 | ✅ 独立 commit；L3 改动需 ADR + 发布记录 |
| 成本 | 每次提问消耗 token（用户主动触发，有心理预期） |
| 视觉验证 | ⚠ 仍不能（边界 23） |

**风险最高的一点**：这是首次让 LLM 进入插件面板主流程。若实现不当，会让用户误以为「插件里的一切都是 AI 生成的、不可信」，反而稀释现有可复核数据的价值。**缓解**：回答区强制显示警告条 + 出处 chip 可点开原文 + ADR 明确边界。

---

## 六、执行顺序

1. **P4-a** Host 三模块（llm/history/prompt）+ 5 路由 + 存储
2. **P4-b** Client AI tab（模型选择 + 问答 + 历史 + 对比）
3. **P4-c** 门禁豁免 + 探针 + ADR/边界 + 全量验证

每步独立提交。

---

## 七、方案审核结论（自审，已定案）

三个开放问题我自行拍板，不再追问用户：

| 问题 | 决策 | 理由 |
|---|---|---|
| G8 豁免 vs 加工具 | **加 `classics_ask_ai` 工具** | 豁免要改门禁口径（影响面大）；工具在主会话也有价值；绕过门禁比满足门禁危险 |
| 存储位置 | **Host state.json（仿观妄）** | 对比历史是资产，不该因清浏览器缓存丢失；观妄串行队列模式已验证并发安全 |
| 分步 vs 一次 | **三步分提交** | 符合工程纪律，每步可独立验证/回滚 |

**最终审核表**：

| 检查 | 结论 |
|---|---|
| 违背「不做 LLM 生成叙事」？ | ❌ 不违背，基于检索原文 |
| 可复核性 | ⚠ 部分：citedIds 可机检，回答文本不可（用户已接受） |
| 与 DSH 主会话重复？ | ⚠ 部分，但「带出处+跨模型对比+锚定本书数据」是主会话没有的 |
| 母版单向流 | ✅ 全改 _template → stamp → refresh |
| 不改 DSH 全局模型 | ✅ 模型选择存自己 state |
| 存储有界 | ✅ 100 条 FIFO |
| 可回滚 | ✅ 三步独立 commit + ADR + 发布记录 |
| 成本 | 每次提问消耗 token，用户主动触发 |
| 视觉验证 | ⚠ 仍不能（边界 23） |

**审核通过，按 P4-a → P4-b → P4-c 执行。**
