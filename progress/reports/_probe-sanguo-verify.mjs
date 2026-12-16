/**
 * 一次性探针：三国引文与重复事件的实质影响（2026-12-09）。
 * 跑法：node progress/reports/_probe-sanguo-verify.mjs
 */
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const PLUGIN = path.resolve(import.meta.dirname, '../../plugins/classics')
const sg = await import(pathToFileURL(path.join(PLUGIN, 'data/sanguo/index.js')).href)
const C = sg.CHARACTERS

const section = (t) => console.log('\n' + '='.repeat(62) + '\n' + t + '\n' + '='.repeat(62))

// ══════════════════════════════════════════════════════════
section('一、名句重复：渲染层会怎样')
// ══════════════════════════════════════════════════════════
console.log('  QUOTES 页会原样渲染 17 条，其中 3 条文本完全一样。')
console.log('  读者看到:')
for (const q of sg.QUOTES.filter((x) => ['q-ningjiao', 'q-ningjiao-2', 'q-chushi', 'q-jugong', 'q-jisheng', 'q-yishi'].includes(x.id))) {
  const sp = C.find((c) => c.id === q.speaker)
  console.log(`    「${q.text}」 — ${sp?.name} · ${q.context}`)
}
console.log()
console.log('  这三组是同一句话的两个版本（context 措辞不同），')
console.log('  但 text 一字不差 —— 界面上就是同一句出现两遍。')

// ══════════════════════════════════════════════════════════
section('二、重复事件：实质影响')
// ══════════════════════════════════════════════════════════
const pairs = [
  ['huarong-path', 'huarong-release'],
  ['cao-cao-death', 'cao-cao-funeral'],
]
for (const [a, b] of pairs) {
  const ea = sg.EVENTS.find((e) => e.id === a)
  const eb = sg.EVENTS.find((e) => e.id === b)
  console.log(`  ${a}: ${ea.title} (${ea.year})`)
  console.log(`    desc: ${ea.desc}`)
  console.log(`    importance: ${ea.importance}, characters: ${(ea.characters || []).length} 人`)
  console.log()
  console.log(`  ${b}: ${eb.title} (${eb.year})`)
  console.log(`    desc: ${eb.desc}`)
  console.log(`    importance: ${eb.importance}, characters: ${(eb.characters || []).length} 人`)
  console.log()
  console.log('  → 两段 desc 描述的是同一件事，时间线会显示两条')
  console.log()
}

// ══════════════════════════════════════════════════════════
section('三、原文段落：章节号是中文，无法排序')
// ══════════════════════════════════════════════════════════
const cnNum = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 百: 100 }
const parseCn = (s) => {
  const m = String(s).match(/第(.+?)回/)
  if (!m) return null
  const t = m[1]
  if (t === '一百二十') return 120
  if (t.startsWith('一百')) return 100 + (cnNum[t.slice(2)] || 0)
  if (t.length === 2 && t[0] === '十') return 10 + (cnNum[t[1]] || 0)
  if (t.length === 2 && t[1] === '十') return (cnNum[t[0]] || 0) * 10
  if (t.length === 3 && t[1] === '十') return (cnNum[t[0]] || 0) * 10 + (cnNum[t[2]] || 0)
  return cnNum[t] || null
}
const parsed = sg.PASSAGES.map((p) => ({ chapter: p.chapter, n: parseCn(p.chapter), order: p.order }))
console.log('  解析结果:')
for (const p of parsed) console.log(`    ${p.chapter.padEnd(8)} → 第 ${p.n} 回   order=${p.order}`)
const nums = parsed.map((p) => p.n).filter(Boolean)
console.log()
console.log(`  覆盖 ${nums.length} 个不同回目: ${[...new Set(nums)].sort((a, b) => a - b).join(', ')}`)
console.log(`  跨度 ${Math.min(...nums)}–${Math.max(...nums)} 回`)
console.log()
console.log('  回目分布:')
const buckets = { '1-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0, '101-120': 0 }
for (const n of nums) {
  if (n <= 20) buckets['1-20']++
  else if (n <= 40) buckets['21-40']++
  else if (n <= 60) buckets['41-60']++
  else if (n <= 80) buckets['61-80']++
  else if (n <= 100) buckets['81-100']++
  else buckets['101-120']++
}
for (const [k, v] of Object.entries(buckets)) console.log(`    ${k.padEnd(8)} ${'█'.repeat(v)} ${v}`)

// ══════════════════════════════════════════════════════════
section('四、原文段落：entities 与人物关联')
// ══════════════════════════════════════════════════════════
const entCount = new Map()
for (const p of sg.PASSAGES) for (const e of p.entities || []) entCount.set(e, (entCount.get(e) || 0) + 1)
console.log('  被引用的实体:')
for (const [id, n] of [...entCount.entries()].sort((a, b) => b[1] - a[1])) {
  const c = C.find((x) => x.id === id)
  console.log(`    ${(c?.name || id).padEnd(8)} ${n} 段`)
}
console.log()
console.log(`  120 位人物中，有原文段落支撑的: ${entCount.size} 人 (${((entCount.size / 120) * 100).toFixed(0)}%)`)
console.log(`  113 位人物没有任何原文引用 —— 他们的档案全靠 summary/details 二手转述`)

// ══════════════════════════════════════════════════════════
section('五、cause 链：形状检查')
// ══════════════════════════════════════════════════════════
const byId = new Map(sg.EVENTS.map((e) => [e.id, e]))
const children = new Map()
for (const e of sg.EVENTS) {
  if (!e.cause) continue
  if (!children.has(e.cause)) children.set(e.cause, [])
  children.get(e.cause).push(e)
}
console.log('  有后继的「因」:')
for (const [id, list] of children) {
  const src = byId.get(id)
  console.log(`    ${src.title} → ${list.map((e) => e.title).join(', ')}`)
}
console.log()
// 最长链
const chainLen = (id, depth = 0) => {
  const kids = children.get(id) || []
  if (!kids.length) return depth + 1
  return Math.max(...kids.map((k) => chainLen(k.id, depth + 1)))
}
const roots = sg.EVENTS.filter((e) => e.cause && !sg.EVENTS.some((x) => x.id === e.cause && false))
let maxChain = 0
let maxRoot = null
for (const e of sg.EVENTS) {
  if (!e.cause) continue
  // 找链的起点
  let cur = e
  const seen = new Set()
  while (cur.cause && byId.has(cur.cause) && !seen.has(cur.id)) { seen.add(cur.id); cur = byId.get(cur.cause) }
  const len = chainLen(cur.id)
  if (len > maxChain) { maxChain = len; maxRoot = cur.title }
}
console.log(`  最长因果链: ${maxChain} 环，起点「${maxRoot}」`)
console.log()
console.log('  覆盖的事件:', sg.EVENTS.filter((e) => e.cause).length + ' 个「果」')
console.log('  孤立事件（既无因也无果）:')
const withCause = new Set(sg.EVENTS.filter((e) => e.cause).map((e) => e.id))
const asCause = new Set(sg.EVENTS.filter((e) => e.cause).map((e) => e.cause))
const isolated = sg.EVENTS.filter((e) => !withCause.has(e.id) && !asCause.has(e.id))
console.log(`    ${isolated.length} / 60 (${((isolated.length / 60) * 100).toFixed(0)}%)`)
console.log('    ', isolated.slice(0, 20).map((e) => e.title).join('、'))
