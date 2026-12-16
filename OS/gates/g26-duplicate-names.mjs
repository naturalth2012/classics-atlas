/**
 * G26 · 同类别同名实体。
 *
 * 判：同一作品、同一类别内，`name`/`title`/`term` 不得重复。
 *
 * 为什么需要这条门禁（ADR-0018）：
 *   G3 只判 `id` 唯一。但**同名不同 id 是同一实体的两个副本**，
 *   G3 完全看不到 —— 两个 id 都合法、都唯一，数据却重复了一份。
 *
 *   2026-12-03 实测两个作品共有 **14 组同名重复**：
 *     三国：官渡 / 青龙偃月刀 / 七星宝刀 / 传国玉玺 / 挟天子以令诸侯 / 草船借箭 / 空城计
 *     西游：花果山 / 五行山 / 流沙河 / 火云洞 / 八十一难 / 七十二变 / 有背景的妖怪
 *   全部 `canon: ['底本']` —— 即真重复，不是史源对照。
 *   这些会让「N 个地点」之类的统计虚高，也会让检索返回两条几乎一样的记录。
 *
 * 判据的边界（重要）：
 *   ① 只在**同类别内**判。跨类别同名是合法的：
 *      `singer` 在三体既是阵营又是人物；三国「官渡」既可能是地点也可能是事件。
 *   ② 不判「同名是否真是同一实体」。有些同名确实指不同东西
 *      （如三国 `cao-cao` 与 `cao-cao-shi` 是演义 vs 史书的对照），
 *      但它们名字不同（曹操 / 曹操（史）），所以不会误报。
 *   ③ 真需要同名时，用 `alias` 或加限定词区分，不要用两个 id 表示同一实体。
 */
import { issue, loadWorkData } from './lib/core.mjs'

export const RULE = 'G26'

/** 每类实体用来判「同名」的字段。 */
export const NAME_FIELD = {
  characters: 'name',
  events: 'title',
  places: 'name',
  artifacts: 'name',
  tech: 'name',
  glossary: 'term',
  works: 'title',
  eras: 'name',
  factions: 'name',
  levels: 'title',
  // 2026-12-09（ADR-0045）：名句文本也算「同类别内的名字」。
  // 实测三国 17 条名句里唯一文本只有 14 条，G26 此前完全看不到。
  quotes: 'text',
}

/**
 * 归一化只去掉「纯分隔符」——间隔号与空白。
 *
 * ⚠ 刻意不做模糊匹配（ADR-0045）：「华容道」vs「华容道·关羽释曹」是合法的
 *   总事件/子事件区分，不能用编辑距离或子串去抓。这里只抓「华 容 道」这类
 *   肉眼同一、仅分隔符不同的写法。
 */
export const normalizeTitle = (s) => String(s ?? '').replace(/[·・\s]/g, '')

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue

    for (const [kind, field] of Object.entries(NAME_FIELD)) {
      const list = data.exports?.[EXPORT_OF[kind]]
      if (!Array.isArray(list) || !list.length) continue

      const byName = new Map()
      for (const x of list) {
        if (!x || x.silent === true) continue
        const v = x[field]
        if (typeof v !== 'string' || !v.trim()) continue
        if (!byName.has(v)) byName.set(v, [])
        byName.get(v).push(x.id ?? '?')
      }

      for (const [name, ids] of byName) {
        if (ids.length < 2) continue
        errors.push(issue(RULE, work.id, `${kind}[].${field}`, '同类别内出现同名实体（疑似同一实体的两个 id）', {
          expected: '名称唯一',
          actual: `「${name}」→ ${ids.join(' / ')}`,
        }))
      }

      // 2026-12-09（ADR-0045）：事件标题的「纯分隔符差异」也判重复。
      // 只归一化间隔号与空白 —— 带限定词后缀的标题（「华容道·关羽释曹」）
      // 归一化后仍不同，不会被误报。
      if (kind === 'events') {
        const byNorm = new Map()
        for (const x of list) {
          if (!x || x.silent === true) continue
          const raw = x[field]
          if (typeof raw !== 'string' || !raw.trim()) continue
          const key = normalizeTitle(raw)
          if (!key) continue
          if (!byNorm.has(key)) byNorm.set(key, [])
          byNorm.get(key).push({ id: x.id ?? '?', raw })
        }
        for (const [key, items] of byNorm) {
          if (items.length < 2) continue
          // 完全相同的已在上面报过，这里只报「仅分隔符不同」的情况
          if (new Set(items.map((i) => i.raw)).size < 2) continue
          errors.push(issue(RULE, work.id, 'events[].title', '事件标题仅差分隔符（疑似同一事件的两种写法）', {
            expected: '标题写法唯一',
            actual: items.map((i) => `「${i.raw}」(${i.id})`).join(' / '),
          }))
        }
      }
    }
  }
  return errors
}

/** kind → 导出名。与 lib/core.mjs 的 KIND_EXPORTS 保持一致。 */
const EXPORT_OF = {
  characters: 'CHARACTERS',
  events: 'EVENTS',
  places: 'PLACES',
  artifacts: 'ARTIFACTS',
  tech: 'TECH',
  glossary: 'GLOSSARY',
  quotes: 'QUOTES',
  works: 'WORKS',
  eras: 'ERAS',
  factions: 'FACTIONS',
  levels: 'LEVELS',
}

export const meta = { id: RULE, title: '同类别同名实体', level: 'series' }
