/**
 * P2 验证：分析页「可拨弄」是否真实有效。
 * 门禁只判结构；探针判「切换后数据真的变了、名字真的能点」。
 */
import fs from 'node:fs'

const engine = await import('file:///D:/DeepSeekBook/plugins/classics/engine.js')
const base = 'file:///D:/DeepSeekBook/plugins/classics/data'
let pass = 0, fail = 0
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log(`  ✓ ${name}${detail ? '  ' + detail : ''}`) }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ' + detail : ''}`) }
}

console.log('═══ P2 分析页可交互验证 ═══\n')

// ── 1. 两套排名确实不同（否则切换是假的）──
console.log('【1】切换的数据基础')
for (const n of ['xiyouji', 'sanguo', 'hongloumeng']) {
  const m = await import(base + '/' + n + '/index.js')
  const c = engine.createEngine(m).compute({}).centrality
  const deg = c.degree.map((x) => x.id)
  const btw = Object.entries(c.betweennessAll || {})
    .sort((a, b) => b[1] - a[1]).slice(0, c.degree.length).map(([id]) => id)
  const overlap = deg.filter((id) => btw.includes(id)).length
  check(`${n}: 两套排名有差异`, overlap < deg.length,
    `度前8与介数前8重合 ${overlap}/${deg.length}`)
  check(`${n}: betweennessAll 覆盖度排名的所有人`,
    deg.every((id) => id in (c.betweennessAll || {})))
}

// ── 2. 面板交互真实存在 ──
console.log('\n【2】面板交互')
const cl = fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js', 'utf8')
const i = cl.indexOf('function AnalysisView(')
const m = /\n    function [A-Z]\w*\(/.exec(cl.slice(i + 10))
const b = cl.slice(i, i + 10 + (m ? m.index : 14000))

check('接收 onOpen 回调', /const \{ t, workId, onOpen \}/.test(b))
check('有 metric 状态', /useState\('degree'\)/.test(b))
check('有切换按钮', /jcp-metric-btn/.test(b))
check('切换按钮有 onClick', /onClick: \(\) => setMetric\(k\)/.test(b))
check('切换按钮有 aria-pressed', /'aria-pressed'/.test(b))
check('排名读 betweennessAll', /betweennessAll/.test(b))
check('人名可点（排名）', /onClick: \(\) => onOpen && onOpen\(d\.id\)/.test(b))
check('人名可点（跨度）', /onClick: \(\) => onOpen && onOpen\(x\.id\)/.test(b))
check('onClick 数量 ≥3', (b.match(/onClick/g) || []).length >= 3, `${(b.match(/onClick/g) || []).length} 处`)

// 调用点接线
check('调用点传 onOpen', /h\(AnalysisView, \{[\s\S]{0,120}onOpen/.test(cl))
check('onOpen 接 setDrawer', /onOpen: \(id\) => setDrawer\(\{ kind: 'character', id \}\)/.test(cl))

// ── 3. G21 字段真实性（切到的字段必须在 /compute 返回里）──
console.log('\n【3】字段名真实性')
const sg = await import(base + '/sanguo/index.js')
const comp = engine.createEngine(sg).compute({})
const reads = [...new Set([...b.matchAll(/\bdata\.(\w+)/g)].map((x) => x[1]))]
const missing = reads.filter((k) => !(k in comp))
check('AnalysisView 读的字段都在 /compute 中', missing.length === 0,
  missing.length ? '缺: ' + missing.join(',') : `${reads.length} 个字段`)
check('centrality.betweennessAll 存在', 'betweennessAll' in comp.centrality)

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
