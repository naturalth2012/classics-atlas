# 0037 · P4-a AI 问答 Host 层

- **日期**：2026-12-07
- **级别**：L3（首次让 LLM 进入插件主流程）
- **前提**：用户接受「带原文出处的问答」+「引用无法 100% 机检」两条边界

---

## 一、设计

不做「通用自由对话」，做「**原文锚定的问答 + 跨模型对比**」：
提问 → 检索带 id 的原文片段 → LLM 只能基于片段作答 → 提取引用 id → 记录 → 跨模型对比。

可机检的核心维度是 citedIds——同一问题换模型，对比各自引用了哪些段落。
这比观妄的自由文本对比更贴合本项目「可复核」的命脉。

---

## 二、模块

| 文件 | 职责 |
|---|---|
| ai-store.js | state.json 存储（串行队列 + temp+rename + 坏 JSON 备份），仿观妄 store.js |
| ai-history.js | 记录 / FIFO 100 条 / 对比分组（questionHash 前 16 位） |
| ai-llm.js | 模型解析 / 流消费 / 引用提取 / prompt / askOnce |

**模块级共享 store**：工具与路由共用同一实例（观妄 P2-7 的双实例坑：
两个实例各自持有内存态，A 的缓存会覆盖 B 刚写盘的数据）。

---

## 三、接入（subagent 复核后修正）

独立审查发现我最初的接入方案有几处会踩坑，已按审查修正：

1. **工具必须放进同一个 tools inject 块**——G8 按第一次 `ctx.inject(['tools'])` 切块，第二个 tools 块会被算进 webBlock。
2. **新路由不能走 wrapHandler**——它只放行 GET/HEAD，POST 会 405。并列加 `wrapJson`，同一注册内用 `req.method` 分支（WebRoute 没有 method 字段）。
3. **webCtx.get 必须 `?.` 且只在 handler 内**——G20/G21 的 fakeCtx 没有 get，注册期直接调用会让 apply() 抛错。
4. **不新增 engine 导出**——G8 按「被调用函数名」判，新增导出只在路由调用会报「面板可见、对话不可达」。适配器 collectSources 写在 index.js 本地。
5. **不申请 G8 豁免**——加 classics_ask_ai 工具，与主会话同源。

5 条新路由（全部 prefix、不带尾部斜杠）：
/models /ai-state /ask-ai /ai-history /ai-compare

---

## 四、坑

**SKELETON 清单漏登记**（边界 58）：新模块没进 g1 的 SKELETON 数组，
refresh 不复制，实例里没有 → G20 报 Cannot find module。
清单漏一项，文件在实例里就等于不存在。

---

## 五、验证

- 门禁 26 条 PASS、自证 92、selfcheck 694、probe 44、compute 全绿
- apply() 实测：工具 16（+ask_ai）、路由 30（+5）、schema 正确
- G20 真的执行 apply()，抓到了模块缺失（这是它的价值）

**本提交只完成 Host 层**；Client AI tab 待 P4-b。
