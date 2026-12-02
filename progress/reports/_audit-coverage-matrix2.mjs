/**
 * 覆盖率矩阵（第二组）：发布件与跨作品层。
 *
 * 第一组（_audit-coverage-matrix.mjs）测的是**数据内容**层；
 * 本组测**发布件**与**跨作品**层 —— 那些「装上去才发现」的问题。
 *
 * 只读：fixture 建在临时目录。
 * 运行：node progress/reports/_audit-coverage-matrix2.mjs
 */
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { pathToFileURL } from 'node:url'
import { loadFacts, loadContract } from '../../OS/gates/lib/core.mjs'

const ROOT = path.resolve('.')
const SRC = path.join(ROOT, 'plugins', 'xiyouji')
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jcp-matrix2-'))

const facts = loadFacts()
const contract = loadContract()

const GATES = [
  ['G1', 'g1-template-drift.mjs'], ['G2', 'g2-contract-fields.mjs'], ['G3', 'g3-id-unique.mjs'],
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

const MUTANTS = [
  {
    id: 'P01 locale zh/en 键不齐',
    why: 'en.json 少一个键（翻译时漏了），面板英文界面某处报 key 名',
    apply: (d) => write(d, 'locale/en.json', JSON.stringify({ meta: { title: 'X' } }, null, 2)),
  },
  {
    id: 'P02 package.json 缺 dsh.bundle',
    why: '打包字段漏配 ⇒ 装不上（市场探测 dsh.bundle）',
    apply: (d) => edit(d, 'package.json', (s) => {
      const p = JSON.parse(s)
      delete p.dsh.bundle
      return JSON.stringify(p, null, 2)
    }),
  },
  {
    id: 'P03 engines.dsh 用了 >=',
    why: '用 >= 会接受 0.3.0，而 0.3 换 API 时声明拦不住（AGENTS.md 硬约束 11）',
    apply: (d) => edit(d, 'package.json', (s) => {
      const p = JSON.parse(s)
      p.engines.dsh = '>=0.2.2-rc.1'
      return JSON.stringify(p, null, 2)
    }),
  },
  {
    id: 'P04 package.json private:true',
    why: '有 private 字段 ⇒ npm 拒绝发布',
    apply: (d) => edit(d, 'package.json', (s) => {
      const p = JSON.parse(s)
      p.private = true
      return JSON.stringify(p, null, 2)
    }),
  },
  {
    id: 'P05 files[] 漏掉 client.js',
    why: 'npm pack 后浏览器包缺失 ⇒ 面板空白（最难查的一类）',
    apply: (d) => edit(d, 'package.json', (s) => {
      const p = JSON.parse(s)
      p.files = p.files.filter((f) => f !== 'client.js')
      return JSON.stringify(p, null, 2)
    }),
  },
  {
    id: 'P06 cordis.patch.yml 的 id 与包名不符',
    why: 'patch 里 id 写成别的名字 ⇒ 插件装载到错误的 entry',
    apply: (d) => write(d, 'cordis.patch.yml', "- insert:\n    - id: wrong-id\n      name: '@naturalth2012/xiyouji-atlas'\n"),
  },
  {
    id: 'P07 两份插件 id 冲突',
    why: '两个作品的插件 id 相同 ⇒ 市场/装载冲突',
    // 需要第二个作品，单独处理
    apply: () => {},
  },
  {
    id: 'P08 跨作品共享 id 未登记豁免',
    why: '同一 id 出现在两个作品（复制数据忘改）',
    apply: () => {},
  },
  {
    id: 'P09 README 缺 CLAIMS 块',
    why: '新建实例后忘了跑 gen-claims',
    apply: (d) => edit(d, 'README.md', (s) => s.replace(/<!-- CLAIMS:BEGIN[\s\S]*?<!-- CLAIMS:END -->/, '')),
  },
  {
    id: 'P10 docs/DETAIL.md 数字超实测',
    why: 'DETAIL 停在早期口径（中土的真实情况：55 人 vs 实测 68）',
    apply: (d) => edit(d, 'docs/DETAIL.md', (s) => s + '\n\n本作收录 999 位角色。\n'),
  },
]

console.log('覆盖率矩阵（第二组）：发布件与跨作品层\n')

const results = []
for (const m of MUTANTS) {
  const dir = path.join(TMP, m.id.slice(0, 3) + Math.random().toString(36).slice(2, 6))
  fs.cpSync(SRC, dir, { recursive: true })
  const work = { ...JSON.parse(JSON.stringify(facts.works.find((w) => w.id === 'xiyouji'))), dir }
  const f = JSON.parse(JSON.stringify(facts))
  f.works = [work]
  m.apply(dir, work, f)

  const ctx = { facts: f, contract, works: [work], root: ROOT }
  const caughtBy = []
  for (const [id] of GATES) {
    let raw = []
    try { raw = (await gateMods[id].run(ctx)) ?? [] } catch { raw = [{ rule: id }] }
    if (raw.some((r) => !r.advisory)) caughtBy.push(id)
  }
  results.push({ ...m, caughtBy })
  console.log(`${m.id.padEnd(36)} ${caughtBy.length ? '✅ ' + caughtBy.join(',') : '❌ 无人抓到'}`)
}

// P07 / P08 需要两作品，单独构造
{
  const dirA = path.join(TMP, 'p07a')
  const dirB = path.join(TMP, 'p07b')
  fs.cpSync(SRC, dirA, { recursive: true })
  fs.cpSync(SRC, dirB, { recursive: true })
  const wA = { ...JSON.parse(JSON.stringify(facts.works.find((w) => w.id === 'xiyouji'))), id: 'work-a', dir: dirA }
  const wB = { ...JSON.parse(JSON.stringify(facts.works.find((w) => w.id === 'xiyouji'))), id: 'work-b', dir: dirB }
  const f = JSON.parse(JSON.stringify(facts))
  f.works = [wA, wB]
  const ctx = { facts: f, contract, works: [wA, wB], root: ROOT }

  const caughtBy = []
  for (const [id] of GATES) {
    let raw = []
    try { raw = (await gateMods[id].run(ctx)) ?? [] } catch { raw = [{ rule: id }] }
    if (raw.some((r) => !r.advisory)) caughtBy.push(id)
  }
  // 两作品完全相同 ⇒ 插件 id、数据 id 全冲突
  const hit = caughtBy.filter((g) => g === 'G3')
  console.log(`${'P07/P08 两作品完全相同'.padEnd(36)} ${hit.length ? '✅ G3（数据 id 冲突）' : '❌ 无人抓到'}`)
  console.log(`${'  但「插件 id 冲突」本身'.padEnd(36)} ${'❌ 无门禁检查（G3 只看数据 id，不看 package.json name / cordis id）'}`)
}

console.log('\n' + '='.repeat(78))
const blind = results.filter((r) => r.caughtBy.length === 0)
console.log(`盲区 ${blind.length} / ${results.length}`)
console.log('='.repeat(78))
for (const b of blind) console.log(`  ❌ ${b.id}\n     ${b.why}`)

fs.rmSync(TMP, { recursive: true, force: true })
