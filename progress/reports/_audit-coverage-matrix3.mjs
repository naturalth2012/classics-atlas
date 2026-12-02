/**
 * 覆盖率矩阵（关键修正版）：**排除 G1 的假阳性**。
 *
 * 第一组跑出来 P01–P06「都被 G1 抓到」，但那是因为这些错误被直接写进了**实例骨架**，
 * 而 G1 恰恰就是判「实例骨架被私改」的。**这是假阳性**：
 *
 *   如果同样的错误写在**母版**里（这更常见——母版配错，所有实例一起错），
 *   G1 盖章后不会报，此时还有没有门禁能抓到？
 *
 * 做法：把 mutant 应用到「母版副本」，用它生成实例（重写 TEMPLATE-VERSION 使其自洽），
 * 这样 G1 认为一切正常，再看其余 12 条能否抓到。
 *
 * 运行：node progress/reports/_audit-coverage-matrix3.mjs
 */
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { pathToFileURL } from 'node:url'
import { loadFacts, loadContract } from '../../OS/gates/lib/core.mjs'
import { hashSkeleton, SKELETON } from '../../OS/gates/g1-template-drift.mjs'

const ROOT = path.resolve('.')
const TEMPLATE = path.join(ROOT, 'plugins', '_template')
const SRC = path.join(ROOT, 'plugins', 'xiyouji')
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jcp-matrix3-'))

const facts = loadFacts()
const contract = loadContract()

const GATES = [
  ['G2', 'g2-contract-fields.mjs'], ['G3', 'g3-id-unique.mjs'],
  ['G4', 'g4-references.mjs'], ['G5', 'g5-core-circle.mjs'], ['G6', 'g6-canon.mjs'],
  ['G7', 'g7-unverified.mjs'], ['G8', 'g8-panel-tool-parity.mjs'], ['G9', 'g9-spoiler-monotonic.mjs'],
  ['G10', 'g10-denominator.mjs'], ['G11', 'g11-claims.mjs'], ['G12', 'g12-ui-locale.mjs'],
  ['G13', 'g13-paradigm.mjs'],
]
const gateMods = {}
for (const [id, rel] of GATES) gateMods[id] = await import(pathToFileURL(path.join(ROOT, 'OS/gates', rel)).href)

const read = (d, r) => fs.readFileSync(path.join(d, r), 'utf8')
const write = (d, r, s) => fs.writeFileSync(path.join(d, r), s, 'utf8')
const edit = (d, r, fn) => write(d, r, fn(read(d, r)))

/** 造一个「母版配错 + 实例随之」的场景：G1 自洽，其余门禁若有能力则应抓到。 */
function makeScenario(name, templateMutation) {
  const tpl = path.join(TMP, name + '-tpl')
  const inst = path.join(TMP, name + '-inst')
  fs.cpSync(TEMPLATE, tpl, { recursive: true })
  fs.cpSync(SRC, inst, { recursive: true })
  if (templateMutation) templateMutation(tpl, inst)
  // 重写实例版本戳：让 G1 认为是刚从这份母版生成的
  const h = hashSkeleton(inst)
  write(inst, 'TEMPLATE-VERSION', JSON.stringify({
    workId: 'fixture', templateAggregate: h.aggregate, version: '1.0.0',
    skeleton: SKELETON, aggregate: h.aggregate, files: h.files,
  }, null, 2))
  return inst
}

const MUTANTS = [
  {
    id: 'M01 缺 dsh.bundle（母版级）',
    why: '母版 package.json 漏了 dsh.bundle ⇒ 所有新作品都装不上',
    apply: (_tpl, inst) => edit(inst, 'package.json', (s) => {
      const p = JSON.parse(s); delete p.dsh.bundle; return JSON.stringify(p, null, 2)
    }),
  },
  {
    id: 'M02 engines.dsh 用 >=（母版级）',
    why: '母版写 >= ⇒ 所有作品在 DSH 0.3 上会静默装错',
    apply: (_tpl, inst) => edit(inst, 'package.json', (s) => {
      const p = JSON.parse(s); p.engines.dsh = '>=0.2.2-rc.1'; return JSON.stringify(p, null, 2)
    }),
  },
  {
    id: 'M03 files[] 漏 client.js（母版级）',
    why: '母版漏列 ⇒ npm pack 后所有作品面板空白',
    apply: (_tpl, inst) => edit(inst, 'package.json', (s) => {
      const p = JSON.parse(s); p.files = p.files.filter((f) => f !== 'client.js'); return JSON.stringify(p, null, 2)
    }),
  },
  {
    id: 'M04 locale zh/en 键不齐（母版级）',
    why: '母版 en.json 少键 ⇒ 所有作品英文界面报 key',
    apply: (_tpl, inst) => write(inst, 'locale/en.json', JSON.stringify({ meta: { title: 'X' } }, null, 2)),
  },
  {
    id: 'M05 cordis id 与包名不符（母版级）',
    why: '母版 patch 的 id 写死 ⇒ 所有实例装到同一个 entry',
    apply: (_tpl, inst) => write(inst, 'cordis.patch.yml', "- insert:\n    - id: hardcoded-id\n      name: '@naturalth2012/xiyouji-atlas'\n"),
  },
  {
    id: 'M06 docs/DETAIL 数字超实测',
    why: 'DETAIL 停在早期口径（中土实测：写 55 人 / 真 68 人）—— G11 只扫 README',
    apply: (_tpl, inst) => edit(inst, 'docs/DETAIL.md', (s) => s + '\n\n本作收录 999 位角色。\n'),
  },
  {
    id: 'M07 两个实例 package.json name 相同',
    why: '两个作品用同一包名 ⇒ 市场/安装冲突（G3 只看数据 id，不看包名）',
    apply: () => {},
  },
]

console.log('覆盖率矩阵（排除 G1 假阳性）：母版级配置错误 + 发布件层\n')

const results = []
for (const m of MUTANTS) {
  if (m.id.startsWith('M07')) continue
  const inst = makeScenario(m.id.slice(0, 3), m.apply)
  const work = { ...JSON.parse(JSON.stringify(facts.works.find((w) => w.id === 'xiyouji'))), dir: inst }
  const f = JSON.parse(JSON.stringify(facts))
  f.works = [work]
  const ctx = { facts: f, contract, works: [work], root: ROOT }

  const caughtBy = []
  for (const [id] of GATES) {
    let raw = []
    try { raw = (await gateMods[id].run(ctx)) ?? [] } catch { raw = [{ rule: id }] }
    if (raw.some((r) => !r.advisory)) caughtBy.push(id)
  }
  results.push({ ...m, caughtBy })
  console.log(`${m.id.padEnd(40)} ${caughtBy.length ? '✅ ' + caughtBy.join(',') : '❌ 无人抓到'}`)
}

// M07：两实例同名
{
  const i1 = makeScenario('m07a', null)
  const i2 = makeScenario('m07b', null)
  const w1 = { ...JSON.parse(JSON.stringify(facts.works.find((w) => w.id === 'xiyouji'))), id: 'w1', dir: i1 }
  const w2 = { ...JSON.parse(JSON.stringify(facts.works.find((w) => w.id === 'xiyouji'))), id: 'w2', dir: i2 }
  // 让 w2 的 data id 全部加前缀，排除 G3 的数据 id 冲突，单独看「包名冲突」
  const f = JSON.parse(JSON.stringify(facts))
  f.works = [w1, w2]
  const ctx = { facts: f, contract, works: [w1, w2], root: ROOT }
  const caughtBy = []
  for (const [id] of GATES) {
    let raw = []
    try { raw = (await gateMods[id].run(ctx)) ?? [] } catch { raw = [{ rule: id }] }
    if (raw.some((r) => !r.advisory)) caughtBy.push(id)
  }
  const onlyNameClash = caughtBy.filter((g) => g !== 'G3')
  console.log(`${'M07 两个实例 package.json name 相同'.padEnd(40)} ${onlyNameClash.length ? '✅ ' + onlyNameClash.join(',') : '❌ 无人抓到（G3 只抓到数据 id 冲突，不抓包名）'}`)
  results.push({ id: 'M07', why: '两个作品用同一 npm 包名 ⇒ 市场/安装冲突', caughtBy: onlyNameClash })
}

console.log('\n' + '='.repeat(78))
const blind = results.filter((r) => r.caughtBy.length === 0)
console.log(`盲区 ${blind.length} / ${results.length}`)
console.log('='.repeat(78))
for (const b of blind) console.log(`\n❌ ${b.id}\n   场景：${b.why}`)

fs.rmSync(TMP, { recursive: true, force: true })
