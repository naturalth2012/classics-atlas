/**
 * 红楼梦验收探针。
 *
 * 重点验「判词-命运映射」是否真的可机检——这是诚实边界第 7 条里
 * 原本标记为「仍拒绝」的那项可运行论证。
 */
const D = 'file:///D:/DeepSeekBook/plugins/classics/data/hongloumeng/index.js'
const m = await import(D)

let pass = 0
let fail = 0
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log(`  ✓ ${name}${detail ? '  ' + detail : ''}`) }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ' + detail : ''}`) }
}

console.log('═══ 红楼梦数据验收 ═══\n')

// ── 1. 基础完整性 ──
console.log('【1】基础完整性')
const ids = (arr) => arr.map((x) => x.id)
const dup = (arr) => { const a = ids(arr); return a.filter((v, i) => a.indexOf(v) !== i) }
const RE = /^[a-z0-9][a-z0-9-]*$/

for (const [name, arr] of [
  ['characters', m.CHARACTERS], ['events', m.EVENTS], ['places', m.PLACES],
  ['artifacts', m.ARTIFACTS], ['glossary', m.GLOSSARY], ['quotes', m.QUOTES],
  ['works', m.WORKS], ['differences', m.DIFFERENCES], ['themes', m.THEMES],
  ['factions', m.FACTIONS], ['eras', m.ERAS],
]) {
  const d = dup(arr)
  const bad = arr.filter((x) => !RE.test(x.id))
  check(`${name} 非空且 id 合规`, arr.length > 0 && d.length === 0 && bad.length === 0,
    `${arr.length} 条${d.length ? ' 重复:' + d : ''}${bad.length ? ' 形态错:' + bad.map((x) => x.id) : ''}`)
}

// ── 2. 引用完整性 ──
console.log('\n【2】引用完整性')
const charIds = new Set(ids(m.CHARACTERS))
const workIds = new Set(ids(m.WORKS))
const placeIds = new Set(ids(m.PLACES))
const artIds = new Set(ids(m.ARTIFACTS))
const eraIds = new Set(ids(m.ERAS))

const danglingRel = []
for (const c of m.CHARACTERS) for (const r of c.relations || []) if (!charIds.has(r.to)) danglingRel.push(c.id + '→' + r.to)
check('人物关系无悬空', danglingRel.length === 0, danglingRel.join(', '))

const danglingEvChar = []
for (const e of m.EVENTS) for (const c of e.characters || []) if (!charIds.has(c)) danglingEvChar.push(e.id + '→' + c)
check('事件人物无悬空', danglingEvChar.length === 0, danglingEvChar.join(', '))

const badEra = m.EVENTS.filter((e) => !eraIds.has(e.era))
check('事件纪元有效', badEra.length === 0, badEra.map((e) => e.id).join(', '))

const danglingPlace = []
for (const p of m.PLACES) for (const c of p.characters || []) if (!charIds.has(c)) danglingPlace.push(p.id + '→' + c)
check('地点人物无悬空', danglingPlace.length === 0, danglingPlace.join(', '))

const danglingArt = []
for (const a of m.ARTIFACTS) for (const o of a.owners || []) if (!charIds.has(o)) danglingArt.push(a.id + '→' + o)
check('宝物归属无悬空', danglingArt.length === 0, danglingArt.join(', '))

const badWork = []
for (const arr of [m.EVENTS, m.PLACES, m.ARTIFACTS, m.QUOTES]) {
  for (const x of arr) for (const w of x.works || []) if (!workIds.has(w)) badWork.push(x.id + '→' + w)
}
check('作品引用有效', badWork.length === 0, badWork.join(', '))

// ── 3. 判词-命运映射（核心）──
console.log('\n【3】判词-命运映射 ★')
const panci = m.QUOTES.filter((q) => q.context && q.context.includes('判词'))
check('判词条目存在', panci.length >= 14, `${panci.length} 条`)

const badSpeaker = panci.filter((q) => !charIds.has(q.speaker))
check('判词 speaker 都指向真实人物', badSpeaker.length === 0, badSpeaker.map((q) => q.id).join(', '))

const noContext = panci.filter((q) => !q.context || !q.context.includes('应验'))
check('每条判词都写了「应验」', noContext.length === 0, noContext.map((q) => q.id).join(', '))

const noVerbatim = panci.filter((q) => q.verbatim !== true)
check('判词都标 verbatim:true', noVerbatim.length === 0, noVerbatim.map((q) => q.id).join(', '))

// 判词覆盖的人物
const covered = new Set(panci.map((q) => q.speaker))
console.log(`     判词覆盖 ${covered.size} 人: ${[...covered].map((id) => m.CHARACTERS.find((c) => c.id === id)?.name).join('、')}`)

// 十二钗正册 12 人是否都有判词
const ZHENCE = ['lin-daiyu','xue-baochai','jia-yuanchun','jia-tanchun','shi-xiangyun','miao-yu',
  'jia-yingchun','jia-xichun','wang-xifeng','qiao-jie','li-wan','qin-keqing']
const missingZhengce = ZHENCE.filter((id) => !covered.has(id))
check('正册十二钗判词齐全', missingZhengce.length === 0,
  missingZhengce.length ? '缺: ' + missingZhengce.join(', ') : '12/12')

// 副册 + 又副册
check('副册判词（香菱）', covered.has('xiang-ling'))
check('又副册判词（晴雯、袭人）', covered.has('qing-wen') && covered.has('hua-xiren'))

// ── 4. 版本二分 ──
console.log('\n【4】脂本 vs 程本')
const di = m.DIFFERENCES
check('差异条目 ≥8', di.length >= 8, `${di.length} 组`)
check('全部标了 verified', di.every((d) => d.verified === true))
// 2026-12-03 P0：book/screen 已拆成 labelA/versionA + labelB/versionB（ADR-0028）。
// 旧断言会永远失败，不是数据回归，是探针没跟上契约变更。
check('全部有 labelA/versionA + labelB/versionB',
  di.every((d) => d.labelA && d.versionA && d.labelB && d.versionB))
const bothCanon = di.filter((d) => (d.canon || []).includes('底本') && (d.canon || []).includes('续书'))
check('多数条目同时标底本+续书', bothCanon.length >= 6, `${bothCanon.length}/${di.length}`)

const xubook = m.WORKS.filter((w) => (w.canon || []).includes('续书'))
check('存在续书作品', xubook.length >= 1, xubook.map((w) => w.title).join(', '))

// ── 5. year 语义 ──
console.log('\n【5】year 语义（回目，非公元）')
const allHui = m.EVENTS.every((e) => /^第 [\d–\-]+ 回$/.test(e.year))
check('所有事件 year 都是回目格式', allHui, allHui ? '' : m.EVENTS.filter((e) => !/^第 [\d–\-]+ 回$/.test(e.year)).map((e) => e.id + ':' + e.year).join(', '))
const years = m.EVENTS.map((e) => e.year)
console.log(`     回目分布: ${[...new Set(years)].length} 个不同回目`)

// ── 6. order 连续性 ──
console.log('\n【6】事件序列')
const orders = m.EVENTS.map((e) => e.order).sort((a, b) => a - b)
check('order 连续 1..N', orders.every((v, i) => v === i + 1), `1..${orders.length}`)

// ── 7. 势力分布 ──
console.log('\n【7】势力分布')
const fac = {}
for (const c of m.CHARACTERS) fac[c.factionLabel] = (fac[c.factionLabel] || 0) + 1
console.log('    ', JSON.stringify(fac))
const declared = new Set(ids(m.FACTIONS))
const badFac = m.CHARACTERS.filter((c) => !declared.has(c.faction))
check('人物 faction 都在 FACTIONS 里声明', badFac.length === 0, badFac.map((c) => c.id + ':' + c.faction).join(', '))

// ── 8. 图谱 ──
console.log('\n【8】关系图谱')
const indeg = {}, outdeg = {}
for (const c of m.CHARACTERS) {
  outdeg[c.id] = (c.relations || []).length
  for (const r of c.relations || []) indeg[r.to] = (indeg[r.to] || 0) + 1
}
const iso = m.CHARACTERS.filter((c) => !outdeg[c.id] && !indeg[c.id])
check('无孤立节点', iso.length === 0, iso.map((c) => c.name).join(', '))
const deg = m.CHARACTERS.map((c) => (outdeg[c.id] || 0) + (indeg[c.id] || 0))
console.log(`     关系 ${m.CHARACTERS.reduce((s, c) => s + (c.relations || []).length, 0)} 条，平均度 ${(deg.reduce((a, b) => a + b, 0) / deg.length).toFixed(1)}，最高 ${Math.max(...deg)}`)
check('核心圈 ≤150', m.CHARACTERS.length <= 150, `${m.CHARACTERS.length} 人`)

// ── 9. 未核率 ──
console.log('\n【9】未核率')
const all = [...m.CHARACTERS, ...m.EVENTS, ...m.PLACES, ...m.ARTIFACTS, ...m.GLOSSARY, ...m.QUOTES, ...m.DIFFERENCES]
const unv = all.filter((x) => x.verified !== true)
const rate = (unv.length / all.length) * 100
check('未核率 < 10%', rate < 10, `${unv.length}/${all.length} = ${rate.toFixed(1)}%`)
if (unv.length) console.log(`     未核: ${unv.map((x) => x.id).join(', ')}`)

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
