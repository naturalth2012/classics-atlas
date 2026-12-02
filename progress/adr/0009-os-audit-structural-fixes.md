# ADR-0009 · OS 自审发现的三类结构性缺陷与修法

- 状态：已采纳
- 日期：2026-11-29
- 影响面：G2/G6/G7/G9 判定口径、新增 G13、新增 V5、拆 V3a/V3b

## 背景

OS v1.0 落地后做了首次自审（[报告](../reports/OS-自审报告-2026-11-29.md)）。自审不是重读代码，而是**用探针实跑取证**：把 advisory 作品当 enforce 跑、构造红楼梦 fixture 跑、用最小 fixture 证明矛盾。

结果：12 条门禁各自 PASS，但**体系有三个结构性缺陷**。

## 决策

### 1. 新增 V5「全门禁同时通过」——这是本次最重要的决策

**问题**：V1 的 33 项 fixture 全部是「gateX/golden」与「gateX/mutant」，**每次只跑一条门禁**。所以它能证明「G2 会拒未登记字段」「G6 会要求 edition」，但不能证明「同时满足 G2 与 G6 是可能的」。

**后果**：G2×G6 死锁（下表第一行）就是这么漏掉的——两条门禁各自都有 golden 与 mutant，都"通过"了，但合起来不可能同时满足。

**决策**：`selftest.mjs` 增加一项——用一份**完整且正确**的作品数据，跑全部 13 条门禁，要求 0 ERROR。fixture 必须用 `makeReal`（带 `TEMPLATE-VERSION`），因为「全门禁同时通过」在真实工作流里必须经过 `new-work.mjs`。

### 2. G6 收窄索要面（`EDITION_FREE`），而非加宽契约

**问题**：G6 曾对全部类别索要 `edition`，而 `contract-fields.json` 里 `eras`/`factions`/`plot`/`paths`/`avatars` 的 allow **没有**该字段 ⇒ 写 `edition` 被 G2 拒、不写被 G6 拒，**两种写法都过不了**。

**为什么选「收窄 G6」而不是「加宽契约」**：
- `edition` 对 `factions` 语义上无意义（阵营不是版本）；
- 对 `eras`/`plot` 是**继承自所属底本**，不是自身属性；
- 加宽契约会让这五个类别都能塞 `edition`，但它没有语义，等于给漂移开门。

**代价**：`EDITION_FREE` 这张表必须与 `contract-fields.json` **严格同步**。改一处不改另一处会重新制造死锁。已在两处都写了交叉警告。

### 3. 新增 G13「范式合规」

**问题**：`CONTRACT-paradigm.md` 写了五范式，`JCP-OS.md` §6.2 写了「未登记范式 = 不许开工」，但**没有任何代码检查过它们**。填了 `paradigm` 不检查，不填也不检查。

**决策**：G13 判两件事——`paradigm` ∈ 五范式；该范式的必需导出非空（`task-chain` 必须有 `LEVELS`，`gazetteer` 必须有 `PLACES`）。

**为什么这条比前两条更根本**：它揭示的不是某个口径错，而是**「OS 自己的纪律没有被 OS 执行」**。一句话规则没有判据，就是装饰。

### 4. G9 改为读 `facts.works[].spoilerPath`

**问题**：G9 硬编码 `path.join(dir, 'spoiler.js')`，而三体把遮蔽实现放在 `data/spoiler.js` ⇒ 纯误报。

**更基础的问题**：契约只约定**字段**，不约定**文件布局**。实例完全可以按自己的方式组织文件。**门禁不该知道文件在哪。**

**决策**：`facts.works[].spoilerPath` 显式登记，缺省回退 `spoiler.js`（兼容母版布局）。

### 5. V3 拆成 V3a（代码面）/ V3b（过程面）

**问题**：原 V3 只统计 `OS/*.md` + 实例 `docs/`，**把 `progress/` 排除在外**。实测 OS 21 KB + 实例 1 KB / 代码 240 KB = 0.09，而 progress 有 107 KB 未计——旧口径等于**鼓励在 progress 里堆文档**。

**为什么不直接把 progress 加进 V3**：两类文档性质不同。契约膨胀会让「文档替代执行体」；而 ADR / 发布记录 / 日志是**必要的过程证据**，不是代码的替代品。

**决策**：V3a 代码面 ×0.5（现状 0.19），V3b 过程面 ×1.0（现状 0.48）。**给过程记录一个独立的、更宽的额度，但必须有额度**。

## 替代方案与被否决的理由

| 方案 | 否决理由 |
|---|---|
| 不加 V5，靠人记住「要跑全部门禁」 | 这正是本次失误的成因。**人能记住的东西不需要门禁，需要门禁的正是人记不住的** |
| 加宽契约让五类都允许 edition | 见决策 2。给无语义的字段开门是最坏的一种「修复」 |
| G13 只在文档里写，不加门禁 | 那就是当前的错误状态 |
| 把 G9 改成自动搜索 spoiler.js（`**/spoiler.js`） | 猜测文件位置比显式登记更脆。且实例可能有多个 spoiler 文件，猜不准 |

## 代价

- `selftest.mjs` 从 29 项增到 34 项，跑得更久（实测仍 < 1 秒）。
- V5 的 fixture 是个 200 行的内联数据块，维护成本不低。但它是唯一能证明「体系自洽」的手段。
- `EDITION_FREE` 与 `contract-fields.json` 的同步靠人守（已有交叉警告，但没有机器判据）。**这是一个已知残留风险**：可以加一条「G6 的 EDITION_FREE 必须等于契约里不含 edition 的类别集合」的自检，但那需要 G6 反读契约——留作后续。
- V3b 的 1.0 是拍的，没有理论依据。实测当前 0.48，有一倍余量。若将来突破，说明过程记录真的膨胀了，那时再讨论是否该砍。

## 验证

```bash
# 1. 全绿
node OS/gates/run.mjs          # G1–G13 PASS，V3a 0.19 / V3b 0.48
node OS/gates/selftest.mjs     # 34 项通过

# 2. 矛盾已解（场景 B 同时通过 G2 与 G6）
node progress/reports/_prove-contradiction.mjs

# 3. 未来作品不再被卡（红楼梦 13 条全 PASS）
node progress/reports/_simulate-honglou.mjs

# 4. V5 真的会咬人（反向验证）
#    临时把 g6-canon.mjs 的 EDITION_FREE 改成空 Set，selftest 必须 V5 FAIL
```

**反向验证记录**：清空 `EDITION_FREE` 后 V5 报 3 条 G6 违规（`eras[era1]` / `plot[base-a]` / `factions[f1]`）；恢复后全绿。**这就是判据区分度的实操形态**——不是断言「V5 通过了」，而是证明「V5 在缺陷存在时会失败」。
