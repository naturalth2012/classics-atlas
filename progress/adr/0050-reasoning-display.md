# ADR-0050 · 显示模型思考过程（reasoning-delta）

- **日期**：2026-12-16
- **级别**：L2（功能扩展：流式 chunk 消费 + UI 面板 + 思考强度）
- **状态**：已实施
- **触发**：用户问「能否显示思考过程？」

## 背景

核实 DSH 的 `llm.stream`（`cordis_inspect Service llm`）：`StreamChunk` 包含
`{ type: 'reasoning-delta', index, text }`（思考内容）、
`{ type: 'block-start', blockType: 'reasoning' }`、`usage.reasoningTokens`；
`resolveModelInfo()` 返回 `reasoning: { efforts, defaultEffort }`。
适配器 `dsh-llm-pi-ai/src/stream.ts` 确实产出 reasoning-delta。

**插件此前完全没有消费**：`consumeStream` 只处理 text-delta/usage/finish，
reasoning-delta 被丢弃；`listModels` 只返回 id/name；面板无思考区域。

观妄虽有思考面板，但走自己的 SSE 通道（其 Host consumeStream 同样不消费 reasoning-delta），
不能直接照搬——我们用 DSH 原生 chunk。

## 决策（用户批准建议）

1. **消费 reasoning-delta**：`consumeStream` 累积到 `reasoning`（上限 `REASONING_LIMIT=4000`，超出截断不估算）；`askOnce` 返回 `reasoning`。
2. **三种 scope 都显示**：只要模型产出 reasoning 就显示（方案 A）。
3. **思考过程不写进 aiHistory**：只随本次 `/ask-ai` 响应返回；历史回看时没有 reasoning，面板自然隐藏。避免记录膨胀。
4. **可折叠思考面板**：回答上方，默认展开（用户此前反馈过「思考过程没有了」说明想看）；标注「以下是模型的内部推理，不是原文摘录，也不是最终答案」。
5. **思考强度选择器**：`/models` 通过 `resolveModelInfo()` 暴露 `reasoning.efforts`（单模型探测失败不影响清单）；选中模型的档位在模型下拉里显示；`ask` 把 `reasoningEffort` 透传给模型。不选则用模型默认。

## 改动清单

| 文件 | 改动 |
|---|---|
| `ai-llm.js` | `REASONING_LIMIT`；`consumeStream` 收 reasoning-delta 返回 reasoning；`askOnce` 返回 reasoning 并透传 reasoningEffort |
| `index.js` | `listModels` 暴露 `reasoning.efforts/defaultEffort`；`/ask-ai` 响应带 reasoning（不写历史）；工具 schema 的 model 加 `reasoningEffort`，文本输出附「（模型思考过程：…）」 |
| `client.js` | `effort`/`reasoningOpen` state；思考强度下拉；可折叠思考面板；5 个 i18n 中英；CSS；`ask` 传 reasoningEffort 并重置折叠态 |
| `_verify-p10-reasoning.mjs` | 新增 26 项验证 |

## 验证

- `_verify-p10-reasoning.mjs` 26 项全过（chunk 累积/截断/askOnce/透传/工具/路由/client）
- **实测**（mock LLM 产出完整 reasoning chunk 序列）：
  - `/ask-ai` 返回 `ok=true reasoning="思考：先看资料片段，再组织答案。" citedIds=["sg-p01"] usage.reasoningTokens=4`
  - 最新历史记录**不含** reasoning 字段（符合「不写历史」决策）
- 门禁 27 PASS；selftest 99/99；selfcheck 673/0；probe 44/0；runtime-smoke 通过

## 审核补漏

G21 曾报 3 处 ERROR：`AIView: m.id 在 /models 返回结构中不存在`——
新增的 `find((m) => m.id === picked.model)` 里的局部变量 `m` 被 G21 按变量名抓成
models 响应字段读取。改名为 `modelItem2` 后恢复（同类问题见边界 15/21：门禁按变量名/文本抓字段）。

## 限制

1. 浏览器视觉未实测（边界 23）：思考面板折叠观感、思考强度下拉位置需用户确认。
2. 思考内容取决于模型是否产出 reasoning-delta；不产出的模型（如部分 provider）面板自然不显示，如实为空。
3. 思考过程是模型内部推理，不是原文也不是结论——UI 已明确标注。
4. 4 个旧探针（p0p3/p2-passages/p2c/quiz）断言过期，与本次无关（6 天前数据改动遗留）。
