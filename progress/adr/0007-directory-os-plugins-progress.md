# ADR-0007 · 目录结构三分为 OS / plugins / progress

- 状态：已采纳
- 日期：2026-11-29
- 影响面：全仓库布局、`facts.works[].dir` 的路径方案、全部脚本的相对路径

## 背景

初版把 `template/`、`works/`、`OS/`、`scripts/` 平铺在根目录，方案件散在根目录（`01-…md`、`02-…md`、`03-…md`）。三个问题：

1. **机制与产物没分开**：`OS/` 是运行机制，`works/` 是产物，但它们在视觉上平级，新人分不清「改哪个不会动到作品」。
2. **过程记录没地方放**：三份方案件直接躺在根目录，随数量增长会变成垃圾场。
3. **缺一个统一入口**：新会话打开仓库，没有一份文件能告诉它「这里是什么、怎么跑、规矩是什么」。

参照 `D:\code\gdm-main` 的做法：它有根 `AGENTS.md`（工程入口）+ `docs/`（工程知识库，内部按 `01-project`…`09-migration` + `adr` + `releases` + `reports` 分类）。

## 决策

顶层三分为：

```
DeepSeekBook/
├─ AGENTS.md          ← 统一 AI 核心指南（唯一入口）
├─ README.md          ← 人读的简介
├─ OS/                ← 机制：门禁、契约、权威清单、工具脚本
├─ plugins/           ← 插件：_template（母版）+ 各作品实例
└─ progress/          ← 过程：STATUS / ROADMAP / adr / releases / reports / planning / logs
```

`facts.works[].dir` 改用 **`plugin:<id>`** 方案，由 `resolveWorkDir()` 解析为 `plugins/<id>`：

```json
{ "id": "xiyouji", "dir": "plugin:xiyouji" }
```

外部参照件仍用绝对路径（`D:/DeepseekAPP/three-body-atlas`）。

## 替代方案与被否决的理由

| 方案 | 否决理由 |
|---|---|
| 照搬 gdm-main 的 `docs/01-project`…`09-migration` 九层 | gdm 是多人多月的企业项目，九层是为它服务的。本项目单人要写九个目录名，成本大于收益 |
| 只分两层（`OS/` + `plugins/`），过程记录丢进 `plugins/` | 过程记录会被误当成产物。`progress/planning/` 里的方案明确「不作为事实源」，混进 `plugins/` 就说不清了 |
| 用 `docs/` 而非 `progress/` | `docs` 在 gdm 里指「工程事实入口」，而本目录装的是**过程与证据**。名字要说出内容 |
| `dir` 继续用相对路径 `works/xiyouji` | 目录一旦改名，所有 facts 条目与脚本要跟着改。`plugin:` 把「逻辑 id」与「物理路径」解耦 |

## 代价

- 所有脚本的 `path.join(ROOT, 'template')` 都要改成 `path.join(ROOT, 'plugins', '_template')`。已统一收敛到 `lib/core.mjs` 的 `TEMPLATE_DIR` / `PLUGINS_DIR` / `PROGRESS_DIR` 三个常量，以后改目录只改一处。
- `plugin:` 是个自定义 scheme，不如相对路径直观。已在 `resolveWorkDir()` 的注释里写明三种形态，并在 `AGENTS.md` §3 说明。
- `progress/` 与 `OS/` 的边界需要人守：`OS/CONTRACT-*.md` 是**契约**（改了要全实例跟随），`progress/planning/` 是**方案**（不作为事实源）。这份区分写进了 `progress/README.md` 的「分工」表。

## 验证

```bash
node OS/gates/run.mjs        # 12/12 PASS（路径改完仍全绿）
node OS/gates/selftest.mjs   # 29 项通过（fixture 路径同步更新）
cd plugins/xiyouji && node scripts/selfcheck.mjs   # 270 项通过
```

目录结构本身可复核：

```
OS/{JCP-OS.md, CONTRACT-*.md, contract-fields.json, facts.json, gates/, tools/}
plugins/{_template/, xiyouji/}
progress/{README, STATUS, ROADMAP, adr/, releases/, reports/, planning/, logs/}
```
