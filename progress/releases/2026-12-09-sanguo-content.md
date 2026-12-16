# Release · 2026-12-09 三国内容完善（P0–P4）

> 触发：用户要求「执行」[三国内容完善分析-20261209.md](../reports/三国内容完善分析-20261209.md)
> 级别：L0（内容）+ L2（G26 判据口径、契约字段、母版引擎）

## 变更摘要

| 阶段 | 内容 | 关键数字 |
|---|---|---|
| P0 | 重复内容清理 + differences 核实 + G26 扩展 | 名句 17→14（三国）、16→15（西游）；事件 60→58；verified 0→30；selftest 92→96 |
| P1 | 补骨架人物 + 扩写薄文本 | 人物 120→124；details 50–65 字→160–227 字；desc 32–47 字→152–208 字 |
| P2 | 事件关联 + 因果 + 剧情弧 + 地理 | 零事件 63→1；cause 12→32；beat 11→26（覆盖 18%→43%）；place 0→49；坐标 0→21 |
| P3 | 地点/名句/议题扩充 | 地点 21→25；名句 14→28；议题 3→6；原文段落保持 15（见下） |
| P4 | 导读 label + 名录欠账 | 27 步每步独立标题；`facts.denominators.sanguo` 登记 |

## 有意不做

- **原文段落不扩到 40**：补充段落会变成「情节概述冒充原文」，`text` 字段的语义是逐字原文，宁可保持 15 段也不写假原文。
- **1080 名录不建**：不凭记忆编造无法核实的名字，只登记欠账。

## 契约与门禁变更

- `OS/contract-fields.json`：`events.allow` 加 `place`，`places.allow` 加 `coords`
- `OS/CONTRACT-data.md`：同步字段说明
- `OS/gates/g4-references.mjs`：新增 `events[].place` 引用校验
- `OS/gates/g26-duplicate-names.mjs`：新增 `quotes.text` 同名检查 + 事件纯分隔符差异检查
- `OS/gates/selftest.mjs`：新增 G26 golden/mutant 4 项
- `OS/facts.json`：更新 81 难欠账说明（已补齐），新增 `sanguo` 名录欠账
- [ADR-0045](../adr/0045-g26-quotes-and-near-titles.md)

## 母版变更

- `plugins/_template/engine.js`：`paths()` 的 step 标题改为 `step.label || work.title`
- 已盖章（`stamp-template.mjs`）+ `refresh-work.mjs --all`

## 验证命令与结果

```
node OS/gates/run.mjs                    → 26 条 PASS，退出码 0
node OS/gates/selftest.mjs               → 96 项通过，0 失败
cd plugins/classics && node scripts/selfcheck.mjs  → 694 项通过，0 失败
cd plugins/classics && node scripts/probe.mjs      → 44 项通过，0 失败
```

## 期间发现的门禁盲区（已记录）

1. **语法错误会让门禁假绿**：plot.js 曾因未转义单引号导致三国数据加载失败，但 G2/G4/G11 都在 `if (!data.ok) continue` 处跳过，门禁仍 PASS。只有 G11 的 CLAIMS 对拍在之后暴露。以后大改数据后必须确认数据真的被加载（跑探针看实际数量）。
   - 独立审核（`progress/reports/` 只读代理，2026-12-09）进一步定位根因：`lib/core.mjs:118-120` 的 `loadWorkData` 把 import 错误吞进 `{ok:false,error}` 而不抛；**16 条数据型门禁**（G2/G3/G4/G5/G6/G7/G10/G11/G13/G18/G19/G23/G24/G25/G26/G28）一律 `if (!data.ok) continue` 且不 push issue；`run.mjs` 既不 import 数据也不检查 `.ok`，无统一兜底（全文件无 `loadWorkData`/`data.ok`）。唯一报导入失败的 G9 只针对 spoiler.js。
   - **结论**：数据文件语法损坏时，门禁全绿是可能的。本次三本书数据实际都能加载（审核第 1 项 PASS），所以当前这批结果可信；但这是门禁健壮性欠账，修复方向是在 `run.mjs` 加统一「数据必须可加载」的前置检查（待办，未做）。
2. **数组定位不能用模糊正则**：给 THEMES 追加时，正则命中了 `sides` 数组的 `]`，把新元素插到了对象中间。已手工修复并写脚本时改用「marker 之后第一个数组结尾」的精确定位。

## 独立审核结论（2026-12-09，交付判定）

只读代理逐项核查：加载/语法 **PASS**（三本书全部 import 成功）；13 类引用字段悬空 **0**；重复 **PASS**（名句 28 全唯一、事件标题归一化全唯一）；数字全部与实测一致（124/58/25/28/6/30/15，零事件 1、cause 32、beat 26、place 49、坐标 25）；导读 27 步 label 全部生效、标题互不相同。中文字段无空值；检到 2 处英文术语词（`vs` / `canon`），非混入错误。

**判定：这批三国数据本身可交付。** 唯一风险是上述门禁假绿基础设施欠账，不影响当前数据正确性。

## 回滚

```bash
git diff OS/contract-fields.json OS/CONTRACT-data.md OS/gates OS/facts.json plugins/classics/data plugins/_template/engine.js
git checkout -- <指定文件>
```

注意：`plugins/classics/data/sanguo/plot.js` 的 diff 含三项独立改动（verified / beats / themes），回滚会一并丢失。
