# 0035 · P2 原文段落锚点

- **日期**：2026-12-07
- **级别**：L2（新数据域 + 契约字段 + 门禁登记）
- **触发**：功能审核报告（AUDIT-plugin-functionality-2026-12-07）——「没有原文」是最致命短板

---

## 一、为什么做

审核逐类对比软件后确认：名著类软件的第一需求是「看到那一段」。
本插件此前只有 `quotes`（名句摘引，平均 13-19 字），是「离原文的旁注」。
读者想问「关羽是从哪一段进入故事的」，插件答不出来。

**定位澄清**：本插件不打算做全文阅读器（那是微信读书的赛道，且需要排版引擎）。
它做的是**原文锚点**——把高价值段落结构化，关联实体，让「作者写的」压过「编辑写的 summary」。

---

## 二、数据设计

新建 `data/<work>/passages.js`，三本各 15 段：

| 字段 | 含义 |
|---|---|
| `id` / `chapter` / `order` | 段落在书中的位置 |
| `text` | 原文（`verbatim:true` 保证直引） |
| `entities` | 这段出现的人物 id（G4/G28 校验） |
| `note` | 编辑注（**不是原文**） |
| `verified` | 是否逐字核对 |

**诚实边界（最重要）**：
- 只收录**高度确信**的段落，按通行本录入
- **没有任何一条与电子底本做过逐字 diff**
- 未逐字核对的段落明确标 `verified: false`，面板显示「（未逐字核对）」
- 实测：西游 11/15、三国 8/15、红楼 2/15 标为未核对

`verified: false` 不是缺陷，是诚实——它让「哪些话是确定的」能被看见。

---

## 三、接入链路

| 层 | 改动 |
|---|---|
| 契约 | `contract-fields.json` 新增 `passages` 类别（13 字段） |
| 数据 | 三本 `passages.js` + `index.js` 导出（内容文件，refresh 不覆盖） |
| 引擎 | `engine.passages({character})` + `bundle().passages` + `counts.passages` + 底部导出 |
| Host | `/passages/<work>` 路由 + `classics_passages` 工具（G8 强制同源） |
| 门禁 | G4 登记 `passages[].entities`，G28 登记 `passages → characters` |
| 面板 | 人物抽屉底部「原文出处」块（按 entities 过滤，显示 chapter/text/note） |

### 踩坑

**G8 FAIL ×3**：加了 `/passages` 路由却没加 Agent 工具 →
「engine.passages — 面板可见、对话不可达」。
补 `classics_passages` 工具后通过。这是 G8 第一次拦住真实缺陷。

**边界 52 复发**：改 `charDetail` 签名（多一个 passages 参数）后，
两个旧探针（`_verify-scope` / `_verify-whitescreen-fix`）断言旧签名，假失败。
修探针断言，不改代码。**契约/接口变更必须 grep 全部探针。**

---

## 四、验证

新增 `_verify-p2-passages.mjs`（55 项）：
- 数据结构：15 段/本、id 唯一、order 连续、text ≥12 字、chapter/edition 有值
- entities 全部可解析（西游 23、三国 22、红楼 16 处引用，0 悬空）
- 引擎/路由/工具全线通
- 面板接线 + i18n
- 契约 + G4/G28 登记

全量回归：门禁 26 条 PASS、自证 92、selfcheck 694、probe 44、compute 全绿，
11 个专项探针全绿（含本轮修的两个旧探针）。

---

## 五、限制

1. **15 段/本不是全文**——这是锚点，不是阅读器。
2. **文本未经电子底本逐字核对**——`verified:false` 明示了这一点。
3. **图谱抽屉无原文块**——GraphView 没取 passages，为避免引入异步复杂度暂不接；
   人物抽屉（characters tab）才是原文入口。
4. **视觉仍未验证**（边界 23）——原文块的观感没在浏览器里看过。

---

## 相关

- 审核报告：`progress/reports/AUDIT-plugin-functionality-2026-12-07.md`
- 探针：`_verify-p2-passages.mjs`
