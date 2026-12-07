/**
 * P1 缺陷修复回归探针（2026-12-07）
 * 守住本轮修的 4 个缺陷，防止再次退化。
 */
import fs from 'node:fs'
const P='D:/DeepSeekBook/plugins/classics'
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P1 缺陷修复回归 ═══\n')

const eng = await import('file:///D:/DeepSeekBook/plugins/classics/engines.js')

console.log('【1】quiz 答案长度泄露（修复前 75%/75%/92%）')
for(const id of ['xiyouji','sanguo','hongloumeng']){
  const e = await eng.engineFor(id)
  const qs = e.quiz({})
  let leak=0, pos={}
  for(const q of qs){
    const lens=q.options.map(o=>String(o.text).length)
    const max=Math.max(...lens)
    const ai=q.options.findIndex(o=>o.id===q.answerId)
    pos[ai]=(pos[ai]||0)+1
    // 只有「唯一最长」才算泄露
    if(lens[ai]===max && lens.filter(l=>l===max).length===1) leak++
  }
  const rate=leak/qs.length
  check(`${id}: 答案唯一最长 ${leak}/${qs.length} ≤40%`, rate<=0.4, `${Math.round(rate*100)}%`)
  // 位置分布仍须轮转（边界51）
  const posVals=Object.values(pos)
  check(`${id}: 答案位置分布均匀`, posVals.length===4 && Math.max(...posVals)-Math.min(...posVals)<=1, JSON.stringify(pos))
  // 选项统一长度上限
  const over=qs.flatMap(q=>q.options).filter(o=>String(o.text).length>29).length
  check(`${id}: 选项均 ≤28 字`, over===0, over?`${over} 个超标`:'全部合规')
}

console.log('\n【2】export const compute（边界49 第8次）')
const em = await import('file:///D:/DeepSeekBook/plugins/classics/engine.js')
check('默认实例可调 compute', typeof em.compute==='function')
let ok=false
try{ const r=em.compute({}); ok=!!r && typeof r==='object' && 'centrality' in r }catch{}
check('compute 返回 centrality 等字段', ok)
check('导出数量 ≥26', Object.keys(em).length>=26, `${Object.keys(em).length} 个`)

console.log('\n【3】noMatch 文案按页面拆分')
const cl=fs.readFileSync(P+'/client.js','utf8')
const calls=[...cl.matchAll(/noMatch\((t\('[^']+'\))?\)/g)]
check('无参数 noMatch() 调用为 0', calls.filter(m=>!m[1]).length===0, `共 ${calls.length} 处调用`)
for(const k of ['kindRelations','kindLore']){
  check(`词条 ${k} 中英各一处`, (cl.match(new RegExp(k+':','g'))||[]).length===2)
}
check('noMatchKind 模板存在', /noMatchKind: '没有匹配的\{kind\}'/.test(cl))
check('lore 页用 kindLore', /noMatch\(t\('kindLore'\)\)/.test(cl))
check('relations 页用 kindRelations', /noMatch\(t\('kindRelations'\)\)/.test(cl))
// 至少 6 个不同类别文案
const kinds=new Set(calls.map(m=>m[1]).filter(Boolean))
check('至少 6 种不同类别文案', kinds.size>=6, `${kinds.size} 种`)

console.log('\n【4】canonDivergence 注释不再提 media')
const cp=fs.readFileSync('D:/DeepSeekBook/plugins/_template/compute.js','utf8')
const i=cp.indexOf('canonDivergence')
const seg=cp.slice(i, i+2000)
check('注释已改为 canon 判定', /同时标了「史书」与「底本」/.test(seg))
check('不再声称 media 含史书', !/media 含「史书」的条数/.test(seg))

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
