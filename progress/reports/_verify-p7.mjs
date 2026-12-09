/**
 * P7 增量验证：图谱 tab 中文图例 + 固定 540px 容器 + 悬停信息卡。
 */
import fs from 'node:fs'
const P='D:/DeepSeekBook/plugins/classics/client.js'
const cl=fs.readFileSync(P,'utf8')
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P7 图谱改进验证 ═══\n')

console.log('【1】关系类型中文映射')
const types=['family','friend','romance','mentor','conflict','ally','faction','fate','identity','servant','rival','creator']
const zh=cl.match(/reltype_family: '[^']+'/)
const en=cl.match(/reltype_family: '[^']+'/g)
check('12 个类型 zh 键齐全', types.every(x=>new RegExp('reltype_'+x+": '[^']+'").test(cl)))
check('中英各一套', (cl.match(/reltype_family:/g)||[]).length===2)
check('图例用 relLabel(t)', /const relLabel = \(ty\)/.test(cl) && /relLabel\(ty\)/.test(cl))
check('图例不再裸显 ty', !/`\$\{ty\} \(\$\{n\}\)`/.test(cl), '旧 `${ty} (${n})` 已移除')
check('筛选仍按原始 id', /relTypes\.includes\(ty\)/.test(cl))
check('chip title 保留英文 id', /title: ty \|\| t\('graphUntyped'\)/.test(cl))

console.log('\n【2】容器自适应高度（P7 修订：消除下方空白）')
check('无固定高度（不留白）', !/\.jcp-graphwrap\{[^}]*height:540px/.test(cl) && !/\.jcp-graphwrap\{[^}]*height:420px/.test(cl))
check('min-height 兜底', /\.jcp-graphwrap\{[^}]*min-height:260px/.test(cl))
check('svg 高度按比例', /\.jcp-graphsvg\{width:100%;height:auto/.test(cl))
check('容器相对定位（供 hover 卡绝对定位）', /\.jcp-graphwrap\{position:relative/.test(cl))

console.log('\n【3】悬停信息卡')
check('hoverCard 工厂顶层函数', /function hoverCard\(hoverId, layout, chars, t\)/.test(cl))
check('graphwrap 内调用 hoverCard', /hoverCard\(hover, layout, chars, t\)/.test(cl))
check('展示关系数', /graphHoverDeg/.test(cl))
check('展示势力', /graphHoverFaction/.test(cl))
check('展示前 4 条关系', /\.slice\(0, 4\)/.test(cl) && /graph-hover-rels/.test(cl))
check('关系用中文类型名', /t\('reltype_' \+ e\.type\)/.test(cl))
check('aria-live 可访问', /aria-live': 'polite'/.test(cl))
check('不拦截指针事件', /pointer-events:none/.test(cl))

console.log('\n【5】筛选后节点名显示（2026-12-09 修）')
check('筛选后强制显示名字', /relTypes\.length > 0 \|\| r >= 10 \|\| hover === node\.id/.test(cl))
check('全图仍用 r>=10 防拥挤', /r >= 10/.test(cl) && /避免 120 个名字糊成一片/.test(cl))

console.log('\n【4】G12 合规：模块级函数无裸中文')
// hoverCard 内不得有裸中文字符串（全靠 t()）
const hm=cl.match(/function hoverCard[\s\S]*?\n    \}/)
check('hoverCard 内无裸中文', hm && !/[\u4e00-\u9fa5]/.test(hm[0]))

console.log(`\n${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
