# 0042 · P7 图谱 tab 显示对齐三体（中文图例 + 固定高度 + 悬停卡）

- **日期**：2026-12-09
- **级别**：L1（显示缺陷修复 + 体验增强）
- **触发**：用户发现「图谱 tab 分类是英文单词」「大小/信息展示与三体有差别」

---

## 一、诊断（先核实，再动手）

### 问题 1：英文分类 —— 确认是数据层 id，不是系统变量
图例 chip 渲染 `${ty} (${n})`，`ty = e.type` 直接取边数据的 `type` 字段。
三国 `RELATION_TYPES`（characters.js:17）是英文 id 数组：
`family/friend/romance/mentor/conflict/ally/faction/fate/identity/servant/rival/creator`。
边的 `label` 字段其实有中文（如 `{type:'family', label:'义弟'}`），但图例没用 label
也没做映射。三体图鉴的 `relationTypes` 是带 `label`+`color` 的对象，显示 `typeLabel`。

### 问题 2：与三体的实际差异（源码+数据静态核对）

| 维度 | 我们（改前） | 三体 | 影响 |
|---|---|---|---|
| 容器高度 | `.jcp-graphwrap` 无高度，SVG `height:auto` | 固定 `height:540px`，SVG `height:100%` | 图被 viewBox 比例压成带，面积小 |
| 节点数 | 三国 120 节点/352 边 | 59 人物 | 密度 2×，更需要大画布 |
| 标签 | 仅 `r≥10` 或悬停显示 | 始终有 label + 悬停详情 | 多数节点是匿名圆点 |
| 类型展示 | 英文 id 图例，边无标签 | 中文 typeLabel + 彩色徽标 | 语义要悬停才知 |
| 交互 | 拖拽/缩放/键盘/路径/筛选 | 拖拽/缩放/悬停 | 我们交互不弱，是呈现层落后 |

三体 client L2697–2705 有血泪注释：固定 viewBox + meet 导致画只占中间 37%，
必须动态匹配容器。我们的 viewBox 1000×620（比例 1.61）与 540px 高容器宽度相近，
留白很小，且无 DOM 测量需求（边界 23：不引入 DOM 模拟），故保持 meet 不追动态 viewBox。

---

## 二、修复（三项全做，用户批准）

1. **中文图例**：加 12 个 `reltype_*` i18n 键（中英），`relLabel(ty)=t('reltype_'+ty)`；
   图例显示中文 + 数量，`title` 保留英文 id 供技术核对；**筛选仍按原始 id**，
   保证 G8 同源与筛选逻辑零改动。
2. **容器固定 540px**：`.jcp-graphwrap{height:540px}` + SVG `height:100%`，
   窄屏 720px 以下降 420px；容器 `position:relative` 供悬浮卡定位。
3. **悬停信息卡**：工厂顶层 `hoverCard(hoverId, layout, chars, t)`，显示
   名字/势力/关系数/前 4 条关系（中文类型名）；绝对定位左上角、`pointer-events:none`
   不挡交互、`aria-live` 可访问。所有文案走 `t()`，模块级函数无裸中文（G12）。

---

## 三、验证

- 新增 `_verify-p7.mjs`（19 项）：12 类型中英键、图例用 relLabel、筛选按原始 id、
  固定 540px/窄屏 420px、hoverCard 结构/中文/可访问性、hoverCard 无裸中文
- 门禁 26 条 PASS / selftest 92 / selfcheck 694 / probe 44 / compute 全绿
- 28 个探针全 exit=0；边界 1–58 连续

## 四、限制

1. 视觉仍未验证（边界 23）：540px 观感、viewBox 留白、hover 卡位置需浏览器确认。
2. 未做三体式动态 viewBox（需 DOM 测量，边界 23 禁止模拟验证）——留白若有再做。
3. 节点标签仍只在 `r≥10` 或悬停显示（120 节点全开会糊成一片，是有意取舍）；
   本次靠「大容器 + 悬停卡」补偿，不是无脑全显示。
4. 边颜色已有 `EDGE_COLOR` 映射，本次未改（三体是关系类型彩色徽标，我们边本身有颜色，
   图例 chip 无颜色——若用户仍觉得单调可后续加 chip 颜色）。
