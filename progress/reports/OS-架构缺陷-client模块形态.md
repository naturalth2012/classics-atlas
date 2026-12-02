# OS 架构缺陷：client 模块形态错误（2026-11-29）

> 严重度：**🔴 致命** ｜ 状态：**已修**（v1.2）
> 一句话：模板的 `client.js` 用的是 ESM `export function apply`，而宿主要求
> `window.__ModuleLoader__.load({ id, factory })`。**照模板装出的插件面板会完全空白。**

---

## 一、怎么发现的

在做「几十本名著 + 书店式 UI」的架构设计时，我需要确认「一个插件能否注册多个侧边栏行」，
于是用 `cordis_inspect` 查了 `sidebar.panellist` 的 slot catalog：

```json
"registration": [
  { "name": "id", "required": true },
  { "name": "order", "required": false },
  { "name": "label", "required": false, "type": "string | (() => string)" }
]
```

**我的模板写的是 `key` / `title` / `icon`** —— catalog 里没有这三个字段。

继续查，发现更严重的问题。

---

## 二、证据：8 个真实可用插件全部是另一种格式

| 项 | 我的模板 | 真实可用插件（8/8 一致） |
|---|---|---|
| 模块外壳 | `export function apply(ctx)` | `window.__ModuleLoader__.load({ id, factory(require) {…} })` |
| React 来源 | `window.__DSH_BOOT__?.react` | `factory(require)` 里的 `require('react')` |
| `sidebar.panellist` 字段 | `key` / `title` / `icon` | **`id` / `order` / `label`** |
| `main` 注册 | `{ name:'main', key }` | `{ name:'main', key }` ✅ 唯一对的一项 |

抽样范围（全部一致）：

```
middle-earth-atlas   ModuleLoader=1 ESM=0
three-body-atlas     ModuleLoader=1 ESM=0
movie-knowledge-base ModuleLoader=1 ESM=0
iptv-player          ModuleLoader=1 ESM=0
ai-nav               ModuleLoader=1 ESM=0
quant-lab            ModuleLoader=1 ESM=0
Singularity          ModuleLoader=1 ESM=0
lantern-plugin       ModuleLoader=1 ESM=0
lunar-calendar-weather ModuleLoader=1 ESM=0
token-usage-dashboard  ModuleLoader=1 ESM=0
holiday-countdown      ModuleLoader=1 ESM=0
```

官方模板 `dsh-doc/templates/decoration/client.js` 第 1 行：

```js
window.__ModuleLoader__.load({
  id: '@local/my-decoration',
  factory(require) {
    const React = require('react');
    …
```

---

## 三、后果：比「显示错内容」更糟

`export function apply` 是 **ESM 语法**。浏览器以 `<script>` 加载这个文件时：

```
Uncaught SyntaxError: Unexpected token 'export'
```

**面板完全空白**，console 只有一条 ParseError。而 DSH 的插件管理器可能仍显示「已启用」——
因为 Host 半部（`index.js`）是正常的，坏的只有 Client 半部。

**这是最难查的一类故障**：插件看起来装好了、工具能调用、路由能访问，但侧边栏点了没反应。

---

## 四、为什么我自己的 probe 没抓到——这才是真正的问题

`plugins/_template/scripts/probe.mjs`（v1.0 原版）第 20 行：

```js
ok(/export function apply\(ctx\)/.test(client), '导出 apply(ctx)')
```

**它检查的正是我写错的那个格式。**

这不是「漏检」，是**判据固化了缺陷**。判据是照着实现写的，不是照着宿主契约写的。

这与 v1.1 学到的教训同族，但更深一层：

| 层次 | 教训 | 出处 |
|---|---|---|
| 一 | 一句话规则没有判据，就是装饰 | v1.1（G13 范式契约无人执行） |
| 二 | 判据如果只验单条，抓不到「各自正确、合起来矛盾」 | v1.1（G2×G6 死锁） |
| **三** | **判据如果照着实现写，它会证明实现是对的** | **本次** |

第三层最危险，因为它让错误**获得了确定性**。

---

## 五、为什么验收时没暴露

因为**从未真正安装过**。

回顾：xiyouji 在 `facts.json` 里登记为 `enforce`，实例自检 270 项通过、probe 22 项通过、
门禁 13 条全绿 —— 但这些**全部是纯 Node 离线检查**，没有一次真正装进 DSH。

`STATUS.md` 的「待启动」里一直写着：

> 插件实际安装运行 | M2 | 0.5 人日 | `plugin_manager install_bundle`。**需要用户确认**（改 profile）

**这条一直没做，所以缺陷一直没暴露。** 而这正好印证了 v1.1 写过的那句话：
「`run.mjs` PASS ≠ 全项目零缺陷」——它只是说「13 类已知缺陷不在库里」。

---

## 六、修复

### 6.1 重写 `client.js`

| 改动 | 从 | 到 |
|---|---|---|
| 外壳 | `export function apply(ctx)` | `window.__ModuleLoader__.load({ id, factory(require) {…} })` |
| React | `window.__DSH_BOOT__?.react` | `const React = require('react')` |
| panel 注册 | `{ key, title, icon }` | `{ id, order, label }` |
| label | 静态 `() => DICT.zh.title` | thunk `() => translate(readLang(ctx), 'nav')`（跟随语言） |
| 模块 id | 无 | `'__PACKAGE_NAME__'`（等于 package.json name） |

**附带修正的一个隐患**：原模板在 `apply(ctx)` 里直接调 `useDict()`——那是个 hook。
**`apply()` 不是 React 组件，里面不能调 hook。** 新版本把 hook 移到组件内部
（`useTranslator`），`apply` 里只用纯函数 `readLang` + `translate`。

### 6.2 新增 G16 门禁

`OS/gates/g16-client-module.mjs`，判四件事：

1. 必须有 `window.__ModuleLoader__.load(` 外壳；
2. **不得**有 ESM 顶层 `export`（注释里提到不算）；
3. 模块 `id` 必须等于 `package.json` 的 `name`；
4. React 必须来自 `require('react')`，不得依赖 `window.__DSH_BOOT__` / `globalThis.React`。

### 6.3 重写 `probe.mjs` 的判据

改为按**宿主契约**判，而不是按自己的实现判：

```js
ok(/window\.__ModuleLoader__\.load\s*\(/.test(client), 'client 用 __ModuleLoader__.load 外壳')
ok(/^id:\s*'<package name>'/.test(...), '模块 id == package.json name')
ok(!/^\s*export\s+/m.test(noComments), '无 ESM 顶层 export')
ok(/name:\s*'sidebar\.panellist'[\s\S]{0,200}?\bid:\s*/.test(client), '用 id 字段（catalog 要求）')
ok(!/name:\s*'sidebar\.panellist'[\s\S]{0,200}?\bkey:\s*/.test(client), '不用 key（catalog 无此字段）')
```

**关键差异**：这些判据引用的是 `Slots.listSubTree` 的 catalog（宿主契约），不是我的代码。

---

## 七、验证

### 7.1 正向：模板能真正加载

用 mock loader 在 Node 里模拟浏览器执行：

```
$ node -e "global.window={__ModuleLoader__:{load:(o)=>{...}}}; eval(client源码)"
加载模块 id: __PACKAGE_NAME__
factory 返回 keys: [ 'inject', 'apply' ]
inject: [ 'slots' ]
apply 是函数: true
```

### 7.2 反向：G16 会咬人

给实例 `client.js` 尾部注入 `export function apply(ctx) {}`：

```
$ node OS/gates/run.mjs G16
  G16  FAIL   ERROR   1
  [G16] xiyouji :: client.js — 存在 ESM 顶层导出（浏览器 <script> 加载会 SyntaxError）
  结论：FAIL（1 个 ERROR）
```

移除后恢复 PASS。

### 7.3 selftest 新增 4 项

```
ok  G16/golden
ok  G16/mutant(ESM 顶层 export)
ok  G16/mutant(依赖 __DSH_BOOT__)
ok  G16/mutant(模块 id 与包名不符)
```

总计从 34 项增至 **38 项**。

---

## 八、连带发现：selftest 里也有一处硬编码

修完 client 后 G12 报错，追下去发现 `selftest.mjs` 的 `ctxFor()` 把 `cjkBaseline: 10` 写死了。
模板文案改走 `t()` 后基线实际变了，于是 V5 报「基线条目数高于 facts 记录值」。

**修法**：`ctxFor()` 改为从 fixture 的 `baseline/cjk-literals.txt` **实测**条目数。

**这条也值得记**：硬编码的期望值会在被测量的东西变化时，把「fixture 的缺陷」伪装成「被测代码的缺陷」。

---

## 九、结论与教训

| 项 | 结论 |
|---|---|
| 缺陷性质 | 致命（面板全空白），但**从未暴露**因为从未安装 |
| 根因 | 判据照着实现写，而不是照着宿主契约写 |
| 为什么没装 | `install_bundle` 改 profile，需用户确认；一直被推迟 |
| 修复 | 模板重写 + G16 新增 + probe 判据重写 + selftest 4 项 |
| 状态 | ✅ 已修，门禁 14 条全绿，selftest 38 项通过 |

**最重要的一条教训**：

> **判据必须能失败。如果一个判据在实现写错时仍然通过，它证明的不是「实现对」，而是「判据错」。**
>
> 本次的 probe 就是这么一条「永远通过」的判据。它比没有判据更糟——没有判据时人还会怀疑；
> 有了一条永远绿的判据，人会以为已经验过了。

**这也是为什么 `install_bundle` 那 0.5 人日不能再拖**：纯 Node 离线检查能验证「数据自洽」，
但验证不了「宿主能不能加载它」。**离线检查再密，也替代不了一次真实安装。**
