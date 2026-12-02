# ADR-0002 · 门禁用 Node ESM 而非 PowerShell

- 状态：已采纳
- 日期：2026-11-29
- 影响面：全部 12 条门禁的实现语言

## 背景

参照项目 `D:\Games\oxniu` 的四道门禁用 PowerShell 写（`check-facts.ps1` 621 行 + 另三道共 1010 非空行），能跑通。若要照搬，最省事的做法是直接抄。但本项目的判定对象不同。

## 决策

门禁全部用 **Node ESM**，直接 `import` 作品的 `data/index.js` 与 `engine.js` 拿**真实对象**。

## 替代方案与被否决的理由

**PowerShell + 正则扫源码**：oxniu 走的就是这条，因为它的判定对象是 Kotlin 源码与 Markdown 文档，没有可导入的运行时。但本项目的判定对象是 **JS 数据结构**——正则扫 `.js` 源码来数「有多少个人物」需要解析对象字面量，误报率高一个量级。

校准实测（用两图鉴做对照）：

| 做法 | 能拿到 | 误报 |
|---|---|---|
| `import` 数据模块 | `characters.length === 59`、`relations` 257、`events` 56 | 0 |
| 正则扫源码 | 需要匹配 `id:` 出现次数，会被 `relations[].to`、注释、模板串干扰 | 实测 G11 的散文扫描单次产生 12 条误报（把 README 化身表逐行「3 幕」当成全局幕数） |

## 代价

- 门禁只能在有 Node 的环境跑（本项目本来就是 Node 项目，无额外成本）。
- 不能像 oxniu 那样用 pre-commit 的 sh hook 直接挂 PowerShell —— 但 Node 脚本同样能挂，只是要写 `#!/usr/bin/env node`。
- `import` 会执行模块顶层代码。数据模块必须保持「只导出常量、无副作用」，这是 `CONTRACT-data.md` 的隐含要求，已由 `selfcheck` 的「导入不崩」间接守着。

## 验证

```bash
node OS/gates/run.mjs            # 12 条门禁，退出码 0
node OS/gates/selftest.mjs       # 29 项 golden/mutant 自证
```

校准证据（advisory 段实测）：

```
middle-earth-atlas  G2×52 G3×23 G6×160 G7×1 G11×1 G12×164
three-body-atlas    G6×116 G7×1 G8×1 G9×1 G11×2 G12×324
```

这些数字是「门禁在真实代码上抓到了什么」。若用正则扫源码，G2 的字段集合根本数不出来（嵌套对象无法静态确定）。
