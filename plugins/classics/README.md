# 名著图谱

> 一个插件装五本已就绪的书：**西游记**、**三国演义**、**红楼梦**、**金瓶梅**、**儒林外史**（另有 3 部筹备中）。本文件是「西游记」的 CLAIMS 数字块（G11 默认 claimsFile）；三国、红楼梦、金瓶梅与儒林外史各自的数字块见 `README-sanguo.md` / `README-hongloumeng.md` / `README-jinpingmei.md` / `README-rulinsh.md`。
>
> 本文件由母版模板生成。**数字块（CLAIMS）由 `node OS/gates/gen-claims.mjs` 机生成，勿手改**（G11 对拍）。

<!-- CLAIMS:BEGIN · 由 OS/gates/gen-claims.mjs 生成，勿手改（G11 对拍） -->

| 项 | 实测 |
|---|---:|
| 人物 | **64** |
| 关系 | **153** |
| 事件 | **26** |
| 地点 | **17** |
| 宝物 | **10** |
| 技术 | **0** |
| 术语 | **13** |
| 名句 | **15** |
| 作品 | **4** |
| 纪元 | **5** |
| 关卡 | **81** |
| 议题 | **4** |
| 差异条目 | **8** |
| 可扮演角色 | **0** |

<!-- CLAIMS:END -->

## 它能做什么

**81 难完整任务链**：每一难锚定原著第 99 回难簿原名与回次，`insight` 写「这一难想告诉你什么」。

**关系图谱**：64 人 / 153 边，可按关系类型筛选，可查任意两人最短路径，可看中心性排名（度 / 介数）。

**史源分层**：4 个作品层（世德堂本 / 史书 / 1986 央视版 / 黑神话），8 组对照逐条给出「这一侧怎么说 / 另一侧怎么说 / 差异为什么重要」。

**原文段落锚点**：15 段直引原文，人物抽屉里显示「原文出处」。未逐字核对的段落显式标注，不假装已核。

**可复算的统计**：关系中心性、图谱指标、史源构成、关卡缺口、妖怪存活率（31 只妖魔 / 分母 29 / 65.5%）。每项都带样本量。

**人民史观导读**：3 条阅读路径，每条说明「先读哪一段、为什么」。立场印在页面顶部，不是标准答案。

## 与对话打通

插件注册 17 个工具，与面板共用同一套数据：

- `classics_search` — 全库检索
- `classics_detail` — 任一实体的完整档案（含篇目 / 异兽）
- `classics_place` — 地点/山川详情（gazetteer 范式核心查询）
- `classics_relation` — 两人最短关系路径
- `classics_timeline` — 按纪元 / 人物筛选
- `classics_graph` — 图谱统计 / 邻居 / 路径
- `classics_levels` — 关卡序列（任务链范式）
- `classics_journey` — 角色所历事件
- `classics_theme` — 议题多方立场
- `classics_meta` — 剧情脉络 / 史源差异 / 分级
- `classics_passages` — 原文段落锚点
- `classics_faction` — 势力全景
- `classics_compute` — 可复算统计
- `classics_guides` — 阅读路径
- `classics_quiz` — 确定性测验
- `classics_ask` — 基于数据的自由提问
- `classics_ask_ai` — 带原文出处的 AI 问答

## 开发

```bash
node scripts/selfcheck.mjs    # 数据完整性 + 引擎行为 + 路由/清单
node scripts/probe.mjs        # 无浏览器渲染全部标签页
node OS/gates/run.mjs         # 系列门禁（在工作区根跑）
```

## 使用

安装并启用后，点击左侧栏「📖 名著图谱」打开书架，选一本进入。
