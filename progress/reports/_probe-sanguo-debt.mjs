/**
 * 一次性探针：三国内容债细节（2026-12-09）。
 * 跑法：node progress/reports/_probe-sanguo-debt.mjs
 */
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const PLUGIN = path.resolve(import.meta.dirname, '../../plugins/classics')
const sg = await import(pathToFileURL(path.join(PLUGIN, 'data/sanguo/index.js')).href)
const hlm = await import(pathToFileURL(path.join(PLUGIN, 'data/hongloumeng/index.js')).href)

const section = (t) => console.log('\n' + '='.repeat(62) + '\n' + t + '\n' + '='.repeat(62))
const E = sg.EVENTS
const C = sg.CHARACTERS

// ══════════════════════════════════════════════════════════
section('一、cause 因果链完整性')
// ══════════════════════════════════════════════════════════
const ids = new Set(E.map((e) => e.id))
const withCause = E.filter((e) => e.cause)
console.log(`  有 cause: ${withCause.length} / ${E.length}`)
let dangling = 0
for (const e of withCause) {
  const ok = ids.has(e.cause)
  if (!ok) { dangling++; console.log(`  ✗ ${e.title} → cause="${e.cause}" 不存在`) }
}
console.log(`  悬空 cause: ${dangling}`)
console.log()
// 反向：谁被当作 cause
const causeTargets = new Set(withCause.map((e) => e.cause))
console.log(`  被引为「因」的事件: ${causeTargets.size}`)
console.log('  因果链:')
for (const e of withCause) {
  const src = E.find((x) => x.id === e.cause)
  console.log(`    ${src ? src.title : '?'}  →  ${e.title}`)
}
console.log()
console.log(`  无 cause 的事件: ${E.length - withCause.length} 个（${((E.length - withCause.length) / E.length * 100).toFixed(0)}%）`)

// ══════════════════════════════════════════════════════════
section('二、原文段落：实际覆盖')
// ══════════════════════════════════════════════════════════
console.log('  逐条:')
for (const p of sg.PASSAGES) {
  const ents = (p.entities || []).join(',')
  console.log(`    ${p.chapter.padEnd(8)} ${String(p.text.length).padStart(3)}字  verified=${String(p.verified).padEnd(5)} entities=[${ents}]`)
}
console.log()
const allEnt = new Set()
sg.PASSAGES.forEach((p) => (p.entities || []).forEach((e) => allEnt.add(e)))
console.log(`  覆盖实体 ${allEnt.size} 个: ${[...allEnt].join(', ')}`)
const unknownEnt = [...allEnt].filter((e) => !C.some((c) => c.id === e))
console.log(`  其中非人物 id: ${unknownEnt.length ? unknownEnt.join(', ') : '无'}`)
console.log()
console.log(`  verified=true ${sg.PASSAGES.filter((p) => p.verified === true).length} / ${sg.PASSAGES.length}`)
console.log('  未核的:', sg.PASSAGES.filter((p) => p.verified !== true).map((p) => p.chapter).join(', '))

// ══════════════════════════════════════════════════════════
section('三、议题：三国 vs 红楼 结构对照')
// ══════════════════════════════════════════════════════════
const cmp = (name, list) => {
  console.log(`  ${name} ${list.length} 条:`)
  for (const t of list) {
    const sides = (t.sides || []).length
    const vlen = (t.sides || []).map((s) => (s.view || '').length)
    console.log(`    ${t.title.padEnd(8)} ${sides}方  view=${vlen.join('/')}  summary=${(t.summary || '').length}  discussion=${(t.discussion || '').length}  related=${(t.relatedCharacters || t.relatedThemes || []).length}`)
  }
}
cmp('三国', sg.THEMES)
console.log()
cmp('红楼', hlm.THEMES || [])

// ══════════════════════════════════════════════════════════
section('四、名句：覆盖与分析价值')
// ══════════════════════════════════════════════════════════
console.log(`  共 ${sg.QUOTES.length} 条，覆盖 ${new Set(sg.QUOTES.map((q) => q.speaker)).size} 位说话人`)
for (const q of sg.QUOTES) {
  const sp = C.find((c) => c.id === q.speaker)
  console.log(`    「${q.text}」 — ${sp ? sp.name : q.speaker}  (${q.context || '无 context'})`)
}

// ══════════════════════════════════════════════════════════
section('五、史源差异：30 条清单与核实状态')
// ══════════════════════════════════════════════════════════
for (const d of sg.DIFFERENCES) {
  console.log(`    ${d.id.padEnd(18)} ${d.topic.padEnd(18)} verified=${d.verified === undefined ? '缺失' : d.verified}`)
}
console.log()
console.log(`  有 verified 字段: ${sg.DIFFERENCES.filter((d) => d.verified !== undefined).length} / ${sg.DIFFERENCES.length}`)

// ══════════════════════════════════════════════════════════
section('六、导读：三国 vs 红楼 步骤质量')
// ══════════════════════════════════════════════════════════
for (const [name, book] of [['三国', sg], ['红楼', hlm]]) {
  console.log(`  ${name}:`)
  for (const p of book.PATHS || []) {
    console.log(`    ${p.name} — ${p.blurb || '(无 blurb)'}`)
    for (const s of p.steps || []) {
      console.log(`      · ${s.label || s.work || '?'}  why=${(s.why || '').length}字`)
    }
  }
  console.log()
}

// ══════════════════════════════════════════════════════════
section('七、剧情弧：三国 4 弧 vs 红楼 4 弧')
// ══════════════════════════════════════════════════════════
for (const [name, book] of [['三国', sg], ['红楼', hlm]]) {
  const beats = (book.PLOT || []).reduce((n, p) => n + (p.beats || []).length, 0)
  console.log(`  ${name}: ${(book.PLOT || []).length} 弧 ${beats} beat`)
  for (const p of book.PLOT || []) {
    console.log(`    ${p.name}: ${(p.beats || []).length} beat`)
  }
}
