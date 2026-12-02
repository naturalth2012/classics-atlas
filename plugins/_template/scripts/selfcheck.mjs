/**
 * 作品自检：数据完整性 + 引擎行为 + 清单。纯 Node，无浏览器、无网络。
 *
 * 这是**作品级**自检；**系列级**门禁在 OS/gates/（G1–G12）。两者分工：
 *   - 这里管「这套数据自己是否自洽」（引用、分级、引擎函数行为、package 清单）；
 *   - OS 管「多作品之间是否漂移」（母版、契约、id、同源、文档数字、i18n）。
 *
 * 运行：node scripts/selfcheck.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
let checks = 0
const failures = []

function assert(cond, label, detail) {
  checks += 1
  if (!cond) failures.push(detail ? `${label} — ${detail}` : label)
}
function group(name) { console.log(`\n## ${name}`) }

const load = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href)

const data = await load('data/index.js')
const engine = await load('engine.js')
const spoiler = await load('spoiler.js')
const storage = await load('storage.js')

const CHARACTERS = data.CHARACTERS ?? []
const EVENTS = data.EVENTS ?? []
const LEVELS = data.LEVELS ?? []
const WORKS = data.WORKS ?? []

// ── 数据完整性 ───────────────────────────────────────────────
group('数据完整性')
assert(Array.isArray(CHARACTERS), 'CHARACTERS 是数组')
assert(Array.isArray(EVENTS), 'EVENTS 是数组')
assert(Array.isArray(LEVELS), 'LEVELS 是数组')

const ids = new Set()
for (const c of CHARACTERS) {
  assert(typeof c.id === 'string' && c.id.length > 0, `人物 id 非空：${JSON.stringify(c).slice(0, 40)}`)
  assert(!ids.has(c.id), `人物 id 唯一：${c.id}`)
  ids.add(c.id)
}
for (const c of CHARACTERS) {
  if (c.silent === true) continue
  for (const r of c.relations ?? []) {
    assert(ids.has(r.to), `关系可解析：${c.id} → ${r.to}`)
  }
}
for (const e of EVENTS) {
  for (const cid of e.characters ?? []) {
    assert(ids.has(cid), `事件人物可解析：${e.id} → ${cid}`)
  }
}

// ── canon 五类 ───────────────────────────────────────────────
group('史源分类')
const CANON = new Set(['底本', '史书', '续书', '影视', '游戏'])
const canonRecords = [...CHARACTERS, ...EVENTS, ...(data.PLACES ?? []), ...(data.WORKS ?? [])]
for (const r of canonRecords) {
  if (r.canon === undefined) continue
  const values = Array.isArray(r.canon) ? r.canon : [r.canon]
  for (const v of values) assert(CANON.has(v), `canon 取值合规：${r.id} = ${v}`)
  if (values.includes('底本')) assert(!!r.edition, `含「底本」须给 edition：${r.id}`)
}

// ── 引擎行为 ─────────────────────────────────────────────────
group('引擎行为')
const c = engine.counts()
assert(c.characters === CHARACTERS.length, `counts.characters 一致`)
assert(typeof c.relations === 'number', 'counts.relations 是数字')

const b = engine.bundle()
assert(b && typeof b === 'object', 'bundle() 返回对象')
assert(Array.isArray(b.characters), 'bundle.characters 是数组')

if (CHARACTERS.length) {
  const first = CHARACTERS[0]
  const d = engine.characterDetail(first.id)
  assert(!d.error, `characterDetail 可查：${first.id}`)
  const g = engine.buildGraph()
  assert(Array.isArray(g.nodes), 'buildGraph 返回 nodes')
  assert(Array.isArray(g.edges), 'buildGraph 返回 edges')
  const n = engine.neighbors(first.id)
  assert(Array.isArray(n.neighbors), 'neighbors 返回数组')
} else {
  // 空数据也必须不崩
  assert(!engine.characterDetail('nope').error === false, '空库 characterDetail 返回 error')
}

const s = engine.searchAll('')
assert(Array.isArray(s.groups), '空查询不崩')

// ── 分级单调性（作品级副本；系列级由 G9 判） ──────────────────
group('分级遮蔽')
assert(typeof spoiler.normalizeTier === 'function', 'normalizeTier 存在')
assert(spoiler.normalizeTier(0) === 1, 'normalizeTier 下界钳制')
assert(spoiler.normalizeTier(99) === 3, 'normalizeTier 上界钳制')
if (CHARACTERS.length) {
  let prev = -1
  for (let tier = 1; tier <= 3; tier += 1) {
    const masked = spoiler.maskList('character', CHARACTERS, tier)
    const total = masked.reduce((n, r) => n + Object.keys(r).length, 0)
    assert(total >= prev, `遮蔽单调（tier${tier}）`)
    prev = Math.max(prev, total)
  }
}

// ── 存档校验 ─────────────────────────────────────────────────
group('存档')
const snap = storage.makeSnapshot({ picks: { s1: 0 }, step: 1, tier: 2 })
const back = storage.validateSnapshot(snap)
assert(back && back.picks.s1 === 0, '快照往返')
assert(storage.validateSnapshot({ v: 99 }) === null, '错误版本被拒')
assert(storage.validateSnapshot(null) === null, '空值被拒')

// ── 清单与路由 ───────────────────────────────────────────────
group('清单')
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
assert(pkg.type === 'module', 'package.type = module')
assert(!!pkg.dsh?.bundle?.patch, '声明 dsh.bundle.patch')
assert(!!pkg.dsh?.client?.platform, '声明 dsh.client.platform')
assert(!pkg.private, '无 private 字段（否则不能发布）')

const host = fs.readFileSync(path.join(ROOT, 'index.js'), 'utf8')
assert(host.includes('requestRejection'), '路由接入访问检查')
assert(host.includes("ctx.inject(['tools']"), '注册 Agent 工具')
assert(host.includes("ctx.inject(['webServer'"), '注册 HTTP 路由')

// 2026-12-02 系列化：路由形态是「1 条书架 exact + N 条操作 prefix（/<op>/<work>）」。
// 判据：① 注册循环遍历 OPS（路由数随操作数恒定）；② 两条 kind 都在；
//      ③ 路径里不得出现 :param（DSH 不支持）；④ 操作数与工具数都设下界。
//
// ⚠ 不写死 18：P1 加 compute 后变成 19，写死会让每次加操作都要改测试。
// ⚠ 也不判「操作数 == 工具数」或「每个工具同名操作」——两者本就不一一对应：
//   - 19 个操作里 place/artifact/glossary/tiers 由 detail 类工具合并覆盖
//   - relation/theme/meta 三个工具各组合多个操作
//   真正要守的是「操作表被遍历注册」+「规模不倒退」，那才是同源的结构保证。
const opsBlock = host.slice(host.indexOf('const OPS = {'), host.indexOf('\n}', host.indexOf('const OPS = {')))
const opCount = (opsBlock.match(/^  '?[a-z-]+'?:/gm) ?? []).length
const toolCount = (host.match(/name: '__PREFIX___\w+'/g) ?? []).length
assert(opCount >= 18, `OPS 操作数 ≥ 18（实测 ${opCount}）`)
assert(toolCount >= 10, `工具数 ≥ 10（实测 ${toolCount}）`)
assert(/for \(const \[op, compute\] of Object\.entries\(OPS\)\)/.test(host),
  '路由必须遍历 OPS 注册（否则路由数会与操作数脱节）')
assert(/kind: 'prefix'/.test(host), '操作路由必须是 prefix 形态')
assert(/kind: 'exact'/.test(host), '书架路由必须是 exact 形态')
assert(!/BASE \+ '[^']*:/.test(host), '路由路径不得含 :param 占位（DSH 只认 exact/prefix）')
assert(host.includes('workFromOpPath'), '必须由 handler 自行解析 work 段（DSH 不做参数解析）')

const client = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
assert(client.includes('ctx.slots.inject'), 'client 通过 slots 注册')
assert(!client.includes('document.body'), 'client 不写 document.body')

// ── 计算层（compute.js）：结果必须可复算，且必须带范围声明 ──────
//
// 为什么单测这一层：图算法最容易「看起来对但算错」
// （Brandes 的 delta 累加方向、sigma 归一、无向图除 2）。
// 所以用已知答案的图对拍，不靠肉眼看输出合不合理。
const compute = await load('compute.js')
{
  // 路径图 P4：介数应为 [0, 2, 2, 0]
  const mk = (ids, edges) => {
    const map = new Map(ids.map((id) => [id, { id, name: id, relations: [] }]))
    for (const [a, b] of edges) {
      map.get(a).relations.push({ to: b, type: 't' })
      map.get(b).relations.push({ to: a, type: 't' })
    }
    return [...map.values()]
  }
  const p4 = mk(['1', '2', '3', '4'], [['1', '2'], ['2', '3'], ['3', '4']])
  const p4b = new Map(compute.betweennessCentrality(p4).map((r) => [r.id, r.betweenness]))
  assert(p4b.get('2') === 2 && p4b.get('3') === 2 && p4b.get('1') === 0,
    `P4 介数应为 [0,2,2,0]（实测 ${[...p4b.values()].join(',')}）`)

  // 星形图 K1,3：中心介数 = 3（三对叶子之间唯一路径都过它）
  const star = mk(['c', 'a', 'b', 'd'], [['c', 'a'], ['c', 'b'], ['c', 'd']])
  const starB = new Map(compute.betweennessCentrality(star).map((r) => [r.id, r.betweenness]))
  assert(starB.get('c') === 3, `星形中心介数应为 3（实测 ${starB.get('c')}）`)

  // 完全图 K4：没有必经之路，介数全 0
  const k4 = mk(['1', '2', '3', '4'], [['1', '2'], ['1', '3'], ['1', '4'], ['2', '3'], ['2', '4'], ['3', '4']])
  assert(compute.betweennessCentrality(k4).every((r) => r.betweenness === 0), 'K4 介数应全为 0')

  // 图谱指标
  const m4 = compute.graphMetrics(p4)
  assert(m4.n === 4 && m4.edges === 3 && m4.diameter === 3 && m4.components === 1,
    `P4 指标应为 4节点/3边/直径3/1分量（实测 ${m4.n}/${m4.edges}/${m4.diameter}/${m4.components}）`)

  // 回目解析：三种形态都要认
  assert(JSON.stringify(compute.parseChapter('第 18–19 回')) === '{"from":18,"to":19}', '回目区间解析')
  assert(compute.parseChapter('前史') === null, '非回目返回 null')

  // 汇总：每项必须带 scope 与 n —— 范围不清的数字是误导
  //
  // ⚠ engine 是模块命名空间，不是实例：必须 createEngine(数据) 才有 compute。
  //   直接 engine.compute 会 TypeError（本节曾因此崩过一次）。
  const dataMod = await load('data/index.js')
  const eng = engine.createEngine(dataMod)
  const full = eng.compute({ target: 81 })
  assert(typeof full.centrality.scope === 'string' && full.centrality.scope.length > 0,
    'centrality 必须带 scope（范围声明）')
  assert(typeof full.centrality.n === 'number', 'centrality 必须带 n（样本量）')
  assert(full.graph.scope && full.graph.n, 'graph 必须带 scope 与 n')
  // 可复算：同输入必须同输出
  const again = eng.compute({ target: 81 })
  assert(JSON.stringify(full.centrality.degree) === JSON.stringify(again.centrality.degree),
    '计算结果必须可复算（同输入同输出）')
  // 介数全量表必须覆盖所有在度表里的人，否则调用方按 id 查会出现「—」
  for (const d of full.centrality.degree) {
    assert(full.centrality.betweennessAll[d.id] !== undefined,
      `介数全量表应覆盖 ${d.id}`)
  }

  // ── 妖怪结局（demonSurvival，ADR-0015）──────────────────────
  //
  // 用**构造数据**验算法，不用真实数据验数字：
  // 真实数据的数字会随内容变化，写成断言等于把测试绑死在某一版数据上。
  const mkDemon = (id, outcome, fate) => ({ id, name: id, faction: 'demon', outcome, fate })
  const ds = compute.demonSurvival([
    mkDemon('a', 'slain', '被打死。'),
    mkDemon('b', 'slain', '被斩。'),
    mkDemon('c', 'taken', '被主人收回。'),
    mkDemon('d', 'converted', '被收编。'),
    mkDemon('e', 'escaped', '逃走未获。'),
    mkDemon('f', 'unknown', '原著未明写。'),
    { id: 'g', name: 'g', faction: 'pilgrim' }, // 非妖怪，不应计入
  ], [
    { id: 'lv1', demons: ['a', 'b'] },
    { id: 'lv2', demons: ['c'] },
    { id: 'lv3' },
  ])

  assert(ds.n === 6, `妖怪数应为 6（非 demon 阵营不计），实得 ${ds.n}`)
  assert(ds.tally.slain === 2 && ds.tally.taken === 1
    && ds.tally.converted === 1 && ds.tally.escaped === 1 && ds.tally.unknown === 1,
  '五类结局计数错误')
  // 分母排除 unknown：6 个里 1 个 unknown ⇒ 分母 5
  assert(ds.denominator === 5, `分母应排除 unknown（应为 5），实得 ${ds.denominator}`)
  assert(ds.survived === 3, `存活应为 taken+converted+escaped=3，实得 ${ds.survived}`)
  assert(Math.abs(ds.survivalRate - 3 / 5) < 1e-9, '存活率应为 3/5')
  // 关卡覆盖
  assert(ds.levels.withDemons === 2 && ds.levels.total === 3, '关卡覆盖计数错误')
  // 有结局但未挂关卡的：d/e/f 三个（f 是 unknown，也算未挂）
  assert(ds.notInAnyLevel.length === 3, `未挂关卡的应为 3 个，实得 ${ds.notInAnyLevel.length}`)
  assert(typeof ds.caveat === 'string' && ds.caveat.length > 0, '必须带 caveat 警示')

  // 分母为 0 时必须返回 null，不能返回 0 ——「0%」和「算不出来」是两回事
  const empty = compute.demonSurvival([mkDemon('x', 'unknown', '未明写。')], [])
  assert(empty.denominator === 0, 'unknown-only 时分母应为 0')
  assert(empty.survivalRate === null, '分母为 0 时存活率必须是 null，不是 0')

  // 汇总入口必须包含 demons
  assert(full.demons && typeof full.demons.n === 'number', 'computeAll 必须包含 demons 一项')
}

console.log('\n' + '-'.repeat(52))
console.log(`${checks} 项检查通过，${failures.length} 项失败。`)
for (const f of failures) console.log(`  FAIL ${f}`)
process.exit(failures.length ? 1 : 0)
