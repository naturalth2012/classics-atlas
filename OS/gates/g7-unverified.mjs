/**
 * G7 · 未核率不上升。
 *
 * 判：统计 verified !== true 的记录占比，与该作品的 facts 基线比较。
 *     mode = 'enforce' 时上升即 ERROR；mode = 'report' 时只报告不判（校准结论：首版无历史值，
 *     若一开始就判「不上升」，第一次提交必红 —— 见 progress/adr/0003）。
 * 什么错误会让它失败：新增内容全不核对，靠堆量刷完成度。
 *
 * 口径（JCP-OS §6.3 史源三分账）：只统计第三层（只能人工判断）。可逐字比对的
 * （回目号/判词）与可交叉验证的（某役是否史实）不许用 verified:false 搪塞 —— 这条靠
 * CONTRACT-data.md 的纪律约束，机器只能看 verified 字段本身。
 *
 * ⚠ 噪声治理（自审 P3-1，2026-11-29）：既有作品整库没有 `verified` 字段时，
 *   逐条报错会产生 258 条同一根因的输出（三体实测）。改为**按作品汇总一条**，
 *   输出「N 条记录无 verified 标记」并附首个样例 —— 一条缺陷一条记录。
 */
import { issue, loadWorkData, kindOf } from './lib/core.mjs'

export const RULE = 'G7'

/** 参与未核率统计的类别（works/factions/eras 属元数据，不计入） */
const COUNTED = ['characters', 'events', 'places', 'artifacts', 'tech', 'glossary', 'quotes', 'plot', 'themes', 'differences', 'levels', 'paths', 'avatars']

export async function run(ctx) {
  const out = []
  const baseline = ctx.facts.unverifiedBaseline ?? {}
  const mode = baseline.mode === 'enforce' ? 'enforce' : 'report'

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue
    let total = 0
    let unverified = 0
    let missingField = 0
    let sample = null
    for (const kind of COUNTED) {
      for (const record of kindOf(data.exports, kind)) {
        if (!record || typeof record !== 'object') continue
        total += 1
        if (record.verified !== true) {
          unverified += 1
          if (!('verified' in record)) {
            missingField += 1
            if (!sample) sample = `${kind}[${record.id ?? '?'}]`
          }
        }
      }
    }
    if (total === 0) continue

    const ratio = Number((unverified / total).toFixed(4))
    const base = baseline.byWork?.[work.id]
    const detail = `${unverified}/${total} = ${(ratio * 100).toFixed(1)}%`
    // 缺字段的补充说明（一条，不逐条刷屏）
    const missingNote = missingField === unverified && missingField > 0
      ? `（全部 ${missingField} 条均无 verified 字段，首个：${sample}）`
      : missingField > 0
        ? `（其中 ${missingField} 条无 verified 字段，首个：${sample}）`
        : ''

    if (typeof base !== 'number') {
      out.push({ ...issue(RULE, work.id, 'facts.unverifiedBaseline', `未登记基线，当前 ${detail}${missingNote}`, { expected: '数字', actual: '(未登记)' }), advisory: true })
      continue
    }
    if (mode === 'enforce' && ratio > base + 1e-9) {
      out.push(issue(RULE, work.id, 'verified', `未核率上升${missingNote}`, { expected: `≤ ${(base * 100).toFixed(1)}%`, actual: detail }))
    } else {
      out.push({ ...issue(RULE, work.id, 'verified', `未核率 ${detail}（基线 ${(base * 100).toFixed(1)}%，mode=${mode}）${missingNote}`, {}), advisory: true })
    }
  }

  return out
}

export const meta = { id: RULE, title: '未核率不上升', level: 'series' }
