/**
 * G25 · 关卡字段实质内容。
 *
 * 判：`levels[]` 的 `scene` 与 `desc` 不得是 `title` / `insight` 的复制。
 *
 * 为什么需要这条门禁（ADR-0017）：
 *   2026-12-02 补 21–81 难时，为省事让 `scene` 默认等于 `title`、
 *   `desc` 默认等于 `insight`。81 关**看起来全都有 scene 和 desc**，
 *   实际有 61 关是占位。G2（字段存在）和 G24（序列自洽）都不管内容是否为空壳。
 *
 *   这与 G11「文档数字必须等于实测」是同一条原则的另一个面：
 *   字段填了不等于字段有用。一个所有字段都等于另一个字段的记录，
 *   在数据上完全合法，在阅读上毫无信息。
 *
 * 判据：
 *   ① `scene` 不得等于 `title`（场景名是地点，标题是难名，两者语义不同）
 *   ② `desc` 不得等于 `insight`（叙述是「发生了什么」，解读是「为什么重要」）
 *
 * 为什么允许少数例外：极少数难的场景名可能真的与难名相同
 * （如「五庄观中」这难就发生在五庄观）。所以判据是「**占比**不得超过阈值」，
 * 而不是绝对禁止 —— 但阈值必须很低，否则门禁形同虚设。
 */
import { issue, loadWorkData, kindOf } from './lib/core.mjs'

export const RULE = 'G25'

/** 允许的复制占比上限。超过即判 ERROR。 */
export const MAX_DUP_RATIO = 0.1

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue

    const levels = kindOf(data.exports, 'levels')
    if (!levels.length) continue

    let sceneDup = 0
    let descDup = 0
    const sceneList = []
    const descList = []

    for (const lv of levels) {
      const id = lv?.id ?? '?'
      if (typeof lv?.scene === 'string' && lv.scene && lv.scene === lv.title) {
        sceneDup++
        sceneList.push(id)
      }
      if (typeof lv?.desc === 'string' && lv.desc && lv.desc === lv.insight) {
        descDup++
        descList.push(id)
      }
    }

    const total = levels.length
    const sceneRatio = sceneDup / total
    const descRatio = descDup / total

    if (sceneRatio > MAX_DUP_RATIO) {
      errors.push(issue(RULE, work.id, 'levels[].scene', 'scene 与 title 相同的占比过高（疑似占位填充）', {
        expected: `≤ ${(MAX_DUP_RATIO * 100).toFixed(0)}%`,
        actual: `${(sceneRatio * 100).toFixed(0)}%（${sceneDup}/${total}：${sceneList.slice(0, 8).join(',')}${sceneDup > 8 ? '…' : ''}）`,
      }))
    }

    if (descRatio > MAX_DUP_RATIO) {
      errors.push(issue(RULE, work.id, 'levels[].desc', 'desc 与 insight 相同的占比过高（疑似占位填充）', {
        expected: `≤ ${(MAX_DUP_RATIO * 100).toFixed(0)}%`,
        actual: `${(descRatio * 100).toFixed(0)}%（${descDup}/${total}：${descList.slice(0, 8).join(',')}${descDup > 8 ? '…' : ''}）`,
      }))
    }
  }
  return errors
}

export const meta = { id: RULE, title: '关卡字段实质内容', level: 'series' }
