/**
 * G30 · 范式选择正确性（2026-12-19，ADR-0060）。
 *
 * 判：每个登记了 paradigm 的系列作品（dir=plugin:*），其 id 必须落在
 *     `facts.paradigms[paradigm].appliesTo` 白名单内。
 *
 * 什么错误会让它失败：
 *   facts 给水浒登记 relation-community，但该范式的 appliesTo 只有红楼/金瓶梅 ⇒ 错配当场红。
 *   （2026-12-19 审核实际发生的案例：水浒错配直到人工审核才发现，G13/G22 全绿放行。）
 *
 * 为什么判据是白名单而非解析契约散文：
 *   中文「适用」行正则解析脆弱、且散文本就派生自 facts——循环依赖。
 *   appliesTo 由 ADR 维护（改它 = 范式适用变更 = 必须写 ADR），散文是人读的解释。
 *
 * 边界：
 *   ① 外部参照件（dir 非 plugin: 前缀）豁免——三体/中土范式体系独立，不随本系列契约。
 *   ② 未登记 paradigm 的作品由 G13 报「未登记范式」，这里不重复。
 *   ③ 判「登记一致性」，不判「文学判断对错」——appliesTo 论错了 G30 跟着错（ADR-0060 §七）。
 */
import { issue, loadFacts } from './lib/core.mjs'

export const RULE = 'G30'

export async function run(ctx) {
  const errors = []
  const facts = ctx.facts ?? loadFacts()
  const paradigms = facts.paradigms ?? {}

  for (const work of ctx.works) {
    const paradigm = work.paradigm
    if (!paradigm) continue // G13 已报「未登记范式」

    // ① 外部参照件豁免：dir 不是 plugin: 前缀的不随本系列范式契约
    const dir = String(work.dir ?? '')
    if (!dir.startsWith('plugin:')) continue

    const spec = paradigms[paradigm]
    if (!spec) continue // 未知范式由 G13 负责

    // ② 结构化校验：appliesTo 必须存在且非空（否则白名单形同虚设）
    if (!Array.isArray(spec.appliesTo) || spec.appliesTo.length === 0) {
      errors.push(issue(RULE, work.id, `facts.paradigms.${paradigm}.appliesTo`, '范式未登记适用作品集（白名单缺失，G30 无法判定）', {
        expected: 'appliesTo: [作品 id…]',
        actual: '(缺失或空)',
        hint: '在 facts.json 的 paradigms[paradigm] 登记 appliesTo，并写 ADR 说明适用范围。',
      }))
      continue
    }

    // ③ 核心判定：作品 id 必须在适用白名单内
    if (!spec.appliesTo.includes(work.id)) {
      errors.push(issue(RULE, work.id, 'facts.paradigm', '范式选择与适用作品集不符', {
        expected: `${paradigm} 的 appliesTo = [${spec.appliesTo.join(', ')}]`,
        actual: `作品 ${work.id} 不在列`,
        hint: '要么改 paradigm（写 ADR 论证），要么把本作品加入 appliesTo（同为范式适用变更，写 ADR）。两边不能各说各话。',
      }))
    }
  }
  return errors
}

export const meta = { id: RULE, title: '范式选择正确性', level: 'series' }
