# CONTRACT-data · 数据契约

> 机器可读副本：`contract-fields.json`（G2 直接判定它）。本文件解释**为什么**是这些字段。
> 抽取初稿来自 `node OS/gates/extract-contract.mjs`（对两个既有图鉴实测），本文件是人工裁剪后的定稿。

---

## 一、六类基础实体（每部作品都必须有）

| 类别 | 导出名 | 必需字段 | 说明 |
|---|---|---|---|
| `characters` | `CHARACTERS` | `id` `name` `kind` `canon` `summary` | 人物。`relations[]` 指向同作品内其他人物 |
| `events` | `EVENTS` | `id` `title` `desc` `characters` `canon` | 事件。按 `era`/`year`/`order` 排序。可选 `place`（地点 id，G4 校验）与 `cause`（前因事件 id，不得晚于本年） |
| `places` | `PLACES` | `id` `name` `type` `canon` | 地点。可选 `faction`（势力 id）、`coords`（`{lat,lng}` 或 `{x,y}`，用于地图视图） |
| `glossary` | `GLOSSARY` | `id` `term` `category` `definition` | 术语。`relatedCharacters[]` 指向人物，`relatedTerms[]` 指向同作品内其他术语（**两个字段语义互斥，不可混用**） |
| `quotes` | `QUOTES` | `id` `text` `speaker` | 名句。`speaker` 用人物 id，无具名者用 `narrator` |
| `works` | `WORKS` | `id` `title` `kind` `canon` | 作品/底本元数据。**名著的「作品」= 底本 + 影视 + 游戏** |

可选实体：`artifacts`（宝物/法宝）、`creatures`（gazetteer 异兽，见 §1.0d）、`tech`、`eras`、`plot`、`themes`、`differences`、`paths`、`levels`、`avatars`、`factions`、`entries`（anthology 篇目，见 §1.0c）。

### 1.0 关联字段的语义唯一性（2026-12-03，ADR-0026）

**一个字段名只能有一种含义。** 这条是 2026-12-03 补的，起因是一次真实的语义分裂：

| 书 | `glossary.related` 实际指向 |
|---|---|
| 西游记 | 人物 id（6 处） |
| 三国演义 | 人物 id（13 处） |
| 红楼梦 | **术语 id**（23 处） |

同一字段名，两本书指人物，一本指术语。**G2 只判「键是否登记」，不判语义，所以从未报错。**

修法不是「统一成一种」，而是**拆成两个名字不同的字段**：

| 字段 | 指向 | 谁在用 |
|---|---|---|
| `relatedCharacters[]` | `characters[].id` | 西游 6 / 三国 13 |
| `relatedTerms[]` | `glossary[].id` | 红楼 23 |

为什么不用「统一字段 + type 标记」：那会让每个消费方都要判 type，且仍然允许混放——
语义分裂只是被推迟，没有被消除。**两个名字不同的字段，结构上就不可能混。**

**这条对新增字段的约束**：如果一个字段在不同作品里可能指向不同类别，
就不要复用一个名字。宁可多一个字段，也不要一个字段两种含义。

> G2 的 mutant 已补「glossary 用回旧 related 字段」一项，防止分裂静默复发。

---

### 1.0b differences 的两侧标签由数据自述（2026-12-03，ADR-0028）

`differences` 曾用 `book` / `screen` / `media` 三个字段名，但它们承担不了自己的字面语义：

| 书 | book | screen | media |
|---|---|---|---|
| 三国 | 演义 | **三国志（史书）** | '史书' |
| 红楼 | 脂本 | **程本** | '史书'（**根本没有史书**） |

`screen` 字面是「影视」，38 条里没有一条是影视。更严重的是 UI 把两边硬编码成
「小说写法 / 史书记载」——红楼两边都是小说，**页面在说谎**。

修法与 §1.0 的 `related` 拆分同一原则：**字段名不得断言它不承担的语义**。

| 旧字段 | 新字段 | 说明 |
|---|---|---|
| `book` | `labelA` + `versionA` | 数据自述「这一侧叫什么」+「这一侧原文」 |
| `screen` | `labelB` + `versionB` | 同上 |
| `media` | **删除** | 恒为 '史书'，且对红楼不成立 |
| `verifyNote` | 核对依据（转述类条目） | differences 是转述非直引（无 `verbatim`），`verified:true` 时须给出核对依据（出处/可交叉来源）——2026-12-19 西游 8 条核对时补入，契约 v1.5.1 |

**为什么让数据自带标签**：`edition` 本来就写着「毛宗岗本 / 三国志」「庚辰本 / 程甲本」，
标签信息一直在数据里，只是 UI 没读它，反而自己硬编。改后 UI 不再需要知道
「三国是演义 vs 史书、红楼是脂本 vs 程本」——**加新书时不用改代码**。

> G2 的 mutant 已补「differences 用回旧 book/screen/media」一项。

---

### 1.0c WORKS 与 ENTRIES 语义分离（2026-12-19，ADR-0057）

**导出名与字段名一样，一个名字只能有一种含义。**

| 导出 | 类别 | 语义 | 适用 | edition |
|---|---|---|---|---|
| `WORKS` | `works` | **版本元数据**：底本/史书/续书/影视/游戏 | 所有范式 | 底本条目必须有 |
| `ENTRIES` | `entries` | **篇目单元**：聊斋一篇/儒林一回/三言二拍一卷 | anthology | **无**（继承自所属底本） |

为什么不能复用 `WORKS` 当篇目：anthology 若把 491 篇都塞进 `WORKS` 并标 `canon:'底本'`，
G6 规则②要求每篇给 `edition`，且 491 个底本触发 `multiEdition` ⇒ 规则③把 edition 索要扩散到全类别。
但「篇目」不是「版本」，给每篇写 edition 语义不成立——这是 G2×G6 死锁的范式层重演。

`entries` 字段：`id` `title` `titleEn` `order` `volume` `summary` `desc` `characters` `themes` `canon` `verified` `tier`。
**不含 `edition`**：篇目史源继承自所属底本 WORKS（与 eras/factions/plot/paths 同模式），G6 `EDITION_FREE` 含 `entries`。
`characters`/`themes` 为指向人物/母题的 id 数组（G4 校验引用完整性）。

> anthology 书需同时提供 WORKS（底本元数据，≥1 条）+ ENTRIES（篇目）。G13 anthology 查 `entries`+`themes`，不查 works。

---

### 1.0d creatures 与 artifacts 语义分离（2026-12-19，ADR-0058）

| 导出 | 类别 | 语义 | 适用 |
|---|---|---|---|
| `ARTIFACTS` | `artifacts` | **宝物/法宝**（有所有者、可被持有） | 西游/三国/红楼等 |
| `CREATURES` | `creatures` | **异兽/神怪**（生物属性：形状/叫声/食性/吉凶） | gazetteer（山海经） |

山海经异兽的核心信息是生物属性，artifacts 的 `owners`（所有者）语义不适用，且无 shape/sound/effect/omen 字段。
强行挂 artifacts 会丢异兽本质信息或塞进 desc 自由文本（不可机检）。

`creatures` 字段：`id` `name` `nameEn` `type` `region` `shape` `sound` `effect` `omen` `place` `canon` `edition` `summary` `desc` `verified` `tier`。
- `region`：卷/方位（gazetteer 特有判据「每条必须有 region」）。
- `shape`/`sound`/`effect`/`omen`：原书体例四类生物属性（「其状如X」「其音如X」「食之X」「见则X」）。
- `place`：出现地 id（指向 PLACES，G4 校验）。
- **含 `edition`**：异兽描述依底本，有版本语义，不进 EDITION_FREE。

> gazetteer 书需提供 PLACES + CREATURES + GLOSSARY。artifacts 仍可用于真正的宝物（不死药等）。

---

### 1.1 两个后加的结构化字段（2026-12-02，ADR-0015）

| 字段 | 所属 | 类型 | 说明 |
|---|---|---|---|
| `levels[].demons` | `levels` | `string[]` | 本难妖怪的人物 id。与 `events[].characters` 同构，G4 校验引用完整性 |
| `characters[].outcome` | `characters` | `string` | 妖魔的结构化结局，封闭五值域，G23 校验 |

**为什么需要 `levels[].demons`**：
「妖怪存活率」是三项可运行论证之一，长期无法计算。ADR-0013 归因为「样本不足」，
X2 查清真正原因是 **`levels` 与 `characters` 之间没有关联字段**——即使补到 24 个
`fate` 齐全的妖魔，也无法回答「哪只妖怪属于哪一难」。

单向引用（只在 `levels` 侧）的理由：一只妖怪可横跨多难（黄袍怪在 lv21/lv25），
一难也可有多只妖怪（狮驼岭三魔）。双向维护必然分叉。

**`outcome` 的五值域**：

| 值 | 含义 | 判据 | 例 |
|---|---|---|---|
| `slain` | 被打死 | 死于取经队伍或助力者之手 | 白骨精、六耳猕猴 |
| `taken` | 被**原主**收走 | 收它的人本来就是它的主人 | 金角银角→太上老君 |
| `converted` | 被**收编** | 收了它的人不是原主 | 红孩儿→观音（善财童子） |
| `escaped` | 逃走未获 | 明确写了逃 | 九头虫（全书唯一） |
| `unknown` | 原著未明写 | 文本未交代 | 铁扇公主、西海龙王 |

> **`taken` 与 `converted` 必须分开**：判据是「谁收的」。金角银角本就是老君的看炉童子，
> 是「主人来领人」；红孩儿不是观音的人，是「换了主人」。合并会掩盖
> 「被原主领回」与「被别家收走」的区别，而这个区别正是「有背景」叙事的核心。
>
> **`unknown` 不进存活率分母**：「原著没写」既不等于活着也不等于死了，
> 算进任何一边都是替原著做判断。分母为 0 时存活率返回 `null` 而非 `0`——
> 「0%」和「算不出来」是两回事。

---

## 二、`canon`：五类史源（这是名著与三体/中土最大的结构差异）

取值域**封闭**为五类：

| 值 | 含义 | 典型 |
|---|---|---|
| `底本` | 原著文本的某个具体版本 | 脂砚斋评本 / 程甲本 / 世德堂本 / 120 回全传 |
| `史书` | 正史或编年记载 | 《三国志》《后汉书》《资治通鉴》 |
| `续书` | 后出续作或补作 | 120 回水浒后 30 回 / 红楼程高续 |
| `影视` | 电影、剧集、动画 | 86 版西游 / 87 版红楼 / 94 版三国 |
| `游戏` | 电子游戏或改编游戏 | 黑神话·悟空 |

**规则**：
1. `canon` 可为字符串或字符串数组（一条记录可同时属于「底本 + 影视」）。
2. `works` 里的底本条目**总是**必须给 `edition`（它是版本的定义处），否则 G6 ERROR。
   > 为什么：只说「原著」等于没说——红楼读者第一个问题就是「你是脂本还是程本」。
3. **多底本作品**（同一作品声明了 >1 个 `底本`）：有版本语义的类别里，含 `底本` 的记录必须给 `edition`。
4. **`edition` 只存在于 10 个类别**：`characters` / `events` / `places` / `artifacts` / `glossary` /
   `quotes` / `works` / `differences` / `themes` / `levels`。
   `eras` / `factions` / `plot` / `paths` / `avatars` / `entries` **刻意不含** —— 其史源继承自容器
   （纪元的史源来自其所属底本，阵营不是「版本」，篇目继承自所属底本），不单独标版本。G6 的 `EDITION_FREE` 与此严格对应。

   > ⚠ **这两处必须同时改或同时不改**。2026-11-29 自审发现过反例：G6 曾对全部类别索要
   > `edition`，而这五类的契约里没有该字段 ⇒「写了被 G2 拒、不写被 G6 拒」，**两种写法都过不了**。
   > 西游记单底本所以没暴露，红楼梦（三底本）一进来必然撞上。
   > 复现：`node progress/reports/_prove-contradiction.mjs`。
5. `底本`/`史书` 的区分是名著的**核心内容价值**，不是附属标注。演义 vs 三国志的差异要在 `differences` 里成条。

---

## 三、`verified` 与 G7

| 字段 | 值 | 含义 |
|---|---|---|
| `verified` | `true` | 已按 §6.3 史源三分账的第一/第二层核对过 |
| `verified` | `false` | 仅第三层（人工判断）或尚未核对 |
| 缺省 | — | 等同 `false`（G7 计入分母） |

**前两层不许用 `verified:false` 搪塞**：可逐字比对的（回目号、判词）与可交叉验证的（某役是否史实）必须核对后才写 `true`。

---

## 四、`tier` 与分级（可选能力）

名著结局是文化常识，**剧透门控默认关闭**。仍保留该能力用于两类场景：
1. 续书部分（如红楼后 40 回、水浒招安后）——读者可能没读到；
2. 影视改编的结局（新版剧集）。

启用时：`spoiler.enabled = true`，`tier` 取 1..`maxTier`，G9 检查单调性。

---

## 五、`silent`：进图谱但不参与关系

用于「名录」中的背景人物：`silent: true` 的人物不进核心圈计数（G5），不参与 G4 的 `relations` 校验，但仍可被事件引用。

---

## 六、id 规则

- 形态：`^[a-z0-9][a-z0-9-]*$`（小写、连字符、不以连字符开头）
- 全作品并集唯一（G3）。跨作品重名（如「张飞」在三国的两个改编里）用**前缀**区分：`sanguo-zhangfei`。
- 禁止 `e1`/`c3` 这类无语义 id——`kind` 已表达类别，id 不需要再编码类别。

---

## 七、字段增删流程

新增字段 = **改契约 + 全实例跟随**：

1. 在 `contract-fields.json` 的对应 `allow` 里加字段名；
2. 在本文件登记语义与是否必需；
3. 若为结构性字段，同步 `CONTRACT-paradigm.md`；
4. 跑 `node OS/gates/run.mjs`，全部 `enforce` 作品必须绿。

> 直接在某作品里用未登记字段 ⇒ G2 ERROR。这是防止六部作品长出六套字段名的唯一手段。
