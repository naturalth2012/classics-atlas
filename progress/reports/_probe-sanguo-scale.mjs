const { engineFor } = await import('file:///D:/DeepSeekBook/plugins/classics/engines.js?v=' + Date.now())
const b = (await engineFor('sanguo')).bundle()

console.log('=== 三国规模 ===')
for (const k of ['characters', 'events', 'places', 'artifacts', 'glossary', 'quotes', 'themes', 'differences', 'works', 'eras', 'factions']) {
  console.log(' ', k.padEnd(13), (b[k] || []).length)
}

console.log('\n=== 势力成员数 ===')
for (const f of b.factions) {
  const n = b.characters.filter((c) => c.faction === f.id).length
  const members = b.characters.filter((c) => c.faction === f.id).map((c) => c.name)
  console.log(' ', f.name.padEnd(5), String(n).padStart(2), members.slice(0, 8).join('、') + (n > 8 ? '…' : ''))
}

console.log('\n=== 核心圈检查（有 ≥1 关系且非 silent）===')
const inGraph = b.characters.filter((c) => (c.relations || []).length > 0)
console.log(' 进图谱:', inGraph.length, '| G5 上限 150 | 余量', 150 - inGraph.length)
const noRel = b.characters.filter((c) => !(c.relations || []).length)
console.log(' 无关系（不进图谱）:', noRel.length, noRel.map((c) => c.name).join('、') || '无')

console.log('\n=== 中心性（compute）===')
const r = (await engineFor('sanguo')).compute()
console.log(' 度 top5:', r.centrality.degree.slice(0, 5).map((x) => `${x.name}(${x.degree})`).join(', '))
console.log(' 介数 top5:', r.centrality.betweenness.slice(0, 5).map((x) => `${x.name}(${x.betweenness.toFixed(1)})`).join(', '))
console.log(' 图谱:', `${r.graph.value.n} 节点 / ${r.graph.value.edges} 边，密度 ${r.graph.value.density.toFixed(3)}，直径 ${r.graph.value.diameter}`)

console.log('\n=== 势力对覆盖 ===')
const fac = new Map(b.characters.map((c) => [c.id, c.faction]))
const ids = b.factions.map((f) => f.id)
const pairs = new Set()
for (const c of b.characters) {
  for (const rel of c.relations || []) {
    const a = fac.get(c.id), z = fac.get(rel.to)
    if (!a || !z || a === z) continue
    pairs.add([a, z].sort().join('↔'))
  }
}
const all = []
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) all.push([ids[i], ids[j]].sort().join('↔'))
console.log(' 覆盖', pairs.size + '/' + all.length, '| 缺:', all.filter((p) => !pairs.has(p)).join(' ') || '无')
