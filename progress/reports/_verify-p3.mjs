/**
 * P3 验证：史源对照是否真的「可对照」，且不重复 P0 的字段错误。
 */
import fs from 'node:fs'

const base = 'file:///D:/DeepSeekBook/plugins/classics/data'
let pass = 0, fail = 0
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log(`  ✓ ${name}${detail ? '  ' + detail : ''}`) }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ' + detail : ''}`) }
}

console.log('═══ P3 史源对照验证 ═══\n')

// ── 1. 数据地基（P0 的成果）──
console.log('【1】数据地基')
for (const n of ['xiyouji', 'sanguo', 'hongloumeng']) {
  const m = await import(base + '/' + n + '/index.js')
  const d = m.DIFFERENCES || []
  const bad = d.filter((x) => !x.labelA || !x.labelB || !x.versionA || !x.versionB)
  const old = d.filter((x) => x.book || x.screen || x.media)
  check(`${n}: ${d.length} 条都有对照字段`, bad.length === 0)
  check(`${n}: 无旧字段残留`, old.length === 0)
}

// ── 2. 面板交互真实存在 ──
console.log('\n【2】面板交互')
const cl = fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js', 'utf8')
const i = cl.indexOf("if (tab === 'differences')")
const j = cl.indexOf("if (tab === '", i + 30)
const b = cl.slice(i, j)

check('有 diffPick 状态', /const \[diffPick, setDiffPick\]/.test(cl))
check('diffPick 独立于 stancePick', !/setStancePick\(\(prev\) =>[\s\S]{0,300}diff/.test(b))
check('两侧都是可点按钮', (b.match(/className: 'jcp-diffside'/g) || []).length >= 1)
check('有 aria-pressed', /'aria-pressed'/.test(b))
check('点击可切换（再点取消）', /delete next\[d\.id\]/.test(b))
check('选中显示 impact', /jcp-diff-impact/.test(b))
check('读 labelA/B + versionA/B', /d\.labelA/.test(b) && /d\.versionB/.test(b))
check('不读旧字段 book/screen/media', !/\bd\.(book|screen|media)\b/.test(b))
check('选择不落地（无 localStorage）', !/localStorage/.test(b))
check('有立场说明', /jcp-diff-note/.test(b))

// ── 3. tab 注册与分支 ──
console.log('\n【3】tab 结构')
const reg = [...cl.matchAll(/TABS\.push\(\['([a-z]+)'/g)].map((m) => m[1])
const branches = new Set([...cl.matchAll(/tab === '([a-z]+)'/g)].map((m) => m[1]))
check('differences 已注册', reg.includes('differences'))
check('differences 有分支', branches.has('differences'))
const miss = reg.filter((t) => !branches.has(t) && t !== 'overview')
check('所有 tab 都有分支', miss.length === 0, miss.length ? miss.join(',') : `${reg.length} 个`)

// ── 4. i18n 完整 ──
console.log('\n【4】i18n')
for (const key of ['diffHint', 'diffWhyMatters', 'diffPickHint', 'diffNoImpact']) {
  check(`${key} 中英各一处`, (cl.match(new RegExp(key + ':', 'g')) || []).length === 2)
}

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
