# ADR-0005 · 母版单向流 + 两段式版本戳

- 状态：已采纳
- 日期：2026-11-29
- 影响面：G1、`plugins/_template/TEMPLATE-VERSION`、`OS/tools/stamp-template.mjs`、`OS/tools/refresh-work.mjs`

## 背景

两个既有图鉴是**同一份母版手抄了两遍**：HTTP 路由重合 13/23、engine 导出重合 14/19、校验机制同源。后果是已经长出三处真分叉（中土缺访问检查、数据层拆分不同、缺 schema 文档）。

系列化的核心就是不让第三个作品再抄一遍，也不让任何实例偷偷脱离母版。

## 决策

**单向流**，只有两个合法方向：

1. 母版 → 实例：改 `plugins/_template` → `stamp-template` 盖章 → `refresh-work` 刷新全部实例；
2. 实例 → 提案 → 母版 → 向下刷新：实例里发现的通用改进，先写进母版，再刷新。

**禁止**：直接在实例里改骨架然后回头补母版。

**两段式版本戳**（因为实例是母版替换占位符后的产物，字节必然不同，不能逐字节比）：

| 文件 | 记录什么 |
|---|---|
| `plugins/_template/TEMPLATE-VERSION` | 母版自己的骨架哈希（`aggregate` + 逐文件 `files`） |
| `plugins/<id>/TEMPLATE-VERSION` | **来源母版**哈希（`templateAggregate`）+ 实例**生成时**自身哈希 |

G1 判三件事：母版自洽、实例来源哈希 == 母版当前哈希、实例自身未被私改。

## 替代方案与被否决的理由

| 方案 | 否决理由 |
|---|---|
| 逐字节比较实例与母版 | 实例是替换占位符后的产物（`__PLUGIN_ID__` → `xiyouji-atlas`），字节必然不同，会 100% 误报 |
| 只比母版哈希，不记实例自身哈希 | 抓不到「有人直接在实例里改骨架」——那正是本次要防的 |
| 用 git 子模块 / npm 共享包 | 破掉「零依赖、github 一条命令装」的卖点；市场安装会因缺包直接失败 |
| 手工复制骨架文件 | 无法保证「只碰骨架、不碰数据」。`refresh-work.mjs` 用 `CONTENT` 白名单硬编码了这条边界，写错一次就丢数据 |

## 代价

- **盖章是必须记住的动作**。改母版忘了跑 `stamp-template`，G1 会报「母版内容与声明不符」——这是有意设计的摩擦，因为「我确认母版变了」本身就该是一次显式动作。
- **`refresh-work` 必须维护 `CONTENT` 白名单**。新增内容文件时要同步加进去，否则会被母版覆盖。
- 桩：实例的 `data/index.js` 属于骨架（只做 re-export），会被替换；`data/characters.js` 等属于内容，永不替换。这条区分是本机制最容易出错的地方。

## 验证

```bash
# 1. 母版自洽
node OS/tools/stamp-template.mjs
node OS/gates/run.mjs G1        # PASS

# 2. 私改实例骨架 → 必须变红（selftest 已覆盖）
node OS/gates/selftest.mjs      # ok  G1/mutant(私改骨架)

# 3. 改母版不刷新实例 → 必须变红
#    （手工验证：改 _template/engine.js 后不跑 refresh-work，G1 报「实例来自旧母版」）

# 4. 刷新后数据保留
node OS/tools/refresh-work.mjs --all
node OS/gates/run.mjs           # 全绿且 CLAIMS 数字不变（证明内容未动）
```
