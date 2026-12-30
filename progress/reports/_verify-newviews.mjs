import fs from 'node:fs'
/**
 * 三个新视图的渲染逻辑验证（无浏览器）。
 *
 * 门禁 G16/G20/G21/G27 只判「形态」，不判「渲染出来对不对」。
 * 这个探针把 client.js 里的判定逻辑抽出来，用真实数据跑一遍，
 * 看它会不会产出空视图、错分段、或把普通名句误判成判词。
 */

const base = 'file:///D:/DeepSeekBook/plugins/classics/data'
const books = [
  ['xiyouji', (await import(base + '/xiyouji/index.js'))],
  ['sanguo', (await import(base + '/sanguo/index.js'))],
  ['hongloumeng', (await import(base + '/hongloumeng/index.js'))],
]

let pass = 0
let fail = 0
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log(`  ✓ ${name}${detail ? '  ' + detail : ''}`) }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ' + detail : ''}`) }
}

// ── 复刻 client.js 里的判定逻辑（2026-12-30 与 compute().prophecy 对齐）──
// 必须明说「判词」或分段带「预言/应验/拆字」前缀，不能只看「| 分段 ≥3」
// （否则非判词书的分段说明会被误判为判词，金瓶梅四贪词实测中招）。
const segsOf = (q) => (q.context || '').split('|').map((x) => x.trim()).filter(Boolean)
const isStructured = (q) => {
  const segs = segsOf(q)
  if (segs.length < 3) return false
  if ((q.context || '').includes('判词')) return true
  return segs.some((s) => /^(预言|应验|拆字)[:：]/.test(s))
}

console.log('═══ 新视图渲染逻辑验证 ═══\n')

// ── 1. 判词/名句分段 ──
console.log('【1】判词/名句分段判定')
for (const [name, m] of books) {
  const quotes = m.QUOTES || []
  const structured = quotes.filter(isStructured)
  const plain = quotes.filter((q) => !isStructured(q))
  console.log(`  ${name}: 共 ${quotes.length} 条 → 结构化 ${structured.length} / 普通 ${plain.length}`)
}

// 红楼：15 条判词应被识别为结构化
const hlm = books[2][1].QUOTES
const hlmStruct = hlm.filter(isStructured)
// 2026-12-30 判据对齐后：15 条判词 + 葬花吟（带「应验：」前缀）= 16 条结构化；
// 好了歌注 / 芙蓉女儿诔 / 宝玉出家所唱 无「判词」字样也无 预言/应验/拆字 前缀，走普通卡片。
check('红楼 16 条识别为结构化（15 判词 + 葬花吟）', hlmStruct.length === 16, `实际 ${hlmStruct.length}`)
// 关键不是数量，而是「判词」这一类必须都在
const panciIds = hlmStruct.filter((q) => /判词/.test(q.context))
check('其中 15 条是判词', panciIds.length === 15, `实际 ${panciIds.length}`)

// 三国/西游：全部走普通路径（不能把「桃园三结义」拆成表格）
const sanguo = books[1][1].QUOTES
check('三国 0 条被误判为结构化', sanguo.filter(isStructured).length === 0,
  `实际 ${sanguo.filter(isStructured).length}`)
const xiyou = books[0][1].QUOTES
check('西游 0 条被误判为结构化', xiyou.filter(isStructured).length === 0,
  `实际 ${xiyou.filter(isStructured).length}`)

// ── 2. 判词分段内容可读性 ──
console.log('\n【2】判词三段式内容')
const segLabels = '出处,拆字,预言,应验'.split(',')
let segIssues = []
for (const q of hlmStruct) {
  const segs = segsOf(q)
  if (segs.length < 3) segIssues.push(`${q.id}: 仅 ${segs.length} 段`)
  // 最后一段（应验）必须提到回目或结局
  const last = segs[segs.length - 1]
  if (!last || last.length < 6) segIssues.push(`${q.id}: 应验段过短`)
}
check('所有判词都有 ≥3 段且应验段有内容', segIssues.length === 0, segIssues.slice(0, 3).join('; '))

// 抽样展示渲染效果
console.log('\n  渲染预览（红楼前 2 条）:')
for (const q of hlmStruct.slice(0, 2)) {
  const segs = segsOf(q)
  console.log(`    「${q.text}」`)
  console.log(`      出处：${segs[0]}`)
  for (let i = 1; i < segs.length; i++) {
    console.log(`      ${segLabels[i] || segLabels[segLabels.length - 1]}：${segs[i]}`)
  }
  console.log('')
}

// ── 3. WORKS 视图 ──
console.log('【3】版本视图数据')
for (const [name, m] of books) {
  const works = m.WORKS || []
  const base = works.filter((w) => (w.canon || []).includes('底本'))
  console.log(`  ${name}: ${works.length} 个版本，其中底本 ${base.length}`)
  if (works.length) {
    // 模拟排序：底本优先
    const sorted = [...works].sort((a, b) =>
      ((a.canon || []).includes('底本') ? 0 : 1) - ((b.canon || []).includes('底本') ? 0 : 1))
    const first = sorted[0]
    console.log(`    排序后首条: ${first.title || first.id} (${(first.canon || []).join('/')})`)
  }
}
check('三本书都有 WORKS 数据', books.every(([, m]) => (m.WORKS || []).length > 0))
check('每本书都至少有一个底本', books.every(([, m]) => (m.WORKS || []).some((w) => (w.canon || []).includes('底本'))))

// 版本卡片必填字段
let workIssues = []
for (const [name, m] of books) {
  for (const w of m.WORKS || []) {
    if (!w.title) workIssues.push(`${name}/${w.id}: 无 title`)
    if (!w.summary && !w.desc) workIssues.push(`${name}/${w.id}: 无 summary`)
  }
}
check('版本卡片都有 title 与 summary', workIssues.length === 0, workIssues.slice(0, 3).join('; '))

// ── 4. PLOT 视图 ──
console.log('\n【4】情节视图数据')
for (const [name, m] of books) {
  const plots = m.PLOT || []
  const beats = plots.reduce((a, p) => a + (p.beats || []).length, 0)
  console.log(`  ${name}: ${plots.length} 段，共 ${beats} 个 beat`)
  if (plots.length) {
    const p = plots[0]
    console.log(`    首段「${p.name || p.id}」的 beat: ${(p.beats || []).map((b) => b.title || b.id).slice(0, 3).join(' / ')}`)
  }
}

// 实测：西游其实有 PLOT（1 段 14 beat），我先前审计漏了。
// 所以「无 PLOT 就不显示 tab」这条要换成「有 PLOT 就显示」。
const xiyouPlot = books[0][1].PLOT || []
check('西游有 PLOT（1 段 14 beat）', xiyouPlot.length === 1 && (xiyouPlot[0].beats || []).length === 14,
  `${xiyouPlot.length} 段`)
check('三本书都有 PLOT', books.every(([, m]) => (m.PLOT || []).length > 0))
// PLOT 段必须有 id（西游曾缺，已补）
check('所有 PLOT 段都有 id', books.every(([, m]) => (m.PLOT || []).every((p) => p.id)),
  books.map(([n, m]) => n + ':' + (m.PLOT || []).filter((p) => !p.id).length).join(' '))

// beat 字段完整性
let beatIssues = []
for (const [name, m] of books) {
  for (const p of m.PLOT || []) {
    if (!p.name) beatIssues.push(`${name}/${p.id}: 段无 name`)
    if (!(p.beats || []).length) beatIssues.push(`${name}/${p.id}: 无 beats`)
    for (const b of p.beats || []) {
      if (!b.title) beatIssues.push(`${name}/${p.id}/${b.id}: beat 无 title`)
      if (!b.desc) beatIssues.push(`${name}/${p.id}/${b.id}: beat 无 desc`)
    }
  }
}
check('所有 beat 都有 title 与 desc', beatIssues.length === 0, beatIssues.slice(0, 3).join('; '))

// beat.eventId 是否指向真实事件
let evIssues = []
for (const [name, m] of books) {
  const evIds = new Set((m.EVENTS || []).map((e) => e.id))
  for (const p of m.PLOT || []) {
    for (const b of p.beats || []) {
      if (b.eventId && !evIds.has(b.eventId)) evIssues.push(`${name}/${b.id}→${b.eventId}`)
    }
  }
}
check('beat.eventId 都指向真实事件', evIssues.length === 0, evIssues.join(', '))

// ── 5. TABS 显示逻辑 ──
console.log('\n【5】tab 按需显示')
for (const [name, m] of books) {
  const tabs = ['overview']
  if ((m.CHARACTERS || []).length) tabs.push('characters')
  if ((m.QUOTES || []).length) tabs.push('quotes')
  if ((m.WORKS || []).length) tabs.push('works')
  if ((m.PLOT || []).length) tabs.push('plot')
  console.log(`  ${name}: ${tabs.join(', ')}`)
}
check('三本书都显示 plot tab', books.every(([, m]) => (m.PLOT || []).length > 0))
check('三本书都显示 works tab', books.every(([, m]) => (m.WORKS || []).length > 0))

// ── 6. 标签重复检查（实测缺陷）──
console.log('\n【6】段标签重复')
// 数据里 31 段自带「预言：」「应验：」前缀，界面再加标签会渲染成「预言：预言：」
const PREFIXED = /^(出处|拆字|预言|应验|备注)[:：]/
let dupRisk = 0
for (const q of hlmStruct) {
  for (const seg of segsOf(q)) if (PREFIXED.test(seg)) dupRisk++
}
check('存在自带前缀的段（需界面去重）', dupRisk > 0, `${dupRisk} 段自带前缀`)
// client.js 必须有去重逻辑
const cl = fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js', 'utf8')
check('client 有前缀去重逻辑', /\^\(出处\|拆字\|预言\|应验\|备注\)/.test(cl) || cl.includes('出处|拆字|预言|应验|备注'),
  'jcp-panci-line 分支')


// ── 7. tab 注册与渲染分支必须成对（2026-12-03 实测缺陷）──
// 我插入 plot 块时拿 works 块当锚点，把 works 的代码体替换掉了，
// 结果 works 注册进 TABS 却没有渲染分支 —— 点进去是空白。
// 探针此前只验数据，不验「每个 tab 是否真的有渲染代码」，漏掉了这个。
console.log('\n【7】tab 注册 ↔ 渲染分支')
const clSrc = fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js', 'utf8')
const registered = [...clSrc.matchAll(/TABS\.push\(\['([a-z]+)'/g)].map((m) => m[1])
const branched = new Set([...clSrc.matchAll(/tab === '([a-z]+)'/g)].map((m) => m[1]))
// overview 是默认分支，写法不同，单独算
branched.add('overview')
const missing = registered.filter((t) => !branched.has(t))
check('每个注册的 tab 都有渲染分支', missing.length === 0,
  missing.length ? '缺分支: ' + missing.join(', ') : `${registered.length} 个 tab 全部有分支`)
check('works 有渲染分支', branched.has('works'), branched.has('works') ? '✓' : '✗')
check('plot 有渲染分支', branched.has('plot'), branched.has('plot') ? '✓' : '✗')

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
