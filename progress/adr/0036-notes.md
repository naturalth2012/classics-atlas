# 0036 · P3 本地笔记落盘

- **日期**：2026-12-07
- **级别**：L2（新存储机制 + UI）
- **触发**：功能审核发现「读者产生想法接不住」——themes 选立场、differences 选边、quiz 分数全部刷新即重置

---

## 一、设计

**核心差异**：笔记锚定**实体 id**，不是页码。
```
jcp:notes = {
  "sanguo": {
    "character:guan-yu":   { text, updatedAt },
    "difference:d-chibi":  { text, updatedAt }
  }
}
```
微信读书的笔记锚定排版位置（换版本就乱），本插件的笔记跟着实体走——这是数据结构决定的天然优势。

**不做**：云同步、账号、社交（边界 27）。只存本机 localStorage。

---

## 二、实现

| 层 | 内容 |
|---|---|
| 存储 | `readNotes/getNote/setNote/countNotes`，复用 `readPrefJSON/writePrefJSON` |
| 删除语义 | 空内容或纯空格 = 删除该条笔记 |
| UI | `NoteBox` 组件（textarea + 保存 + 删除），人物抽屉底部 |
| 导出 | `exportNotes` → Blob + detached anchor click → JSON 下载 |
| 可见性 | Reader 顶部「📓 导出笔记 (N)」按钮，仅笔记数 >0 时显示 |

---

## 三、踩坑（两个）

### 1. G12 FAIL×3：模块级函数没有 t
`exportNotes` 是 factory 顶层的模块级函数，硬编码中文说明触发 G12。
修法：说明文字改为参数 `desc`，由调用方传 `t('noteExportDesc')`。
**经验**：G12 不看函数层级，只要源码有中文就报；模块级函数若要中文，必须由调用方注入。

### 2. selfcheck/probe 真缺陷：写了 DOM
第一版用 `document.body.appendChild(a)` 触发下载，被
`assert(!client.includes('document.body'))` 当场抓到。
修法：detached anchor 直接 `a.click()`（现代浏览器支持），不 append。
**更隐蔽的坑**：我改了代码但注释里还写着 `document.body` 这个词——
判据是字符串包含检查，注释也算。改注释措辞后才通过。
**经验**：本项目的 selfcheck/probe 是「源码字面量」检查，注释也会命中。

### 3. 边界 52 第三次复发
`charDetail` 签名又加了一个参数（`workId`），三个旧探针假失败。
修探针断言（不是改代码）。**接口变更必须 grep 全部探针**——
这条已经第三次证明会复发。

---

## 四、验证

新增 `_verify-p3-notes.mjs`（33 项）：
- 6 个存储函数存在
- UI 接线（NoteBox / textarea / 保存删除 / 人物抽屉 / 导出按钮）
- 9 个 i18n 词条中英各一
- **存储逻辑实测**：写入/读取/计数/跨作品隔离/空内容删除/纯空格删除
- 不越界：Host 仍 GET/HEAD，笔记全在前端，无后端调用

全量回归：门禁 26 条 PASS、自证 92、selfcheck 694、probe 44、compute 全绿，
11 个专项探针全绿，边界 1–57 连续。

---

## 五、限制

1. **只有人物抽屉有笔记入口**——差异卡、关卡卡暂未接（P3 原方案提到，为控风险先做最高价值处）。
2. **只存本机**——清缓存就没了，与收藏/进度同命运（边界 27）。
3. **导出是手动的**——没有自动备份提醒。
4. **视觉未验证**（边界 23）。
5. **textarea 的保存是手动按钮**，不是自动保存——避免每次输入都写 localStorage。

---

## 相关

- 探针：`_verify-p3-notes.mjs`
- 审核报告：`progress/reports/AUDIT-plugin-functionality-2026-12-07.md`
