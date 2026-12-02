# 插件详情

__WORK_TITLE__ · 中国古代名著知识图谱。

## 功能

- 人物、地点、宝物、术语、名句的可搜索图鉴
- 关系图谱与最短路径查询
- 时间线与关卡序列
- 与 Agent 工具共用同一套数据（面板显示与对话回答必然一致）

## 数据来源与标注

每条记录带 `canon` 史源标记：**底本 / 史书 / 续书 / 影视 / 游戏**。
含「底本」的记录必须标注具体版本（如「脂砚斋评本」「程甲本」「世德堂本」）。
`verified: true` 表示已按逐字比对或交叉验证核对；未核对的不假装核对（见 OS/CONTRACT-data.md §三）。

## 结构

| 文件 | 作用 |
|---|---|
| `data/*.js` | 数据层（按知识域拆分，零依赖） |
| `engine.js` | 纯查询与图算法，Host 与面板共用 |
| `index.js` | Host 半部：同源路由（含 `ctx.connection.requestRejection` 访问检查）+ Agent 工具 |
| `client.js` | Client 半部：React 面板，无构建步骤 |
| `spoiler.js` | 分级遮蔽（可选，默认关闭） |
| `storage.js` | 存档校验的纯函数（浏览器与测试共用一份） |

## 安装

在 DeepSeek Harness 的插件页面选择「添加插件」指向本目录，或由 Agent 使用
`plugin_manager install_bundle` 安装。
