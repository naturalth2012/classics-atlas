/**
 * 分级遮蔽（可选能力）。
 *
 * 名著的结局是文化常识，**剧透门控默认关闭**（facts 里 spoiler.enabled=false）。
 * 保留此能力用于两类场景（见 OS/CONTRACT-data.md §四）：
 *   1. 续书部分（红楼后 40 回、水浒招安后）——读者可能没读到；
 *   2. 影视改编的结局。
 *
 * 设计：白名单，不是黑名单。低档位下只有明确列出的字段存活。
 * 黑名单永远列不全 —— 「他一去不返」和「他死了」的泄露程度一样。
 *
 * ⚠ 本文件是**空骨架**：新作品启用遮蔽时，在此填 FIELD_SAFETY 与 RECORD_TIER。
 *   G9 会在启用后自动校验单调性。
 */

export const MAX_TIER = 3

export const TIER_LABELS = [
  { tier: 1, id: 't1', zh: '读到前段', en: 'Early', hint: '不泄露后段情节' },
  { tier: 2, id: 't2', zh: '读到中段', en: 'Middle', hint: '含中段转折' },
  { tier: 3, id: 't3', zh: '全部', en: 'Everything', hint: '含结局' },
]

/** 每个实体类别在各档位下允许保留的字段。空 = 不遮蔽该类别。 */
export const FIELD_SAFETY = {}

/** 记录级例外：其「安全字段」本身已含结局的记录。 */
export const RECORD_TIER = {}

export function normalizeTier(value) {
  if (value === null || value === undefined || value === '') return MAX_TIER
  const n = Number(value)
  if (!Number.isFinite(n)) return MAX_TIER
  return Math.min(MAX_TIER, Math.max(1, Math.round(n)))
}

export function allowedFields(kind, maxTier) {
  const spec = FIELD_SAFETY[kind]
  if (!spec) return null
  if (maxTier >= MAX_TIER) return null
  const safe = spec.safe ?? []
  if (maxTier >= 2) return [...safe, ...(spec.tier2 ?? [])]
  return [...safe]
}

export function maskRecord(kind, record, maxTier) {
  if (!record || typeof record !== 'object') return record
  const cap = normalizeTier(maxTier)
  if (cap >= MAX_TIER) return record

  const recordCap = RECORD_TIER[record.id]
  const fieldCap = typeof recordCap === 'number' && recordCap > cap ? Math.min(cap, 1) : cap

  const allowed = allowedFields(kind, fieldCap)
  if (!allowed) return record

  const out = {}
  const hidden = []
  for (const key of Object.keys(record)) {
    if (allowed.includes(key)) out[key] = record[key]
    else if (record[key] !== undefined && record[key] !== null && record[key] !== '') hidden.push(key)
  }
  if (hidden.length) {
    out.locked = true
    out.lockedFields = hidden
  }
  return out
}

export function maskList(kind, list, maxTier) {
  if (!Array.isArray(list)) return list
  const cap = normalizeTier(maxTier)
  if (cap >= MAX_TIER) return list
  if (!FIELD_SAFETY[kind]) return list
  return list.map((item) => maskRecord(kind, item, cap))
}
