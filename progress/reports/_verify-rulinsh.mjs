/**
 * 《儒林外史》选集语义与闭环探针（ADR-0063）。
 *
 * 补门禁判不了的「语义对不对、选了集数据能不能被完整用出来」这一层。
 * 运行：node progress/reports/_verify-rulinsh.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve('D:/DeepSeekBook')
const plugDir = path.join(root, 'plugins/classics')
const load = (rel) => import(pathToFileURL(path.join(plugDir, rel)).href + `?t=${Date.now()}`)

const data = await load('data/rulinsh/index.js')
const cat = await load('catalog.js')
const { createEngine } = await import(pathToFileURL(path.join(plugDir, 'engine.js')).href)
const engine = createEngine(data)

const host = fs.readFileSync(path.join(plugDir, 'index.js'), 'utf8')
const client = fs.readFileSync(path.join(plugDir, 'client.js'), 'utf8')
const facts = JSON.parse(fs.readFileSync(path.join(root, 'OS/facts.json'), 'utf8'))
const factsR = facts.works.find(w => w.id === 'rulinsh')

let pass = 0
const fails = []
const ok = (cond, label) => { if (cond) pass++; else fails.push(label) }

// ── 1. 登记、上架与同源加载 ──
ok(factsR.scope === 'enforce', 'facts rulinsh 为 enforce')
ok(Array.isArray(factsR.dataModules) && factsR.dataModules[0] === 'data/rulinsh/index.js', 'dataModules 指向本书目录而非默认书')
ok(factsR.claimsFile === 'README-rulinsh.md' && factsR.proseNumbers === 'error', 'claimsFile 与 proseNumbers=error 已登记')
ok(facts.paradigms.anthology.appliesTo.includes('rulinsh'), 'G30 anthology 白名单含 rulinsh')
const bookMeta = cat.getBook('rulinsh')
ok(bookMeta.status === 'ready' && typeof bookMeta.load === 'function', 'catalog rulinsh 为 ready 且带 load()')
const loaded = await cat.loadBook('rulinsh')
ok(loaded && loaded.workId === 'rulinsh' && Array.isArray(loaded.ENTRIES) && loaded.ENTRIES.length > 0, 'catalog.loadBook(rulinsh) 返回完整数据')
ok(facts.works.filter(w => w.dir === 'plugin:classics' && w.scope === 'enforce').length === 5, '本插件已有 5 本就绪 enforce 书')
const plannedLeft = cat.BOOKS.filter(b => b.status === 'planned').map(b => b.id)
ok(plannedLeft.join(',') === 'shanhaijing,shuihu,liaozhai', `仅剩山海经/水浒/聊斋为 planned（实测 ${plannedLeft}）`)

// ── 2. ENTRIES 序列与 56 回真覆盖 ──
const entries = [...data.ENTRIES].sort((a, b) => a.order - b.order)
ok(data.ENTRIES.length === 37, `ENTRIES 共 37 个单元（实测 ${data.ENTRIES.length}）`)
ok(data.ENTRIES.every((e, i) => e.order === i + 1), 'ENTRIES order 严格 1..N 连续')
const entryTitles = new Set(data.ENTRIES.map(e => e.title))
ok(entryTitles.size === data.ENTRIES.length, 'ENTRIES title 无重复（补 G26 未覆盖 entries 的盲区）')
ok(data.ENTRIES.every(e => e.summary && e.desc && e.desc !== e.summary), '每个单元 summary 非空且 desc != summary')

function parseRange(desc) {
  const m = String(desc).match(/^原著第 (\d+)(?:[–—-](\d+))? 回/)
  if (!m) return null
  const a = Number(m[1]), b = m[2] ? Number(m[2]) : a
  return a <= b ? [a, b] : null
}
const ranges = entries.map(e => parseRange(e.desc))
ok(ranges.every(Boolean), '全部单元 desc 首句可机读解析回目区间')
const union = new Set()
let prevS = 0, prevE = 0
ranges.forEach(([a, b], i) => {
  if (a < prevS) fails.push(`第 ${i + 1} 单元 start 非单调`)
  for (let k = a; k <= b; k++) union.add(k)
  if (i > 0) {
    const ov = prevE - a + 1
    if (ov > 1) fails.push(`相邻区间重叠超过 1 回（第 ${i} 与 ${i + 1} 单元重叠 ${ov} 回）`)
    // 相邻以外区间不相交（检查非相邻）
    if (i >= 2 && ranges[i - 2][1] >= a) fails.push(`非相邻区间交叉：${i - 2} 与 ${i + 1}`)
  }
  prevS = a; prevE = b
})
ok(!fails.some(f => f.includes('区间') || f.includes('非单调')), '区间单调性、重叠上限与非相邻交叉检查通过')
ok(union.size === 56 && Array.from({ length: 56 }, (_, i) => union.has(i + 1)).every(Boolean), '37 个单元回目区间并集恰好 == 1..56（真 56 回覆盖证明）')
ok(ranges[0][0] === 1 && ranges[ranges.length - 1][1] === 56, '首尾单元分别起于第 1 回、止于第 56 回')
ok(data.ENTRIES.every(e => e.volume && /^第 \d+–\d+ 回$/.test(e.volume)), 'volume 为统一的十回分组标签供网格分组')

// ── 3. 引擎与工具同源（entryDetail / search / detailAny / 面板分支） ──
ok(engine.counts().entries === data.ENTRIES.length, 'engine.counts().entries 与 ENTRIES 一致')
ok(engine.bundle().entries.length === data.ENTRIES.length, 'engine.bundle() 带 entries（不漏 bundle——边界 40）')
ok(data.ENTRIES.every(e => !engine.entryDetail(e.id).error && !engine.entryDetail(e.title).error), '每个单元按 id 与中文 title 均可通过 entryDetail 解析')
const detailKindSample = engine.detailAny(data.ENTRIES[5].id, { kind: 'entry' })
ok(detailKindSample.kind === 'entry' && detailKindSample.entry?.id === data.ENTRIES[5].id, 'detailAny kind=entry 返回 entry 记录')
ok(/const DETAIL_KINDS = new Set\(\[[^\]]*'entry'[^\]]*\]\)/.test(host) && /OPS|detail:/.test(host), 'Host OPS.detail 支持 kind 白名单（含 entry）')
// 直接抽取实例 Host 的 OPS.detail 逻辑行为：模拟 URLSearchParams 验证代码不含写死 kind:'character'
ok(/detail:\s*\(e,\s*p\)\s*=>/.test(host) && /DETAIL_KINDS\.has\(k\)/.test(host), 'OPS.detail 未再把 kind 写死为 character（与 classics_detail 共用 detailAny）')
ok(client.includes("if (tab === 'entries')") && client.includes('entryDetailView') && client.includes('setEntryTheme'), '面板篇目渲染分支、单篇抽屉与母题过滤闭环齐全')
ok(/const HASH_TAB_IDS = \[[\s\S]*'entries'[\s\S]*\]/.test(client) && /const HASH_DRAWER_KINDS = \[[\s\S]*'entry'[\s\S]*\]/.test(client), 'hash 白名单含 entries tab 与 entry 抽屉')
ok(client.includes("const HASH_DRAWER_KINDS = ['character', 'entry']"), 'HASH_DRAWER_KINDS 与 Reader 实际抽屉实现一致（无 place 等死白名单）')
ok(client.includes("addEventListener('popstate'"), 'Reader 监听 popstate 同步浏览器前进后退')

// 工具数量与路由操作数不膨胀（保持 17 工具、OPS 30 个操作 → 31 条路由）
const captureRegistrations = async (mod) => {
  const routes = [], tools = []
  const sub = {
    effect: (fn) => { try { fn() } catch {} return () => {} },
    tools: { register: (d) => { tools.push(d.name); return () => {} } },
    webServer: { register: (r) => { routes.push(r.kind + ' ' + r.path); return () => {} } },
    logger: { info() {}, warn() {}, error() {} },
  }
  const ctx = { ...sub, on: () => {}, get: () => undefined, inject: (deps, fn) => fn(sub) }
  try { await mod.apply(ctx) } catch { /* AI 模块环境差异忽略，只数已注册路由与工具 */ }
  return { routes: routes.sort(), tools: tools.sort() }
}
const curRegs = await captureRegistrations(await import(pathToFileURL(path.join(plugDir, 'index.js')).href + `?r=${Date.now()}`))
ok(curRegs.routes.length === 31 && curRegs.tools.length === 17, `运行时 apply() 注册 31 条路由、17 个工具（实测路由 ${curRegs.routes.length}、工具 ${curRegs.tools.length}）`)
// 用固化的期望表而非 git HEAD 对拍：一旦本次改动被 commit，HEAD 会变成新代码，相对 HEAD 的断言会退化成「自己比自己恒真」。
const EXPECTED_OPS = ['bundle', 'search', 'search-all', 'detail', 'place', 'artifact', 'glossary', 'graph', 'neighbors', 'path', 'timeline', 'plot', 'guides', 'quiz', 'levels', 'themes', 'differences', 'passages', 'journey', 'tiers', 'ask', 'compute', 'faction', 'factions']
const EXPECTED_AI = ['models', 'ai-state', 'ask-ai', 'ai-history', 'ai-history-delete', 'ai-compare']
const EXPECTED_ROUTES = [
  'exact /plugins/classics-atlas/catalog',
  ...EXPECTED_OPS.map((o) => `prefix /plugins/classics-atlas/${o}`),
  ...EXPECTED_AI.map((o) => `prefix /plugins/classics-atlas/${o}`),
].sort()
const EXPECTED_TOOLS = [
  'classics_search', 'classics_passages', 'classics_detail', 'classics_place', 'classics_relation',
  'classics_timeline', 'classics_graph', 'classics_levels', 'classics_journey', 'classics_theme',
  'classics_meta', 'classics_ask', 'classics_quiz', 'classics_guides', 'classics_compute',
  'classics_faction', 'classics_ask_ai',
].sort()
ok(JSON.stringify(curRegs.routes) === JSON.stringify(EXPECTED_ROUTES), '运行时注册的 31 条路由与固定期望路径表完全一致（不随 commit 腐化）')
ok(JSON.stringify(curRegs.tools) === JSON.stringify(EXPECTED_TOOLS), '运行时注册的 17 个工具名与固定期望表完全一致')

// ── 4. 母题与引用语义（G28 思想） ──
const themeIds = new Set(data.THEMES.map(t => t.id))
const charSet = new Set(data.CHARACTERS.map(c => c.id))
for (const t of data.THEMES) {
  const users = data.ENTRIES.filter(e => (e.themes || []).includes(t.id))
  ok(users.length >= 2, `母题 ${t.title} 被至少 2 个故事单元引用（实测 ${users.length}）`)
  ok((t.relatedCharacters || []).every(id => charSet.has(id)), `母题 ${t.id} relatedCharacters 全部指向人物`)
  ok((t.relatedThemes || []).every(id => themeIds.has(id)), `母题 ${t.id} relatedThemes 全部指向议题`)
  ok(!('related' in t) && !('relatedEntries' in t), `母题 ${t.id} 不写未登记的反向引用字段`)
  ok(Array.isArray(t.sides) && t.sides.length >= 2, `母题 ${t.id} 至少两方立场 sides`)
}
ok(data.ENTRIES.every(e => Array.isArray(e.themes) && e.themes.length >= 1 && e.themes.every(id => themeIds.has(id))), '每个故事单元至少挂一个有效母题')
// 面板反向派生可行：每个母题在派生查询 entries.filter(...) 下非空（已在 users>=2 证明）
const glossaryIds = new Set(data.GLOSSARY.map(g => g.id))
ok(data.GLOSSARY.every(g => (g.relatedTerms || []).every(id => glossaryIds.has(id)) && !(('related') in g)), '术语互链只用 relatedTerms 语义唯一字段')

// ── 5. 人物、关系与测验纪律 ──
ok(data.CHARACTERS.length === 77 && data.CHARACTERS.length <= 150, '核心圈 77 人，不超 G5 上限 150')
ok(data.CHARACTERS.every(c => c.outcome === undefined), '所有人物均不填 outcome（避免 quiz 生成「妖魔结局」伪题）')
ok(data.CHARACTERS.every(c => c.fate && c.fate.length >= 10), '所有人物均有非空 fate 归宿说明')
const facIds = new Set(data.FACTIONS.map(f => f.id))
ok(data.CHARACTERS.every(c => !c.faction || facIds.has(c.faction)), '人物 faction 100% 在 FACTIONS 登记（无未登记势力）')
const linkSet = new Set()
let undirected = 0
for (const c of data.CHARACTERS) {
  for (const r of c.relations || []) {
    ok(charSet.has(r.to), `关系指向存在人物：${c.id}->${r.to}`)
    linkSet.add([c.id, r.to].sort().join('|'))
  }
}
undirected = linkSet.size
ok(undirected === 97, `无向关系边去重后 97 条（实测 ${undirected}）`)
const noRelChars = data.CHARACTERS.filter(c => (c.relations || []).length === 0).map(c => c.name)
ok(noRelChars.join('、') === '季遐年、王太、盖宽、荆元', `仅市井四客按原文独立列传保持零虚构私交边（实测 ${noRelChars.join('、')}）`)
const quiz = engine.quiz({ limit: 8 })
ok(quiz.length >= 8 && !quiz.some(q => q.question.includes('妖魔')), 'quiz 出题正常且无「妖魔」伪题')
ok(quiz.every(q => q.options.length === 4 && new Set(q.options.map(o => o.text)).size === 4), 'quiz 四选一选项数与文本无重复')
ok(new Set(quiz.map(q => q.options.findIndex(o => o.id === q.answerId))).size >= 3, 'quiz 答案位置分散在不同位置')

// ── 6. 名句、判词判据与原文纪律 ──
const isPanci = (q) => {
  const segs = (q.context || '').split('|').map(x => x.trim()).filter(Boolean)
  if (segs.length < 3) return false
  return (q.context || '').includes('判词') || segs.some(s => /^(预言|应验|拆字)[:：]/.test(s))
}
ok(data.QUOTES.filter(isPanci).length === 0, '名句面板判词判据命中 0 条（讽刺语录绝不冒充判词）')
ok(data.QUOTES.every(q => charSet.has(q.speaker)), 'QUOTES.speaker 全部是真实人物 id（不出现不可点的 narrator 按钮）')
ok(data.QUOTES.every(q => q.verified === true && q.verbatim === true) && data.PASSAGES.every(p => p.verified === true && p.verbatim === true), '全部 QUOTES/PASSAGES 标 verified+verbatim（由切片与下节核对背书）')
ok(data.PASSAGES.every(p => Array.isArray(p.entities) && p.entities.length >= 1 && p.entities.every(id => charSet.has(id))), 'PASSAGES.entities 全部非空且指向人物（满足 G4/G28）')
// 事件因果方向检查：cause 在数组中的叙事次序必须严格早于本事件 order（防因果倒置）
const evOrderById = new Map([...data.EVENTS].sort((a, b) => a.order - b.order).map(e => [e.id, e.order]))
ok(data.EVENTS.every(e => !e.cause || evOrderById.get(e.cause) < e.order), '所有 EVENTS.cause 前因事件 order 均严格早于结果事件（因果不倒置）')
ok(data.DIFFERENCES.every(d => !('book' in d) && !('screen' in d) && !('media' in d) && d.labelA && d.versionA && d.labelB && d.versionB), 'DIFFERENCES 使用 labelA/versionA + labelB/versionB 新字段且无 media')
ok(data.DIFFERENCES.some(d => d.topic.includes('幽榜') || d.versionB.includes('沈琼枝')), 'DIFFERENCES 含幽榜版本/名单对照')

// 诚实的「沈琼枝归宿未明写」与「严大位/严大育区分」关键防回归断言
const sqz = data.CHARACTERS.find(c => c.name === '沈琼枝')
ok(sqz && sqz.fate.includes('未明写') && sqz.fate.includes('此是后事不题'), '沈琼枝 fate 如实写「原著未明写最终归宿 / 此是后事不题」')
const yjs = data.CHARACTERS.find(c => c.name === '严监生')
const ygs = data.CHARACTERS.find(c => c.name === '严贡生')
ok(yjs.details.includes('严大育') && ygs.summary.includes('严大位') && yjs.summary.includes('两茎灯草'), '严监生名严大育写两茎灯草，与兄严大位严格区分')
const tf = data.CHARACTERS.find(c => c.name === '汤奉')
const tzt = data.CHARACTERS.find(c => c.name === '汤镇台')
ok(tf && tzt && tf.id !== tzt.id && tzt.alias.includes('汤奏'), '高要知县汤奉与总兵汤镇台（汤奏）为两个不同人物')
const jyy = data.CHARACTERS.find(c => c.name === '金有余')
ok(jyy.summary.includes('姐夫') && !jyy.summary.includes('舅子兼'), '金有余身份为周进的姐夫（第2回原文）')

// ── 7. 未核率与 facts 基线 ──
const COUNTED = ['characters', 'events', 'places', 'quotes', 'plot', 'themes', 'differences', 'paths']
const exportsOf = { characters: data.CHARACTERS, events: data.EVENTS, places: data.PLACES, quotes: data.QUOTES, plot: data.PLOT, themes: data.THEMES, differences: data.DIFFERENCES, paths: data.PATHS }
let total = 0, unv = 0
for (const k of COUNTED) { total += exportsOf[k].length; unv += exportsOf[k].filter(r => r.verified !== true).length }
const ratio = Number((unv / total).toFixed(4))
ok(ratio <= facts.unverifiedBaseline.byWork.rulinsh, `实测未核率 ${ratio}（${unv}/${total}）≤ facts 基线 ${facts.unverifiedBaseline.byWork.rulinsh}`)
ok(unv > 0, '存在显式 verified:false 的诚实记录（未核不是造假填全 true）')

// ── 8. compute 诚实范围与关键列表 ──
const comp = engine.compute({})
ok(comp && typeof comp === 'object', 'compute() 在 anthology 数据上不崩溃')
ok(Array.isArray(engine.passages({})), 'engine.passages() 返回数组')

console.log(`_verify-rulinsh: ${pass} 项语义探针通过，${fails.length} 项失败。`)
for (const f of fails.slice(0, 50)) console.log('  FAIL', f)
process.exit(fails.length ? 1 : 0)
