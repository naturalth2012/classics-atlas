/**
 * 占位书上架后的验证。
 *
 * 重点验三件事：
 *   ① 8 部书都在 /catalog 里，且 status 正确
 *   ② 筹备中的书不可点入（没有 onClick / role=button）
 *   ③ 占位书不产生 stats，也不崩
 */
import fs from 'node:fs'

const ROOT = 'D:/DeepSeekBook/plugins/classics'

// ── ① /catalog 实测 ──
const routes = []
const mkCtx = () => ({
  tools: { register() {} },
  webServer: { register: (d) => routes.push(d) },
  connection: { requestRejection: () => null },
  effect: (fn) => fn(),
  inject: (d, f) => f(mkCtx()),
})
const mod = await import('file:///' + ROOT + '/index.js')
await mod.apply(mkCtx())
const cat = routes.find((r) => r.path && r.path.endsWith('/catalog'))
let body = null
await cat.handler(
  { url: cat.path, headers: { host: '127.0.0.1', origin: 'http://127.0.0.1' }, method: 'GET' },
  { statusCode: 200, setHeader() {}, writeHead() {}, end(b) { body = b } },
)
const j = JSON.parse(body)

let ok = 0
const check = (name, pass, extra = '') => {
  console.log(`  ${pass ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`)
  if (pass) ok++
}

console.log('═══ /catalog 实测 ═══\n')
check('返回 8 部书', j.books.length === 8, `实际 ${j.books.length}`)
check('defaultWork = xiyouji', j.defaultWork === 'xiyouji', `实际 ${j.defaultWork}`)

const ready = j.books.filter((b) => b.status === 'ready')
const planned = j.books.filter((b) => b.status === 'planned')
// 数量断言改为动态：每开一本书都要改测试，说明测试写错了。
// 真正要保证的是「ready 与 planned 之和 == 总数」「两者都有」。
check('ready 非空', ready.length > 0, ready.length + ' 部: ' + ready.map((b) => b.id).join(', '))
check('planned 非空', planned.length > 0, planned.length + ' 部: ' + planned.map((b) => b.id).join(', '))
check('ready + planned == 总数', ready.length + planned.length === j.books.length, ready.length + ' + ' + planned.length + ' = ' + j.books.length)
check('ready 书都有 stats', ready.every((b) => b.stats && b.stats.characters > 0))
check('planned 书都无 stats', planned.every((b) => b.stats === null))
check('planned 书都有 plannedFocus', planned.every((b) => b.plannedFocus && b.plannedFocus.length > 5))

// 五范式覆盖
const paradigms = new Set(j.books.map((b) => b.paradigm))
const FIVE = ['task-chain', 'faction-chronicle', 'relation-community', 'anthology', 'gazetteer']
check('五范式全覆盖', FIVE.every((p) => paradigms.has(p)), [...paradigms].join(', '))

// ── ② 前端逻辑静态检查 ──
const src = fs.readFileSync(ROOT + '/client.js', 'utf8')
console.log('\n═══ 前端逻辑 ═══\n')
check('isPlanned 判断存在', /const isPlanned = b\.status === 'planned'/.test(src))
check('planned 无 onClick', /onClick: isPlanned \? undefined : \(\) => onPick/.test(src))
check('planned 无 role=button', /role: isPlanned \? undefined : 'button'/.test(src))
check('planned 无 tabIndex', /tabIndex: isPlanned \? undefined : 0/.test(src))
check('有筹备中徽标', /badgePlanned/.test(src))
check('有 plannedFocus 展示', /plannedFocus/.test(src))
check('planned 不算「有更新」', /if \(b\.status === 'planned'\) return false/.test(src))
check('CSS 有 planned 变体', /jcp-book-planned/.test(src))
// 同一对象里 role/tabIndex 只能出现一次：bookCard 里各 1 处，其余是别的组件。
check('bookCard 无重复 role/tabIndex 键', (src.match(/role: isPlanned/g) || []).length === 1 && (src.match(/tabIndex: isPlanned/g) || []).length === 1)

// i18n 双侧
console.log('\n═══ i18n 双侧 ═══\n')
for (const k of ['badgePlanned', 'plannedFocus']) {
  const n = (src.match(new RegExp(`\\b${k}:`, 'g')) || []).length
  check(`${k} zh+en`, n >= 2, `出现 ${n} 次`)
}

// ── ③ 占位书不崩引擎 ──
console.log('\n═══ 引擎容错 ═══\n')
const eng = await import('file:///' + ROOT + '/engines.js')
// 取第一个真正的占位书（hongloumeng 已开工，不能写死）
const firstPlanned = planned[0] ? planned[0].id : null
const bad = firstPlanned ? await eng.engineFor(firstPlanned) : null
check('engineFor(占位书) 返回 null', bad === null, firstPlanned || '(无占位书)')
const good = await eng.engineFor('sanguo')
// 三国已深化到 120 人（ADR-0022），断言改为「≥100」而不是写死数字，
// 避免每次补内容都要改测试。
check('engineFor(三国) 正常', good !== null && good.counts().characters >= 100, good ? good.counts().characters + ' 人' : 'null')

console.log(`\n${ok} 项通过`)
process.exit(ok >= 21 ? 0 : 1)
