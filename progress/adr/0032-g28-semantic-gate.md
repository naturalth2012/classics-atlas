# 0032 · G28 语义唯一性门禁 + 第三次语义分裂

- **日期**：2026-12-05
- **级别**：L2（新增门禁 + 契约字段拆分 + 数据跟随）
- **触发**：继续 OS 审核时发现边界 47/50 记的「主动检测未做」仍是欠账

---

## 一、用探测证明门禁该存在

先写了一个只读探测：对 10 个已知引用字段，逐作品统计值落到哪个实体类别。结果抓到**第三次语义分裂**：

| 书 | `themes.related` 指向 |
|---|---|
| 三国 | 人物 id（8 处：关羽、刘备、曹操…） |
| 红楼 | **议题 id**（8 处：t-qing、t-nvxing…，构成议题互链图） |

更糟的是 UI：红楼议题页把这 8 个议题 id 当人物 id 渲染（`setDrawer({kind:'character', id})`），**点开是空抽屉**。

这是第三次：
1. 边界 47 `glossary.related`（西游/三国指人物、红楼指术语）
2. 边界 50 `differences.book/screen/media`（screen 字面影视却装史书/程本）
3. 本次 `themes.related`

**三次 G2 与 G4 都全绿**：键合法、id 存在，「合法但不正确」。

## 二、G28：把「语义唯一性」变成会变红的判据

声明「引用字段 → 期望实体类别」表，逐 enforce 作品统计每个字段的值落到哪个类别：

- 同一字段跨作品落点不一致 → ERROR
- 只认**唯一落点**：id 跨类别复用（边界 6，合法）与悬空（G4 职责）都不提供语义信号
- 跳过 advisory 参照件（它们有合法的跨类别 id 复用，边界 5）

### 第一次跑就暴露了两个自身缺陷（记账）

1. **返回值格式错**：我写成 `{errors, warnings}`，但 `run.mjs` 要求数组。改成 `return errors`。
2. **5 个假阳性**：来自三体/中土的 id 跨类别复用（`ambig:characters+tech` 等）。
   修法：跳过 advisory + 忽略 ambiguous/unresolved。

**门禁自己也需要被验证** —— 这正是 V1 golden+mutant 的意义。

---

## 三、selftest：golden + 2 mutant

G28 是跨作品比较，`ctxFor` 只造一部作品，所以手动造了双作品 ctx：

- `golden`：两部作品的 `glossary.relatedCharacters` 都指向人物 → 0 ERROR
- `mutant ①`：w2 的 `relatedCharacters` 指向术语 → ERROR
- `mutant ②`：advisory 作品的语义分裂不报错 → 0 ERROR

自证 86 → **91**（我加了 3 项，另有 2 项是之前 G2 mutant）。

---

## 四、顺手修了 G4 自己

G4 第 77–81 行**还在检查 `glossary[].related`** —— 那个字段在边界 47 就删了。
门禁自己还在用已删除的旧字段，等于「语义分裂修了，但守门人还盯着旧门」。
改成分别检查 `relatedCharacters`（→characters）与 `relatedTerms`（→glossary）。

---

## 五、第三次分裂的修法

`themes.related` → `relatedCharacters`（三国 8 处）+ `relatedThemes`（红楼 8 处）。
UI 分两类渲染：人物 chip 可点开抽屉，议题 chip 是静态标签。

**G28 的价值**：这次不是靠偶然发现——是先建探测、抓到缺陷、再把探测变成门禁。
下一次有人在同一字段里混放两类 id，G28 会直接变红。

---

## 六、验收

```
门禁 25 → 26 条   PASS
自证 86 → 91     全绿
selfcheck 694 / probe 44 / verify-compute 全绿
专项探针：导读43 / 测验30 / 概念36 / P2 19 / P3 23 / 红楼35 全绿
边界 1–52 连续
```

---

## 七、限制

1. **G28 只覆盖 11 个已知引用字段**。新加的引用字段若不登记进 `REFS` 表，门禁看不到——
   这与 G4 的「逐字段硬编码」是同一个结构性弱点。
2. **只判跨作品不一致**。如果所有作品都用同一个字段指向错误的类别（例如全都指人物但契约说术语），G28 不会报——
   那是契约声明的问题，不是语义分裂。
3. **advisory 完全跳过**。三体/中土即便出现语义分裂也不报（它们不参与退出码，边界 5）。
4. **id 跨类别复用被忽略**。三体里同一个 id 既是人物又是技术，G28 视为无信号。
5. **视觉仍未验证**（边界 23）：议题的「相关议题」chip 排版没在浏览器里看过。

---

## 相关

- [ADR-0028](0028-differences-semantic-split.md)（第二次分裂）
- 诚实边界第 47 / 50 / 53 条
- 门禁：`OS/gates/g28-reference-semantics.mjs`
