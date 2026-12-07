/**
 * P4-d 增量验证：usage / 多轮 / no-context / 回答持久化 / 历史预览 / 真实版本。
 */
import fs from 'node:fs'
const base='D:/DeepSeekBook/plugins/classics/'
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P4-d 增量验证 ═══\n')

console.log('【1】usage 收集')
const llm=await import('file:///' + base + 'ai-llm.js')
const fakeStream = async function*(){
  yield {type:'text-delta', text:'关羽[来源: sg-p03]'}
  yield {type:'usage', usage:{inputTokens:100, outputTokens:50}}
  yield {type:'finish', reason:{kind:'stop'}}
}
const out=await llm.consumeStream(fakeStream())
check('consumeStream 收 usage', out.ok && out.usage && out.usage.outputTokens===50, JSON.stringify(out.usage))
const out2=await llm.consumeStream(async function*(){ yield {type:'text-delta',text:'x'}; yield {type:'finish',reason:{kind:'stop'}} })
check('usage 缺失如实 undefined', out2.ok && !('usage' in out2) || out2.usage===undefined, 'usage='+JSON.stringify(out2.usage))

console.log('\n【2】多轮 context')
check('askOnce 接受 history 参数', llm.askOnce.length>=1 && /history/.test(fs.readFileSync(base+'ai-llm.js','utf8')))
const src=fs.readFileSync(base+'ai-llm.js','utf8')
check('histBlock 附进 userText', /histBlock,\n?\s*'## 用户问题'/.test(src) || /histBlock,/.test(src))
check('历史截断 3 轮', /slice\(-3\)/.test(src))
check('每轮 q/a 截断', /slice\(0, 300\)/.test(src) && /slice\(0, 400\)/.test(src))

console.log('\n【3】no-context（兜底删除）')
const idxSrc=fs.readFileSync(base+'index.js','utf8')
check('兜底硬塞已删除', !/兜底：若还没片段/.test(idxSrc))
check('工具侧 no-context 文案', idxSrc.includes('这套数据里没有与问题相关的记录'))
check('路由侧 no-context reason', /reason: 'no-context'/.test(idxSrc))
const cl=fs.readFileSync(base+'client.js','utf8')
check('client no-context 文案', /aiNoContext/.test(cl))
const zh=fs.readFileSync(base+'locale/zh.json','utf8').includes('aiNoContext') || /aiNoContext: '/.test(cl)
check('aiNoContext 中英各一', (cl.match(/aiNoContext:/g)||[]).length===2)

console.log('\n【4】真实版本')
check('AI_PLUGIN_VERSION 读取 package.json', /AI_PLUGIN_VERSION = String\(JSON\.parse/.test(idxSrc))
check('不再硬编码 engineVersion: \'1\'', !/engineVersion: '1'/.test(idxSrc))
const pkg=JSON.parse(fs.readFileSync(base+'package.json','utf8'))
check('package.json 有 version', !!pkg.version, pkg.version)

console.log('\n【5】回答持久化（aiCurrent）')
check('ai-state POST 支持 aiCurrent', /aiCurrent must be object|patch\.aiCurrent = cur/.test(idxSrc))
check('ai-state GET 返回 aiCurrent', /aiCurrent: st\.aiCurrent \|\| null/.test(idxSrc))
check('client saveCurrent 调用', /saveCurrent\(\{ question: q/.test(cl))
check('client 恢复 aiCurrent', /aiCurrent\[workId\]/.test(cl))
check('写失败提示条', /jcp-ai-state-warn/.test(cl))
check('aiStateWarn 中英各一', (cl.match(/aiStateWarn:/g)||[]).length===2)

console.log('\n【6】历史预览与展开（P5 改版后：rail 列表 + openHistory 回填右栏）')
check('历史行可点开', /jcp-ai-history-open/.test(cl))
check('rail 布局容器', /jcp-ai-body/.test(cl) && /jcp-ai-rail/.test(cl) && /jcp-ai-pane/.test(cl))
check('窄屏堆叠降级', /@media \(max-width: 760px\)[\s\S]*?jcp-ai-body \{ flex-direction: column/.test(cl))
check('openHistory 回填 answer', /setAnswer\(\{ id: x\.id, answer: x\.answer/.test(cl))
check('当前条高亮', /data-active/.test(cl))

console.log('\n【7】记录链字段')
const hist=await import('file:///' + base + 'ai-history.js')
const rec=hist.buildRecord({work:'x',question:'q',selection:{provider:'p',model:'m'},citedIds:[],answer:'a',
  engineVersion:'0.3.0', usage:{inputTokens:1,outputTokens:2}, turn:3})
check('记录带 usage', rec.usage && rec.usage.outputTokens===2)
check('记录带 turn', rec.turn===3)
check('记录带真实版本', rec.engineVersion==='0.3.0')

console.log('\n【8】运行时接线（apply 实测）')
const idx=await import('file:///' + base + 'index.js')
const tools=[],routes=[]
const fakeCtx={tools:{register(d){tools.push(d)}},effect(f){try{f()}catch{}},webServer:{register(r){routes.push(r)}},connection:{requestRejection:()=>undefined},inject(d,f){try{f(fakeCtx)}catch(e){console.log('inject fail:',e.message)}},
  get(){ return undefined },
  llm:{ stream(){ throw new Error('不应调到 LLM') } }}
idx.apply(fakeCtx,{})
const t=tools.find(x=>x.name==='classics_ask_ai')
// 模拟 no-context：无关问题 + 显式给模型；exec 提供可用的 llm mock（stream 一调就抛，证明没调到）
const execMock={ agent:{ ctx:{ llm:{ stream(){ throw new Error('不应调到 LLM') } } } } }
const r1=await t.execute({question:'量子力学的波粒二象性', work:'sanguo', model:{provider:'fake',model:'fake'}}, execMock)
check('无关问题不调 LLM', r1.text.includes('没有与问题相关的记录'), r1.text.slice(0,40))
// ai-state 双写路由实测：mock req 需要 on（readBody 消费 POST body）
const stateRoute=routes.find(r=>r.path.endsWith('/ai-state'))
const payloadStr=JSON.stringify({aiCurrent:{sanguo:{question:'q',answer:'a'}}})
const fakeReq={method:'POST',url:'/plugins/classics-atlas/ai-state/sanguo',headers:{},
  on(ev,cb){ if(ev==='data') setImmediate(()=>cb(Buffer.from(payloadStr))); if(ev==='end') setImmediate(cb) },
  destroy(){} }
const res={code:0,body:'',writeHead(c){this.code=c},end(b){if(b)this.body=b}}
await stateRoute.handler(fakeReq,res)
const out3=JSON.parse(res.body||'{}')
check('ai-state POST aiCurrent 写入', out3.ok===true && out3.aiCurrent && out3.aiCurrent.sanguo && out3.aiCurrent.sanguo.answer==='a')

console.log(`\n${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
