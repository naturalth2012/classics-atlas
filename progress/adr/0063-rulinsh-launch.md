# ADR-0063 · 《儒林外史》开工：首个 anthology 实例落地与选集交互闭环

> 日期：2027-01-01 ｜ 级别：L3（新书开工）+ L2（母版选集详情/过滤与 OPS.detail 参数透传）｜ 状态：已采纳
> 方案文档：[13-儒林外史执行方案](../planning/13-儒林外史执行方案.md)
> 前置：[ADR-0056](0056-rulinsh-anthology-paradigm.md)、[ADR-0057](0057-anthology-entries-export.md)、[ADR-0059](0059-paradigm-gate-alignment.md)、[ADR-0062](0062-jinpingmei-audit-fix.md)

## 背景

`rulinsh` 已按 anthology 登记在 `facts.json`（G30 白名单含之），契约、G13/G22、引擎 `entryDetail` 已就绪。
但开工前核查母版发现：anthology 从未有实例真正落地，面板只有按 `volume` 分组的纯文本搜索网格——
**单篇详情抽屉、母题过滤、hash 白名单、HTTP `/detail` 按类别取详情**均未接通：

- `client.js` 抽屉仅判 `drawer.kind === 'character'`，`HASH_TAB_IDS` 无 `'entries'`，`HASH_DRAWER_KINDS` 无 `'entry'`；
- `index.js` 的 `OPS.detail` 把 `kind` 写死为 `'character'`；
- `themes` 契约无指向篇目的反向引用字段，若给 `themes.relatedCharacters` 塞 entry id 会撞 G4/G28；
- `gen-claims.mjs` 的 `LABELS` 与 `g11-claims.mjs` 的 `LABEL_TO_KEY` 均无 `篇目`；
- `OS/tools/start-work.mjs` 会立即转 `enforce`、把 `unverifiedBaseline` 写 0、且生成的 `index.js` 只转发部分分文件。

## 决策

1. **范式保持 `anthology`，`ENTRIES` 按故事单元切分**（不机械 1 回 1 篇，预估 20–24 个单元，最终按底本逐回梳理定稿）。
   - `volume` 写十回一组的分组标签；精确原著回目区间写在 `desc` 首句机读格式（`原著第 X–Y 回` / `原著第 X 回`）。
   - 56 回分母在 `denominators.rulinsh` 登记 `reachable:false` + `debt`；另由 `_verify-rulinsh.mjs` 解析全部单元回目区间并集，断言恰好等于 `1..56`（真覆盖证明）。
2. **补母版选集闭环，但路由数（31）与工具数（17）不变**：
   - `OPS.detail` 支持可选 `kind`（白名单 `DETAIL_KINDS`，非法或缺省回落 `'character'`），与 `classics_detail(kind='entry')` 同走 `engine.detailAny`。
   - `client.js`：篇目页加母题 chip 过滤（叠加页内搜索）；篇目卡可点开**篇目详情抽屉**（复用 `Canon`、`NoteBox`，人物 chips 与母题 chips 的渲染辅助定义在 Reader 顶层，避开 `lore` 分支内局部 `charChips` 的作用域陷阱——边界 55）；`HASH_TAB_IDS` 补 `'entries'`、`HASH_DRAWER_KINDS` 补 `'entry'`。
   - 新 UI 文案全部走 `t()`，键加在 `DICT.zh` / `DICT.en` 内且资源表内部不写注释（边界 42）。
3. **母题双向联动零新字段**：正向用 `ENTRIES[].themes`（G4 校验）；反向在面板/engine 派生计算，不往 `THEMES` 写 `related` 或 `relatedEntries`。`THEMES.relatedCharacters` 只放人物 id。
4. **人物/势力/测验口径**：
   - 核心圈约 50 人（远小于 G5 的 150 上限），id 全带 `rls-` 前缀；`outcome` **不填**（它是西游妖魔五值域，填了会让 `engine.quiz` 生成「妖魔的结局」伪题），人物归宿只写 `fate`。
   - 文化群体填 `faction` 的同时**必须建齐对应 `FACTIONS`**（吸收 ADR-0062 教训），并在 README 声明这不是政治阵营；`RELATION_TYPES` 用字符串数组。
   - `QUOTES` 只收可归属到具体人物说话者的原话（`speaker` 为人物 id，避免面板把 `narrator` 渲染成英文按钮），卷首词与叙述句放 `PASSAGES`（`chapter:'卷首'`）。所有 `QUOTES.context` 不含「判词/预言/应验」，不冒充判词。
5. **底本先行与 verified 纪律**：
   - 主核对底本用 Project Gutenberg #24032（实测为 56 回本），记录 SHA-256；用第二公开电子源交叉核对回目与关键引文。
   - PG 本有 OCR 缺字 `□` 与简繁混杂：`verified:true` / `verbatim:true` 只给经核对脚本在底本规范化文本中逐字命中者，且文本内不含 `□`；引文绕开缺字处，绝不自行补字冒充原文。
   - 第 56 回「幽榜」收入为尾声单元，并在 `entries`、`WORKS`、`DIFFERENCES` 同步注明通行 56 回本收录但学界对是否吴敬梓原作有争议。
   - `WORKS` 若含 ≥2 条底本，所有含 `canon:'底本'` 的非豁免类别记录均写 `edition`（G6 `multiEdition`）。
6. **不跑 `start-work.mjs` 正式模式**：数据文件写齐并通过独立预检后，一次性原子改 `facts.json` 四项 + `denominators` + `unverifiedBaseline`（按实测未核率上浮留余量，不写 0）+ `proseNumbers:'error'` 与 `catalog.js`，再机生成 CLAIMS。
7. **CLAIMS 篇目行零副作用**：`gen-claims.mjs` 仅在 `counts.entries > 0` 时追加 `| 篇目 | **N** |`（避免给四本非选集书各塞一行「篇目 0」），`g11-claims.mjs` 的 `LABEL_TO_KEY` 同步加 `篇目: 'entries'`，`facts.claimsKeys` 补 `entries`。`selftest.mjs` 补 G11 篇目 golden + 手改篇目数 mutant。
8. **文档勘误**：`OS/JCP-OS.md` 门禁表 G13 行由旧口径（`anthology→works` 等）更正为 `g13-paradigm.mjs` 实际判定（ADR-0059 后口径）。

## 补记 · Stage 2 底本核查实证修正（2027-01-01，先于写数据完成）

1. **弃用 PG #24032 作主底本**：实测该电子本在第 1 回后直接跳第 12 回（缺第 2–11 回全部正文）、第 21 回重出两次，另有 OCR 缺字 `□` 与回目错字（如「鶯脰腹溯」）。改以**中文维基文库《儒林外史》56 回校录本**（逐回 `action=raw` 拉取清洗）为主底本，SHA-256 与清洗规则见 [rulinsh-canon-notes](../reports/rulinsh-canon-notes.md)。
2. **引文零手打**：所有 `verbatim:true` 的 `QUOTES`/`PASSAGES` 由脚本从底本 `body` 连续切片生成（不跨段落、不覆盖 `{{另}}` 异文偏移区间），保证 `body.includes(text)` 原生成立；未逐字核对的叙述性条目标 `verified:false` 并在 `note` 写明「情节概述」。
3. **故事单元最终定稿 37 个**（原方案预估 20–24 为未读全文前初估，Stage 2 初排 35 个；写正数据时把「市井四客」与「幽榜尾声」拆成两个独立单元、青楼梦单独成篇，最终定稿 **37 个**，平均约 1.5 回/单元，篇目独立性与版本分层更清晰）。回目区间并集严格等于 `1..56`，相邻区间重叠不超过 1 个铰链回，且全部 37 个单元的人物挂载都经底本词面命中机检。
4. **第 55/56 回与幽榜口径细化**：维基文库第 55 回末并录「五十五回版本」收束长词与「五十六回版本」过渡段，第 56 回末亦收长词（有字句异文）；幽榜严格区分**大学士议奏 91 人候选册**与**钦点悬出的 55 人黄榜**——三鼎甲为虞育德、庄尚志（庄绍光）、杜仪（杜少卿），沈琼枝列三甲第一，周进范进仅在 91 人候选册不在 55 人黄榜。
5. **核心人物圈实际收录 77 人**（低于 G5 150 上限；取舍标准是有明确姓名/字号/唯一称谓且底本可词面命中，无名叙述性老僧等不强行建卡，郭孝子之父不与王惠合并 id；四客之间不拉虚构私交边）。实际数据规模：77 人 / 194 条双向关系（97 无向边）/ 66 个锚点事件 / 24 地点 / 23 术语 / 25 名句 / 25 原文段落 / 37 篇目 / 8 母题 / 6 差异 / 5 弧线 / 4 导读。

## 验证与回滚

- 验证：`node OS/gates/run.mjs`（退出码 0，rulinsh 以 enforce 过 28 门禁）、`node OS/gates/selftest.mjs`、实例 `selfcheck`/`probe`/`verify-compute`、既有 `progress/reports/_verify-*` / `_probe-*` 相对基线快照（45 过 / 3 既存失败）零新增失败、`_verify-rulinsh.mjs`（≥40 项）与 `_verify-rulinsh-text.mjs` 全过、只读子代理独立审核、浏览器实测。
- 回滚：母版改动 git revert 后重新 `stamp-template` + `refresh-work --all`；数据层回滚 = 删除 `data/rulinsh/`、`facts.json` 中 `rulinsh` 恢复 advisory 无 `dataModules`、`catalog.js` 改回 `planned` 并重生成全仓上架文案。
