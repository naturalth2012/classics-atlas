/**
 * G2 · 契约字段。
 *
 * 判：各作品每类实体的**键集 ⊆ contract-fields.json 的 allow 集**；嵌套对象（relations/scenes/beats/sides/steps）
 *     的键也要在嵌套 allow 内。
 * 什么错误会让它失败：某作品私加 territory[] 而不登记契约 ⇒ 六作品字段分裂。
 *
 * 实测依据（校准）：两图鉴字段并集 82 / 92 个键，手写契约必漏，故契约由
 * OS/gates/extract-contract.mjs 抽取后人工裁剪（见 OS/CONTRACT-data.md §七）。
 */
import { issue, guard, kindOf, KIND_EXPORTS, loadWorkData } from './lib/core.mjs'

export const RULE = 'G2'

export async function run(ctx) {
  const errors = []
  const contract = ctx.contract

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) {
      // 数据模块导入失败不是 G2 的问题，留给 run.mjs 统一报告
      continue
    }
    for (const kind of Object.keys(KIND_EXPORTS)) {
      const spec = contract[kind]
      if (!spec) {
        if (kindOf(data.exports, kind).length) {
          errors.push(issue(RULE, work.id, kind, '数据有该类别但契约未定义', { expected: '(已定义)', actual: kind }))
        }
        continue
      }
      const allow = new Set(spec.allow ?? [])
      const nested = spec.nested ?? {}
      const records = kindOf(data.exports, kind)
      const reported = new Set()

      for (const record of records) {
        if (!record || typeof record !== 'object') continue
        for (const key of Object.keys(record)) {
          if (allow.has(key)) continue
          const where = `${kind}[${record.id ?? '?'}].${key}`
          if (reported.has(where)) continue
          reported.add(where)
          errors.push(issue(RULE, work.id, where, '字段不在契约 allow 集内', { expected: [...allow].sort().join('|'), actual: key }))
        }
        for (const [field, innerAllow] of Object.entries(nested)) {
          const value = record[field]
          if (!Array.isArray(value)) continue
          const inner = new Set(innerAllow)
          // 二级嵌套：nested 里另一个 key（如 choices）定义了 item 内子数组的字段。
          // 2026-12-01 期 0 补：C 层 choices[].tone/canon 之前完全无门禁。
          for (const item of value) {
            if (!item || typeof item !== 'object') continue
            for (const key of Object.keys(item)) {
              if (inner.has(key)) continue
              const where = `${kind}[${record.id ?? '?'}].${field}[].${key}`
              if (reported.has(where)) continue
              reported.add(where)
              errors.push(issue(RULE, work.id, where, '嵌套字段不在契约内', { expected: innerAllow.join('|'), actual: key }))
            }
            // 下钻第二层：对 item 里那些「契约里另有独立 allow 定义」的数组字段做检查
            for (const [subField, rawAllow] of Object.entries(nested)) {
              if (subField === field) continue
              if (!Array.isArray(rawAllow)) continue
              const subValue = item[subField]
              if (!Array.isArray(subValue)) continue
              const subSet = new Set(rawAllow)
              for (const sub of subValue) {
                if (!sub || typeof sub !== 'object') continue
                for (const key of Object.keys(sub)) {
                  if (subSet.has(key)) continue
                  const where = `${kind}[${record.id ?? '?'}].${field}[].${subField}[].${key}`
                  if (reported.has(where)) continue
                  reported.add(where)
                  errors.push(issue(RULE, work.id, where, '二级嵌套字段不在契约内', { expected: rawAllow.join('|'), actual: key }))
                }
              }
            }
          }
        }
      }
    }
  }
  return errors
}

export const meta = { id: RULE, title: '契约字段', level: 'series' }
