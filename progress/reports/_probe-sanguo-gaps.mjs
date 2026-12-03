/**
 * 三国功能缺口的复算脚本（重建版）。
 *
 * 2026-12-03 曾有一版，被误当临时脚本删除，导致
 * `三国功能缺口分析-20261203.md` 声称「可复算」但实际不可复算。
 * 重建并逐条验证报告里的数字是否仍然成立。
 *
 * 跑法：node progress/reports/_probe-sanguo-gaps.mjs
 */
import fs from 'node:fs'

const ROOT = 'D:/DeepSeekBook'
const base = 'file:///' + ROOT + '/plugins/classics'
const m = await import(base + '/data/sanguo/index.js')
const eng = await import(base + '/engine.js')
const data = m
const e = eng.createEngine(data)

let pass = 0, fail = 0
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log(`  ✓ ${name}${detail ? '  ' + detail : ''}`) }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ' + detail : ''}`) }
}

console.log('═══ 三国功能缺口复算 ═══\n')

// ── 2.1 人物是否参与事件 ──
console.log('【2.1】人物参与事件覆盖')
const C = m.CHARACTERS, E = m.EVENTS
const inEvent = new Set()
for (const ev of E) for (const c of ev.characters || []) inEvent.add(c)
const zero = C.filter((c) => !inEvent.has(c.id))
console.log(`  参与事件的: ${inEvent.size} / ${C.length}  (${Math.round(inEvent.size / C.length * 100)}%)`)
console.log(`  零事件: ${zero.length} 位`)

// 按 kind 分布
const byKind = {}
for (const c of C) {
  const k = c.kind || '未标'
  byKind[k] = byKind[k] || { total: 0, zero: 0 }
  byKind[k].total++
  if (!inEvent.has(c.id)) byKind[k].zero++
}
console.log('  按 kind:')
for (const [k, v] of Object.entries(byKind)) {
  console.log(`    ${k.padEnd(4)} ${String(v.total).padStart(3)} 人，零事件 ${String(v.zero).padStart(3)} (${Math.round(v.zero / v.total * 100)}%)`)
}
check('57/120 参与事件（报告数字）', inEvent.size === 57, `实际 ${inEvent.size}`)
check('63 位零事件（报告数字）', zero.length === 63, `实际 ${zero.length}`)

// 零事件名单里的核心人物
const zeroCore = zero.filter((c) => c.kind === '核心' || c.kind === '主角').map((c) => c.name)
console.log(`  零事件的核心/主角 (${zeroCore.length}): ${zeroCore.slice(0, 12).join('、')}`)

// ── 2.2 事件与地点 ──
console.log('\n【2.2】事件 ↔ 地点')
const evKeys = new Set(E.flatMap((x) => Object.keys(x)))
check('events 没有 place 字段', !evKeys.has('place') && !evKeys.has('placeId'),
  [...evKeys].filter((k) => /place/i.test(k)).join(',') || '确认无')
const pWithChar = m.PLACES.filter((p) => (p.characters || []).length > 0)
check('places[].characters 全部有值', pWithChar.length === m.PLACES.length, `${pWithChar.length}/${m.PLACES.length}`)
const cWithPlace = C.filter((c) => (c.places || []).length > 0)
check('characters[].places 全空', cWithPlace.length === 0, `${cWithPlace.length}/${C.length}`)

// ── 2.3 契约字段占用 ──
console.log('\n【2.3】契约允许但数据全空的字段')
const FIELDS = ['places', 'artifacts', 'quotes', 'appearances']
for (const f of FIELDS) {
  const n = C.filter((c) => {
    const v = c[f]
    return Array.isArray(v) ? v.length > 0 : v != null
  }).length
  console.log(`  characters[].${f.padEnd(12)} ${n} / ${C.length}`)
  check(`${f} 全空`, n === 0, `${n}/${C.length}`)
}

// ── 2.4 双向重复边 ──
console.log('\n【2.4】双向重复边')
let directed = 0
const undirected = new Set()
for (const c of C) {
  for (const r of c.relations || []) {
    directed++
    undirected.add([c.id, r.to].sort().join('|'))
  }
}
console.log(`  有向边: ${directed}  无向去重: ${undirected.size}`)
const dupRate = Math.round((1 - undirected.size / directed) * 100)
console.log(`  重复率: ${dupRate}%`)
check('352 条有向边（报告数字）', directed === 352, `实际 ${directed}`)
check('307 对无向去重（报告数字）', undirected.size === 307, `实际 ${undirected.size}`)

// 度数对比：图谱不去重 vs compute 去重
const g = e.buildGraph ? e.buildGraph() : null
if (g) {
  const degRaw = {}
  for (const edge of g.edges || []) {
    degRaw[edge.from] = (degRaw[edge.from] || 0) + 1
    degRaw[edge.to] = (degRaw[edge.to] || 0) + 1
  }
  const degDedup = {}
  const seen = new Set()
  for (const edge of g.edges || []) {
    const k = [edge.from, edge.to].sort().join('|')
    if (seen.has(k)) continue
    seen.add(k)
    degDedup[edge.from] = (degDedup[edge.from] || 0) + 1
    degDedup[edge.to] = (degDedup[edge.to] || 0) + 1
  }
  console.log('  度数对比:')
  for (const id of ['cao-cao', 'liu-bei', 'sun-quan', 'zhu-ge-liang', 'guan-yu']) {
    const nm = C.find((c) => c.id === id)?.name || id
    console.log(`    ${nm.padEnd(5)} 图谱不去重 ${String(degRaw[id] || 0).padStart(3)}  去重后 ${String(degDedup[id] || 0).padStart(3)}`)
  }
  check('曹操图谱度数 51（报告数字）', (degRaw['cao-cao'] || 0) === 51, `实际 ${degRaw['cao-cao']}`)
}

// ── 2.5 works 引用 ──
console.log('\n【2.5】works 被引用次数')
const W = m.WORKS
const refs = {}
for (const w of W) refs[w.id] = 0
const bump = (arr) => { for (const x of arr || []) if (refs[x] !== undefined) refs[x]++ }
for (const c of C) { bump(c.works ? Object.keys(c.works) : []); bump([c.firstWork]) }
for (const arr of [E, m.PLACES, m.ARTIFACTS, m.QUOTES, m.DIFFERENCES]) {
  for (const x of arr) bump(x.works)
}
for (const w of W) console.log(`  ${(w.title || w.id).padEnd(22)} ${String(refs[w.id]).padStart(4)} 次  [${(w.canon || []).join('/')}]`)
const unused = W.filter((w) => refs[w.id] === 0)
check('有 2 部作品零引用（报告数字）', unused.length === 2, `实际 ${unused.length}: ${unused.map((w) => w.id).join(', ')}`)

// ── 2.6 关系类型分布 ──
console.log('\n【2.6】关系类型分布')
const typeCount = {}
for (const c of C) for (const r of c.relations || []) typeCount[r.type] = (typeCount[r.type] || 0) + 1
const sorted = Object.entries(typeCount).sort((a, b) => b[1] - a[1])
for (const [t, n] of sorted) console.log(`  ${t.padEnd(12)} ${String(n).padStart(4)}`)
console.log(`  使用 ${sorted.length} 种 / 声明 ${(e.relationTypes || []).length} 种`)
const declared = new Set((e.relationTypes || []).map((x) => x.id || x))
const unusedTypes = [...declared].filter((t) => !typeCount[t])
console.log(`  未使用: ${unusedTypes.join(', ') || '(无)'}`)
check('servant 承载 99 条（报告数字）', typeCount['servant'] === 99, `实际 ${typeCount['servant']}`)

// ── 3.1 density 是否输出 ──
console.log('\n【3.1】compute 是否输出 density')
const comp = e.compute ? e.compute({}) : null
if (comp) {
  console.log('  compute 顶层键:', Object.keys(comp).join(', '))
  check('compute 输出 density', 'density' in comp, 'density' in comp ? '有' : '无')
} else {
  console.log('  engine.compute 不存在，走 compute.js')
}

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
