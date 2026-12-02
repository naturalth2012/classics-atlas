/**
 * T7 验证：四项新计算在两个作品上的实际输出。
 */
const { engineFor } = await import('file:///D:/DeepSeekBook/plugins/classics/engines.js?v=' + Date.now())

for (const w of ['sanguo', 'xiyouji']) {
  const eng = await engineFor(w)
  const r = eng.compute()
  console.log(`\n════════ ${w} ════════`)

  // ① 势力规模演化
  const ft = r.factionTimeline
  console.log('① 势力规模演化')
  console.log('   scope:', ft.scope, '| n:', ft.n, '| undated:', ft.undated)
  if (ft.years?.length) {
    console.log('   年份跨度:', ft.span.min, '–', ft.span.max, '| 年份点:', ft.years.length)
    console.log('   势力  总人数  峰值  首年  末年')
    for (const s of ft.series) {
      console.log(`   ${s.faction.padEnd(6)} ${String(s.total).padStart(4)} ${String(s.peak).padStart(6)} ${String(s.firstYear).padStart(6)} ${String(s.lastYear).padStart(6)}`)
    }
  } else {
    console.log('   ⚠ 无法计算:', ft.note)
  }

  // ② 连接强度矩阵
  const fm = r.factionMatrix
  console.log('\n② 势力连接强度矩阵（密度）')
  console.log('   scope:', fm.scope)
  const head = fm.factions.map((f) => f.id.padEnd(6)).join(' ')
  console.log('   ' + ' '.repeat(6) + ' ' + head)
  for (const row of fm.matrix) {
    const cells = row.cells.map((c) => c.density.toFixed(3).padStart(6)).join(' ')
    console.log('   ' + row.faction.padEnd(6) + ' ' + cells)
  }
  console.log('   注:', fm.note)

  // ③ 人物活跃跨度
  const cs = r.characterSpans
  console.log('\n③ 人物活跃跨度')
  console.log('   scope:', cs.scope, '| n:', cs.n, '| 平均跨度:', cs.avgSpan?.toFixed(1))
  if (cs.list?.length) {
    for (const x of cs.list.slice(0, 8)) {
      console.log(`   ${String(x.name).padEnd(8)} ${x.first}–${x.last}  跨度 ${String(x.span).padStart(3)}  出场 ${x.count} 次`)
    }
  } else {
    console.log('   ⚠ 无法计算:', cs.note)
  }

  // ④ 史源分歧
  const cd = r.canonDivergence
  console.log('\n④ 史源分歧分布')
  console.log('   scope:', cd.scope, '| 多 canon:', cd.multiCanon, `(${(cd.multiCanonRatio * 100).toFixed(1)}%)`)
  for (const k of cd.perKind) {
    console.log(`   ${k.kind.padEnd(12)} ${String(k.total).padStart(4)} 条 | 多 canon ${String(k.multi).padStart(3)} (${(k.multiRatio * 100).toFixed(0)}%) | ${k.tally.map((t) => t.canon + ':' + t.count).join(' ')}`)
  }
  console.log('   演义vs史书对照:', cd.crossCheck.count, '条')
}
