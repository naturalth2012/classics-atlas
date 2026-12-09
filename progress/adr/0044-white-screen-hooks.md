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

## 三、修复

1. **把两个 effect 移到骨架屏/error 提前 return 之前**（母版 + 刷新实例）。
   现在 Reader 全部 30 个 hook 都在第一个提前 return 之前。
2. **新增 `_verify-hooks-order.mjs`**：静态扫描每个函数组件的
   「顶层 return 之后是否还有 hook」。
   - 判定口径：只认**恰好等于组件体缩进**的 return（避开
     `useState(() => { return x })` 初始化函数内的 return）。
   - 第一版扫描器过于粗糙，误报 10 处（把初始化回调的 return 当成顶层）；
     修正缩进判定后 0 误报、准确命中真实缺陷。
   - 覆盖母版 + 实例两份 client.js。

---

## 四、验证

- 门禁 26 条 PASS / selftest 92 / selfcheck 694 / probe 44 / compute 全绿
- 30 个专项探针全 exit=0（含新增 hooks 顺序检查）
- 边界 1–58 连续
- 实例 hash effect 在 L1931、骨架屏 return 在 L1978，顺序正确

---

## 五、限制 / 后续建议

1. **视觉仍未验证（边界 23）**：本轮修的是白屏根因，
   P8 六项的观感（分组折行/竖轨圆点/导语排版/hash 表现）仍需浏览器确认。
2. `_verify-hooks-order.mjs` 是目前唯一的 hook 顺序防线，仍是静态检查：
   它抓「顶层 return 后的 hook」，抓不到「条件分支 if(x) 里的 hook」等其它形态。
   彻底解法是像三体那样用 stub React 做真实渲染 + hook 计数跨渲染比对——工作量中等，未做。
3. 本轮再次证明：**静态全绿 ≠ 运行时不炸**。这类缺陷只能靠
   (a) 真实浏览器验证，或 (b) 渲染级探针；两者本项目都还欠账。
