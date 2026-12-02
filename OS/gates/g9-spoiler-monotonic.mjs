/**
 * G9 · 分级单调性。
 *
 * 判：若作品启用遮蔽（spoiler.enabled），对每一档 maxTier 从 1 到 maxTier：
 *     「可见信息量」必须单调不减 —— 提高档位绝不能让内容消失。
 * 什么错误会让它失败：遮蔽实现里把某字段的可见条件写成 `tier === n` 而非 `tier <= n`，
 *   或对子列表（关系/事件/地点）取了「恰好等于」的过滤。
 *   三体把这条列为「遮蔽系统最容易写错的地方」，其实现严格单调。
 *
 * 实现方式（对齐三体的实测口径）：对每个实体，用 spoiler.js 的公开函数逐档计算
 *   可见字段数（appearances + places + artifacts + 未锁定 relations），断言不递减。
 * 若作品未提供 spoiler.js 或未启用，则跳过（G9 豁免须在 facts 里登记 spoiler.enabled）。
 */
import path from 'node:path'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { issue, resolveWorkDir, loadWorkData, kindOf, KIND_EXPORTS, SPOILER_KIND } from './lib/core.mjs'

export const RULE = 'G9'

/**
 * 统计一条记录在某档位下的「可见信息量」。
 *
 * 只看**实际存活的字段**，不看 locked 标记本身：
 * 若把 locked:true 当作 0，tier1 与 tier2 会被一起抹平成 0，单调性判据就永远通过
 * ——那正是「判据退化」的典型形态（自测里 G9 的 mutant 一开始就是这么漏掉的）。
 */
function visibleWeight(record) {
  if (!record || typeof record !== 'object') return 0
  const META = new Set(['locked', 'lockedFields'])
  let n = 0
  for (const key of Object.keys(record)) {
    if (META.has(key)) continue
    const v = record[key]
    if (v === undefined || v === null || v === '') continue
    n += 1
  }
  // 子列表算「多条信息」：关系/出场/地点/宝物/名句每一条都是一份内容
  for (const key of ['relations', 'appearances', 'places', 'artifacts', 'quotes']) {
    if (Array.isArray(record[key])) n += record[key].length
  }
  return n
}

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    if (!work.spoiler?.enabled) continue
    const dir = resolveWorkDir(work)
    /**
     * ⚠ 不得硬编码 `spoiler.js` 在实例根目录（自审 P1-1，2026-11-29）。
     * 契约只约定**字段**，不约定**文件布局** —— 三体把遮蔽实现放在 `data/spoiler.js`，
     * 硬编码根路径会对它报「声明启用遮蔽但缺少 spoiler.js」，是纯误报。
     * 现在由 `facts.works[].spoilerPath` 显式登记，缺省回退根目录（兼容母版布局）。
     */
    const rel = work.spoilerPath ?? 'spoiler.js'
    const spoilerPath = path.join(dir, rel)
    if (!fs.existsSync(spoilerPath)) {
      errors.push(issue(RULE, work.id, rel, '声明启用遮蔽但该文件不存在（检查 facts.works[].spoilerPath）', { expected: '存在', actual: '(缺失)' }))
      continue
    }

    let spoiler
    try {
      spoiler = await import(pathToFileURL(spoilerPath).href)
    } catch (error) {
      errors.push(issue(RULE, work.id, rel, `导入失败：${error.message}`))
      continue
    }
    const maskRecord = spoiler.maskRecord
    const maskList = spoiler.maskList
    const maxTier = work.spoiler.maxTier ?? spoiler.MAX_TIER ?? 3
    if (typeof maskRecord !== 'function') {
      errors.push(issue(RULE, work.id, rel, '未导出 maskRecord', { expected: 'function', actual: typeof maskRecord }))
      continue
    }

    const data = await loadWorkData(work)
    if (!data.ok) continue

    for (const kind of Object.keys(KIND_EXPORTS)) {
      if (kind === 'factions' || kind === 'eras') continue
      const records = kindOf(data.exports, kind)
      if (!records.length) continue
      // ⚠ 必须用单数（character/place/…）去查 FIELD_SAFETY。拼错不会报错，
      // 而是让 maskList 原样返回 ⇒ 判据恒通过。见 lib/core.mjs 的 SPOILER_KIND 注释。
      const singular = SPOILER_KIND[kind] ?? kind
      if (!spoiler.FIELD_SAFETY?.[singular]) continue // 该类别不参与遮蔽
      let prev = -1
      for (let tier = 1; tier <= maxTier; tier += 1) {
        let sum = 0
        for (const record of records) {
          const masked = maskList ? maskList(singular, [record], tier)[0] : maskRecord(singular, record, tier)
          sum += visibleWeight(masked)
        }
        if (prev >= 0 && sum < prev) {
          errors.push(
            issue(RULE, work.id, `${kind} @tier${tier}`, '提高档位后可见信息量减少（非单调）', {
              expected: `≥ tier${tier - 1} 的 ${prev}`,
              actual: `${sum}`,
            }),
          )
        }
        prev = Math.max(prev, sum)
      }
    }
  }
  return errors
}

export const meta = { id: RULE, title: '分级单调性', level: 'work' }
