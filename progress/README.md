# progress · 进展与决策记录

本目录回答三件事：**做到哪了**（STATUS）、**接下来做什么**（ROADMAP）、**为什么这样定**（ADR）。
长期事实以 `OS/` 与 `plugins/` 源码为准；本目录是**过程与证据**，不作为事实源。

## 目录

```
progress/
├─ README.md            本文件
├─ STATUS.md            ★ 唯一状态源：当前阶段、WIP、阻塞、下一步
├─ ROADMAP.md           阶段路线与出口门禁
├─ adr/                 架构决策记录（为什么这样选、替代了什么、代价是什么）
├─ releases/            可发布版本的事实：版本、门禁结果、已知问题、回滚
├─ reports/             一次性报告（审计、落地记录）+ 自审探针（_*.mjs，见其 README）
├─ planning/            方案与规划（草案 → 定稿；不作为当前事实源）
└─ logs/                按月的批次工作日志（高频流水，手写）
```

## 分工（不要混放）

| 想知道 | 去哪 |
|---|---|
| 当前做到哪、卡在哪 | **STATUS.md**（唯一状态源） |
| 阶段怎么划分、出口条件 | **ROADMAP.md** |
| 为什么选 Node 而非 PowerShell、为什么 G12 是增量 | **adr/** |
| 某次发布的门禁数字、回滚方式 | **releases/** |
| 某一轮的完整审计/落地结论 | **reports/** |
| 还没定稿的方案、被取代的规划 | **planning/** |
| 某天具体做了什么 | **logs/** |

## 与 gdm-main 的对应关系

本结构参照 `D:\code\gdm-main` 的 `docs/`（`01-project` … `09-migration` + `adr` + `releases` + `reports`），但按本项目的实际规模裁剪：

| gdm-main | 本项目 | 裁剪理由 |
|---|---|---|
| `docs/README.md` | `progress/README.md` | 保留 |
| `docs/02-requirements/completion-status.md` | `STATUS.md` | 单文件足够，不另建 requirements 层 |
| `docs/07-registers/`（风险/技术债） | 合并进 `STATUS.md` 的阻塞段 | 项目规模不足以支撑单独登记册 |
| `docs/08-planning/`（含 archive） | `planning/`（不设 archive，被取代件在文首标注） | 方案件少，archive 目录是空壳 |
| `docs/04-development/ai-change-workflow.md` | 根目录 `AGENTS.md` §5 | 只有一个工作流，不必单列文件 |
| `docs/06-operations/` | 无 | 本项目无部署运维面（插件装进 DSH 即完成） |

## 纪律

1. **状态只写一处**：任何「做到哪了」的变更只改 `STATUS.md`，其余文档引用它而不复制它。
2. **决策不只留在聊天里**：影响数据模型、门禁判定、目录结构的选择，必须进 `adr/`。
3. **发布事实要可复核**：`releases/` 里的每个数字都必须附可执行命令。
4. **planning 不是事实源**：`planning/` 下的方案一经实现即被 `OS/` 或 `adr/` 取代，文首标注「已被 XXX 取代」。
