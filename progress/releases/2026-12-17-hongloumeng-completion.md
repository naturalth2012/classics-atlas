# 发布事实 · 红楼梦补完 · 2026-12-17

> 决策见 [`adr/0055`](../adr/0055-hongloumeng-completion.md)；
> 上一轮见 [`adr/0054`](../adr/0054-hongloumeng-completeness.md) 与 [`releases/2026-12-16`](2026-12-16-hongloumeng-completeness.md)。

---

## 改了什么

| 文件 | 变更 | 级别 |
|---|---|---|
| `plugins/classics/data/hongloumeng/timeline.js` | 事件 24→31（新增 7 个原著明写事件）；order 按回目重排 1..31；`hlm-prologue` range 1–5→1–13 回；5 条 desc 扩写 | L0 |
| `plugins/classics/data/hongloumeng/plot.js` | 剧情 beat 15→26（新增 11 个），锚定事件 15→25 | L0 |
| `plugins/classics/data/hongloumeng/characters.js` | 新增 `RELATION_TYPES` 导出（12 类）；5 个最薄人物 details 扩写（全部 ≥80 字） | L0 |
| `plugins/_template/client.js` + 刷新到 `plugins/classics/client.js` | TimelineView 增加事件地点渲染（`eventPlace` i18n 中英各一）；`places` 传入 | L1（走母版单向流：stamp → refresh） |
| `plugins/classics/README-hongloumeng.md` | 事件/beat/零事件/关联说明更新；消掉 G11 的「81」假警告（改为「西游记难簿标题」）；CLAIMS 由 gen-claims 重算 | L0 |
| `plugins/classics/catalog.js` | 红楼 `updatedAt` 12-03→12-17，updateNote 更新 | L0 |
| `progress/reports/_verify-hlm.mjs` | 47→53 项，新增第 11 节（纪元范围 / 零事件 / plot 覆盖 / RELATION_TYPES / order 单调） | L1 |
| `progress/reports/_verify-p1b.mjs` | 改掉过时断言「红楼 RELATION_TYPES 必须为空」→「导出覆盖全部边类型」 | L1 |
| `progress/adr/0054-hongloumeng-completeness.md` | 由 0047 更名（编号冲突）；引用同步 | 文档 |
| `progress/adr/0055-hongloumeng-completion.md` | 新增 | 文档 |

未增删人物（仍 50 人），关系 173 条不变；事件 24→31，beat 15→26。

---

## 验证命令与结果（2026-12-17）

```bash
node OS/gates/run.mjs                          # 27 条 PASS，退出码 0，G7 WARN 3（mode=report）
node OS/gates/selftest.mjs                     # 99/99
cd plugins/classics && node scripts/selfcheck.mjs   # 673/0
cd plugins/classics && node scripts/probe.mjs       # 44/0
node progress/reports/_verify-hlm.mjs          # 53/0
node progress/reports/_verify-p1b.mjs          # 22/0
node progress/reports/_runtime-smoke.mjs       # 全过
```

全部 `_verify-*.mjs` 探针：通过。mutant 验证（纪元范围改回 1–5 回）→ 探针报 3 条超出、1 失败；恢复后 53/0。

---

## 回滚

```bash
git checkout -- plugins/classics/data/hongloumeng/ \
  plugins/classics/README-hongloumeng.md plugins/classics/catalog.js \
  plugins/_template/client.js plugins/classics/client.js \
  plugins/_template/TEMPLATE-VERSION plugins/classics/TEMPLATE-VERSION \
  progress/reports/_verify-hlm.mjs progress/reports/_verify-p1b.mjs \
  progress/adr/README.md
git mv progress/adr/0054-hongloumeng-completeness.md progress/adr/0047-hongloumeng-completeness.md  # 如需回到冲突状态（不建议）
```

⚠ 注意：`git checkout` 会一并撤销同文件的其它未提交改动——本次只回滚本轮文件。

---

## 已知边界（未解决）

- 贾珠 1 人零事件（原著开场前已亡，信息边界，不编造）。
- 6 个事件未被 plot beat 锚定（冷子兴、宝黛初见、宝钗入府、送宫花、比通灵、晴雯撕扇）——非重大转折，可接受。
- 事件 `cause` 仍只有 2 条（元春省亲→入住、抄检→晴雯之死）；新增事件未强行补因果（避免臆造）。
- 视觉/暗色/窄屏仍未在真实浏览器验证（诚实边界 23）。
