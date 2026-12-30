# ADR-0061 · 《金瓶梅》开工与世情网络数据口径

> 日期：2026-12-28 ｜ 级别：L3（新书开工）｜ 状态：已采纳（**部分内容已被 [ADR-0062](0062-jinpingmei-audit-fix.md) 修正**：武松线、回目、版本学、FACTIONS、verified 口径以 0062 为准）

## 背景

`facts.json` 已把 `jinpingmei` 登记为 `relation-community` 占位书（G30 白名单含之），
书架有不可点入的占位卡片与程序化 SVG 封面。按 [ADR-0022](0022-planned-books-and-sanguo-120.md)
与 [书籍OS全面审核](reports/书籍OS全面审核-20261219.md) 的规划，开工需解决四件事：
四项登记、`denominators`、核心圈硬切、以及本作特有的史源与原文口径。

## 决策

1. **范式沿用 `relation-community`，零代码改动**。与红楼梦同范式而网络语义不同：
   红楼的边是血缘/主仆/诗社，金瓶梅的边是婚姻兼财、放债、官场荫庇、主仆与情爱。
   同一 `compute()` 的中心性在两书间不可类比，README 与 STEP 导读显式声明。
2. **核心圈硬切 51 人，全部 id 加 `jpm-` 前缀**。人物跨作品唯一（G3）不靠人工记忆；
   地点/事件/术语/名句等同前缀。51 人进图谱，远低于 G5 上限 150，未做名录层（`silent`）。
3. **三系底本并列**：《金瓶梅词话》（万历，词话本）、《新刻绣像批评金瓶梅》（崇祯，绣像本）、
   《张竹坡批评第一奇书金瓶梅》（康熙，张评本）。`canon`/`edition` 覆盖 100%。
   版本异文复用 [ADR-0028](0028-differences-semantic-split.md) 的 `labelA/versionA + labelB/versionB`，
   不硬编码「小说/史书」（金瓶梅无史书一侧）。
4. **不伪造判词与逐字原文**。金瓶梅没有红楼式判词，故 `QUOTES` 以卷首「四贪词」与回目、
   题旨为锚点，`speaker` 一律 `'narrator'`，不落入 `compute().prophecyProfile` 的判词聚合；
   `PASSAGES` 14 条中，回目与短通行语标 `verbatim:true`，情节锚点明确标
   `verbatim:false` 并写明「大意概述，非逐字引文」。联网核对端点 404（边界 1），
   未与电子底本 diff 者一律 `verified:false`，面板显示「（未逐字核对）」。
5. **100 回分母登记为诚实欠账**：`denominators.jinpingmei` 记 `label:'100 回'`、
   `export:'EVENTS'`、`expected:100`、`reachable:false`，并写明本数据集只收 33 个锚点事件，
   不宣称逐回覆盖（G10）。
6. **狮子楼接缝按词话本处理**：武松杀嫂后扑空，误杀报信的李外传而被刺配孟州，
   西门庆因而存活至第 79 回；与《水浒传》「斗杀西门庆」的差异作为 `DIFFERENCES` 一条记录。
   这是两书分岔的关键，不能沿用水浒记忆写「武松杀了西门庆」。

## 验证

- `node OS/gates/run.mjs`：28 条全 PASS，退出码 0；G7 未核率 39/146 = 26.7%（基线 30.0%，report）
- `node OS/gates/selftest.mjs`：108 项；`selfcheck` 673；`probe` 44；`verify-compute` 全过
- 引擎实测：`counts` 51 人 / 186 条关系（图谱去重 122 边）/ 33 事件 / 13 地点 /
  14 术语 / 14 名句 / 14 段落 / 3 版本 / 4 纪元 / 4 议题 / 6 差异 / 3 导读；
  `canon` 与 `edition` 覆盖均 100%；`resolveId` 对中文名、id、别名均解析成功
- `gen-claims.mjs jinpingmei` 机生成 CLAIMS，G11 对拍一致；`_verify-jinpingmei.mjs` 29 项语义探针全过（因果不倒置、不伪造判词、概述不冒充逐字原文、异文不用旧字段等）

## 已知边界

- 回目定位以词话本为骨架，部分回目区间与细节标 `verified:false`；未逐回对勘电子底本。
- 原文锚点以回目、四贪词与情节概述为主，不是全文阅读器（边界 56）。
- `progress/reports/_verify-guides.mjs` 西游「有背景 12/无背景 19」两项为**开工前既存**的陈旧断言
  （实测数据已变为 14/17），与本作无关；已在发布记录中单列，不借本次开工篡改西游导读。
