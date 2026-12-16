# ADR-0046 · G29 数据可加载性门禁

- 日期：2026-12-10
- 级别：L2（新增门禁）
- 状态：已实施

## 背景

2026-12-09 三国内容完善时，plot.js 因一个未转义的单引号语法损坏，整本三国数据 import 失败。但门禁仍报「全 PASS」——独立审核定位到三层原因：

1. `lib/core.mjs` 的 `loadWorkData` 把 import 错误吞进 `{ok:false,error}`，不抛；
2. **16 条数据型门禁**（G2/G3/G4/G5/G6/G7/G10/G11/G13/G18/G19/G23/G24/G25/G26/G28）一律 `if (!data.ok) continue`，且不 push issue；
3. `run.mjs` 既不 import 数据也不检查 `.ok`，没有统一兜底（全文件无 `loadWorkData` / `data.ok`）。

结果：数据文件语法坏掉时，所有数据门禁静默空跑，`run.mjs` 仍 PASS。这直接破坏了项目「门禁全绿 = 可交付」的核心承诺。

## 决策

新增 **G29 数据可加载性门禁**，对所有 `facts.works` 登记的作品：

1. `dataModules` 必须非空；
2. 每个数据入口文件必须存在；
3. `loadWorkData(work)` 必须 `ok:true`（真正 import 一次）；
4. 导出对象必须非空（防止「能 import 但数据没接上」）。

任一失败 ⇒ ERROR。advisory 作品按决策 D4 降级为 WARN，但至少显式出现在报告中，不再完全静默。

**为什么做成门禁而不是在 `run.mjs` 里特判**：新增门禁按 AGENTS.md §9 不需要 ADR 就能加，且能被 selftest 的 golden/mutant 验证；`run.mjs` 里写特例会绕过 V1 机制。G29 是**所有数据型门禁的前置条件**——它红时，其它门禁的绿没有意义。

## 验证

- selftest 新增 3 项：golden(可加载)、mutant(语法损坏)、mutant(入口缺失) → 96→99 项全绿
- **真实假绿复现实验**（2026-12-10）：临时给 `data/sanguo/paths.js` 追加一行语法错误 → `run.mjs` 报 `[G29] sanguo 数据无法加载`、退出码 1；恢复文件后 PASS
- 全门禁 27 条 PASS（G1–G13、G16–G29）

## 局限

G29 只判「能否加载 + 导出非空」，不判字段语义（G2）或引用完整性（G4），也不替代逐门禁 mutant 验证。数据型门禁仍各自 `if (!data.ok) continue`，但**现在 G29 会先把这种状态变红**，所以不再静默。
