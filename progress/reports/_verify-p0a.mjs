/**
 * P0a 验证：时间线筛选是否真实有效。
 * 关键：不能照搬 importance>=3（三国98%、红楼100%会失效），
 *       相对 Top 1/3 必须在三本书都稳定。
 */
import fs from 'node:fs'
const base='file:///D:/DeepSeekBook/plugins/classics/data'
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P0a 时间线筛选验证 ═══\n')

console.log('【1】相对阈值在三本书都稳定在 1/3')
for(const n of ['xiyouji','sanguo','hongloumeng']){
  const m=await import(base+'/'+n+'/index.js')
  const E=m.EVENTS||[]
  const cut=Math.max(1,Math.ceil(E.length/3))
  const majorIds=new Set([...E].sort((a,b)=>((b.importance??0)-(a.importance??0))||((a.order??0)-(b.order??0))).slice(0,cut).map(e=>e.id))
  const ratio=majorIds.size/E.length
  check(`${n}: Top1/3 = ${majorIds.size}/${E.length}`, ratio>=0.3&&ratio<=0.4, `${Math.round(ratio*100)}%`)
  // 关键回归：照搬 >=3 会失效
  const naive=E.filter(e=>(e.importance??0)>=3).length
  if(n!=='xiyouji') check(`${n}: 照搬>=3 确实失效（所以必须用相对算法）`, naive/E.length>0.9, `${naive}/${E.length}`)
}

console.log('\n【2】面板交互真实存在')
const cl=fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js','utf8')
const i=cl.indexOf('function TimelineView(')
const m=/\n    function [A-Z]\w*\(/.exec(cl.slice(i+10))
const b=cl.slice(i,i+10+(m?m.index:12000))
check('有 era state', /useState\(''\)/.test(b))
check('有 majorOnly state', /useState\(true\)/.test(b))
check('相对 Top1/3 算法', /Math\.ceil\(inEra\.length \/ 3\)/.test(b))
check('按 importance 降序', /b\.importance \?\? 0\) - \(a\.importance/.test(b))
check('同分用 order 稳定排序', /a\.order \?\? 0\) - \(b\.order/.test(b))
check('纪元 chip 有 aria-pressed', /'aria-pressed'/.test(b))
check('纪元 chip 从 eras 数据收集', /\.\.\.eras\.map/.test(b))
check('有纪元说明块', /jcp-era-info/.test(b))
check('有搜索输入', /h\('input'/.test(b))
check('onClick≥3', (b.match(/onClick/g)||[]).length>=3, `${(b.match(/onClick/g)||[]).length} 处`)

console.log('\n【3】接线与结构')
check('timeline 分支委托 TimelineView', /if \(tab === 'timeline'\)[\s\S]{0,200}h\(TimelineView/.test(cl))
check('onOpen 接 setDrawer', /onOpen: \(id\) => setDrawer\(\{ kind: 'character', id \}\)/.test(cl))
const reg=[...cl.matchAll(/TABS\.push\(\['([a-z]+)'/g)].map(x=>x[1])
const br=new Set([...cl.matchAll(/tab === '([a-z]+)'/g)].map(x=>x[1]))
check('所有 tab 有分支', reg.filter(t=>!br.has(t)&&t!=='overview').length===0, `${reg.length+1} 个 tab`)
for(const k of ['eraAll','timelineMajor','timelineAll']){
  check(`${k} 中英各一处`, (cl.match(new RegExp(k+':','g'))||[]).length===2)
}
console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
