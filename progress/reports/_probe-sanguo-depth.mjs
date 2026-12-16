/**
 * 一次性探针：三国内容深度 vs 西游/红楼（2026-12-09）。
 * 跑法：node progress/reports/_probe-sanguo-depth.mjs
 */
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const PLUGIN = path.resolve(import.meta.dirname, '../../plugins/classics')
const load = async (id) => import(pathToFileURL(path.join(PLUGIN, `data/${id}/index.js`)).href)
const sg = await load('sanguo')
const xy = await load('xiyouji')
const hlm = await load('hongloumeng')

const section = (t) => console.log('\n' + '='.repeat(62) + '\n' + t + '\n' + '='.repeat(62))

const books = { 三国: sg, 西游: xy, 红楼: hlm }

// ══════════════════════════════════════════════════════════
section('一、三本书规模对照')
// ══════════════════════════════════════════════════════════
const rows = [
  ['人物', 'CHARACTERS'], ['事件', 'EVENTS'], ['地点', 'PLACES'], ['宝物', 'ARTIFACTS'],
  ['术语', 'GLOSSARY'], ['名句', 'QUOTES'], ['议题', 'THEMES'], ['史源差异', 'DIFFERENCES'],
  ['原文段落', 'PASSAGES'], ['剧情弧', 'PLOT'], ['关卡', 'LEVELS'], ['导读', 'PATHS'],
]
console.log('  ' + '项'.padEnd(10) + '三国'.padStart(8) + '西游'.padStart(8) + '红楼'.padStart(8))
for (const [label, key] of rows) {
  const cells = ['三国', '西游', '红楼'].map((b) => {
    const v = books[b][key]
    return Array.isArray(v) ? String(v.length).padStart(8) : '—'.padStart(8)
  })
  console.log('  ' + label.padEnd(10) + cells.join(''))
}
const rels = (b) => b.CHARACTERS.reduce((n, c) => n + (c.relations || []).length, 0)
console.log('  ' + '关系边'.padEnd(10) + ['三国', '西游', '红楼'].map((b) => String(rels(books[b])).padStart(8)).join(''))

// ══════════════════════════════════════════════════════════
section('二、人物事件覆盖率对照')
// ══════════════════════════════════════════════════════════
for (const [name, b] of Object.entries(books)) {
  const inEv = new Set()
  for (const e of b.EVENTS || []) for (const c of e.characters || []) inEv.add(c)
  const n = b.CHARACTERS.length
  console.log(`  ${name.padEnd(4)} ${String(inEv.size).padStart(3)} / ${String(n).padStart(3)}  覆盖 ${((inEv.size / n) * 100).toFixed(0)}%`)
}

// ══════════════════════════════════════════════════════════
section('三、三国：新增 cause 字段使用情况')
// ══════════════════════════════════════════════════════════
const withCause = sg.EVENTS.filter((e) => e.cause)
console.log(`  有 cause: ${withCause.length} / ${sg.EVENTS.length}`)
if (withCause.length) {
  console.log('  例:')
  for (const e of withCause.slice(0, 6)) console.log(`    ${e.year} ${e.title}  cause="${e.cause}"`)
}

// ══════════════════════════════════════════════════════════
section('四、三国：原文段落章节分布')
// ══════════════════════════════════════════════════════════
const chs = sg.PASSAGES.map((p) => p.chapter)
console.log('  章节:', chs.join(', '))
const nums = chs.map((c) => { const m = String(c).match(/(\d+)/); return m ? Number(m[1]) : null }).filter(Boolean)
console.log('  回目范围:', Math.min(...nums), '–', Math.max(...nums), '（共 120 回）')
console.log('  覆盖回数:', nums.length, '/ 120', `(${((nums.length / 120) * 100).toFixed(0)}%)`)
console.log('  平均文本长度:', Math.round(sg.PASSAGES.reduce((n, p) => n + (p.text || '').length, 0) / sg.PASSAGES.length), '字')
console.log()
console.log('  对照:')
for (const [name, b] of Object.entries(books)) {
  const ps = b.PASSAGES || []
  if (!ps.length) { console.log(`    ${name}: 无`); continue }
  const v = ps.filter((p) => p.verified === true).length
  const ents = new Set()
  ps.forEach((p) => (p.entities || []).forEach((e) => ents.add(e)))
  console.log(`    ${name.padEnd(4)} ${String(ps.length).padStart(2)} 段  已核 ${String(v).padStart(2)}  覆盖人物 ${String(ents.size).padStart(3)} / ${b.CHARACTERS.length}`)
}

// ══════════════════════════════════════════════════════════
section('五、三国：剧情弧 vs 事件总量')
// ══════════════════════════════════════════════════════════
const beats = sg.PLOT.reduce((n, p) => n + (p.beats || []).length, 0)
const beatEventIds = new Set(sg.PLOT.flatMap((p) => (p.beats || []).map((b) => b.eventId)))
console.log(`  beat 总数 ${beats}，覆盖事件 ${beatEventIds.size} / ${sg.EVENTS.length} (${((beatEventIds.size / sg.EVENTS.length) * 100).toFixed(0)}%)`)
console.log('  未被任何剧情弧收录的重要事件（importance>=4）:')
const uncovered = sg.EVENTS.filter((e) => !beatEventIds.has(e.id) && (e.importance || 0) >= 4)
for (const e of uncovered) console.log(`    ${e.year} ${e.title} (imp ${e.importance})`)

// ══════════════════════════════════════════════════════════
section('六、三国：议题深度')
// ══════════════════════════════════════════════════════════
for (const t of sg.THEMES) {
  const sideLen = (t.sides || []).map((s) => (s.view || '').length)
  console.log(`  ${t.title}: ${(t.sides || []).length} 方  view 长度 ${sideLen.join('/')}  discussion ${(t.discussion || '').length} 字`)
}
console.log()
console.log('  对照红楼议题:')
for (const t of hlm.THEMES || []) {
  const sideLen = (t.sides || []).map((s) => (s.view || '').length)
  console.log(`    ${t.title}: ${(t.sides || []).length} 方  view ${sideLen.join('/')}  discussion ${(t.discussion || '').length} 字`)
}

// ══════════════════════════════════════════════════════════
section('七、三国：史源差异质量')
// ══════════════════════════════════════════════════════════
const diffLen = sg.DIFFERENCES.map((x) => ((x.versionA || '').length + (x.versionB || '').length))
console.log('  versionA+B 平均长度:', Math.round(diffLen.reduce((a, b) => a + b, 0) / diffLen.length), '字')
console.log('  最短:', Math.min(...diffLen), ' 最长:', Math.max(...diffLen))
console.log('  有 impact:', sg.DIFFERENCES.filter((x) => x.impact).length)
console.log('  verified 字段:', sg.DIFFERENCES.filter((x) => x.verified !== undefined).length, '/', sg.DIFFERENCES.length)
console.log()
console.log('  对照红楼 differences:')
const hd = hlm.DIFFERENCES || []
console.log(`    红楼 ${hd.length} 条, 有 verified ${hd.filter((x) => x.verified !== undefined).length}`)

// ══════════════════════════════════════════════════════════
section('八、三国：名句分布')
// ══════════════════════════════════════════════════════════
console.log(`  名句 ${sg.QUOTES.length} 条，覆盖说话人 ${new Set(sg.QUOTES.map((q) => q.speaker)).size} 人`)
const byWork = sg.QUOTES.reduce((a, q) => { a[q.work] = (a[q.work] || 0) + 1; return a }, {})
console.log('  按作品:', JSON.stringify(byWork))
console.log('  名句长度:', Math.round(sg.QUOTES.reduce((n, q) => n + (q.text || '').length, 0) / sg.QUOTES.length), '字')

// ══════════════════════════════════════════════════════════
section('九、三国：导读 vs 其他书')
// ══════════════════════════════════════════════════════════
for (const [name, b] of Object.entries(books)) {
  const ps = b.PATHS || []
  console.log(`  ${name}: ${ps.length} 条路径  ${ps.map((p) => p.name + '(' + (p.steps || []).length + ')').join(', ') || '无'}`)
}
