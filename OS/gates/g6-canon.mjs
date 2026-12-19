/**
 * G6 · 史源分类。
 *
 * 判：
 *   ① 每条记录的 canon ∈ 五类取值域（底本/史书/续书/影视/游戏）；可为数组；
 *   ② `works` 里 kind='底本' 的记录**总是**必须给 edition（它是版本的定义处）；
 *   ③ **多底本作品**：有 edition 语义的类别里，含「底本」的记录必须给 edition；
 *   ④ `eras`/`factions`/`plot`/`paths`/`avatars`/`entries` **豁免** —— 见下方 EDITION_FREE。
 *
 * 什么错误会让它失败：
 *   ① 写「原著」「小说」「官方」这类不在取值域内的词 ⇒ 无法机检、无法对照；
 *   ② 红楼只写「底本」不写脂本/程甲/程乙 ⇒ 红学读者第一个问题就答不上。
 *
 * ⚠ **EDITION_FREE 的来历（自审 P0-1，2026-11-29）**：
 *   本条曾对**全部类别**索要 edition，与 G2 直接矛盾——`contract-fields.json` 里
 *   `eras`/`factions`/`plot`/`paths`/`avatars` 的 allow **没有** edition，
 *   于是「写了 edition ⇒ G2 报错；不写 ⇒ G6 报错」，两种写法都无法同时通过。
 *   西游记单底本所以没暴露；红楼梦（三底本）一进来必然撞上。
 *   修法选「收缩 G6 索要面」而非「加宽契约」：edition 对 factions 语义上无意义
 *   （阵营不是版本），对 eras/plot 是继承自所属底本而非自身属性。
 *   复现：`node progress/reports/_prove-contradiction.mjs`
 */
import { issue, loadWorkData, kindOf, KIND_EXPORTS } from './lib/core.mjs'

export const RULE = 'G6'

/**
 * 不单独标版本的类别：它们的史源继承自其容器/所属底本。
 * 与 `contract-fields.json` 里这些类别 allow 不含 edition 的事实严格对应 ——
 * 改这里必须同时确认契约，否则又会产生 G2×G6 矛盾。
 * `entries`（anthology 篇目）2026-12-19 加入（ADR-0057）：篇目不是版本，
 * 其史源继承自所属底本 WORKS，复用 WORKS 会触发多底本 edition 死锁。
 */
export const EDITION_FREE = new Set(['eras', 'factions', 'plot', 'paths', 'avatars', 'entries'])

/** 收集某作品声明为「底本」的 works 条目。 */
function baseEditions(exports) {
  return kindOf(exports, 'works').filter((w) => {
    const canon = Array.isArray(w?.canon) ? w.canon : [w?.canon]
    return canon.includes('底本') || w?.kind === '底本'
  })
}

export async function run(ctx) {
  const errors = []
  const classes = new Set(ctx.contract.canonClasses ?? ctx.facts.canonClasses ?? [])
  if (classes.size === 0) {
    return [issue(RULE, '(series)', 'contract-fields.json', '契约未定义 canonClasses，G6 无法判定')]
  }

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue

    const editions = baseEditions(data.exports)
    const multiEdition = editions.length > 1
    const editionNames = editions.map((w) => w.edition || w.title).filter(Boolean)

    for (const kind of Object.keys(KIND_EXPORTS)) {
      const editionFree = EDITION_FREE.has(kind)
      for (const record of kindOf(data.exports, kind)) {
        const id = record?.id ?? record?.work ?? '?'
        const canon = record?.canon
        if (canon === undefined || canon === null) continue
        const values = Array.isArray(canon) ? canon : [canon]
        if (values.length === 0) {
          errors.push(issue(RULE, work.id, `${kind}[${id}].canon`, 'canon 为空数组', { expected: [...classes].join('|'), actual: '[]' }))
          continue
        }
        for (const v of values) {
          if (!classes.has(v)) {
            errors.push(issue(RULE, work.id, `${kind}[${id}].canon`, 'canon 不在五类取值域内', { expected: [...classes].join('|'), actual: String(v) }))
          }
        }

        if (!values.includes('底本')) continue

        // ② works 里的底本条目总是要 edition（它是版本的定义处）
        const isWorkDef = kind === 'works'
        // ④ edition-free 类别豁免
        if (editionFree && !isWorkDef) continue
        // ③ 多底本作品：逐记录要有 edition；单底本免批量重复
        if (!isWorkDef && !multiEdition) continue

        const edition = record?.edition
        if (typeof edition === 'string' && edition.trim()) continue
        errors.push(
          issue(RULE, work.id, `${kind}[${id}].edition`, 'canon 含「底本」但未给具体版本', {
            expected: multiEdition ? `以下之一：${editionNames.join(' / ')}` : '非空 edition',
            actual: String(edition),
          }),
        )
      }
    }
  }
  return errors
}

export const meta = { id: RULE, title: '史源分类', level: 'series' }

