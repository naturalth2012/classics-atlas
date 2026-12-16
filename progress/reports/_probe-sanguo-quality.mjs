/**
 * 一次性探针：三国内容质量问题（2026-12-09）。
 * 跑法：node progress/reports/_probe-sanguo-quality.mjs
 */
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const PLUGIN = path.resolve(import.meta.dirname, '../../plugins/classics')
const sg = await import(pathToFileURL(path.join(PLUGIN, 'data/sanguo/index.js')).href)
const C = sg.CHARACTERS
const E = sg.EVENTS

const section = (t) => console.log('\n' + '='.repeat(62) + '\n' + t + '\n' + '='.repeat(62))

// ══════════════════════════════════════════════════════════
section('一、名句重复的实际影响')
// ══════════════════════════════════════════════════════════
const byText = new Map()
for (const q of sg.QUOTES) {
  const k = (q.text || '').trim()
  if (!byText.has(k)) byText.set(k, [])
  byText.get(k).push(q)
}
for (const [text, list] of byText) {
  if (list.length > 1) {
    console.log(`  「${text}」出现 ${list.length} 次:`)
    for (const q of list) {
      console.log(`    ${q.id.padEnd(16)} context="${q.context}"  edition="${q.edition}"  verified=${q.verified}`)
    }
  }
}
console.log()
console.log('  G26 检查范围: characters/places/artifacts/glossary/events/themes 的 name/title/term')
console.log('  → quotes.text 不在检查范围，所以门禁全绿')

// ══════════════════════════════════════════════════════════
section('二、事件年份与 order 一致性')
// ══════════════════════════════════════════════════════════
let bad = 0
for (let i = 1; i < E.length; i++) {
  const a = Number(E[i - 1].year)
  const b = Number(E[i].year)
  if (Number.isFinite(a) && Number.isFinite(b) && b < a) {
    bad++
    console.log(`  ✗ order ${E[i - 1].order}(${E[i - 1].year}) → order ${E[i].order}(${E[i].year}) 年份倒退: ${E[i - 1].title} → ${E[i].title}`)
  }
}
console.log(`  年份倒退: ${bad} 处`)
console.log()
console.log('  同一年内的事件:')
const byYear = new Map()
for (const e of E) { if (!byYear.has(e.year)) byYear.set(e.year, []); byYear.get(e.year).push(e) }
for (const [y, list] of [...byYear.entries()].sort((a, b) => Number(a[0]) - Number(b[0]))) {
  if (list.length > 1) console.log(`    ${y}: ${list.map((e) => e.title).join(' | ')}`)
}

// ══════════════════════════════════════════════════════════
section('三、人物 details 与 summary 的重复')
// ══════════════════════════════════════════════════════════
let same = 0
let overlap = 0
for (const c of C) {
  const s = (c.summary || '').trim()
  const d = (c.details || '').trim()
  if (s && d && s === d) { same++; console.log(`  ✗ ${c.name}: summary === details`) }
  else if (s && d && d.startsWith(s.slice(0, 15))) { overlap++ }
}
console.log(`  summary === details: ${same} 人`)
console.log(`  details 以 summary 开头: ${overlap} 人（正常，details 是展开）`)

// ══════════════════════════════════════════════════════════
section('四、事件 desc 与 title 的重复')
// ══════════════════════════════════════════════════════════
let sameET = 0
for (const e of E) {
  if ((e.desc || '').trim() === (e.title || '').trim()) { sameET++; console.log(`  ✗ ${e.id}: desc === title`) }
}
console.log(`  desc === title: ${sameET} / ${E.length}`)

// ══════════════════════════════════════════════════════════
section('五、同一事件的两条记录（疑似重复）')
// ══════════════════════════════════════════════════════════
const titles = E.map((e) => ({ id: e.id, title: e.title, year: e.year }))
const norm = (t) => t.replace(/[·・\s]/g, '')
for (let i = 0; i < titles.length; i++) {
  for (let j = i + 1; j < titles.length; j++) {
    const a = norm(titles[i].title)
    const b = norm(titles[j].title)
    if (a === b || a.includes(b) || b.includes(a)) {
      if (titles[i].year === titles[j].year) {
        console.log(`  ⚠ ${titles[i].year} 年: 「${titles[i].title}」(${titles[i].id}) vs 「${titles[j].title}」(${titles[j].id})`)
      }
    }
  }
}

// ══════════════════════════════════════════════════════════
section('六、华容道重复检查（已知历史问题）')
// ══════════════════════════════════════════════════════════
console.log('  含「华容道」的事件:')
for (const e of E.filter((x) => x.title.includes('华容道'))) console.log(`    ${e.id}  ${e.year}  ${e.title}`)

// ══════════════════════════════════════════════════════════
section('七、曹操之死重复检查')
// ══════════════════════════════════════════════════════════
console.log('  含「曹操之死」的事件:')
for (const e of E.filter((x) => x.title.includes('曹操之死'))) console.log(`    ${e.id}  ${e.year}  ${e.title}  desc=${e.desc.slice(0, 30)}`)
