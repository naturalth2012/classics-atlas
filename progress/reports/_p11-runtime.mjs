/**
 * P11 运行时实测：历史删除路由（子进程 + 临时 DSH_PROFILE_DIR 隔离）。
 * 由 _verify-p11-delete.mjs 的【2】节引用；本脚本独立运行。
 */
import fs from 'node:fs'

const base = 'D:/DeepSeekBook/plugins/classics/'
const tmp = 'D:/DeepSeekBook/progress/reports/_p11-runtime-store'
fs.rmSync(tmp, { recursive: true, force: true })
fs.mkdirSync(tmp + '/classics-atlas', { recursive: true })

const hist = await import('file:///' + base + 'ai-history.js')
const rA = hist.buildRecord({ work: 'sanguo', question: '问题A', selection: { provider: 'p', model: 'm' }, citedIds: ['sg-p01'], answer: '答A', engineVersion: '0.1.0' })
const rB = hist.buildRecord({ work: 'sanguo', question: '问题B', selection: { provider: 'p', model: 'm' }, citedIds: [], answer: '答B', engineVersion: '0.1.0' })
const rX = hist.buildRecord({ work: 'xiyouji', question: '问题X', selection: { provider: 'p', model: 'm' }, citedIds: [], answer: '答X', engineVersion: '0.1.0' })
fs.writeFileSync(tmp + '/classics-atlas/state.json', JSON.stringify({
  version: 1, aiModel: null,
  aiHistory: [rA, rB, rX],
  aiCurrent: { sanguo: { question: rA.question, answer: rA.answer, questionHash: rA.questionHash } },
}), 'utf8')

process.env.DSH_PROFILE_DIR = tmp

const idx = await import('file:///' + base + 'index.js')
const routes = []
const fakeCtx = { tools: { register() { } }, effect(f) { try { f() } catch { } }, webServer: { register(r) { routes.push(r) } }, connection: { requestRejection: () => undefined }, inject(d, f) { try { f(fakeCtx) } catch { } }, get() { return undefined } }
idx.apply(fakeCtx, {})

let pass = 0, fail = 0
const check = (n, ok, d) => { if (ok) { pass++; console.log(`  ✓ ${n}${d ? '  ' + d : ''}`) } else { fail++; console.log(`  ✗ ${n}${d ? '  ' + d : ''}`) } }

// DSH 真实语义：最长前缀优先（/ai-history-delete 比 /ai-history 长）
  const match = (p) => { let best = null; for (const r of routes) { if (r.kind !== 'prefix') continue; if (p !== r.path && !p.startsWith(r.path + '/')) continue; if (!best || r.path.length > best.path.length) best = r } return best }
  const call = async (path, body) => {
    const r = match(path)
  const payload = body ? JSON.stringify(body) : ''
  const res = { code: 0, body: '', writeHead(c) { this.code = c }, end(b) { if (b) this.body = b } }
  const req = { method: body ? 'POST' : 'GET', url: path, headers: {}, on(ev, cb) { if (ev === 'data') setImmediate(() => cb(Buffer.from(payload))); if (ev === 'end') setImmediate(cb) }, destroy() { } }
  await r.handler(req, res)
  return { code: res.code, body: JSON.parse(res.body || '{}') }
}

const readState = () => JSON.parse(fs.readFileSync(tmp + '/classics-atlas/state.json', 'utf8'))

console.log('═══ P11 运行时实测 ═══\n')

// ① 删除路由已注册
check('ai-history-delete 路由注册', routes.some(r => r.path.endsWith('/ai-history-delete')))

// ② 单条删除（sanguo 的 rA）
const d1 = await call('/plugins/classics-atlas/ai-history-delete/sanguo', { id: rA.id })
check('删除单条成功', d1.body.ok === true && d1.body.removed === rA.id, 'remaining=' + d1.body.remaining)
const s1 = readState()
check('盘上 sanguo 只剩 1 条', s1.aiHistory.filter(x => x.work === 'sanguo').length === 1)
check('xiyouji 的记录不受影响', s1.aiHistory.some(x => x.id === rX.id))
check('aiCurrent 连带清理（questionHash 匹配）', !(s1.aiCurrent && s1.aiCurrent.sanguo))

// ③ 跨书删除禁止：用 sanguo 路径删 xiyouji 的记录
const d2 = await call('/plugins/classics-atlas/ai-history-delete/sanguo', { id: rX.id })
check('跨书删除无效果', d2.body.ok === true && readState().aiHistory.some(x => x.id === rX.id), 'xiyouji 记录仍在')

// ④ 缺参数 400
const d3 = await call('/plugins/classics-atlas/ai-history-delete/sanguo', {})
check('缺 id/clear 返回 400', d3.code === 400)

// ⑤ 清空本书
const d4 = await call('/plugins/classics-atlas/ai-history-delete/sanguo', { clear: true })
check('清空本书成功', d4.body.ok === true && d4.body.cleared === true)
const s4 = readState()
check('盘上 sanguo 0 条', s4.aiHistory.filter(x => x.work === 'sanguo').length === 0)
check('xiyouji 记录仍在（clear 只清本书）', s4.aiHistory.some(x => x.id === rX.id))

console.log(`\n${pass} 项通过，${fail} 项失败`)
fs.rmSync(tmp, { recursive: true, force: true })
process.exit(fail ? 1 : 0)
