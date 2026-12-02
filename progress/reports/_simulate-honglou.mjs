/**
 * 模拟审核：红楼梦（M3 关键闸门）会在当前 OS 上撞到什么。
 *
 * 构造一个「按 CONTRACT 正确填写、但带三处真实红学难点」的红楼梦 fixture：
 *   1. 多底本（脂评本 / 程甲本 / 程乙本）→ 测 G6 的多底本分支
 *   2. 续书层（程高续后 40 回）→ 测五类史源的「续书」是否有落点
 *   3. 版本冲突的真实内容（同一人物在不同底本里结局不同）
 *
 * 只读：fixture 建在系统临时目录，跑完即删。
 * 运行：node progress/reports/_simulate-honglou.mjs
 */
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { pathToFileURL } from 'node:url'
import { loadFacts, loadContract, formatIssue, countAll } from '../../OS/gates/lib/core.mjs'
import { renderClaims, upsertClaims } from '../../OS/gates/gen-claims.mjs'
import { cjkLiterals } from '../../OS/gates/g12-ui-locale.mjs'

const ROOT = path.resolve('.')
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jcp-honglou-'))
const DIR = path.join(TMP, 'honglou')
fs.cpSync(path.join(ROOT, 'plugins', '_template'), DIR, {
  recursive: true,
  filter: (src) => path.basename(src) !== 'TEMPLATE-VERSION',
})

const write = (rel, body) => fs.writeFileSync(path.join(DIR, 'data', rel), body, 'utf8')

// ── works.js：三个底本 + 一个续书 + 一个影视 ───────────────────
write('works.js', `export const WORKS = [
  { id: 'zhiyan', kind: '底本', title: '《石头记》（脂砚斋评本）', canon: ['底本'], edition: '脂评本（庚辰本）',
    summary: '八十回抄本系统，含脂批，是理解作者意图的第一手材料。', year: 1760, media: 'book' },
  { id: 'chengjia', kind: '底本', title: '《红楼梦》（程甲本）', canon: ['底本'], edition: '程甲本（1791）',
    summary: '首个一百二十回活字排印本，后四十回续书自此进入流通。', year: 1791, media: 'book' },
  { id: 'chengyi', kind: '底本', title: '《红楼梦》（程乙本）', canon: ['底本'], edition: '程乙本（1792）',
    summary: '程甲本的修订本，改动两万余字。', year: 1792, media: 'book' },
  { id: 'chenggao-xu', kind: '续书', title: '程高续后四十回', canon: ['续书'], edition: '程甲本卷八十一至一百二十',
    summary: '续作者不详（通行署名高鹗），结局与脂批提示的「狱神庙」「情榜」不合。', media: 'book' },
  { id: 'cctv1987', kind: '影视', title: '1987 版《红楼梦》', canon: ['影视'], year: 1987,
    summary: '后六集按脂批线索另写结局，与程高续不同。', media: 'tv' },
]
`)

// ── timeline.js：ERAS + EVENTS ────────────────────────────────
write('timeline.js', `export const ERAS = [
  { id: 'prologue', name: '前史', range: '第 1–5 回', desc: '顽石下凡、太虚幻境、判词', order: 1, canon: ['底本'] },
  { id: 'prosper', name: '盛', range: '第 6–63 回', desc: '大观园全盛', order: 2, canon: ['底本'] },
  { id: 'decline', name: '衰', range: '第 64–80 回', desc: '抄检大观园、晴雯之死', order: 3, canon: ['底本'] },
  { id: 'ending', name: '结局', range: '第 81–120 回', desc: '程高续：黛玉焚稿、宝玉出家', order: 4, canon: ['续书'] },
]

export const EVENTS = [
  { id: 'e-stone', era: 'prologue', year: '第 1 回', order: 1, title: '顽石下凡', canon: ['底本'], edition: '脂评本（庚辰本）',
    desc: '女娲补天所遗顽石，经茫茫大士渺渺真人携入红尘。', characters: ['baoyu'], works: ['zhiyan'], importance: 3, verified: true },
  { id: 'e-taixu', era: 'prologue', year: '第 5 回', order: 2, title: '贾宝玉神游太虚幻境', canon: ['底本'], edition: '脂评本（庚辰本）',
    desc: '见金陵十二钗判词与《红楼梦》十二支曲，全书命运的总纲。', characters: ['baoyu', 'qin-keqing'], works: ['zhiyan'], importance: 3, verified: true },
  { id: 'e-daiyu-burn', era: 'ending', year: '第 97 回', order: 3, title: '黛玉焚稿', canon: ['续书'], edition: '程甲本',
    desc: '黛玉得知宝玉娶宝钗，焚诗稿而亡。此节为程高续所写，脂批仅提示「泪尽而逝」。',
    characters: ['daiyu', 'baoyu'], works: ['chengjia', 'chenggao-xu'], importance: 3, verified: false },
]
`)

// ── lore.js：PLACES / ARTIFACTS / GLOSSARY / QUOTES ───────────
write('lore.js', `export const PLACES = [
  { id: 'daguanyuan', name: '大观园', region: '荣国府', type: '园', canon: ['底本'], edition: '脂评本（庚辰本）',
    summary: '省亲别墅，后为诸钗居所。', characters: ['baoyu', 'daiyu'], works: ['zhiyan'], verified: true },
]

export const ARTIFACTS = [
  { id: 'tongling-baoyu', name: '通灵宝玉', type: '玉佩', canon: ['底本'], edition: '脂评本（庚辰本）',
    summary: '顽石所化，宝玉落草时衔于口中。', owners: ['baoyu'], works: ['zhiyan'], verified: true },
]

export const GLOSSARY = [
  { id: 'panci', term: '判词', termEn: 'Fate Verse', category: '结构',
    canon: ['底本'], edition: '脂评本（庚辰本）',
    definition: '太虚幻境簿册上对每位女子的命运预言。',
    detail: '判词是否真的「预言」了人物命运，是红学核心争议之一：判词系统成于脂本，而程高续的结局与判词多处不合。',
    related: ['daiyu'], verified: false },
]

export const QUOTES = [
  { id: 'q-manzhi', text: '满纸荒唐言，一把辛酸泪。都云作者痴，谁解其中味？',
    speaker: 'narrator', context: '第 1 回卷首题诗', work: 'zhiyan', canon: ['底本'], edition: '脂评本（庚辰本）',
    verbatim: true, verified: true },
]
`)

// ── characters.js：FACTIONS + CHARACTERS ─────────────────────
write('characters.js', `export const FACTIONS = [
  { id: 'jia', name: '贾府', nameEn: 'Jia Household', color: '#8b3a3a', desc: '宁荣二府', canon: ['底本'] },
  { id: 'jinling', name: '金陵十二钗', nameEn: 'Twelve Beauties', color: '#a0522d', desc: '簿册所载十二女子', canon: ['底本'] },
  { id: 'servant', name: '仆役', nameEn: 'Servants', color: '#7a7a6a', desc: '府中下人', canon: ['底本'] },
]

export const RELATION_TYPES = ['family', 'friend', 'romance', 'mentor', 'conflict', 'ally', 'faction', 'fate', 'identity', 'servant', 'rival']

export const CHARACTERS = [
  { id: 'baoyu', name: '贾宝玉', nameEn: 'Jia Baoyu', faction: 'jia', factionLabel: '贾府', kind: '主角',
    canon: ['底本'], edition: '脂评本（庚辰本）',
    summary: '衔玉而生的公子，全书视角中心。',
    details: '脂本止于八十回，其结局依脂批提示为「悬崖撒手」，程高续写为出家。',
    relations: [
      { to: 'daiyu', type: 'romance', label: '木石前盟' },
      { to: 'baochai', type: 'romance', label: '金玉良缘' },
      { to: 'jia-mu', type: 'family', label: '祖母' },
    ],
    works: { zhiyan: '主角' }, firstWork: 'zhiyan', verified: true, tier: 3 },

  { id: 'daiyu', name: '林黛玉', nameEn: 'Lin Daiyu', faction: 'jinling', factionLabel: '金陵十二钗', kind: '主角',
    canon: ['底本'], edition: '脂评本（庚辰本）',
    summary: '绛珠仙草转世，以泪还债。',
    details: '判词「堪怜咏絮才」「玉带林中挂」。脂本中她尚未死；程高续写为焚稿而亡。',
    relations: [
      { to: 'baoyu', type: 'romance', label: '木石前盟' },
      { to: 'baochai', type: 'rival', label: '金玉良缘之对' },
    ],
    works: { zhiyan: '主角' }, firstWork: 'zhiyan', verified: true, tier: 3 },

  { id: 'baochai', name: '薛宝钗', nameEn: 'Xue Baochai', faction: 'jinling', factionLabel: '金陵十二钗', kind: '主角',
    canon: ['底本'], edition: '脂评本（庚辰本）',
    summary: '金锁持有者，与宝玉成「金玉良缘」。',
    details: '判词「金簪雪里埋」。程高续中她嫁给宝玉，脂批未明言其结局。',
    relations: [
      { to: 'baoyu', type: 'romance', label: '金玉良缘' },
      { to: 'daiyu', type: 'rival', label: '情敌' },
    ],
    works: { zhiyan: '主角' }, firstWork: 'zhiyan', verified: true, tier: 3 },

  { id: 'jia-mu', name: '贾母', nameEn: 'Dowager Jia', faction: 'jia', factionLabel: '贾府', kind: '核心',
    canon: ['底本'], edition: '脂评本（庚辰本）',
    summary: '荣国府最高长辈，宝玉的庇护者。',
    details: '全书权力结构的顶点。她一死，贾府立即分崩——这是脂本里最明确的因果之一。',
    relations: [{ to: 'baoyu', type: 'family', label: '祖孙' }],
    works: { zhiyan: '核心' }, firstWork: 'zhiyan', verified: true, tier: 3 },

  { id: 'qin-keqing', name: '秦可卿', nameEn: 'Qin Keqing', faction: 'jinling', factionLabel: '金陵十二钗', kind: '配角',
    canon: ['底本'], edition: '脂评本（庚辰本）',
    summary: '贾蓉之妻，最早死去的一位，葬礼极尽奢华。',
    details: '判词「情天情海幻情身」。其死因在脂本中有「淫丧天香楼」一节被删去的批语，是红学一大公案。',
    relations: [{ to: 'baoyu', type: 'fate', label: '太虚幻境引路人' }],
    works: { zhiyan: '配角' }, firstWork: 'zhiyan', verified: false, tier: 3 },
]
`)

// ── plot.js：PLOT + LEVELS + DIFFERENCES + THEMES ─────────────
write('plot.js', `export const PLOT = [
  { work: 'zhiyan', name: '《红楼梦》八十回主线', canon: ['底本'], verified: true,
    beats: [
      { id: 'b01', title: '顽石下凡', desc: '顽石入世。', era: 'prologue', characters: ['baoyu'], eventId: 'e-stone', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b02', title: '太虚幻境', desc: '判词总纲。', era: 'prologue', characters: ['baoyu'], eventId: 'e-taixu', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b03', title: '抄检大观园', desc: '盛极而衰的转折。', era: 'decline', characters: ['baoyu'], canon: ['底本'], verified: false, tier: 3 },
    ] },
]

export const LEVELS = []

export const DIFFERENCES = [
  { id: 'd-ending', topic: '两种结局：脂批提示 vs 程高续', topicEn: 'Two endings', media: '续书',
    canon: ['底本', '续书'], edition: '脂评本（庚辰本）',
    book: '脂批提示「狱神庙」「情榜」，宝玉「悬崖撒手」。',
    screen: '程高续：黛玉焚稿、宝玉出家、贾府复振。',
    impact: '结局差异决定全书立意：是彻底的悲剧，还是「兰桂齐芳」的折中。' },
]

export const THEMES = [
  { id: 't-panci', title: '判词是否真的预言了命运', titleEn: 'Do the fate verses predict?',
    canon: ['底本'], edition: '脂评本（庚辰本）', work: 'zhiyan',
    question: '判词是作者预设的结局，还是后人的附会？',
    summary: '判词系统成于脂本，若判词为真，则程高续的结局多处不合；若判词只是诗谶，则续书仍有空间。',
    sides: [
      { name: '判词为纲说', view: '判词与十二支曲是全书结构的总纲，作者已定结局。' },
      { name: '诗谶隐喻说', view: '判词是诗性的暗示，不必逐句坐实。' },
    ],
    related: ['daiyu'],
    discussion: '若判词只是诗谶，红学的探佚学就失去依据；若判词是纲，程高续就是系统性的改写。',
    verified: false },
]
`)

// ── 基线 + CLAIMS（用真实数据算）─────────────────────────────
const literals = cjkLiterals(fs.readFileSync(path.join(DIR, 'client.js'), 'utf8'))
fs.mkdirSync(path.join(DIR, 'baseline'), { recursive: true })
fs.writeFileSync(path.join(DIR, 'baseline', 'cjk-literals.txt'), literals.map((l) => l.value).join('\n') + '\n', 'utf8')

const facts = loadFacts()
const contract = loadContract()
const work = {
  id: 'honglou', name: '红楼梦', scope: 'enforce', dir: DIR,
  dataModules: ['data/index.js'], paradigm: 'relation-community',
  spoiler: { enabled: false, maxTier: 3 }, cjkBaseline: literals.length, proseNumbers: 'error',
}

const dataMod = await import(pathToFileURL(path.join(DIR, 'data/index.js')).href + `?t=${Date.now()}`)
const counts = countAll(dataMod)
fs.writeFileSync(
  path.join(DIR, 'README.md'),
  upsertClaims(fs.readFileSync(path.join(DIR, 'README.md'), 'utf8'), renderClaims(counts)),
  'utf8',
)

// ── 跑门禁 ────────────────────────────────────────────────────
const ctx = { facts, contract, works: [work], root: ROOT }
const GATES = [
  ['G1', './g1-template-drift.mjs'], ['G2', './g2-contract-fields.mjs'], ['G3', './g3-id-unique.mjs'],
  ['G4', './g4-references.mjs'], ['G5', './g5-core-circle.mjs'], ['G6', './g6-canon.mjs'],
  ['G7', './g7-unverified.mjs'], ['G8', './g8-panel-tool-parity.mjs'], ['G9', './g9-spoiler-monotonic.mjs'],
  ['G10', './g10-denominator.mjs'], ['G11', './g11-claims.mjs'], ['G12', './g12-ui-locale.mjs'],
  ['G13', './g13-paradigm.mjs'],
]

console.log('模拟：红楼梦（多底本 + 续书 + 版本冲突）在当前 OS 上的表现')
console.log('（fixture 按 CONTRACT 填写；若这里报错，先分清是 fixture 的错还是 OS 的错）\n')

const byRule = {}
for (const [id, rel] of GATES) {
  const mod = await import(pathToFileURL(path.join(ROOT, 'OS/gates', rel)).href)
  let results = []
  try {
    results = (await mod.run(ctx)) ?? []
  } catch (e) {
    results = [{ rule: id, where: '(crashed)', message: String(e?.message ?? e) }]
  }
  const errs = results.filter((r) => !r.advisory)
  byRule[id] = errs
  const first = errs[0] ? '← ' + (errs[0].message ?? '').slice(0, 40) : ''
  console.log(`${id.padEnd(4)} ${errs.length === 0 ? 'PASS' : 'FAIL'}  ${String(errs.length).padStart(3)} 条  ${first}`)
}

console.log('\n' + '='.repeat(76))
for (const [id, errs] of Object.entries(byRule)) {
  if (!errs.length) continue
  console.log(`\n--- ${id}（${errs.length}）`)
  for (const e of errs.slice(0, 6)) console.log('  ' + formatIssue(e))
}

fs.rmSync(TMP, { recursive: true, force: true })
