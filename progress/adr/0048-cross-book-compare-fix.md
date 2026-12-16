# ADR-0048 · 修复对比阅读跨书串数据

- **日期**：2026-12-16
- **级别**：L1（缺陷修复，含一个 API 参数扩展）
- **状态**：已实施
- **触发**：用户报告「对比阅读的历史记录不同书籍内容信息会串」

## 背景（实测确认）

历史列表本身不串（`listHistory` 按 `work` 过滤，`questionHash = sha256(work|question)` 带 work）。
串的是**跨模型对比**与**UI 状态残留**：

1. **`/ai-compare` 路由未按 work 过滤**：`compareHistory(state, hash)` 只按 hash 筛，
   路由虽用 `workFromOpPath` 拿到 workId 但没传。实测
   `/ai-compare/xiyouji?hash=<三国hash>` 返回 `work:"sanguo"` 的记录。
2. **UI 切书后旧状态残留**：`AIView` 的 `workId` 变化 effect 只在 `cur && cur.answer`
   时才 `setAnswer`——新书没有 `aiCurrent` 时旧 `answer` 原样留着；`compare` 更是
   只有 `ask()`/`openHistory()` 会清。结果左栏已换新书历史，右栏仍是旧书回答/对比。
3. **`/ai-history` 无 work 段时返回全部书**：实测返回 `sanguo,xiyouji` 混合。
4. **竞态**：切书后旧请求才返回，会写进新书视图。

## 决策 / 修复

| # | 修法 | 位置 |
|---|---|---|
| 1 | `compareHistory(state, hash, { work })` 新增可选 work 过滤；不传保持旧行为（兼容既有测试） | `ai-history.js` |
| 2 | `/ai-compare` 路由解析 workId 并传入 `{ work: workId \|\| '' }` | `index.js` |
| 3 | `/ai-history` 无 work 时回退默认书（`resolveWorkId('')`），不再返回全部 | `index.js` |
| 4 | `AIView` 切书 effect **无条件**清空 `answer/compare/openSource/question`，再按新书恢复 `aiCurrent` | `client.js` |
| 5 | 加 `workRef`：`loadHistory`/`ask`/`doCompare` 返回时校验当前 workId，不符则丢弃；`doCompare` 再校验 `cmpResp.work === 当前书` | `client.js` |
| 6 | 对比卡片 meta 显示 `provider / model · work`；`openHistory` 拒绝非当前书条目 | `client.js` |
| 7 | 探针补 3 条回归断言（按 work 过滤 / 跨书 hash 查不到 / 不传 work 兼容） | `_verify-p4-ai.mjs` |
| 8 | **审核发现并修复的漏洞**：无 work 段的 `/ai-compare?hash=<任意hash>` 会传 `work:''` 跳过过滤 → 任意书记录可查。改为无 work 回退默认书（同 `/ai-history`） | `index.js` |

## 验证（实测）

修复后：
```
/ai-compare/xiyouji?hash=<三国hash> → ok=true work="" models=0        （不再串）
/ai-compare/sanguo?hash=<西游hash>  → ok=true work="" models=0
/ai-compare/sanguo?hash=<三国hash>  → ok=true work="sanguo" models=1  （正常）
/ai-history(无 work)               → work="xiyouji" items=1 works=xiyouji（不再混合）
/ai-history/xiyouji                → items=1 works=xiyouji
```
- `_verify-p4-ai.mjs` 42→52 项全过（含 7 条跨书修复断言）
- 门禁 27 PASS；selftest 99/99；selfcheck 673/0；probe 44/0；runtime-smoke 通过

## 考虑过的替代

| 方案 | 不采用 |
|---|---|
| 只改 UI（切书清状态） | 服务端仍可被任意 hash 查跨书数据（curl 直接构造），缺陷仍在 |
| 只改服务端 | UI 旧 answer 仍会显示（左新右旧），用户仍看到「串」 |
| compareHistory 强制 work 必填 | 会破坏既有探针调用；改为可选、推荐传 |

## 限制

- 4 个旧探针（p0p3/p2-passages/p2c/quiz）断言过期，与本次无关（6 天前数据改动遗留）。
- 浏览器视觉未实测（边界 23）；本次行为由 Node 直接调路由实测验证。
- `aiScope='all'` 跨书检索的**记录**仍记在发起书（`work`=当前书），对比也限定在当前书——
  跨书记录不会出现在另一本书的对比里，这是本次修复的预期行为。
