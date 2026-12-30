/**
 * 《金瓶梅》语义探针（门禁只判「有没有」，本探针判「写得对不对」）。
 *
 * 对应 ADR-0061 与 AGENTS 诚实边界：
 *   - 核心圈全员有关系边、details 不空壳、fate 齐全
 *   - 事件因果不倒置、回目区间不倒挂
 *   - 不伪造判词（QUOTES 无人物 speaker）、不把概述冒充逐字原文
 *   - differences 不用已废弃的 book/screen/media，异文全标未逐字核对
 *   - 三系版本覆盖 100%，compute 通用代码不写死别的作品名
 */
import fs from 'node:fs'
import { loadBook } from '../../plugins/classics/catalog.js'
import { createEngine } from '../../plugins/classics/engine.js'
import { computeAll } from '../../plugins/classics/compute.js'

const d = await loadBook('jinpingmei')
const e = createEngine(d)
const c = computeAll(e.bundle({}))
let pass = 0, fail = 0
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log(`  ✓ ${name}${detail ? '  ' + detail : ''}`) }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ' + detail : ''}`) }
}
const ids = (arr) => new Set((arr || []).map((x) => x.id))
const charIds = ids(d.CHARACTERS), eventIds = ids(d.EVENTS), placeIds = ids(d.PLACES)
const workIds = ids(d.WORKS), eraIds = new Set(d.ERAS.map((x) => x.id)), termIds = ids(d.GLOSSARY)

console.log('═══ 《金瓶梅》语义探针 ═══\n')

console.log('【1】人物核心圈质量')
check('全部 id 带 jpm- 前缀', d.CHARACTERS.every((x) => x.id.startsWith('jpm-')))
check('每人 ≥1 条关系', d.CHARACTERS.every((x) => (x.relations || []).length >= 1),
  `${d.CHARACTERS.filter((x) => !(x.relations || []).length).length} 条无关系`)
check('每人 details ≥60 字', d.CHARACTERS.every((x) => (x.details || '').length >= 60),
  `最短 ${Math.min(...d.CHARACTERS.map((x) => (x.details || '').length))} 字`)
check('每人 fate 非空', d.CHARACTERS.every((x) => (x.fate || '').trim().length > 0))
check('每人 canon 含底本且给 edition', d.CHARACTERS.every((x) => (x.canon || []).includes('底本') && x.edition))
const relTypes = new Set(d.RELATION_TYPES)
check('关系类型全在词表内', d.CHARACTERS.every((x) => (x.relations || []).every((r) => relTypes.has(r.type))))
check('关系 to 全可解析且无自环', d.CHARACTERS.every((x) => (x.relations || []).every((r) => charIds.has(r.to) && r.to !== x.id)))
check('核心圈 ≤150（G5 同源）', d.CHARACTERS.filter((x) => (x.relations || []).length && !x.silent).length <= 150)

console.log('\n【2】事件序列与因果方向')
const orders = d.EVENTS.map((x) => x.order)
check('order 为 1..N 连续', orders.every((o, i) => o === i + 1), `${orders.length} 条`)
check('era 全可解析', d.EVENTS.every((x) => eraIds.has(x.era)))
check('characters/place 全可解析', d.EVENTS.every((x) => (x.characters || []).every((id) => charIds.has(id)) && (!x.place || placeIds.has(x.place))))
const byId = new Map(d.EVENTS.map((x) => [x.id, x]))
const badCause = d.EVENTS.filter((x) => x.cause && (!byId.has(x.cause) || byId.get(x.cause).order >= x.order))
check('cause 只指向更早事件（不倒置）', badCause.length === 0, badCause.map((x) => x.id).join(','))
check('狮子楼扑空不误写「斗杀西门庆」', !d.EVENTS.some((x) => x.title.includes('斗杀西门庆')))

console.log('\n【3】地点、术语、版本与差异')
check('每处地点 desc ≥50 字且人物可解析', d.PLACES.every((p) => (p.desc || '').length >= 50 && (p.characters || []).every((id) => charIds.has(id))))
check('术语引用按字段语义落点', d.GLOSSARY.every((g) =>
  (g.relatedCharacters || []).every((id) => charIds.has(id)) &&
  (g.relatedTerms || []).every((id) => termIds.has(id))))
check('WORKS 三系底本各有 edition', d.WORKS.length === 3 && d.WORKS.every((w) => (w.canon || []).includes('底本') && w.edition))
check('differences 无废弃字段 book/screen/media', d.DIFFERENCES.every((x) => !('book' in x) && !('screen' in x) && !('media' in x)))
check('differences 全部未逐字核对且有 verifyNote', d.DIFFERENCES.every((x) => x.verified === false && (x.verifyNote || '').length >= 10))
check('differences 两侧标签与版本齐全', d.DIFFERENCES.every((x) => x.labelA && x.versionA && x.labelB && x.versionB))

console.log('\n【4】原文与导读的诚实口径')
check('QUOTES 无人物 speaker（不伪造判词）', d.QUOTES.every((q) => q.speaker === 'narrator'))
check('QUOTES 文本无重复', new Set(d.QUOTES.map((q) => q.text)).size === d.QUOTES.length)
check('PASSAGES 概述全部显式标 verbatim:false', d.PASSAGES.filter((p) => p.verbatim === false).every((p) => p.text.includes('非逐字引文')))
check('PASSAGES entities 全可解析', d.PASSAGES.every((p) => (p.entities || []).every((id) => charIds.has(id))))
check('导读 3 条 × 3 步，label 齐全且 why ≥50 字', d.PATHS.length === 3 &&
  d.PATHS.every((p) => p.steps.length === 3 && p.steps.every((s) => s.label && s.why.length >= 50 && workIds.has(s.work))))

console.log('\n【5】计算层与通用文案')
check('canon/edition 覆盖 100%', c.canon.canonCoverage === 1 && c.canon.editionCoverage === 1, `${c.canon.total} 条`)
check('无判词书 prophecy 为 n=0', c.prophecy.n === 0 && c.prophecy.fulfilledRate === null)
check('图谱连通且西门庆度中心性第一', c.graph.value.components === 1 && c.centrality.degree[0].name === '西门庆', `度 ${c.centrality.degree[0].degree}`)
const readme = fs.readFileSync('plugins/classics/README-jinpingmei.md', 'utf8')
check('CLAIMS 数字与实测一致', readme.includes(`| 人物 | **${d.CHARACTERS.length}** |`) && readme.includes(`| 事件 | **${d.EVENTS.length}** |`))
check('README 声明 33 个锚点事件与 100 回欠账', readme.includes('**33** 个锚点事件') && /全书一百回|100 回/.test(readme))

console.log('\n【6】审核回归（2026-12-30 修复项）')
// 面板判词判据：必须与 compute().prophecy 对齐（context 含「判词」或带 预言/应验/拆字 前缀），
// 不能只看「| 分段 ≥3」。复制 client.js 的同一逻辑做判定。
const isStructured = (q) => {
  const segs = (q.context || '').split('|').map((x) => x.trim()).filter(Boolean)
  if (segs.length < 3) return false
  if ((q.context || '').includes('判词')) return true
  return segs.some((s) => /^(预言|应验|拆字)[:：]/.test(s))
}
check('面板判词判据对本书命中 0 条（四贪词不再被误判为判词）', d.QUOTES.filter(isStructured).length === 0,
  `${d.QUOTES.filter(isStructured).length} 条`)
const hlm = await loadBook('hongloumeng')
check('面板判词判据对红楼仍命中 16 条（15 判词 + 葬花吟，不回归）', hlm.QUOTES.filter(isStructured).length === 16,
  `${hlm.QUOTES.filter(isStructured).length} 条`)
const allText = JSON.stringify(d)
check('无「两度杀嫂」「先被杀于灵前」「官府拟以凌迟」等矛盾文本',
  !/两度杀嫂|两度亲手杀之|先被杀于灵前|官府拟以凌迟|依律凌迟处死/.test(allText))
const wusong = d.CHARACTERS.find((x) => x.id === 'jpm-wu-song')
check('武松线：告状不准→狮子街酒楼误杀李外传→第 87 回才杀金莲与王婆',
  /告状/.test(wusong.details) && /不准所告|告状不准/.test(wusong.details) && /狮子街/.test(wusong.details) && /第 87 回/.test(wusong.details) && /唯一一次杀嫂/.test(wusong.details))
const jinlian = d.CHARACTERS.find((x) => x.id === 'jpm-pan-jinlian')
check('潘金莲：南门外潘裁缝之女、排行六姐、第 87 回被杀',
  /潘裁缝之女/.test(jinlian.details) && /排行六姐/.test(jinlian.details) && /第 87 回/.test(jinlian.details))
const chunmeiEvent = d.EVENTS.find((x) => x.id === 'jpm-e-chunmei-death')
check('春梅之死在第 100 回', chunmeiEvent.year === '第 100 回', chunmeiEvent.year)
const dajieEvent = d.EVENTS.find((x) => x.id === 'jpm-e-dajie-and-chen')
check('大姐自缢第 92 回、陈经济被杀第 99 回都写进 year', dajieEvent.year.includes('92') && dajieEvent.year.includes('99'), dajieEvent.year)
const meetsEvent = d.EVENTS.find((x) => x.id === 'jpm-e-wusong-meets')
check('武松见哥嫂在第一回', meetsEvent.year === '第 1 回', meetsEvent.year)
const cihua = d.WORKS.find((x) => x.id === 'jpm-cihua')
check('词话本刊年 1617（东吴弄珠客序）', cihua.year === 1617 && /1617/.test(cihua.byline), `${cihua.year}`)
check('地名是狮子街王鸾酒楼，不再是「狮子楼」', d.PLACES.some((p) => p.name === '狮子街王鸾酒楼') && !d.PLACES.some((p) => p.name === '狮子楼'))
const shijie = d.EVENTS.find((x) => x.id === 'jpm-e-shijie')
check('热结十兄弟名单 10 人且含花子虚', shijie.characters.length === 10 && shijie.characters.includes('jpm-hua-zixu'),
  `${shijie.characters.length} 人`)
check('FACTIONS 已登记且 13 条、每个 faction 都被声明', Array.isArray(d.FACTIONS) && d.FACTIONS.length === 13 &&
  d.CHARACTERS.every((x) => d.FACTIONS.some((f) => f.id === x.faction)),
  `${(d.FACTIONS || []).length} 条`)
const ximenDeath = d.EVENTS.find((x) => x.id === 'jpm-e-ximen-death')
check('西门庆暴亡事件不含郑爱月、含王六儿与潘金莲', !ximenDeath.characters.includes('jpm-zheng-aiyue') &&
  ximenDeath.characters.includes('jpm-wang-liuer') && ximenDeath.characters.includes('jpm-pan-jinlian'))
check('王婆结局为被武松杀死，不再写凌迟', /武松/.test(d.CHARACTERS.find((x) => x.id === 'jpm-wang-po').fate) &&
  !/凌迟/.test(d.CHARACTERS.find((x) => x.id === 'jpm-wang-po').fate))
const facts = JSON.parse(fs.readFileSync('OS/facts.json', 'utf8'))
const unv = facts.unverifiedBaseline?.byWork?.jinpingmei
// 与 G7 同口径：characters/events/places/artifacts/glossary/quotes/plot/themes/differences/paths
const COUNTED = ['CHARACTERS', 'EVENTS', 'PLACES', 'ARTIFACTS', 'GLOSSARY', 'QUOTES', 'PLOT', 'THEMES', 'DIFFERENCES', 'PATHS']
let vTotal = 0, vUnv = 0
for (const k of COUNTED) for (const r of (d[k] || [])) { vTotal++; if (r.verified !== true) vUnv++ }
check('未核率不高于登记基线（G7 同口径）', vUnv / vTotal <= unv + 1e-9, `${vUnv}/${vTotal} = ${(vUnv / vTotal * 100).toFixed(1)}% vs 基线 ${(unv * 100).toFixed(1)}%`)

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
