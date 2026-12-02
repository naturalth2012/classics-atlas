/**
 * G3 · id 唯一且合规。
 *
 * 判：
 *   ① 形态匹配 ^[a-z0-9][a-z0-9-]*$；
 *   ② **同一作品 + 同一类别**内 id 不得重复（真缺陷）；
 *   ③ **跨作品**（不论类别）id 不得重复，facts.exemptions.idShared 除外（真缺陷）。
 *
 * 允许的形态：同一作品内**跨类别**同 id（如三体里 singer 既是阵营又是人物、
 * sophon 既是人物又是技术）。这不是缺陷——它们是同一个概念的不同投影，
 * 强行区分会让数据无谓膨胀。校准实测：三体与中土各自都有这种用法。
 *
 * 什么错误会让它失败：复制数据未改 id（跨作品重复）；e1 / c3 这类无语义 id 扩散。
 */
import { issue, loadWorkData, kindOf, KIND_EXPORTS } from './lib/core.mjs'

export const RULE = 'G3'
const ID_RE = /^[a-z0-9][a-z0-9-]*$/

/**
 * 有些类别不用 `id` 作身份。这里显式列出「身份字段不是 id」的类别。
 *
 * ⚠ 2026-12-02 集合化改造：`plot` 从「键是 work」改为「键是 id」。
 *
 * 原假设是「一部作品一条主线」——西游记确实如此（1 条）。
 * 但三国、红楼这类长篇是多条叙事弧（三国有「群雄逐鹿 / 三分天下 / 蜀汉兴亡 / 三家归晋」），
 * 用 work 作键会让四条弧互相冲突，而这个冲突是**契约假设错误**，不是数据错误。
 *
 * 兼容：无 `id` 的 plot 记录回退到 `work` 作键（单弧作品不必改数据）。
 */
const ALT_IDENTITY = {}

/** 记录的类别身份：优先 id，缺失时回退到类别专属字段。 */
function identityOf(kind, record) {
  const altField = ALT_IDENTITY[kind]
  if (altField) return { field: altField, value: record?.[altField] }
  if (typeof record?.id === 'string' && record.id) return { field: 'id', value: record.id }
  // plot 无 id 时回退 work，保持对单弧作品的兼容
  if (kind === 'plot' && typeof record?.work === 'string' && record.work) {
    return { field: 'work', value: record.work }
  }
  return { field: 'id', value: record?.id }
}

export async function run(ctx) {
  const errors = []
  /** identity → [{ work, kind }] */
  const byId = new Map()
  const shared = new Set((ctx.facts.exemptions?.idShared ?? []).flatMap((e) => e.ids ?? []))

  for (const work of ctx.works) {
    const data = await loadWorkData(work)
    if (!data.ok) continue
    const seenInWork = new Map() // `${kind}:${id}` → true

    for (const kind of Object.keys(KIND_EXPORTS)) {
      for (const record of kindOf(data.exports, kind)) {
        const { field, value: id } = identityOf(kind, record)
        if (typeof id !== 'string' || !id) {
          errors.push(issue(RULE, work.id, kind, `记录缺少字符串 ${field}`, { expected: '非空字符串', actual: String(id) }))
          continue
        }
        if (!ID_RE.test(id)) {
          errors.push(issue(RULE, work.id, `${kind}[${id}]`, `${field} 形态不合规`, { expected: ID_RE.source, actual: id }))
        }
        // ② 同作品同类重复
        const localKey = `${kind}:${id}`
        if (seenInWork.has(localKey)) {
          errors.push(issue(RULE, work.id, `${kind}[${id}]`, '同作品同类别内标识重复', { expected: '唯一', actual: id }))
        }
        seenInWork.set(localKey, true)

        // ③ 收集跨作品
        if (!byId.has(id)) byId.set(id, [])
        byId.get(id).push({ work: work.id, kind })
      }
    }
  }

  for (const [id, places] of byId) {
    const works = new Set(places.map((p) => p.work))
    if (works.size < 2) continue // 同作品内跨类别，允许
    if (shared.has(id)) continue
    const where = places.map((p) => `${p.work}/${p.kind}`).join(', ')
    errors.push(issue(RULE, '(series)', `id=${id}`, 'id 跨作品重复', { expected: '全局唯一（或登记 exemptions.idShared）', actual: where }))
  }

  return errors
}

export const meta = { id: RULE, title: 'id 唯一且合规', level: 'series' }
