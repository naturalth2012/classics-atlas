/**
 * 一次性探针：三国内容完备度实测（2026-12-09）。
 * 只读，不写数据，不参与退出码。
 * 跑法：node progress/reports/_probe-sanguo-content.mjs
 */
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const PLUGIN = path.resolve(import.meta.dirname, '../../plugins/classics')
const d = await import(pathToFileURL(path.join(PLUGIN, 'data/sanguo/index.js')).href)

const C = d.CHARACTERS
const E = d.EVENTS
const P = d.PLACES
const A = d.ARTIFACTS
const G = d.GLOSSARY
const Q = d.QUOTES
const T = d.THEMES
const D = d.DIFFERENCES
const L = d.PASSAGES

const pct = (a, b) => (b ? ((a / b) * 100).toFixed(0) + '%' : '—')
const section = (t) => console.log('\n' + '='.repeat(60) + '\n' + t + '\n' + '='.repeat(60))

// ══════════════════════════════════════════════════════════
section('一、规模总览')
// ══════════════════════════════════════════════════════════
const scale = {
  人物: C.length, 事件: E.length, 地点: P.length, 宝物: A.length,
  术语: G.length, 名句: Q.length, 议题: T.length, 史源差异: D.length,
  原文段落: L.length, 导读路径: d.PATHS.length, 剧情弧: d.PLOT.length,
  势力: d.FACTIONS.length, 纪元: d.ERAS.length, 作品: d.WORKS.length,
}
for (const [k, v] of Object.entries(scale)) console.log(`  ${k.padEnd(8)} ${v}`)
console.log(`  关系边   ${C.reduce((n, c) => n + (c.relations || []).length, 0)}`)

// ══════════════════════════════════════════════════════════
section('二、人物：字段完备度')
// ══════════════════════════════════════════════════════════
const charFields = ['summary', 'details', 'fate', 'nameEn', 'alias', 'tags', 'canon', 'edition', 'verified']
for (const f of charFields) {
  const filled = C.filter((c) => {
    const v = c[f]
    if (Array.isArray(v)) return v.length > 0
    if (typeof v === 'boolean') return true
    return typeof v === 'string' && v.trim()
  }).length
  console.log(`  ${f.padEnd(10)} ${String(filled).padStart(3)} / ${C.length}  ${pct(filled, C.length)}`)
}
console.log()
console.log('  kind 分布:', JSON.stringify(C.reduce((a, c) => { a[c.kind] = (a[c.kind] || 0) + 1; return a }, {})))
console.log('  faction 分布:', JSON.stringify(C.reduce((a, c) => { a[c.faction] = (a[c.faction] || 0) + 1; return a }, {})))
console.log('  silent 名录:', C.filter((c) => c.silent === true).length)
console.log('  有 outcome:', C.filter((c) => c.outcome).length)
console.log('  契约允许但为空的字段:')
for (const f of ['places', 'artifacts', 'quotes', 'appearances']) {
  console.log(`    ${f.padEnd(14)} ${C.filter((c) => (c[f] || []).length).length} / ${C.length}`)
}

// ══════════════════════════════════════════════════════════
section('三、人物：事件关联（时间类计算的根基）')
// ══════════════════════════════════════════════════════════
const inEvent = new Set()
for (const e of E) for (const c of e.characters || []) inEvent.add(c)
const orphan = C.filter((c) => !inEvent.has(c.id))
console.log(`  参与 ≥1 事件: ${inEvent.size} / ${C.length}  ${pct(inEvent.size, C.length)}`)
console.log(`  零事件:       ${orphan.length}  ${pct(orphan.length, C.length)}`)
console.log()
for (const kind of ['主角', '核心', '配角', '背景']) {
  const g = C.filter((c) => c.kind === kind)
  const z = g.filter((c) => !inEvent.has(c.id))
  console.log(`  ${kind.padEnd(4)} ${String(g.length).padStart(3)} 人  零事件 ${String(z.length).padStart(2)}  ${pct(z.length, g.length)}`)
}
console.log()
const coreOrphan = orphan.filter((c) => c.kind === '核心' || c.kind === '主角')
console.log('  零事件的核心/主角:', coreOrphan.map((c) => c.name).join('、') || '无')
console.log()
console.log('  零事件人物全名单:')
console.log('   ', orphan.map((c) => c.name).join('、'))

// ══════════════════════════════════════════════════════════
section('四、事件：字段与分布')
// ══════════════════════════════════════════════════════════
const ekeys = new Set()
E.forEach((e) => Object.keys(e).forEach((k) => ekeys.add(k)))
console.log('  字段集:', [...ekeys].join(', '))
console.log('  有 place 字段:', E.filter((e) => e.place).length, '/', E.length)
console.log('  有 details:', E.filter((e) => e.details).length, '/', E.length)
console.log('  有 verified:', E.filter((e) => e.verified === true).length, '/', E.length)
console.log()
const descLen = E.map((e) => (e.desc || '').length)
console.log(`  desc 长度: 平均 ${Math.round(descLen.reduce((a, b) => a + b, 0) / descLen.length)} 字, 最短 ${Math.min(...descLen)}, 最长 ${Math.max(...descLen)}`)
console.log('  importance 分布:', JSON.stringify(E.reduce((a, e) => { a[e.importance] = (a[e.importance] || 0) + 1; return a }, {})))
console.log()
const years = E.map((e) => Number(e.year)).filter(Number.isFinite)
const yset = new Set(years)
const empty = []
for (let y = Math.min(...years); y <= Math.max(...years); y++) if (!yset.has(y)) empty.push(y)
console.log(`  年份跨度 ${Math.min(...years)}–${Math.max(...years)}, 有事件 ${yset.size} 年, 空年 ${empty.length}`)
console.log('  空年:', empty.join(','))
console.log()
console.log('  纪元分布:', JSON.stringify(E.reduce((a, e) => { a[e.era] = (a[e.era] || 0) + 1; return a }, {})))

// ══════════════════════════════════════════════════════════
section('五、地点 / 宝物 / 术语 / 名句')
// ══════════════════════════════════════════════════════════
console.log('  地点:')
console.log('    type 分布:', JSON.stringify(P.reduce((a, p) => { a[p.type] = (a[p.type] || 0) + 1; return a }, {})))
console.log('    region 分布:', JSON.stringify(P.reduce((a, p) => { a[p.region] = (a[p.region] || 0) + 1; return a }, {})))
console.log('    有 faction:', P.filter((p) => p.faction).length, '/', P.length)
console.log('    有坐标:', P.filter((p) => p.coords || p.lat || p.lng).length, '/', P.length)
console.log('    被事件引用:', new Set(E.filter((e) => e.place).map((e) => e.place)).size)
console.log()
console.log('  宝物:')
console.log('    type 分布:', JSON.stringify(A.reduce((a, x) => { a[x.type] = (a[x.type] || 0) + 1; return a }, {})))
console.log('    有 owners:', A.filter((x) => (x.owners || []).length).length, '/', A.length)
console.log('    被人物引用(characters[].artifacts):', C.filter((c) => (c.artifacts || []).length).length)
console.log()
console.log('  术语:')
console.log('    category 分布:', JSON.stringify(G.reduce((a, x) => { a[x.category] = (a[x.category] || 0) + 1; return a }, {})))
console.log('    有 relatedCharacters:', G.filter((x) => (x.relatedCharacters || []).length).length)
console.log('    有 detail:', G.filter((x) => x.detail).length)
console.log()
console.log('  名句:')
console.log('    有 speaker:', Q.filter((x) => x.speaker).length, '/', Q.length)
console.log('    verbatim:', Q.filter((x) => x.verbatim === true).length)
console.log('    有 work:', Q.filter((x) => x.work).length)
console.log('    说话人分布(前10):', JSON.stringify(
  Object.entries(Q.reduce((a, q) => { a[q.speaker] = (a[q.speaker] || 0) + 1; return a }, {}))
    .sort((a, b) => b[1] - a[1]).slice(0, 10)))

// ══════════════════════════════════════════════════════════
section('六、史源差异 / 议题 / 原文段落 / 导读')
// ══════════════════════════════════════════════════════════
console.log('  史源差异:')
const dkeys = new Set()
D.forEach((x) => Object.keys(x).forEach((k) => dkeys.add(k)))
console.log('    字段集:', [...dkeys].join(', '))
console.log('    labelA/versionA:', JSON.stringify(D.reduce((a, x) => { a[x.labelA] = (a[x.labelA] || 0) + 1; return a }, {})))
console.log('    labelB/versionB:', JSON.stringify(D.reduce((a, x) => { a[x.labelB] = (a[x.labelB] || 0) + 1; return a }, {})))
console.log('    有 verified:', D.filter((x) => x.verified === true).length, '/', D.length)
console.log('    有 impact:', D.filter((x) => x.impact).length)
console.log()
console.log('  议题:')
const tkeys = new Set()
T.forEach((x) => Object.keys(x).forEach((k) => tkeys.add(k)))
console.log('    字段集:', [...tkeys].join(', '))
console.log('    sides 数:', T.map((x) => `${x.title}:${(x.sides || []).length}`).join(', '))
console.log('    relatedCharacters:', T.filter((x) => (x.relatedCharacters || []).length).length)
console.log()
console.log('  原文段落:')
const lkeys = new Set()
L.forEach((x) => Object.keys(x).forEach((k) => lkeys.add(k)))
console.log('    字段集:', [...lkeys].join(', '))
console.log('    verified:', L.filter((x) => x.verified === true).length, '/', L.length)
console.log('    entities 关联:', L.filter((x) => (x.entities || []).length).length)
console.log('    work 分布:', JSON.stringify(L.reduce((a, x) => { a[x.work] = (a[x.work] || 0) + 1; return a }, {})))
const covered = new Set()
L.forEach((x) => (x.entities || []).forEach((e) => covered.add(e)))
console.log(`    覆盖人物: ${covered.size} / ${C.length}  ${pct(covered.size, C.length)}`)
console.log()
console.log('  导读:')
for (const p of d.PATHS) console.log(`    ${p.name}: ${(p.steps || []).length} 步`)

// ══════════════════════════════════════════════════════════
section('七、剧情弧')
// ══════════════════════════════════════════════════════════
for (const p of d.PLOT) {
  console.log(`  ${p.name} (${p.id}): ${(p.beats || []).length} beat`)
  for (const b of p.beats || []) console.log(`    - ${b.title}${b.eventId ? ' → ' + b.eventId : ' (无 eventId)'}`)
}

// ══════════════════════════════════════════════════════════
section('八、关系边')
// ══════════════════════════════════════════════════════════
const typeTally = {}
for (const c of C) for (const r of c.relations || []) typeTally[r.type] = (typeTally[r.type] || 0) + 1
console.log('  类型分布:', JSON.stringify(typeTally))
console.log('  声明但未用:', d.RELATION_TYPES.filter((t) => !typeTally[t]).join(', ') || '无')
const directed = new Set()
for (const c of C) for (const r of c.relations || []) directed.add(c.id + '>' + r.to)
const undirected = new Set([...directed].map((k) => k.split('>').sort().join('|')))
console.log(`  有向 ${directed.size} / 无向去重 ${undirected.size}（重复率 ${pct(directed.size - undirected.size, directed.size)}）`)
console.log('  无 label:', C.reduce((n, c) => n + (c.relations || []).filter((r) => !r.label).length, 0))
console.log('  无时序字段(since/until/year):', C.reduce((n, c) => n + (c.relations || []).filter((r) => !r.since && !r.until && !r.year).length, 0))

// ══════════════════════════════════════════════════════════
section('九、作品引用')
// ══════════════════════════════════════════════════════════
const refs = {}
const bump = (w) => {
  if (!w) return
  if (Array.isArray(w)) w.forEach(bump)
  else if (typeof w === 'object') Object.keys(w).forEach((k) => { refs[k] = (refs[k] || 0) + 1 })
  else refs[w] = (refs[w] || 0) + 1
}
for (const k of ['CHARACTERS', 'EVENTS', 'PLACES', 'ARTIFACTS', 'GLOSSARY', 'QUOTES', 'THEMES', 'DIFFERENCES', 'PLOT', 'PASSAGES']) {
  for (const r of d[k]) { bump(r.works); bump(r.work) }
}
for (const w of d.WORKS) {
  console.log(`  ${w.id.padEnd(14)} ${w.canon.join('/').padEnd(6)} 引用 ${String(refs[w.id] || 0).padStart(3)}  ${w.title}`)
}

// ══════════════════════════════════════════════════════════
section('十、未核清单')
// ══════════════════════════════════════════════════════════
const groups = { CHARACTERS: C, EVENTS: E, PLACES: P, ARTIFACTS: A, GLOSSARY: G, QUOTES: Q, THEMES: T, DIFFERENCES: D, PASSAGES: L }
for (const [name, list] of Object.entries(groups)) {
  const noField = list.filter((x) => x.verified === undefined)
  const falseField = list.filter((x) => x.verified === false)
  if (noField.length || falseField.length) {
    console.log(`  ${name.padEnd(12)} 无字段 ${String(noField.length).padStart(2)}  显式 false ${String(falseField.length).padStart(2)}  / ${list.length}`)
  }
}
