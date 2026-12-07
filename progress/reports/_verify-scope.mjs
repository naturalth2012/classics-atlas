/**
 * 作用域回归探针：抓「兄弟组件越界引用局部变量」这类 bug。
 * 这是门禁盲区（G16/G20/G21 只验形态/路由/字段，不验词法作用域）。
 *
 * 2026-12-07 白屏根因：Reader 的 differences 分支引用 diffPick，
 * 但 diffPick 只定义在兄弟组件 AnalysisView 内 —— ReferenceError → 整页白屏。
 * 这类 bug 静态语法检查（node --check）抓不到，必须做作用域分析。
 */
import fs from 'node:fs'
const P='D:/DeepSeekBook/plugins/classics/client.js'
const s=fs.readFileSync(P,'utf8')
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ 作用域回归探针 ═══\n')

// 提取顶层组件函数的范围（factory 内 4 空格缩进的 function Xxx(props)）
const comps=[...s.matchAll(/^    function ([A-Z]\w*)\(props\) \{/gm)]
const ranges=comps.map((m,i)=>({
  name:m[1],
  start:m.index,
  end: i+1<comps.length ? comps[i+1].index : s.length,
}))
console.log('顶层组件:',ranges.map(r=>r.name).join(', '),'\n')

const body=(name)=>{const r=ranges.find(x=>x.name===name);return r?s.slice(r.start,r.end):''}

console.log('【1】Bug1 回归：diffPick 必须在 Reader 作用域内')
const reader=body('Reader')
check('Reader 定义 diffPick state', /const \[diffPick, setDiffPick\] = React\.useState/.test(reader))
check('Reader 的 differences 分支使用 diffPick', /tab === 'differences'[\s\S]*diffPick/.test(reader))

console.log('\n【2】Bug2 回归：charDetail 必须在 factory 顶层（不在 Reader 内）')
// charDetail 定义位置应在 Reader 起点之前
const cdDef=s.search(/^    function charDetail\(/m)
const readerDef=s.search(/^    function Reader\(/m)
check('charDetail 定义在 Reader 之前（顶层）', cdDef>=0 && readerDef>=0 && cdDef<readerDef, `charDetail@${cdDef} Reader@${readerDef}`)
check('charDetail 接受 chars 参数', /function charDetail\(c, t, factionColor, chars, passages, workId\)/.test(s))
check('charDetail 内部构造 charName', /function charDetail[\s\S]{0,200}const charName = new Map/.test(s))
// 两个调用方都必须有 chars + factionColor
for(const [comp,call] of [['Reader','charDetail(drawerChar'],['GraphView','charDetail(openChar']]){
  const b=body(comp)
  check(`${comp} 调用 charDetail 且传 chars`, b.includes(call) && /chars,/.test(b.slice(b.indexOf(call),b.indexOf(call)+90)))
}

console.log('\n【3】Bug3 回归：GraphView 必须收到 factions')
const graphCall=reader.match(/h\(GraphView, \{[^}]+\}\)/)
check('Reader 调用 GraphView 传 factions', graphCall && /factions/.test(graphCall[0]), graphCall?graphCall[0]:'未找到')

console.log('\n【4】通用：跨组件引用的高危标识符扫描')
// 扫描每个组件里引用的已知局部变量名，确认它在该组件或顶层定义
const localNames=['diffPick','setDiffPick','charDetail','factionColor','charName','searchBar','noMatch','Canon']
for(const r of ranges){
  const b=body(r.name)
  for(const n of localNames){
    const uses=[...b.matchAll(new RegExp(`\\b${n}\\b`,'g'))].length
    if(uses>0){
      // 排除 t('xxx') 里的翻译键：把 t('noMatch') 这类字面量先剔除再数
      const stripped = b.replace(new RegExp(`t\\(['"]${n}['"]\\)`, 'g'), '')
      const realUses = [...stripped.matchAll(new RegExp(`\\b${n}\\b`,'g'))].length
      if (realUses === 0) continue // 全是翻译键，不是变量引用
      // 定义判定：const/let/function 声明、数组解构 const [x,...]、props 解构、函数参数
      const defined = new RegExp(`(const|let|function)\\s+${n}\\b|\\[\\s*${n}\\b|\\{[^}]*\\b${n}\\b[^}]*\\}\\s*=|\\(${n}[,)]|,\\s*${n}\\b`).test(stripped)
      check(`${r.name}.${n} 在作用域内（用 ${realUses} 次）`, defined)
    }
  }
}

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)

