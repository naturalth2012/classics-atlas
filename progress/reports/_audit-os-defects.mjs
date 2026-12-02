// OS 自审探针 2：门禁之间的互相矛盾、硬编码路径假设、范式契约是否被执行
import fs from 'node:fs'
import path from 'node:path'

const OS = 'D:/DeepSeekBook/OS'
const read = (p) => fs.readFileSync(path.join(OS, p), 'utf8')

console.log('=== 1. G6 与 G2 的字段矛盾 ===')
const contract = JSON.parse(read('contract-fields.json'))
const g6 = read('gates/g6-canon.mjs')
// G6 会对「canon 含底本」的任何记录要 edition
const contradicts = []
for (const [kind, spec] of Object.entries(contract)) {
  if (!spec.allow) continue
  if (!spec.allow.includes('edition')) contradicts.push(kind)
}
console.log('G6 可能索要 edition 但契约不允许的类别:', contradicts.join(', ') || '(无)')

console.log('\n=== 2. G9 是否硬编码 spoiler.js 位置 ===')
const g9 = read('gates/g9-spoiler-monotonic.mjs')
console.log('G9 找 spoiler.js 的方式:', g9.includes("path.join(dir, 'spoiler.js')") ? '硬编码根目录 ← 会误报' : '动态')

console.log('\n=== 3. 范式契约是否被执行 ===')
const paradigm = read('CONTRACT-paradigm.md')
const hasParadigmGate = /paradigm/i.test(read('gates/run.mjs'))
console.log('CONTRACT-paradigm.md 存在:', fs.existsSync(path.join(OS, 'CONTRACT-paradigm.md')))
console.log('有门禁检查「范式必需导出」:', hasParadigmGate ? 'maybe' : 'NO ← 契约只是文档，没有机器执行')

console.log('\n=== 4. V3 是否统计 progress/ ===')
const run = read('gates/run.mjs')
console.log('V3 引用 progress:', run.includes('PROGRESS_DIR') ? 'YES' : 'NO ← 文档增长的重灾区未被计入')

console.log('\n=== 5. G11 覆盖面 ===')
const g11 = read('gates/g11-claims.mjs')
console.log('G11 扫 README:', g11.includes("'README.md'"))
console.log('G11 扫 docs/DETAIL.md:', g11.includes('DETAIL') ? 'YES' : 'NO ← 中土 DETAIL 的真实漂移漏检')

console.log('\n=== 6. G12 覆盖面 ===')
const g12 = read('gates/g12-ui-locale.mjs')
console.log('G12 扫 client.js:', g12.includes("'client.js'"))
console.log('G12 扫 index.js（工具描述）:', g12.includes("'index.js'") ? 'YES' : 'NO')

console.log('\n=== 7. G7 是否假设 verified 字段被使用 ===')
const g7 = read('gates/g7-unverified.mjs')
console.log('G7 把缺省视为未核:', g7.includes('record.verified !== true') ? 'YES ← 三体无此字段 → 100% 未核' : 'NO')

console.log('\n=== 8. G10 是否 opt-in ===')
const g10 = read('gates/g10-denominator.mjs')
console.log('G10 需 facts.denominators 登记才生效:', g10.includes('if (!Array.isArray(entries) || entries.length === 0) continue') ? 'YES ← 未登记即静默跳过' : 'NO')
