# 2026-12-19 · 书籍 OS 全面审核与多书承载机制补齐（ADR-0056~0059）

- 版本：契约 v1.3.0 → **v1.5.0**（entries + creatures 两类别）；插件包版本不变（0.1.1，无发布）
- 影响面：契约（contract-fields/CONTRACT-data/CONTRACT-paradigm）/ 门禁 G4/G6/G11/G13/G22 / lib/core KIND_EXPORTS+SPOILER_KIND / 母版 compute.js / facts.json / selftest

## 背景

[书籍OS全面审核-20261219](../reports/书籍OS全面审核-20261219.md) 发现：现有三书数据健康，
但 OS 层存在**未来书开工即撞**的结构缺陷（范式错配、WORKS 语义死锁、G13/G22 与契约分叉、占位书假 WARN）。
本批修复的原则：**所有修复落在 OS/契约/母版层，一套机制承载多书，不给任何单书打补丁。**

## 变更

| # | 变更 | ADR/提交 | 验证 |
|---|---|---|---|
| A | G1 违规修复：locale detail 占位符按语言区分（`__DETAIL_ZH__/__DETAIL_EN__`），refresh 回读实例值 | `8aee0c4` | 门禁 27 PASS |
| B1 | 水浒范式改 faction-chronicle；儒林定 anthology；契约 P3/P4 适用列表双改 | [ADR-0056](../../progress/adr/0056-rulinsh-anthology-paradigm.md) / `d61ef62` | 门禁 PASS，契约 facts 一致 |
| B2 | 新增 `ENTRIES` 导出（anthology 篇目），与 WORKS 语义分离；G6 EDITION_FREE+entries；G4 登记引用校验；G13 anthology 改查 entries+themes | [ADR-0057](../../progress/adr/0057-anthology-entries-export.md) / `e37e722` | selftest 101 |
| B3 | 新增 `CREATURES` 类别（gazetteer 异兽，shape/sound/effect/omen）；G4 creatures.place；G13 gazetteer 三导出 | [ADR-0058](../../progress/adr/0058-gazetteer-creatures-category.md) / `4dde7a7` | selftest 104 |
| B4 | G13 补齐三处必需导出（task-chain glossary / faction-chronicle works / relation-community glossary+quotes）；task-chain 工具名统一 levels+timeline | [ADR-0059](../../progress/adr/0059-paradigm-gate-alignment.md) / `f71eb6e` | selftest 105 |
| C | G11 跳过无 dataModules 作品（消 65 条占位书假 WARN）；五书开工规划入 facts `_why` | `fba72d7` | advisory 汇总仅剩 G13/G22/G29 有信息提示 |
| D | `prophecyProfile` 判词聚合（兑现 ADR-0023 计算层）；妖怪零样本 caveat；STATUS 数字校正；市场文案口径注明 | `a221f34` | 红楼 prophecy n=15/15/15 |

## 验证证据

```
node OS/gates/run.mjs            → 结论：PASS（无 ERROR），退出码 0
node OS/gates/selftest.mjs       → 105 项通过，0 失败（99→105，+6 fixture：
                                    anthology golden/mutant、G6 entries 豁免、gazetteer golden/mutant、rel-community 缺 QUOTES mutant）
cd plugins/classics && node scripts/selfcheck.mjs    → 673 项通过，0 失败
cd plugins/classics && node scripts/probe.mjs        → 44 项通过，0 失败
cd plugins/classics && node scripts/verify-compute.mjs → 全部对拍通过

# 判词聚合实测
import { engineFor } from './engines.js'
;(await engineFor('hongloumeng')).compute().prophecy
  → n=15, fulfilledCount=15, speakers=15（预言/应验结构化提取，verified 随行）
;(await engineFor('xiyouji')).compute().prophecy.n → 0（fulfilledRate null，不是 0%）

# 占位书假 WARN 消除实测
node OS/gates/run.mjs --verbose
  → advisory 汇总：shanhaijing G13×3 G22×1 G29×1（原 G11×13 已消失），其余四书同

# 契约一致性
contract-fields.json version=1.5.0，entries allow 不含 edition，creatures allow 含 shape/sound/effect/omen/region/edition
EDITION_FREE = eras, factions, plot, paths, avatars, entries
```

## 实施中门禁抓到的真问题（自我执行证明）

1. **B4 的 golden fixture 自身违规**：G13 对齐契约后，task-chain golden fixture 没有 GLOSSARY → selftest 红。
   fixture 也要跟契约升级（「fixture 缺陷伪装成门禁通过」的反向：fixture 缺陷伪装成 golden 应过）。
2. **Phase D 直接改实例 locale** → G1 立即报 6 ERROR。正确路径：改实例值后跑 refresh
   （description 经 `__DESCRIPTION__` 占位符联动 package.json，机制自动同步）。
   **门禁的骨架保护在整个发布流程中始终在工作。**

## 已知问题 / 遗留

- 范式**选择**正确性（水浒式错配）无机器门禁（审核盲区 3）——靠 ADR 论证 + 契约/facts 双改维持，机器判定留待后续。
- 未来五书四项登记（dataModules/denominators/unverifiedBaseline/claimsFile）**有意推迟**到各自开工时：占位期登记分母是虚假承诺。
- 视觉/暗色/窄屏仍未真机验证（诚实边界 23）。
- 儒林篇目划分（按回 vs 按故事单元）开工时按底本定；聊斋篇数版本依赖（491/494/431）未逐条核对。

## 回滚

- 单提交回退：`git revert 8aee0c4`…`a221f34`（六个提交各自独立）。
- 契约回退：contract-fields.json v1.5.0 → v1.3.0 需同步回退 core.mjs/G4/G6/G13/G22/selftest（六处联动，建议用 revert 而非手改）。
- 判词聚合回退：删除 compute.js 的 prophecyProfile + computeAll 的 prophecy 键，`compute().prophecy` 消失，无数据依赖。
