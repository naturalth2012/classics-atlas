/**
 * G29 · 数据可加载性。
 *
 * 判：facts.works 里登记的每一本书，其 dataModules 必须全部能 import，
 *     且导出对象非空。任何一本加载失败 ⇒ ERROR。
 *
 * ── 为什么需要这条门禁（2026-12-09 交付审核）──────────────────
 *
 * 2026-12-09 给三国补议题时，plot.js 因一个未转义的单引号语法损坏，
 * 三国数据整本 import 失败。但门禁仍报「25 条全 PASS」——
 * 独立审核定位根因：
 *
 *   ① lib/core.mjs 的 loadWorkData 把 import 错误吞进 {ok:false,error} 而不抛；
 *   ② 16 条数据型门禁（G2/G3/G4/G5/G6/G7/G10/G11/G13/G18/G19/G23/
 *      G24/G25/G26/G28）一律 `if (!data.ok) continue`，且不 push issue；
 *   ③ run.mjs 既不 import 数据也不检查 .ok，没有统一兜底。
 *
 * 结果：数据文件坏掉时，所有数据型门禁静默空跑，run.mjs 仍 PASS。
 * 这是「门禁全绿 = 可交付」这个核心承诺的漏洞，必须堵上。
 *
 * 本门禁是**所有数据型门禁的前置条件**：只要它红，其它门禁的绿就没有意义。
 *
 * 边界：
 *   ① advisory 作品（外部参照件）也检查，但按决策 D4 其 ERROR 会降级为 WARN；
 *      至少会在报告里显式出现，不再完全静默。
 *   ② 只判「能否加载 + 导出非空」，不判字段语义（G2）或引用（G4）。
 *   ③ dataModules 为空的作品（如纯占位书不在 facts 里登记）跳过。
 */
import { issue, loadWorkData, resolveWorkDir } from './lib/core.mjs'
import fs from 'node:fs'
import path from 'node:path'

export const RULE = 'G29'

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works ?? []) {
    const dir = resolveWorkDir(work)

    // ① 数据模块声明本身必须先存在
    if (!Array.isArray(work.dataModules) || work.dataModules.length === 0) {
      errors.push(issue(RULE, work.id, 'facts.dataModules', '作品未登记任何 dataModules', {
        expected: '≥1 个数据入口', actual: '(空)',
        hint: '在 facts.json 里补 dataModules；否则所有数据型门禁都会静默跳过。',
      }))
      continue
    }
    for (const rel of work.dataModules) {
      const full = path.join(dir, rel)
      if (!fs.existsSync(full)) {
        errors.push(issue(RULE, work.id, rel, '数据入口文件不存在', {
          expected: '文件存在', actual: '(缺失)',
        }))
      }
    }

    // ② 真正 import 一次；loadWorkData 会把错误吞进 .error
    const data = await loadWorkData(work)
    if (!data.ok) {
      errors.push(issue(RULE, work.id, 'dataModules', '数据无法加载（其余数据型门禁会静默跳过）', {
        expected: '全部 dataModules 可 import',
        actual: data.error,
        hint: '修语法错误 / 缺失 import；在此之前所有数据门禁的 PASS 都不可信。',
      }))
      continue
    }

    // ③ 导出不能是空对象（能 import 但空 = 数据没接上）
    const keys = Object.keys(data.exports ?? {}).filter((k) => !k.startsWith('__'))
    if (keys.length === 0) {
      errors.push(issue(RULE, work.id, 'dataModules', '数据可加载但没有任何导出', {
        expected: '≥1 个实体导出', actual: '(空)',
        hint: '检查 data/index.js 是否 export * 汇总了各数据文件。',
      }))
    }
  }

  return errors
}

export const meta = { id: RULE, title: '数据可加载性', level: 'series' }
