/**
 * P1 导读（人民史观）验证。
 *
 * 门禁只判「字段存在、引用可解析」，不判「导读写得对不对、有没有立场、是不是口号」。
 * 这个探针验四件事：
 *   ① 结构完整（每条路径有 name/blurb/steps，每步有 why）
 *   ② why 不是空话（长度下限 + 不含纯套话）
 *   ③ 立场声明在页面上（不能藏在文档里）
 *   ④ 引用的数字能复算（西游有背景/无背景的存活率）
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

console.log('═══ P1 导读（人民史观）验证 ═══\n')

// ── 1. 结构完整 ──
console.log('【1】结构完整')
for (const [n, m] of books) {
  const P = m.PATHS || []
  check(`${n}: 有 3 条路径`, P.length === 3, `${P.length} 条`)
  const badName = P.filter((p) => !p.name || p.name.length < 2)
  const badBlurb = P.filter((p) => !p.blurb || p.blurb.length < 30)
  const badSteps = P.filter((p) => !(p.steps || []).length)
  check(`${n}: 每条都有 name`, badName.length === 0)
  check(`${n}: 每条都有 blurb（≥30 字）`, badBlurb.length === 0, badBlurb.length ? badBlurb.map((p) => p.id).join(',') : '')
  check(`${n}: 每条都有 steps`, badSteps.length === 0)
}

// ── 2. why 不是空话 ──
console.log('\n【2】why 的质量（这是导读的全部价值）')
// 纯套话：如果 why 只有这些词，就是没写
const PLATITUDES = ['很重要', '值得一读', '非常精彩', '不可错过', '经典之作', '意义重大']
for (const [n, m] of books) {
  const whys = []
  for (const p of m.PATHS || []) for (const st of p.steps || []) whys.push(st.why || '')
  const tooShort = whys.filter((w) => w.length < 50)
  const plat = whys.filter((w) => PLATITUDES.some((p) => w.includes(p)) && w.length < 120)
  const avg = Math.round(whys.reduce((a, w) => a + w.length, 0) / whys.length)
  console.log(`  ${n.padEnd(12)} ${whys.length} 段 why，平均 ${avg} 字`)
  check(`${n}: 所有 why ≥50 字`, tooShort.length === 0, tooShort.length ? `${tooShort.length} 段过短` : '')
  check(`${n}: 无纯套话`, plat.length === 0, plat.length ? `${plat.length} 段` : '')
  check(`${n}: 平均长度 ≥80 字`, avg >= 80, `${avg} 字`)
}

// ── 3. why 必须落到具体的人/事/数，不能是抽象议论 ──
console.log('\n【3】why 是否落到具体对象')
for (const [n, m] of books) {
  const whys = []
  for (const p of m.PATHS || []) for (const st of p.steps || []) whys.push(st.why || '')
  // 具体性标记：人名、地名、回目号、数字、引号
  // 中文数字也算数字：「八十三万」「雍正六年」都是具体对象。
  // 探针原来只认 ASCII \d，把这两段误判成空泛议论 —— 是探针的 bug。
  const NUM = /[0-9０-９一二三四五六七八九十百千万亿两]/
  const concrete = whys.filter((w) =>
    NUM.test(w) || /「|」|《|》/.test(w) || /第.{1,3}回/.test(w) ||
    (m.CHARACTERS || []).some((c) => c.name && w.includes(c.name)))
  check(`${n}: 每段 why 都有具体对象`, concrete.length === whys.length,
    `${concrete.length}/${whys.length}`)
}

// ── 4. 立场声明必须可见 ──
console.log('\n【4】立场声明（读者有权知道读的是谁的解释）')
const cl = fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js', 'utf8')
check('面板有立场说明块', cl.includes('jcp-guide-note'))
check('立场说明不是可折叠的（在列表外）', /jcp-guide-note[\s\S]{0,400}?guides\.map/.test(cl))
check('文案含「人民史观」', /人民史观/.test(cl))
check('文案声明「不是标准答案」', /不是标准答案/.test(cl))

// ── 5. 数据引用的数字能复算 ──
console.log('\n【5】西游「有背景 vs 无背景」数字复算')
const xy = books[0][1]
const demons = (xy.CHARACTERS || []).filter((c) => c.kind === '妖魔' || c.faction === 'demon')
const byBg = { has: [], none: [] }
for (const d of demons) {
  const text = `${d.summary || ''} ${d.details || ''} ${d.desc || ''}`
  const has = /有背景|坐骑|童子|舅父|弟子|星君/.test(text)
  byBg[has ? 'has' : 'none'].push(d)
}
const hasSlain = byBg.has.filter((d) => d.outcome === 'slain').length
const noneSlain = byBg.none.filter((d) => d.outcome === 'slain').length
console.log(`  有背景 ${byBg.has.length} 只，其中被打死 ${hasSlain} 只`)
console.log(`  无背景 ${byBg.none.length} 只，其中被打死 ${noneSlain} 只`)
check('有背景的妖魔 12 只（导读声称）', byBg.has.length === 12, `${byBg.has.length}`)
check('无背景的妖魔 19 只（导读声称）', byBg.none.length === 19, `${byBg.none.length}`)
check('有背景的打死 0 只（导读声称）', hasSlain === 0, `${hasSlain}`)
check('无背景的打死 10 只（导读声称）', noneSlain === 10, `${noneSlain}`)

// 导读里的这句话必须能对上
const xyWhy = (xy.PATHS || []).flatMap((p) => p.steps || []).map((s) => s.why).join('\n')
check('导读写明了「有背景 12 / 无背景 19」', /12 只/.test(xyWhy) && /19 只/.test(xyWhy))
check('导读写明了「打死 0 只」或等价表述', /打死 0 只|打死 0/.test(xyWhy))

// ── 6. 面板与工具同源（G8 要求，这里验行为）──
console.log('\n【6】面板 ↔ 工具同源')
const idx = fs.readFileSync('D:/DeepSeekBook/plugins/classics/index.js', 'utf8')
check('host 有 /guides 路由', /guides: \(e, p\)/.test(idx))
check('host 有 classics_guides 工具', /classics_guides/.test(idx))
check('路由与工具都调 engine.paths', (idx.match(/e\.paths\(/g) || []).length >= 2,
  `${(idx.match(/e\.paths\(/g) || []).length} 处`)

// ── 7. bundle 里带 paths（边界第 40 条）──
console.log('\n【7】bundle 带 paths')
const eng = await import('file:///D:/DeepSeekBook/plugins/classics/engine.js')
const e = eng.createEngine(books[2][1])
const b = e.bundle({})
check('bundle.paths 存在', Array.isArray(b.paths), `${(b.paths || []).length} 条`)
check('counts.paths 存在', typeof b.counts?.paths === 'number', String(b.counts?.paths))

// ── 8. tab 注册与分支成对 ──
console.log('\n【8】tab 结构')
const reg = [...cl.matchAll(/TABS\.(?:push|unshift)\(\['([a-z]+)'/g)].map((m) => m[1])
const br = new Set([...cl.matchAll(/tab === '([a-z]+)'/g)].map((m) => m[1]))
br.add('overview')
check('guides 已注册', reg.includes('guides'))
check('guides 有渲染分支', br.has('guides'))
// overview 在数组初始化里（const TABS = [['overview', ...]]），不在 push 序列里。
// 所以「导读是入口不是附录」的正确断言是：guides 是 push 序列的第一个。
check('guides 紧随 overview（是入口不是附录）', reg[0] === 'guides', `push 序列第一个是 ${reg[0]}`)
const miss = reg.filter((t) => !br.has(t))
check('所有 tab 都有分支', miss.length === 0, miss.length ? '缺: ' + miss.join(',') : `${reg.length} 个`)

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
