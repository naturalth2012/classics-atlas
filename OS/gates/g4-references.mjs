/**
 * G4 · 引用完整性。
 *
 * 判：所有指向性字段都能解析到真实 id ——
 *   characters[].relations[].to / events[].characters[] / places[].characters[] /
 *   artifacts[].owners[] / tech[].related[] / glossary[].related[] / quotes[].speaker /
 *   plot[].beats[].characters[] / plot[].beats[].eventId / entries[].characters[] / entries[].themes[] / creatures[].place
 * 什么错误会让它失败：删人物忘清关系边（现两图鉴实测悬空 0，是 golden 基线）。
 *
 * 例外：silent:true 的人物不参与 relations 校验（它被明确声明为「名录级、无关系」）。
 */
import { issue, loadWorkData, kindOf } from './lib/core.mjs'

export const RULE = 'G4'

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue
    const characters = kindOf(data.exports, 'characters')
    const events = kindOf(data.exports, 'events')
    const places = kindOf(data.exports, 'places')
    const artifacts = kindOf(data.exports, 'artifacts')
    const tech = kindOf(data.exports, 'tech')
    const glossary = kindOf(data.exports, 'glossary')
    const quotes = kindOf(data.exports, 'quotes')
    const plot = kindOf(data.exports, 'plot')
    const levels = kindOf(data.exports, 'levels')
    const passages = kindOf(data.exports, 'passages')
    const entries = kindOf(data.exports, 'entries')
    const themes = kindOf(data.exports, 'themes')
    const creatures = kindOf(data.exports, 'creatures')

    const charIds = new Set(characters.filter((c) => c && c.silent !== true).map((c) => c.id))
    const eventIds = new Set(events.map((e) => e.id))
    const placeIds = new Set(places.map((p) => p.id))
    const artifactIds = new Set(artifacts.map((a) => a.id))
    const anyIds = new Set([
      ...charIds, ...eventIds, ...placeIds, ...artifactIds,
      ...tech.map((t) => t.id), ...glossary.map((g) => g.id), ...quotes.map((q) => q.id),
    ])
    // 事件里可以引用 silent 人物（它们仍在名录里）
    const allCharIds = new Set(characters.map((c) => c.id))

    const check = (target, set, where, field) => {
      if (target === undefined || target === null || target === '') return
      if (set.has(target)) return
      errors.push(issue(RULE, work.id, where, `${field} 指向不存在的 id`, { expected: '(可解析)', actual: String(target) }))
    }

    for (const c of characters) {
      if (c?.silent === true) continue
      for (const r of Array.isArray(c?.relations) ? c.relations : []) {
        check(r?.to, charIds, `characters[${c.id}].relations[].to`, 'relations.to')
      }
      for (const p of Array.isArray(c?.places) ? c.places : []) check(p, placeIds, `characters[${c.id}].places[]`, 'places')
      for (const a of Array.isArray(c?.artifacts) ? c.artifacts : []) check(a, artifactIds, `characters[${c.id}].artifacts[]`, 'artifacts')
    }
    for (const e of events) {
      for (const cid of Array.isArray(e?.characters) ? e.characters : []) {
        check(cid, allCharIds, `events[${e.id}].characters[]`, 'characters')
      }
      // 2026-12-06 P2：events[].cause 指向同作品事件 id。
      // 不登记就是「数据有引用、门禁不检查」。
      if (e?.cause) check(e.cause, eventIds, `events[${e.id}].cause`, 'cause')
      // 2026-12-09：events[].place 指向同作品地点 id。
      if (e?.place) check(e.place, placeIds, `events[${e.id}].place`, 'place')
    }
    for (const p of places) {
      for (const cid of Array.isArray(p?.characters) ? p.characters : []) {
        check(cid, allCharIds, `places[${p.id}].characters[]`, 'characters')
      }
    }
    for (const a of artifacts) {
      for (const cid of Array.isArray(a?.owners) ? a.owners : []) {
        check(cid, allCharIds, `artifacts[${a.id}].owners[]`, 'owners')
      }
    }
    for (const t of tech) {
      for (const r of Array.isArray(t?.related) ? t.related : []) {
        check(r, anyIds, `tech[${t.id}].related[]`, 'related')
      }
    }
    // 2026-12-05：related 已拆成 relatedCharacters / relatedTerms（边界47）。
    // 原来这里还查 glossary[].related —— 门禁自己还在用已删除的旧字段。
    for (const g of glossary) {
      for (const r of Array.isArray(g?.relatedCharacters) ? g.relatedCharacters : []) {
        check(r, charIds, `glossary[${g.id}].relatedCharacters[]`, 'relatedCharacters')
      }
      for (const r of Array.isArray(g?.relatedTerms) ? g.relatedTerms : []) {
        check(r, new Set(glossary.map((x) => x.id)), `glossary[${g.id}].relatedTerms[]`, 'relatedTerms')
      }
    }
    for (const q of quotes) {
      const sp = q?.speaker
      if (sp === 'narrator' || sp === undefined || sp === null || sp === '') continue
      check(sp, allCharIds, `quotes[${q.id}].speaker`, 'speaker')
    }
    // 2026-12-02 X2 补：levels[].demons 是本难妖怪的引用。
    //
    // 为什么必须补在这里：G4 的校验面是**逐字段硬编码**的，
    // 加了新引用字段却不登记，就等于「数据里有引用、门禁不检查」——
    // 与 G19 漏掉 factionDetail 是同一类缺陷（能查、不验）。
    for (const lv of levels) {
      for (const did of Array.isArray(lv?.demons) ? lv.demons : []) {
        check(did, allCharIds, `levels[${lv.id}].demons[]`, 'demons')
      }
    }
    for (const p of plot) {
      for (const beat of Array.isArray(p?.beats) ? p.beats : []) {
        for (const cid of Array.isArray(beat?.characters) ? beat.characters : []) {
          check(cid, allCharIds, `plot[${p.work}].beats[${beat.id}].characters[]`, 'characters')
        }
        if (beat?.eventId !== undefined && beat.eventId !== null) {
          check(beat.eventId, eventIds, `plot[${p.work}].beats[${beat.id}].eventId`, 'eventId')
        }
      }
    }
    // 2026-12-07 P2：passages[].entities 是本段出现的实体引用。
    // 不登记就是「数据有引用、门禁不检查」（与上面 levels/plot 同理）。
    for (const ps of passages) {
      for (const eid of Array.isArray(ps?.entities) ? ps.entities : []) {
        check(eid, allCharIds, `passages[${ps.id}].entities[]`, 'entities')
      }
    }
    // 2026-12-19 ADR-0057：entries（anthology 篇目）的 characters/themes 引用。
    // 篇目人物可稀疏（含 silent），母题指向 THEMES。
    const themeIds = new Set(themes.map((t) => t.id))
    for (const en of entries) {
      for (const cid of Array.isArray(en?.characters) ? en.characters : []) {
        check(cid, allCharIds, `entries[${en.id}].characters[]`, 'characters')
      }
      for (const tid of Array.isArray(en?.themes) ? en.themes : []) {
        check(tid, themeIds, `entries[${en.id}].themes[]`, 'themes')
      }
    }
    // 2026-12-19 ADR-0058：creatures（gazetteer 异兽）的 place 指向出现地。
    for (const cr of creatures) {
      if (cr?.place) check(cr.place, placeIds, `creatures[${cr.id}].place`, 'place')
    }
  }
  return errors
}

export const meta = { id: RULE, title: '引用完整性', level: 'series' }
