# 0044 · 事故复盘：P8 的 hooks 顺序违规导致面板白屏

- **日期**：2026-12-09
- **级别**：L1（缺陷修复 + 门禁盲区补强）
- **触发**：用户报告「插件无法打开了，重启也不行」

---

## 一、现象与根因

P8（ADR-0043）完成后用户报告面板打不开，**重启无效**。

根因定位：P8 第 6 项（URL hash 分享）我把两个 `useEffect` 加在了 `Reader` 组件里
**「骨架屏提前 return」之后**：

```
L1944  if (!data && !error) {
L1945    return h('div', { className:'jcp-page' }, ...骨架屏...)   ← 首次渲染走这里
L1946  }
...
L2081  React.useEffect(() => {...hash 读...})   ← P8 加在这里（在 return 之后）
L2093  React.useEffect(() => {...hash 写...})
```

- 首次渲染 `data=null` → 走骨架屏 return → **两个 hook 不执行**（hook 数 N）
- 数据到达后重新渲染 → 两个 hook 执行（hook 数 N+2）
- React 检测 hook 数变化 → 抛
  `Rendered more hooks than during the previous render` → **整个面板白屏**

**为什么重启无效**：这是代码本身的词法位置错误，与进程状态、缓存、端口无关。
重启只会重新加载同一份坏代码。

---

## 二、为什么门禁/探针全绿却漏掉（盲区分析）

这是 AGENTS.md **边界 55**（白屏靠词法作用域分析才定位）的同类：

| 检查 | 看什么 | 为什么不报 |
|---|---|---|
| G16 | client 模块外壳形态 | 只看外壳，不查 hook 顺序 |
| G20 | client↔host 路由联测 | 执行 apply()，不渲染组件 |
| G21 | 字段契约 | 静态字段名，不查 hook |
| selfcheck 694 | 数据+引擎 | 不读 client 的组件逻辑 |
| probe 44 | 静态结构正则 | 数元素/类名，不模拟 React 渲染 |

**结论**：门禁擅长判「有没有」，不擅长判「运行时顺序对不对」。「词法合法、运行时炸」
这一类缺陷，静态门禁系统性失明。三体的 `probe.mjs` 会 stub React 做组件渲染并
**按组件统计 hooks 调用次数跨渲染比较**（子代理报告 §三.12）——这是母版缺的能力。

---

## 三、修复（分两轮，第二轮才发现真正的根因）

### 第一轮（不完整）
把两个 effect 移到骨架屏/error 提前 return 之前（母版 + 刷新实例）。
Reader 30 个 hook 全在首个提前 return 之前。**但用户报告仍然白屏。**

### 第二轮（真正根因）
第一轮只挪了 effect，却留下它引用的 `const tabIds = TABS.map(...)` 在原地——
而 `TABS` 定义在**下方**（有数据才执行的分支之后）。首次渲染 data=null 时
`TABS` 处于**暂时性死区 TDZ**，执行到 L1940 就抛
`ReferenceError: Cannot access 'TABS' before initialization` → 组件崩溃白屏。
（重启仍无效，因为是词法位置错误。）

修法：**hash 逻辑彻底不依赖组件内的 TABS**。
- 新增模块级常量 `HASH_TAB_IDS`（21 个已知 tab id）与 `HASH_DRAWER_KINDS`，
  定义在 Reader 之前、与数据无关；
- effect 改用 `parseHashState(window.location.hash, HASH_TAB_IDS, HASH_DRAWER_KINDS)`，
  删掉 `const tabIds = TABS.map(...)`；
- 模块级常量在 Reader 定义前已初始化，首次渲染无 TDZ。

### 验证工具补强
1. **新增 `_verify-hooks-order.mjs`**：静态扫描每个函数组件的
   「顶层 return 之后是否还有 hook」。
   - 判定口径：只认**恰好等于组件体缩进**的 return（避开
     `useState(() => { return x })` 初始化函数内的 return）。
   - 第一版扫描器过于粗糙，误报 10 处（把初始化回调的 return 当成顶层）；
     修正缩进判定后 0 误报、准确命中真实缺陷。
   - 覆盖母版 + 实例两份 client.js。
2. **新增 `_verify-reader-runtime.mjs`**：专查 hash effect 是否误用组件内
   TABS/tabIds（TDZ 风险）+ hook 顺序。
3. **新增 `_runtime-smoke.mjs`**：**真正执行** client.js —— 模拟
   `window.__ModuleLoader__`、`require('react')` stub，调 factory + apply，
   在 factory 内注入测试钩子暴露 Reader，**实际调用 Reader(data=null)** 跑骨架屏分支，
   再静态核对两帧 hook 数一致。这不再是文本匹配，而是捕获 ReferenceError 的运行时验证。
   （踩过的坑：注入钩子必须放在 factory 返回对象的方法位，不能插在 apply 体内；
     `globalThis` 在 vm 沙箱里与外层不同，factory 要用 `win.__CAPTURED_FACTORY__` 传递。）

---

## 四、验证

- 门禁 26 条 PASS / selftest 92 / selfcheck 694 / probe 44 / compute 全绿
- 31 个 `_verify-*` 探针全 exit=0（含 hooks 顺序 + Reader 运行时风险）
- `_runtime-smoke.mjs` 全部通过：模块初始化 / factory+apply / Reader 骨架屏首帧 /
  两帧 hook 数一致
- 边界 1–58 连续
- 实例 hash effect 用 HASH_TAB_IDS（L1802 模块级），骨架屏 return 在 L1989，
  两者顺序与作用域都正确

---

## 五、限制 / 后续建议

1. **视觉仍未验证（边界 23）**：本轮修的是白屏根因，
   P8 六项的观感（分组折行/竖轨圆点/导语排版/hash 表现）仍需浏览器确认。
2. `_verify-hooks-order.mjs` 是静态检查：抓「顶层 return 后的 hook」，
   抓不到「条件分支 if(x) 里的 hook」等其它形态。
   `_runtime-smoke.mjs` 用 stub React 真正调用了 Reader 骨架屏分支，
   比纯文本匹配强，但仍是 Node 环境，不是真实浏览器（边界 23）。
3. **本轮最重要的教训**：第一次修复（挪 hook）后静态检查全绿，但我漏看了
   effect 引用的 `TABS` 变量本身也在 TDZ —— 说明「修一个运行时缺陷」时，
   必须沿依赖链把**所有**被引用变量的初始化位置一起核对，
   不能只修表面报错的那一处。
4. 本轮再次证明：**静态全绿 ≠ 运行时不炸**。真正的兜底是渲染级探针 +
   真实浏览器验证；本项目第一次有了 Node 级渲染冒烟，浏览器视觉仍未验证。
