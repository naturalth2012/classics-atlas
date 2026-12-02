# CONTRACT-data · 数据契约

> 机器可读副本：`contract-fields.json`（G2 直接判定它）。本文件解释**为什么**是这些字段。
> 抽取初稿来自 `node OS/gates/extract-contract.mjs`（对两个既有图鉴实测），本文件是人工裁剪后的定稿。

---

## 一、六类基础实体（每部作品都必须有）

| 类别 | 导出名 | 必需字段 | 说明 |
|---|---|---|---|
| `characters` | `CHARACTERS` | `id` `name` `kind` `canon` `summary` | 人物。`relations[]` 指向同作品内其他人物 |
| `events` | `EVENTS` | `id` `title` `desc` `characters` `canon` | 事件。按 `era`/`year`/`order` 排序 |
| `places` | `PLACES` | `id` `name` `type` `canon` | 地点 |
| `glossary` | `GLOSSARY` | `id` `term` `category` `definition` | 术语 |
| `quotes` | `QUOTES` | `id` `text` `speaker` | 名句。`speaker` 用人物 id，无具名者用 `narrator` |
| `works` | `WORKS` | `id` `title` `kind` `canon` | 作品/底本元数据。**名著的「作品」= 底本 + 影视 + 游戏** |

可选实体：`artifacts`（宝物/法宝）、`tech`、`eras`、`plot`、`themes`、`differences`、`paths`、`levels`、`avatars`、`factions`。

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
   `eras` / `factions` / `plot` / `paths` / `avatars` **刻意不含** —— 其史源继承自容器
   （纪元的史源来自其所属底本，阵营不是「版本」），不单独标版本。G6 的 `EDITION_FREE` 与此严格对应。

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
