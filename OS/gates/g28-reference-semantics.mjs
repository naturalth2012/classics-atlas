/**
 * G28 · 引用字段语义唯一性。
 *
 * 判：同一个引用字段，在不同作品里必须解析到同一个实体类别。
 *
 * ── 为什么需要这条门禁 ────────────────────────────────────────
 * 2026-12-03 发现 glossary.related 在西游/三国指人物、红楼指术语（边界47）；
 * 同日发现 differences.book/screen/media 语义错位（边界50）；
 * 2026-12-05 发现 themes.related 在三国指人物、红楼指议题（第三次）。
 *
 * 三次 G2（键是否登记）与 G4（引用能否解析到任意 id）都全绿 ——
 * 因为「键合法 + id 存在」不等于「字段名和它指向的东西是同一个意思」。
 * 三次都不是门禁发现的，靠人工偶然发现。
 *
 * 本门禁把「字段 → 期望实体类别」声明成表，逐作品统计每个引用字段的值
 * 实际落到哪个类别；同一字段跨作品落点不一致 ⇒ ERROR。
 *
 * 注意：本门禁不判「某个值是否合法类别」（那是 G4 的事），
 *       只判「同一字段在不同作品里是不是同一个意思」。
 */
import { issue, loadWorkData, kindOf } from './lib/core.mjs'

export const RULE = 'G28'

// 引用字段 → 期望解析到的实体类别。
// 字段名本身已经语义唯一（relatedCharacters / relatedTerms），期望类别随之唯一。
const REFS = [
  ['characters', 'relations', 'to', 'characters'],
  ['characters', 'places', null, 'places'],
  ['characters', 'artifacts', null, 'artifacts'],
  ['events', 'characters', null, 'characters'],
  ['events', 'cause', null, 'events'],
  ['passages', 'entities', null, 'characters'],
  ['places', 'characters', null, 'characters'],
  ['artifacts', 'owners', null, 'characters'],
  ['glossary', 'relatedCharacters', null, 'characters'],
  ['glossary', 'relatedTerms', null, 'glossary'],
  ['quotes', 'speaker', null, 'characters'],
  ['themes', 'relatedCharacters', null, 'characters'],
  ['themes', 'relatedThemes', null, 'themes'],
]

export async function run(ctx) {
  const errors = []
  // field key → { workId → Set<类别> }
  const observed = new Map()

  for (const work of ctx.works) {
    // advisory 是外部参照件（三体/中土），它们有合法的跨类别 id 复用，
    // 而且不参与退出码（边界5）。语义分裂只在本系列 enforce 作品内判。
    if ((work.scope ?? 'enforce') !== 'enforce') continue
    const data = await loadWorkData(work)
    if (!data.ok) continue

    // 建 id → 类别索引（跨所有登记类别）
    const sets = {}
    const kinds = ['characters','events','places','artifacts','tech','glossary','quotes','works','eras','plot','themes','levels','avatars','factions']
    for (const k of kinds) {
      sets[k] = new Set((kindOf(data.exports, k) || []).map((x) => x && x.id).filter(Boolean))
    }

    for (const [kind, field, sub, expect] of REFS) {
      const records = kindOf(data.exports, kind) || []
      const key = `${kind}.${field}${sub ? '.' + sub : ''}`
      if (!observed.has(key)) observed.set(key, new Map())
      const byWork = observed.get(key)
      const landed = new Set()

      for (const rec of records) {
        let vals = rec?.[field]
        if (sub) vals = (Array.isArray(vals) ? vals : []).map((x) => x?.[sub]).filter(Boolean)
        if (!Array.isArray(vals)) vals = vals ? [vals] : []
        for (const v of vals) {
          if (!v || v === 'narrator') continue
          const hits = kinds.filter((k) => sets[k].has(v))
          // 只认唯一落点。多个类别命中 = id 复用（合法，边界6）；
          // 零命中 = 悬空（G4 的职责）。两者都不提供语义信号。
          if (hits.length === 1) landed.add(hits[0])
        }
      }
      if (landed.size) byWork.set(work.id, landed)
    }
  }

  for (const [key, byWork] of observed) {
    // 汇总所有作品里这个字段落到过的类别
    const all = new Set()
    for (const landed of byWork.values()) for (const k of landed) all.add(k)
    // landed 里已经只剩唯一落点（ambiguous/unresolved 在采集时被丢弃）。
    const kindsSeen = [...all]
    if (kindsSeen.length <= 1) continue

    const detail = [...byWork.entries()]
      .map(([wid, s]) => `${wid}→${[...s].join('/')}`)
      .join('; ')
    errors.push(issue(RULE, '(cross-work)', key,
      '同一引用字段在不同作品里解析到不同实体类别（语义分裂）',
      { expected: '所有作品指向同一类别', actual: detail }))
  }

  return errors
}

