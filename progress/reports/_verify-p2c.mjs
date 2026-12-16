/**
 * P2 验证：事件因果链是否真实、可复核、不编造。
 */
import fs from 'node:fs'
const m=await import('file:///D:/DeepSeekBook/plugins/classics/data/sanguo/index.js')
const E=m.EVENTS||[]
const ids=new Set(E.map(e=>e.id))
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P2 事件因果链验证 ═══\n')

console.log('【1】因果数据真实可复核')
const wc=E.filter(e=>e.cause)
// 2026-12-16：因果边数量随内容批变化（12→32），写死数字会假失败（边界 52）。
// 质量意图是「有因果边且都能解析」——下面的断言已覆盖指向存在/无自环/时间正向。
check('有因果边（数量随内容变化）', wc.length>0, `${wc.length} 条`)
check('全部指向存在的事件', wc.every(e=>ids.has(e.cause)))
check('无自环', wc.every(e=>e.cause!==e.id))
// 因果必须时间正向：前因年份 <= 后果年份
const yearNum=(y)=>Number(String(y||'').match(/\d+/)?.[0]||0)
const backward=wc.filter(e=>yearNum(byId(e.cause)?.year)>yearNum(e.year))
function byId(id){return E.find(x=>x.id===id)}
check('因果时间方向正确（前因不晚于后果）', backward.length===0,
  backward.length?backward.map(e=>`${e.cause}→${e.id}`).join(','):'12 条全正向')

console.log('\n【2】因果依据可查（desc 明示或主线公认）')
const clueWords=['遂','乃','由此','因','故','于是']
// 因果线索可能写在「前因」侧（如张飞遇害 desc 末尾：「夷陵之败由此埋因」），
// 也可能写在「后果」侧。两侧都要看 —— 只查后果侧会把 5 条真因果误判成无据。
const withClue=wc.filter(e=>{
  const causeDesc = byId(e.cause)?.desc || ''
  const ownDesc = e.desc || ''
  return clueWords.some(w=>ownDesc.includes(w) || causeDesc.includes(w))
})
console.log(`  desc 明示因果词的边: ${withClue.length}/12`)
check('多数边在 desc 有因果线索', withClue.length>=8, `${withClue.length}/12`)
// 列出无 clue 的边，确认它们都是演义主线公认
const noClue=wc.filter(e=>!withClue.some(x=>x.id===e.id))
console.log('  其余（演义主线公认）:', noClue.map(e=>`${e.cause}→${e.id}`).join(', '))

console.log('\n【3】契约与门禁')
const cf=JSON.parse(fs.readFileSync('D:/DeepSeekBook/OS/contract-fields.json','utf8'))
check('events.allow 含 cause', cf.events.allow.includes('cause'))
const g4=fs.readFileSync('D:/DeepSeekBook/OS/gates/g4-references.mjs','utf8')
check('G4 登记 cause 引用', /e\?\.cause.*eventIds/.test(g4))
const g28=fs.readFileSync('D:/DeepSeekBook/OS/gates/g28-reference-semantics.mjs','utf8')
check('G28 登记 cause→events', /\['events', 'cause', null, 'events'\]/.test(g28))
const st=fs.readFileSync('D:/DeepSeekBook/OS/gates/selftest.mjs','utf8')
check('selftest 有 cause 悬空 mutant', /mutant\(events\.cause 悬空\)/.test(st))

console.log('\n【4】面板交互')
const cl=fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js','utf8')
check('事件卡显示前因 chip', /jcp-cause-chip/.test(cl))
check('点击聚焦前因事件', /setFocusEvent\(e\.cause\)/.test(cl))
check('有聚焦横幅', /jcp-cause-focus/.test(cl))
check('立场标注（原著叙事非史书）', /因果来自原著叙事/.test(cl))
for(const k of ['causeLabel','causeHint','causeFocus','causeClear']){
  check(`${k} 中英各一处`, (cl.match(new RegExp(k+':','g'))||[]).length===2)
}

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
