/**
 * P9 增量验证：AI 自答（scope=free）—— 不检索片段、无出处、有警示。
 *
 * 覆盖：ai-llm（systemPrompt/askOnce）、host 路由、Agent 工具、记录链、client 接线。
 */
import fs from 'node:fs'
const base = 'D:/DeepSeekBook/plugins/classics/'
let pass = 0, fail = 0
const check = (n, ok, d) => { if (ok) { pass++; console.log(`  ✓ ${n}${d ? '  ' + d : ''}`) } else { fail++; console.log(`  ✗ ${n}${d ? '  ' + d : ''}`) } }

console.log('═══ P9 AI 自答（scope=free）验证 ═══\n')

console.log('【1】ai-llm systemPrompt / askOnce')
const llm = await import('file:///' + base + 'ai-llm.js')
const pFree = llm.systemPrompt('西游记', 'free')
const pBook = llm.systemPrompt('西游记', 'book')
const pAll = llm.systemPrompt('西游记', 'all')
check('free prompt 声明「AI 自答」', /AI 自答/.test(pFree))
check('free prompt 要求声明「不是原文摘录」', /不是原文摘录/.test(pFree))
check('free prompt 禁止 [来源: ...]', /不得输出 \[来源/.test(pFree) || /不要编造片段 id/.test(pFree))
check('free prompt 不要求基于资料片段', !/必须严格基于下面提供的「资料片段」/.test(pFree))
check('book/all prompt 仍强制引用格式', pBook.includes('[来源: 片段id]') && pAll.includes('[来源: 片段id]'))
check('book/all prompt 仍含无出处拒答', pBook.includes('没有相关记录') && pAll.includes('没有相关记录'))

// askOnce free：无 sources 也不拒答
let seen = null
const mkStream = (text) => async function* () {
  yield { type: 'text-delta', text }
  yield { type: 'finish', reason: { kind: 'stop' } }
}
const streamFn = (opts) => { seen = opts; return mkStream('这是 AI 的理解，不是原文摘录。关羽是……')( ) }
const rFree = await llm.askOnce({ question: '关羽是谁', bookTitle: 'sanguo', sources: [], selection: { provider: 'p', model: 'm' }, streamFn, scope: 'free' })
check('free 无 sources 不拒答', rFree.ok === true, rFree.reason || 'ok')
check('free system 是 AI 自答 prompt', seen && /AI 自答/.test(seen.system))
check('free userText 无「资料片段」块', seen && !/## 资料片段/.test(seen.messages[0].content[0].text))
// free 下模型若输出 [来源: id] 也不采纳
const streamCite = (opts) => mkStream('答案[来源: sg-p01]')()
const rCite = await llm.askOnce({ question: 'q', bookTitle: 'sanguo', sources: [], selection: { provider: 'p', model: 'm' }, streamFn: streamCite, scope: 'free' })
check('free 不采纳伪造引用', Array.isArray(rCite.citedIds) && rCite.citedIds.length === 0, JSON.stringify(rCite.citedIds))
// 对照：book 无 sources 仍拒答
const rBook = await llm.askOnce({ question: 'q', bookTitle: 'sanguo', sources: [], selection: { provider: 'p', model: 'm' }, streamFn, scope: 'book' })
check('book 无 sources 仍拒答 no-context', rBook.ok === false && rBook.reason === 'no-context')

console.log('\n【2】记录链 scope=free')
const hist = await import('file:///' + base + 'ai-history.js')
const recFree = hist.buildRecord({ work: 'sanguo', question: 'q', selection: { provider: 'p', model: 'm' }, citedIds: [], answer: 'a', engineVersion: '0.1.0', scope: 'free' })
check('free 记录带 scope', recFree.scope === 'free')
const recBook = hist.buildRecord({ work: 'sanguo', question: 'q', selection: { provider: 'p', model: 'm' }, citedIds: [], answer: 'a', engineVersion: '0.1.0', scope: 'book' })
check('book 记录不带 scope', recBook.scope === undefined)

console.log('\n【3】Host 路由与工具')
const idx = await import('file:///' + base + 'index.js')
const tools = [], routes = []
const fakeCtx = { tools: { register(d) { tools.push(d) } }, effect(f) { try { f() } catch { } }, webServer: { register(r) { routes.push(r) } }, connection: { requestRejection: () => undefined }, inject(d, f) { try { f(fakeCtx) } catch { } }, get() { return undefined } }
idx.apply(fakeCtx, {})
const t = tools.find(x => x.name.endsWith('ask_ai'))
check('工具 scope enum 含 free', Array.isArray(t?.parameters?.properties?.scope?.enum) && t.parameters.properties.scope.enum.includes('free'), JSON.stringify(t?.parameters?.properties?.scope?.enum))

let captured = null
const execMock = { agent: { ctx: { llm: { stream(o) { captured = o; return mkStream('AI 自答内容')() } } } } }
const rTool = await t.execute({ question: '关羽是谁', work: 'sanguo', scope: 'free', model: { provider: 'f', model: 'f' } }, execMock)
check('工具 free 模式有响应', typeof rTool.text === 'string' && rTool.text.includes('AI 自答内容'), rTool.text.slice(0, 40))
check('工具 free 调用了 LLM', captured !== null)
if (captured) {
  check('工具 free system 为自答 prompt', /AI 自答/.test(captured.system))
  check('工具 free 不塞资料片段', !/## 资料片段/.test(captured.messages[0].content[0].text))
}

// 路由：free 不检索、不拒答（mock webCtx.llm）
const askRoute = routes.find(r => r.path.endsWith('/ask-ai'))
check('/ask-ai 路由存在', !!askRoute)
if (askRoute) {
  let routeCaptured = null
  // 构造一个能返回 llm 的 webCtx：apply 时 webCtx 来自 ctx.inject 的 fakeCtx，
  // 这里用 route 的 handler 需要 webCtx.get('llm')——fakeCtx.get 返回 undefined，
  // 所以路由层会走 llm-service-missing。改为检查源码里的 scope 处理。
  const hostSrc = fs.readFileSync(base + 'index.js', 'utf8')
  check('路由 scope 支持 free', /input\.scope === 'free' \? 'free'/.test(hostSrc))
  check('路由 free 不因无片段拒答', /scope !== 'free' && !sources\.length/.test(hostSrc))
  check('路由 free 不检索', /scope === 'free'\s*\n\s*\? \{ out: \[\], books: \[\], failed: \[\] \}/.test(hostSrc))
  check('ai-state 允许 aiScope=free', /aiScope must be book\|all\|free/.test(hostSrc))
}

console.log('\n【4】client 接线')
const cl = fs.readFileSync(base + 'client.js', 'utf8')
check('第三个 scope 按钮', /aiScopeFree/.test(cl) && /pickScope\('free'\)/.test(cl))
check('free 模式警示条', /jcp-ai-free-warn/.test(cl) && /aiFreeWarn/.test(cl))
check('free 无引用提示', /aiFreeNoCite/.test(cl))
check('恢复 aiScope 支持 free', /st\.aiScope === 'all' \|\| st\.aiScope === 'free'/.test(cl))
check('openHistory 传 scope', /scope: x\.scope/.test(cl))
check('aiScopeFree 中英各一', (cl.match(/aiScopeFree:/g) || []).length === 2)
check('aiFreeWarn 中英各一', (cl.match(/aiFreeWarn:/g) || []).length === 2)
check('aiFreeNoCite 中英各一', (cl.match(/aiFreeNoCite:/g) || []).length === 2)

console.log(`\n${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
