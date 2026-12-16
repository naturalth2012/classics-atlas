/**
 * P1 测验验证：门禁只判结构，探针判「题目会不会一眼看穿」。
 *
 * 关键检查：
 *   ① 答案不能总是同一个位置（位置偏差）
 *   ② 干扰项长度必须与答案接近（否则「最长的那个是答案」）
 *   ③ 每题必须有 evidence，且 evidence 真的包含答案依据
 *   ④ 确定性：两次调用结果完全一致
 *   ⑤ 面板 ↔ 工具同源
 */
import fs from 'node:fs'

const base = 'file:///D:/DeepSeekBook/plugins/classics/data'
const engine = await import('file:///D:/DeepSeekBook/plugins/classics/engine.js')
const books = {
  xiyouji: await import(base + '/xiyouji/index.js'),
  sanguo: await import(base + '/sanguo/index.js'),
  hongloumeng: await import(base + '/hongloumeng/index.js'),
}

let pass = 0, fail = 0
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log(`  ✓ ${name}${detail ? '  ' + detail : ''}`) }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ' + detail : ''}`) }
}

console.log('═══ P1 测验验证 ═══\n')

for (const [n, m] of Object.entries(books)) {
  const e = engine.createEngine(m)
  const q1 = e.quiz({})
  const q2 = e.quiz({})
  console.log(`── ${n} ──`)

  // 2026-12-16：题数随题库/数据量变化（西游 12→16），写死数字会假失败（边界 52）。
  // 真正要验的是「有足够多的题 + 确定性 + 答案位置分布」（下面几条）。
  check(`${n}: 生成足量题目（≥8）`, q1.length >= 8, `${q1.length}`)
  check(`${n}: 确定性（两次一致）`, JSON.stringify(q1) === JSON.stringify(q2))

  // ① 答案位置分布
  const positions = q1.map((q) => q.options.findIndex((o) => o.id === q.answerId))
  const posSet = new Set(positions)
  check(`${n}: 答案位置不全是同一个`, posSet.size >= 2, `位置=${positions.join(',')}`)

  // ② 干扰项长度接近度
  let badLen = 0
  for (const q of q1) {
    const ans = q.options.find((o) => o.id === q.answerId)
    const others = q.options.filter((o) => o.id !== q.answerId)
    const L = String(ans.text).length
    // 短标签（<8字）用绝对字差：2 字和 3 字在视觉上无从判断，比例指标会失真。
    // 长文本用比例 ≤40%。
    const close = others.some((o) => {
      const ol = String(o.text).length
      return L < 8 ? Math.abs(ol - L) <= 2 : Math.abs(ol - L) / Math.max(1, L) <= 0.4
    })
    if (!close) badLen++
  }
  check(`${n}: 干扰项长度不可一眼看穿`, badLen === 0, badLen ? `${badLen} 题失衡` : '')

  // ③ evidence 存在且非空
  const noEv = q1.filter((q) => !q.evidence || q.evidence.length < 20)
  check(`${n}: 每题有 evidence`, noEv.length === 0, noEv.length ? `${noEv.length} 题缺` : '')

  // ④ 四选一
  const badOpt = q1.filter((q) => q.options.length !== 4 || new Set(q.options.map((o) => o.text)).size !== 4)
  check(`${n}: 每题 4 个不重复选项`, badOpt.length === 0, badOpt.length ? `${badOpt.length} 题` : '')

  // ⑤ evidence 真的包含答案信息（至少包含答案文本的前 8 字，或题干对象名）
  const weakEv = q1.filter((q) => {
    const ans = q.options.find((o) => o.id === q.answerId)
    const head = String(ans.text).slice(0, 8)
    return !q.evidence.includes(head) && !q.evidence.includes(q.question.slice(1, 6))
  })
  check(`${n}: evidence 与答案相关`, weakEv.length === 0, weakEv.length ? `${weakEv.length} 题弱` : '')

  console.log('')
}

// ── 面板 ↔ 工具同源 ──
console.log('【面板 ↔ 工具同源】')
const cl = fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js', 'utf8')
const idx = fs.readFileSync('D:/DeepSeekBook/plugins/classics/index.js', 'utf8')
const eng = fs.readFileSync('D:/DeepSeekBook/plugins/classics/engine.js', 'utf8')
check('client 调 /quiz', /getJSON\('\/quiz\//.test(cl))
check('host 有 /quiz 路由', /quiz: \(e, p\)/.test(idx))
check('host 有 classics_quiz 工具', /classics_quiz/.test(idx))
check('两侧都调 engine.quiz', (idx.match(/e\.quiz\(/g) || []).length >= 2)
check('engine 导出 quiz', /export const quiz =/.test(eng))
check('createEngine 返回 quiz', /paths, quiz, levels/.test(eng))

// ── tab 注册 ↔ 渲染分支 ──
const reg = [...cl.matchAll(/TABS\.push\(\['([a-z]+)'/g)].map((m) => m[1])
const branches = new Set([...cl.matchAll(/tab === '([a-z]+)'/g)].map((m) => m[1]))
check('quiz 已注册', reg.includes('quiz'))
check('quiz 有渲染分支', branches.has('quiz'))
const miss = reg.filter((t) => !branches.has(t) && t !== 'overview')
check('所有 tab 都有分支', miss.length === 0, miss.length ? miss.join(',') : `${reg.length} 个`)

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
