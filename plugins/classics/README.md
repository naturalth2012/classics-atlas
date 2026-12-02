# 西游记

> 本文件由母版模板生成。**数字块（CLAIMS）由 `node OS/gates/gen-claims.mjs` 机生成，勿手改**（G11 对拍）。

<!-- CLAIMS:BEGIN · 由 OS/gates/gen-claims.mjs 生成，勿手改（G11 对拍） -->

| 项 | 实测 |
|---|---:|
| 人物 | **57** |
| 关系 | **142** |
| 事件 | **32** |
| 地点 | **21** |
| 宝物 | **10** |
| 技术 | **0** |
| 术语 | **16** |
| 名句 | **16** |
| 作品 | **4** |
| 纪元 | **5** |
| 关卡 | **40** |
| 议题 | **3** |
| 差异条目 | **12** |
| 可扮演角色 | **0** |

<!-- CLAIMS:END -->

## 它能做什么

（M1 空壳：面板与工具骨架已就位，数据待填。）

## 与对话打通

插件注册 8 个工具，与面板共用同一套数据：

- `xiyou_search` — 全库检索
- `xiyou_detail` — 任一实体的完整档案
- `xiyou_relation` — 两人最短关系路径
- `xiyou_timeline` — 按纪元 / 人物筛选
- `xiyou_graph` — 图谱统计 / 邻居 / 路径
- `xiyou_levels` — 关卡序列（任务链范式）
- `xiyou_journey` — 角色所历事件
- `xiyou_theme` — 议题多方立场
- `xiyou_ask` — 自由提问

## 开发

```bash
node scripts/selfcheck.mjs    # 数据完整性 + 引擎行为 + 路由/清单
node scripts/probe.mjs        # 无浏览器渲染全部标签页
node OS/gates/run.mjs         # 系列门禁（在工作区根跑）
```

## 使用

安装并启用后，点击左侧栏「📖 西游记」即可打开。
