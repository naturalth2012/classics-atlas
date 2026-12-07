# 0038 · P4-b/c AI 问答 Client 与门禁接线

- **日期**：2026-12-07
- **级别**：L3（P4 第二阶段）
- **前置**：P4-a Host（ADR-0037）

---

## 一、Client：对比阅读 tab

新增 `ai` tab（guides 之后），核心组件 `AIView`（factory 顶层）：

- **模型选择**：折叠行，列 `llm.listProviders()` + `listModels()`；选中存插件 `/ai-state`（不改 DSH 全局默认）；模型下线自动回落当前默认
- **问答**：textarea + 提问按钮；POST `/ask-ai/<work>`
- **回答**：按 `[来源: id]` 正则切成文字 + 可点 chip（点开原文抽屉）；顶部警告条「AI 回答，出处仅供参考」
- **对比**：`?hash=` 调 `/ai-compare`，并排显示各模型回答 + citationDiff（谁引了谁没引）
- **历史**：`/ai-history` 列表，每条带「对比模型」按钮

**无出处诚实**：回答没有任何引用时显示「这条回答没有标注出处 —— 请勿采信」。

---

## 二、两个设计修正

### 1. questionHash 不能客户端算
初版写了 FNV-1a 想算 hash，但服务端用 sha256——算法不同，对比按钮永远查不到。
修法：服务端在 `/ask-ai` 响应与 `/ai-history` 条目里直接返回 `questionHash`，客户端只透传。

### 2. grep 引用格式的中文触发 G12
`[来源: ` 字面量命中 G12（边界 46：它不区分 UI 文案与格式字面量）。
修法：加 `aiCiteLabel` 词条，`t('aiCiteLabel') + id + ']'`。

---

## 三、G21：从"通过但没检查"到"真正检查"

登记 `COMPONENT_READS.AIView = { r: 'ai-history', m: 'models' }` 后，
G21 立刻报 21 个 ERROR——全是**变量名串味**（边界 15）：
`m` 既是 `/models` 响应，又是正则匹配对象（`m.index`）和 map 回调里的模型项（`m.id`）。

分三轮把所有局部 `m` 改成语义唯一名：
- `m`（正则）→ `match`
- `m`（模型项）→ `modelItem`
- `m`（对比项）→ `cmpItem`
- 响应变量：`r` → `histResp/askResp/cmpResp`，`m` → `modelResp`

**结果**：G21 真正覆盖了 AIView 的字段读取，自证从 90 恢复 92（fixture 跟上）。
**教训**：门禁"通过"可能是"没检查到"——主动登记后暴露的假失败，比沉默通过有价值。

---

## 四、验证

- 新增 `_verify-p4-ai.mjs`（42 项）：引用提取/hash 分组/引用差异/FIFO/store/工具路由/Client 接线
- 门禁 26 条 PASS、自证 92、selfcheck 694、probe 44、compute 全绿
- 全部专项探针 exit=0，边界 1–58 连续

---

## 五、限制

1. **引用无法 100% 机检**：`citedIds` 是从回答文本正则提取的，模型可能引用了不存在的 id 却仍被记录（用户已接受此边界，UI 有警告条）。
2. **视觉未验证**（边界 23）：AI tab 的观感没在浏览器里看过。
3. **未接真实 LLM 实测**：本会话不能替用户在 GUI 里点按钮发真实请求；只做了结构 + 纯函数验证。
4. **FIFO 100 条**：历史有上限，旧记录会被淘汰。

---

## 六、P4 完成状态

- P4-a Host（ADR-0037）：✅
- P4-b Client + P4-c 门禁（本 ADR）：✅

**P4 全部完成。** 这是本项目首次让 LLM 进入面板主流程，
差异化在于「带原文出处 + 跨模型对比」，而非通用聊天。
