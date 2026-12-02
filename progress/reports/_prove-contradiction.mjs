/**
 * 矛盾实证：G6 要求 edition，G2 禁止 edition —— 同一字段两条门禁互相矛盾。
 *
 * 只要有一条 eras/factions/plot/paths/avatars 记录的 canon 含「底本」且给了 edition，
 * 就会出现「G6 满意、G2 报错」或「G2 满意、G6 报错」，**不可能同时通过**。
 *
 * 这只在「多底本作品」上必然触发（单底本作品 G6 不索要 edition）。
 * 红楼梦正好是多底本 —— 也就是说 M3 闸门一开就会撞上。
 */
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { pathToFileURL } from 'node:url'
import { loadFacts, loadContract, formatIssue } from '../../OS/gates/lib/core.mjs'
import { renderClaims, upsertClaims } from '../../OS/gates/gen-claims.mjs'
import { cjkLiterals } from '../../OS/gates/g12-ui-locale.mjs'
import { countAll } from '../../OS/gates/lib/core.mjs'

const ROOT = path.resolve('.')
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jcp-contradiction-'))
const DIR = path.join(TMP, 'w')
fs.cpSync(path.join(ROOT, 'plugins', '_template'), DIR, {
  recursive: true,
  filter: (src) => path.basename(src) !== 'TEMPLATE-VERSION',
})
const write = (rel, body) => fs.writeFileSync(path.join(DIR, 'data', rel), body, 'utf8')

// 两个底本 → 触发 G6 的多底本分支
write('works.js', `export const WORKS = [
  { id: 'a', kind: '底本', title: '底本甲', canon: ['底本'], edition: '甲本' },
  { id: 'b', kind: '底本', title: '底本乙', canon: ['底本'], edition: '乙本' },
]
`)

// ERAS 带 edition（G6 满意，G2 会拒）
write('timeline.js', `export const ERAS = [
  { id: 'e1', name: '第一段', range: '1-10', desc: 'x', order: 1, canon: ['底本'], edition: '甲本' },
]
export const EVENTS = []
`)

write('characters.js', `export const FACTIONS = []
export const RELATION_TYPES = ['family']
export const CHARACTERS = []
`)
write('lore.js', `export const PLACES = []
export const ARTIFACTS = []
export const GLOSSARY = []
export const QUOTES = []
`)
write('plot.js', `export const PLOT = []
export const LEVELS = []
export const DIFFERENCES = []
export const THEMES = []
`)

const literals = cjkLiterals(fs.readFileSync(path.join(DIR, 'client.js'), 'utf8'))
fs.mkdirSync(path.join(DIR, 'baseline'), { recursive: true })
fs.writeFileSync(path.join(DIR, 'baseline', 'cjk-literals.txt'), literals.map((l) => l.value).join('\n') + '\n', 'utf8')

const facts = loadFacts()
const contract = loadContract()
const work = {
  id: 'w', name: 'w', scope: 'enforce', dir: DIR, dataModules: ['data/index.js'],
  paradigm: 'relation-community', spoiler: { enabled: false, maxTier: 3 },
  cjkBaseline: literals.length, proseNumbers: 'error',
}
const counts = countAll(await import(pathToFileURL(path.join(DIR, 'data/index.js')).href + '?t=1'))
fs.writeFileSync(path.join(DIR, 'README.md'), upsertClaims(fs.readFileSync(path.join(DIR, 'README.md'), 'utf8'), renderClaims(counts)), 'utf8')

const ctx = { facts, contract, works: [work], root: ROOT }
const g2 = await import(pathToFileURL(path.join(ROOT, 'OS/gates/g2-contract-fields.mjs')).href)
const g6 = await import(pathToFileURL(path.join(ROOT, 'OS/gates/g6-canon.mjs')).href)

const r2 = (await g2.run(ctx)).filter((r) => !r.advisory)
const r6 = (await g6.run(ctx)).filter((r) => !r.advisory)

console.log('=== 场景 A：ERAS 记录带 edition ===')
console.log(`G6（要求 edition）: ${r6.length} 条 → ${r6.length === 0 ? 'PASS ✅' : 'FAIL'}`)
console.log(`G2（禁止 edition）: ${r2.length} 条 → ${r2.length === 0 ? 'PASS' : 'FAIL ❌'}`)
for (const e of r2.slice(0, 3)) console.log('   ' + formatIssue(e))

// 场景 B：去掉 edition（必须用**另一个目录**，否则 Node 模块缓存会读到旧数据）
const DIR2 = path.join(TMP, 'w2')
fs.cpSync(DIR, DIR2, { recursive: true })
write2('timeline.js', `export const ERAS = [
  { id: 'e1', name: '第一段', range: '1-10', desc: 'x', order: 1, canon: ['底本'] },
]
export const EVENTS = []
`)
function write2(rel, body) { fs.writeFileSync(path.join(DIR2, 'data', rel), body, 'utf8') }

const work2 = { ...work, id: 'w2', dir: DIR2 }
const ctx2 = { facts, contract, works: [work2], root: ROOT }
const r2b = (await g2.run(ctx2)).filter((r) => !r.advisory)
const r6b = (await g6.run(ctx2)).filter((r) => !r.advisory)
console.log('\n=== 场景 B：ERAS 记录去掉 edition ===')
console.log(`G6（要求 edition）: ${r6b.length} 条 → ${r6b.length === 0 ? 'PASS' : 'FAIL ❌'}`)
console.log(`G2（禁止 edition）: ${r2b.length} 条 → ${r2b.length === 0 ? 'PASS ✅' : 'FAIL'}`)
for (const e of r6b.slice(0, 3)) console.log('   ' + formatIssue(e))

console.log('\n=== 判定 ===')
const bothPass = r2b.length === 0 && r6b.length === 0
if (bothPass) {
  console.log('✅ 已修复：场景 B（edition-free 类别不写 edition）同时通过 G2 与 G6。')
  console.log('   G6 现在只对 characters/events/places/artifacts/glossary/quotes/works/')
  console.log('   differences/themes/levels 这 10 个「有版本语义」的类别索要 edition；')
  console.log('   eras/factions/plot/paths/avatars 豁免（其史源继承自容器，不单独标版本）。')
} else {
  console.log('❌ 仍矛盾：两种写法都无法同时通过 G2 与 G6。')
}
console.log('\n历史记录（修复前）：')
console.log('  场景 A（写 edition）→ G6 PASS / G2 FAIL')
console.log('  场景 B（不写）      → G6 FAIL / G2 PASS')
console.log('  即「无论怎么写都过不了」—— 2026-11-29 自审 P0-1 发现并修复。')

fs.rmSync(TMP, { recursive: true, force: true })
