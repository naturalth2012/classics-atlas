# 自审探针（可复跑）

这些脚本是 OS 自审的取证工具。**它们不是门禁**，不参与 `run.mjs` 的退出码；
但它们能回答「OS 本身有没有问题」，以及「代入某部作品会撞到什么」。

全部只读：fixture 建在系统临时目录，跑完即删。

| 脚本 | 回答什么 | 命令 |
|---|---|---|
| `_audit-v3-coverage.mjs` | V3 的统计口径覆盖了哪些目录、漏了哪些 | `node progress/reports/_audit-v3-coverage.mjs` |
| `_audit-os-defects.mjs` | 静态检查 8 类可疑设计（硬编码路径、契约未执行、opt-in 等） | `node progress/reports/_audit-os-defects.mjs` |
| `_audit-g10-optin.mjs` | G10 的 opt-in 漏洞是否被 G11 兜住 | `node progress/reports/_audit-g10-optin.mjs` |
| `_prove-contradiction.mjs` | G2 与 G6 是否互相矛盾（最小 fixture 两场景对照） | `node progress/reports/_prove-contradiction.mjs` |
| `_simulate-enforce.mjs` | 把某部 advisory 作品当 enforce 跑，看会拦住多少 | `node progress/reports/_simulate-enforce.mjs <workId>` |
| `_simulate-honglou.mjs` | 红楼梦（多底本 + 续书 + 版本冲突）在门禁上的表现 | `node progress/reports/_simulate-honglou.mjs` |
| **`_audit-coverage-matrix.mjs`** | **数据内容层：13 类真实缺陷，13 条门禁谁抓到** | `node progress/reports/_audit-coverage-matrix.mjs` |
| **`_audit-coverage-matrix2.mjs`** | 发布件层（含 G1 假阳性版本，仅作对照，结论以 matrix3 为准） | `node progress/reports/_audit-coverage-matrix2.mjs` |
| **`_audit-coverage-matrix3.mjs`** | **母版级配置错误：排除 G1 假阳性后的 7 类** | `node progress/reports/_audit-coverage-matrix3.mjs` |
| **`_verify-g4-foreignkeys.mjs`** | **G4 对外键字段的实际覆盖（真跑，不靠正则猜）** | `node progress/reports/_verify-g4-foreignkeys.mjs` |
| **`_measure-tool-schema.mjs`** | 工具 schema 的 token 开销（从 cordis_inspect spill 文件量） | `node progress/reports/_measure-tool-schema.mjs` |
| **`_measure-form-scale.mjs`** | **当前形态离「几十本」红线还有多远**（ROADMAP 触发点用它判） | `node progress/reports/_measure-form-scale.mjs` |
| **`_verify-cause-direction.mjs`** | **事件 `cause` 是否指向更早事件**（悬空/自指/倒置；倒置只 WARN，因 order 是叙事顺序） | `node progress/reports/_verify-cause-direction.mjs` |
| **`_verify-level-fields.mjs`** | **关卡 scene/desc/insight 是否各司其职**（用二元组重合率抓「换说法复述」） | `node progress/reports/_verify-level-fields.mjs` |
| **`_verify-iter-fields.mjs`** | **`levels.map((l) => l.xxx)` 这类迭代变量读的字段是否真实存在**（G21 的盲区：它只查 `data.*`） | `node progress/reports/_verify-iter-fields.mjs` |

## 用法约定

- 每次改了门禁的**判定口径**，至少跑一次 `_prove-contradiction.mjs` 与 `_simulate-honglou.mjs`。
  单门禁的 selftest 无法证明「多门禁同时成立」（见 ADR-0009）。
- `_simulate-enforce.mjs` 的产出**绝大多数是「口径不同」而非缺陷**，判读前先看它的「根因归并」段。
- 新增探针请以 `_` 开头，并在此表登记。

## 已修复的探针假失败（2026-12-16 扫描 → 当日提交 9858397 修复）

12-16 全量扫描曾发现 4 个探针**恒定失败、但不是数据回归**（断言没跟上内容变更，
边界 52 的又一处实证）。**同日已由提交 `9858397` 修复**，现全量 `_verify-*.mjs` 全部通过。
保留记录是为了记住这个模式：

| 探针 | 当时过时的断言 | 实测 | 根因 |
|---|---|---|---|
| `_verify-p0p3.mjs` | 「西游 0 条议题」 | 4 条 | 12-12 补了西游 THEMES |
| `_verify-p2-passages.mjs` | 「多数 passage verbatim」 | 3/15 | 12-12 把未核段落降级为 `verbatim:false` |
| `_verify-p2c.mjs` | 「三国 12 条因果边」 | 32 条 | 12-09 扩了三国 cause |
| `_verify-quiz.mjs` | 「生成 12 题」 | 16 题 | 测验题集扩充 |

**另一例（12-17 修复）**：`_verify-p1b.mjs` 曾断言「红楼 RELATION_TYPES 必须为空」——
它守的是当时的缺陷。红楼补齐 `RELATION_TYPES` 导出后该断言变红，已改为「导出覆盖全部边类型」。

真正的回归防线是门禁 27 条 + `selfcheck` + `probe` + 各 `_verify-*.mjs`。

## 历史

- 2026-11-29 首批：为 OS v1.1 自审而写（[报告](../OS-自审报告-2026-11-29.md)）。
- 2026-11-29 第二批：为 v1.2 优化方案取证而写（覆盖率矩阵 3 个 + G4 外键验证）。
  产出 [优化方案审核](OS-优化方案审核-2026-11-29.md)，其中抓出方案自身的 3 个假阳性。
- 建立 OS 时的早期校准探针（g2/g8/g11/g12）**未随目录重构保留，已丢失**；
  其结论已固化进 `OS/gates/g*.mjs` 与 `progress/adr/`。

## 一条使用纪律

**`_audit-coverage-matrix2.mjs` 的结论不要直接引用。** 它把缺陷写进实例骨架，
于是全部被 G1 抓到——那是假阳性，正确的做法见 `matrix3`（写进母版再生成实例，
让 G1 自洽，看其余门禁能否抓到）。保留 matrix2 只是为了让这个教训可复现。

**`_measure-form-scale.mjs` 每新增一本作品后跑一次。** 它对应 ROADMAP 的「形态改造触发点」，
是「什么时候该从方案 A 换成方案 C」的唯一判据。不要凭感觉判断「是不是该重构了」——
跑它，看红黄线。
