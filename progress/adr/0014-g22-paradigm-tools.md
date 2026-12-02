# 0014 · 新增 G22：范式要求的工具必须注册

- **日期**：2026-12-02
- **级别**：L2（新增门禁）
- **触发**：三国细化时发现声明 `faction-chronicle` 却没有 `faction` 工具，19 条门禁全绿

---

## 背景

`OS/CONTRACT-paradigm.md` 对五范式各写了「工具」一行：

```
P1 task-chain         必须有 *_levels 与 *_timeline
P2 faction-chronicle  必须有 *_faction 与 *_timeline
P3 relation-community 必须有 *_relation 与 *_graph
P4 anthology          必须有 *_search 与 *_detail
P5 gazetteer          必须有 *_place 与 *_search
```

**在 G22 之前，这句话没有任何机器执行。**

实测证据：三国演义声明 `paradigm = 'faction-chronicle'`，工具表 11 个里没有 `faction` —— 门禁全绿。

## 问题

这是同一缺陷形态的**第二次复发**：

| 次数 | 规则 | 当时有无判据 | 加的门禁 |
|---|---|---|---|
| 第一次 | 「未登记范式 = 不许开工」 | 无 | G13 |
| **第二次** | 「范式必须有某工具」 | **无** | **G22** |

G13 只判 `PARADIGM_REQUIRED` 里的**数据导出**（characters/factions/events/places），不判工具。

**一句话规则没有判据，就是装饰。** 写在契约里不等于被执行。

## 决策

新增 G22，按 `facts.paradigm` 检查该范式要求的工具是否真的注册。

### 判据表

```js
export const PARADIGM_TOOLS = {
  'task-chain':         ['levels', 'timeline'],
  'faction-chronicle':  ['faction', 'timeline'],
  'relation-community': ['relation', 'graph'],
  anthology:            ['search', 'detail'],
  gazetteer:            ['place', 'search'],
}
```

### 实现要点

1. **静态读 host 源码，不启动插件**。门禁是检查器，不该有运行时副作用。
2. **认两种工具名形态**：实例 `<prefix>_<op>`、母版 `__PREFIX___<op>`。
   不用「按 `_` 切取最后一段」，因为母版占位符含下划线，显式两分支更不易被将来命名骗过。
3. **必须走 `resolveWorkDir()`**。
   第一版直接 `path.join(work.dir, 'index.js')`，而 `work.dir` 是 `plugin:classics`，
   导致「找不到 Host 入口」**假红**——门禁自己的 bug，不是被检对象的问题。

## fixture 设计通则（本次教训）

G22 的 mutant 第一版是「声明 faction-chronicle，母版没有 faction 工具」。

**它依赖母版当前恰好缺什么。** 补上 faction 工具后，mutant 立刻失效（golden 与 mutant 同时通过，门禁看起来还是绿的）。

> **通则：mutant 的失败原因必须由 fixture 自己保证，不能依赖被测对象当前恰好缺什么。**

改为主动制造缺陷：把 `name: '__PREFIX___faction'` 改成 `'factionz'`。

最终三个 fixture：

| fixture | 声明范式 | 注入缺陷 | 期望 |
|---|---|---|---|
| golden | task-chain | 无 | 通过 |
| mutant | faction-chronicle | `faction` → `factionz` | 红 |
| mutant2 | task-chain | `levels` → `levelz` | 红 |

## 代价

- `PARADIGM_TOOLS` 需与 `CONTRACT-paradigm.md` 手工同步。改契约忘了改这里，门禁判的和契约写的会分叉。
- 只判「工具名存在」，不判工具行为是否正确。

## 验证

G22 上线时准确抓到唯一真实缺口：

```
[G22] sanguo :: tools.faction — 范式 faction-chronicle 要求工具 *_faction，但 Host 未注册
      expected: name: '<prefix>_faction'
      actual:   已注册: ask, compute, detail, graph, journey, levels, meta, relation, search, theme, timeline
```

补上 `classics_faction` 后转绿。

selftest 64 项全绿。

## 相关

- [三国细化落地记录](../reports/三国细化落地-20261202.md)
- [ADR-0013 计算层](0013-compute-layer-and-refused-analyses.md)
