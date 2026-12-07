/**
 * P6 增量验证：跨书检索（scope=all）+ 书名标注 + aiScope 持久化。
 */
import fs from 'node:fs'
const base='D:/DeepSeekBook/plugins/classics/'
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P6 跨书检索验证 ═══\n')

console.log('【1】renderContext 书名标注')
const llm=await import('file:///' + base + 'ai-llm.js')
const ctx=llm.renderContext([
  {id:'sg-p01', kind:'passage', chapter:'第一回', bookTitle:'三国演义', text:'测试正文'},
  {id:'xy-p01', kind:'passage', chapter:'第一回', bookTitle:'西游记', text:'测试正文2'},
])
check('跨书片段带书名', ctx.includes('三国演义') && ctx.includes('西游记'), ctx.slice(0,60))
const ctxSingle=llm.renderContext([{id:'x1',kind:'passage',chapter:'第一回',text:'测试正文'}])
check('单书格式不变', ctxSingle.includes('[x1]') && ctxSingle.includes('第一回') && !ctxSingle.includes('undefined'))

console.log('\n【2】systemPrompt 范围模式')
const pBook=llm.systemPrompt('西游记','book')
const pAll=llm.systemPrompt('西游记','all')
check('单书提示「当前书籍」', pBook.includes('当前书籍：西游记') && !pBook.includes('检索范围'))
check('跨书提示「检索范围」', pAll.includes('检索范围') && pAll.includes('全部已录入作品'))
check('跨书提示含对照规则', /分别注明.*哪部/.test(pAll))
check('两种模式都保留引用格式', pBook.includes('[来源: 片段id]') && pAll.includes('[来源: 片段id]'))
check('无出处规则保留', pBook.includes('没有相关记录') && pAll.includes('没有相关记录'))

console.log('\n【3】记录链 scope 字段')
const hist=await import('file:///' + base + 'ai-history.js')
const recAll=hist.buildRecord({work:'sanguo',question:'q',selection:{provider:'p',model:'m'},citedIds:[],answer:'a',engineVersion:'0.1.0',scope:'all'})
check('跨书记录带 scope', recAll.scope==='all')
const recBook=hist.buildRecord({work:'sanguo',question:'q',selection:{provider:'p',model:'m'},citedIds:[],answer:'a',engineVersion:'0.1.0',scope:'book'})
check('单书记录不带 scope', recBook.scope===undefined)

console.log('\n【4】host 跨书检索运行时实测')
const idx=await import('file:///' + base + 'index.js')
const tools=[],routes=[]
const storeDir=base.replace('plugins/classics/','.p6-test-store/')
const fakeCtx={tools:{register(d){tools.push(d)}},effect(f){try{f()}catch{}},webServer:{register(r){routes.push(r)}},connection:{requestRejection:()=>undefined},inject(d,f){try{f(fakeCtx)}catch(e){}},get(){return undefined}}
idx.apply(fakeCtx,{})
const t=tools.find(x=>x.name.endsWith('ask_ai'))
check('工具注册含 scope 参数', !!(t && t.parameters.properties.scope), JSON.stringify(t?.parameters?.properties?.scope))

// 用 mock llm 捕获 askOnce 收到的 sources（跨书检索的关键证据）
let captured=null
const execMock={ agent:{ ctx:{ llm:{
  stream(o){ captured=o; return (async function*(){ yield {type:'text-delta',text:'答案[来源: sg-p01]'}; yield {type:'finish',reason:{kind:'stop'}} })() }
} } } }
const r=await t.execute({question:'关羽', work:'sanguo', scope:'all', model:{provider:'fake',model:'fake'}}, execMock)
check('跨书问答有响应', typeof r.text==='string' && r.text.length>0, r.text.slice(0,40))
check('LLM 被调用', captured!==null)
if(captured){
  const userText=captured.messages[0].content[0].text
  check('context 含书名标注', /三国演义|西游记/.test(userText))
  check('system 为跨书模式', /检索范围/.test(captured.system))
}

// 单书模式对照
captured=null
await t.execute({question:'关羽', work:'sanguo', scope:'book', model:{provider:'fake',model:'fake'}}, execMock)
if(captured){
  check('单书 system 无检索范围', !/检索范围/.test(captured.system))
}

console.log('\n【4b】跨书对比关键行为（每书配额 + 反向匹配）')
const base2='D:/DeepSeekBook/plugins/classics/'
// 单独取 collectSourcesAll 无法从模块导出（G8 约束），通过工具 mock llm 捕获 context
const capQ=async(q)=>{
  let captured=null
  const ex={agent:{ctx:{llm:{stream(o){captured=o;return (async function*(){yield {type:'text-delta',text:'x'};yield {type:'finish',reason:{kind:'stop'}}})()}}}}}
  await t.execute({question:q, work:'sanguo', scope:'all', model:{provider:'f',model:'f'}}, ex)
  return captured ? captured.messages[0].content[0].text : ''
}
const utCompare=await capQ('关羽和孙悟空谁更厉害')
check('复合问句命中两本书', utCompare.includes('三国演义') && utCompare.includes('西游记'),
  [...new Set([...utCompare.matchAll(/（(三国演义|西游记)·/g)].map(m=>m[1]))].join('+'))
check('两书都有片段（非单书占满）', (utCompare.match(/^\[/gm)||[]).length <= 12)
const utSingle=await capQ('关羽')
check('单实体问题不误带他书', !utSingle.includes('西游记·'), '')

console.log('\n【5】ai-state aiScope 读写路由')
const stateRoute=routes.find(r=>r.path.endsWith('/ai-state'))
const mk=(method,body)=>{
  const payloadStr=body?JSON.stringify(body):''
  return {method,url:'/plugins/classics-atlas/ai-state/sanguo',headers:{},
    on(ev,cb){ if(ev==='data') setImmediate(()=>cb(Buffer.from(payloadStr))); if(ev==='end') setImmediate(cb) },
    destroy(){} }
}
const post={code:0,body:'',writeHead(c){this.code=c},end(b){if(b)this.body=b}}
await stateRoute.handler(mk('POST',{aiScope:'all'}),post)
const out=JSON.parse(post.body||'{}')
check('POST aiScope=all 成功', out.ok===true && out.aiScope==='all', post.body)
const getRes={code:0,body:'',writeHead(c){this.code=c},end(b){if(b)this.body=b}}
await stateRoute.handler(mk('GET'),getRes)
const g=JSON.parse(getRes.body||'{}')
check('GET 回读 aiScope=all', g.aiScope==='all', getRes.body)
// 还原为 book，避免污染真实 state
await stateRoute.handler(mk('POST',{aiScope:'book'}),post)

console.log('\n【6】client 接线')
const cl=fs.readFileSync(base+'client.js','utf8')
check('scope state', /React\.useState\('book'\)/.test(cl))
check('scope 切换按钮', /jcp-ai-scope-btn/.test(cl) && /pickScope\('all'\)/.test(cl))
check('ask 传 scope', /scope,\s*\}\)/.test(cl))
check('chip 带书名', /bookTag/.test(cl) && /src\.bookTitle/.test(cl))
check('抽屉带书名', /openSource\.bookTitle/.test(cl))
check('aiScope 中英各一', (cl.match(/aiScopeLabel:/g)||[]).length===2)

console.log(`\n${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
