/**
 * 门禁总调度。
 *
 * 用法：
 *   node OS/gates/run.mjs               跑全部
 *   node OS/gates/run.mjs G4 G11        只跑指定门禁
 *   node OS/gates/run.mjs --work xiyouji  只跑某作品
 *   node OS/gates/run.mjs --verbose     连 PASS 也列
 *
 * 退出码：0 = 无 ERROR（WARN 不算失败）；1 = 有 ERROR。
 *
 * 设计要点：
 * - 一个门禁崩掉不影响其余十一个（异常转 issue）。
 * - scope=advisory 的作品，其 ERROR 降级为 WARN 且不影响退出码（决策 D4）。
 * - 末尾附带 V3（文档/代码体积比）与 V4（facts 数字可复算）两段自检。
 */
import path from 'node:path'
import fs from 'node:fs'
import { ROOT, OS_DIR, PROGRESS_DIR, loadFacts, loadContract, formatIssue, resolveWorkDir } from './lib/core.mjs'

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
  ['G13', './g13-paradigm.mjs'],
  ['G16', './g16-client-module.mjs'],
  ['G17', './g17-host-tool-shape.mjs'],
  ['G18', './g18-avatar-integrity.mjs'],
  ['G19', './g19-entity-resolution.mjs'],
  ['G20', './g20-client-route-parity.mjs'],
  ['G21', './g21-client-field-contract.mjs'],
  ['G22', './g22-paradigm-tools.mjs'],
  ['G23', './g23-outcome-contract.mjs'],
  ['G24', './g24-level-sequence.mjs'],
  ['G25', './g25-level-substance.mjs'],
  ['G26', './g26-duplicate-names.mjs'],
  ['G27', './g27-ui-interaction-floor.mjs'],
  ['G28', './g28-reference-semantics.mjs'],
  ['G29', './g29-data-loadable.mjs'],
  ['G30', './g30-paradigm-fit.mjs'],
]

function dirSize(dir, exts) {
  if (!fs.existsSync(dir)) return 0
  let total = 0
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) total += dirSize(full, exts)
    else if (!exts || exts.some((e) => entry.name.endsWith(e))) total += fs.statSync(full).size
  }
  return total
}

/**
 * V3：文档体积 vs 代码体积 —— 拆两条（自审 P2-1，2026-11-29）。
 *
 * 原来的单一 V3 只统计 `OS/*.md` + 实例 `docs/`，**把 progress/ 排除在外**。
 * 实测：OS 21 KB + 实例 1 KB / 代码 240 KB = 0.09；但 progress 有 107 KB 未计。
 * 若计入则 0.54，已超 0.5 上限 —— 也就是说旧口径等于**鼓励在 progress 里堆文档**。
 *
 * 拆成两条的理由：两类文档的性质不同。
 *   V3a（代码面）：契约与实现说明，其膨胀会让「文档替代执行体」。
 *   V3b（过程面）：ADR / 发布记录 / 日志，它们是必要的过程证据，但不是代码，
 *                  所以给一个独立的、更宽的额度（×1.0），**但必须有额度**。
 */
function checkDocRatio(facts) {
  const issues = []
  const codeMax = facts.limits?.docCodeRatioMax ?? 0.5
  const progressMax = facts.limits?.progressDocRatioMax ?? 1.0

  const codeBytes = dirSize(path.join(OS_DIR, 'gates'), ['.mjs'])
    + dirSize(path.join(ROOT, 'plugins'), ['.js', '.mjs'])
  if (codeBytes === 0) return { issues, note: 'V3 无代码，跳过' }

  // 代码面：OS 契约/宪法 + 实例 docs
  let codewardDocs = dirSize(OS_DIR, ['.md']) + fs.statSync(path.join(ROOT, 'README.md')).size + fs.statSync(path.join(ROOT, 'AGENTS.md')).size
  for (const work of facts.works ?? []) {
    if (work.scope !== 'enforce') continue
    const dir = resolveWorkDir(work)
    codewardDocs += dirSize(path.join(dir, 'docs'), ['.md']) + dirSize(dir, ['README.md'])
  }
  const ratioA = codewardDocs / codeBytes

  // 过程面：progress/
  const progressDocs = dirSize(PROGRESS_DIR, ['.md'])
  const ratioB = progressDocs / codeBytes

  if (ratioA > codeMax) {
    issues.push({
      rule: 'V3a', work: '(series)', where: 'OS+实例 docs',
      message: '代码面文档超限',
      expected: `≤ ${(codeBytes * codeMax / 1024).toFixed(0)}KB（代码 × ${codeMax}）`,
      actual: `${(codewardDocs / 1024).toFixed(0)}KB（比值 ${ratioA.toFixed(2)}）`,
      hint: '超限不是加文档，而是把可判定的搬进门禁、从文档删掉。',
    })
  }
  if (ratioB > progressMax) {
    issues.push({
      rule: 'V3b', work: '(series)', where: 'progress/',
      message: '过程记录超限',
      expected: `≤ ${(codeBytes * progressMax / 1024).toFixed(0)}KB（代码 × ${progressMax}）`,
      actual: `${(progressDocs / 1024).toFixed(0)}KB（比值 ${ratioB.toFixed(2)}）`,
      hint: '过程记录也该瘦身：合并已被取代的方案、把可判定的搬进门禁。',
    })
  }
  return {
    issues,
    note: `V3a 代码面 ${(codewardDocs / 1024).toFixed(0)}KB/${(codeBytes / 1024).toFixed(0)}KB = ${ratioA.toFixed(2)}（≤${codeMax}）｜V3b 过程面 ${(progressDocs / 1024).toFixed(0)}KB = ${ratioB.toFixed(2)}（≤${progressMax}）`,
  }
}

/** V4：facts.json 里的计数类数字必须能被复算（这里比对 cjkBaseline 与基线文件实测） */
async function checkFactsRecomputable(facts) {
  const issues = []
  for (const work of facts.works ?? []) {
    const dir = resolveWorkDir(work)
    const baselinePath = path.join(dir, 'baseline', 'cjk-literals.txt')
    if (!fs.existsSync(baselinePath)) continue
    const actual = fs.readFileSync(baselinePath, 'utf8').split('\n').filter((s) => s.trim()).length
    const declared = work.cjkBaseline
    if (typeof declared === 'number' && Math.abs(actual - declared) > 0) {
      issues.push({
        rule: 'V4',
        work: work.id,
        where: 'facts.cjkBaseline',
        message: '记录值与基线文件实测不符',
        expected: actual,
        actual: declared,
      })
    }
  }
  return issues
}

async function main() {
  const argv = process.argv.slice(2)
  const verbose = argv.includes('--verbose')
  const workFilter = argv.includes('--work') ? argv[argv.indexOf('--work') + 1] : null
  const only = argv.filter((a) => /^G\d+$/.test(a))

  const facts = loadFacts()
  const contract = loadContract()
  const works = (facts.works ?? []).filter((w) => !workFilter || w.id === workFilter)

  const ctx = { facts, contract, works, root: ROOT, resolveWorkDir }
  const scopeOf = Object.fromEntries(works.map((w) => [w.id, w.scope ?? 'enforce']))

  const allErrors = []
  const allWarnings = []
  /** advisory（外部参照件）的结果只做汇总，不逐条刷屏——它们是校准样本，不是待修项。 */
  const advisoryRollup = {}
  const table = []

  for (const [id, modPath] of GATES) {
    if (only.length && !only.includes(id)) continue
    let mod
    try {
      mod = await import(modPath)
    } catch (error) {
      allErrors.push({ rule: id, work: '(loader)', where: modPath, message: `无法载入：${error.message}` })
      table.push([id, 'LOADER-FAIL', 1, 0])
      continue
    }
    let results
    try {
      results = await mod.run(ctx)
    } catch (error) {
      results = [{ rule: id, work: '(gate crashed)', where: modPath, message: String(error?.message ?? error) }]
    }
    if (!Array.isArray(results)) results = []

    let errs = 0
    let warns = 0
    for (const item of results) {
      const scope = scopeOf[item.work] ?? 'enforce'
      if (scope === 'advisory') {
        advisoryRollup[item.work] ??= {}
        advisoryRollup[item.work][id] = (advisoryRollup[item.work][id] ?? 0) + 1
        continue
      }
      if (!item.advisory) {
        allErrors.push(item)
        errs += 1
      } else {
        allWarnings.push(item)
        warns += 1
      }
    }
    table.push([id, errs === 0 ? 'PASS' : 'FAIL', errs, warns])
  }

  // V3 / V4
  const v3 = checkDocRatio(facts)
  const v4 = await checkFactsRecomputable(facts)
  const v34 = [...v3.issues, ...v4]

  console.log('='.repeat(78))
  console.log('JCP 门禁报告')
  console.log('='.repeat(78))
  for (const [id, status, errs, warns] of table) {
    console.log(`  ${id.padEnd(4)} ${status.padEnd(6)} ERROR ${String(errs).padStart(3)}   WARN ${String(warns).padStart(3)}`)
  }
  console.log(`  ${'V3/V4'.padEnd(4)} ${((v34.length ? 'FAIL' : 'PASS')).padEnd(6)} ${v3.note}`)

  if (Object.keys(advisoryRollup).length) {
    console.log('\n' + '-'.repeat(78))
    console.log('advisory 外部参照件（校准样本，不影响退出码 — 决策 D4）')
    console.log('-'.repeat(78))
    for (const [work, perGate] of Object.entries(advisoryRollup)) {
      const detail = Object.entries(perGate).map(([g, n]) => `${g}×${n}`).join(' ')
      console.log(`  ${work.padEnd(22)} ${detail}`)
    }
    console.log('  说明：这些数字是「门禁在真实代码上抓到了什么」的实测记录，不是待修项。')
  }

  if (allErrors.length) {
    console.log('\n' + '-'.repeat(78))
    console.log(`ERROR（${allErrors.length}）`)
    console.log('-'.repeat(78))
    for (const item of allErrors) console.log('  ' + formatIssue(item))
  }

  if (allWarnings.length) {
    console.log('\n' + '-'.repeat(78))
    console.log(`WARN（${allWarnings.length}）${verbose ? '' : ' — 前 20 条，--verbose 看全部'}`)
    console.log('-'.repeat(78))
    const shown = verbose ? allWarnings : allWarnings.slice(0, 20)
    for (const item of shown) console.log('  ' + formatIssue(item))
    if (!verbose && allWarnings.length > shown.length) console.log(`  … 还有 ${allWarnings.length - shown.length} 条`)
  }

  console.log('\n' + '='.repeat(78))
  console.log(allErrors.length ? `结论：FAIL（${allErrors.length} 个 ERROR）` : '结论：PASS（无 ERROR）')
  console.log('='.repeat(78))
  process.exit(allErrors.length ? 1 : 0)
}

await main()
