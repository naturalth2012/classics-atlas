/**
 * 名著图鉴 — 问答历史与跨模型对比（P4，仿观妄 history.js）。
 *
 * 与观妄的关键差异：记录的核心可机检维度是 citedIds（引用了哪些原文段落），
 * 而不是自由文本。这样跨模型对比能机器判定「谁引了哪段、谁漏了关键段」。
 *
 * 记录字段：
 *   { id, at, work, question, questionHash, provider, model,
 *     citedIds: [{id, kind}], sources: [{id, chapter, preview}],
 *     answer, engineVersion }
 *
 * 语义：
 *   - 只记成功（有答案）——失败无对比价值；
 *   - 上限 100 条 FIFO；
 *   - questionHash = sha256(work + '|' + question) 前 16 位——对比键；
 *   - 同 hash 不同 model 取各自最新一条，天然形成跨模型对比。
 */

import { createHash } from 'node:crypto'

export const HISTORY_LIMIT = 100

export function questionHash(work, question) {
  return createHash('sha256')
    .update(String(work || '') + '|' + String(question || ''), 'utf8')
    .digest('hex').slice(0, 16)
}

/** 构造一条记录（纯函数）。 */
export function buildRecord({ work, question, selection, citedIds, sources, answer, engineVersion, usage, turn, scope }) {
  return {
    id: 'ai-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
    at: new Date().toISOString(),
    work: String(work || ''),
    question: String(question || ''),
    questionHash: questionHash(work, question),
    provider: selection?.provider || '',
    model: selection?.model || '',
    citedIds: Array.isArray(citedIds) ? citedIds.slice(0, 30) : [],
    sources: Array.isArray(sources) ? sources.slice(0, 10) : [],
    answer: String(answer || ''),
    engineVersion: engineVersion || '1',
    ...(usage ? { usage } : {}),
    ...(Number.isFinite(turn) ? { turn } : {}),
    // scope 只在非默认（book）时记录：'all' 跨书 / 'free' AI 自答（无出处）
    ...(scope === 'all' || scope === 'free' ? { scope } : {}),
  }
}

/** 追加记录 + FIFO 淘汰（纯函数，返回新 state 片段）。 */
export function appendRecord(state, record) {
  const history = Array.isArray(state.aiHistory) ? state.aiHistory : []
  const next = [...history, record]
  if (next.length > HISTORY_LIMIT) next.splice(0, next.length - HISTORY_LIMIT)
  return { ...state, aiHistory: next }
}

/** 历史列表（新→旧，可按 work / model 过滤）。 */
export function listHistory(state, { work, model, limit = 20 } = {}) {
  let items = Array.isArray(state.aiHistory) ? state.aiHistory : []
  if (work) items = items.filter((x) => x.work === work)
  if (model) items = items.filter((x) => x.model === model)
  const n = Math.max(1, Math.min(HISTORY_LIMIT, Number(limit) || 20))
  return [...items].reverse().slice(0, n)
}

/**
 * 对比：同一问题（hash）下各模型的最新回答。
 *
 * 2026-12-16 修：新增 `work` 过滤。此前只按 hash 过滤，而 hash 是
 * `sha256(work|question)`——理论上跨书 hash 不会撞（同一问题不同书 hash 不同），
 * 但只要调用方把 A 书的 hash 拿去查 B 书的路径（切书后旧 answer 残留、
 * 或直接构造 URL），就会返回 A 书的记录——实测
 * `/ai-compare/xiyouji?hash=<三国hash>` 返回了 `work:"sanguo"` 的记录。
 * 传 work 后严格限定在该书内对比；不传 work 时保持旧行为（兼容既有调用/测试）。
 *
 * @param {object} state  store 状态
 * @param {string} hash   questionHash（16 hex）
 * @param {{work?: string}} [opts]  work：限定对比范围（推荐传）
 */
export function compareHistory(state, hash, opts = {}) {
  const work = opts && typeof opts.work === 'string' ? opts.work : ''
  let items = (Array.isArray(state.aiHistory) ? state.aiHistory : [])
    .filter((x) => x.questionHash === hash)
  if (work) items = items.filter((x) => x.work === work)
  // 同 hash 同 model 取最新（数组靠后的更新）
  const byModel = new Map()
  for (const item of items) byModel.set(item.model, item)
  const models = [...byModel.values()]
  // citedIds 差异：各模型引用集合的并集，标注谁引了谁没引
  const allIds = [...new Set(models.flatMap((m) => m.citedIds.map((c) => c.id || c)))]
  const diff = allIds.map((id) => ({
    id,
    by: models.filter((m) => m.citedIds.some((c) => (c.id || c) === id)).map((m) => m.model),
  }))
  return {
    hash,
    question: models[0]?.question || '',
    work: models[0]?.work || '',
    models,
    citationDiff: diff,
  }
}
