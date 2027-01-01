/**
 * 门禁自证（V1）：每条门禁都必须证明「该过的过，该炸的炸」。
 *
 * 为什么必须有这个文件：**没有 mutant 的门禁只是装饰**。
 * 一条永远返回 [] 的规则看起来同样「通过」，但它对缺陷毫无感觉。
 *
 * 做法：每条门禁跑 golden 与 mutant 两次。
 *   golden —— 干净 fixture，必须 0 ERROR
 *   mutant —— 注入一处真实缺陷，必须 ≥1 ERROR
 *
 * fixture 来源有两种：
 *   - `plugins/classics`（真实实例）：只用于 G1（它需要真实的版本戳）与 G8（需要完整的 index.js 结构）
 *   - `plugins/_template`（空母版）：其余门禁用它，因为**空数据能让缺陷不被稀释**
 *     ——早期版本用真实实例做 fixture，G7 的 mutant（2 条全未核）被实例里上百条
 *     verified 记录摊薄到 28%，未达 35% 基线，于是「注入缺陷」反而通过了。
 *
 * 运行：node OS/gates/selftest.mjs [-v]
 */
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { ROOT, TEMPLATE_DIR, loadFacts, loadContract } from './lib/core.mjs'
import { countAll } from './lib/core.mjs'
import { renderClaims, upsertClaims } from './gen-claims.mjs'
import { cjkLiterals } from './g12-ui-locale.mjs'

const VERBOSE = process.argv.includes('-v')
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jcp-selftest-'))

const facts = loadFacts()
const contract = loadContract()
const REAL = path.join(ROOT, 'plugins', 'classics')
const TEMPLATE = TEMPLATE_DIR

let pass = 0
const fails = []

function rmDir(dir) { if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true }) }

/** 从母版复制一份空实例（跳过母版版本戳，实例自己不需要它来跑数据类门禁）。 */
function makeMinimal(name, inject) {
  const dir = path.join(TMP, name)
  rmDir(dir)
  fs.cpSync(TEMPLATE, dir, {
    recursive: true,
    filter: (src) => path.basename(src) !== 'TEMPLATE-VERSION',
  })
  // ⚠ 2026-12-02 集合化：母版的数据在 data/_book/，而 fixture 直接写
  // data/characters.js 这类同目录文件。把 _book/ 摊平到 data/ 并重写入口，
  // 否则所有 mutant 都会因为数据根本没被载入而「恒不失败」——那是 fixture 缺陷。
  const bookDir = path.join(dir, 'data', '_book')
  if (fs.existsSync(bookDir)) {
    for (const f of fs.readdirSync(bookDir)) {
      fs.renameSync(path.join(bookDir, f), path.join(dir, 'data', f))
    }
    fs.rmdirSync(bookDir)
  }
  const dataIdx = path.join(dir, 'data', 'index.js')
  fs.writeFileSync(dataIdx, [
    'export * from "./characters.js"',
    'export * from "./works.js"',
    'export * from "./timeline.js"',
    'export * from "./lore.js"',
    'export * from "./plot.js"',
    '',
  ].join('\n'), 'utf8')

  // ⚠ 2026-12-03：catalog.js 用**静态路径** `./data/__WORK_SLUG__/index.js`。
  //   上面把 _book/ 摊平到了 data/，但 catalog 仍指向 data/<slug>/ →
  //   所有路由都返回 ERR_MODULE_NOT_FOUND → G21 拿不到任何响应 →
  //   okCount=0 → 静默跳过 → mutant 永不失败。
  //   （这是「fixture 缺陷伪装成门禁通过」的第四次出现。）
  //   修法：同时建 data/<slug>/ 目录并指向同一份数据。
  const catalogPath = path.join(dir, 'catalog.js')
  if (fs.existsSync(catalogPath)) {
    const catSrc = fs.readFileSync(catalogPath, 'utf8')
    const slug = catSrc.match(/id:\s*'([^']+)'/)?.[1]
    const loadPath = catSrc.match(/import\('\.\/data\/([^/]+)\/index\.js'\)/)?.[1]
    for (const sub of [slug, loadPath].filter(Boolean)) {
      const subDir = path.join(dir, 'data', sub)
      if (!fs.existsSync(subDir)) {
        fs.mkdirSync(subDir, { recursive: true })
        // 只写一个转发入口，避免复制两份数据造成不一致
        fs.writeFileSync(path.join(subDir, 'index.js'), 'export * from "../index.js"\n')
      }
    }
  }
  // ⚠ 顺序要紧：基线必须在 inject **之前**生成。
  // 若反过来，mutant 注入的中文字面量会被写进基线，于是「新增硬编码」变成「基线内」，
  // G12 的 mutant 就永远通过了 —— 这正是自测自己要防的那类退化。
  seedBaseline(dir)
  if (inject) inject(dir)
  syncClaims(dir)
  return dir
}

/**
 * 生成 G12 基线。真实实例由 OS/tools/new-work.mjs 做这件事；
 * 自测的 fixture 也必须做，否则 G12 的 golden 会因「基线是空的」而误报——
 * 那是 fixture 的缺陷，不是被测代码的缺陷。
 */
function seedBaseline(dir) {
  const clientPath = path.join(dir, 'client.js')
  if (!fs.existsSync(clientPath)) return
  const literals = cjkLiterals(fs.readFileSync(clientPath, 'utf8'))
  const baselineDir = path.join(dir, 'baseline')
  fs.mkdirSync(baselineDir, { recursive: true })
  fs.writeFileSync(path.join(baselineDir, 'cjk-literals.txt'), literals.map((l) => l.value).join('\n') + (literals.length ? '\n' : ''), 'utf8')
}

/** 从真实实例复制（保留 TEMPLATE-VERSION 与完整骨架）。 */
function makeReal(name, inject) {
  const dir = path.join(TMP, name)
  rmDir(dir)
  fs.cpSync(REAL, dir, { recursive: true })
  if (inject) inject(dir)
  syncClaims(dir)
  return dir
}

function syncClaims(dir) {
  const readme = path.join(dir, 'README.md')
  if (!fs.existsSync(readme)) return
  const dataUrl = 'file:///' + path.join(dir, 'data', 'index.js').replace(/\\/g, '/')
  // 顶层 await 不可用（这是同步函数），改用已加载数据的近似：读空数据时用 0
  const counts = { characters: 0, relations: 0, events: 0, places: 0, artifacts: 0, tech: 0, glossary: 0, quotes: 0, works: 0, eras: 0, levels: 0, themes: 0, differences: 0, avatars: 0 }
  fs.writeFileSync(readme, upsertClaims(fs.readFileSync(readme, 'utf8'), renderClaims(counts)), 'utf8')
}

/** 按 fixture 的真实数据重算 CLAIMS（异步版本，供需要精确计数的用例调用）。 */
async function syncClaimsAsync(dir) {
  const readme = path.join(dir, 'README.md')
  if (!fs.existsSync(readme)) return
  const mod = await import('file:///' + path.join(dir, 'data', 'index.js').replace(/\\/g, '/') + `?t=${Date.now()}`)
  const counts = countAll(mod)
  fs.writeFileSync(readme, upsertClaims(fs.readFileSync(readme, 'utf8'), renderClaims(counts)), 'utf8')
}

/**
 * fixture 的 ctx。`cjkBaseline` 必须与 fixture 实际的基线文件条目数一致，
 * 否则 G12 会因「基线条目数高于 facts 记录值」误报——那是 fixture 的缺陷，
 * 不是被测代码的缺陷（2026-11-29 踩过：模板文案改走 t() 后基线从 10 降到 12→10，
 * 硬编码的 10 与实测不符）。
 */
function ctxFor(dir, overrides = {}) {
  const baselinePath = path.join(dir, 'baseline', 'cjk-literals.txt')
  const actualBaseline = fs.existsSync(baselinePath)
    ? fs.readFileSync(baselinePath, 'utf8').split('\n').filter((s) => s.trim()).length
    : 0
  const work = {
    id: 'fixture',
    name: 'fixture',
    scope: 'enforce',
    dir,
    dataModules: ['data/index.js'],
    paradigm: 'task-chain',
    spoiler: { enabled: true, maxTier: 3 },
    cjkBaseline: actualBaseline,
    proseNumbers: 'error',
    ...overrides,
  }
  const f = JSON.parse(JSON.stringify(facts))
  f.works = [work]
  f.unverifiedBaseline = { mode: 'enforce', byWork: { fixture: 0.35 } }
  f.denominators = {}
  return { facts: f, contract, works: [work], root: ROOT }
}

async function check(gateName, label, run, ctx, expectError) {
  let results
  try {
    results = await run(ctx)
  } catch (error) {
    fails.push(`${gateName}/${label} 崩溃：${error.message}`)
    return
  }
  const errors = (results ?? []).filter((i) => !i.advisory)
  const ok = expectError ? errors.length > 0 : errors.length === 0
  if (ok) {
    pass += 1
    if (VERBOSE) console.log(`  ok   ${gateName}/${label}（${errors.length} error）`)
  } else {
    fails.push(`${gateName}/${label} 期望 ${expectError ? '≥1' : '0'} 个 ERROR，实得 ${errors.length}${errors[0] ? ` — ${errors[0].message ?? ''}` : ''}`)
  }
}

function editFile(dir, rel, fn) {
  const p = path.join(dir, rel)
  fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8')), 'utf8')
}
function writeData(dir, rel, content) { fs.writeFileSync(path.join(dir, rel), content, 'utf8') }

const CHARS = (body) => `export const FACTIONS = []\nexport const RELATION_TYPES = ['family']\nexport const CHARACTERS = ${body}\n`
const ONE_OK = CHARS(`[
  { id: 'sunwukong', name: '孙悟空', kind: '主角', canon: '底本', edition: '世德堂本', verified: true, summary: '齐天大圣', relations: [] },
]`)

async function main() {
  console.log('JCP 门禁自证（golden 必须过 / mutant 必须炸）\n')

  // ── G1 母版漂移（必须用真实实例：它需要版本戳） ─────────────
  {
    const { run } = await import('./g1-template-drift.mjs')
    const goldenCtx = ctxFor(REAL)
    goldenCtx.works = [{ ...goldenCtx.works[0], dir: REAL }]
    await check('G1', 'golden', run, goldenCtx, false)

    const dir = makeReal('g1-mutant', (d) => editFile(d, 'engine.js', (s) => s + '\n// 私自改动骨架\n'))
    await check('G1', 'mutant(私改骨架)', run, ctxFor(dir), true)
  }

  // ── G2 契约字段 ─────────────────────────────────────────────
  {
    const { run } = await import('./g2-contract-fields.mjs')
    await check('G2', 'golden', run, ctxFor(makeMinimal('g2-golden')), false)

    const dir = makeMinimal('g2-mutant', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'sunwukong', name: '孙悟空', kind: '主角', canon: '底本', edition: '世德堂本', summary: 'x', relations: [], territory: ['花果山'] },
]`)))
    await check('G2', 'mutant(未登记字段 territory)', run, ctxFor(dir), true)

    // 2026-12-03 新增：glossary.related 曾被拆成 relatedCharacters + relatedTerms，
    // 因为三本书里同一字段名有两种语义（西游/三国指人物、红楼指术语）。
    // 这个 mutant 守住「旧字段不能再回来」——否则语义分裂会静默复发。
    const dir2 = makeMinimal('g2-mutant-old-related', (d) => {
      writeData(d, 'data/characters.js', CHARS(`[
  { id: 'sunwukong', name: '孙悟空', kind: '主角', canon: '底本', edition: '世德堂本', summary: 'x', relations: [] },
]`))
      writeData(d, 'data/lore.js', `export const GLOSSARY = [
  { id: 'g1', term: '甲', category: '乙', canon: ['底本'], edition: '甲本', definition: 'x', detail: 'x', related: ['sunwukong'], verified: true },
]`)
    })
    await check('G2', 'mutant(glossary 用回旧 related 字段)', run, ctxFor(dir2), true)

    // 2026-12-03 P0：differences 的 book/screen/media 曾有三重语义分裂，
    // screen 字面「影视」却装史书/程本，media 恒「史书」对红楼不成立。
    // 补 mutant 守住「旧字段不能回来」。
    const dir3 = makeMinimal('g2-mutant-old-differences', (d) => {
      writeData(d, 'data/plot.js', `export const DIFFERENCES = [
  { id: 'd1', topic: '差异', topicEn: 'Diff', media: '史书', canon: ['底本'], edition: '甲本', book: 'x', screen: 'y', impact: 'z' },
]`)
    })
    await check('G2', 'mutant(differences 用回旧 book/screen/media)', run, ctxFor(dir3), true)
  }

  // ── G3 id ──────────────────────────────────────────────────
  {
    const { run } = await import('./g3-id-unique.mjs')
    await check('G3', 'golden', run, ctxFor(makeMinimal('g3-golden')), false)

    const dir = makeMinimal('g3-mutant', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'sunwukong', name: '孙悟空', kind: '主角', canon: '底本', edition: '世德堂本', summary: 'x', relations: [] },
  { id: 'sunwukong', name: '悟空', kind: '配角', canon: '底本', edition: '世德堂本', summary: 'y', relations: [] },
]`)))
    await check('G3', 'mutant(id 重复)', run, ctxFor(dir), true)

    const dirB = makeMinimal('g3-mutant-badid', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'Sun_WuKong', name: '孙悟空', kind: '主角', canon: '底本', edition: '世德堂本', summary: 'x', relations: [] },
]`)))
    await check('G3', 'mutant(大写下划线 id)', run, ctxFor(dirB), true)
  }

  // ── G4 引用完整性 ───────────────────────────────────────────
  {
    const { run } = await import('./g4-references.mjs')
    await check('G4', 'golden', run, ctxFor(makeMinimal('g4-golden', (d) => writeData(d, 'data/characters.js', ONE_OK))), false)

    const dir = makeMinimal('g4-mutant', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'sunwukong', name: '孙悟空', kind: '主角', canon: '底本', edition: '世德堂本', summary: 'x',
    relations: [{ to: 'nonexistent-person', type: 'family', label: '师父' }] },
]`)))
    await check('G4', 'mutant(悬空关系)', run, ctxFor(dir), true)

    // 2026-12-06 P2：events[].cause 是新引用字段，必须有 mutant 守着。
    // 悬空 cause（指向不存在的事件 id）必须被 G4 抓到。
    const causeDir = makeMinimal('g4-mutant-cause', (d) => {
      writeData(d, 'data/timeline.js', `export const EVENTS = [
  { id: 'e1', era: 'x', year: '1', order: 1, title: '甲', canon: ['底本'], edition: '甲本', desc: 'x', characters: [], verified: true, cause: 'missing-event' },
]`)
    })
    await check('G4', 'mutant(events.cause 悬空)', run, ctxFor(causeDir), true)
  }

  // ── G5 核心圈上限 ───────────────────────────────────────────
  {
    const { run } = await import('./g5-core-circle.mjs')
    await check('G5', 'golden', run, ctxFor(makeMinimal('g5-golden')), false)

    const dir = makeMinimal('g5-mutant', (d) => {
      const rows = []
      for (let i = 0; i < 151; i += 1) {
        rows.push(`  { id: 'c${i}', name: '角色${i}', kind: '配角', canon: '底本', edition: '世德堂本', summary: 'x', relations: [{ to: 'c${(i + 1) % 151}', type: 'ally', label: '同伴' }] },`)
      }
      writeData(d, 'data/characters.js', CHARS(`[\n${rows.join('\n')}\n]`))
    })
    await check('G5', 'mutant(151 人进图谱)', run, ctxFor(dir), true)
  }

  // ── G6 史源 ────────────────────────────────────────────────
  {
    const { run } = await import('./g6-canon.mjs')
    await check('G6', 'golden', run, ctxFor(makeMinimal('g6-golden')), false)

    // A：canon 用了取值域外的词
    const dirA = makeMinimal('g6-mutant-canon', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'sunwukong', name: '孙悟空', kind: '主角', canon: '原著', summary: 'x', relations: [] },
]`)))
    await check('G6', 'mutant(canon=原著)', run, ctxFor(dirA), true)

    // B：works 里的底本条目缺 edition（它是版本的定义处）
    const dirB = makeMinimal('g6-mutant-work', (d) => writeData(d, 'data/works.js', `export const WORKS = [
  { id: 'shidetang', kind: '底本', title: '《西游记》', canon: ['底本'], summary: 'x' },
]\n`))
    await check('G6', 'mutant(works 底本缺 edition)', run, ctxFor(dirB), true)

    // C：多底本作品 → 每条含底本的记录都必须给 edition
    const dirC = makeMinimal('g6-mutant-multi', (d) => {
      writeData(d, 'data/works.js', `export const WORKS = [
  { id: 'zhiyan', kind: '底本', title: '脂砚斋评本', canon: ['底本'], edition: '脂评本' },
  { id: 'chengjia', kind: '底本', title: '程甲本', canon: ['底本'], edition: '程甲本' },
]\n`)
      writeData(d, 'data/characters.js', CHARS(`[
  { id: 'baoyu', name: '贾宝玉', kind: '主角', canon: '底本', summary: 'x', relations: [] },
]`))
    })
    await check('G6', 'mutant(多底本缺 edition)', run, ctxFor(dirC), true)

    // D：2026-12-19 ADR-0057 —— entries（anthology 篇目）含底本但无 edition 应豁免。
    // 篇目不是版本，史源继承自所属底本 WORKS；若 G6 对 entries 索要 edition 会重演 G2×G6 死锁。
    const dirD = makeMinimal('g6-entries-exempt', (d) => {
      writeData(d, 'data/works.js', `export const WORKS = [
  { id: 'base', kind: '底本', title: '某底本', canon: ['底本'], edition: '某本', summary: 'x' },
]\n`)
      writeData(d, 'data/plot.js', `export const PLOT = []
export const LEVELS = []
export const DIFFERENCES = []
export const THEMES = []
export const ENTRIES = [
  { id: 'en01', title: '第一篇', order: 1, summary: 'x', canon: ['底本'], verified: true },
]
`)
    })
    await check('G6', 'golden(entries 含底本无 edition 豁免)', run, ctxFor(dirD), false)
  }

  // ── G7 未核率 ──────────────────────────────────────────────
  {
    const { run } = await import('./g7-unverified.mjs')
    await check('G7', 'golden(全已核)', run, ctxFor(makeMinimal('g7-golden', (d) => writeData(d, 'data/characters.js', ONE_OK))), false)

    const dir = makeMinimal('g7-mutant', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'sunwukong', name: '孙悟空', kind: '主角', canon: '底本', edition: '世德堂本', verified: false, summary: 'x', relations: [] },
  { id: 'zhubajie', name: '猪八戒', kind: '配角', canon: '底本', edition: '世德堂本', verified: false, summary: 'y', relations: [] },
]`)))
    await check('G7', 'mutant(未核率 100% > 35%)', run, ctxFor(dir), true)
  }

  // ── G8 面板/工具同源 ───────────────────────────────────────
  {
    const { run } = await import('./g8-panel-tool-parity.mjs')
    await check('G8', 'golden', run, ctxFor(makeMinimal('g8-golden')), false)

    const dir = makeMinimal('g8-mutant', (d) => {
      // 2026-12-02 系列化后，路由不再是 18 条 register(...)，而是 18 条静态 op 前缀 + OPS 表。
      // mutant 改为：在 OPS 里加一个只有路由、没有工具对应的操作。
      editFile(d, 'engine.js', (s) => s + '\nexport function orphanQuery() { return { ok: true } }\n')
      editFile(d, 'index.js', (s) => s
        .replace("import { engineFor,", "import { orphanQuery } from './engine.js'\nimport { engineFor,")
        .replace(
          "  ask: (e, p) => ({ text: e.ask(pick(p, 'question', 'q')).text }),",
          "  ask: (e, p) => ({ text: e.ask(pick(p, 'question', 'q')).text }),\n  orphan: () => orphanQuery(),",
        ))
    })
    await check('G8', 'mutant(面板有、工具无)', run, ctxFor(dir), true)
  }

  // ── G9 分级单调性 ──────────────────────────────────────────
  {
    const { run } = await import('./g9-spoiler-monotonic.mjs')
    await check('G9', 'golden', run, ctxFor(makeMinimal('g9-golden')), false)

    // 缺陷：中高段反而更少（tier 的可见条件写成「恰好等于」）
    const dir = makeMinimal('g9-mutant', (d) => {
      writeData(d, 'data/characters.js', CHARS(`[
  { id: 'sunwukong', name: '孙悟空', kind: '主角', canon: '底本', edition: '世德堂本', verified: true,
    summary: '齐天大圣', details: '大闹天宫', fate: '成佛', relations: [] },
]`))
      writeData(d, 'spoiler.js', `export const MAX_TIER = 3
export const TIER_LABELS = []
export const FIELD_SAFETY = { character: { safe: ['id', 'name'], tier2: [], tier3: [] } }
export const RECORD_TIER = {}
export function normalizeTier(v) {
  if (v === null || v === undefined || v === '') return MAX_TIER
  const n = Number(v); if (!Number.isFinite(n)) return MAX_TIER
  return Math.min(MAX_TIER, Math.max(1, Math.round(n)))
}
export function allowedFields(kind, maxTier) {
  const spec = FIELD_SAFETY[kind]; if (!spec) return null
  if (maxTier === 1) return ['id', 'name', 'summary', 'details', 'fate', 'relations']
  if (maxTier === 2) return ['id', 'name']
  return ['id']
}
export function maskRecord(kind, record, maxTier) {
  if (!record || typeof record !== 'object') return record
  const cap = normalizeTier(maxTier)
  if (cap >= MAX_TIER) return record
  const allowed = allowedFields(kind, cap)
  if (!allowed) return record
  const out = {}
  for (const k of Object.keys(record)) if (allowed.includes(k)) out[k] = record[k]
  if (Object.keys(out).length < Object.keys(record).length) out.locked = true
  return out
}
export function maskList(kind, list, maxTier) {
  if (!Array.isArray(list)) return list
  const cap = normalizeTier(maxTier)
  if (cap >= MAX_TIER) return list
  if (!FIELD_SAFETY[kind]) return list
  return list.map((x) => maskRecord(kind, x, cap))
}
`)
    })
    await check('G9', 'mutant(高段反而更少)', run, ctxFor(dir), true)
  }

  // ── G10 分母可达性 ─────────────────────────────────────────
  {
    const { run } = await import('./g10-denominator.mjs')
    const base = ctxFor(makeMinimal('g10-golden'))
    base.facts.denominators = { fixture: [{ label: '81 难', export: 'LEVELS', expected: 81, reachable: false, debt: '先做 20 难骨架' }] }
    await check('G10', 'golden(已登记欠账)', run, base, false)

    const ctx2 = ctxFor(makeMinimal('g10-mutant'))
    ctx2.facts.denominators = { fixture: [{ label: '81 难', export: 'LEVELS', expected: 81, reachable: true }] }
    await check('G10', 'mutant(声明可达但 0 关)', run, ctx2, true)
  }

  // ── G11 文档数字 ───────────────────────────────────────────
  {
    const { run } = await import('./g11-claims.mjs')
    const goldenDir = makeMinimal('g11-golden', (d) => writeData(d, 'data/characters.js', ONE_OK))
    await syncClaimsAsync(goldenDir)
    await check('G11', 'golden', run, ctxFor(goldenDir), false)

    const dir = makeMinimal('g11-mutant', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
      fs.appendFileSync(path.join(d, 'README.md'), '\n本作收录 999 位角色。\n')
    }, )
    await syncClaimsAsync(dir)
    await check('G11', 'mutant(散文 999 位 > 实测)', run, ctxFor(dir), true)

    const dirB = makeMinimal('g11-mutant-claims', (d) => writeData(d, 'data/characters.js', ONE_OK))
    await syncClaimsAsync(dirB)
    editFile(dirB, 'README.md', (s) => s.replace(/\| 人物 \| \*\*(\d+)\*\* \|/, '| 人物 | **9999** |'))
    await check('G11', 'mutant(CLAIMS 手改)', run, ctxFor(dirB), true)

    // 2027-01-01 ADR-0063：选集作品 entries > 0 时 CLAIMS 含「篇目」行且 G11 真校验它。
    const ENTRIES_ONE = `export const ENTRIES = [{ id: 'e1', title: '篇一' }]\n`
    const dirEntries = makeMinimal('g11-entries-golden', (d) => writeData(d, 'data/plot.js', ENTRIES_ONE))
    await syncClaimsAsync(dirEntries)
    await check('G11', 'golden(选集 CLAIMS 含篇目行)', run, ctxFor(dirEntries), false)
    const dirEntriesMut = makeMinimal('g11-entries-mutant', (d) => writeData(d, 'data/plot.js', ENTRIES_ONE))
    await syncClaimsAsync(dirEntriesMut)
    editFile(dirEntriesMut, 'README.md', (s) => s.replace(/\| 篇目 \| \*\*(\d+)\*\* \|/, '| 篇目 | **999** |'))
    await check('G11', 'mutant(CLAIMS 手改篇目数)', run, ctxFor(dirEntriesMut), true)
  }

  // ── G12 UI 硬编码中文 ──────────────────────────────────────
  {
    const { run } = await import('./g12-ui-locale.mjs')
    await check('G12', 'golden', run, ctxFor(makeMinimal('g12-golden')), false)

    const dir = makeMinimal('g12-mutant', (d) => editFile(d, 'client.js', (s) =>
      s.replace('const PATH =', "const NEW_LABEL = '全新未登记的中文按钮'\nconst PATH =")))
    await check('G12', 'mutant(新增硬编码中文)', run, ctxFor(dir), true)

    // ── i18n 资源块豁免（ADR-0011，2026-12-02）──────────────────
    // 资源表里的中文是 t() 的数据源，不该算硬编码；但豁免必须有前提，
    // 否则「把硬编码塞进叫 DICT 的对象」就能绕过门禁。前提 = zh/en 键集合一致。
    const withDict = (d, en) => editFile(d, 'client.js', (s) =>
      s.replace('const PATH =', `const DICT = {
  zh: { overview: '概览', characters: '人物' },
  en: { overview: 'Overview'${en ? ", characters: 'Characters'" : ''} },
}
const PATH =`))

    // golden：zh/en 键一致 → 资源表内的中文不判违规
    await check('G12', 'golden(i18n 资源块 zh/en 等键)', run, ctxFor(makeMinimal('g12-i18n-ok', (d) => withDict(d, true))), false)

    // mutant A：en 漏翻 → 必须红（豁免的前提被破坏）
    await check('G12', 'mutant(i18n 只有 zh 缺 en)', run, ctxFor(makeMinimal('g12-i18n-miss', (d) => withDict(d, false))), true)

    // mutant B：资源块之外仍是硬编码 → 必须红（豁免不得扩散到块外）
    const dirOutside = makeMinimal('g12-i18n-outside', (d) => {
      withDict(d, true)
      editFile(d, 'client.js', (s) => s.replace('const PATH =', "const LEAK = '块外裸中文'\nconst PATH ="))
    })
    await check('G12', 'mutant(资源块外仍硬编码)', run, ctxFor(dirOutside), true)
  }

  // ── G13 范式合规 ───────────────────────────────────────────
  {
    const { run } = await import('./g13-paradigm.mjs')
    // golden：task-chain 且有 LEVELS + EVENTS（两者都是该范式的必需导出）
    // 2026-12-19 ADR-0059：G13 与契约严格对齐后，task-chain 还需要 GLOSSARY，golden 必须补。
    const dir = makeMinimal('g13-golden', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
      writeData(d, 'data/timeline.js', `export const ERAS = []
export const EVENTS = [
  { id: 'e1', era: 'x', year: '1', order: 1, title: '事件一', canon: ['底本'], edition: 'x', desc: 'x', characters: ['sunwukong'], works: [], importance: 1, verified: true },
]
`)
      writeData(d, 'data/lore.js', `export const PLACES = [
  { id: 'p1', name: '某地', region: '某处', type: '山', canon: ['底本'], edition: 'x', summary: 'x', characters: ['sunwukong'], works: [], verified: true },
]
export const ARTIFACTS = []
export const GLOSSARY = [
  { id: 'g1', term: '术语', category: '乙', definition: 'x', canon: ['底本'], edition: 'x', verified: true },
]
export const QUOTES = []
`)
      writeData(d, 'data/plot.js', `export const PLOT = []
export const LEVELS = [
  { id: 'lv01', order: 1, title: '第一难', canon: ['底本'], edition: 'x', verified: true },
]
export const DIFFERENCES = []
export const THEMES = []
`)
    })
    await check('G13', 'golden(task-chain 有 LEVELS+EVENTS+PLACES)', run, ctxFor(dir, { paradigm: 'task-chain' }), false)

    // mutant A：声明 task-chain 但没有 LEVELS（核心导出缺失）
    const dirB = makeMinimal('g13-mutant-nolevels', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
      writeData(d, 'data/timeline.js', `export const ERAS = []
export const EVENTS = [
  { id: 'e1', era: 'x', year: '1', order: 1, title: '事件一', canon: ['底本'], edition: 'x', desc: 'x', characters: ['sunwukong'], works: [], importance: 1, verified: true },
]
`)
      writeData(d, 'data/lore.js', `export const PLACES = [
  { id: 'p1', name: '某地', region: '某处', type: '山', canon: ['底本'], edition: 'x', summary: 'x', characters: ['sunwukong'], works: [], verified: true },
]
export const ARTIFACTS = []
export const GLOSSARY = []
export const QUOTES = []
`)
    })
    await check('G13', 'mutant(task-chain 无 LEVELS)', run, ctxFor(dirB, { paradigm: 'task-chain' }), true)

    // mutant B：范式名不在五范式内
    const dirC = makeMinimal('g13-mutant-badname', (d) => writeData(d, 'data/characters.js', ONE_OK))
    await check('G13', 'mutant(范式名不存在)', run, ctxFor(dirC, { paradigm: 'taskchain' }), true)

    // mutant C：未登记范式
    await check('G13', 'mutant(范式缺失)', run, ctxFor(makeMinimal('g13-mutant-none'), { paradigm: undefined }), true)

    // 2026-12-19 ADR-0057：anthology 篇目用 ENTRIES（不是 WORKS）。
    // golden：anthology 且有 ENTRIES + THEMES（核心导出 entries 非空）
    const dirAnth = makeMinimal('g13-anthology-golden', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
      writeData(d, 'data/works.js', `export const WORKS = [
  { id: 'w-base', title: '某底本', kind: '底本', canon: ['底本'], edition: '某本', summary: 'x', verified: true },
]
`)
      writeData(d, 'data/plot.js', `export const PLOT = []
export const LEVELS = []
export const DIFFERENCES = []
export const THEMES = [
  { id: 't1', title: '母题一', question: 'x', summary: 'x', canon: ['底本'], edition: '某本', verified: true },
]
export const ENTRIES = [
  { id: 'en01', title: '第一篇', order: 1, summary: 'x', canon: ['底本'], characters: ['sunwukong'], themes: ['t1'], verified: true },
]
`)
    })
    await check('G13', 'golden(anthology 有 ENTRIES+THEMES)', run, ctxFor(dirAnth, { paradigm: 'anthology' }), false)

    // mutant D：anthology 把篇目塞进 WORKS（旧语义），无 ENTRIES ⇒ 核心导出 entries 为空
    const dirAnthBad = makeMinimal('g13-anthology-mutant-works', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
      writeData(d, 'data/works.js', `export const WORKS = [
  { id: 'story1', title: '第一篇', kind: '底本', canon: ['底本'], edition: '某本', summary: 'x', verified: true },
]
`)
      writeData(d, 'data/plot.js', `export const PLOT = []
export const LEVELS = []
export const DIFFERENCES = []
export const THEMES = [
  { id: 't1', title: '母题一', question: 'x', summary: 'x', canon: ['底本'], edition: '某本', verified: true },
]
`)
    })
    await check('G13', 'mutant(anthology 用 WORKS 当篇目，无 ENTRIES)', run, ctxFor(dirAnthBad, { paradigm: 'anthology' }), true)

    // 2026-12-19 ADR-0058：gazetteer 异兽用 CREATURES（不是 artifacts）。
    // golden：gazetteer 且有 PLACES + CREATURES + GLOSSARY
    const dirGaz = makeMinimal('g13-gazetteer-golden', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
      writeData(d, 'data/lore.js', `export const PLACES = [
  { id: 'p1', name: '鹊山', region: '南山经', type: '山', canon: ['底本'], edition: '某本', summary: 'x', verified: true },
]
export const ARTIFACTS = []
export const GLOSSARY = [
  { id: 'g1', term: '术语', category: '乙', definition: 'x', canon: ['底本'], edition: '某本', verified: true },
]
export const QUOTES = []
export const CREATURES = [
  { id: 'cr1', name: '狌狌', type: '兽', region: '南山经', shape: '其状如禺而白耳', sound: '其音如榴榴', effect: '食之善走', omen: '', place: 'p1', canon: ['底本'], edition: '某本', summary: 'x', verified: true },
]
`)
    })
    await check('G13', 'golden(gazetteer 有 PLACES+CREATURES+GLOSSARY)', run, ctxFor(dirGaz, { paradigm: 'gazetteer' }), false)

    // mutant E：gazetteer 无 CREATURES（异兽挂 artifacts 或缺失）⇒ 必需导出 creatures 为空
    const dirGazBad = makeMinimal('g13-gazetteer-mutant-nocreatures', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
      writeData(d, 'data/lore.js', `export const PLACES = [
  { id: 'p1', name: '鹊山', region: '南山经', type: '山', canon: ['底本'], edition: '某本', summary: 'x', verified: true },
]
export const ARTIFACTS = [
  { id: 'a1', name: '狌狌', type: '兽', canon: ['底本'], edition: '某本', summary: 'x', verified: true },
]
export const GLOSSARY = [
  { id: 'g1', term: '术语', category: '乙', definition: 'x', canon: ['底本'], edition: '某本', verified: true },
]
export const QUOTES = []
`)
    })
    await check('G13', 'mutant(gazetteer 异兽挂 artifacts，无 CREATURES)', run, ctxFor(dirGazBad, { paradigm: 'gazetteer' }), true)

    // 2026-12-19 ADR-0059：G13 与契约严格对齐——relation-community 缺 QUOTES 应红。
    // 现有三书恰好都满足契约完整要求，所以缺口被掩盖；这个 mutant 防止「只满足旧最低要求」静默通过。
    const dirRel = makeMinimal('g13-relcommunity-mutant-noquotes', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
      writeData(d, 'data/timeline.js', `export const ERAS = []
export const EVENTS = [
  { id: 'e1', era: 'x', year: '1', order: 1, title: '事件一', canon: ['底本'], edition: 'x', desc: 'x', characters: ['sunwukong'], works: [], importance: 1, verified: true },
]
`)
      writeData(d, 'data/lore.js', `export const PLACES = [
  { id: 'p1', name: '某宅', region: '某处', type: '园', canon: ['底本'], edition: 'x', summary: 'x', characters: ['sunwukong'], works: [], verified: true },
]
export const ARTIFACTS = []
export const GLOSSARY = [
  { id: 'g1', term: '术语', category: '乙', definition: 'x', canon: ['底本'], edition: 'x', verified: true },
]
export const QUOTES = []
`)
    })
    await check('G13', 'mutant(relation-community 缺 QUOTES)', run, ctxFor(dirRel, { paradigm: 'relation-community' }), true)
  }

  // ── G16 client 模块形态 ────────────────────────────────────
  //
  // 这是 2026-11-29 架构审核抓到的真实缺陷：模板曾用 `export function apply(ctx)`，
  // 而宿主要求 `window.__ModuleLoader__.load({ id, factory })`。ESM 语法在浏览器
  // 里会直接 SyntaxError，面板全空白。
  {
    const { run } = await import('./g16-client-module.mjs')
    // golden：真实实例（已是正确形态）
    const okDir = makeMinimal('g16-golden')
    await check('G16', 'golden', run, ctxFor(okDir), false)

    // mutant A：改回 ESM export（本项目的原始错误）
    const dirA = makeMinimal('g16-mutant-esm', (d) => {
      const clientPath = path.join(d, 'client.js')
      const s = fs.readFileSync(clientPath, 'utf8')
      fs.writeFileSync(clientPath, s + "\nexport function apply(ctx) {}\n", 'utf8')
    })
    await check('G16', 'mutant(ESM 顶层 export)', run, ctxFor(dirA), true)

    // mutant B：换回 window.__DSH_BOOT__ 拿 React
    const dirB = makeMinimal('g16-mutant-boot', (d) => {
      const clientPath = path.join(d, 'client.js')
      let s = fs.readFileSync(clientPath, 'utf8')
      s = s.replace("const React = require('react')", 'const React = window.__DSH_BOOT__.react')
      fs.writeFileSync(clientPath, s, 'utf8')
    })
    await check('G16', 'mutant(依赖 __DSH_BOOT__)', run, ctxFor(dirB), true)

    // mutant C：模块 id 与包名不符
    const dirC = makeMinimal('g16-mutant-id', (d) => {
      const clientPath = path.join(d, 'client.js')
      let s = fs.readFileSync(clientPath, 'utf8')
      s = s.replace(/__ModuleLoader__\.load\(\{\s*\n\s*id: '[^']+'/, "__ModuleLoader__.load({\n  id: '@wrong/name'")
      fs.writeFileSync(clientPath, s, 'utf8')
    })
    await check('G16', 'mutant(模块 id 与包名不符)', run, ctxFor(dirC), true)
  }

  // ── G17 Host 工具定义形态 ──────────────────────────────────
  //
  // 2026-12-02 真实缺陷：母版把工具入参 schema 写成 `input:`，而 DSH 契约是 `parameters:`。
  // 10 个工具全部注册失败，宿主每轮对话都报同一个错误。
  // G8 与 probe 都抓不到——它们只看「有没有这个工具名」，不看定义能否被宿主接受。
  {
    const { run } = await import('./g17-host-tool-shape.mjs')
    const toolSrc = (schemaField) => `
export function apply(ctx) {
  ctx.inject(['tools'], (c) => {
    c.effect(() => c.tools.register({
      name: 'xiyou_search',
      description: 'x',
      ${schemaField}: {
        type: 'object',
        properties: { query: { type: 'string' } },
        required: ['query'],
      },
      output: {},
      async execute(a) { return { text: 'x' } },
    }), 'search')
  })
}
`
    // golden：正确用 parameters
    const okDir = makeMinimal('g17-golden', (d) => {
      fs.writeFileSync(path.join(d, 'index.js'), toolSrc('parameters'), 'utf8')
    })
    await check('G17', 'golden(parameters)', run, ctxFor(okDir), false)

    // mutant A：用了 input（本项目的原始错误）
    const dirA = makeMinimal('g17-mutant-input', (d) => {
      fs.writeFileSync(path.join(d, 'index.js'), toolSrc('input'), 'utf8')
    })
    await check('G17', 'mutant(用 input 而非 parameters)', run, ctxFor(dirA), true)

    // mutant B：parameters 缺 type: object（宿主无法解析成 JSON Schema）
    const dirB = makeMinimal('g17-mutant-no-type', (d) => {
      fs.writeFileSync(path.join(d, 'index.js'), `
export function apply(ctx) {
  ctx.inject(['tools'], (c) => {
    c.effect(() => c.tools.register({
      name: 'xiyou_search',
      description: 'x',
      parameters: {
        properties: { query: { type: 'string' } },
      },
      output: {},
      async execute(a) { return { text: 'x' } },
    }), 'search')
  })
}
`, 'utf8')
    })
    await check('G17', 'mutant(parameters 缺 type: object)', run, ctxFor(dirB), true)
  }

  // ── G18 C 层不变式 ────────────────────────────────────────
  //
  // 2026-12-01 期 0 新增。C 层（avatars）是读者角色三层里最重的内容层，
  // 必须锁住「每幕 0 或 1 个原著选项」，否则作者会写出多个 canon 或漏标。
  {
    const { run } = await import('./g18-avatar-integrity.mjs')

    // AVATARS 写进 plot.js，EVENTS 必须写进 timeline.js —— data/index.js 从 timeline.js 导出 EVENTS。
    // 若把 EVENTS 也写进 plot.js，两个 star-export 同名会让 EVENTS 从命名空间里消失（fixture 缺陷）。
    const avatarData = (body) => ({
      plot: `export const AVATARS = [${body}]\n`,
      timeline: `export const ERAS = []\nexport const EVENTS = [{ id:'e1', title:'事件一' }]\n`,
    })
    const writeAvatar = (d, body) => {
      const files = avatarData(body)
      writeData(d, 'data/plot.js', files.plot)
      writeData(d, 'data/timeline.js', files.timeline)
    }

    // golden：一个 canon 选项
    const goodDir = makeMinimal('g18-golden', (d) => writeAvatar(d, `
      { id: 'a1', scenes: [{ id: 's1', title: '第一幕', event: 'e1',
        choices: [
          { label: '原著路', tone: 'canon', canon: true, result: 'r1', note: 'n1' },
          { label: '岔路', tone: 'gold', canon: false, result: 'r2', note: 'n2' }
        ] }] }
    `))
    await check('G18', 'golden(恰好一个 canon)', run, ctxFor(goodDir), false)

    // golden B：零 canon 但标了 noCanon
    const goodDir2 = makeMinimal('g18-golden-nocanon', (d) => writeAvatar(d, `
      { id: 'a1', scenes: [{ id: 's1', title: '纯内心戏', noCanon: true,
        choices: [ { label: '沉默', tone: 'what-if', canon: false, result: 'r', note: 'n' } ] }] }
    `))
    await check('G18', 'golden(noCanon 已标)', run, ctxFor(goodDir2), false)

    // mutant A：两个 canon
    const dirA = makeMinimal('g18-mutant-two-canon', (d) => writeAvatar(d, `
      { id: 'a1', scenes: [{ id: 's1', title: '第一幕',
        choices: [
          { label: 'A', tone: 'canon', canon: true, result: 'r1', note: 'n1' },
          { label: 'B', tone: 'canon', canon: true, result: 'r2', note: 'n2' }
        ] }] }
    `))
    await check('G18', 'mutant(两个 canon)', run, ctxFor(dirA), true)

    // mutant B：零 canon 未标 noCanon
    const dirB = makeMinimal('g18-mutant-nocanon', (d) => writeAvatar(d, `
      { id: 'a1', scenes: [{ id: 's1', title: '第一幕',
        choices: [ { label: 'A', tone: 'gold', canon: false, result: 'r', note: 'n' } ] }] }
    `))
    await check('G18', 'mutant(零 canon 未标)', run, ctxFor(dirB), true)

    // mutant C：tone 越界
    const dirC = makeMinimal('g18-mutant-tone', (d) => writeAvatar(d, `
      { id: 'a1', scenes: [{ id: 's1', title: '第一幕',
        choices: [ { label: 'A', tone: '正史', canon: false, result: 'r', note: 'n' } ] }] }
    `))
    await check('G18', 'mutant(tone 越界)', run, ctxFor(dirC), true)

    // mutant D：scene.event 悬空
    const dirD = makeMinimal('g18-mutant-event', (d) => writeAvatar(d, `
      { id: 'a1', scenes: [{ id: 's1', title: '第一幕', event: 'no-such-event',
        choices: [ { label: 'A', tone: 'canon', canon: true, result: 'r', note: 'n' } ] }] }
    `))
    await check('G18', 'mutant(event 悬空)', run, ctxFor(dirD), true)
  }

  // ── G2 二级嵌套（期 0 补）─────────────────────────────────
  {
    const { run } = await import('./g2-contract-fields.mjs')
    const dir = makeMinimal('g2-nested-mutant', (d) => writeData(d, 'data/plot.js', `
      export const AVATARS = [{ id: 'a1', scenes: [{ id: 's1', title: '第一幕',
        choices: [{ label: 'x', tone: 'canon', canon: true, result: 'r', note: 'n', bad: 'oops' }] }] }]\n
    `))
    await check('G2', 'mutant(二级嵌套 bad 字段)', run, ctxFor(dir), true)
  }

  // ── G19 实体解析一致性 ─────────────────────────────────────
  //
  // 2026-12-02 集合化期间新增。缺陷族「入口不一致」已出现 6 次，
  // 其中第 3 次是「resolveId 写了但 kind 传单数导致静默失效」——
  // 代码看起来完全正确，只有实际调用才暴露。人工审查抓不到这类，必须机器化。
  {
    const { run } = await import('./g19-entity-resolution.mjs')

    // fixture 需要一个「有 name 且有 alias」的人物，且 name !== id
    const withCharacter = (d) => writeData(d, 'data/characters.js', `
      export const FACTIONS = [{ id: 'f1', name: '阵营一' }]
      export const CHARACTERS = [{
        id: 'sun-wukong', name: '孙悟空', alias: ['美猴王'],
        faction: 'f1', summary: 's', relations: [{ to: 'sun-wukong', type: 'ally', label: 'l' }],
      }]
    `)

    // golden：引擎走统一 resolveId，id / 姓名 / 别名都能解析
    const goodDir = makeMinimal('g19-golden', withCharacter)
    await check('G19', 'golden(id/姓名/别名皆可)', run, ctxFor(goodDir), false)

    // mutant：把 characterDetail 的解析退回「只认 id」
    const dir = makeMinimal('g19-mutant', (d) => {
      withCharacter(d)
      editFile(d, 'engine.js', (s) => s.replace(
        'INDEX.characters.get(resolveCharacter(query))',
        'INDEX.characters.get(query)',
      ))
    })
    await check('G19', 'mutant(只认 id、不认姓名)', run, ctxFor(dir), true)

    // mutant B：非人物类别（2026-12-02 扩展的判据）。
    // 初版 G19 只用人物做样本，于是 place/artifact/glossary 三处
    // 「各自写了一份只认 id 的匹配」全部漏过 —— 直到面板传 ?query=官渡
    // 返回 not found 才暴露。这条 mutant 锁住「类别覆盖」这个扩展本身。
    const withLore = (d) => {
      withCharacter(d)
      writeData(d, 'data/lore.js', `
        export const PLACES = [{ id: 'guandu', name: '官渡', region: 'r' }]
        export const ARTIFACTS = []
        export const GLOSSARY = [{ id: 'longzhong-plan', term: '隆中对', category: 'c' }]
        export const QUOTES = []
      `)
    }
    const dirLore = makeMinimal('g19-mutant-lore', (d) => {
      withLore(d)
      editFile(d, 'engine.js', (s) => s.replace(
        "INDEX.places.get(resolveId('places', query))",
        'INDEX.places.get(query)',
      ))
    })
    await check('G19', 'mutant(地点只认 id)', run, ctxFor(dirLore), true)

    // golden B：三类都走统一解析时不应报错
    const goodLore = makeMinimal('g19-golden-lore', withLore)
    await check('G19', 'golden(地点/宝物/术语皆可)', run, ctxFor(goodLore), false)
  }

  // ── G20 client 请求 ↔ host 路由联测 ────────────────────────
  //
  // 2026-12-02 事故的直接产物：client 请求 /bundle/<work>，host 只注册
  // /w/<work>/bundle，两侧各自都"正确"，合起来全 404，插件完全不可用。
  // 已有的 G8/G16/G17 与实例 selfcheck 全部漏过 —— 因为它们分别只看一侧。
  //
  // 这条门禁自己写错过四次，都记在下面，因为每一次都是"看起来对"的错：
  //   ① getJSON 内部 fetch(`${PATH}${path}`) 里的 ${path} 被当成请求路径
  //   ② 常量抽取用了 $ 锚点，Windows 的 \r 让整条正则失配 → 抽不到路由
  //   ③ 动态拼接 `const path = BASE + '/' + op + '/'` 被当成常量，
  //      得到 /plugins/<id>/ 这条**万能前缀**，任何请求都匹配 → 永远 PASS
  //   ④ 最致命：它**静态推导**路由而不是读取真实注册。于是 opPath 加了斜杠后，
  //      它仍按自己"不带斜杠"的假设推导，照样 PASS —— 门禁与被检查的代码是
  //      两份实现，天然漂移。现改为真正执行 apply() 捕获注册表。
  {
    const { run } = await import('./g20-client-route-parity.mjs')

    // golden：client 请求 /bundle/<work>，host 用 opPath('bundle') 注册（不带尾部斜杠）
    const good = makeMinimal('g20-golden', (d) => {
      editFile(d, 'client.js', (s) => s.replace(
        "getJSON('/catalog')",
        "getJSON('/catalog')\n      getJSON(`/bundle/${encodeURIComponent('x')}`)",
      ))
    })
    await check('G20', 'golden(client 路径命中 host 路由)', run, ctxFor(good), false)

    // mutant C：opPath 带尾部斜杠 → 路由注册成功但永不匹配（本次事故的直接成因）
    const trailingSlash = makeMinimal('g20-mutant-slash', (d) => {
      editFile(d, 'client.js', (s) => s.replace(
        "getJSON('/catalog')",
        "getJSON('/catalog')\n      getJSON(`/bundle/${encodeURIComponent('x')}`)",
      ))
      editFile(d, 'index.js', (s) => s.replace(
        "export const opPath = (op) => BASE + '/' + op",
        "export const opPath = (op) => BASE + '/' + op + '/'",
      ))
    })
    await check('G20', 'mutant(prefix 带尾部斜杠)', run, ctxFor(trailingSlash), true)

    // mutant A：client 请求了 host 没注册的路径
    const badPath = makeMinimal('g20-mutant', (d) => {
      editFile(d, 'client.js', (s) => s.replace(
        "getJSON('/catalog')",
        "getJSON('/catalog')\n      getJSON(`/w/${encodeURIComponent('x')}/bundle`)",
      ))
    })
    await check('G20', 'mutant(client 请求 host 没有的路径)', run, ctxFor(badPath), true)

    // mutant B：两侧 BASE 不一致（改名后漏改一边，正是本次事故的另一种形态）
    const badBase = makeMinimal('g20-mutant-base', (d) => {
      editFile(d, 'client.js', (s) => s.replace("const PATH = '/plugins/", "const PATH = '/plugins/renamed-"))
    })
    await check('G20', 'mutant(两侧路由前缀不一致)', run, ctxFor(badBase), true)
  }

  // ── G21 面板读取字段 ↔ 路由响应结构 ──────────────────────────
  //
  // 2026-12-02 P0 实施时发现：GraphView 用一套逻辑处理两个接口形态，
  // 全图返回 {nodes,edges}，聚焦返回 {id,neighbors}，字段名对不上，
  // 聚焦后整张图渲染成空白 —— **不抛错，只是静默渲染空**。
  // G20 只判「路径能否命中路由」，命中后读什么字段它管不到。
  //
  // 这条门禁自己也误报过：初版按变量名全局匹配，`res` 在三个组件里
  // 各有一份、且 fetch 的 Response 也叫 res，一次报出 14 条误报。
  // 改为按**组件作用域**切分后降到 0。
  {
    const { run } = await import('./g21-client-field-contract.mjs')

    // golden：client 读 res.groups，host 的 /search-all 确实返回 groups
    //
    // 三条 fixture 设计要点，每条都是踩过才知道的：
    //   ① 探针必须**自成组件**：G21 按组件作用域判定字段（避免同名变量串味），
    //      变量 res 与路由调用要在同一个 function 里。
    //   ② **不要注入 host 路由**：母版 18 条 op 路由已由 OPS 循环注册，
    //      再注入 SEARCH_PATH 会 Identifier already declared → apply 抛错
    //      → 捕获 0 条路由 → 门禁静默跳过 → mutant 永远不失败。
    //   ③ **必须让 work 可解析**：fixture 的 work id 若不在 catalog 里，
    //      /bundle 返回 { error: 'unknown work' }，G21 无法判定而跳过。
    //      所以这里改写 catalog.js 的 BOOKS 指向 fixture 自己的目录名。
    const PROBE_LINES = [
      '    function G21Probe() {',
      '      const [res, setRes] = React.useState(null)',
      '      React.useEffect(() => {',
      "        getJSON('/search-all/' + encodeURIComponent('x') + '?query=q').then((r) => setRes(r))",
      '      }, [])',
      "      return h('div', null, String((res && res.FIELD) || []).length)",
      '    }',
      '',
    ].join('\n')

    const injectProbe = (field) => (d) => {
      // ⚠ 三个坑，都是踩出来的：
      //   ① work id 必须是 'fixture'（ctxFor 里固定），不是目录名。
      //      否则路由返回 { error: 'unknown work' }，G21 无有效响应而跳过。
      //   ② BOOKS 条目必须带 load，否则 book.load is not a function。
      //   ③ makeMinimal 已把 data/_book/* 摊平到 data/*，
      //      所以这里要把 data/*.js 收进 data/fixture/ 并重写 index.js。
      editFile(d, 'client.js', (s) => s.replace(
        '    /** 顶层：书架 ↔ 阅读器。 */',
        PROBE_LINES.replace('FIELD', field) + '    /** 顶层：书架 ↔ 阅读器。 */',
      ))
      editFile(d, 'catalog.js', (s) => s.replace(
        /export const BOOKS = \[[\s\S]*?\n\]/,
        "export const BOOKS = [\n  { id: 'fixture', title: 'Fixture', titleEn: 'Fixture', dynasty: '—', paradigm: 'task-chain', blurb: '', load: () => import('./data/fixture/index.js') },\n]",
      ))
      const dataDir = path.join(d, 'data')
      const fixtureDir = path.join(dataDir, 'fixture')
      if (!fs.existsSync(fixtureDir)) {
        fs.mkdirSync(fixtureDir, { recursive: true })
        for (const f of fs.readdirSync(dataDir)) {
          if (f === 'fixture' || f === 'index.js') continue
          if (f.endsWith('.js')) fs.renameSync(path.join(dataDir, f), path.join(fixtureDir, f))
        }
      }
      fs.writeFileSync(path.join(fixtureDir, 'index.js'), [
        'export * from "./characters.js"',
        'export * from "./works.js"',
        'export * from "./timeline.js"',
        'export * from "./lore.js"',
        'export * from "./plot.js"',
        '',
      ].join('\n'), 'utf8')
      // ⚠ 必须同时重写 data/index.js 指向 fixture/ 子目录。
      //   否则它仍写着 ./characters.js，而文件已移到 fixture/ 下 →
      //   import 失败 → 路由捕获 0 条 → G21 静默跳过 → mutant 永不失败。
      //   这是本 fixture 的第四个坑，前三个见上。
      fs.writeFileSync(path.join(dataDir, 'index.js'), [
        'export * from "./fixture/index.js"',
        '',
      ].join('\n'), 'utf8')
    }


    const good = makeMinimal('g21-golden', injectProbe('groups'))
    await check('G21', 'golden(字段名与响应一致)', run, ctxFor(good), false)

    // mutant：client 读 res.groupz，但响应里只有 groups
    const badField = makeMinimal('g21-mutant', injectProbe('groupz'))
    await check('G21', 'mutant(读了响应里没有的字段)', run, ctxFor(badField), true)

    // ── 盲区回归：同名变量指向不同路由 ────────────────────────
    //
    // 2026-12-03 发现的真盲区：
    //   Reader 与 AnalysisView 都用叫 `data` 的变量，但来源不同 ——
    //     Reader       → /bundle   { characters, events, ... }
    //     AnalysisView → /compute  { centrality, graph, ... }
    //   RESOURCE_READS 只能登记 `data → bundle`，于是 AnalysisView 的读取
    //   **从未被检查**。实测：把 data.factionTimeline 改成不存在的字段，G21 仍 PASS。
    //
    // 这个 fixture 必须保证 mutant 的失败原因由 fixture 自身保证：
    //   在 AnalysisView 里读一个 compute 响应中不存在的字段。
    //   如果只依赖「模板当前恰好没有该字段」，模板一改就会变成 no-op。
    const injectAnalysisProbe = (field) => (dir) => {
      const clientPath = path.join(dir, 'client.js')
      let src = fs.readFileSync(clientPath, 'utf8')
      // 在 AnalysisView 里插入一行读取 data.<field>
      // 用 data 变量名，与 Reader 的 data 同名 —— 这正是盲区的成因
      const marker = 'function AnalysisView(props) {'
      const i = src.indexOf(marker)
      if (i < 0) return false
      // 找到该函数内第一个 return h( 之前插入
      const retI = src.indexOf('return h(', i)
      if (retI < 0) return false
      src = src.slice(0, retI) + `void data.${field}\n      ` + src.slice(retI)
      fs.writeFileSync(clientPath, src, 'utf8')
      return true
    }

    // golden：AnalysisView 读的字段在 /compute 响应里存在
    const aGood = makeMinimal('g21-analysis-golden', injectAnalysisProbe('centrality'))
    await check('G21', 'golden(AnalysisView 读 /compute 的真实字段)', run, ctxFor(aGood), false)

    // mutant：AnalysisView 读 /compute 里没有的字段
    const aBad = makeMinimal('g21-analysis-mutant', injectAnalysisProbe('centralityBOGUS'))
    await check('G21', 'mutant(AnalysisView 读 /compute 不存在的字段)', run, ctxFor(aBad), true)
  }

  // ── G22 范式要求的工具必须注册 ────────────────────────────────
  //
  // 2026-12-02 三国细化时发现：三国声明 paradigm = 'faction-chronicle'，
  // CONTRACT-paradigm.md 明确写「必须有 *_faction 工具」，
  // 但工具表里没有 faction —— **门禁全绿**。
  //
  // 这是「一句话规则没有判据就是装饰」的第二次复发
  // （第一次是 G13 之前，「未登记范式 = 不许开工」没有判据）。
  //
  // fixture 设计：
  //   golden —— 母版 index.js 自带全部工具，且 fixture 声明 faction-chronicle，
  //             恰好齐备（母版确实有 faction 工具？没有！所以 golden 要注入）。
  //
  // ⚠ 母版**没有** faction 工具（它只有 search/detail/relation/timeline/
  //   graph/levels/journey/theme/meta/ask/compute）。所以 golden fixture 必须
  //   注入一个，否则 golden 会红——那反而说明门禁是对的，但 fixture 是错的。
  //   正确做法：golden 用 task-chain（母版齐备），mutant 用 faction-chronicle（缺 faction）。
  {
    const { run } = await import('./g22-paradigm-tools.mjs')

    // golden：task-chain 要求 levels + timeline，母版两个都有
    const golden = makeMinimal('g22-golden')
    const goldenCtx = ctxFor(golden)
    goldenCtx.works = [{ ...goldenCtx.works[0], paradigm: 'task-chain' }]
    await check('G22', 'golden(task-chain 要求 levels+timeline，母版齐备)', run, goldenCtx, false)

    // mutant：声明 faction-chronicle，但把 faction 工具改名使其「不存在」
    //
    // ⚠ 不能靠「母版没有 faction 工具」来造 mutant —— 2026-12-02 补上 faction
    //   工具后这个 fixture 就失效了（golden 与 mutant 同时通过，mutant 抓不到）。
    //   fixture 必须**主动制造缺陷**，不能依赖母版当前恰好缺什么。
    //   这是 fixture 设计的一条通则：mutant 的失败原因必须由 fixture 自己保证。
    const mutant = makeMinimal('g22-mutant', (d) => editFile(d, 'index.js',
      (s) => s.replace("name: '__PREFIX___faction'", "name: '__PREFIX___factionz'")))
    const mutantCtx = ctxFor(mutant)
    mutantCtx.works = [{ ...mutantCtx.works[0], paradigm: 'faction-chronicle' }]
    await check('G22', 'mutant(faction 改名 factionz)', run, mutantCtx, true)

    // mutant2：把 levels 工具名改掉，task-chain 的 golden 必须转红
    // 这条证明门禁读的是**真实工具名**，不是「有工具就算过」
    const mutant2 = makeMinimal('g22-mutant2', (d) => editFile(d, 'index.js',
      (s) => s.replace("name: '__PREFIX___levels'", "name: '__PREFIX___levelz'")))
    const mutant2Ctx = ctxFor(mutant2)
    mutant2Ctx.works = [{ ...mutant2Ctx.works[0], paradigm: 'task-chain' }]
    await check('G22', 'mutant(levels 改名 levelz)', run, mutant2Ctx, true)
  }

  // ── G23 结局类型契约 ─────────────────────────────────────────
  //
  // 2026-12-02 X2 新增。为什么需要它：
  //   「妖怪存活率」长期被 ADR-0013 显式拒绝，理由写的是「数据不足」，
  //   X2 查清真正原因是**缺少关联字段 + 结局无法机检**。
  //   只加 levels[].demons 而不结构化结局，统计只能靠正则猜 fate 文本，
  //   实测会把「白骨精（现白骨而死）」判成「其他」—— 猜错的数字比不给更糟。
  //
  // ⚠ fixture 通则（G22 那次踩过）：
  //   mutant 的失败原因必须由 fixture 自己保证，不能依赖母版当前恰好缺什么。
  {
    const { run } = await import('./g23-outcome-contract.mjs')

    // golden：一个 demon 有合法 outcome + 匹配的 fate
    const golden = makeMinimal('g23-golden', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'baigujing', name: '白骨精', kind: '妖魔', faction: 'demon', canon: '底本', edition: '世德堂本', verified: true, summary: '尸魔', fate: '被孙悟空三打，现白骨而死。', outcome: 'slain', relations: [] },
]`)))
    await check('G23', 'golden(demon 有合法 outcome)', run, ctxFor(golden), false)

    // mutant A：outcome 不在五值域
    const badValue = makeMinimal('g23-mutant-value', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'baigujing', name: '白骨精', kind: '妖魔', faction: 'demon', canon: '底本', edition: '世德堂本', verified: true, summary: '尸魔', fate: '被打死。', outcome: 'destroyed', relations: [] },
]`)))
    await check('G23', 'mutant(outcome 不在值域)', run, ctxFor(badValue), true)

    // mutant B：demon 缺 outcome
    const noOutcome = makeMinimal('g23-mutant-missing', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'baigujing', name: '白骨精', kind: '妖魔', faction: 'demon', canon: '底本', edition: '世德堂本', verified: true, summary: '尸魔', fate: '被打死。', relations: [] },
]`)))
    await check('G23', 'mutant(demon 缺 outcome)', run, ctxFor(noOutcome), true)

    // mutant C：outcome 与 fate 文本矛盾（escaped 但 fate 说被打死）
    const mismatch = makeMinimal('g23-mutant-mismatch', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'baigujing', name: '白骨精', kind: '妖魔', faction: 'demon', canon: '底本', edition: '世德堂本', verified: true, summary: '尸魔', fate: '被孙悟空三打，现白骨而死。', outcome: 'escaped', relations: [] },
]`)))
    await check('G23', 'mutant(outcome 与 fate 矛盾)', run, ctxFor(mismatch), true)

    // mutant D：非 unknown 但 fate 为空
    const noFate = makeMinimal('g23-mutant-nofate', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'baigujing', name: '白骨精', kind: '妖魔', faction: 'demon', canon: '底本', edition: '世德堂本', verified: true, summary: '尸魔', outcome: 'slain', relations: [] },
]`)))
    await check('G23', 'mutant(outcome 非 unknown 但 fate 空)', run, ctxFor(noFate), true)
  }

  // ── G24 关卡序列完整性 ───────────────────────────────────────
  //
  // 2026-12-02 新增。为什么需要它：
  //   21–40 关的 title 是自拟叙事标题，order 却被当「难次」用 ——
  //   数字在推进（20→40），语义已经偏了，而 23 条门禁没有一条发现。
  //   G10 只判分母可达性，G13 只判必需导出非空，都不判序列自洽。
  {
    const { run } = await import('./g24-level-sequence.mjs')

    const lv = (rows) => `export const LEVELS = [\n${rows.join('\n')}\n]\n`
    const row = (id, order, title) =>
      `  { id: '${id}', order: ${order}, title: '${title}', avatars: ['sunwukong'], canon: '底本', edition: '世德堂本', verified: true },`

    // golden：1..3 连续、id 与 order 对应
    const golden = makeMinimal('g24-golden', (d) => writeData(d, 'data/plot.js',
      lv([row('lv01', 1, '第一难'), row('lv02', 2, '第二难'), row('lv03', 3, '第三难')])))
    await check('G24', 'golden(1..3 连续且 id 对应)', run, ctxFor(golden), false)

    // mutant A：order 跳号
    const gap = makeMinimal('g24-mutant-gap', (d) => writeData(d, 'data/plot.js',
      lv([row('lv01', 1, '第一难'), row('lv02', 2, '第二难'), row('lv03', 5, '第五难')])))
    await check('G24', 'mutant(order 跳号)', run, ctxFor(gap), true)

    // mutant B：id 与 order 不一致
    const mism = makeMinimal('g24-mutant-id', (d) => writeData(d, 'data/plot.js',
      lv([row('lv01', 1, '第一难'), row('lv02', 3, '第二难'), row('lv03', 2, '第三难')])))
    await check('G24', 'mutant(id 与 order 不一致)', run, ctxFor(mism), true)

    // mutant C：order 重复
    const dup = makeMinimal('g24-mutant-dup', (d) => writeData(d, 'data/plot.js',
      lv([row('lv01', 1, '第一难'), row('lv02', 2, '第二难'), row('lv03', 2, '第三难')])))
    await check('G24', 'mutant(order 重复)', run, ctxFor(dup), true)
  }

  // ── G25 关卡字段实质内容 ─────────────────────────────────────
  //
  // 2026-12-02 新增。为什么需要它：
  //   补 21–81 难时为省事让 scene 默认等于 title、desc 默认等于 insight。
  //   81 关**看起来全都有 scene 和 desc**，实际 61 关是占位。
  //   G2 判字段存在、G24 判序列自洽，都不管内容是不是空壳。
  //
  // ⚠ 判据是「占比」而非绝对禁止：极少数难的场景名可能真与难名相同
  //   （如「五庄观中」就发生在五庄观）。所以阈值定 10%。
  {
    const { run } = await import('./g25-level-substance.mjs')

    const mk = (rows) => `export const LEVELS = [\n${rows.join('\n')}\n]\n`
    const row = (id, order, title, scene, desc, insight) =>
      `  { id: '${id}', order: ${order}, title: '${title}', scene: '${scene}', desc: '${desc}', insight: '${insight}', avatars: ['sunwukong'], canon: '底本', edition: '世德堂本', verified: true },`

    // golden：10 关里只有 1 关 scene===title（10%，未超阈值）
    const okRows = []
    for (let i = 1; i <= 10; i++) {
      const id = `lv${String(i).padStart(2, '0')}`
      okRows.push(row(id, i, `难${i}`, i === 1 ? `难${i}` : `场景${i}`, `情节${i}`, `解读${i}`))
    }
    const golden = makeMinimal('g25-golden', (d) => writeData(d, 'data/plot.js', mk(okRows)))
    await check('G25', 'golden(10 关中 1 关占位，未超阈值)', run, ctxFor(golden), false)

    // mutant A：全部 scene === title
    const allDup = []
    for (let i = 1; i <= 10; i++) {
      const id = `lv${String(i).padStart(2, '0')}`
      allDup.push(row(id, i, `难${i}`, `难${i}`, `情节${i}`, `解读${i}`))
    }
    const mutantA = makeMinimal('g25-mutant-scene', (d) => writeData(d, 'data/plot.js', mk(allDup)))
    await check('G25', 'mutant(scene 全部等于 title)', run, ctxFor(mutantA), true)

    // mutant B：全部 desc === insight
    const allDescDup = []
    for (let i = 1; i <= 10; i++) {
      const id = `lv${String(i).padStart(2, '0')}`
      allDescDup.push(row(id, i, `难${i}`, `场景${i}`, `同一段${i}`, `同一段${i}`))
    }
    const mutantB = makeMinimal('g25-mutant-desc', (d) => writeData(d, 'data/plot.js', mk(allDescDup)))
    await check('G25', 'mutant(desc 全部等于 insight)', run, ctxFor(mutantB), true)
  }

  // ── G26 同类别同名实体 ───────────────────────────────────────
  //
  // 2026-12-03 新增。为什么需要它：
  //   G3 只判 id 唯一。**同名不同 id 是同一实体的两个副本**，G3 完全看不到 ——
  //   两个 id 都合法、都唯一，数据却重复了一份。
  //   实测两作品共 14 组同名重复，全部 canon=['底本']（真重复，非史源对照）。
  {
    const { run } = await import('./g26-duplicate-names.mjs')

    // golden：同类别内名称各异
    const golden = makeMinimal('g26-golden', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'caocao', name: '曹操', kind: '主公', canon: '底本', edition: '嘉靖本', verified: true, summary: '魏武帝', relations: [] },
  { id: 'liubei', name: '刘备', kind: '主公', canon: '底本', edition: '嘉靖本', verified: true, summary: '昭烈帝', relations: [] },
]`)))
    await check('G26', 'golden(名称各异)', run, ctxFor(golden), false)

    // mutant：两个 id 同名
    const mutant = makeMinimal('g26-mutant', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'caocao', name: '曹操', kind: '主公', canon: '底本', edition: '嘉靖本', verified: true, summary: '魏武帝', relations: [] },
  { id: 'cao-cao-shi', name: '曹操', kind: '主公', canon: '史书', edition: '三国志', verified: true, summary: '史书曹操', relations: [] },
]`)))
    await check('G26', 'mutant(同名不同 id)', run, ctxFor(mutant), true)

    // golden2：同名但用限定词区分（这是正确的做法，不该报错）
    const golden2 = makeMinimal('g26-golden2', (d) => writeData(d, 'data/characters.js', CHARS(`[
  { id: 'caocao', name: '曹操', kind: '主公', canon: '底本', edition: '嘉靖本', verified: true, summary: '魏武帝', relations: [] },
  { id: 'cao-cao-shi', name: '曹操（史）', kind: '主公', canon: '史书', edition: '三国志', verified: true, summary: '史书曹操', relations: [] },
]`)))
    await check('G26', 'golden(同名但加限定词区分)', run, ctxFor(golden2), false)

    // 2026-12-09（ADR-0045）：名句文本也算「同类别内的名字」
    const qGolden = makeMinimal('g26-quotes-golden', (d) => {
      writeData(d, 'data/lore.js', `export const QUOTES = [
  { id: 'q1', text: '宁教我负天下人。', speaker: 'cao-cao', canon: ['底本'], edition: '毛宗岗本', verified: true },
  { id: 'q2', text: '鞠躬尽瘁。', speaker: 'zhuge-liang', canon: ['底本'], edition: '毛宗岗本', verified: true },
]
`)
    })
    await check('G26', 'golden(名句文本各异)', run, ctxFor(qGolden), false)

    const qMutant = makeMinimal('g26-quotes-mutant', (d) => {
      writeData(d, 'data/lore.js', `export const QUOTES = [
  { id: 'q1', text: '宁教我负天下人。', speaker: 'cao-cao', canon: ['底本'], edition: '毛宗岗本', verified: true },
  { id: 'q2', text: '宁教我负天下人。', speaker: 'cao-cao', canon: ['底本'], edition: '毛宗岗本', verified: true },
]
`)
    })
    await check('G26', 'mutant(名句文本重复)', run, ctxFor(qMutant), true)

    // 事件标题：纯分隔符差异要报；带限定词后缀是合法的，不该报
    const eGolden = makeMinimal('g26-events-golden', (d) => {
      writeData(d, 'data/timeline.js', `export const ERAS = []
export const EVENTS = [
  { id: 'e1', title: '华容道', canon: ['底本'], edition: '毛宗岗本', verified: true },
  { id: 'e2', title: '华容道·关羽释曹', canon: ['底本'], edition: '毛宗岗本', verified: true },
]
`)
    })
    await check('G26', 'golden(事件带限定词后缀是合法的)', run, ctxFor(eGolden), false)

    const eMutant = makeMinimal('g26-events-mutant', (d) => {
      writeData(d, 'data/timeline.js', `export const ERAS = []
export const EVENTS = [
  { id: 'e1', title: '华容道', canon: ['底本'], edition: '毛宗岗本', verified: true },
  { id: 'e2', title: '华 容 道', canon: ['底本'], edition: '毛宗岗本', verified: true },
]
`)
    })
    await check('G26', 'mutant(事件仅差分隔符)', run, ctxFor(eMutant), true)
  }

  // ── G27 面板交互密度下限 ─────────────────────────────────────
  //
  // 2026-12-03 新增。为什么需要它：
  //   用户指出「功能比较简单不完整，对比三体或指环王差距非常大」。
  //   实测：onClick 10 vs 三体 86，无骨架屏/无抽屉/无持久化。
  //   而当时 **24 条门禁全部通过** —— 因为所有门禁都只判数据层，
  //   **没有一条判「这个页面能不能用」**。
  //
  // 这条门禁的作用是「防回退」，不是「追平三体」。
  {
    const { run, FLOOR } = await import('./g27-ui-interaction-floor.mjs')

    // golden：满足全部下限的 client
    //
    // ⚠ 两个坑，都踩过：
    //   ① fixture 必须**自带**足够多的交互，不能依赖母版当前的 client 恰好达标 ——
    //      否则母版一改，fixture 就跟着漂。
    //   ② G27 数的是**源码里的字面量**，不是运行时的元素数。
    //      所以不能在源码里写 `for (...) rows.push(h('button', { onClick }))` ——
    //      那样源码只有 1 处 onClick，运行时却有 20 个。必须真的重复写出来。
    const GOOD_CSS = Array.from({ length: FLOOR.cssRules + 5 }, (_, i) => `.jcp-x${i}{color:red}`).join('\n')
    // 每条都是源码里真实出现的一个 onClick / onChange / onKeyDown
    const clicks = Array.from({ length: FLOOR.interactions + 6 },
      (_, i) => `      h('button', { key: ${i}, className: 'jcp-b', onClick: () => setDrawer({ id: ${i} }) }, 'x'),`).join('\n')
    const changes = Array.from({ length: FLOOR.inputs + 2 },
      (_, i) => `      h('input', { key: ${i}, value: q, onChange: (e) => setQ(e.target.value) }),`).join('\n')
    const GOOD_BODY = `
      const [q, setQ] = React.useState('')
      const [drawer, setDrawer] = React.useState(null)
      const [err, setErr] = React.useState(null)
      React.useEffect(() => {
        const onKey = (ev) => { if (ev.key === 'Escape') setDrawer(null) }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
      }, [])
      if (!data) return h('div', { className: 'jcp-skel-card' }, t('loading'))
      if (!data.length) return h('div', { className: 'jcp-empty' }, t('noData'))
      if (err) return h('div', { className: 'jcp-empty' }, t('loadFailed'))
      return h('div', null,
${changes}
${clicks}
        drawer ? h('div', { className: 'jcp-drawer' }) : null)
    `
    const GOOD_CLIENT = `window.__ModuleLoader__.load({
  id: '__PACKAGE_NAME__',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const CSS = \`${GOOD_CSS}\n.jcp-a:focus-visible{outline:2px solid}\n@media (prefers-reduced-motion:reduce){.jcp-a{animation:none}}\`
    function Panel(props) {${GOOD_BODY}}
    return { inject: ['slots'], apply(ctx) { ctx.slots.inject('main', () => ctx.slots.register({ name: 'main' }, Panel)) } }
  },
})
`
    const GOOD_CLIENT_FULL = GOOD_CLIENT

    const g27Golden = makeMinimal('g27-golden', (d) => {
      writeData(d, 'client.js', GOOD_CLIENT_FULL)
    })
    await check('G27', 'golden(交互/输入/CSS/三态/抽屉/可访问性齐备)', run, ctxFor(g27Golden), false)

    // mutant ①：交互元素被删到下限以下
    //
    // 保留前 2 行 click，其余全删 —— 失败原因唯一，不连坐别的判据。
    // ⚠ 不能用 String.replace 的回调「按偏移裁剪」：那个回调的第三个参数是
    //   **捕获组偏移量**，不是匹配位置，写错了会静默变成 no-op（mutant 恒过）。
    //   这里显式拆行处理，不依赖回调语义。
    const fewInteractions = GOOD_CLIENT_FULL.split('\n').reduce((acc, line) => {
      if (/h\('button', \{ key: \d+, className: 'jcp-b', onClick:/.test(line)) {
        acc.n++
        if (acc.n > 2) return acc
      }
      acc.out.push(line)
      return acc
    }, { out: [], n: 0 }).out.join('\n')
    const g27M1 = makeMinimal('g27-mutant-few', (d) => writeData(d, 'client.js', fewInteractions))
    await check('G27', 'mutant(交互元素低于下限)', run, ctxFor(g27M1), true)

    // mutant ②：输入控件全删（没有搜索/筛选）
    const noInputs = GOOD_CLIENT_FULL.replace(/^\s+h\('input', \{ key: \d+[^\n]+\n/gm, '')
    const g27M2 = makeMinimal('g27-mutant-noinput', (d) => writeData(d, 'client.js', noInputs))
    await check('G27', 'mutant(无输入控件)', run, ctxFor(g27M2), true)

    // mutant ③：CSS 规则被清空（全靠内联 style，改不动主题）
    const noCss = GOOD_CLIENT_FULL.replace(/const CSS = `[^`]*`/, 'const CSS = ``')
    const g27M3 = makeMinimal('g27-mutant-nocss', (d) => writeData(d, 'client.js', noCss))
    await check('G27', 'mutant(CSS 规则不足)', run, ctxFor(g27M3), true)

    // mutant ④：抽屉没有 Esc 关闭（键盘用户被困）
    const noEsc = GOOD_CLIENT_FULL.replace(/if \(ev\.key === 'Escape'\) setDrawer\(null\)/, 'void 0')
    const g27M4 = makeMinimal('g27-mutant-noesc', (d) => writeData(d, 'client.js', noEsc))
    await check('G27', 'mutant(抽屉无 Esc 关闭)', run, ctxFor(g27M4), true)
  }

  // ── G28 引用字段语义唯一性 ───────────────────────────────────
  {
    const { run } = await import('./g28-reference-semantics.mjs')

    // G28 需要「两部作品」才能比较同名字段的落点，ctxFor 只造一部。
    // 这里手动造 ctx：两部作品各自复制一份 fixture，写入不同的关联数据。
    const twoWorkCtx = (d1, d2) => {
      const w1 = { id: 'w1', name: 'w1', scope: 'enforce', dir: d1,
        dataModules: ['data/index.js'], paradigm: 'task-chain' }
      const w2 = { id: 'w2', name: 'w2', scope: 'enforce', dir: d2,
        dataModules: ['data/index.js'], paradigm: 'task-chain' }
      const f = JSON.parse(JSON.stringify(facts))
      f.works = [w1, w2]
      return { facts: f, contract, works: [w1, w2], root: ROOT }
    }
    const BASE_CHARS = `export const CHARACTERS = [
  { id: 'c1', name: '甲', kind: '主角', canon: '底本', edition: '甲本', verified: true, summary: 'x', relations: [] },
  { id: 'c2', name: '乙', kind: '主角', canon: '底本', edition: '甲本', verified: true, summary: 'x', relations: [] },
]
`
    // golden：两部作品的 glossary.relatedCharacters 都指向人物
    const g28g1 = makeMinimal('g28-golden-w1', (d) => {
      writeData(d, 'data/characters.js', BASE_CHARS)
      writeData(d, 'data/lore.js', `export const GLOSSARY = [
  { id: 'g1', term: '甲', category: '乙', canon: ['底本'], edition: '甲本', definition: 'x', verified: true, relatedCharacters: ['c1'] },
]
`)
    })
    const g28g2 = makeMinimal('g28-golden-w2', (d) => {
      writeData(d, 'data/characters.js', BASE_CHARS)
      writeData(d, 'data/lore.js', `export const GLOSSARY = [
  { id: 'g1', term: '甲', category: '乙', canon: ['底本'], edition: '甲本', definition: 'x', verified: true, relatedCharacters: ['c2'] },
]
`)
    })
    await check('G28', 'golden(同字段指向同一类别)', run, twoWorkCtx(g28g1, g28g2), false)

    // mutant：w2 的 relatedCharacters 指向术语 g2 —— 同一字段换了落点类别
    const g28m2 = makeMinimal('g28-mutant-w2', (d) => {
      writeData(d, 'data/characters.js', BASE_CHARS)
      writeData(d, 'data/lore.js', `export const GLOSSARY = [
  { id: 'g1', term: '甲', category: '乙', canon: ['底本'], edition: '甲本', definition: 'x', verified: true, relatedCharacters: ['g2'] },
  { id: 'g2', term: '乙', category: '乙', canon: ['底本'], edition: '甲本', definition: 'x', verified: true, relatedCharacters: [] },
]
`)
    })
    await check('G28', 'mutant(同字段跨作品指向不同类别)', run, twoWorkCtx(g28g1, g28m2), true)

    // mutant ②：advisory 作品的语义分裂不该报错（它是参照件，边界5）
    const advW1 = { ...twoWorkCtx(g28g1, g28m2).works[0], scope: 'advisory' }
    const advCtx = { ...twoWorkCtx(g28g1, g28m2), works: [advW1, twoWorkCtx(g28g1, g28m2).works[1]] }
    advCtx.facts.works = advCtx.works
    await check('G28', 'golden(advisory 不参与判定)', run, advCtx, false)
  }

  // ── G29 数据可加载性（2026-12-09 交付审核）──────────────────
  // 起因：plot.js 一个未转义单引号让整本书 import 失败，但 16 条数据型门禁
  // 全 `if (!data.ok) continue` 静默跳过，run.mjs 仍 PASS（假绿）。
  {
    const { run } = await import('./g29-data-loadable.mjs')

    const golden = makeMinimal('g29-golden', (d) => {
      writeData(d, 'data/characters.js', CHARS(`[
  { id: 'c1', name: '甲', kind: '主角', canon: '底本', edition: '甲本', verified: true, summary: 'x', relations: [] },
]`))
    })
    await check('G29', 'golden(数据可加载)', run, ctxFor(golden), false)

    // mutant：语法损坏 —— 这正是昨晚真实踩到的形态
    const mutant = makeMinimal('g29-mutant', (d) => {
      writeData(d, 'data/characters.js', `export const CHARACTERS = [
  { id: 'c1', name: '未闭合的引号', canon: ['底本', edition: '甲本' },
]
`)
    })
    await check('G29', 'mutant(数据语法损坏)', run, ctxFor(mutant), true)

    // mutant2：数据模块入口缺失
    const missing = makeMinimal('g29-mutant-missing', (d) => {
      fs.rmSync(path.join(d, 'data', 'characters.js'))
    })
    await check('G29', 'mutant(数据入口文件缺失)', run, ctxFor(missing), true)
  }

  // ── G30 范式选择正确性（2026-12-19 ADR-0060）────────────────
  // 起因：水浒曾登记 relation-community，而该范式 appliesTo 只有红楼/金瓶梅
  // —— G13 只判范式名存在，错配全绿放行，直到人工审核才发现。
  // golden：fixture 作品 id 在其范式的 appliesTo 内；mutant：不在。
  {
    const { run } = await import('./g30-paradigm-fit.mjs')

    // ctxFor 的 fixture work id 是 'fixture'，dir 是临时目录绝对路径。
    // G30 只对 dir 为 plugin: 形态的系列作品判定（外部参照件豁免），
    // 所以 fixture 覆写 dir 为 plugin: 形态——G30 不读文件系统，dir 是纯字符串判定。
    const goldenBase = ctxFor(makeMinimal('g30-golden', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
    }))
    goldenBase.works = [{ ...goldenBase.works[0], dir: 'plugin:fixture' }]
    goldenBase.facts.paradigms = {
      ...goldenBase.facts.paradigms,
      'task-chain': { ...goldenBase.facts.paradigms['task-chain'], appliesTo: ['fixture'] },
    }
    await check('G30', 'golden(作品在 appliesTo 内)', run, goldenBase, false)

    // mutant：作品不在 appliesTo 内（水浒错配的 fixture 复现）
    const mutantBase = ctxFor(makeMinimal('g30-mutant', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
    }))
    mutantBase.works = [{ ...mutantBase.works[0], dir: 'plugin:fixture' }]
    mutantBase.facts.paradigms = {
      ...mutantBase.facts.paradigms,
      'task-chain': { ...mutantBase.facts.paradigms['task-chain'], appliesTo: ['xiyouji'] },
    }
    await check('G30', 'mutant(作品不在 appliesTo 内)', run, mutantBase, true)

    // mutant2：范式白名单缺失（appliesTo 未登记 ⇒ G30 无法判定，应红）
    const noListBase = ctxFor(makeMinimal('g30-mutant-nolist', (d) => {
      writeData(d, 'data/characters.js', ONE_OK)
    }))
    noListBase.works = [{ ...noListBase.works[0], dir: 'plugin:fixture' }]
    noListBase.facts.paradigms = {
      ...noListBase.facts.paradigms,
      'task-chain': { desc: '任务链', appliesTo: [] },
    }
    await check('G30', 'mutant(appliesTo 空白名单)', run, noListBase, true)
  }

  // ── V5 全门禁同时通过（自审 P0：V1 的结构性盲区）───────────
  //
  // 为什么需要这条：V1 的 33 项 fixture 全部是「gateX/golden」与「gateX/mutant」——
  // **每次只跑一条门禁**。所以它能证明「G2 会拒未登记字段」「G6 会要求 edition」，
  // 却无法证明「同时满足 G2 与 G6 是可能的」。
  // 2026-11-29 自审正是靠这条才发现了 G2×G6 的自相矛盾（写 edition ⇒ G2 红，
  // 不写 ⇒ G6 红，两种写法都过不了）。这是「分项断言只验每一步对不对、
  // 不验整体还成立吗」的典型形态。
  //
  // 做法：造一个**完整且正确**的作品（多底本、走 edition-free 类别、有 LEVELS、
  // 有 CLAIMS、基线齐），然后跑**全部 13 条门禁**，要求 0 ERROR。
  //
  // ⚠ fixture 必须用 `makeReal`（复制真实实例，带 TEMPLATE-VERSION），不能用
  //   `makeMinimal`——后者刻意去掉了版本戳，G1 会报「实例缺少来源版本戳」。
  //   这一条本身也是 V5 抓出来的：**G1 要求的东西只有 new-work.mjs 能生成**，
  //   意味着「全门禁同时通过」在真实工作流里必须经过生成器，不能手工拼目录。
  {
    const dir = makeReal('v5-all-gates', (d) => {
      // 2026-12-02 集合化：真实实例的数据在 data/<bookId>/，而本 fixture 直接写
      // data/*.js。把书目录摊平到 data/ 并重写入口，让 fixture 与写路径一致。
      const dataDir = path.join(d, 'data')
      for (const entry of fs.readdirSync(dataDir, { withFileTypes: true })) {
        if (!entry.isDirectory() || entry.name.startsWith('_')) continue
        const sub = path.join(dataDir, entry.name)
        for (const f of fs.readdirSync(sub)) fs.renameSync(path.join(sub, f), path.join(dataDir, f))
        fs.rmdirSync(sub)
      }
      fs.writeFileSync(path.join(dataDir, 'index.js'), [
        'export * from "./characters.js"',
        'export * from "./works.js"',
        'export * from "./timeline.js"',
        'export * from "./lore.js"',
        'export * from "./plot.js"',
        '',
      ].join('\n'), 'utf8')

      writeData(d, 'data/works.js', `export const WORKS = [
  { id: 'base-a', kind: '底本', title: '底本甲', canon: ['底本'], edition: '甲本', summary: 'x', media: 'book' },
  { id: 'base-b', kind: '底本', title: '底本乙', canon: ['底本'], edition: '乙本', summary: 'y', media: 'book' },
  { id: 'screen-1', kind: '影视', title: '改编', canon: ['影视'], year: 2000, summary: 'z', media: 'tv' },
]
`)
      writeData(d, 'data/characters.js', `export const FACTIONS = [
  { id: 'f1', name: '阵营甲', nameEn: 'Faction A', color: '#123456', desc: 'x', canon: ['底本'] },
]
export const RELATION_TYPES = ['family', 'ally']
export const CHARACTERS = [
  { id: 'sunwukong', name: '甲', nameEn: 'A', faction: 'f1', factionLabel: '阵营甲', kind: '主角',
    canon: ['底本'], edition: '甲本', verified: true, summary: 'x',
    relations: [{ to: 'zhubajie', type: 'ally', label: '同伴' }], works: { 'base-a': '主角' }, firstWork: 'base-a' },
  { id: 'zhubajie', name: '乙', nameEn: 'B', faction: 'f1', factionLabel: '阵营甲', kind: '配角',
    canon: ['底本'], edition: '甲本', verified: true, summary: 'y',
    relations: [{ to: 'sunwukong', type: 'ally', label: '同伴' }], works: { 'base-a': '配角' }, firstWork: 'base-a' },
]
`)
      writeData(d, 'data/timeline.js', `export const ERAS = [
  { id: 'era1', name: '第一段', nameEn: 'Era 1', range: '1-10', desc: 'x', order: 1, canon: ['底本'] },
]
export const EVENTS = [
  { id: 'e1', era: 'era1', year: '1', order: 1, title: '事件一', titleEn: 'Event 1',
    canon: ['底本'], edition: '甲本', desc: 'x', characters: ['sunwukong'], works: ['base-a'], importance: 1, verified: true },
]
`)
      writeData(d, 'data/lore.js', `export const PLACES = [
  { id: 'p1', name: '某地', nameEn: 'Place', region: '某处', type: '山', canon: ['底本'], edition: '甲本',
    summary: 'x', desc: 'x', characters: ['sunwukong'], works: ['base-a'], verified: true },
]
export const ARTIFACTS = [
  { id: 'a1', name: '宝物', nameEn: 'Artifact', type: '兵器', canon: ['底本'], edition: '甲本',
    summary: 'x', desc: 'x', owners: ['sunwukong'], works: ['base-a'], verified: true },
]
export const GLOSSARY = [
  { id: 'g1', term: '术语', termEn: 'Term', category: '结构', canon: ['底本'], edition: '甲本',
    definition: 'x', detail: 'x', relatedCharacters: ['sunwukong'], verified: true },
]
export const QUOTES = [
  { id: 'q1', text: '引文', textEn: 'Quote', speaker: 'sunwukong', context: 'x',
    work: 'base-a', canon: ['底本'], edition: '甲本', verbatim: true, verified: true },
]
`)
      writeData(d, 'data/plot.js', `export const PLOT = [
  { work: 'base-a', name: '主线', nameEn: 'Main', canon: ['底本'], verified: true,
    beats: [
      { id: 'b1', title: '第一拍', titleEn: 'Beat 1', desc: 'x', era: 'era1',
        characters: ['sunwukong'], eventId: 'e1', canon: ['底本'], verified: true, tier: 3 },
    ] },
]

export const LEVELS = [
  { id: 'lv01', order: 1, title: '第一关', titleEn: 'Level 1', scene: 'x', progress: 'x',
    desc: 'x', insight: 'x', canon: ['底本'], edition: '甲本', verified: true },
]

export const DIFFERENCES = [
  { id: 'd1', topic: '差异', topicEn: 'Diff', labelA: '甲本', labelB: '乙本', canon: ['底本', '影视'], edition: '甲本',
    versionA: 'x', versionB: 'y', impact: 'z' },
]

export const THEMES = [
  { id: 't1', title: '议题', titleEn: 'Theme', question: 'q', summary: 's', work: 'base-a',
    canon: ['底本'], edition: '甲本', sides: [{ name: '甲', view: 'x' }], relatedCharacters: ['sunwukong'],
    discussion: 'd', verified: true },
]
`)

      // README 散文必须与 fixture 数据一致。
      // makeReal 复制真实实例，会连带继承真实 README 里的散文（如「81 难」），
      // 而 fixture 的 LEVELS 只有 1 条 → G11 散文扫描误判「声称 81 > 实测 1」。
      // 这不是被测代码的缺陷，是 fixture 的脆弱点：fixture 必须自带与自身数据相符的散文。
      // （2026-12-12 实测踩到：西游记 README 补写「81 难完整任务链」后 V5 变红。）
      writeData(d, 'README.md', [
        '# Fixture',
        '',
        '<!-- CLAIMS:BEGIN · 由 OS/gates/gen-claims.mjs 生成，勿手改（G11 对拍） -->',
        '',
        '| 项 | 实测 |',
        '|---|---:|',
        '| 人物 | **2** |',
        '| 关系 | **2** |',
        '| 事件 | **1** |',
        '| 地点 | **1** |',
        '| 宝物 | **1** |',
        '| 技术 | **0** |',
        '| 术语 | **1** |',
        '| 名句 | **1** |',
        '| 作品 | **3** |',
        '| 纪元 | **1** |',
        '| 关卡 | **1** |',
        '| 议题 | **1** |',
        '| 差异条目 | **1** |',
        '| 可扮演角色 | **0** |',
        '',
        '<!-- CLAIMS:END -->',
        '',
        '## 它能做什么',
        '',
        '本 fixture 只有 1 关、2 位人物、1 个事件。',
        '',
      ].join('\n'))
    })
    await syncClaimsAsync(dir)

    const { PARADIGM_REQUIRED } = await import('./g13-paradigm.mjs')
    void PARADIGM_REQUIRED
    const v5ctx = ctxFor(dir, { paradigm: 'task-chain' })
    v5ctx.facts.denominators = { fixture: [{ label: '1 关', export: 'LEVELS', expected: 1, reachable: true }] }

    const ALL = [
      ['G1', './g1-template-drift.mjs'], ['G2', './g2-contract-fields.mjs'], ['G3', './g3-id-unique.mjs'],
      ['G4', './g4-references.mjs'], ['G5', './g5-core-circle.mjs'], ['G6', './g6-canon.mjs'],
      ['G7', './g7-unverified.mjs'], ['G8', './g8-panel-tool-parity.mjs'], ['G9', './g9-spoiler-monotonic.mjs'],
      ['G10', './g10-denominator.mjs'], ['G11', './g11-claims.mjs'], ['G12', './g12-ui-locale.mjs'],
      ['G13', './g13-paradigm.mjs'], ['G16', './g16-client-module.mjs'],
      ['G17', './g17-host-tool-shape.mjs'], ['G18', './g18-avatar-integrity.mjs'],
    ]
    const leaked = []
    for (const [id, rel] of ALL) {
      const mod = await import(rel)
      const raw = (await mod.run(v5ctx)) ?? []
      for (const r of raw) if (!r.advisory) leaked.push({ rule: id, ...r })
    }
    if (leaked.length === 0) {
      pass += 1
      if (VERBOSE) console.log('  ok   V5/全门禁同时通过（15 条 × 同一份完整 fixture）')
    } else {
      fails.push(`V5 全门禁同时通过失败，${leaked.length} 条：${leaked.slice(0, 3).map((l) => `[${l.rule}] ${l.where} ${l.message}`).join('；')}`)
    }
  }

  // ── V4 facts 可复算（基线不上升） ──────────────────────────
  {
    const dir = makeMinimal('v4-mutant')
    const baselinePath = path.join(dir, 'baseline', 'cjk-literals.txt')
    fs.mkdirSync(path.dirname(baselinePath), { recursive: true })
    fs.writeFileSync(baselinePath, 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\n', 'utf8')
    const { run: g12run } = await import('./g12-ui-locale.mjs')
    const results = await g12run(ctxFor(dir, { cjkBaseline: 10 }))
    const hit = results.some((r) => !r.advisory && /基线条目数高于/.test(r.message ?? ''))
    if (hit) { pass += 1; if (VERBOSE) console.log('  ok   V4/mutant(基线超记录值)') }
    else fails.push('V4/mutant 期望「基线条目数高于 facts」ERROR，未触发')
  }

  rmDir(TMP)
  console.log('\n' + '-'.repeat(60))
  console.log(`${pass} 项自证通过，${fails.length} 项失败。`)
  for (const f of fails) console.log(`  FAIL ${f}`)
  console.log('\n含义：每条门禁的 golden 都通过、mutant 都变红 ⇒ 它不是装饰。')
  process.exit(fails.length ? 1 : 0)
}

await main()
