/**
 * P8 增量验证：时间轴竖轨 / tab 图标+分组 / 每页导语 / 搜索快捷键+防乱序 /
 * 抽屉焦点归还 / URL hash 分享。
 */
import fs from 'node:fs'
const P='D:/DeepSeekBook/plugins/classics/client.js'
const cl=fs.readFileSync(P,'utf8')
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P8 六项改进验证 ═══\n')

console.log('【1】时间轴竖轨')
check('jcp-timeline CSS', /\.jcp-timeline \{ position: relative; padding-left/.test(cl))
check('伪元素画竖线', /\.jcp-timeline:before \{[\s\S]{0,200}?width: 2px/.test(cl))
check('事件圆点', /\.jcp-timeline \.jcp-ev:before \{[\s\S]{0,200}?border-radius: 50%/.test(cl))
check('关键事件更大圆点', /jcp-ev\.jcp-major:before/.test(cl))
check('TimelineView 用竖轨容器', /className: 'jcp-timeline'/.test(cl))
check('关键事件用相对算法（非硬编码阈值）', /majorIds\.has\(e\.id\)/.test(cl) && !/importance \|\| 0\) >= 3/.test(cl))
check('窄屏降级', /@media \(max-width: 720px\) \{ \.jcp-timeline/.test(cl))

console.log('\n【2】tab 图标 + 四分组')
check('三元组带 emoji', /\['overview', '🧭 ' \+ t\('overview'\), 'explore'\]/.test(cl))
check('TAB_GROUP_ORDER 定义', /const TAB_GROUP_ORDER = \[/.test(cl))
check('四分组齐全', ['explore','read','compare','practice'].every(g=>new RegExp(`\\['${g}', t\\('tabGroup`).test(cl)))
check('tabGroups 计算', /const tabGroups = TAB_GROUP_ORDER/.test(cl))
check('分组标签是 span 非按钮', /jcp-tabgroup-label/.test(cl) && /'aria-hidden': 'true' \}, group\.label\)/.test(cl))
check('保留 tablist/tab/aria-selected', /role: 'tablist'/.test(cl) && /'aria-selected': tab === id/.test(cl))
check('分组 CSS 含竖线分隔', /\.jcp-tabgroup\{[^}]*border-right/.test(cl))
check('分组 i18n 中英各一', (cl.match(/tabGroupExplore:/g)||[]).length===2)

console.log('\n【3】每页导语 kicker')
check('KICKERS 映射表', /const KICKERS = \{/.test(cl))
check('kicker CSS', /\.jcp-kicker\{/.test(cl))
check('渲染处', /KICKERS\[tab\] \? h\('p', \{ className: 'jcp-kicker' \}/.test(cl))
const kickZh=(cl.match(/kick[A-Z][a-zA-Z]*:/g)||[]).length
check('kick 键数量为偶数（中英成对）', kickZh>0 && kickZh%2===0, kickZh+' 个')
check('覆盖全部 20 个 tab', ['overview','guides','characters','search','relations','graph','path','journey','faction','analysis','timeline','differences','themes','quotes','works','plot','ask','quiz','lore','levels'].every(id=>new RegExp(`^\\s+${id}: `,'m').test(cl)))

console.log('\n【4】搜索快捷键 + 请求序号防乱序')
check('seqRef 序号守卫', /const seqRef = React\.useRef\(0\)/.test(cl))
check('只接受最新响应', /mySeq !== seqRef\.current/.test(cl))
check('新关键词先清旧结果', /setRes\(null\)\s*\n\s*const mySeq/.test(cl))
check('/ 与 Ctrl+K 快捷键', /ev\.key === '\/'/.test(cl) && /ev\.key === 'k'/.test(cl))
check('输入框内不抢键', /typing && !isCtrlK/.test(cl))
check('inputRef 绑定', /ref: inputRef/.test(cl))

console.log('\n【5】抽屉焦点归还')
check('returnFocusRef 记录', /const returnFocusRef = React\.useRef\(null\)/.test(cl))
check('打开时记住 activeElement', /returnFocusRef\.current = document\.activeElement/.test(cl))
check('关闭时归还焦点', /el\.focus\(\)/.test(cl))
check('卸载元素安全兜底', /try \{ if \(el && typeof el\.focus === 'function'\) el\.focus\(\) \} catch/.test(cl))

console.log('\n【6】URL hash 状态分享')
check('encodeHashState 纯函数', /function encodeHashState\(state\)/.test(cl))
check('parseHashState 纯函数', /function parseHashState\(hash, allowedTabs, allowedKinds\)/.test(cl))
check('tab 白名单校验', /allowedTabs\.includes\(tab\)/.test(cl))
check('id 形态正则校验', /\^\[a-z0-9\]\[a-z0-9-\]\*\$/.test(cl))
check('坏转义 try/catch', /catch \{ \/\* 坏转义忽略该键 \*\/ \}/.test(cl))
check('tab 用 replaceState', /window\.history\.replaceState/.test(cl))
check('抽屉用 pushState', /window\.history\.pushState/.test(cl))
check('history 不可用降级', /history 不可用时静默降级/.test(cl))

console.log('\n【7】回归：未回退既有的可访问性优势')
check('prefers-reduced-motion 仍在', (cl.match(/prefers-reduced-motion/g)||[]).length>=10)
check('focus-visible 仍在', (cl.match(/focus-visible/g)||[]).length>=20)
check('骨架屏仍在', /jcp-skel/.test(cl))
check('aria-live 仍在', /aria-live/.test(cl))

console.log(`\n${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
