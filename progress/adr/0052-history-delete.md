# ADR-0052 · 对比阅读历史删除（单条 + 清空本书）

- **日期**：2026-12-16
- **级别**：L2（新路由 + UI 交互）
- **状态**：已实施
- **触发**：用户问「为什么回答历史无法手动删除？」

## 背景

P5 布局改造时有记录的推迟决定（ADR-0040：本轮不做历史删除，理由是改动面与 FIFO 兜底）。
现在价值上升：**错误答案会持续污染多轮记忆**（最近 3 轮 QA 附进下一次提问），
删除是当前架构下最有意义的清理手段。本次实施，并按用户要求加「清空本书全部历史」。

## 决策

### Host：`POST /ai-history-delete/<work>`
- **为什么不是 HTTP DELETE**：DSH 的 `WebRoute` 只有 `exact|prefix`、无 method 字段，
  与现有 `wrapJson` POST 分派模式一致；
- body `{ id }` 删单条 / `{ clear: true }` 清空本书；缺两者 → 400；
- **只删当前 work**（跨书删除禁止——与 ADR-0048 隔离语义一致）；
- **aiCurrent 连带清理**：被删记录的 `questionHash` 与当前草稿一致时清掉 `aiCurrent[work]`，
  避免「删了历史但右栏还挂着同一条」；`clear` 无条件清本书的 aiCurrent。

### Client：双击确认臂（deleteArm state）
- 条目 hover 显示 🗑，首次点击变红显示 ✕（`t('aiDelConfirm')`），再点才真删；
- 「清空本书」同理（armed 态变红显示确认文案）；
- 删除后：刷新历史；右栏若是被删那条（questionHash 一致）一并清；clear 时右栏全清。
- 不做批量选择（UI 复杂度不值）；FIFO 仍兜底。

### 顺手修复
`t('aiEmptyHistory')` 自 P5 起从未定义 i18n 键（`t()` 回退显示 key 本身）——G12 不抓
（它只查新增硬编码中文，不查缺失键）。本次补上中英文案。

## 验证

- `_verify-p11-delete.mjs` 20 项（host 源码形态 + client 接线 + i18n）；
- `_p11-runtime.mjs` **10 项运行时实测**（子进程 + 临时 DSH_PROFILE_DIR，
  真实 state 有 9 条用户记录绝不能污染）：
  - 删除单条成功、盘上同步、aiCurrent 连带清理；
  - 跨书删除无效果（sanguo 路径删 xiyouji 记录 → 记录仍在）；
  - 缺参数 400；清空本书 → 本书 0 条、他书记录仍在。
- 门禁 27 PASS；selftest 99/99；selfcheck 673/0；probe 44/0；runtime-smoke 通过。

## 执行中踩的坑

探针脚手架用 `routes.find(path.startsWith)` 按**注册顺序**命中路由，
而 DSH 真实语义是**最长前缀优先**——`/ai-history-delete/...` 先被 `/ai-history`
抢走（注册顺序在前）。改为最长前缀匹配后全过。这与 P9 时确认过的规则一致
（`/ask` vs `/ask-ai`），同坑二踩。

## 限制

1. 无批量选择、无回收站（删了就没了）——双击确认是唯一防误触手段。
2. 浏览器视觉未实测（边界 23）：🗑 hover 显隐、armed 红色态观感待确认。
3. 4 个旧探针（p0p3/p2-passages/p2c/quiz）断言过期，与本次无关。
