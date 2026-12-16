/**
 * P4 验证：AI 问答（Host 层 + Client 接线）。
 * 不模拟 React/DOM，不调真实 LLM——只验纯函数与结构接线。
 */
import fs from 'node:fs'
const base='D:/DeepSeekBook/plugins/classics/'
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P4 AI 问答验证 ═══\n')

console.log('【1】ai-llm 纯函数')
const llm=await import('file:///' + base + 'ai-llm.js')
check('extractCitations 提取单个引用', JSON.stringify(llm.extractCitations('关羽[来源: sg-p03]'))==='["sg-p03"]')
check('extractCitations 提取多个引用', llm.extractCitations('甲[来源: a]乙[来源：b]').length===2)
check('extractCitations 去重', llm.extractCitations('[来源: a][来源: a]').length===1)
check('extractCitations 忽略空', llm.extractCitations('[来源: ]').length===0)
const ctx=llm.renderContext([{id:'x1',kind:'passage',chapter:'第一回',text:'测试正文'}, {id:'x2',text:'短'}])
check('renderContext 带 id 标签', ctx.includes('[x1]') && ctx.includes('第一回'))
check('systemPrompt 强制引用格式', llm.systemPrompt('三国演义').includes('[来源: 片段id]'))
check('systemPrompt 无出处承认不知道', llm.systemPrompt('').includes('没有相关记录'))
check('resolveSelection 显式优先', llm.resolveSelection({explicit:{provider:'p',model:'m'},fromDefault:()=>({provider:'d',model:'d'})}).model==='m')
check('resolveSelection 回落默认', llm.resolveSelection({fromDefault:()=>({provider:'d',model:'d'})}).model==='d')
check('resolveSelection 无模型拒绝', llm.resolveSelection({}).reason==='llm-unavailable')
check('resolveSelection 坏选择拒绝', llm.resolveSelection({explicit:{provider:'',model:'m'}}).reason==='bad-selection')

console.log('\n【2】ai-history 记录与对比')
const h=await import('file:///' + base + 'ai-history.js')
const recA=h.buildRecord({work:'sanguo',question:'关羽为何离开',selection:{provider:'p',model:'m1'},citedIds:['sg-p03','sg-p04'],answer:'答A'})
const recB=h.buildRecord({work:'sanguo',question:'关羽为何离开',selection:{provider:'p',model:'m2'},citedIds:['sg-p04','sg-p11'],answer:'答B'})
check('同问题 hash 相同', recA.questionHash===recB.questionHash)
check('不同模型 hash 仍同', recA.model!==recB.model && recA.questionHash===recB.questionHash)
let state={aiHistory:[recA,recB]}
state=h.appendRecord(state, h.buildRecord({work:'sanguo',question:'另一个问题',selection:{model:'m1'},answer:'C'}))
check('appendRecord 追加', state.aiHistory.length===3)
const listed=h.listHistory(state,{work:'sanguo'})
check('listHistory 新→旧', listed[0].question==='另一个问题')
check('listHistory 按 model 过滤', h.listHistory(state,{model:'m2'}).length===1)
const cmp=h.compareHistory(state,recA.questionHash)
check('compareHistory 按模型分组', cmp.models.length===2)
check('compareHistory 有 citationDiff', cmp.citationDiff.some(d=>d.id==='sg-p11' && d.by.includes('m2')))
check('compareHistory 共享引用', cmp.citationDiff.some(d=>d.id==='sg-p04' && d.by.length===2))
// 2026-12-16 修：compareHistory 支持 work 过滤，防跨书串
const recXY=h.buildRecord({work:'xiyouji',question:'关于为什么离开曹操？',selection:{provider:'p',model:'m1'},citedIds:['xy-p01'],answer:'答X'})
let state2={aiHistory:[recA,recB,recXY]}
const cmpW=h.compareHistory(state2,recA.questionHash,{work:'sanguo'})
check('compareHistory 按 work 过滤', cmpW.models.length===2 && cmpW.work==='sanguo')
const cmpX=h.compareHistory(state2,recXY.questionHash,{work:'sanguo'})
check('compareHistory 跨书 hash 查不到', cmpX.models.length===0, 'models='+cmpX.models.length)
const cmpLegacy=h.compareHistory(state2,recA.questionHash)
check('compareHistory 不传 work 保持兼容', cmpLegacy.models.length===2)

console.log('\n【3】FIFO 上限')
let big={aiHistory:[]}
for(let i=0;i<110;i++) big=h.appendRecord(big,h.buildRecord({work:'x',question:'q'+i,answer:'a'}))
check('100 条 FIFO 上限', big.aiHistory.length===100)
check('淘汰最旧', big.aiHistory[0].question==='q10')

console.log('\n【4】ai-store 结构')
const st=await import('file:///' + base + 'ai-store.js')
const store=st.createStore({directory:'D:/DeepSeekBook/progress/reports/_p4-tmp-store'})
await store.update(s=>({...s,aiModel:{provider:'p',model:'m'}}))
check('store 写入', (await store.load()).aiModel.model==='m')
await store.update(s=>({...s,aiHistory:[recA]}))
check('store 读回历史', (await store.load()).aiHistory.length===1)
fs.rmSync('D:/DeepSeekBook/progress/reports/_p4-tmp-store',{recursive:true,force:true})

console.log('\n【5】Host 接线')
const idx=await import('file:///' + base + 'index.js')
const tools=[],routes=[]
const fakeCtx={tools:{register(d){tools.push(d)}},effect(f){try{f()}catch{}},webServer:{register(r){routes.push(r)}},connection:{requestRejection:()=>undefined},inject(d,f){try{f(fakeCtx)}catch(e){console.log('inject fail:',e.message)}}}
idx.apply(fakeCtx,{})
const t=tools.find(x=>x.name==='classics_ask_ai')
check('classics_ask_ai 工具注册', !!t)
check('工具 schema 有 question', !!t?.parameters?.properties?.question)
for(const p of ['models','ai-state','ask-ai','ai-history','ai-compare']){
  check('/'+p+' 路由注册', routes.some(r=>r.kind==='prefix' && r.path.endsWith('/'+p)), routes.length+' 条路由')
}

console.log('\n【6】Client 接线')
const cl=fs.readFileSync(base+'client.js','utf8')
check('AIView 组件存在', /function AIView\(props\)/.test(cl))
check('ai tab 已注册', /TABS\.push\(\['ai'/.test(cl))
check('tab 分发 AIView', /h\(AIView, \{ t, workId/.test(cl))
check('postJSON 定义', /async function postJSON\(/.test(cl))
for(const p of ['/models/','/ai-state/','/ask-ai/','/ai-history/','/ai-compare/']){
  check('client 调 '+p, cl.includes('getJSON(\''+p) || cl.includes('postJSON(\''+p) || cl.includes('`'+p) || cl.includes("'"+p))
}
check('出处 chip 可点开', /jcp-ai-cite/.test(cl) && /setOpenSource\(src/.test(cl))
check('警告条存在', /aiDisclaimer/.test(cl))
const zh=(cl.match(/aiCiteLabel:/g)||[]).length
check('aiCiteLabel 中英各一', zh===2, zh+' 处')

console.log('\n【7】跨书串修复（2026-12-16）')
const hostSrc=fs.readFileSync(base+'index.js','utf8')
check('compareHistory 支持 work 参数', /compareHistory\(await aiStore\.load\(\), hash, \{ work: workId \}\)/.test(hostSrc))
check('/ai-history 无 work 回退默认书', /const workId = raw \|\| resolveWorkId\(''\)/.test(hostSrc))
check('/ai-compare 无 work 回退默认书', /compareHistory\(await aiStore\.load\(\), hash, \{ work: workId \}\)/.test(hostSrc))
check('切书清 answer/compare', /setAnswer\(null\)\s*\n\s*setCompare\(null\)/.test(cl))
check('workRef 防竞态', /const workRef = React\.useRef\(workId\)/.test(cl) && /workRef\.current !== workId/.test(cl))
check('对比卡片显示 work', /cmpItem\.work \? ' · ' \+ cmpItem\.work/.test(cl))
check('openHistory 拒绝非当前书', /if \(x && x\.work && x\.work !== workId\) return/.test(cl))

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
