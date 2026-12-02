/**
 * G10 · 分母可达性。
 *
 * 判：凡在 facts.denominators 登记「N 难/N 将/N 回/N 篇」，对应导出数组长度必须 == N，
 *     或显式 reachable:false 并给出 debt（欠账说明）。
 * 什么错误会让它失败：
 *   ① 写「81 难」只做 60 关而不声明 ⇒ 读者期待落空；
 *   ② 声明 reachable:true 但实际长度不符 ⇒ 承诺落空。
 *
 * 边界（诚实的机器边界）：机器只能验「登记 + 长度」，**不能**验「这 81 关是否真的对应 81 难」。
 * 语义等价留给人工复审；机器负责堵住「分母写得比分子大还没人知道」这一类。
 */
import { issue, loadWorkData } from './lib/core.mjs'

export const RULE = 'G10'

export async function run(ctx) {
  const errors = []
  const table = ctx.facts.denominators ?? {}

  for (const work of ctx.works) {
    const entries = table[work.id]
    if (!Array.isArray(entries) || entries.length === 0) continue
    const data = await loadWorkData(work)
    if (!data.ok) continue

    for (const entry of entries) {
      const list = data.exports[entry.export]
      const actual = Array.isArray(list) ? list.length : null
      const label = entry.label ?? entry.export

      if (actual === null) {
        errors.push(issue(RULE, work.id, entry.export, `声明的分母「${label}」对应导出不存在`, { expected: 'Array', actual: '(缺失)' }))
        continue
      }
      if (entry.reachable === false) {
        if (!entry.debt || !String(entry.debt).trim()) {
          errors.push(issue(RULE, work.id, entry.export, `「${label}」声明不可达但未写欠账说明`, { expected: 'debt 非空', actual: '(空)' }))
        }
        // 不可达是已登记的诚实欠账，不判 ERROR
        continue
      }
      if (typeof entry.expected !== 'number') {
        errors.push(issue(RULE, work.id, entry.export, `「${label}」未登记 expected 数量`, { expected: 'number', actual: String(entry.expected) }))
        continue
      }
      if (actual !== entry.expected) {
        errors.push(issue(RULE, work.id, entry.export, `「${label}」数量不符`, { expected: entry.expected, actual }))
      }
    }
  }
  return errors
}

export const meta = { id: RULE, title: '分母可达性', level: 'work' }
