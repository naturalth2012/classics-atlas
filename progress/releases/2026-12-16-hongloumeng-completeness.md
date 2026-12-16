# 发布事实 · 红楼梦内容完善 · 2026-12-16

> 可复核的版本事实。审计见 [`reports/红楼梦基线审计-20261216.md`](../reports/红楼梦基线审计-20261216.md)，
> 决策见 [`adr/0047`](../adr/0047-hongloumeng-completeness.md)。

---

## 改了什么

| 文件 | 变更 | 级别 |
|---|---|---|
| `plugins/classics/data/hongloumeng/characters.js` | 47 处 `works` 键 `hou40`→`'hou-40'`；3 处 `factionLabel`→「他姓」 | L0 |
| `plugins/classics/data/hongloumeng/timeline.js` | 事件按回目重排 order（10/11/12）；补 15 `place` + 2 `cause`；5 人物补进已有事件 | L0 |
| `plugins/classics/data/hongloumeng/lore.js` | 8 地点补 `faction`；14 术语补 `relatedCharacters` | L0 |
| `plugins/classics/data/hongloumeng/plot.js` | 4 议题补 `discussion` + `relatedCharacters` | L0 |
| `plugins/classics/README-hongloumeng.md` | 判词数 14→15；`book/screen`→`labelA/B`；补关联与覆盖边界说明 | L0 |
| `progress/reports/_verify-hlm.mjs` | 35→47 项，新增第 10 节「works 键/factionLabel/order 单调/关联」回归 | L1 |
| `OS/facts.json` | `unverifiedBaseline.hongloumeng` 0→0.021（实测 3/142） | L1 |

未改母版骨架，无需盖章/refresh。未增删实体，CLAIMS 数字不变。

---

## 验证命令与结果（2026-12-16）

```bash
node OS/gates/run.mjs                          # 27 条 PASS，退出码 0，G7 WARN 3（mode=report）
node OS/gates/selftest.mjs                     # 99/99
cd plugins/classics && node scripts/selfcheck.mjs   # 673/0
cd plugins/classics && node scripts/probe.mjs       # 44/0
node progress/reports/_verify-hlm.mjs          # 47/0
```

mutant 验证：`'hou-40': '主角'` → `hou40:` 后探针第 10 节报 1 失败；恢复后 47/0。

---

## 回滚

本次改动全部是内容文件（除 facts 基线与探针），回滚按文件逐一 `git checkout`：
```bash
git checkout -- plugins/classics/data/hongloumeng/ \
  plugins/classics/README-hongloumeng.md \
  OS/facts.json progress/reports/_verify-hlm.mjs
```
⚠ 注意：若同文件还有其它未提交改动，逐一 checkout 会一并撤销——本次操作事故已记录于 ADR-0047 第六节。

---

## 已知边界（未解决）

- `characters[].works` 是对象，其键不在 G4 引用校验范围——本次靠探针守红楼，通用修复未做。
- 12 位人物零事件、2 条术语无 relatedCharacters：原著信息边界，不编造填补。
- 视觉/暗色/窄屏仍未在真实浏览器验证（诚实边界 23）。
