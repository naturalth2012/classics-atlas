# ADR-0008 · 同源通过 engine 聚合入口实现

- 状态：已采纳
- 日期：2026-11-29
- 影响面：G8、`plugins/_template/engine.js` 的 `searchAny` / `detailAny`、`index.js` 的工具与路由

## 背景

G8 要判「面板与对话工具读同一份数据」。初版的判法是：**每个供面板读取数据的 engine 函数，都必须有对应的 Agent 工具**。

实测立刻不达标：

| 实例 | engine 导出 | 工具用到 | 路由用到 | 仅路由侧（面板可见、对话不可达） |
|---|---:|---:|---:|---|
| 三体 | 27 | 13 | 21 | buildGraph, neighbors, plot, pathGuide, differences, counts, bundle, suggestions |
| 中土 | 19 | 14 | 19 | plot, journeys, bundle, counts, suggestions |

若按「一一对应」判，两者都红。但 `bundle` / `counts` / `suggestions` 是基建（首屏载荷、规模统计、输入补全），本质不该有独立工具。

## 决策

分三层：

1. **豁免白名单**（`facts.exemptions.parity`，须给理由）——只放基建函数。
2. **母版把分派集中到 engine 的聚合入口**：
   - `searchAny(query, {kind})` —— 不传 kind 返回全库分组，传了就查该类别；
   - `detailAny(query, {kind})` —— 按类别分派到 `characterDetail` / `placeDetail` / …
   路由与工具**都调这两个入口**，于是「同源」成为结构事实，不再依赖人工承诺。
3. **反向**（工具可达、面板无入口）只判 WARN —— 工具可以是纯对话能力，不必有面板入口。

## 替代方案与被否决的理由

| 方案 | 否决理由 |
|---|---|
| 要求一一对应 | 基建函数被逼着写无意义工具（「列出首屏载荷的工具」？） |
| 只靠豁免白名单，不改母版结构 | 白名单会变成垃圾桶：每加一个函数就往里塞，G8 退化成装饰 |
| 在工具里直接调 `characterDetail` 等多个函数 | 那正是初版做法，导致 G8 抓出 8 条「面板有、工具无」——因为路由用了细粒度函数而工具用了另一个 |

## 代价

- engine 多了一层抽象（`searchAny` / `detailAny`）。调用方要多想一下「我该用聚合入口还是细粒度函数」。
- **细粒度函数仍然保留导出**，因为面板的不同路由需要不同的返回形态（`place` 路由不该返回 `characters` 字段）。G8 通过「路由块里是否调用」判断，而不是「有没有导出」。
- 聚合入口让「某个类别只有面板有入口」这类真实缺口更容易暴露——这正是它想要的。xiyouji 首次跑 G8 报了 8 条（`plot` / `differences` / `tierSummary` 面板有、工具无），补了 `__PREFIX___meta` 工具后归零。

## 验证

```bash
node OS/gates/run.mjs G8 --verbose
# enforce 实例：0 ERROR
# advisory：三体 G8×1（foldCensus 工具可达、面板无入口，WARN 级）

node OS/gates/selftest.mjs
# ok  G8/golden
# ok  G8/mutant(面板有、工具无)   ← 注入一个只在路由里调用的函数，必须变红
```

**这次修的是真缺陷，不是误报**：xiyouji 初次 8 条 ERROR 分别是 `searchCharacters`、`characterDetail`、`placeDetail`、`artifactDetail`、`glossaryDetail`、`plot`、`differences`、`tierSummary`——面板六个标签页里有内容的，对话里有四个问不到。改成聚合入口 + 新增 `meta` 工具后归零。
