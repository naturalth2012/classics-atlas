# ADR-0049 · 对比阅读新增「AI 自答」模式（scope=free）

- **日期**：2026-12-16
- **级别**：L2（功能扩展 + 一处既有边界的有意识放宽）
- **状态**：已实施
- **触发**：用户问「对比阅读目前仅限于当前数据，能否增加一个选项由 AI 根据自己的理解回答」

## 背景

现有 AI 问答的 system prompt 强制「回答必须严格基于资料片段，不得使用片段之外的知识」，
且检索不到片段直接返回 `no-context`（不调模型）。这是 P4 确立的边界：**每条断言可核对**。

用户要求增加「AI 凭自身理解回答」的选项。这是**对上述边界的有意识放宽**——
新增的是「另一种回答形态」，不是简单加个开关。

## 决策（用户批准方案 A：第三个 scope 按钮）

新增 `scope='free'`，与 `book`/`all` 并列：

| 维度 | book / all（不变） | free（新增） |
|---|---|---|
| 依据 | 只准用已录入片段 | 模型自身知识 |
| 引用 | 强制 `[来源: id]` | **不要求、且不采纳**（模型若输出也置空） |
| 拒答 | 无片段 → no-context | **不拒答** |
| prompt | 「不得使用片段之外的知识」 | 「凭自身知识回答，开头声明这是 AI 的理解不是原文摘录」 |
| 记录 | 同前 | 记录 `scope:'free'` |

### 关键设计点（诚实性）
1. **UI 醒目警示**：回答区顶部橙色警示条「⚠ AI 自答（无原文出处）：以下内容是模型的理解，不是本插件已录入的原文或数据，请自行核对原著」；底部「本模式不提供原文出处 —— 请勿当作考据引用」。
2. **prompt 强制声明**：free 模式要求模型开头先声明「这是 AI 的理解，不是原文摘录」。
3. **不采纳伪造引用**：`askOnce` 在 free 模式把 `citedIds` 强制为 `[]`，即使模型输出了 `[来源: id]`。
4. **不塞资料片段**：free 模式 userText 不含「## 资料片段」块，避免模型误以为有片段可引。
5. **第三个按钮** `AI 自答`，title 提示「不检索已录入片段，由 AI 凭自身知识回答——没有原文出处，仅供理解参考」。

## 改动清单

| 文件 | 改动 |
|---|---|
| `ai-llm.js` | `systemPrompt(bookTitle, 'free')` 新分支；`askOnce` free 跳过 context 依赖、citedIds 置空、userText 不含资料片段 |
| `index.js` | `/ask-ai` 与 `classics_ask_ai` 工具支持 `scope='free'`（不检索、不拒答）；`ai-state` 允许 `aiScope='free'` |
| `ai-history.js` | `buildRecord` 记录 `scope:'free'`（与 `'all'` 同条件） |
| `client.js` | 第三个范围按钮 + `aiScopeFree/aiScopeFreeHint/aiFreeWarn/aiFreeNoCite` 中英 i18n + 警示条 CSS + `openHistory` 传 scope + 恢复 aiScope 支持 free |
| `_verify-p9-free.mjs` | 新增 31 项专项验证 |

## 考虑过的替代

| 方案 | 不采用 |
|---|---|
| 独立 tab（「AI 解读」） | 与「对比阅读」功能重叠，多一个 tab 易混淆 |
| 只加开关不警示 | 用户会把 AI 的理解误当「原文里有的」，削弱插件可信度基线 |
| 让 free 参与 citationDiff | 无引用可对比，`citationDiff` 对它无意义 |

## 验证

- `_verify-p9-free.mjs` **31 项全过**：prompt 分支 / 无 sources 不拒答 / 不采纳伪造引用 / 记录 scope / 工具 enum / 路由源码 / client 接线
- **实测**（Node 直接调路由，最长前缀匹配）：
  - free 问无关问题「量子力学的波粒二象性」→ `ok=true scope="free" citedIds=[]`，LLM 被调用 1 次，system 为自答 prompt，userText 无资料片段
  - book 同一问题 → `ok=false reason="no-context"`，LLM 未被调用
- 门禁 27 PASS；selftest 99/99；selfcheck 673/0；probe 44/0；runtime-smoke 通过

## 限制

1. **这是对「每条断言可核对」卖点的有意识放宽**——用户主动选择 free 模式才有此形态，book/all 的严格性未变。
2. 自由回答的准确性取决于模型自身知识，插件无法核对；UI 已用醒目警示 + 声明要求标明。
3. 浏览器视觉未实测（边界 23）：警示条观感、三按钮布局需用户确认。
4. 4 个旧探针（p0p3/p2-passages/p2c/quiz）断言过期，与本次无关（6 天前数据改动遗留）。
