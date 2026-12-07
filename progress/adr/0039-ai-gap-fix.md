# 0039 · P4-d AI 问答补齐：诚实性 + 体验差距

- **日期**：2026-12-07
- **级别**：L2（行为修正 + 记录链字段扩展）
- **触发**：用户报告「AI 对话与观妄有差距 / 历史沟通没有记录」

---

## 一、诊断结论（先查证，再动手）

用户感知「没有记录」——实测**记录在盘上**（3 条完整落在 ~/.dsh/classics-atlas/state.json）。
感知来源是 UI 交互差距 + 三个真实缺陷：

| # | 问题 | 证据 |
|---|---|---|
| 1 | 当前回答不持久，切 tab 即丢 | answer 存组件 state |
| 2 | 历史区只显示问题+模型，无答案预览/展开 | 记录里有 answer 但 UI 没展示 |
| 3 | 多轮无记忆（one-shot） | messages 只有一条 user |
| 4 | token 用量没记 | consumeStream 丢弃 usage chunk |
| 5 | **兜底硬塞无关段落 → 引用失真** | 问「三国有哪些游戏」被塞 5 段原文还"引用"了 sg-p01/03/05 |
| 6 | engineVersion 硬编码 '1' | 假版本号 |
| 7 | ai-state 写失败静默 | catch(() => {}) |

诊断还发现环境坑：GUI 宿主进程不设 DSH_PROFILE_DIR（写到 ~/.dsh/），
agent 会话设了（指向 profiles/desktop/）——两套进程读写不同文件。
本次不改（GUI 自写自读一致），登记为已知边界。

---

## 二、修复（7 项全做）

1. **兜底删除**（诚实性，最高优先）：collectSources 无相关片段返回空 →
   工具报「这套数据里没有与问题相关的记录」、路由返回 reason: 'no-context'、
   UI 显示专门文案。宁可拒答，不塞无关段落污染引用。
2. **回答持久化**：aiStore 新增 aiCurrent[workId]，ask 成功即写；进 tab 恢复。
3. **历史行可展开**：整行变按钮，带 60 字答案预览，点开回填到回答区。
4. **多轮记忆**：取最近 3 轮 QA（q≤300 字、a≤400 字）附进 userText 的
   「## 之前的对话」块；引用规则不变——只准引用资料片段 id。记录带 turn 序号。
5. **usage 收集**：consumeStream 收 chunk.type==='usage'，缺失如实 undefined
   （观妄同语义）；记录链带 usage。
6. **真实版本**：AI_PLUGIN_VERSION 读 package.json（0.1.0），替代硬编码 '1'。
7. **写失败提示**：ai-state 写失败显示提示条，不再静默。

---

## 三、验证

- 新增 _verify-p4d.mjs（28 项）：usage 收集/多轮截断/no-context 全链/真实版本/
  aiCurrent 读写/历史展开/记录字段/运行时接线（含 mock exec+llm）
- 门禁 26 条 PASS、自证 92、selfcheck 694、probe 44、compute 全绿
- 26 个专项探针全部 exit=0，边界 1–58 连续

---

## 四、限制

1. 多轮记忆取自历史记录（跨进程共享），不是真正的会话隔离——同一本书的
   最近 3 轮会互相影响。
2. DSH_PROFILE_DIR 双路径坑未修（GUI/agent 各写各的文件）。
3. 视觉仍未验证（边界 23）。
