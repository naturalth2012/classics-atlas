/**
 * 势力页端到端验证：FactionView 读的每个字段是否都在路由响应里。
 * 这是 G21 的手工加严版（G21 只查登记的 RESOURCE_READS 变量）。
 */
const mod = await import('file:///D:/DeepSeekBook/plugins/classics/index.js?v=' + Date.now())
const routes = []
mod.apply({
  inject(deps, fn) {
    if (deps.includes('tools')) fn({ tools: { register: () => () => {} }, effect: (f) => f() })
    if (deps.includes('webServer')) fn({ webServer: { register: (r) => { routes.push(r); return () => {} } }, connection: {}, effect: (f) => f() })
  }, effect: (f) => f(),
})

function findRoute(p) {
  const e = routes.find((r) => r.kind === 'exact' && p === r.path)
  if (e) return e
  let best
  for (const r of routes) {
    if (r.kind === 'prefix' && (p === r.path || p.startsWith(r.path + '/'))) {
      if (!best || r.path.length > best.path.length) best = r
    }
  }
  return best
}

async function call(url) {
  const route = findRoute(url.split('?')[0])
  if (!route) throw new Error('无路由: ' + url)
  let body = null
  await route.handler({ url, headers: {}, method: 'GET' },
    { statusCode: 200, setHeader() {}, writeHead() {}, end(b) { body = b } })
  return JSON.parse(body)
}

const BASE = '/plugins/classics-atlas'
const ov = await call(`${BASE}/factions/sanguo`)
console.log('=== /factions/sanguo ===')
console.log('键:', Object.keys(ov).join(', '))
console.log('势力数:', ov.total, '| 空:', ov.empty.join(',') || '无')

const READS_OV = [
  ['factions[].id', () => ov.factions.every((f) => f.id)],
  ['factions[].name', () => ov.factions.every((f) => f.name)],
  ['factions[].color', () => ov.factions.every((f) => f.color !== undefined)],
  ['factions[].memberCount', () => ov.factions.every((f) => typeof f.memberCount === 'number')],
  ['factions[].isEmpty', () => ov.factions.every((f) => typeof f.isEmpty === 'boolean')],
  ['empty', () => Array.isArray(ov.empty)],
  ['unregistered', () => Array.isArray(ov.unregistered)],
]
let bad = 0
for (const [n, fn] of READS_OV) { if (!fn()) { console.log('  ✗', n); bad++ } }
console.log(`  ${READS_OV.length - bad}/${READS_OV.length} 通过`)

// 每个势力都试一次 detail
console.log('\n=== /faction/sanguo?id=<每个势力> ===')
for (const f of ov.factions) {
  const d = await call(`${BASE}/faction/sanguo?id=${encodeURIComponent(f.id)}`)
  if (d.error) { console.log(`  ✗ ${f.id}: ${d.error}`); bad++; continue }
  const ok = d.faction && d.faction.name && typeof d.memberCount === 'number'
    && Array.isArray(d.members) && Array.isArray(d.outward) && Array.isArray(d.inbound)
    && Array.isArray(d.events) && Array.isArray(d.eras)
    && (d.span === null || typeof d.span.from === 'number')
  if (!ok) { console.log(`  ✗ ${f.id} 字段不全`); bad++ }
  else console.log(`  ✓ ${f.name.padEnd(5)} 成员${String(d.memberCount).padStart(2)} 事件${String(d.events.length).padStart(2)} 纪元${d.eras.length}${d.span ? ' 跨度' + d.span.from + '-' + d.span.to : ''}`)
}

// 中文名解析（G19 已判，这里再验一次端到端）
console.log('\n=== 中文名解析 ===')
const byName = await call(`${BASE}/faction/sanguo?id=${encodeURIComponent('蜀汉')}`)
console.log('  传「蜀汉」→', byName.faction ? byName.faction.name : '失败')

console.log('')
console.log(bad === 0 ? '✓ 全部字段与路由正常' : `✗ ${bad} 项异常`)
process.exit(bad === 0 ? 0 : 1)
