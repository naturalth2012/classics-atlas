/**
 * G5 · 核心圈上限。
 *
 * 判：进图谱的人物数（有 ≥1 条关系、且非 silent）≤ facts.limits.coreCircleMax（默认 150）。
 * 什么错误会让它失败：三国把 1200 人塞进力导向图 ⇒ 图谱变成毛球。
 *
 * 为什么是「有关系的」而不是「全部人物」：名录级人物（silent:true 或无任何关系边）
 * 不进图，对图谱规模无影响，不该被这条挡住。
 */
import { issue, loadWorkData, kindOf, coreCircle } from './lib/core.mjs'

export const RULE = 'G5'

export async function run(ctx) {
  const errors = []
  const max = ctx.facts.limits?.coreCircleMax ?? 150

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue
    const characters = kindOf(data.exports, 'characters')
    const core = coreCircle(characters)
    if (core.length > max) {
      errors.push(
        issue(RULE, work.id, 'characters', '进图谱人物数超上限', {
          expected: `≤ ${max}`,
          actual: `${core.length}（总人物 ${characters.length}）`,
          hint: '把次要人物标 silent:true 或移入名录，或申请 facts.limits 豁免。',
        }),
      )
    }
  }
  return errors
}

export const meta = { id: RULE, title: '核心圈上限', level: 'series' }
