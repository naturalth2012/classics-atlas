/**
 * G24 · 关卡序列完整性。
 *
 * 判：
 *   ① `order` 必须是 1..N 的连续整数（无重号、无跳号）
 *   ② `id` 必须与 `order` 对应（lv01 ↔ order 1），否则按 id 查会错位
 *   ③ 声明了 `LEVEL_TARGET` 的作品，`order` 最大值不得超过 target
 *
 * 为什么需要这条门禁（ADR-0016）：
 *   2026-12-02 发现 21–40 关的 `title` 是自拟叙事标题，`order` 却被当作「难次」
 *   使用。数字在推进（20→40），语义已经偏了 —— 而 23 条门禁没有一条发现。
 *
 *   G10 只判「分母可达性」（有没有登记欠账），G13 只判「该范式必需导出非空」，
 *   都不判「序列本身是否自洽」。一个 40 条的数组可以是 40 个任意顺序的关，
 *   `LEVELS.length / 81` 照样算出 49% —— 看起来在推进，实际是错的。
 *
 * 为什么 ③ 要单独判：`order` 超过 target 说明数据比目标还多，
 * 通常是复制粘贴时没改 order，会导致完成度 > 100%。
 */
import { issue, loadWorkData, kindOf } from './lib/core.mjs'

export const RULE = 'G24'

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue

    const levels = kindOf(data.exports, 'levels')
    if (!levels.length) continue

    const orders = []
    for (const lv of levels) {
      const where = `levels[${lv?.id ?? '?'}]`
      const order = lv?.order

      // ① order 必须是正整数
      if (typeof order !== 'number' || !Number.isInteger(order) || order < 1) {
        errors.push(issue(RULE, work.id, `${where}.order`, 'order 必须是正整数', {
          expected: '正整数',
          actual: String(order),
        }))
        continue
      }
      orders.push({ id: lv.id, order, title: lv.title })

      // ② id 必须与 order 对应（lv07 ↔ 7）
      const m = typeof lv.id === 'string' ? lv.id.match(/^lv(\d+)$/) : null
      if (m) {
        const idNum = Number(m[1])
        if (idNum !== order) {
          errors.push(issue(RULE, work.id, `${where}.id`, 'id 编号与 order 不一致', {
            expected: `lv${String(order).padStart(2, '0')}`,
            actual: String(lv.id),
          }))
        }
      }
    }

    // ① 连续性与唯一性
    const seen = new Map()
    for (const o of orders) {
      if (seen.has(o.order)) {
        errors.push(issue(RULE, work.id, `levels[${o.id}].order`, 'order 重复', {
          expected: '唯一',
          actual: `${o.order}（已被 ${seen.get(o.order)} 使用）`,
        }))
      } else {
        seen.set(o.order, o.id)
      }
    }

    const sorted = [...seen.keys()].sort((a, b) => a - b)
    if (sorted.length) {
      for (let i = 0; i < sorted.length; i++) {
        if (sorted[i] !== i + 1) {
          const missing = []
          for (let k = 1; k <= sorted[sorted.length - 1]; k++) {
            if (!seen.has(k)) missing.push(k)
          }
          errors.push(issue(RULE, work.id, 'levels[].order', 'order 不是 1..N 连续', {
            expected: `1..${sorted[sorted.length - 1]} 连续`,
            actual: missing.length ? `缺 ${missing.slice(0, 10).join(',')}${missing.length > 10 ? '…' : ''}` : `起于 ${sorted[0]}`,
          }))
          break
        }
      }
    }

    // ③ 不得超过登记的目标数
    const target = data.exports.LEVEL_TARGET ?? data.exports.LEVELS_TARGET
    if (typeof target === 'number' && target > 0) {
      const max = sorted.length ? sorted[sorted.length - 1] : 0
      if (max > target) {
        errors.push(issue(RULE, work.id, 'levels[].order', 'order 超过登记的目标数', {
          expected: `≤ ${target}`,
          actual: String(max),
        }))
      }
    }
  }
  return errors
}

export const meta = { id: RULE, title: '关卡序列完整性', level: 'series' }
