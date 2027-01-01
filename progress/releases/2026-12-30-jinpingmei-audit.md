# 发布事实 · 《金瓶梅》审核修复（2026-12-30）

> 对应 [ADR-0062](../adr/0062-jinpingmei-audit-fix.md)。母版改动已盖章 + 刷新；无工具/路由数变化；插件版本 **0.1.2 → 0.1.3**。

## 改动

**数据（`plugins/classics/data/jinpingmei/`）**
- `characters.js`：武松线按原著重写（告状不准→狮子街酒楼误杀李外传→第 87 回才杀金莲与王婆）；
  潘金莲出身改「南门外潘裁缝之女，排行六姐」；王婆结局改被武松杀死；
  春梅第 100 回死、年二十九；孙雪娥前妻陈氏陪嫁；吴月娘继室填房；西门达生药铺；
  张胜虞候；李衙内回籍枣强县；云理守补左卫同知；韩爱姐出家为尼；迎春第 81 回送东京；
  绣春出家；吴典恩巡简；宋惠莲卖棺材宋仁之女；常峙节十二两+五十两；白来抢实名白賚光；
  郑爱月非临终同宿；王六儿住东街牛皮小巷；秋菊第 87 回被卖五两；韩道国绒线铺等
- `timeline.js`：新增「武松告状不准」事件（替代不存在的「武松杀嫂祭兄」）；
  狮子街酒楼、计娶金莲、来保押生辰担（第 30 回）、官哥第 59 回、西门庆暴亡夜王六儿/潘金莲、
  春梅第 100 回、大姐 92/陈经济 99、十兄弟名单补花子虚（10 人）
- `plot.js`：beat 同步（狮子街、drug era、暴亡 characters）；**新增 `FACTIONS` 13 条**
- `lore.js`：狮子街王鸾酒楼、王六儿家地址、周府虞候；词话本 1617；绣像本/张评本措辞；
  四贪词总目改正文语、马泊六/回目/十兄弟异文标注；第 53–57 回与末回差异改「有争议/详略不同」
- `works.js`：词话本 1617 与存本信息、绣像本约 1640 推定与先后争议、张评本篇目
- `passages.js`：回目全句、pas-09 改告状不准后上狮子街酒楼、pas-13 改王六儿/潘金莲、pas-02/14 口径
- `paths.js`：韩道国绒线铺

**母版（`plugins/_template/`，盖章 + refresh）**
- `client.js`：判词式判据改为「context 含判词 或 分段带 预言/应验/拆字 前缀」
- `compute.js`：note 去写死「如西游用回目」
- `index.js`：guides 工具描述不写死书单

**登记与文案**
- `OS/facts.json`：jinpingmei 补 `proseNumbers: "error"`
- `plugins/classics/README.md`、`market-entry.yml`、`docs/gen-index.mjs`、`docs/index.json`、
  `plugins/classics/docs/DETAIL*.md`、`README-jinpingmei.md`：4 就绪 / 4 筹备，版本异文与 verified 口径
- `progress/reports/_verify-jinpingmei.mjs`：29 → **44 项**（新增第 6 节审核回归）
- `progress/reports/_verify-newviews.mjs`：判据与期望更新（红楼 16 结构化）

## 验证命令与结果（2026-12-30 实测）

```
node OS/gates/run.mjs                              → 28 条全 PASS，退出码 0
node OS/gates/selftest.mjs                         → 108 项通过
node plugins/classics/scripts/selfcheck.mjs        → 673 项通过
node plugins/classics/scripts/probe.mjs            → 44 项通过
node plugins/classics/scripts/verify-compute.mjs   → 全部对拍通过
node progress/reports/_verify-jinpingmei.mjs       → 44 项通过，0 失败
node progress/reports/_verify-newviews.mjs         → 20 项通过
node progress/reports/_runtime-smoke.mjs           → 通过
```

未核率：39/146 (26.7%) → **34/146 (23.3%)**（基线 30%，mode=report）。
其余 `_verify-*` 全过；仅 `_verify-guides.mjs` 2 项（西游 12/19 陈旧断言）与两个
`_probe-sanguo-*`（既存）失败，与本批无关。

## 回滚

1. `git checkout -- plugins/_template plugins/classics plugins/classics/TEMPLATE-VERSION OS/facts.json docs plugins/classics/README.md plugins/classics/market-entry.yml plugins/classics/docs README.md progress/STATUS.md progress/adr/README.md progress/reports/_verify-newviews.mjs`
2. 删除 `progress/adr/0062-jinpingmei-audit-fix.md`、本文件、`progress/reports/_verify-jinpingmei.mjs`
3. 重跑 `node OS/gates/run.mjs` 与 `node OS/tools/refresh-work.mjs --all`

## 发布结果（2026-12-30）

- 提交 `ddae6f4`（代码 + 数据 + 文档）已推送 `origin/master`
- 索引提交 `3b3625f`（`docs/index.json` 固定到 `ddae6f4`，version 0.1.3 / engines `^0.4.0-rc.1`）已推送
- GitHub Pages `https://naturalth2012.github.io/classics-atlas/index.json` 实测 HTTP 200，
  `version 0.1.3`、`commit ddae6f4`、中文描述「4 部已就绪（西游记 / 三国演义 / 红楼梦 / 金瓶梅）+ 4 部筹备中」
- **npm 未发布（且历史上从未发布过）**：`npm view @naturalth2012/classics-atlas --registry https://registry.npmjs.org`
  返回 **404**，`npm search @naturalth2012` 0 条；本机 `~/.npmrc` 只有 `registry=https://registry.npmmirror.com`，
  无 authToken，无 `NPM_TOKEN`/`NODE_AUTH_TOKEN`，`npm whoami` 两个 registry 均 `ENEEDAUTH`。
  `progress/releases/2026-12-19-release-prep.md` 已记录「npm 未发布：本机 npm 未登录，无法 npm publish；
  市场索引用 git 源固定 commit 规避了这一点」。**DSH 插件市场（`plugin_market list_indexes` 唯一索引
  `https://naturalth2012.github.io/classics-atlas/index.json`）的安装源是 git，不需要 npm**；
  实测 `plugin_market list_plugins` 显示 0.1.3、installedVersion 0.1.3、compatible=true、
  install.target `git+https://github.com/naturalth2012/classics-atlas.git#ddae6f4...&path:/plugins/classics`。
  若日后要发 npm，需先 `npm login --registry https://registry.npmjs.org`（npmmirror 只读镜像不收发布）。
