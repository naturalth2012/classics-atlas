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

// ── 10. 2026-12-16 修复的缺陷回归 ──
console.log('\n【10】works 引用 / factionLabel / 事件关联 / 议题术语富集')

// D1: characters[].works 的对象键必须都是真实 WORKS id（G4 不查对象键，这里补）
const badWorkKeys = []
for (const c of m.CHARACTERS) {
  for (const k of Object.keys(c.works || {})) if (!workIds.has(k)) badWorkKeys.push(c.id + ':' + k)
}
check('人物 works 对象键都是真实版本 id', badWorkKeys.length === 0,
  badWorkKeys.length ? badWorkKeys.slice(0, 5).join(', ') + ` 等 ${badWorkKeys.length} 处` : '全部可解析')

// D2: factionLabel 必须与 FACTIONS 中该 id 的 name 一致
const facName = new Map(m.FACTIONS.map((f) => [f.id, f.name]))
const badLabels = m.CHARACTERS.filter((c) => facName.get(c.faction) !== c.factionLabel)
check('人物 factionLabel 与势力名一致', badLabels.length === 0,
  badLabels.map((c) => c.name + ':' + c.factionLabel).join(', '))

// D3: order 必须与回目单调（回目号从 title 中抽取首个数字）
const huiOf = (e) => { const mm = String(e.year || '').match(/(\d+)/); return mm ? Number(mm[1]) : null }
const byOrder = [...m.EVENTS].sort((a, b) => a.order - b.order)
let inversions = 0
for (let i = 1; i < byOrder.length; i++) {
  const a = huiOf(byOrder[i - 1]), b = huiOf(byOrder[i])
  if (a !== null && b !== null && b < a) inversions++
}
check('事件 order 与回目单调', inversions === 0, `${inversions} 处倒挂`)

// 内容缺口补齐
const withPlace = m.EVENTS.filter((e) => e.place)
check('事件挂了 place', withPlace.length >= 12, `${withPlace.length}/${m.EVENTS.length}`)
const badPlace = withPlace.filter((e) => !placeIds.has(e.place))
check('事件 place 都可解析', badPlace.length === 0, badPlace.map((e) => e.id + ':' + e.place).join(', '))
const withCause = m.EVENTS.filter((e) => e.cause)
check('事件挂了 cause', withCause.length >= 2, `${withCause.length} 条`)
const badCause = withCause.filter((e) => !m.EVENTS.some((x) => x.id === e.cause))
check('事件 cause 都可解析', badCause.length === 0, badCause.map((e) => e.id + ':' + e.cause).join(', '))
check('地点都标了 faction', m.PLACES.every((p) => declared.has(p.faction)), `${m.PLACES.filter((p) => p.faction).length}/${m.PLACES.length}`)
check('议题都有 discussion', m.THEMES.every((t) => t.discussion && t.discussion.length > 20), `${m.THEMES.filter((t) => t.discussion).length}/${m.THEMES.length}`)
check('议题都有 relatedCharacters', m.THEMES.every((t) => (t.relatedCharacters || []).length > 0), `${m.THEMES.filter((t) => (t.relatedCharacters || []).length).length}/${m.THEMES.length}`)
const relTermChars = m.GLOSSARY.filter((g) => (g.relatedCharacters || []).length)
check('术语有 relatedCharacters', relTermChars.length >= 12, `${relTermChars.length}/${m.GLOSSARY.length}`)
const badGlossChar = relTermChars.flatMap((g) => g.relatedCharacters.filter((c) => !charIds.has(c)))
check('术语 relatedCharacters 都可解析', badGlossChar.length === 0, badGlossChar.join(', '))

// ── 11. 2026-12-17 完善回归 ──
console.log('\n【11】纪元范围 / 零事件 / plot 覆盖 / RELATION_TYPES')

// 纪元 range 必须覆盖其下全部事件的回目（首回号 ≤ 事件回号 ≤ 末回号）
const huiOf2 = (s) => { const mm = String(s || '').match(/(\d+)/); return mm ? Number(mm[1]) : null }
const eraById = new Map(m.ERAS.map((e) => [e.id, e]))
const eraRange = (r) => { const nums = String(r || '').match(/\d+/g) || []; return nums.length ? [Number(nums[0]), Number(nums[nums.length - 1])] : null }
const eraOut = []
for (const e of m.EVENTS) {
  const era = eraById.get(e.era)
  const rg = era && eraRange(era.range)
  const hui = huiOf2(e.year)
  if (!era || !rg || hui === null) continue
  if (hui < rg[0] || hui > rg[1]) eraOut.push(`${e.id}(${hui})∉${era.id}(${era.range})`)
}
check('事件回目落在所属纪元范围内', eraOut.length === 0, eraOut.join(', ') || `${m.EVENTS.length} 条`)

// 零事件人物：只允许「全书开场前已亡」的贾珠
const evCovered = new Set(m.EVENTS.flatMap((e) => e.characters || []))
const zeroEvent = m.CHARACTERS.filter((c) => !evCovered.has(c.id))
check('零事件人物 ≤1（且为贾珠）', zeroEvent.length <= 1 && zeroEvent.every((c) => c.id === 'jia-zhu'),
  `${zeroEvent.length} 人${zeroEvent.length ? '：' + zeroEvent.map((c) => c.name).join('、') : ''}`)

// plot 覆盖：31 事件中至少 25 个被 beat 锚定
const beatEvents = new Set(m.PLOT.flatMap((p) => p.beats.map((b) => b.eventId)).filter(Boolean))
check('plot beat 锚定事件 ≥25', beatEvents.size >= 25, `${beatEvents.size}/${m.EVENTS.length}`)
check('每个 beat 的 eventId 都可解析', m.PLOT.flatMap((p) => p.beats).every((b) => !b.eventId || m.EVENTS.some((e) => e.id === b.eventId)))

// RELATION_TYPES 导出覆盖全部边类型（此前缺失 ⇒ engine.relationTypes 恒空）
const relTypes = new Set(m.RELATION_TYPES || [])
const edgeTypes = new Set(m.CHARACTERS.flatMap((c) => (c.relations || []).map((r) => r.type)))
check('RELATION_TYPES 导出存在且覆盖边类型', relTypes.size > 0 && [...edgeTypes].every((t) => relTypes.has(t)),
  `${relTypes.size} 类 / 边 ${edgeTypes.size} 种`)

// 事件按回目单调（新增 7 事件后重排 order 仍须成立）
const byOrder2 = [...m.EVENTS].sort((a, b) => a.order - b.order)
let inv2 = 0
for (let i = 1; i < byOrder2.length; i++) {
  const a = huiOf2(byOrder2[i - 1].year), b = huiOf2(byOrder2[i].year)
  if (a !== null && b !== null && b < a) inv2++
}
check('事件 order 与回目单调（31 事件重排后）', inv2 === 0, `${inv2} 处倒挂`)

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
