/**
 * 总审核：修复前后对比实测（六项任务的整体效果）。
 */
const idx = await import('file:///D:/DeepSeekBook/plugins/classics/index.js')
const tools = []
let captured = null
const fakeCtx = { tools: { register(d) { tools.push(d) } }, effect(f) { try { f() } catch { } }, webServer: { register() { } }, connection: { requestRejection: () => undefined }, inject(d, f) { try { f(fakeCtx) } catch { } }, get() { return undefined } }
idx.apply(fakeCtx, {})
const t = tools.find(x => x.name.endsWith('ask_ai'))
const exec = { agent: { ctx: { llm: { stream(o) { captured = o; return (async function* () { yield { type: 'finish', reason: { kind: 'stop' } } })() } } } } }

const kindOf = (blk) => {
  const m = blk.match(/（([a-z]+)/)
  return m ? m[1] : '?'
}

console.log('═══ 审核基准：修复前 vs 修复后 ═══\n')
const cases = [
  ['关羽为什么离开曹操', '2条60字summary（175字），无 relations'],
  ['赤壁之战的经过', '1条地名20字（108字），事件素材缺失'],
  ['空城计的真相', '无命中（拒答 no-context）'],
  ['诸葛亮和司马懿的关系', '漏掉诸葛亮↔司马懿互指边'],
]
for (const [q, before] of cases) {
  captured = null
  await t.execute({ question: q, work: 'sanguo', scope: 'book', model: { provider: 'f', model: 'f' } }, exec)
  const ut = captured.messages[0].content[0].text
  const blocks = ut.split(/\n\n/).filter(x => x.startsWith('['))
  const kinds = {}
  for (const blk of blocks) { const k = kindOf(blk); kinds[k] = (kinds[k] || 0) + 1 }
  console.log('「' + q + '」')
  console.log('  修复前: ' + before)
  console.log('  修复后: ' + blocks.length + ' 片段 ' + ut.length + ' 字，类型: ' + JSON.stringify(kinds))
  console.log('')
}
