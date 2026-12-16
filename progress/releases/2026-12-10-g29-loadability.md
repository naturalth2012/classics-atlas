# Release · 2026-12-10 G29 数据可加载性门禁

> 触发：2026-12-09 三国内容交付后，独立审核发现门禁假绿基础设施欠账。
> 结论「需要实施」——风险真实、当前无损害、修复成本低、不修会持续破坏「门禁全绿 = 可交付」的承诺。
> 2026-12-10 复核时顺手清理审核标记的两处中文正文英文词（`vs` / `canon`），英文字段与 id 保留（符合命名规范）。

## 审核发现（实施前）

- `lib/core.mjs:118-120` 的 `loadWorkData` 把 import 错误吞进 `{ok:false,error}` 不抛；
- **16 条数据型门禁**（G2/G3/G4/G5/G6/G7/G10/G11/G13/G18/G19/G23/G24/G25/G26/G28）一律 `if (!data.ok) continue` 且不 push issue；
- `run.mjs` 全文件无 `loadWorkData` / `data.ok`，无统一兜底。
- 实测当时 10/10 作品数据全部可加载，所以这批数据本身可交付；但机制漏洞会掩盖下一次数据损坏。

## 变更

| 文件 | 变更 |
|---|---|
| `OS/gates/g29-data-loadable.mjs` | **新增**：登记作品的 dataModules 非空、文件存在、可 import、导出非空 ⇒ ERROR |
| `OS/gates/run.mjs` | GATES 注册 G29 |
| `OS/gates/selftest.mjs` | 新增 3 项：golden(可加载) / mutant(语法损坏) / mutant(入口缺失)，96→99 |
| `OS/JCP-OS.md` | v1.12→v1.13，25→27 条门禁 |
| `AGENTS.md` | 目录树/命令/速查表/V5 全部更新到 27 条、99 项 |
| `progress/STATUS.md` | 当前态更新 + 新增 G29 段落 |

- [ADR-0046](../adr/0046-g29-data-loadability.md)

## 验证命令与结果

```
node OS/gates/run.mjs        → 27 条 PASS，退出码 0
node OS/gates/selftest.mjs   → 99 项通过，0 失败
cd plugins/classics && node scripts/selfcheck.mjs → 694 项通过，0 失败
cd plugins/classics && node scripts/probe.mjs     → 44 项通过，0 失败
```

### 真实假绿复现实验（关键验证）

1. 临时给 `plugins/classics/data/sanguo/paths.js` 追加一行语法错误；
2. `node OS/gates/run.mjs G29` → `[G29] sanguo :: dataModules — 数据无法加载（其余数据型门禁会静默跳过）`，退出码 1；
3. `node OS/gates/run.mjs` → FAIL（1 个 ERROR）；
4. 恢复文件后 → PASS。

**结论**：假绿漏洞已堵上，且不是靠代码审查推断，是靠真实注入缺陷验证。

## 边界

- advisory 作品（占位书）无 dataModules 会报 G29 ERROR，但按决策 D4 降级为 WARN，不阻塞退出码——报告里显式可见，不再完全静默。
- G29 只判「能否加载 + 导出非空」，不判字段语义（G2）或引用（G4）。数据型门禁仍各自 `if (!data.ok) continue`，但 G29 会先把这种状态变红。

## 回滚

```bash
rm OS/gates/g29-data-loadable.mjs
git checkout -- OS/gates/run.mjs OS/gates/selftest.mjs OS/JCP-OS.md AGENTS.md progress/STATUS.md
```
