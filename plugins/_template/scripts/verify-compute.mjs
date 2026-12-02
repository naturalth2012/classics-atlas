/**
 * compute.js 的正确性验证：用已知答案的图对拍。
 *
 * 图算法最容易「看起来对但算错」。Brandes 介数中心性尤其容易写错
 * （delta 累加方向、sigma 归一、无向图除 2）。
 * 所以用教科书例子验证，不靠肉眼看输出合不合理。
 *
 * ⚠ 本脚本不进 SKELETON（不被 refresh-work 复制到实例）：
 *   同样的断言已固化进 scripts/selfcheck.mjs 的 18 项，
 *   这里保留是为了单独调试图算法时不必跑完整 selfcheck。
 *   路径用相对 `../compute.js`，在母版与实例里都能跑。
 */
import {
  degreeCentrality, betweennessCentrality, graphMetrics, parseChapter, levelProfile,
} from '../compute.js'

let fail = 0
function eq(name, actual, expected, tol = 1e-9) {
  const ok = typeof expected === 'number'
    ? Math.abs(actual - expected) < tol
    : JSON.stringify(actual) === JSON.stringify(expected)
  if (!ok) { console.log(`  ✗ ${name}: 期望 ${expected}，实得 ${actual}`); fail++ }
  else console.log(`  ✓ ${name}`)
}

// 把边表转成 characters 形态
function mk(ids, edges) {
  const map = new Map(ids.map((id) => [id, { id, name: id, relations: [] }]))
  for (const [a, b] of edges) {
    map.get(a).relations.push({ to: b, type: 't' })
    map.get(b).relations.push({ to: a, type: 't' })
  }
  return [...map.values()]
}

console.log('=== 1. 路径图 P4（1-2-3-4）===')
// 介数：中间两个节点各经过 4 条最短路径中的 4 条
// P4 上有 6 对：12,13,14,23,24,34
// 节点2 在 13,14,23,24 上 → 但 23、24 的端点是它自己，不算经过
// 标准结果：节点2 = 3.5? 用 Brandes 无向图：P4 介数为 [0, 2, 2, 0]? 
// 精确计算：经过节点2的最短路径：1-3, 1-4, 3-1... 无向对
// 1-3 经过2 ✓；1-4 经过2 ✓；2 作为端点的不算。
// 对 3：1-4 经过3 ✓
// 所以节点2=2, 节点3=2（对 1-4 两条路径各算一次？不对）
// 手算：节点2 在路径 1→3、1→4 上（2条）；节点3 在 1→4、2→4 上（2条）
const p4 = mk(['1', '2', '3', '4'], [['1', '2'], ['2', '3'], ['3', '4']])
const p4b = betweennessCentrality(p4)
const p4map = new Map(p4b.map((r) => [r.id, r.betweenness]))
eq('P4 节点1 介数', p4map.get('1'), 0)
eq('P4 节点2 介数', p4map.get('2'), 2)
eq('P4 节点3 介数', p4map.get('3'), 2)
eq('P4 节点4 介数', p4map.get('4'), 0)

console.log('\n=== 2. 星形图 K1,3（中心 + 3 叶）===')
// 中心节点介数 = 3（每对叶子之间的唯一路径都经过它，共 C(3,2)=3 对）
const star = mk(['c', 'a', 'b', 'd'], [['c', 'a'], ['c', 'b'], ['c', 'd']])
const starB = new Map(betweennessCentrality(star).map((r) => [r.id, r.betweenness]))
eq('星形中心介数', starB.get('c'), 3)
eq('星形叶子介数', starB.get('a'), 0)

console.log('\n=== 3. 完全图 K4 ===')
// 完全图里没有节点是「必经之路」，介数全为 0
const k4 = mk(['1', '2', '3', '4'], [
  ['1', '2'], ['1', '3'], ['1', '4'], ['2', '3'], ['2', '4'], ['3', '4'],
])
const k4b = betweennessCentrality(k4)
eq('K4 全部介数为 0', k4b.every((r) => r.betweenness === 0), true)

console.log('\n=== 4. 度中心性 ===')
const deg = degreeCentrality(star)
const degMap = new Map(deg.map((r) => [r.id, r.degree]))
eq('星形中心度数', degMap.get('c'), 3)
eq('星形叶子度数', degMap.get('a'), 1)
eq('星形中心归一化', deg.find((r) => r.id === 'c').normalized, 1) // 3/(4-1)

console.log('\n=== 5. 图谱指标 ===')
const m4 = graphMetrics(p4)
eq('P4 节点数', m4.n, 4)
eq('P4 边数', m4.edges, 3)
eq('P4 密度', m4.density, 3 / 6)
eq('P4 直径', m4.diameter, 3)
eq('P4 连通分量', m4.components, 1)

// 两个不相连的分量
const two = mk(['a', 'b', 'c', 'd'], [['a', 'b'], ['c', 'd']])
eq('两分量数', graphMetrics(two).components, 2)

console.log('\n=== 6. 回目解析 ===')
eq('「第 9 回」', parseChapter('第 9 回'), { from: 9, to: 9 })
eq('「第 18–19 回」', parseChapter('第 18–19 回'), { from: 18, to: 19 })
eq('「第 24–26 回」', parseChapter('第 24–26 回'), { from: 24, to: 26 })
eq('「前史」', parseChapter('前史'), null)
eq('空值', parseChapter(''), null)

console.log('\n=== 7. 关卡缺口计算 ===')
const lv = levelProfile([
  { id: 'l1', order: 1, progress: '前史', avatars: ['a'] },
  { id: 'l2', order: 2, progress: '第 9 回', avatars: ['a'] },
  { id: 'l3', order: 3, progress: '第 10–11 回', avatars: ['b'] },
], 81)
eq('关卡总数', lv.count, 3)
eq('缺口', lv.gap, 78)
eq('前史数', lv.preStory, 1)
eq('有回目数', lv.withChapter, 2)
eq('主视角 a 出现次数', lv.avatars.find((x) => x.id === 'a').count, 2)

console.log('')
console.log(fail === 0 ? '✓ 全部对拍通过' : `✗ ${fail} 项不符`)
process.exit(fail === 0 ? 0 : 1)
