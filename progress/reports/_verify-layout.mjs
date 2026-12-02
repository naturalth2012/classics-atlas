/**
 * 验证力导向布局真的能算出合理坐标。
 *
 * 只测「能渲染」不够 —— 旧版圆形布局也能渲染，但结果是毛球。
 * 这里要证明：新布局的节点不共圆、中心人物靠近中心、圈子能分开。
 */
const ROOT = 'D:/DeepSeekBook/plugins/classics'

for (const workId of ['sanguo', 'xiyouji']) {
  const data = await import('file:///' + `${ROOT}/data/${workId}/index.js`)
  const eng = await import('file:///' + `${ROOT}/engine.js`)
  const engine = eng.createEngine(data)
  const g = engine.buildGraph()

  // 复刻 client.js 的布局算法
  const W = 1000, H = 620
  const n = g.nodes.length
  const nodes = g.nodes.map((node, i) => {
    const a = (i / Math.max(1, n)) * Math.PI * 2
    const r = Math.min(W, H) * (0.28 + (i % 3) * 0.05)
    return { ...node, x: W / 2 + Math.cos(a) * r, y: H / 2 + Math.sin(a) * r, vx: 0, vy: 0 }
  })
  const byId = new Map(nodes.map((x) => [x.id, x]))
  const edges = g.edges.map((e) => ({
    ...e, a: byId.get(e.from ?? e.source), b: byId.get(e.to ?? e.target),
  })).filter((e) => e.a && e.b)

  for (let step = 0; step < 260; step++) {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i]
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j]
        let dx = a.x - b.x, dy = a.y - b.y
        let d2 = dx * dx + dy * dy
        if (d2 < 1) { dx = 1; dy = 1; d2 = 2 }
        const d = Math.sqrt(d2)
        const rep = Math.min(22, 3800 / d2)
        a.vx += (dx / d) * rep; a.vy += (dy / d) * rep
        b.vx -= (dx / d) * rep; b.vy -= (dy / d) * rep
      }
    }
    for (const e of edges) {
      const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y
      const d = Math.max(1, Math.sqrt(dx * dx + dy * dy))
      const force = (d - 88) * 0.03
      e.a.vx += (dx / d) * force; e.a.vy += (dy / d) * force
      e.b.vx -= (dx / d) * force; e.b.vy -= (dy / d) * force
    }
    for (const node of nodes) {
      node.vx += (W / 2 - node.x) * 0.004
      node.vy += (H / 2 - node.y) * 0.004
      node.vx *= 0.85; node.vy *= 0.85
      node.x = Math.max(56, Math.min(W - 56, node.x + node.vx))
      node.y = Math.max(48, Math.min(H - 48, node.y + node.vy))
    }
  }

  const deg = new Map()
  for (const e of edges) {
    deg.set(e.a.id, (deg.get(e.a.id) || 0) + 1)
    deg.set(e.b.id, (deg.get(e.b.id) || 0) + 1)
  }

  // ① 节点不能共圆（旧版的病）
  const rs = nodes.map((p) => Math.hypot(p.x - W / 2, p.y - H / 2))
  const rMin = Math.min(...rs), rMax = Math.max(...rs)
  const rAvg = rs.reduce((a, b) => a + b, 0) / rs.length
  const rStd = Math.sqrt(rs.reduce((s, r) => s + (r - rAvg) ** 2, 0) / rs.length)

  // ② 中心人物应靠近中心
  const top = [...deg.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const topDist = top.map(([id, d]) => {
    const p = nodes.find((x) => x.id === id)
    return { id, deg: d, dist: Math.round(Math.hypot(p.x - W / 2, p.y - H / 2)) }
  })

  // ③ 最近邻距离（太近会重叠）
  let minPair = Infinity
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y)
      if (d < minPair) minPair = d
    }
  }

  // ④ 边长的分布（弹簧是否收敛到理想距离 104）
  const lens = edges.map((e) => Math.hypot(e.a.x - e.b.x, e.a.y - e.b.y))
  const avgLen = lens.reduce((a, b) => a + b, 0) / lens.length

  console.log(`\n${'═'.repeat(58)}\n══ ${workId}（${nodes.length} 节点 / ${edges.length} 边）\n${'═'.repeat(58)}`)
  console.log(`  到中心距离   min=${rMin.toFixed(0)} max=${rMax.toFixed(0)} avg=${rAvg.toFixed(0)} 标准差=${rStd.toFixed(1)}`)
  console.log(`  ${rStd > 40 ? '✓' : '✗'} 不共圆（标准差 ${rStd.toFixed(1)}，旧版圆形布局接近 0）`)
  console.log(`  最近两点距   ${minPair.toFixed(1)} ${minPair > 20 ? '✓ 无重叠' : '✗ 有重叠'}`)
  console.log(`  平均边长     ${avgLen.toFixed(1)}（理想 104）`)
  console.log(`  度数 Top5    中心距离:`)
  for (const x of topDist) console.log(`    ${x.id.padEnd(16)} 度=${String(x.deg).padStart(3)}  距中心=${x.dist}`)
  const centered = topDist.filter((x) => x.dist < rAvg).length
  console.log(`  ${centered >= 3 ? '✓' : '✗'} 枢纽人物居中（${centered}/5 在平均半径内）`)
}
