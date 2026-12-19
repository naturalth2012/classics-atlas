/**
 * G13 · 范式合规。
 *
 * 判：`facts.works[].paradigm` ∈ 五范式；且该范式的**必需导出**存在。
 *
 * 什么错误会让它失败：
 *   ① paradigm 写了个不存在的名字（`taskchain` / `关系社群`）；
 *   ② 声明 task-chain 却没有 LEVELS（关卡序列就是该范式的核心）；
 *   ③ 声明 gazetteer 却没有 PLACES（地理志没有地理）。
 *
 * 为什么必须加这条（自审 P1-2，2026-11-29）：
 *   `CONTRACT-paradigm.md` 是 OS 第二条纪律「范式先定，数据后填」的载体，
 *   但在加这条门禁之前，它**完全没有任何机器执行** —— 填了 paradigm 也不检查，
 *   不填也不检查。JCP-OS §6.2 写的「未登记范式 = 不许开工」因此是空话。
 *   **一句话规则没有判据，就是装饰。**
 */
import { issue, loadWorkData, kindOf } from './lib/core.mjs'

export const RULE = 'G13'

/** 五范式的必需导出（与 OS/CONTRACT-paradigm.md §一 严格对应，2026-12-19 ADR-0059 补齐三处缺口）。 */
export const PARADIGM_REQUIRED = {
  'task-chain': ['characters', 'events', 'levels', 'places', 'glossary'],
  'faction-chronicle': ['characters', 'factions', 'events', 'places', 'works'],
  'relation-community': ['characters', 'events', 'places', 'glossary', 'quotes'],
  anthology: ['entries', 'themes'],
  gazetteer: ['places', 'creatures', 'glossary'],
}

/** 各范式的「核心导出」—— 缺了就不是这个范式，而是漏了内容。 */
const PARADIGM_CORE = {
  'task-chain': 'levels',
  'faction-chronicle': 'factions',
  'relation-community': 'characters',
  anthology: 'entries',
  gazetteer: 'places',
}

export async function run(ctx) {
  const errors = []
  const known = Object.keys(PARADIGM_REQUIRED)

  for (const work of ctx.works) {
    const paradigm = work.paradigm
    if (!paradigm) {
      errors.push(issue(RULE, work.id, 'facts.paradigm', '未登记范式（OS §6.2：未登记不许开工）', { expected: known.join('|'), actual: '(缺失)' }))
      continue
    }
    if (!known.includes(paradigm)) {
      errors.push(issue(RULE, work.id, 'facts.paradigm', '范式不在五范式内', { expected: known.join('|'), actual: String(paradigm) }))
      continue
    }

    const data = await loadWorkData(work)
    if (!data.ok) continue

    for (const kind of PARADIGM_REQUIRED[paradigm]) {
      const list = kindOf(data.exports, kind)
      const core = PARADIGM_CORE[paradigm] === kind
      if (list.length > 0) continue
      const msg = core
        ? `范式 ${paradigm} 的核心导出 ${kind} 为空`
        : `范式 ${paradigm} 的必需导出 ${kind} 为空`
      errors.push(issue(RULE, work.id, kind, msg, { expected: `≥1 条`, actual: `0 条（paradigm=${paradigm}）` }))
    }
  }
  return errors
}

export const meta = { id: RULE, title: '范式合规', level: 'series' }
