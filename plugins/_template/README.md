# __WORK_TITLE__

> 本文件由母版模板生成。**数字块（CLAIMS）由 `node OS/gates/gen-claims.mjs` 机生成，勿手改**（G11 对拍）。

<!-- CLAIMS:BEGIN · 由 OS/gates/gen-claims.mjs 生成，勿手改（G11 对拍） -->

| 项 | 实测 |
|---|---:|

<!-- CLAIMS:END -->

## 它能做什么

（M1 空壳：面板与工具骨架已就位，数据待填。）

## 与对话打通

插件注册 8 个工具，与面板共用同一套数据：

- `__PREFIX___search` — 全库检索
- `__PREFIX___detail` — 任一实体的完整档案
- `__PREFIX___relation` — 两人最短关系路径
- `__PREFIX___timeline` — 按纪元 / 人物筛选
- `__PREFIX___graph` — 图谱统计 / 邻居 / 路径
- `__PREFIX___levels` — 关卡序列（任务链范式）
- `__PREFIX___journey` — 角色所历事件
- `__PREFIX___theme` — 议题多方立场
- `__PREFIX___ask` — 自由提问

## 开发

```bash
node scripts/selfcheck.mjs    # 数据完整性 + 引擎行为 + 路由/清单
node scripts/probe.mjs        # 无浏览器渲染全部标签页
node OS/gates/run.mjs         # 系列门禁（在工作区根跑）
```

## 使用

安装并启用后，点击左侧栏「📖 __WORK_TITLE__」即可打开。
