# 0057 · anthology 篇目用独立 ENTRIES 导出，与版本元数据 WORKS 语义分离

- **日期**：2026-12-19
- **级别**：L2（新增实体类别 + 契约 + 门禁 + 范式必需导出变更）
- **前置**：[书籍OS全面审核-20261219](../reports/书籍OS全面审核-20261219.md) §2.4；[ADR-0056](0056-rulinsh-anthology-paradigm.md)（儒林/聊斋定为 anthology）
- **原则**：CONTRACT-data §1.0「一个字段名只能有一种含义」同样适用于**导出名**

---

## 一、问题：WORKS 的语义死锁

现有三书的 `WORKS` 语义 = **版本元数据**（底本/史书/影视/游戏），`kind` 取这五类，G6 规则②「works 里底本条目必须给 edition」。

anthology 契约（P4）原写「`WORKS`（每篇一个 work 或一个 entry）」。若聊斋 491 篇、儒林 56 回篇目复用 `WORKS`：

1. 每篇标 `canon:'底本'` ⇒ G6 规则②要求每篇给 `edition`。
2. 491 个底本 ⇒ `multiEdition=true` ⇒ G6 规则③「多底本作品，含底本的记录逐条要 edition」扩散到**全类别**。
3. 但「篇目」不是「版本」，给每篇写 edition 语义不成立；不写则 G6 红。

这是 G2×G6 死锁（2026-11-29 eras/factions 同类）的**范式层重演**：同一导出名承担两种语义，门禁规则对其中一种语义成立、对另一种不成立。

## 二、决策：新增 ENTRIES 导出

**篇目用独立导出 `ENTRIES`（类别 `entries`），不复用 `WORKS`。**

| 导出 | 语义 | 适用范式 | edition |
|---|---|---|---|
| `WORKS` | 版本元数据（底本/史书/影视/游戏） | 所有范式 | 底本条目必须有 |
| `ENTRIES` | 篇目单元（聊斋一篇/儒林一回/三言二拍一卷） | anthology | **无**（史源继承自所属底本 WORKS） |

`entries` 字段（allow）：
`id` `title` `titleEn` `order` `volume` `summary` `desc` `characters` `themes` `canon` `verified` `tier`

- **不含 `edition`**：篇目的版本继承自所属底本（与 eras/factions/plot/paths 同模式），加入 G6 `EDITION_FREE`。
- `characters`：本篇人物 id（稀疏，anthology 不要求密集关系）。
- `themes`：本篇母题 id（指向 THEMES）。
- `order`：篇目序号，G10 分母可达性用（篇数 = entries.length）。
- `volume`：卷次（聊斋分卷、儒林按回分组），可选。

## 三、连带变更

1. `contract-fields.json`：新增 `entries` 类别（version 1.3.0→1.4.0）。
2. `CONTRACT-data.md`：§一可选实体加 `entries`；新增 §1.0c 说明 WORKS/ENTRIES 语义分离。
3. `CONTRACT-paradigm.md`：P4 必需导出改 `ENTRIES`（每篇）`CHARACTERS`（稀疏）`THEMES`；特有判据「篇数 = entries.length」。
4. `lib/core.mjs`：`KIND_EXPORTS` 加 `entries: ['ENTRIES']`；`SPOILER_KIND` 加 `entries: 'entry'`。
5. `g6-canon.mjs`：`EDITION_FREE` 加 `entries`。
6. `g13-paradigm.mjs`：anthology 必需导出改 `['entries', 'themes']`（characters 稀疏，不作必需——契约说「可稀疏」）。
7. `selftest.mjs`：anthology golden 用 ENTRIES；mutant「anthology 用 WORKS 当篇目」应红（G13 查 entries 为空）。

## 四、替代方案与被否决的理由

| 方案 | 否决理由 |
|---|---|
| 篇目复用 WORKS + kind:'篇目' | canon 五类封闭取值域出现第六类，破坏 G6；且 WORKS 仍承担双语义 |
| 篇目不标 canon | 失去史源分层，与系列核心卖点冲突 |
| 给 WORKS 加 type 标记区分版本/篇目 | 每个消费方都要判 type，语义分裂只是推迟（CONTRACT-data §1.0 已否决此模式） |
| 新增第六范式 | anthology 已能承载，无需新范式 |

## 五、代价

- anthology 书需同时提供 WORKS（底本元数据，至少 1 条）+ ENTRIES（篇目）。比单导出多一层，但语义清晰。
- G13 anthology 不再查 works（改查 entries），现有三书无 anthology 范式所以不受影响；未来聊斋/儒林开工时按新契约填。
- `entries` 的 `characters`/`themes` 引用完整性由 G4 校验（需 G4 登记 entries 的指向字段）。

## 六、验证

```bash
node OS/gates/run.mjs          # 现有三书无 entries，G2/G6/G13 不受影响，应 PASS
node OS/gates/selftest.mjs     # anthology golden(ENTRIES) 绿 / mutant(WORKS当篇目) 红
# 语义分离核对
grep -A3 '"entries"' OS/contract-fields.json   # allow 不含 edition
grep 'EDITION_FREE' OS/gates/g6-canon.mjs      # 含 entries
```

## 七、诚实边界

- 本 ADR 只建结构，不填聊斋/儒林数据（仍 advisory 占位）。
- 篇目划分（聊斋 491/494/431 版本依赖、儒林按回还是按故事单元）开工时按底本定，本 ADR 不预设篇数。
- G4 对 entries.characters/themes 的引用校验需同步登记（本 ADR 实施时一并做）。
