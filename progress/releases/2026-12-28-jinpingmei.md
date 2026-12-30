# 发布事实 · 《金瓶梅》开工（2026-12-28）

> 无母版改动、无工具/路由数变化、无版本号变更；纯内容 + 登记。ADR 见 [0061](../adr/0061-jinpingmei-launch.md)。

## 产物

- 新增 `plugins/classics/data/jinpingmei/` 八个数据文件（characters / works / timeline / lore / plot / passages / paths / index）
- 新增 `plugins/classics/README-jinpingmei.md`（CLAIMS 由 `gen-claims.mjs` 机生成）
- `OS/facts.json`：`jinpingmei` scope advisory → enforce，补 dataModules / claimsFile / unverifiedBaseline 0.30 / denominators 100 回欠账
- `plugins/classics/catalog.js`：`jinpingmei` status planned → ready，补 `load()` / updatedAt / updateNote
- 文案同步：根 `README.md`、`plugins/classics/locale/{zh,en}.json` → `refresh-work --all` 联动 `package.json` 与版本戳

## 实测数字

| 项 | 值 |
|---|---:|
| 人物 / 关系条目 / 图谱去重边 | 51 / 186 / 122 |
| 事件 / 地点 / 器物 / 术语 | 33 / 13 / 4 / 14 |
| 名句与回目锚点 / 原文段落 | 14 / 14 |
| 版本 / 纪元 / 议题 / 差异 / 导读 | 3 / 4 / 4 / 6 / 3 |
| canon / edition 覆盖 | 100% / 100% |
| 未核率 | 39/146 = 26.7%（基线 30.0%，mode=report） |

## 验证命令与结果（2026-12-28 实测）

```
node OS/gates/run.mjs                              → 28 条全 PASS，退出码 0
node OS/gates/selftest.mjs                         → 108 项通过，0 失败
node plugins/classics/scripts/selfcheck.mjs        → 673 项通过，0 失败
node plugins/classics/scripts/probe.mjs            → 44 项通过，0 失败
node plugins/classics/scripts/verify-compute.mjs   → 全部对拍通过
node OS/gates/gen-claims.mjs jinpingmei            → CLAIMS 已刷新，G11 对拍一致
node OS/tools/refresh-work.mjs --all               → 骨架与版本戳同步，G1 PASS
node progress/reports/_verify-jinpingmei.mjs       → 29 项通过，0 项失败
```

引擎与计算层实测：西门庆度中心性 37（第一位）、潘金莲 15、吴月娘 14；
武松→庞春梅最短关系路径 2 跳；`canon`/`edition` 覆盖 138/138；
`resolveId` 对中文名、id、别名均解析成功。

39 个 `progress/reports/_verify-*.mjs` 中 38 个 exit=0；
`_verify-guides.mjs` 的 2 项失败是**开工前既存**的西游「有背景 12 / 无背景 19」陈旧断言
（当前数据实测 14 / 17），与本次改动无关，已记入 ADR-0061 与 STATUS 已知边界。

## 回滚

本批改动均为新增与登记，无母版修改。回滚：
1. `git checkout -- OS/facts.json plugins/classics/catalog.js README.md plugins/classics/locale/ plugins/classics/package.json plugins/classics/TEMPLATE-VERSION`
2. 删除 `plugins/classics/data/jinpingmei/`、`plugins/classics/README-jinpingmei.md`、`progress/adr/0061-jinpingmei-launch.md`、本文件
3. 重跑 `node OS/gates/run.mjs` 与 `node OS/tools/refresh-work.mjs --all`
