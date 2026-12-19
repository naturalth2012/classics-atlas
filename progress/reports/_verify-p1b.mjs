/**
 * P1 验证：图谱关系类型筛选是否真实有效。
 */
import fs from 'node:fs'
const base='file:///D:/DeepSeekBook/plugins/classics/data'
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P1 图谱关系类型筛选验证 ═══\n')

console.log('【1】数据驱动的类型收集（三本书类型不同）')
for(const n of ['xiyouji','sanguo','hongloumeng']){
  const m=await import(base+'/'+n+'/index.js')
  const C=m.CHARACTERS||[]
  const types=new Set()
  for(const c of C) for(const r of (c.relations||[])) types.add(r.type||'(无类型)')
  check(`${n}: 收集到 ${types.size} 种类型（非 RELATION_TYPES 导出）`, types.size>=5, `${types.size} 种`)
  // 2026-12-17：红楼此前没有 RELATION_TYPES 导出（engine 的 relationTypes 恒为空），已补齐。
  // 这条断言原先写死「红楼必须为空」——是「合法但不正确」的探针侧同款：它守的是当时的缺陷。
  // 现在改为验「导出存在且覆盖全部边类型」；面板仍从 graph.edges 收集（数据驱动，不依赖本导出）。
  check(`${n}: RELATION_TYPES 导出覆盖全部边类型`, (() => {
    const declared = new Set(m.RELATION_TYPES || [])
    return declared.size > 0 && [...types].every((t) => declared.has(t))
  })(), `${(m.RELATION_TYPES || []).length} 类`)
}

console.log('\n【2】面板交互真实存在')
const cl=fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js','utf8')
const i=cl.indexOf('function GraphView(')
const m=/\n    function [A-Z]\w*\(/.exec(cl.slice(i+10))
const b=cl.slice(i,i+10+(m?m.index:20000))
check('有 relTypes 状态', /useState\(\[\]\)/.test(b))
check('切换 work 时清空', /setRelTypes\(\[\]\)/.test(b))
check('从 graph.edges 收集类型', /for \(const e of graph\.edges/.test(b))
check('按次数降序', /sort\(\(a, b\) => b\[1\] - a\[1\]\)/.test(b))
check('边按类型过滤', /relTypes\.includes\(e\.type\)/.test(b))
check('清孤立节点', /nodes\.filter\(\(nd\) => keep\.has\(nd\.id\)\)/.test(b))
check('保留 focus 中心节点', /if \(focus\) keep\.add\(focus\)/.test(b))
check('useMemo 依赖含 relTypes', /\}, \[graph, relTypes, focus\]\)/.test(b))
check('类型 chip 有 aria-pressed', (b.match(/'aria-pressed'/g)||[]).length>=1)
check('多选切换', /prev\.includes\(ty\)/.test(b))
check('typeBar 在 return 里', /toolbar,\n\s*typeBar,/.test(b))
check('无硬编码「无类型」', !/无类型\)/.test(b))

console.log('\n【3】G12 与 i18n')
for(const k of ['graphRelTypes','graphRelAll','graphUntyped']){
  check(`${k} 中英各一处`, (cl.match(new RegExp(k+':','g'))||[]).length===2)
}
// tab 结构
const reg=[...cl.matchAll(/TABS\.push\(\['([a-z]+)'/g)].map(x=>x[1])
const br=new Set([...cl.matchAll(/tab === '([a-z]+)'/g)].map(x=>x[1]))
check('所有 tab 有分支', reg.filter(t=>!br.has(t)&&t!=='overview').length===0, `${reg.length+1} 个`)
console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
