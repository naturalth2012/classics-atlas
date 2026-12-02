/**
 * 覆盖率矩阵：把 13 类真实缺陷逐一注入一份「当前全绿」的实例，
 * 看**现有 13 条门禁里有没有任何一条能抓到**。
 *
 * 为什么要这个：单条门禁的 selftest 只能证明「它会抓自己那类缺陷」。
 * 要判断「OS 还缺什么」，得反过来问：**有哪些缺陷现在一条都抓不到**。
 *
 * 只读：每个 mutant 建在独立临时目录，跑完即删。
 * 运行：node progress/reports/_audit-coverage-matrix.mjs
 */
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { pathToFileURL } from 'node:url'
import { loadFacts, loadContract, countAll } from '../../OS/gates/lib/core.mjs'
import { renderClaims, upsertClaims } from '../../OS/gates/gen-claims.mjs'

const ROOT = path.resolve('.')
const SRC = path.join(ROOT, 'plugins', 'xiyouji')
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jcp-matrix-'))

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

const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8')
const write = (dir, rel, s) => fs.writeFileSync(path.join(dir, rel), s, 'utf8')
const edit = (dir, rel, fn) => write(dir, rel, fn(read(dir, rel)))

/** 缺陷清单：每条都是「真实项目里会发生」的错，不是臆想的。 */
const MUTANTS = [
  {
    id: 'D01 works[] 悬空引用',
    why: '事件引用一个不存在的底本 id（删了底本忘清引用）',
    apply: (d) => edit(d, 'data/timeline.js', (s) => s.replace("works: ['shidetang'], importance: 3", "works: ['no-such-work'], importance: 3")),
  },
  {
    id: 'D02 era 悬空引用',
    why: '事件的 era 指向不存在的纪元',
    apply: (d) => edit(d, 'data/timeline.js', (s) => s.replace("era: 'prologue'", "era: 'no-such-era'")),
  },
  {
    id: 'D03 faction 悬空引用',
    why: '人物的 faction 不在 FACTIONS 里（改阵营 id 后漏改人物）',
    apply: (d) => edit(d, 'data/characters.js', (s) => s.replace("faction: 'pilgrim'", "faction: 'no-such-faction'")),
  },
  {
    id: 'D04 relation type 越界',
    why: '关系类型写成枚举外的值（type 打错字）',
    apply: (d) => edit(d, 'data/characters.js', (s) => s.replace("type: 'servant'", "type: 'not-a-real-type'")),
  },
  {
    id: 'D05 必需字段缺失',
    why: '人物漏写 name（只写了 id）',
    apply: (d) => edit(d, 'data/characters.js', (s) => s.replace("name: '唐僧',", '')),
  },
  {
    id: 'D06 重复关系边',
    why: '同一对人重复登记两次（复制粘贴留痕）',
    apply: (d) => edit(d, 'data/characters.js', (s) => s.replace(
      "{ to: 'sun-wukong', type: 'servant', label: '大徒弟（紧箍所制）' },",
      "{ to: 'sun-wukong', type: 'servant', label: '大徒弟（紧箍所制）' },\n      { to: 'sun-wukong', type: 'servant', label: '大徒弟' },",
    )),
  },
  {
    id: 'D07 关卡 order 断裂',
    why: '关卡序号从 1..20 中间断了一号（增删关卡后没重排）',
    apply: (d) => edit(d, 'data/plot.js', (s) => s.replace("id: 'lv05', order: 5", "id: 'lv05', order: 99")),
  },
  {
    id: 'D08 importance 越界',
    why: 'importance 写成 9（约定 1–3）',
    apply: (d) => edit(d, 'data/timeline.js', (s) => s.replace('importance: 3, verified: true', 'importance: 9, verified: true')),
  },
  {
    id: 'D09 tier 越界',
    why: '遮蔽档位写成 9（约定 1–3）',
    apply: (d) => edit(d, 'data/characters.js', (s) => s.replace('verified: true, tier: 3', 'verified: true, tier: 9')),
  },
  {
    id: 'D10 工具描述硬编码中文',
    why: 'index.js 里加一句中文工具描述（G12 只扫 client.js）',
    apply: (d) => edit(d, 'index.js', (s) => s.replace("description: '全库检索", "description: '这是一个未登记的中文描述：全库检索")),
  },
  {
    id: 'D11 声明启用遮蔽但无 FIELD_SAFETY',
    why: 'facts 里打开 spoiler，但 spoiler.js 是空骨架（未填规则）',
    apply: (d, w) => { w.spoiler = { enabled: true, maxTier: 3 } },
  },
  {
    id: 'D12 分母未登记',
    why: '作品有 LEVELS 20 条，但 facts.denominators 没登记「81 难」',
    apply: (d, w, f) => { f.denominators = {} },
  },
  {
    id: 'D13 关系指向 silent 人物',
    why: '给 silent:true 的名录人物建了关系边（语义上不该有）',
    apply: (d) => {
      // 把猪八戒标成 silent，但唐僧仍指向他
      edit(d, 'data/characters.js', (s) => s.replace("id: 'zhu-bajie',", "id: 'zhu-bajie', silent: true,"))
    },
  },
]

console.log('覆盖率矩阵：13 类缺陷 × 13 条门禁')
console.log('（判读：某缺陷「一条都抓不到」= OS 的真实盲区）\n')

const results = []

for (const mutant of MUTANTS) {
  const dir = path.join(TMP, mutant.id.replace(/[^a-zA-Z0-9]/g, '_'))
  fs.cpSync(SRC, dir, { recursive: true })

  const work = {
    ...JSON.parse(JSON.stringify(facts.works.find((w) => w.id === 'xiyouji'))),
    dir,
  }
  const f = JSON.parse(JSON.stringify(facts))
  f.works = [work]

  mutant.apply(dir, work, f)

  // 同步 CLAIMS，避免 G11 因计数变化产生与本题无关的噪声
  try {
    const mod = await import(pathToFileURL(path.join(dir, 'data/index.js')).href + `?t=${Date.now()}${Math.random()}`)
    const counts = countAll(mod)
    const readmePath = path.join(dir, 'README.md')
    write(dir, 'README.md', upsertClaims(read(dir, 'README.md'), renderClaims(counts)))
  } catch { /* 数据坏了也会被某条门禁抓到，让 G11 兜底 */ }

  const ctx = { facts: f, contract, works: [work], root: ROOT }
  const caughtBy = []
  for (const [id] of GATES) {
    let raw = []
    try {
      raw = (await gateMods[id].run(ctx)) ?? []
    } catch (e) {
      raw = [{ rule: id, where: '(crashed)', message: String(e?.message ?? e) }]
    }
    if (raw.some((r) => !r.advisory)) caughtBy.push(id)
  }

  results.push({ id: mutant.id, why: mutant.why, caughtBy })
  const verdict = caughtBy.length === 0 ? '❌ 无人抓到' : `✅ ${caughtBy.join(',')}`
  console.log(`${mutant.id.padEnd(34)} ${verdict}`)
}

console.log('\n' + '='.repeat(78))
const blind = results.filter((r) => r.caughtBy.length === 0)
console.log(`盲区 ${blind.length} / ${results.length}`)
console.log('='.repeat(78))
for (const b of blind) {
  console.log(`\n❌ ${b.id}`)
  console.log(`   场景：${b.why}`)
}

fs.rmSync(TMP, { recursive: true, force: true })
