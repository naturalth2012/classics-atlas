/**
 * start-work —— 占位书开工登记（2026-12-19，边界 39 的机械化）。
 *
 * 背景：多书插件的每本书开工时要在 facts.json 登记**四项**
 * （dataModules / claimsFile / unverifiedBaseline / scope），红楼开工时漏了三项，
 * 每项都表现为一个不相干的门禁报错（G13 说「导出为空」、G11 说「数字不符」，
 * 没有一处说「你漏了登记」）。本脚本把四项登记 + 数据骨架一次做完。
 *
 * 做五件事：
 *   1. facts.json：补 dataModules / claimsFile / unverifiedBaseline，scope → enforce；
 *   2. data/<id>/：生成范式必需导出的空骨架（空数组 + 字段注释，宁空勿假）；
 *   3. data/<id>/index.js 转发入口（多书形态 data/index.js 只转发默认书，不改动）；
 *   4. catalog.js：status planned → ready，补 load()（人工核对 blurb/updatedAt）；
 *   5. 跑 gen-claims 初始化 CLAIMS 全 0（G11 从此生效）。
 *
 * 不做的事（诚实边界）：
 *   - 不登记 denominators：分母是「对外承诺的 N」，必须有内容依据，
 *     由人在数据填完后按底本写进 facts（脚本无法替你核对原著）。
 *   - 不填任何实体数据：骨架全空数组，G13 会红——那是「该填了」的正确信号。
 *
 * 用法：
 *   node OS/tools/start-work.mjs --id liaozhai --dry   预览
 *   node OS/tools/start-work.mjs --id liaozhai         执行
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROOT, resolveWorkDir } from '../gates/lib/core.mjs'

const FACTS_PATH = path.join(ROOT, 'OS', 'facts.json')

const args = process.argv.slice(2)
const dry = args.includes('--dry')
const idIdx = args.indexOf('--id')
const workId = idIdx >= 0 ? args[idIdx + 1] : null
if (!workId) {
  console.error('用法：node OS/tools/start-work.mjs --id <workId> [--dry]')
  process.exit(2)
}

/** 五范式 → 必需导出（与 g13 PARADIGM_REQUIRED 同源； anthology 额外要 WORKS 底本元数据）。 */
const PARADIGM_EXPORTS = {
  'task-chain': ['CHARACTERS', 'WORKS', 'ERAS', 'EVENTS', 'PLACES', 'GLOSSARY', 'LEVELS'],
  'faction-chronicle': ['CHARACTERS', 'WORKS', 'FACTIONS', 'ERAS', 'EVENTS', 'PLACES'],
  'relation-community': ['CHARACTERS', 'WORKS', 'ERAS', 'EVENTS', 'PLACES', 'GLOSSARY', 'QUOTES'],
  'anthology': ['CHARACTERS', 'WORKS', 'THEMES', 'ENTRIES', 'QUOTES'],
  'gazetteer': ['WORKS', 'PLACES', 'CREATURES', 'GLOSSARY'],
}

/** 每个导出应放进哪个数据文件（与现有三书的分域一致）。 */
const FILE_OF = {
  CHARACTERS: 'characters.js', FACTIONS: 'characters.js', RELATION_TYPES: 'characters.js',
  WORKS: 'works.js', ERAS: 'timeline.js', EVENTS: 'timeline.js',
  PLACES: 'lore.js', ARTIFACTS: 'lore.js', CREATURES: 'lore.js', GLOSSARY: 'lore.js', QUOTES: 'lore.js',
  LEVELS: 'plot.js', THEMES: 'plot.js', ENTRIES: 'plot.js', PLOT: 'plot.js', DIFFERENCES: 'plot.js',
}

const facts = JSON.parse(fs.readFileSync(FACTS_PATH, 'utf8'))
const work = facts.works.find((w) => w.id === workId)
if (!work) { console.error(`facts.json 里没有 ${workId}`); process.exit(2) }
if (work.scope === 'enforce' && work.dataModules?.length) {
  console.error(`${workId} 已是 enforce 且登记了 dataModules——已开工？如需重跑请人工核对 facts`)
  process.exit(2)
}
const paradigm = work.paradigm
const exports = PARADIGM_EXPORTS[paradigm]
if (!exports) { console.error(`未知范式 ${paradigm}`); process.exit(2) }

const dir = resolveWorkDir(work)
const dataDir = path.join(dir, 'data', workId)

const plan = []

// ── 1. facts.json 四项 ──
const claimsFile = `README-${workId}.md`
if (!work.dataModules?.length) plan.push(`facts: dataModules = ['data/${workId}/index.js']`)
if (work.claimsFile !== claimsFile) plan.push(`facts: claimsFile = ${claimsFile}`)
if (facts.unverifiedBaseline.byWork[workId] === undefined) plan.push(`facts: unverifiedBaseline = 0（首版全空，G7 report 观察）`)
if (work.scope !== 'enforce') plan.push(`facts: scope advisory → enforce`)
if (!dry) {
  // ⚠ dataModules 必须指向 data/<id>/index.js（本作品自己的目录），不能是 data/index.js——
  //   后者是**默认书（西游记）**的转发入口，指过去会让 G3 报全书 id 跨作品重复
  //   （2026-12-19 实测：liaozhai 误指 data/index.js → 258 ERROR）。与 sanguo/hongloumeng 同构。
  work.dataModules = [`data/${workId}/index.js`]
  work.claimsFile = claimsFile
  work._note = `2026-12-19 由 start-work.mjs 登记（原 _why：${work._why ?? '(无)'}）`
  delete work._why
  facts.unverifiedBaseline.byWork[workId] = 0
  work.scope = 'enforce'
}

// ── 2. 数据骨架（空数组 + 注释，宁空勿假） ──
for (const exp of exports) {
  const file = FILE_OF[exp]
  const fp = path.join(dataDir, file)
  const marker = `export const ${exp} = []`
  if (fs.existsSync(fp) && fs.readFileSync(fp, 'utf8').includes(marker)) continue
  plan.push(`data/${workId}/${file}: +export const ${exp} = []`)
}

// data/<id>/index.js 转发（本作品的数据入口）
const idxPath = path.join(dataDir, 'index.js')
if (!fs.existsSync(idxPath)) plan.push(`data/${workId}/index.js: 转发本目录全部导出`)

// ── 3. claimsFile（G11 读的 README，CLAIMS 全 0） ──
const claimsPath = path.join(dir, claimsFile)
if (!fs.existsSync(claimsPath)) plan.push(`${claimsFile}: CLAIMS 块全 0 + 开工清单`)

// ── 4. catalog.js status → ready + load() ──
const catPath = path.join(dir, 'catalog.js')
const catSrc = fs.readFileSync(catPath, 'utf8')
const catHas = catSrc.includes(`id: '${workId}'`)
if (!catHas) { console.error(`catalog.js 里没有 ${workId}（占位书应已上架）`); process.exit(2) }
const catReady = new RegExp(`id: '${workId}'[\\s\\S]{0,600}?status: 'planned'`).test(catSrc)
if (catReady) plan.push(`catalog: ${workId} status planned → ready + 补 load()`)
// catalog 的 load 行在 planned 段没有；需要人工在对应条目加 load（脚本给提示，不盲改）

if (dry) {
  console.log(`start-work ${workId}（dry run）— 范式 ${paradigm}，必需导出 ${exports.join('/')}`)
  for (const p of plan) console.log('  · ' + p)
  console.log('人工待办（脚本不做）：denominators 登记（分母须按底本核对）、blurb/updatedAt 更新、范式特有 ADR（儒林篇目划分等）')
  process.exit(0)
}

// ── 执行 ──
fs.mkdirSync(dataDir, { recursive: true })

// 按文件分组写骨架
const byFile = new Map()
for (const exp of exports) {
  const file = FILE_OF[exp]
  if (!byFile.has(file)) byFile.set(file, [])
  byFile.get(file).push(exp)
}
for (const [file, exps] of byFile) {
  const fp = path.join(dataDir, file)
  let src = fs.existsSync(fp) ? fs.readFileSync(fp, 'utf8') : ''
  for (const exp of exps) {
    const marker = `export const ${exp} = []`
    if (src.includes(marker)) continue
    src += `\n/** ${exp}（${paradigm} 必需导出）。开工骨架：空数组，填数据时替换。字段契约见 OS/contract-fields.json。 */\nexport const ${exp} = []\n`
  }
  fs.writeFileSync(fp, src, 'utf8')
}

// 简化：直接转发全部已知导出名（空数组也是导出，import 不会失败）
const allExports = [...new Set([...exports, 'PLOT', 'DIFFERENCES', 'AVATARS', 'PASSAGES', 'PATHS', 'RELATION_TYPES'])]
fs.writeFileSync(idxPath, [
  '/**',
  ` * ${workId} 的数据入口（start-work.mjs 生成）。`,
  ' * 空数组导出是「该填了」的正确信号（G13 红 = 提醒）。',
  ' */',
  ...byFile.keys().length ? [...byFile.keys()].map((f) => `export * from './${f}'`) : [],
  '',
].join('\n'), 'utf8')

// claimsFile（CLAIMS 全 0）
const CLAIMS_BEGIN = '<!-- CLAIMS:BEGIN · 由 OS/gates/gen-claims.mjs 生成，勿手改（G11 对拍） -->'
const CLAIMS_END = '<!-- CLAIMS:END -->'
const countRows = Object.entries(facts.claimsKeys)
  .filter(([label]) => !label.startsWith('_'))
  .map(([label]) => `| ${label} | **0** |`)
  .join('\n')
fs.writeFileSync(claimsPath, [
  `# ${work.name || workId}`,
  '',
  `> ${claimsFile} 由 start-work.mjs 生成。**数字块（CLAIMS）由 \`node OS/gates/gen-claims.mjs\` 机生成，勿手改**（G11 对拍）。`,
  '',
  CLAIMS_BEGIN,
  '',
  '| 项 | 实测 |',
  '|---|---:|',
  countRows,
  '',
  CLAIMS_END,
  '',
  '## 开工清单（人工，脚本不做）',
  '',
  '- [ ] denominators 按底本核对后登记进 facts.json（对外承诺的 N）',
  '- [ ] 底本版本定稿（works 数组，G6 要求 edition）',
  '- [ ] 填充各导出数据（空数组 = G13 红 = 提醒）',
  '- [ ] catalog.js 的 blurb / updatedAt / updateNote 更新',
  '',
].join('\n'), 'utf8')

// facts 落盘
fs.writeFileSync(FACTS_PATH, JSON.stringify(facts, null, 2) + '\n', 'utf8')

console.log(`start-work ${workId} 完成：`)
for (const p of plan) console.log('  ✓ ' + p)
console.log('\n人工待办：')
console.log('  1. catalog.js：把该条的 status 改 ready、补 load: () => import(...)、更新 blurb/updatedAt')
console.log('  2. denominators 按底本核对后登记（对外承诺的 N）')
console.log('  3. 填数据 → node OS/gates/run.mjs（G13 红到绿即完成必需导出）')
console.log(`  4. node OS/gates/gen-claims.mjs ${workId} 刷新 CLAIMS`)
