/**
 * 无浏览器渲染探针：静态检查 client.js 的结构，不启动浏览器、不联网。
 *
 * ⚠ 2026-11-29 修正：本探针曾把「导出 apply(ctx)」当作正确形态，而真实宿主
 *   要求 `window.__ModuleLoader__.load({ id, factory })`。判据照着实现写，
 *   于是把缺陷固化成了"通过"。现在改为按**宿主契约**判。
 *
 * 运行：node scripts/probe.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const client = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
const host = fs.readFileSync(path.join(ROOT, 'index.js'), 'utf8')
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))

let checks = 0
const fails = []
const ok = (cond, label) => { checks += 1; if (!cond) fails.push(label) }

// ── 模块形态（宿主契约）─────────────────────────────────────
ok(/window\.__ModuleLoader__\.load\s*\(/.test(client), 'client 用 __ModuleLoader__.load 外壳')
ok(/factory\s*\(\s*require\s*\)/.test(client), 'client 导出 factory(require)')
ok(new RegExp(`id:\\s*'${pkg.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`).test(client), '模块 id == package.json name')
ok(/require\(\s*['"]react['"]\s*\)/.test(client), "React 来自 require('react')")

// 不得有 ESM 顶层导出（注释不算）
const noComments = client.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1')
ok(!/^\s*export\s+/m.test(noComments), '无 ESM 顶层 export（否则浏览器 SyntaxError）')
ok(!client.includes('window.__DSH_BOOT__'), '不依赖 window.__DSH_BOOT__')
ok(!client.includes('globalThis.React'), '不依赖 globalThis.React')

// ── slot 注册形状（对着 Slots catalog，不是对着自己的实现）──
ok(/name:\s*'sidebar\.panellist'/.test(client), '注册 sidebar.panellist')
ok(/id:\s*'[^']+'/.test(client), 'sidebar.panellist 使用 id 字段（catalog 要求）')
ok(!/name:\s*'sidebar\.panellist'[\s\S]{0,200}?\bkey:\s*/.test(client), 'sidebar.panellist 不用 key（catalog 无此字段）')
ok(/name:\s*'main',\s*key:/.test(client), '注册 main 并带 key')
ok(/ctx\.slots\.inject\('sidebar\.panellist'/.test(client), '通过 ctx.slots.inject 贡献面板')
ok(/ctx\.slots\.inject\('main'/.test(client), '通过 ctx.slots.inject 贡献主面板')

// ── 结构与可访问性 ────────────────────────────────────────
ok(!/document\.body/.test(client), '不写 document.body')
ok(/var\(--dsw-alias-/.test(client), '使用宿主主题变量')
ok(/@media \(max-width:720px\)/.test(client), '有窄屏断点')
ok(/role:\s*'tab'/.test(client) || /role:\s*'tablist'/.test(client), '标签有 role')
ok(/aria-selected/.test(client), '标签有 aria-selected')

// ── 宿主半部 ──────────────────────────────────────────────
ok(/export function apply\(ctx/.test(host), 'index.js 导出 apply(ctx)（Host 侧是 ESM，正确）')
// 2026-12-16 DSH 0.3.0：路由声明 auth: required，认证由宿主 webserver/authorize 完成
ok(host.includes("auth: 'required'"), '路由声明 auth: required')
ok(/ctx\.inject\(\['tools'\]/.test(host), '注册 Agent 工具')
ok(/ctx\.inject\(\['webServer'/.test(host), '注册 HTTP 路由')

// ── 内容可见性：bundle 里有的类别，面板必须有入口 ─────────────
//
// 2026-12-02 加。起因：面板只有 4 个标签页，而 bundle 有 16 个类别，
// 「史源差异 / 多方立场 / 名句 / 地理器物」全部写了却没有入口，
// 人物记录 17 个字段只渲染了 3 个。用户看到的是「没数据」，
// 真实原因是**展示层丢掉了内容**。
//
// 这条探针锁住那个方向：数据存在 ⇒ client.js 必须读到它。
// 它不判「渲染得好看」，只判「有没有入口」。
const CATEGORY_TABS = [
  ['characters', '人物'],
  ['factions', '阵营（概览）'],
  ['events', '时间线'],
  ['eras', '时间线'],
  ['differences', '史源差异'],
  ['themes', '多方立场'],
  ['quotes', '名句'],
  ['places', '地理'],
  ['artifacts', '器物'],
  ['glossary', '术语'],
  ['levels', '关卡'],
  ['entries', '篇目'],
]
for (const [cat, label] of CATEGORY_TABS) {
  ok(new RegExp(`data\\.${cat}\\b`).test(client), `client.js 读取 data.${cat}（${label}有入口）`)
}
// ADR-0063：anthology 选集闭环——注册 ↔ 分支成对，抽屉白名单不遗漏
ok(/if \(entries\.length\) TABS\.push\(\['entries'/.test(client) && client.includes("if (tab === 'entries')"),
  'entries tab 注册与渲染分支成对')
ok(/const HASH_TAB_IDS = \[[\s\S]*'entries'[\s\S]*\]/.test(client), 'HASH_TAB_IDS 包含 entries')
ok(/const HASH_DRAWER_KINDS = \[[\s\S]*'entry'[\s\S]*\]/.test(client), 'HASH_DRAWER_KINDS 包含 entry')
ok(client.includes('entryDetailView') && client.includes('setEntryTheme'), '单篇详情与母题过滤闭环存在')
ok(client.includes('const p = pan.current') && !/setView\(\s*\(v\)\s*=>\s*\(\{[^}]*pan\.current/.test(client),
  '图谱 pan：事件期捕获快照，updater 内不引用可变 ref（防渲染期 null 解引用白屏）')

// 人物记录的关键字段必须有渲染入口（记录字段多、面板只显示 name/summary 是曾经的缺陷）
for (const field of ['summary', 'details', 'fate', 'tags', 'alias', 'canon', 'relations', 'factionLabel']) {
  ok(new RegExp(`\\.${field}\\b`).test(client), `人物字段 ${field} 有渲染入口`)
}

// 空类别不应出现空标签页（levels 在势力编年体作品里就是空的）
ok(/if \(levels\.length\) TABS\.push/.test(client), '关卡标签页按数据存在与否决定（不显示空标签）')

// i18n 资源表必须 zh/en 等键（G12 的豁免前提，这里做本地快速自检）
const dictMatch = client.match(/const DICT = \{[\s\S]*?\n    \}/)
if (dictMatch) {
  const keysOf = (lang) => {
    const re = new RegExp(`(?:^|[{,\\s])${lang}\\s*:\\s*\\{`, 'm')
    const hit = re.exec(dictMatch[0])
    if (!hit) return new Set()
    const open = dictMatch[0].indexOf('{', hit.index)
    const sub = dictMatch[0].slice(open)
    let d = 0
    let end = -1
    for (let k = 0; k < sub.length; k++) {
      if (sub[k] === '{') d++
      else if (sub[k] === '}') { d--; if (d === 0) { end = k; break } }
    }
    const seg = end > 0 ? sub.slice(0, end) : sub
    const out = new Set()
    for (const m of seg.matchAll(/(?:^|[{,])\s*([A-Za-z_$][\w$]*)\s*:\s*(?!\{)/g)) out.add(m[1])
    return out
  }
  const zh = keysOf('zh')
  const en = keysOf('en')
  ok(zh.size > 0 && en.size > 0, 'i18n 资源表 zh/en 都存在')
  ok(zh.size === en.size && [...zh].every((k) => en.has(k)), `i18n 资源表 zh/en 等键（zh ${zh.size} / en ${en.size}）`)
}

console.log(`\n${checks} 项探针通过，${fails.length} 项失败。`)
for (const f of fails) console.log(`  FAIL ${f}`)
console.log('\n注意：视觉、暗色对比度、窄屏排版三项无法静态验证，须真实浏览器。')
process.exit(fails.length ? 1 : 0)
