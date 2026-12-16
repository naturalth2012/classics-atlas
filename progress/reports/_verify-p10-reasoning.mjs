/**
 * P10 增量验证：思考过程显示（reasoning-delta 消费 + 折叠面板 + 思考强度）。
 */
import fs from 'node:fs'
const base = 'D:/DeepSeekBook/plugins/classics/'
let pass = 0, fail = 0
const check = (n, ok, d) => { if (ok) { pass++; console.log(`  ✓ ${n}${d ? '  ' + d : ''}`) } else { fail++; console.log(`  ✗ ${n}${d ? '  ' + d : ''}`) } }

console.log('═══ P10 思考过程显示验证 ═══\n')

console.log('【1】consumeStream 消费 reasoning-delta')
const llm = await import('file:///' + base + 'ai-llm.js')
check('REASONING_LIMIT 导出', llm.REASONING_LIMIT === 4000, String(llm.REASONING_LIMIT))
const mkStream = (chunks) => (async function* () { for (const c of chunks) yield c })()
const r1 = await llm.consumeStream(mkStream([
  { type: 'reasoning-delta', text: '先想A，' },
  { type: 'reasoning-delta', text: '再想B。' },
  { type: 'text-delta', text: '答案' },
  { type: 'usage', usage: { inputTokens: 10, outputTokens: 5, reasoningTokens: 3 } },
  { type: 'finish', reason: { kind: 'stop' } },
]))
check('reasoning 累积', r1.ok && r1.reasoning === '先想A，再想B。', JSON.stringify(r1.reasoning))
check('text 仍正常', r1.text === '答案')
check('usage 仍正常', r1.usage && r1.usage.reasoningTokens === 3)
const r2 = await llm.consumeStream(mkStream([
  { type: 'text-delta', text: '只有答案' },
  { type: 'finish', reason: { kind: 'stop' } },
]))
check('无 reasoning 时为空串', r2.ok && r2.reasoning === '', JSON.stringify(r2.reasoning))
// 超长截断
const r3 = await llm.consumeStream(mkStream([
  { type: 'reasoning-delta', text: 'x'.repeat(5000) },
  { type: 'finish', reason: { kind: 'stop' } },
]))
check('reasoning 截断到上限', r3.ok && r3.reasoning.length === 4000, String(r3.reasoning.length))

console.log('\n【2】askOnce 返回 reasoning')
const sel = { provider: 'p', model: 'm' }
let seen = null
const streamFn = (o) => { seen = o; return mkStream([
  { type: 'reasoning-delta', text: '思考中…' },
  { type: 'text-delta', text: '答案' },
  { type: 'finish', reason: { kind: 'stop' } },
]) }
const a1 = await llm.askOnce({ question: 'q', bookTitle: 'sanguo', sources: [{ id: 'sg-p01', text: '片段' }], selection: sel, streamFn, scope: 'book' })
check('askOnce 带 reasoning', a1.ok && a1.reasoning === '思考中…', JSON.stringify(a1.reasoning))
// reasoningEffort 透传
let seen2 = null
const streamFn2 = (o) => { seen2 = o; return mkStream([{ type: 'finish', reason: { kind: 'stop' } }]) }
await llm.askOnce({ question: 'q', bookTitle: 'sanguo', sources: [{ id: 'x', text: 'y' }], selection: { ...sel, reasoningEffort: 'high' }, streamFn: streamFn2, scope: 'book' })
check('reasoningEffort 透传给 llm.stream', seen2 && seen2.reasoningEffort === 'high', String(seen2 && seen2.reasoningEffort))

console.log('\n【3】Host 路由与工具')
const idx = await import('file:///' + base + 'index.js')
const tools = [], routes = []
const fakeCtx = { tools: { register(d) { tools.push(d) } }, effect(f) { try { f() } catch { } }, webServer: { register(r) { routes.push(r) } }, connection: { requestRejection: () => undefined }, inject(d, f) { try { f(fakeCtx) } catch { } }, get() { return undefined } }
idx.apply(fakeCtx, {})
const t = tools.find(x => x.name.endsWith('ask_ai'))
check('工具 model schema 含 reasoningEffort', !!(t && t.parameters.properties.model.properties.reasoningEffort))
check('工具返回附思考过程', /模型思考过程/.test(fs.readFileSync(base + 'index.js', 'utf8')))
const hostSrc = fs.readFileSync(base + 'index.js', 'utf8')
check('/models 暴露 reasoning.efforts', /reasoning\.efforts/.test(hostSrc) && /efforts\.map/.test(hostSrc))
check('/ask-ai 响应带 reasoning', /reasoning: r\.reasoning \|\| ''/.test(hostSrc))
check('reasoning 不写进 aiHistory', !/buildRecord\([^)]*reasoning/.test(hostSrc))

console.log('\n【4】client 接线')
const cl = fs.readFileSync(base + 'client.js', 'utf8')
check('思考强度 state', /const \[effort, setEffort\] = React\.useState\(''\)/.test(cl))
check('思考强度下拉', /jcp-ai-effort/.test(cl) && /aiEffortLabel/.test(cl))
check('ask 传 reasoningEffort', /reasoningEffort: effort/.test(cl))
check('折叠思考面板', /jcp-ai-think/.test(cl) && /reasoningOpen/.test(cl))
check('默认展开', /useState\(true\)/.test(cl))
check('思考面板仅 answer.reasoning 时显示', /answer\.reasoning\s*\n\s*\? h\('div'/.test(cl))
check('思考说明标注非原文非结论', /aiThinkNote/.test(cl) && /不是原文摘录/.test(cl))
check('切书/提问重置思考态', /setReasoningOpen\(true\)/.test(cl))
for (const k of ['aiEffortLabel', 'aiEffortDefault', 'aiThinkTitle', 'aiThinkChars', 'aiThinkNote']) {
  check(k + ' 中英各一', (cl.match(new RegExp(k + ':', 'g')) || []).length === 2)
}

console.log(`\n${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
