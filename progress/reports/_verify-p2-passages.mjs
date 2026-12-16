/**
 * P2 验证：原文段落锚点。
 * 重点：数据真实结构、引用可解析、引擎可取、UI 接线、诚实标注。
 */
import fs from 'node:fs'
const base='file:///D:/DeepSeekBook/plugins/classics/data'
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P2 原文段落锚点验证 ═══\n')

console.log('【1】数据结构完整性')
const works=['xiyouji','sanguo','hongloumeng']
for(const w of works){
  const m=await import(base+'/'+w+'/index.js')
  const P=m.PASSAGES||[]
  check(`${w}: 15 段`, P.length===15, `${P.length} 段`)
  check(`${w}: id 唯一`, new Set(P.map(p=>p.id)).size===P.length)
  check(`${w}: order 连续`, P.every((p,i)=>p.order===i+1))
  check(`${w}: text 非空且 ≥12 字`, P.every(p=>String(p.text||'').length>=12))
  check(`${w}: chapter 有值`, P.every(p=>!!p.chapter))
  check(`${w}: edition 有值`, P.every(p=>!!p.edition))
  // 2026-12-16：原文未经电子底本逐字 diff，内容会话把多数段落改为
  // verbatim:false/verified:false（诚实纪律，见边界 56）。不再要求「多数
  // verbatim=true」——这条旧断言与当前诚实标注直接冲突。改判「字段齐全且
  // 未核对的段落如实标注」，保留诚实意图。
  check(`${w}: 每段都有 verbatim 字段（布尔）`, P.every(p=>typeof p.verbatim==='boolean'))
  check(`${w}: 每段都有 verified 字段（布尔）`, P.every(p=>typeof p.verified==='boolean'))
  const unverified=P.filter(p=>p.verified===false).length
  check(`${w}: 有诚实标注未核对`, unverified>0, `${unverified} 段标未逐字核对`)
}

console.log('\n【2】entities 引用可解析（G4 已登记）')
for(const w of works){
  const m=await import(base+'/'+w+'/index.js')
  const ids=new Set((m.CHARACTERS||[]).map(c=>c.id))
  const P=m.PASSAGES||[]
  const refs=P.flatMap(p=>p.entities||[])
  const dangling=refs.filter(r=>!ids.has(r))
  check(`${w}: ${refs.length} 个人物引用全部可解析`, dangling.length===0, dangling.length?dangling.join(','):'0 悬空')
  const withEntity=P.filter(p=>(p.entities||[]).length>0).length
  check(`${w}: 多数段关联人物`, withEntity>=10, `${withEntity}/15`)
}

console.log('\n【3】引擎与路由')
const eng=await import('file:///D:/DeepSeekBook/plugins/classics/engines.js')
for(const w of works){
  const e=await eng.engineFor(w)
  const all=e.passages({})
  check(`${w}: engine.passages() 返回 15`, all.length===15)
  const b=e.bundle({})
  check(`${w}: bundle.passages 携带 15`, b.passages?.length===15)
  check(`${w}: counts.passages=15`, b.counts?.passages===15)
}
const eS=await eng.engineFor('sanguo')
check('按人物筛选：关羽 4 段', eS.passages({character:'guan-yu'}).length===4, `${eS.passages({character:'guan-yu'}).length} 段`)
const em=await import('file:///D:/DeepSeekBook/plugins/classics/engine.js')
check('默认实例导出 passages', typeof em.passages==='function')

console.log('\n【4】Agent 工具与路由')
const idx=await import('file:///D:/DeepSeekBook/plugins/classics/index.js')
const tools=[],routes=[]
const ctx={tools:{register:d=>tools.push(d)},effect(f){try{f()}catch{}},webServer:{register:s=>routes.push(s)},connection:{requestRejection:()=>undefined},inject(d,f){try{f(ctx)}catch{}}}
idx.apply(ctx,{})
check('passages 工具已注册', tools.some(t=>t.name==='classics_passages'))
check('passages 路由已注册', routes.some(r=>r.path==='/plugins/classics-atlas/passages'))
const t=tools.find(t=>t.name==='classics_passages')
const r=await t.execute({character:'guan-yu',work:'sanguo'})
check('工具返回关羽原文', r.text.includes('桃园')||r.text.includes('关某'), r.text.slice(0,40))
check('工具标注未核对', r.text.includes('未逐字核对'))

console.log('\n【5】面板接线')
const cl=fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js','utf8')
check('charDetail 接受 passages 参数', /function charDetail\(c, t, factionColor, chars, passages, workId\)/.test(cl))
check('charDetail 过滤 entities', /mine = \(passages \|\| \[\]\)\.filter/.test(cl))
check('原文块渲染', /jcp-passages-head/.test(cl) && /jcp-passage-text/.test(cl))
check('Reader 传 data.passages', /charDetail\(drawerChar, t, factionColor, chars, data\.passages, workId\)/.test(cl))
for(const k of ['passageOf','passageUnverified']){
  check(`${k} 中英各一处`, (cl.match(new RegExp(k+':','g'))||[]).length===2)
}

console.log('\n【6】契约与门禁登记')
const cj=JSON.parse(fs.readFileSync('D:/DeepSeekBook/OS/contract-fields.json','utf8'))
check('契约有 passages 类别', !!cj.passages)
check('契约含 entities 字段', cj.passages?.allow.includes('entities'))
const g4=fs.readFileSync('D:/DeepSeekBook/OS/gates/g4-references.mjs','utf8')
check('G4 登记 passages.entities', /passages\[\$\{ps\.id\}\]\.entities/.test(g4))
const g28=fs.readFileSync('D:/DeepSeekBook/OS/gates/g28-reference-semantics.mjs','utf8')
check('G28 登记 passages.entities', /\['passages', 'entities', null, 'characters'\]/.test(g28))

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
