/**
 * 一次性探针：三国内容深度分布（2026-12-09）。
 * 跑法：node progress/reports/_probe-sanguo-thin.mjs
 */
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const PLUGIN = path.resolve(import.meta.dirname, '../../plugins/classics')
const sg = await import(pathToFileURL(path.join(PLUGIN, 'data/sanguo/index.js')).href)
const C = sg.CHARACTERS
const E = sg.EVENTS
const P = sg.PLACES
const A = sg.ARTIFACTS
const G = sg.GLOSSARY

const section = (t) => console.log('\n' + '='.repeat(62) + '\n' + t + '\n' + '='.repeat(62))
const avg = (arr) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0)

// ══════════════════════════════════════════════════════════
section('一、人物内容深度（details 字数）')
// ══════════════════════════════════════════════════════════
const dl = C.map((c) => ({ name: c.name, kind: c.kind, n: (c.details || '').length, fate: (c.fate || '').length }))
console.log(`  details 平均 ${avg(dl.map((x) => x.n))} 字，最短 ${Math.min(...dl.map((x) => x.n))}，最长 ${Math.max(...dl.map((x) => x.n))}`)
console.log()
for (const kind of ['主角', '核心', '配角', '背景']) {
  const g = dl.filter((x) => x.kind === kind)
  console.log(`  ${kind.padEnd(4)} ${String(g.length).padStart(3)} 人  details 平均 ${String(avg(g.map((x) => x.n))).padStart(3)} 字  最短 ${Math.min(...g.map((x) => x.n))}`)
}
console.log()
console.log('  内容最薄的 20 人:')
for (const x of [...dl].sort((a, b) => a.n - b.n).slice(0, 20)) {
  console.log(`    ${x.name.padEnd(8)} ${x.kind.padEnd(4)} details ${String(x.n).padStart(3)} 字  fate ${x.fate} 字`)
}
console.log()
console.log('  details < 40 字的人数:', dl.filter((x) => x.n < 40).length, '/', C.length)
console.log('  details < 60 字的人数:', dl.filter((x) => x.n < 60).length, '/', C.length)

// ══════════════════════════════════════════════════════════
section('二、核心人物内容深度（kind=主角/核心）')
// ══════════════════════════════════════════════════════════
const core = dl.filter((x) => x.kind === '主角' || x.kind === '核心')
console.log(`  共 ${core.length} 人，details 平均 ${avg(core.map((x) => x.n))} 字`)
console.log('  按 details 升序（前 15）:')
for (const x of [...core].sort((a, b) => a.n - b.n).slice(0, 15)) {
  console.log(`    ${x.name.padEnd(8)} ${x.kind.padEnd(4)} ${String(x.n).padStart(3)} 字`)
}

// ══════════════════════════════════════════════════════════
section('三、事件内容深度')
// ══════════════════════════════════════════════════════════
const el = E.map((e) => ({ title: e.title, year: e.year, imp: e.importance, n: (e.desc || '').length }))
console.log(`  desc 平均 ${avg(el.map((x) => x.n))} 字，最短 ${Math.min(...el.map((x) => x.n))}，最长 ${Math.max(...el.map((x) => x.n))}`)
console.log()
console.log('  按 importance 分组:')
for (const imp of [2, 3, 4, 5]) {
  const g = el.filter((x) => x.imp === imp)
  if (!g.length) continue
  console.log(`    imp ${imp}: ${String(g.length).padStart(2)} 个  desc 平均 ${avg(g.map((x) => x.n))} 字`)
}
console.log()
console.log('  desc 最短的 12 个事件:')
for (const x of [...el].sort((a, b) => a.n - b.n).slice(0, 12)) {
  console.log(`    ${String(x.year).padEnd(5)} ${x.title.padEnd(20)} imp ${x.imp}  ${x.n} 字`)
}
console.log()
console.log('  imp=5 但 desc < 50 字的事件（最重要的事写得最短）:')
for (const x of el.filter((x) => x.imp === 5 && x.n < 50)) {
  console.log(`    ${x.year} ${x.title.padEnd(22)} ${x.n} 字`)
}

// ══════════════════════════════════════════════════════════
section('四、地点内容深度')
// ══════════════════════════════════════════════════════════
const pl = P.map((p) => ({ name: p.name, region: p.region, type: p.type, sum: (p.summary || '').length, desc: (p.desc || '').length, chars: (p.characters || []).length }))
console.log(`  summary 平均 ${avg(pl.map((x) => x.sum))} 字，desc 平均 ${avg(pl.map((x) => x.desc))} 字`)
console.log(`  关联人物平均 ${avg(pl.map((x) => x.chars))} 人`)
console.log()
console.log('  逐条:')
for (const x of pl) {
  console.log(`    ${x.name.padEnd(6)} ${x.region.padEnd(4)} ${x.type.padEnd(2)}  summary ${String(x.sum).padStart(2)}  desc ${String(x.desc).padStart(2)}  人物 ${x.chars}`)
}

// ══════════════════════════════════════════════════════════
section('五、宝物 / 术语 内容深度')
// ══════════════════════════════════════════════════════════
console.log('  宝物:')
for (const a of A) {
  console.log(`    ${a.name.padEnd(8)} ${a.type.padEnd(4)} summary ${(a.summary || '').length}  desc ${(a.desc || '').length}  owners ${(a.owners || []).length}`)
}
console.log()
console.log('  术语:')
for (const g of G) {
  console.log(`    ${g.term.padEnd(10)} ${g.category.padEnd(4)} def ${(g.definition || '').length}  detail ${(g.detail || '').length}  related ${(g.relatedCharacters || []).length}`)
}

// ══════════════════════════════════════════════════════════
section('六、内容总量估算')
// ══════════════════════════════════════════════════════════
const chars = C.reduce((n, c) => n + (c.summary || '').length + (c.details || '').length + (c.fate || '').length, 0)
const evs = E.reduce((n, e) => n + (e.desc || '').length, 0)
const pls = P.reduce((n, p) => n + (p.summary || '').length + (p.desc || '').length, 0)
const arts = A.reduce((n, a) => n + (a.summary || '').length + (a.desc || '').length, 0)
const gls = G.reduce((n, g) => n + (g.definition || '').length + (g.detail || '').length, 0)
const qs = sg.QUOTES.reduce((n, q) => n + (q.text || '').length + (q.context || '').length, 0)
const ds = sg.DIFFERENCES.reduce((n, d) => n + (d.versionA || '').length + (d.versionB || '').length + (d.impact || '').length, 0)
const ps = sg.PASSAGES.reduce((n, p) => n + (p.text || '').length, 0)
const th = sg.THEMES.reduce((n, t) => n + (t.summary || '').length + (t.discussion || '').length + (t.sides || []).reduce((m, s) => m + (s.view || '').length, 0), 0)
const total = chars + evs + pls + arts + gls + qs + ds + ps + th
console.log(`  人物 ${chars} 字`)
console.log(`  事件 ${evs} 字`)
console.log(`  地点 ${pls} 字`)
console.log(`  宝物 ${arts} 字`)
console.log(`  术语 ${gls} 字`)
console.log(`  名句 ${qs} 字`)
console.log(`  史源差异 ${ds} 字`)
console.log(`  原文段落 ${ps} 字`)
console.log(`  议题 ${th} 字`)
console.log(`  ─────────────`)
console.log(`  合计约 ${total} 字（≈${(total / 10000).toFixed(1)} 万字）`)
console.log(`  对照：三国演义原著约 75 万字 → 覆盖 ${((total / 750000) * 100).toFixed(2)}%`)
