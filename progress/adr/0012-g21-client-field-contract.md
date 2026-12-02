# 0012 · 新增 G21：面板字段契约

- **日期**：2026-12-02
- **级别**：L2（新增门禁）
- **触发**：P0 面板接线时发现 `/graph` 双形态导致静默渲染空白

---

## 背景

把 18 条路由接进面板时，`GraphView` 用一套逻辑处理两个接口：

```
全图   /graph        → { nodes: [...], edges: [...] }
聚焦   /graph?focus= → { id, neighbors: [{character, label, type}] }
```

初版写 `graph.nodes || graph.neighbors`，聚焦时 `nodes` 取到 `neighbors` 数组（元素无 `id`/`name`），`edges` 取不到。**整张图渲染成空白，不抛错。**

## 问题

已有门禁全部漏过：

| 门禁 | 判什么 | 为何漏 |
|---|---|---|
| G8 | 面板用的 engine 函数有无对应工具 | 只看函数名，不看返回结构 |
| G16 | client 模块外壳形态 | 只看语法，不看数据 |
| G20 | client 请求路径能否命中 host 路由 | 只看路径，命中后读什么字段管不到 |

**字段名写错不抛错，只是静默渲染空。** 这类缺陷人工审查抓不到。

## 决策

新增 G21：从 client 抽出 `data.<f>` / `res.<f>` / `graph.<f>` 这类读取，对每条实际请求的路由真实调用一次，断言被读的顶层字段存在于返回结构。

关键设计选择：

1. **真实执行 `apply()` 捕获路由表**，不静态解析源码。
   理由：G20 曾因「门禁自己推导路由」而与真实行为漂移，改 `opPath` 后仍 PASS。同一教训不重复。

2. **按组件作用域切分，不按变量名全局匹配。**
   理由：初版全局匹配时 `res` 在三个组件各有一份、`fetch` 的 Response 也叫 `res`，报出 14 条误报。

3. **引入 `MULTI_SHAPE` 登记多形态路由的特有字段。**
   理由：`/graph` 的 `id` / `neighbors` 只在聚焦形态存在，只探测无参形态会误报。

4. **错误响应不算业务结构。**（`if (body.error) continue`）
   理由：fixture 的 work 常不在 catalog 里，`{error:'unknown work'}` 会被当成正常结构比对，造成整片误报。

5. **一条有效响应都没有时跳过，不判定。**
   理由：宁可不判，不可假通过或假失败。但这也意味着 fixture 必须保证 work 可解析——见下。

## 代价与约束

- **`RESOURCE_READS` 需人工维护**：新增路由接入时若不登记变量，G21 不检查。这是纪律成本。
- **`MULTI_SHAPE` 同理**：新增多形态路由必须登记，否则误报。
- **fixture 构造有四个连锁前提**（缺一即静默跳过）：
  1. work id 必须用 `'fixture'`（`ctxFor` 固定）
  2. BOOKS 条目必须带 `load`
  3. 数据目录须为 `data/fixture/`
  4. `data/index.js` 须同时重写指向 `fixture/`

第 3、4 点的失败形态是「路由捕获 0 条 → 静默跳过 → mutant 永不失败」，与 G20 踩过的坑同类。**「没抓到」不等于「没问题」**，所以每次改 G21 的 fixture 都必须做反向验证。

## 验证

反向验证（`res.groups` → `res.groupz`）：

```
G21  FAIL   ERROR   2
  [G21] xiyouji :: client.js — SearchBox: res.groupz 在 /search-all 返回结构中不存在
恢复后 → PASS
```

selftest 61 项全绿（G21 有 golden + mutant）。

## 相关

- [P0 落地记录](../reports/P0-面板接线落地-20261202.md)
- [设计完备性分析](../reports/设计完备性分析-20261202.md)
