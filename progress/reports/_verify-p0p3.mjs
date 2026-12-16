/**
 * P0（议题辩论）+ P3（问答）的功能验证。
 *
 * 门禁只判形态，这里验「真实数据跑起来对不对」。
 */
import fs from 'node:fs'

const base = 'file:///D:/DeepSeekBook/plugins/classics/data'
const books = [
  ['xiyouji', (await import(base + '/xiyouji/index.js'))],
  ['sanguo', (await import(base + '/sanguo/index.js'))],
  ['hongloumeng', (await import(base + '/hongloumeng/index.js'))],
]

let pass = 0, fail = 0
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log(`  ✓ ${name}${detail ? '  ' + detail : ''}`) }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ' + detail : ''}`) }
}

console.log('═══ P0 议题辩论 + P3 问答 验证 ═══\n')

// ── P0：辩论化判定 ──
console.log('【P0】议题辩论化')
const debatable = (th) => Array.isArray(th.sides) && th.sides.length >= 2

for (const [n, m] of books) {
  const T = m.THEMES || []
  const d = T.filter(debatable)
  console.log(`  ${n.padEnd(12)} ${T.length} 条议题，其中可辩论 ${d.length}`)
}

const sanguo = books[1][1].THEMES || []
const hlm = books[2][1].THEMES || []
const xy = books[0][1].THEMES || []

// 2026-12-16：改为相对断言——议题数量随内容批变化（三国 3→6、西游 0→4），
// 写死数字会让探针在内容扩充后假失败（边界 52）。质量意图是「有议题就都可辩论」。
check('三国议题全部可辩论（且非空）', sanguo.length > 0 && sanguo.filter(debatable).length === sanguo.length,
  `${sanguo.filter(debatable).length}/${sanguo.length}`)
check('红楼议题全部可辩论（且非空）', hlm.length > 0 && hlm.filter(debatable).length === hlm.length,
  `${hlm.filter(debatable).length}/${hlm.length}`)
// 西游已有议题（P3 内容完善），同样要求「有则都可辩」，不再假设 0 条
check('西游议题若存在则全部可辩论', xy.length === 0 || xy.filter(debatable).length === xy.length,
  `${xy.filter(debatable).length}/${xy.length}`)

// sides 内容质量：不能是空壳
let weak = []
for (const th of [...sanguo, ...hlm]) {
  for (const sd of th.sides || []) {
    if (!sd.name || sd.name.length < 2) weak.push(`${th.id}: 立场名过短`)
    if (!sd.view || sd.view.length < 20) weak.push(`${th.id}/${sd.name}: 观点过短`)
  }
}
check('所有立场都有名有观点（≥20 字）', weak.length === 0, weak.slice(0, 3).join('; '))

// 立场名必须互不相同（否则「选立场」没意义）
let dupName = []
for (const th of [...sanguo, ...hlm]) {
  const names = (th.sides || []).map((s) => s.name)
  if (new Set(names).size !== names.length) dupName.push(th.id)
}
check('同议题内立场名不重复', dupName.length === 0, dupName.join(', '))

// 每个议题必须有 question（辩论的锚点）
check('所有议题都有 question', [...sanguo, ...hlm].every((t) => t.question && t.question.length > 5))

console.log('\n  辩论预览（红楼「盛衰无常」）:')
const t0 = hlm[0]
console.log(`    问：${t0.question}`)
for (const sd of t0.sides || []) {
  console.log(`    · ${sd.name}：${sd.view.slice(0, 46)}…`)
}

// ── P3：问答 ──
console.log('\n【P3】问答')
const eng = await import('file:///D:/DeepSeekBook/plugins/classics/engine.js')

for (const [n, m] of books) {
  const e = eng.createEngine(m)
  const c0 = (m.CHARACTERS || [])[0]
  const r = e.ask(`${c0.name}是谁`)
  const ok = r && typeof r.text === 'string' && r.text.length > 5
  console.log(`  ${n.padEnd(12)} 「${c0.name}是谁」→ ${ok ? r.text.slice(0, 50) : '❌ 无答案'}`)
}

// ask 对无意义输入不应崩
const e = eng.createEngine(books[1][1])
const weird = ['', '???', 'asdfgh', '曹操']
for (const q of weird) {
  let crashed = false
  let text = ''
  try { text = e.ask(q).text } catch { crashed = true }
  check(`ask("${q}") 不崩且有返回`, !crashed && typeof text === 'string', text.slice(0, 30))
}

// ── 面板侧：建议问句生成逻辑 ──
console.log('\n【P3】面板建议问句（按数据生成，不依赖后端 suggestions）')
const cl = fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js', 'utf8')
check('client 有 ask 渲染块', /tab === 'ask'/.test(cl))
check('client 有 ask 输入框', cl.includes('jcp-ask-input'))
check('client 有 ask 请求路由', /\/ask\//.test(cl))
// 只判「有没有真的调用」，注释里提到不算
const callsSuggestions = /(?:data|r|res|json)\s*[?.]*\s*suggestions/.test(cl) || /getJSON\([^)]*suggestions/.test(cl)
check('client 不依赖后端 suggestions（实测返回空）', !callsSuggestions)

// 路由是否存在
const idx = fs.readFileSync('D:/DeepSeekBook/plugins/classics/index.js', 'utf8')
check('host 注册了 ask op', /ask:\s*\(e, p\)/.test(idx))

// ── tab 成对 ──
console.log('\n【结构】tab 注册 ↔ 渲染分支')
const reg = [...cl.matchAll(/TABS\.push\(\['([a-z]+)'/g)].map((m) => m[1])
const br = new Set([...cl.matchAll(/tab === '([a-z]+)'/g)].map((m) => m[1]))
br.add('overview')
const miss = reg.filter((t) => !br.has(t))
check('每个注册的 tab 都有分支', miss.length === 0, miss.length ? '缺: ' + miss.join(',') : `${reg.length} 个全有`)
check('ask 已注册且已实现', reg.includes('ask') && br.has('ask'))

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
