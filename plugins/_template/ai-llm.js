/**
 * 名著图鉴 — 带原文锚定的 AI 问答（P4）。
 *
 * 与观妄 llm.js 的差异：
 *   - 不做高危拦截（名著无毒理风险）；
 *   - 输出不是结构化报告，而是「带 [来源: id] 引用的回答」；
 *   - citedIds 从回答文本正则提取——这是可机检的核心维度。
 *
 * 失败语义：任何失败返回 {ok:false, reason}，绝不编造回答。
 */

/** 输入/输出长度护栏。 */
export const QUESTION_LIMIT = 2000
export const CONTEXT_LIMIT = 12000
export const ANSWER_LIMIT = 3000

/**
 * 解析模型选择。
 * 显式选择（面板传）优先；否则回落 DSH 当前默认模型。
 */
export function resolveSelection(hooks = {}) {
  const picked = hooks.explicit
  if (picked && typeof picked === 'object') {
    const p = typeof picked.provider === 'string' ? picked.provider.trim() : ''
    const m = typeof picked.model === 'string' ? picked.model.trim() : ''
    if (p && m) {
      return { ok: true, provider: p, model: m,
        ...(typeof picked.reasoningEffort === 'string' && picked.reasoningEffort
          ? { reasoningEffort: picked.reasoningEffort } : {}),
        source: 'explicit' }
    }
    return { ok: false, reason: 'bad-selection' }
  }
  let def
  try { def = hooks.fromDefault?.() } catch { def = undefined }
  if (def && def.provider && def.model) {
    return { ok: true, provider: def.provider, model: def.model,
      ...(def.reasoningEffort ? { reasoningEffort: def.reasoningEffort } : {}),
      source: 'default' }
  }
  return { ok: false, reason: 'llm-unavailable' }
}

/** 思考过程文本上限（防止超长推理撑爆记录/面板）。 */
export const REASONING_LIMIT = 4000

/**
 * 消费 llm.stream chunk 流。
 *
 * DSH 的 StreamChunk（cordis_inspect llm 服务）除 text-delta/usage/finish 外，
 * 还有 reasoning-delta（blockType='reasoning' 的思考内容）与
 * usage.reasoningTokens。此前 reasoning-delta 被直接丢弃——用户反馈
 * 「能否显示思考过程」后补上（2026-12-16）。
 */
export async function consumeStream(stream) {
  let text = ''
  let reasoning = ''
  let finish
  let usage
  try {
    for await (const chunk of stream) {
      if (chunk.type === 'text-delta') text += chunk.text ?? ''
      else if (chunk.type === 'reasoning-delta') {
        // 只收前 REASONING_LIMIT 字，超出部分截断（不估算、不编造）
        if (reasoning.length < REASONING_LIMIT) {
          reasoning = (reasoning + (chunk.text ?? '')).slice(0, REASONING_LIMIT)
        }
      }
      else if (chunk.type === 'usage') usage = chunk.usage ?? undefined
      else if (chunk.type === 'finish') finish = chunk.reason
    }
  } catch (error) {
    return { ok: false, reason: 'llm-failed',
      detail: String(error?.message || error).slice(0, 300) }
  }
  if (!finish) return { ok: false, reason: 'llm-failed', detail: 'stream ended without finish chunk' }
  if (finish.kind === 'error' || finish.kind === 'aborted') {
    return { ok: false, reason: 'llm-failed',
      detail: String(finish.failure?.message || finish.kind).slice(0, 300) }
  }
  return { ok: true, text,
           // 思考过程可能为空（模型不支持/未产出）——空串表示「无思考可显示」。
           reasoning,
           truncated: finish.kind === 'max-tokens',
           // Token 用量来自 llm 的 usage chunk，不是估算；缺失如实 undefined（观妄同语义）。
           usage }
}

/** 从回答里提取 [来源: xxx] 引用 id（去重、保序）。 */
export function extractCitations(text) {
  if (typeof text !== 'string') return []
  const ids = []
  const re = /\[来源[:：]\s*([^\]]+)\]/g
  let m
  while ((m = re.exec(text))) {
    const id = m[1].trim()
    if (id && !ids.includes(id)) ids.push(id)
  }
  return ids
}

/**
 * 把检索到的带 id 片段渲染成 context。
 * 每条片段都带 id 标签，模型回答时才能引用。
 */
export function renderContext(sources) {
  const list = Array.isArray(sources) ? sources : []
  const parts = []
  let total = 0
  for (const s of list) {
    if (total >= CONTEXT_LIMIT) break
    const label = s.id || s.ref || '?'
    const kind = s.kind || '原文'
    // 跨书检索（P6）：片段自带书名，渲染进方括号标签后的括号里，
    // 让模型与读者都能判断「这句话出自哪部作品」。单书时 bookTitle 为空，
    // 输出格式与旧版完全一致（探针对 [x1]/第一回 的断言不受影响）。
    const book = s.bookTitle || ''
    const where = s.chapter || s.year || ''
    const tag = [book, kind, where].filter(Boolean).join('·')
    const body = String(s.text || s.desc || '').slice(0, 800)
    const block = `[${label}]（${tag}）${body}`
    parts.push(block)
    total += block.length
  }
  return parts.join('\n\n')
}

/**
 * system prompt。
 *
 * scope='book'（默认）：只准用当前书片段，强制 [来源: id]，不足就拒答。
 * scope='all'         ：同上，但片段可来自本插件全部作品（带书名）。
 * scope='free'（2026-12-16 新增）：**AI 凭自身知识回答**，不检索片段、不强制引用；
 *   必须显式声明「这是 AI 的理解，不是原文摘录」，且不得编造 [来源: id]。
 *   —— 这是对「每条断言可核对」卖点的有意识放宽：用户主动选择，UI 有醒目警示。
 */
export function systemPrompt(bookTitle, scope) {
  const free = scope === 'free'
  const cross = scope === 'all'
  if (free) {
    return [
      '你是古典名著阅读助手。**本次用户选择的是「AI 自答」模式**：请凭你自身的知识回答，',
      '不要求也不提供「资料片段」。',
      `当前书籍：${bookTitle || '（未指定）'}。`,
      '',
      '规则：',
      '1. 开头先声明：这是 AI 的理解，不是原文摘录。',
      '2. 不得输出 [来源: ...] 引用标记（本模式没有片段可引）；不要编造片段 id。',
      '3. 涉及原著情节、人物、结局时，注明你的说法基于常识/通行版本，读者应自行核对原著。',
      '4. 如果对答案没有把握，直说「不确定」，不要编造。',
      '5. 回答简洁，不超过 1200 字。',
    ].join('\n')
  }
  return [
    '你是古典名著阅读助手。回答必须严格基于下面提供的「资料片段」，不得使用片段之外的知识编造。',
    cross
      ? `检索范围：本插件全部已录入作品（当前所在书籍：${bookTitle || '（未指定）'}）。片段标签的括号里会写明出自哪部作品。`
      : `当前书籍：${bookTitle || '（未指定）'}。`,
    '',
    '规则：',
    '1. 每条关键断言后必须标注来源，格式：[来源: 片段id]。片段id 就是资料前的方括号标签。',
    '2. 可以引用多个片段；不要引用不存在的 id。',
    '3. 如果资料片段不足以回答，明确说「这套数据里没有相关记录」，不要用常识补全。',
    '4. 不要写资料之外的情节、评价或推断。',
    ...(cross ? ['5. 若答案涉及多部作品，请分别注明每部作品的片段，做对照时说清哪句出自哪部。'] : []),
    '6. 回答简洁，不超过 1200 字。',
  ].join('\n')
}

/**
 * 单次问答。工具与路由共用（G8 同源）。
 *
 * @param {object} p
 * @param {string} p.question 用户问题
 * @param {string} p.bookTitle 书名
 * @param {Array} p.sources 带 id 的资料片段
 * @param {object} p.selection 已解析的模型
 * @param {function} p.streamFn llm.stream
 * @returns {Promise<{ok:true, answer, citedIds}|{ok:false, reason, detail?}>}
 */
export async function askOnce({ question, bookTitle, sources, selection, streamFn, history, scope }) {
  const q = String(question || '').trim()
  if (!q) return { ok: false, reason: 'empty-question' }
  if (q.length > QUESTION_LIMIT) return { ok: false, reason: 'question-too-long' }

  const free = scope === 'free'
  // free 模式不检索片段，也不因「没有片段」拒答（这正是它与 book/all 的区别）。
  const context = free ? '' : renderContext(sources)
  if (!free && !context) return { ok: false, reason: 'no-context' }

  // 多轮记忆（P4-d）：最近 3 轮 QA 附进提问，让「那他后来怎样」这类追问可解析。
  // 之前的对话只是上下文参考；引用规则不变——只准引用下方资料片段的 id。
  const hist = (Array.isArray(history) ? history : []).slice(-3)
  const histBlock = hist.length
    ? [
        '## 之前的对话',
        ...hist.map((x) => '问：' + String(x.q || '').slice(0, 300) + '\n答：' + String(x.a || '').slice(0, 400)),
        '',
      ].join('\n')
    : ''
  const userText = free
    ? [histBlock, '## 用户问题', q].join('\n')
    : [
        '## 资料片段',
        context,
        histBlock,
        '## 用户问题',
        q,
      ].join('\n')

  const outcome = await consumeStream(streamFn({
    provider: selection.provider,
    model: selection.model,
    ...(selection.reasoningEffort ? { reasoningEffort: selection.reasoningEffort } : {}),
    messages: [{ role: 'user', content: [{ type: 'text', text: userText }] }],
    system: systemPrompt(bookTitle, scope),
    temperature: 0.2,
    maxTokens: 2000,
    purpose: 'plugin.classics-atlas.ask-ai',
  }))

  if (!outcome.ok) return outcome
  const answer = outcome.text.slice(0, ANSWER_LIMIT)
  return {
    ok: true,
    answer,
    // free 模式没有片段可引；模型若仍输出 [来源: id] 也不采纳（诚实性）。
    citedIds: free ? [] : extractCitations(answer),
    truncated: outcome.truncated,
    usage: outcome.usage,
    // 思考过程（2026-12-16）：模型产出才有，空串表示无。
    reasoning: outcome.reasoning || '',
  }
}
