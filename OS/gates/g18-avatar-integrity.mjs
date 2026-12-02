/**
 * G18 · C 层（avatars）不变式。
 *
 * 判三条：
 *   G18a 每 scene 的 choices 里 canon:true 数量 ∈ {0,1}；为 0 时须 noCanon:true
 *         —— 不放宽为「恰好 1 个」：中土有纯内心戏的幕，强凑原著选项是造假。
 *   G18b choices[].tone ∈ 枚举（canon / gold / what-if）；canon:true 的选项 tone 必须为 canon。
 *   G18c scene.event 若存在须解析到 EVENTS（与 G4 同口径，这里再确认一次防止 standalone 使用）。
 *
 * 为什么需要（2026-12-01 期 0）：C 层是「读者角色」三层里最重的内容层。
 * 如果不锁住「恰好一个原著选项」，作者会写出多个 canon 或零个 canon 的幕，
 * 导致「对照原著怎么写」这一核心卖点失效。
 */
import { issue, loadWorkData, kindOf } from './lib/core.mjs'

export const RULE = 'G18'

/** tone 的封闭取值域（与 CONTRACT-data.md 一致） */
const TONES = new Set(['canon', 'gold', 'what-if'])

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue

    const avatars = kindOf(data.exports, 'avatars')
    if (!avatars.length) continue
    const eventIds = new Set(kindOf(data.exports, 'events').map((e) => e.id))

    for (const avatar of avatars) {
      for (const scene of Array.isArray(avatar.scenes) ? avatar.scenes : []) {
        const where = `avatars[${avatar.id}].scenes[${scene.id ?? '?'}]`
        const choices = Array.isArray(scene.choices) ? scene.choices : []

        // G18a
        const canonCount = choices.filter((c) => c && c.canon === true).length
        if (canonCount > 1) {
          errors.push(issue(RULE, work.id, `${where}.choices`, 'canon:true 的选项多于 1 个', {
            expected: '0 或 1', actual: String(canonCount),
          }))
        } else if (canonCount === 0 && scene.noCanon !== true) {
          errors.push(issue(RULE, work.id, where, '无 canon 选项但未标 noCanon:true', {
            expected: 'noCanon:true + 理由', actual: '未标记',
          }))
        }

        // G18b
        for (const c of choices) {
          if (!c || typeof c !== 'object') continue
          if (c.tone !== undefined && !TONES.has(c.tone)) {
            errors.push(issue(RULE, work.id, `${where}.choices[].tone`, 'tone 不在枚举内', {
              expected: [...TONES].join('|'), actual: String(c.tone),
            }))
          }
          if (c.canon === true && c.tone !== 'canon') {
            errors.push(issue(RULE, work.id, `${where}.choices[].tone`, 'canon:true 的选项 tone 必须为 canon', {
              expected: 'canon', actual: String(c.tone),
            }))
          }
        }

        // G18c
        if (scene.event !== undefined && scene.event !== null && scene.event !== '' && eventIds.size) {
          if (!eventIds.has(scene.event)) {
            errors.push(issue(RULE, work.id, `${where}.event`, 'scene.event 指向不存在的事件', {
              expected: '(可解析到 EVENTS)', actual: String(scene.event),
            }))
          }
        }
      }
    }
  }
  return errors
}

export const meta = { id: RULE, title: 'C 层不变式', level: 'work' }
