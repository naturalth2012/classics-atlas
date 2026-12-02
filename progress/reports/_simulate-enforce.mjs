/**
 * 模拟审核：把某个 advisory 作品临时当 enforce 跑一遍，看会产出什么。
 *
 * 用途：自审「如果我明天要收编三体/中土，OS 会拦住哪些真实缺陷」。
 * 只读，不改任何文件。
 *
 * 运行：node progress/reports/_simulate-enforce.mjs <workId>
 */
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadFacts, loadContract, formatIssue } from '../../OS/gates/lib/core.mjs'

const target = process.argv[2]
if (!target) {
  console.error('用法：node progress/reports/_simulate-enforce.mjs <workId>')
  process.exit(2)
}

const facts = loadFacts()
const contract = loadContract()
const work = (facts.works ?? []).find((w) => w.id === target)
if (!work) {
  console.error(`facts.json 里没有 ${target}`)
  process.exit(2)
}

// 模拟：把它当 enforce，且 proseNumbers 按原生作品设为 error
const promoted = { ...work, scope: 'enforce', proseNumbers: 'error' }
const ctx = { facts, contract, works: [promoted], root: path.resolve('.') }

const GATES = [
  ['G1', './g1-template-drift.mjs'],
  ['G2', './g2-contract-fields.mjs'],
  ['G3', './g3-id-unique.mjs'],
  ['G4', './g4-references.mjs'],
  ['G5', './g5-core-circle.mjs'],
  ['G6', './g6-canon.mjs'],
  ['G7', './g7-unverified.mjs'],
  ['G8', './g8-panel-tool-parity.mjs'],
  ['G9', './g9-spoiler-monotonic.mjs'],
  ['G10', './g10-denominator.mjs'],
  ['G11', './g11-claims.mjs'],
  ['G12', './g12-ui-locale.mjs'],
]

console.log(`模拟：${target} 由 advisory 提升为 enforce\n`)

const byRule = {}
for (const [id, rel] of GATES) {
  const mod = await import(pathToFileURL(path.resolve('OS/gates', rel)).href)
  let results = []
  try {
    const raw = await mod.run(ctx)
    // 去掉 advisory 标记（模拟 enforce 语义：不再降级）
    results = (raw ?? []).map((r) => ({ ...r, advisory: false }))
  } catch (error) {
    results = [{ rule: id, where: '(crashed)', message: String(error?.message ?? error) }]
  }
  const errs = results.filter((r) => !r.advisory)
  byRule[id] = errs
  console.log(`${id.padEnd(4)} ${errs.length === 0 ? 'PASS' : 'FAIL'}  ${String(errs.length).padStart(4)} 条`)
}

console.log('\n' + '='.repeat(76))
const total = Object.values(byRule).reduce((n, a) => n + a.length, 0)
console.log(`合计 ${total} 条会被拦下（若收编为 enforce）`)
console.log('='.repeat(76))

for (const [id, errs] of Object.entries(byRule)) {
  if (!errs.length) continue
  console.log(`\n--- ${id}（${errs.length}）`)
  const shown = errs.slice(0, 8)
  for (const e of shown) console.log('  ' + formatIssue(e))
  if (errs.length > shown.length) console.log(`  … 还有 ${errs.length - shown.length} 条`)
}

// 按「缺陷类型」归并，看是不是同一根因
console.log('\n' + '='.repeat(76))
console.log('根因归并（判断这些是同族还是独立缺陷）')
console.log('='.repeat(76))
const reasons = {
  'canon 口径不同（原著/电影/剧集 ≠ 五类）': (byRule.G6 ?? []).filter((e) => /canon/.test(e.where ?? '')).length,
  'canon 缺 edition（底本未标版本）': (byRule.G6 ?? []).filter((e) => /edition/.test(e.where ?? '')).length,
  'id 跨作品重复': (byRule.G3 ?? []).length,
  '契约字段未登记': (byRule.G2 ?? []).length,
  'UI 硬编码中文': (byRule.G12 ?? []).length,
  '面板有工具无': (byRule.G8 ?? []).length,
  '遮蔽单调性': (byRule.G9 ?? []).length,
  '文档数字漂移': (byRule.G11 ?? []).length,
  '未核率': (byRule.G7 ?? []).length,
  '母版漂移': (byRule.G1 ?? []).length,
}
for (const [k, v] of Object.entries(reasons)) {
  if (v) console.log(`  ${String(v).padStart(4)}  ${k}`)
}
