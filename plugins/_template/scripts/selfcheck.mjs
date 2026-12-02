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

// 2026-12-02 系列化：路由形态是「1 条书架 exact + 18 条操作 prefix（/<op>/<work>）」。
// 判据：① OPS 表恰好 18 个操作；② 注册循环遍历 OPS（路由数随之恒定）；
//      ③ 两条 kind 都在；④ 路径里不得出现 :param（DSH 不支持）。
const opsBlock = host.slice(host.indexOf('const OPS = {'), host.indexOf('\n}', host.indexOf('const OPS = {')))
const opCount = (opsBlock.match(/^  '?[a-z-]+'?:/gm) ?? []).length
assert(opCount === 18, `OPS 操作数应为 18（实测 ${opCount}）`)
assert(/for \(const \[op, compute\] of Object\.entries\(OPS\)\)/.test(host),
  '路由必须遍历 OPS 注册（否则路由数会与操作数脱节）')
assert(/kind: 'prefix'/.test(host), '操作路由必须是 prefix 形态')
assert(/kind: 'exact'/.test(host), '书架路由必须是 exact 形态')
assert(!/BASE \+ '[^']*:/.test(host), '路由路径不得含 :param 占位（DSH 只认 exact/prefix）')
assert(host.includes('workFromOpPath'), '必须由 handler 自行解析 work 段（DSH 不做参数解析）')
const toolCount = (host.match(/name: '__PREFIX___\w+'/g) ?? []).length
assert(toolCount >= 8, `工具数 ≥ 8（实测 ${toolCount}）`)

const client = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
assert(client.includes('ctx.slots.inject'), 'client 通过 slots 注册')
assert(!client.includes('document.body'), 'client 不写 document.body')

console.log('\n' + '-'.repeat(52))
console.log(`${checks} 项检查通过，${failures.length} 项失败。`)
for (const f of failures) console.log(`  FAIL ${f}`)
process.exit(failures.length ? 1 : 0)
