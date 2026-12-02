// 自审探针 3：G10 opt-in 的风险是否被 G11 兜住？
// 场景：作品在 README 散文里写「81 难」，但没在 facts.denominators 登记。
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { pathToFileURL } from 'node:url'
import { loadFacts, loadContract, formatIssue, countAll } from '../../OS/gates/lib/core.mjs'
import { renderClaims, upsertClaims, CLAIMS_END } from '../../OS/gates/gen-claims.mjs'
import { cjkLiterals } from '../../OS/gates/g12-ui-locale.mjs'

const ROOT = path.resolve('.')
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jcp-g10skip-'))
const DIR = path.join(TMP, 'w')
fs.cpSync(path.join(ROOT, 'plugins', '_template'), DIR, {
  recursive: true,
  filter: (src) => path.basename(src) !== 'TEMPLATE-VERSION',
})

// 20 个关卡（模拟 xiyouji 现状）
const levels = Array.from({ length: 20 }, (_, i) =>
  `  { id: 'lv${String(i + 1).padStart(2, '0')}', order: ${i + 1}, title: '第${i + 1}难', canon: ['底本'], edition: '世德堂本', verified: true },`).join('\n')
fs.writeFileSync(path.join(DIR, 'data', 'plot.js'),
  `export const PLOT = []\nexport const LEVELS = [\n${levels}\n]\nexport const DIFFERENCES = []\nexport const THEMES = []\n`, 'utf8')

const literals = cjkLiterals(fs.readFileSync(path.join(DIR, 'client.js'), 'utf8'))
fs.mkdirSync(path.join(DIR, 'baseline'), { recursive: true })
fs.writeFileSync(path.join(DIR, 'baseline', 'cjk-literals.txt'), literals.map((l) => l.value).join('\n') + '\n', 'utf8')

const facts = loadFacts()
const contract = loadContract()
// ⚠ 关键：denominators 里**不登记**这个作品
const factsNoDenom = JSON.parse(JSON.stringify(facts))
factsNoDenom.denominators = {}

const work = {
  id: 'w', name: 'w', scope: 'enforce', dir: DIR, dataModules: ['data/index.js'],
  paradigm: 'task-chain', spoiler: { enabled: false, maxTier: 3 },
  cjkBaseline: literals.length, proseNumbers: 'error',
}
const counts = countAll(await import(pathToFileURL(path.join(DIR, 'data/index.js')).href + '?t=1'))
let readme = upsertClaims(fs.readFileSync(path.join(DIR, 'README.md'), 'utf8'), renderClaims(counts))
// 在 CLAIMS 块**之后**加散文宣称 81 难
readme = readme.replace(CLAIMS_END, CLAIMS_END + '\n\n本作完整收录 81 难。\n')
fs.writeFileSync(path.join(DIR, 'README.md'), readme, 'utf8')

const ctx = { facts: factsNoDenom, contract, works: [work], root: ROOT }
const g10 = await import(pathToFileURL(path.join(ROOT, 'OS/gates/g10-denominator.mjs')).href)
const g11 = await import(pathToFileURL(path.join(ROOT, 'OS/gates/g11-claims.mjs')).href)

const r10 = (await g10.run(ctx)).filter((r) => !r.advisory)
const r11 = (await g11.run(ctx)).filter((r) => !r.advisory)

console.log('场景：LEVELS 实际 20 条，README 散文写「完整收录 81 难」，facts.denominators 未登记\n')
console.log(`G10（分母可达性）: ${r10.length} 条 → ${r10.length === 0 ? 'PASS ← 静默跳过（opt-in 风险）' : 'FAIL'}`)
console.log(`G11（文档数字）  : ${r11.length} 条 → ${r11.length === 0 ? 'PASS ← 兜底也失败' : 'FAIL ← 被 G11 兜住了'}`)
for (const e of r11) console.log('   ' + formatIssue(e))

console.log('\n判定：' + (r10.length === 0 && r11.length > 0
  ? 'G10 的 opt-in 漏洞被 G11 的散文扫描兜住 —— 可接受，但应在文档里写明这条依赖。'
  : r10.length === 0 && r11.length === 0
    ? '⚠ 双重漏检：G10 跳过 + G11 未捕获 —— 必须在 OS 里修。'
    : '其他组合，需人工判读。'))

fs.rmSync(TMP, { recursive: true, force: true })
