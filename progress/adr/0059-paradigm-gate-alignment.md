# 0059 · G13/G22 与范式契约严格对齐（必需导出补齐 + task-chain 工具名统一）

- **日期**：2026-12-19
- **级别**：L2（门禁判定口径变更，需 ADR + selftest mutant）
- **前置**：[书籍OS全面审核-20261219](../reports/书籍OS全面审核-20261219.md) §2.2/§2.3、§3 盲区 1/2；[ADR-0057](0057-anthology-entries-export.md)、[ADR-0058](0058-gazetteer-creatures-category.md)（已同步 anthology/gazetteer）
- **动机**：G13 注释声称「与 CONTRACT-paradigm.md §一 严格对应」，实测五个范式有三处缺口；G22 task-chain 工具名与契约不一致。**契约与门禁分叉，等于契约失效。**

---

## 一、问题

### 1.1 G13 必需导出缺口（三处）

| 范式 | 契约必需导出 | G13 实际检查 | 缺口 |
|---|---|---|---|
| task-chain | CHARACTERS EVENTS LEVELS PLACES **GLOSSARY** | characters events levels places | 缺 glossary |
| faction-chronicle | CHARACTERS FACTIONS EVENTS PLACES **WORKS** | characters factions events places | 缺 works |
| relation-community | CHARACTERS EVENTS PLACES **GLOSSARY QUOTES** | characters events places | 缺 glossary quotes |
| anthology | ENTRIES THEMES | entries themes | ✅ 已对齐（ADR-0057） |
| gazetteer | PLACES CREATURES GLOSSARY | places creatures glossary | ✅ 已对齐（ADR-0058） |

现有三书恰好都满足了契约完整要求（西游 glossary 13 / 三国 works 4 / 红楼 quotes 19 + glossary 16），
所以缺口被掩盖——**未来书若只满足 G13 最低要求，会缺契约要求的内容而门禁全绿**。

### 1.2 G22 task-chain 工具名不一致

- 契约写：`*_level`（按序走一遍关卡）与 `*_journey`（角色所历）。
- G22 查：`levels` + `timeline`。
- 实际注册：`classics_levels` ✅ `classics_journey` ✅ `classics_timeline` ✅（三个都有，所以没红）。

三者名字不统一。若未来书严格按契约只注册 level+journey，G22 会因缺 timeline 假红。

## 二、决策

1. **G13 补齐**：`PARADIGM_REQUIRED` 与契约逐字对齐：
   - task-chain 加 `glossary`
   - faction-chronicle 加 `works`
   - relation-community 加 `glossary` `quotes`
2. **G22 task-chain 统一为 `levels` + `timeline`**，**契约措辞同步改为 `*_levels` 与 `*_timeline`**。
   - 理由：a) 门禁用语与已注册工具名（classics_levels/classics_timeline）一致；b) `*_journey` 角色所历不是范式特有的（matrix 里 P2/P3 也可有），不进范式必需；c) timeline 是 P1 契约「面板标签」明确要求的视图，工具层对应 timeline。
   - 契约原句「必须有 `*_level`（按序走一遍关卡）与 `*_journey`（角色所历）」改为「必须有 `*_levels`（关卡序列）与 `*_timeline`（时间线）；`*_journey`（角色所历）可选」。

## 三、连带变更

1. `g13-paradigm.mjs`：三处 PARADIGM_REQUIRED 补齐；注释「严格对应」恢复为真。
2. `g22-paradigm-tools.mjs`：task-chain 改 `['levels', 'timeline']` → 注释说明与契约的对应关系（无值变化，仅确保一致）。
3. `CONTRACT-paradigm.md`：P1 工具行措辞统一。
4. `selftest.mjs`：
   - G13 mutant 补三个范式各缺一项的 fixture？——**不需要每个都加**。现有 mutant（task-chain 无 LEVELS / 范式名不存在 / 范式缺失）已覆盖判定路径；新增值只会让更多书变红，golden 用例（现有三书全满足）是防假红的充分验证。但为防止「relation-community 缺 quotes」这类**新判定**永远不被执行，补一个 mutant：relation-community 有 characters/events/places 但缺 QUOTES ⇒ 应红。
   - G22 无需新 fixture（task-chain 检查值未变，golden/mutant 已覆盖）。

## 四、替代方案与被否决的理由

| 方案 | 否决理由 |
|---|---|
| 放宽契约（删 GLOSSARY/QUOTES/WORKS 要求）迁就门禁 | 契约的必需导出是「该书能不能算这个范式」的内容底线；放宽等于砍掉关系社群的判词层、势力编年的底本层——这正是各范式的核心卖点 |
| G22 改查 journey 迁就契约旧措辞 | journey 不是范式特有能力，timeline 才是 P1 面板标签明列的视图；契约措辞是笔误级不一致，改契约成本更低 |
| 只补 G13 不动 G22 | 盲区 2 仍在，未来书按契约写工具会假红 |

## 五、代价

- **现有三书需复核**：西游（task-chain）有 glossary ✅；三国（faction-chronicle）有 works ✅；红楼（relation-community）有 quotes 19 + glossary 16 ✅。实测均满足，门禁不会假红。
- **未来书成本上升**：每本书要多填 glossary/quotes/works 三类。这是契约本来就要求的，门禁只是恢复执行力——成本本来就是内容底线的一部分，不是新增负担。
- 聊斋/儒林（anthology）需同时提供 WORKS 底本元数据 ≥1 条（ADR-0057 已定）。

## 六、验证

```bash
node OS/gates/run.mjs          # 现有三书实测满足全部新必需导出，应 PASS
node OS/gates/selftest.mjs     # 新增 mutant(relation-community 缺 QUOTES) 红，总数 104→105
grep -A6 'PARADIGM_REQUIRED' OS/gates/g13-paradigm.mjs   # 与契约逐字一致
```

## 七、诚实边界

- G13「必需导出非空」仍是**存在性检查**，不查内容质量（空数组 0 条不行，但 1 条占位能过）——那是 G25/G11 的职责域，本 ADR 不扩大。
- 范式**选择**正确性（水浒式错配）仍无门禁（审核盲区 3），靠 ADR-0056 式的人工论证 + 契约/facts 双改维持一致；机器判定留待后续。
