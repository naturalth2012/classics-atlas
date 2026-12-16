# ADR-0051 · AI 对比阅读素材厚度修复（六项）

- **日期**：2026-12-16
- **级别**：L2（检索机制扩展 + 对比增强 + 透明化）
- **状态**：已实施
- **触发**：用户审核反馈「AI 对比阅读这部分功能效果很一般」

## 一、审核发现（实测定位，非代码结构审）

用真实问答记录 + 逐环节实测定位根因：**AI 拿到的素材太薄**。

实测「关羽为什么离开曹操」（数据里有完整答案）实际给模型的 context 只有 2 条共 60 字
summary，而 details（「降汉不降曹、千里走单骑、华容道释曹操」）与 relations
（「爱其义而终不能留」）全被丢弃。四个缺陷：

| # | 缺陷 | 实测证据 |
|---|---|---|
| 1 | 高价值字段/池未接入：details 被 summary 优先挡住；relations/events/quotes/differences 完全不在检索池 | 「赤壁之战的经过」只命中 1 条地名 20 字 |
| 2 | passages 匹配是死代码：`q.includes(eid)` 匹配英文 id，中文问题永远不命中 | P5 核心卖点「原文锚点」在 AI 里从未兑现 |
| 3 | 命中实体不扩展：只给 summary，不带 relations 边与相关 passages | 关系类问题无法作答 |
| 4 | 对比价值衰减：同模型只留最新一条；引用差异≤1 时 diff 空洞无解释 | 「曹操是谁？」两个回答几乎逐句相同 |

## 二、六项修复（每项先方案后执行，全部实测验证）

### 任务 1 · details + relations 入 context
- 人物命中（searchAny 与反向匹配两路径）改用 `summary + details`；
- 附带 relations 边：`rel-<from>-<to>` 为 id（可机检不冲突），文本「关羽 ↔ 曹操：降汉不降曹，华容道释之」；全局限 6 条/问题。
- **执行中发现并修复一个真 bug**：`pushRelations` 里先 `sink.seen.add(rid)` 再
  `push(rid)`，而 `push` 内部 `if (seen.has(id)) return`——同一个 Set，
  **relation 片段 100% 被静默拒收**。去掉手动 add 后实测生效。

### 任务 2 · events/differences/quotes 入检索池
新增「高价值素材池」（反向匹配语义：问题含完整 title/topic/text 才命中，机械可判）：
- `events` 带 desc（含史源对照）；
- `differences` 渲染 `labelA：versionA ‖ labelB：versionB`（核心卖点首次进 AI）；
- `quotes` 带原文 + speaker。

### 任务 3 · passages 匹配修复
两级匹配：① 段落 entities 的**中文名/别名**出现在问题里（id→名称经 bundle 映射）；
② 段落原文包含问题中 ≥4 字分词。实测「关羽为什么离开曹操」命中 4 段原文。

### 任务 4 · 互指边优先
实测「诸葛亮和司马懿的关系」漏掉互指边——searchAny 先命中 liu-bei，其 6 条边把
全局 relCount 占满。修法：pushRelations 前**按「对方名也在问题里」排序**（机械可判），
互指边优先。实测互指边进入 context。

### 任务 5 · 对比增强
- `compareHistory` 同模型保留最近 2 条（此前只留最新——「同一模型前后两次回答」的对比价值被丢）；
- 卡片 meta 显示时间戳；
- `lowDiff` 标志：引用差异 ≤1 且 ≥2 模型时提示「各模型引用高度一致——素材本身指向同一批记录」。

### 任务 6 · 检索片段透明化
回答区 `<details>` 折叠块「本次检索到的片段（N）」，逐条显示 id/书名/章节/预览——
用户知道 AI 看到了什么才能判断可信度。原生元素白拿键盘可达（观妄 atmosphere 同法）。

## 三、验证（修复前后对比实测）

| 问题 | 修复前 | 修复后 |
|---|---|---|
| 关羽为什么离开曹操 | 2 条 175 字（仅 summary） | **11 片段 841 字**（1 character + 6 relation + 4 passage） |
| 赤壁之战的经过 | 1 条 108 字（地名） | **event 173 字**（含史源对照） |
| 空城计的真相 | 拒答 no-context | **difference 229 字**（演义 vs 史书） |
| 诸葛亮和司马懿的关系 | 漏互指边 | **11 片段 973 字**（互指边在列） |

- `_verify-p4-ai` 52 / `_verify-p9-free` 31 / `_verify-p10-reasoning` 26 全过
- 门禁 27 PASS；selftest 99/99；selfcheck 673/0；probe 44/0；runtime-smoke 通过；边界 1–58 连续

## 四、代价与限制

1. context 变大（数百→千字级）——CONTEXT_LIMIT=12000 仍有余量；limit 12 条的配额不变，
   relations 全局限 6 条防止边占满。
2. 反向匹配/高价值池的命中是「问题含完整名/标题」的子串匹配——换说法（「过五关斩六将」
   vs「千里走单骑」）仍可能漏；这是子串检索的固有边界，不做语义检索。
3. 浏览器视觉未实测（边界 23）：details 折叠块、lowDiff 提示、时间戳观感待确认。
4. 4 个旧探针（p0p3/p2-passages/p2c/quiz）断言过期，与本次无关。
