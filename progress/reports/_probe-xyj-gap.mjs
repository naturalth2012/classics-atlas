/**
 * 西游记 vs 三国 的结构差距分析。
 *
 * 重点：为什么「妖怪存活率」这类承诺算不出来 —— 是数据通路缺失，不是算法缺失。
 */
const { engineFor } = await import('file:///D:/DeepSeekBook/plugins/classics/engines.js?v=' + Date.now())

const xyj = await engineFor('xiyouji')
const sg = await engineFor('sanguo')
const bx = xyj.bundle()
const bs = sg.bundle()

const row = (k) => `  ${k.padEnd(13)} 西游 ${String((bx[k] || []).length).padStart(3)}   三国 ${String((bs[k] || []).length).padStart(3)}`
console.log('=== 规模对比 ===')
for (const k of ['characters', 'events', 'places', 'artifacts', 'glossary', 'quotes', 'themes', 'differences', 'works', 'eras', 'factions', 'levels']) {
  console.log(row(k))
}

console.log('\n=== 西游：关卡字段 ===')
console.log('  ' + Object.keys(bx.levels[0]).join(', '))
console.log('  ⚠ 无 demons 字段 → 关卡与妖怪之间没有关联通路')

console.log('\n=== 西游：妖怪数据完整度（存活率计算的前置）===')
const demons = bx.characters.filter((c) => c.faction === 'demon')
console.log('  demon 阵营人数:', demons.length)
for (const d of demons) {
  const hasFate = !!(d.fate && String(d.fate).trim())
  const hasOrigin = !!(d.origin || d.backer)
  console.log(`    ${String(d.name).padEnd(10)} fate=${hasFate ? '有' : '无'}  背景来源=${hasOrigin ? '有' : '无（须从 details 文本推断）'}`)
}

console.log('\n=== 西游：中心性 ===')
const r = xyj.compute()
console.log('  度 top5:', r.centrality.degree.slice(0, 5).map((x) => `${x.name}(${x.degree})`).join(', '))
console.log('  图谱:', `${r.graph.value.n} 节点 / ${r.graph.value.edges} 边，密度 ${r.graph.value.density.toFixed(3)}`)
console.log('  关卡:', `${r.levels.count}/${r.levels.target}，缺口 ${r.levels.gap}，完成度 ${(r.levels.completion * 100).toFixed(0)}%`)

console.log('\n=== 西游：势力成员数 ===')
for (const f of bx.factions) {
  const n = bx.characters.filter((c) => c.faction === f.id).length
  const names = bx.characters.filter((c) => c.faction === f.id).map((c) => c.name)
  console.log(`  ${f.id.padEnd(9)} ${String(f.name).padEnd(6)} ${String(n).padStart(2)} 人  ${names.join('、')}`)
}

console.log('\n=== 西游：关系边密度 ===')
const fac = new Map(bx.characters.map((c) => [c.id, c.faction]))
const pairs = new Set()
for (const c of bx.characters) {
  for (const rel of c.relations || []) {
    const a = fac.get(c.id), z = fac.get(rel.to)
    if (!a || !z || a === z) continue
    pairs.add([a, z].sort().join('↔'))
  }
}
const ids = bx.factions.map((f) => f.id)
const all = []
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) all.push([ids[i], ids[j]].sort().join('↔'))
console.log('  势力对覆盖', pairs.size + '/' + all.length, '| 缺:', all.filter((p) => !pairs.has(p)).join(' ') || '无')
