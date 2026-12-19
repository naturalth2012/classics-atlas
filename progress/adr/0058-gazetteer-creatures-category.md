# 0058 · gazetteer 异兽用独立 creatures 类别，不挂 artifacts

- **日期**：2026-12-19
- **级别**：L2（新增实体类别 + 契约 + 门禁）
- **前置**：[书籍OS全面审核-20261219](../reports/书籍OS全面审核-20261219.md) §2.5；[ADR-0057](0057-anthology-entries-export.md)（同类语义分离原则）
- **原则**：一个类别一种语义（CONTRACT-data §1.0 精神）

---

## 一、问题

CONTRACT-paradigm P5 gazetteer 必需导出写「`CREATURES` 或 `artifacts`（异兽可挂宝物类）」。
但 `contract-fields.json` **没有 creatures 类别**，artifacts 的 allow 是为「宝物/法宝」设计的：
`id/name/type/canon/edition/summary/desc/owners/works/verified/tier`。

山海经异兽的核心信息是**生物属性**，artifacts 字段无处放：

| 异兽信息 | 原书体例 | artifacts 能否承载 |
|---|---|---|
| 形状 | 「其状如禺而白耳」 | ❌ 无 shape 字段 |
| 叫声 | 「其音如榴榴」 | ❌ 无 sound 字段 |
| 食性/功效 | 「食之不饥」「食之善走」 | ❌ 无 effect 字段 |
| 吉凶 | 「见则天下大水」 | ❌ 无 omen 字段 |
| 出现地 | 「南山经之首曰鹊山…有兽焉」 | ⚠️ 可塞 desc 但不可机检 |
| 所有者 | —（异兽无主人） | owners 字段语义不适用 |

强行挂 artifacts 会丢异兽本质信息，或把生物属性塞进 desc 自由文本（不可机检、不可对照）。

## 二、决策：新增 creatures 类别

`creatures`（异兽/神怪）字段 allow：
`id` `name` `nameEn` `type` `region` `shape` `sound` `effect` `omen` `place` `canon` `edition` `summary` `desc` `verified` `tier`

- `type`：兽/鸟/鱼/虫/神/人面兽身等形态分类。
- `region`：卷/方位（gazetteer 特有判据「每条必须有 region」）。
- `shape`/`sound`/`effect`/`omen`：原书体例的四类生物属性，结构化后可机检、可对照。
- `place`：出现地 id（指向 PLACES，G4 校验）。
- **含 `edition`**：异兽描述依底本（不同版本异兽名/描述有异），有版本语义，**不进 EDITION_FREE**。

`artifacts` 仍保留，用于山海经真正的宝物（不死药、玉器等），与 creatures 语义分离。

## 三、连带变更

1. `contract-fields.json`：新增 `creatures` 类别（version 1.4.0→1.5.0）。
2. `CONTRACT-data.md`：§一可选实体加 `creatures`；新增 §1.0d 说明 creatures/artifacts 语义分离。
3. `CONTRACT-paradigm.md`：P5 必需导出改 `PLACES` `CREATURES` `GLOSSARY`（明确用 creatures，不再「或 artifacts」）。
4. `lib/core.mjs`：`KIND_EXPORTS` 加 `creatures: ['CREATURES']`；`SPOILER_KIND` 加 `creatures: 'creature'`。
5. `g4-references.mjs`：登记 `creatures[].place` → placeIds。
6. `g13-paradigm.mjs`：gazetteer 必需导出改 `['places', 'creatures', 'glossary']`，核心导出 places。
7. `selftest.mjs`：gazetteer golden（PLACES+CREATURES+GLOSSARY）+ mutant（无 CREATURES）。

## 四、替代方案与被否决的理由

| 方案 | 否决理由 |
|---|---|
| 异兽挂 artifacts | 生物属性（形状/叫声/食性/吉凶）无处放；owners 语义不适用；塞 desc 不可机检 |
| 异兽挂 characters | 异兽不是「人物」，kind 语义错；characters 的 relations/faction 不适用 |
| 新增第六范式 | gazetteer 已能承载，只需补 creatures 类别 |
| 生物属性塞 desc 自由文本 | 不可机检、不可对照，违背系列「可复核」核心卖点 |

## 五、代价

- gazetteer 书需提供 PLACES + CREATURES + GLOSSARY 三类，比单 PLACES 多两层，但语义清晰。
- creatures 含 edition，G6 对含底本的 creatures 索要 edition（与 characters 同模式），山海经开工时需逐条标版本。
- 现有三书无 gazetteer 范式，不受影响。

## 六、验证

```bash
node OS/gates/run.mjs          # 现有三书无 creatures，应 PASS
node OS/gates/selftest.mjs     # gazetteer golden 绿 / mutant(无 CREATURES) 红
grep -A3 '"creatures"' OS/contract-fields.json   # allow 含 shape/sound/effect/omen/region
```

## 七、诚实边界

- 本 ADR 只建结构，不填山海经数据（仍 advisory 占位）。
- 异兽字段（shape/sound/effect/omen）是按原书体例设计的，具体到每条异兽是否四类齐全，开工时按底本实际填，缺的留空不编造。
- 山海经「18 卷」分母、creatures 总数未核（版本依赖：今本 18 卷 vs 古本 32 篇），开工时登记。
