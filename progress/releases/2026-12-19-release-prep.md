# 2026-12-19 · 发布前整理与 GitHub/Pages 上架

- 版本：包 `0.1.0`（未改版本号）；仓库发布为 public + GitHub Pages 索引
- 影响面：仓库根文档 / OS 路径与发布工具 / 母版与实例 package.json / CI / 市场索引

## 变更

1. 提交 12-17 遗留工作树（红楼补完，commit `9f7ae94`）。
2. 补仓库根 `LICENSE`（MIT，author naturalth2012）；重写根 `README.md` 为当前实况（`314c03b`）。
3. advisory 外部参照件路径改为可移植相对路径 `../DeepseekAPP/...`；`extract-contract.mjs` 改为从 facts.json 读目录（`1999f0c`）。
4. 母版 `package.json` 标 `private: true`；`refresh-work.mjs` / `new-work.mjs` 实例化时去掉该字段——模板私有、实例可发布（`9df648a`）。
5. 实例补 `publishConfig.access=public` + `repository.directory=plugins/classics`（经母版占位符 `__PLUGIN_DIR__`）（`b90366e`）。
6. `plugins/classics/README.md` 标题改为「名著图鉴 · Classics Atlas」（`3a6b1fd`）。
7. 新增 `.github/workflows/ci.yml`：门禁 + selftest + selfcheck + probe + npm pack 预检（`50db9a0`）。
8. 生成 `docs/index.json`（DSH 市场格式 1，git 源固定到 commit `8647aaa4…`）+ `docs/gen-index.mjs` 生成器。

## 验证证据

```
node OS/gates/run.mjs            → 结论：PASS（无 ERROR），退出码 0
node OS/gates/selftest.mjs       → 99 项通过，0 失败
cd plugins/classics && node scripts/selfcheck.mjs  → 673 项通过，0 失败
cd plugins/classics && node scripts/probe.mjs      → 44 项通过，0 失败
cd plugins/classics && node scripts/verify-compute.mjs → 全部对拍通过
cd plugins/classics && npm pack --dry-run --json   → 51 文件，329637 B，含全部运行时文件
GH_PAGES https://naturalth2012.github.io/classics-atlas/index.json → HTTP 200，format=1，plugins=1
DSH validator parseMarketIndex(index.json)          → VALID，installTarget = git+https://github.com/naturalth2012/classics-atlas.git#8647aaa4…&path:/plugins/classics
```

advisory 目录缺失模拟（Linux CI 情形）：把两个 advisory 作品 dir 改成不存在路径后，`run.mjs` 仍 PASS、`selftest` 仍 99/99。

## 已知问题

- **npm 未发布**：本机 npm 未登录，无法 `npm publish`。市场索引用 git 源固定 commit 规避了这一点；若日后要发 npm，需用户登录后执行 `npm publish ./plugins/classics`。
- **"发现"页点击实测未做**：需要开启实验性「自定义插件索引」bundle 并添加索引源——这是持久化 profile 变更，按硬约束 12 需用户确认。索引 URL 已通过 HTTP 200 + DSH validator 双重验证。
- 视觉/暗色/窄屏仍未真机验证（诚实边界 23）；`preview.svg` 只做了静态检查。
- 浏览器页面未在真实浏览器打开确认（GUI 8920 未做 UI 操作）。

## 回滚

- 仓库：删除远端 `classics-atlas`、关闭 Pages；本地 `git reset --hard 412c934`（整理前最后一个提交）。
- 索引：删除 `docs/index.json` 与 `docs/gen-index.mjs`，关闭 Pages 后远端索引 404。
- 已提交的历史均可 `git revert <commit>` 精确回退。
