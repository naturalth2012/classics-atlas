/**
 * G23 · 结局类型（outcome）契约。
 *
 * 判：
 *   ① `outcome` 若出现，必须 ∈ 五值域；
 *   ② `faction === 'demon'` 的人物**必须有** outcome（妖怪不能没有结局）；
 *   ③ `outcome` 非 unknown 时，`fate` 必须非空（结局要有文字依据）；
 *   ④ `outcome` 与 `fate` 关键词**不得矛盾**（如 escaped 但 fate 里没有「逃」）。
 *
 * 为什么需要这条门禁（ADR-0015）：
 *   「妖怪存活率」是三项可运行论证之一，长期被 ADR-0013 显式拒绝，
 *   理由是「数据不足」。X2 查清真正原因是**缺少关联字段 + 结局无法机检**。
 *   若只加 `levels[].demons` 而不结构化结局，统计只能靠正则猜 `fate` 文本，
 *   实测会把「白骨精（现白骨而死）」判成「其他」——猜错的数字比不给更糟。
 *
 * 为什么 ④ 要判但只判「明显矛盾」：
 *   `fate` 是自由文本，任何关键词匹配都有边界情况（如「擒杀」含「杀」不含「打死」）。
 *   所以只判方向性矛盾：escaped 必须含「逃」，slain 必须含「死/斩/杀/诛」，
 *   taken/converted 必须含「收/归/伏/擒」。不判更细的语义。
 */
import { issue, loadWorkData, kindOf } from './lib/core.mjs'

export const RULE = 'G23'

/** 五值封闭域。改这里必须同步 CONTRACT-data.md 与 ADR-0015。 */
export const OUTCOMES = new Set(['slain', 'taken', 'converted', 'escaped', 'unknown'])

/** 各结局在 fate 文本里必须出现的关键词之一。unknown 不判。 */
export const OUTCOME_KEYWORDS = {
  slain: ['死', '斩', '杀', '诛', '毙'],
  taken: ['收', '归', '伏', '擒', '贬', '带回'],
  converted: ['收', '归', '伏', '皈依', '正果'],
  escaped: ['逃', '遁', '走脱', '未获'],
}

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue

    const characters = kindOf(data.exports, 'characters')

    for (const c of characters) {
      if (!c || c.silent === true) continue
      const where = `characters[${c.id}]`
      const outcome = c.outcome
      const isDemon = c.faction === 'demon'

      // ② demon 必须有 outcome
      if (isDemon && (outcome === undefined || outcome === null || outcome === '')) {
        errors.push(issue(RULE, work.id, `${where}.outcome`,
          'faction=demon 的人物缺少 outcome（妖怪必须有结构化结局）', {
            expected: [...OUTCOMES].join('|'),
            actual: String(outcome),
          }))
        continue
      }

      if (outcome === undefined || outcome === null || outcome === '') continue

      // ① 值域
      if (!OUTCOMES.has(outcome)) {
        errors.push(issue(RULE, work.id, `${where}.outcome`, 'outcome 不在五值域内', {
          expected: [...OUTCOMES].join('|'),
          actual: String(outcome),
        }))
        continue
      }

      // ③ 非 unknown 必须有 fate
      const fate = typeof c.fate === 'string' ? c.fate.trim() : ''
      if (outcome !== 'unknown' && !fate) {
        errors.push(issue(RULE, work.id, `${where}.fate`,
          `outcome=${outcome} 但 fate 为空（结局必须有文字依据）`, {
            expected: '非空 fate',
            actual: '空',
          }))
        continue
      }

      // ④ 方向性矛盾
      if (outcome !== 'unknown' && fate) {
        const kws = OUTCOME_KEYWORDS[outcome] ?? []
        if (kws.length && !kws.some((k) => fate.includes(k))) {
          errors.push(issue(RULE, work.id, `${where}.outcome`,
            `outcome=${outcome} 与 fate 文本矛盾（fate 里找不到 ${kws.join('/')}）`, {
              expected: `fate 含 ${kws.join('/')} 之一`,
              actual: fate.slice(0, 40),
            }))
        }
      }
    }
  }
  return errors
}

export const meta = { id: RULE, title: '结局类型契约', level: 'series' }
