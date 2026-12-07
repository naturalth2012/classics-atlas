# 0034 · Reader 白屏：兄弟组件越界引用局部变量

- **日期**：2026-12-07
- **级别**：L1（缺陷修复）
- **触发**：用户「书架正常，点书进入阅读器白屏，昨晚改完后出现」

---

## 一、定位过程

我（主 agent）先入为主地认定是昨晚 P0a/P1/P2 的锅，写了十几个 mini-React 模拟，
全部通过——**但官方验证文档明确禁止用模拟 React/DOM 替代真实浏览器**，
所以「模拟全过」恰恰说明模拟覆盖不到真实故障。

请独立 subagent（bug-hunter）做纯净代码审查，它没有我的思维定势，直接从 git
作用域分析找到 3 个确定 bug：

| # | bug | 位置 | 后果 |
|---|---|---|---|
| 1 | `diffPick`/`setDiffPick` 只在 `AnalysisView` 定义，`Reader` 的 differences 分支却引用 | L1929/1945 vs L3336 | **停在 differences tab 点书 = `ReferenceError` → 整页白屏** |
| 2 | `charDetail` 定义在 `Reader` 内部，`GraphView`（兄弟组件）越界调用 | L1553 vs L3093 | 图谱开人物抽屉 = `ReferenceError` |
| 3 | `GraphView` 解构 `factions`，`Reader` 调用时没传 | L2779 vs L1839 | 势力下拉永远只有"全部"（合法但不正确） |

**根因不是昨晚的改动**：三个 bug 全部来自 12-03 的 P3/图谱改动（git blame 确认）。
用户「昨晚改完后出现」是**时间关联误导**——真实原因是记忆的 tab 恰好落在 differences
（三国 differences=30，tab 会注册），此前一直停在 overview 所以没触发。

---

## 二、为什么门禁全绿

- G16 只验 client 模块外壳形态
- G20 只验 client↔host 路由路径
- G21 只验面板读的字段名存在于响应中
- `node --check` 只验语法

**没有任何门禁执行词法作用域分析或 React 渲染**。这是边界 15「门禁通过 ≠ 门禁覆盖」
的新一例：这次是「变量在词法作用域里不存在」，静态语法合法、运行时才炸。

---

## 三、修复

1. **Bug1**：把 `diffPick` state 从 `AnalysisView` 移到 `Reader`（差异选择本就是阅读器交互）
2. **Bug2**：`charDetail` 提升到 factory 顶层，依赖 `t`/`factionColor`/`chars` 改由参数传入
   - 注意：`charName` 不能作为参数（GraphView 里没有），改成传 `chars`，函数内部构造 Map
3. **Bug3**：Reader 调用 GraphView 时补传 `factions`

全部改在**母版** `plugins/_template/client.js`，然后 stamp + refresh 到实例。
安装目录是指向工作目录的 Junction，改工作目录即生效。

---

## 四、验证

新增两个探针：

- `_verify-scope.mjs`（31 项）：作用域回归——检查跨组件引用的标识符在作用域内，
  并通用扫描 8 个高危标识符的声明。这是门禁盲区的补丁。
- `_verify-whitescreen-fix.mjs`（7 项）：精确验证修复前的两条崩溃路径。

全量回归：门禁 26 条 PASS、自证 92、selfcheck 694、probe 44、verify-compute 全绿，
其余专项探针全绿。

---

## 五、诚实边界

1. **仍未在真实浏览器验证**。本修复基于确定的静态作用域分析（`ReferenceError` 是
   必然发生的），但按官方验证规范（references/verification.md），模拟不算验证。
   需用户在 GUI 刷新后确认。
2. **若刷新后仍白屏**，请提供 F12 控制台红色报错。live 检查里 `main` slot 的
   `classics-atlas` 是 `active:false`——但 conversation 也是唯一 active:true，
   说明这只是「当前未选中该面板」，不是崩溃证据。
3. **mini-React 模拟的价值有限**。这次真正定位靠的是独立代码审查的词法作用域分析，
   不是模拟渲染。以后遇到「模拟全过但真实 UI 挂」，应优先怀疑作用域/引用类问题。

---

## 相关

- 探针：`_verify-scope.mjs` / `_verify-whitescreen-fix.mjs`
- 独立审查：subagent bug-hunter
- 官方规范：`dsh-doc/references/verification.md`（禁止模拟替代浏览器）
