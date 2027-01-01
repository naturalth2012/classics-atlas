/**
 * Host 半部：同源 HTTP 路由 + Agent 工具，两者共用同一个引擎实例。
 *
 * 两条硬性设计（均为既有插件的实测教训，不是风格偏好）：
 *
 * 1. **路由必须做访问检查**。`webServer.register` 把原始 IncomingMessage 直接交给 handler，
 *    不检查 cookie / Host / Origin（其 readResource 注释原文："This method checks no cookie,
 *    Host, or Origin"）。dsh web 的 401 准入在 SPA fallback 里，而**命名路由的匹配优先于
 *    fallback** —— 不做检查就等于把全量数据开放给任何本地进程与任何 curl。
 *    本机实测：middle-earth-atlas 的 23 条路由无此检查（对无浏览器头部的请求返回 200），
 *    three-body-atlas 加上后同一请求返回 401。母版采用后者。
 *
 * 2. **工具与路由调同一批 engine 入口**（G8 判定）。为了让「同源」是结构事实而非人工承诺，
 *    两条通道都走 `searchAny` / `detailAny` / `plot` / `differences` / `tierSummary` 这些
 *    聚合入口，而不是各自直接调某一个细粒度函数。
 *
 * ── 集合化（2026-12-02 第 3 步）──────────────────────────────────
 *
 * 工具数、路由数**恒定**，不随书数增长：
 *   - 工具 10 个，全部接受可选 `work` 参数；
 *   - 路由 18 条，全部带 `:work` 段；
 *   - 省略 work 时用默认书（catalog 第一本）。
 *
 * 这是「一个插件装多本书」能成立的前提：DSH 的工具是全局注册、每轮全量进 prompt，
 * 若每本书 10 个工具，50 本书就是每轮 167K token 的固定开销。
 *
 * @module @jcp/template
 */

import fs from 'node:fs'
import { engineFor, BOOKS, DEFAULT_BOOK_ID, resolveWorkId, loadBook } from './engines.js'
// 2026-12-07 P4：AI 问答三模块 + 模块级共享 store。
// ⚠ store 必须是模块级单例：工具与路由共用，否则两份内存态写同一文件互相覆盖
//   （观妄 P2-7 的 D5 双实例坑）。
import { createStore } from './ai-store.js'
import { askOnce, resolveSelection } from './ai-llm.js'
import { buildRecord, appendRecord, listHistory, compareHistory, questionHash } from './ai-history.js'

const aiStore = createStore()

/** 真实插件版本（记录链用；假版本号会让跨版本对比失真）。 */
let AI_PLUGIN_VERSION = '1'
try { AI_PLUGIN_VERSION = String(JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version || '1') } catch { /* 用 '1' 兜底 */ }

const BASE = '/plugins/__PLUGIN_ID__'

/**
 * 路由形态说明（重要）。
 *
 * DSH 的 `WebRouteKind` 只有 `'exact' | 'prefix'`，**不支持 `:param` 路径参数**，
 * 且重复的 (kind, path) 注册会抛异常。所以不能写成 18 条 `/:work/xxx`。
 *
 * 采用**每个操作一条静态 prefix 路由**：
 *
 *   /plugins/<id>/<op>/<work>?query
 *                 └ 静态 ┘ └ 自由段 ┘
 *
 * `op` 段是静态的（18 个操作 = 18 条不同路径，合法）；
 * `work` 段由 handler 自己从 pathname 切（DSH 不解析参数）。
 *
 * 好处：路由总数恒定为 19（18 操作 + 1 书架），**不随书数增长**；
 * 新增操作只需在 OPS 表里加一行，注册逻辑自动跟随。
 */
/** 书架清单（不带数据体）。 */
export const CATALOG_PATH = BASE + '/catalog'

/**
 * 操作路由前缀：`<BASE>/<op>`（**不带尾部斜杠**）。
 *
 * ⚠ 尾部斜杠会让 prefix 路由完全失效。
 *   DSH 的 `dsh-host-webserver` 判据是
 *     `pathname === prefix || pathname.startsWith(prefix + '/')`
 *   （src/index.ts 第 113 行注释：`'prefix' matches p and p/<anything>`）
 *   若 prefix 写成 `/bundle/`，实际要求的是 `pathname.startsWith('/bundle//')`
 *   —— 双斜杠，任何真实 URL 都不匹配，于是**路由注册成功但永远命中不到**。
 *
 *   2026-12-02 事故：书架能显示（exact 路由正常），点进书报
 *   「数据加载失败：HTTP 404」，根因就是这个尾部斜杠。
 *   已由 G20 与 selfcheck 双重锁住。
 */
export const opPath = (op) => BASE + '/' + op

// 2026-12-07 P4：AI 问答相关路由（全部 prefix，不带尾部斜杠）
export const MODELS_PATH      = opPath('models')
export const AI_STATE_PATH    = opPath('ai-state')
export const ASK_AI_PATH      = opPath('ask-ai')
export const AI_HISTORY_PATH  = opPath('ai-history')
export const AI_COMPARE_PATH  = opPath('ai-compare')
export const AI_HISTORY_DELETE_PATH = opPath('ai-history-delete')

/** 兼容旧常量名（面板与自检按名字引用）。值指向各自的操作前缀。 */
export const BUNDLE_PATH = opPath('bundle')
export const SEARCH_PATH = opPath('search')
export const ALL_PATH = opPath('search-all')
export const DETAIL_PATH = opPath('detail')
export const PLACE_PATH = opPath('place')
export const ARTIFACT_PATH = opPath('artifact')
export const GLOSSARY_PATH = opPath('glossary')
export const GRAPH_PATH = opPath('graph')
export const NEIGHBORS_PATH = opPath('neighbors')
export const PATH_PATH = opPath('path')
export const TIMELINE_PATH = opPath('timeline')
export const PLOT_PATH = opPath('plot')
export const LEVELS_PATH = opPath('levels')
export const THEMES_PATH = opPath('themes')
export const DIFFERENCES_PATH = opPath('differences')
export const JOURNEY_PATH = opPath('journey')
export const TIERS_PATH = opPath('tiers')
export const ASK_PATH = opPath('ask')
// 阅读路径（人民史观导读）。用 guides 而非 paths，避免与 PATH_PATH（两人最短关系路径）混淆。
export const GUIDES_PATH = opPath('guides')
export const QUIZ_PATH = opPath('quiz')

const textOutput = {
  schema: { type: 'object', properties: { text: { type: 'string' } }, additionalProperties: true },
  render(args, value) {
    return [{ type: 'text', text: (value && value.text) || '没有结果。' }]
  },
}

/** 所有工具共用的 work 参数描述。 */
const WORK_PROP = {
  type: 'string',
  description: `书名 id，省略则用默认书（${DEFAULT_BOOK_ID ?? '—'}）。可选值：${BOOKS.map((b) => b.id).join(' / ') || '—'}`,
}

function json(res, status, body) {
  let payload
  try {
    payload = JSON.stringify(body)
  } catch (error) {
    payload = JSON.stringify({ error: 'response is not serializable: ' + String(error) })
    status = 500
  }
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(payload),
  })
  res.end(payload)
}

function readQuery(req, fallbackPath) {
  try {
    return new URL(req.url === undefined ? fallbackPath : req.url, 'http://localhost').searchParams
  } catch {
    return new URLSearchParams()
  }
}

/**
 * 读 POST JSON body（P4 AI 问答，仿观妄 readBody）。
 * 1 MiB 上限，坏 JSON 返回 undefined（由调用方回 400），不抛裸堆栈。
 */
const AI_BODY_LIMIT = 1024 * 1024
function readBody(req, limit = AI_BODY_LIMIT) {
  return new Promise((resolve) => {
    const chunks = []
    let size = 0
    let aborted = false
    req.on('data', (chunk) => {
      if (aborted) return
      size += chunk.length
      if (size > limit) { aborted = true; resolve(null); req.destroy(); return }
      chunks.push(chunk)
    })
    req.on('end', () => { if (!aborted) resolve(Buffer.concat(chunks).toString('utf8')) })
    req.on('error', () => { if (!aborted) { aborted = true; resolve(null) } })
  })
}
async function readJsonBody(req) {
  const raw = await readBody(req)
  if (raw === null || raw.trim() === '') return undefined
  try { return JSON.parse(raw) } catch { return undefined }
}

/**
 * 从 engine 检索带 id 的资料片段（P4）。
 * 复用现有 searchAny / passages / differences 入口——它们已有对应工具，
 * 不新增 engine 导出（G8 同源约束）。
 *
 * @returns {Array<{id, kind, chapter?, text}>}
 */
/**
 * 构造模型清单（P4，仿观妄 /models 路由）。
 * 用 llm.listProviders() + listModels()，当前默认来自 agentDefaultModel。
 * 失败不抛——返回诊断字段，面板能显示「为什么没有模型」。
 */
async function listModels(webCtx) {
  const llm = webCtx.get?.('llm')
  const svc = webCtx.get?.('agentDefaultModel')
  const current = svc?.currentSelection?.() ?? null
  const result = { ok: true, current, providers: [], diagnostic: {} }
  if (!llm) {
    return { ok: false, current, providers: [], diagnostic: { error: 'llm-service-missing' } }
  }
  try {
    const entries = typeof llm.listProviders === 'function' ? llm.listProviders() : []
    result.diagnostic.listProvidersCount = entries.length
    for (const entry of entries) {
      const item = { id: entry.id || entry.provider, name: entry.name || entry.id, models: [] }
      try {
        const models = await llm.listModels(item.id)
        item.models = await Promise.all(models.map(async (m) => {
          const out = { id: m.id, name: m.name || m.id }
          // 2026-12-16：暴露模型的思考强度档位供面板选择（有则显示「思考强度」）。
          // resolveModelInfo 可能失败（provider 临时不可用）——失败时如实不带 reasoning，
          // 不让一个模型的探测失败影响整个模型清单。
          try {
            const info = typeof llm.resolveModelInfo === 'function'
              ? await llm.resolveModelInfo(item.id, m.id) : null
            const efforts = info && info.reasoning && Array.isArray(info.reasoning.efforts)
              ? info.reasoning.efforts.map((e) => ({ id: e.id, name: e.name || e.id }))
              : []
            if (efforts.length) {
              out.reasoning = { efforts, defaultEffort: info.reasoning.defaultEffort || '' }
            }
          } catch { /* 单模型 reasoning 探测失败不影响清单 */ }
          return out
        }))
      } catch (error) {
        item.error = String(error?.message || error).slice(0, 120)
      }
      result.providers.push(item)
    }
  } catch (error) {
    result.diagnostic.listProvidersError = String(error?.message || error).slice(0, 200)
  }
  return result
}

/**
 * 从单个 engine 收集片段（P6 抽出，供单书/跨书两种范围复用）。
 *
 * 2026-12-16 任务1（素材厚度）：人物命中时带 details（不只 summary），
 * 并附带其 relations 边（评语级）——实测「关羽为什么离开曹操」此前只给
 * 模型 2 条 60 字 summary，而 details 里有「降汉不降曹、华容道释曹操」、
 * relations 里有「爱其义而终不能留」这类有据可答的内容，却全被丢掉。
 *
 * @param {object} engine 目标书的引擎
 * @param {string} q 问题
 * @param {object} sink {out, seen, push} 共享收集器
 * @param {string} [scope] 'all' 时 push 带 bookTitle
 */
function collectFromEngine(engine, q, sink) {
  const { push } = sink
  // 每问题最多带 6 条关系边（防止把 12 条限额全占满）
  let relCount = 0

  /** 人物片段文本：summary + details（有则都给）。 */
  const charText = (c) => {
    const parts = []
    if (c.summary) parts.push(c.summary)
    if (c.details) parts.push(c.details)
    return parts.join(' ')
  }

  /**
   * 命中人物后附带其 relations（评语级），id 用 rel-<from>-<to> 保证可机检不冲突。
   * 任务4：边的优先级排序——「对方实体名也出现在问题里」的互指边排前。
   *   实测「诸葛亮和司马懿的关系」：searchAny 先命中 liu-bei，其 6 条边把
   *   全局 relCount 占满，导致 zhuge-liang ↔ si-ma-yi 这条最关键的边被挤出。
   *   互指边优先是机械可判的排序（rel.to 的名字 ⊆ 问题），不做语义判断。
   */
  const pushRelations = (c, nameOf) => {
    if (relCount >= 6) return
    const rels = [...(c.relations || [])]
    const mutualFirst = (a, b) => {
      const aName = nameOf(a && a.to)
      const bName = nameOf(b && b.to)
      const aMutual = typeof aName === 'string' && aName.length >= 2 && q.includes(aName) ? 0 : 1
      const bMutual = typeof bName === 'string' && bName.length >= 2 && q.includes(bName) ? 0 : 1
      return aMutual - bMutual
    }
    rels.sort(mutualFirst)
    for (const rel of rels.slice(0, 6)) {
      if (relCount >= 6) break
      if (!rel || !rel.to) continue
      const rid = 'rel-' + c.id + '-' + rel.to
      const other = nameOf(rel.to)
      const label = rel.label || rel.type || ''
      const text = other
        ? (c.name || c.id) + ' ↔ ' + other + (label ? '：' + label : '')
        : ''
      if (!text) continue
      push(rid, 'relation', '', text)
      relCount += 1
    }
  }

  // ① 全库检索：命中各类实体
  // P6：searchAll 用整句子串匹配，「关羽和孙悟空谁更厉害」这类跨书对比问法
  // 命中不了。先按连接词/标点拆成片段，逐片段检索；整句检索仍优先（结果排前）。
  const parts = [q]
  const split = q.split(/[和与跟及、，,。？?！!\s]+/).map((x) => x.trim()).filter((x) => x.length >= 2)
  for (const x of split) if (!parts.includes(x)) parts.push(x)
  try {
    const b = engine.bundle()
    const nameOf = (id) => {
      const c = (b.characters || []).find((x) => x.id === id)
      return c ? (c.name || id) : id
    }
    const seenHits = new Set()
    for (const part of parts) {
      if (sink.out.length >= sink.limit) break
      const r = engine.searchAny(part, {})
      for (const g of (r.groups || [])) {
        for (const x of (g.list || []).slice(0, 4)) {
          if (seenHits.has(x.id)) continue
          seenHits.add(x.id)
          // 人物给足深度（summary+details）；其它类别维持原取值顺序
          const text = (g.kind === 'character' && x.details)
            ? [x.summary, x.details].filter(Boolean).join(' ')
            : (x.summary || x.definition || x.desc || x.title || x.name || x.term || '')
          push(x.id, g.kind, x.chapter || x.year || '', text)
          // 命中人物 → 附带关系边
          if (g.kind === 'character') {
            const full = (b.characters || []).find((c) => c.id === x.id)
            if (full) pushRelations(full, nameOf)
          }
        }
      }
      for (const c of (r.characters || []).slice(0, 4)) {
        if (seenHits.has(c.id)) continue
        seenHits.add(c.id)
        push(c.id, 'character', '', charText(c))
        const full = (b.characters || []).find((x) => x.id === c.id)
        if (full) pushRelations(full, nameOf)
      }
    }
  } catch { /* 检索失败不阻断问答，用其它来源 */ }

  // ①b 反向匹配（P6）：中文问句无空格，「孙悟空谁更厉害」这类复合问法
  // 用「实体名 ⊂ 问题」反查，而不是「问题 ⊂ 实体名」（searchAll 的方向）。
  // 只对 ≥2 字的名字反查，避免「一/人」等虚词误命中。
  // 任务1：人物命中时用 summary+details，并附 relations。
  try {
    const b = engine.bundle()
    const nameOf = (id) => {
      const c = (b.characters || []).find((x) => x.id === id)
      return c ? (c.name || id) : id
    }
    const pools = [
      ['character', b.characters || [], 'name', 'alias'],
      ['place', b.places || [], 'name', null],
      ['artifact', b.artifacts || [], 'name', null],
      ['glossary', b.glossary || [], 'term', null],
    ]
    for (const [kind, list, nameKey, aliasKey] of pools) {
      for (const item of list) {
        if (sink.out.length >= sink.limit) break
        const names = [item[nameKey], ...(Array.isArray(item[aliasKey]) ? item[aliasKey] : [])]
          .filter((x) => typeof x === 'string' && x.length >= 2)
        if (!names.some((nm) => q.includes(nm))) continue
        const text = kind === 'character' ? charText(item) : (item.summary || item.definition || '')
        push(item.id, kind, '', text)
        if (kind === 'character') pushRelations(item, nameOf)
      }
    }
  } catch { /* 反向匹配失败不影响其它来源 */ }

  // ②b 高价值素材池（2026-12-16 任务2）：events / differences / quotes。
  // 此前这三个池完全不在检索范围——实测「赤壁之战的经过」只命中 1 条地名
  // summary，而 chibi-battle 的 desc 里有全书最好的史源对照素材，却进不了
  // AI 的 context。匹配语义与反向匹配一致：问题里出现完整 title/topic/text
  // 才命中（机械可判，不做模糊匹配）。
  try {
    const b = engine.bundle()
    // 事件：desc 含史源对照，是最有价值的素材
    for (const ev of (b.events || [])) {
      if (sink.out.length >= sink.limit) break
      const title = ev.title || ''
      if (typeof title !== 'string' || title.length < 2 || !q.includes(title)) continue
      push(ev.id, 'event', ev.year || '', ev.desc || title)
    }
    // 史源差异：本插件核心卖点，labelA/versionA + labelB/versionB
    for (const d of (b.differences || [])) {
      if (sink.out.length >= sink.limit) break
      const topic = d.topic || ''
      if (typeof topic !== 'string' || topic.length < 2 || !q.includes(topic)) continue
      const text = [
        d.labelA ? d.labelA + '：' + (d.versionA || '') : '',
        d.labelB ? d.labelB + '：' + (d.versionB || '') : '',
      ].filter(Boolean).join(' ‖ ')
      push(d.id, 'difference', '', (topic ? topic + ' —— ' : '') + (text || d.impact || ''))
    }
    // 名句：原文直引
    for (const qt of (b.quotes || [])) {
      if (sink.out.length >= sink.limit) break
      const text = qt.text || ''
      if (typeof text !== 'string' || text.length < 4 || !q.includes(text)) continue
      push(qt.id, 'quote', '', text + (qt.speaker && qt.speaker !== 'narrator' ? '（' + nameOf(qt.speaker) + '）' : ''))
    }
  } catch { /* 高价值池失败不影响其它来源 */ }

  // ③ 原文段落（2026-12-16 任务3 修复）：此前用 q.includes(eid) 匹配英文 id，
  //   中文问题永远不命中——passages 这个 P5 核心卖点在 AI 问答里是死代码。
  //   改为两级匹配：
  //   a) 段落 entities 的「中文名/别名」出现在问题里（id→名称经 bundle 映射）；
  //   b) 段落原文包含问题里的 ≥2 字分词（保留原语义并增强）。
  try {
    const b = engine.bundle()
    // id → [中文名, ...别名] 映射（人物/地点/器物通用）
    const nameIndex = new Map()
    for (const c of (b.characters || [])) nameIndex.set(c.id, [c.name, ...(c.alias || [])].filter(Boolean))
    for (const p of (b.places || [])) if (!nameIndex.has(p.id)) nameIndex.set(p.id, [p.name].filter(Boolean))
    for (const a of (b.artifacts || [])) if (!nameIndex.has(a.id)) nameIndex.set(a.id, [a.name].filter(Boolean))
    const passages = engine.passages({}) || []
    const kwParts = parts.slice(1) // 除整句外的分词（≥2 字）
    for (const p of passages) {
      if (sink.out.length >= sink.limit) break
      // a) 实体名称匹配：段落关联的实体，其中文名出现在问题里
      const byEntity = (p.entities || []).some((eid) => {
        const names = nameIndex.get(eid) || []
        return names.some((nm) => typeof nm === 'string' && nm.length >= 2 && q.includes(nm))
      })
      // b) 原文包含问题分词（≥4 字，避免「之战」这类通用词误命中太多段落）
      const byText = kwParts.some((kw) => kw.length >= 4 && (p.text || '').includes(kw))
      if (byEntity || byText) push(p.id, 'passage', p.chapter, p.text)
    }
  } catch { /* 同上 */ }
}

/**
 * P4 原始：单书检索（保留给工具/兼容路径）。
 */
function collectSources(engine, question) {
  const q = String(question || '').trim()
  const out = []
  const seen = new Set()
  const sink = {
    out, seen, limit: 12,
    push: (id, kind, where, text) => {
      if (!id || seen.has(id) || !text || out.length >= sink.limit) return
      seen.add(id)
      out.push({ id, kind, ...(where ? { chapter: where } : {}), text: String(text).slice(0, 800) })
    },
  }
  collectFromEngine(engine, q, sink)
  // 兜底已删除（P4-d）：无相关片段就返回空，askOnce 报 no-context。
  return out.slice(0, 12)
}

/**
 * P6 跨书检索：遍历插件内全部 ready 作品，片段带 bookTitle 标注出处。
 * 每本书取前 4 条，上限 12；当前书优先（先检索它，占满就不再查其他书）。
 * @param {object} engine 当前书的引擎（优先检索）
 * @param {string} question 问题
 * @returns {Promise<{out:Array, books:Array, failed:Array}>}
 */
async function collectSourcesAll(engine, question) {
  const q = String(question || '').trim()
  const books = []
  const failed = []
  const LIMIT = 12
  const PER_BOOK = 4
  const globalSeen = new Set()

  // 每本书独立配额：绝不让当前书占满 12 条而把其他书挤出去
  // （实测「关羽和孙悟空谁更厉害」若当前书优先填满，西游记片段一条都进不来，
  //  跨书对比就退化成单书问答）。
  const collectOne = (eng, title) => {
    const local = []
    const sink = {
      out: local,
      seen: new Set(),
      limit: PER_BOOK,
      push: (id, kind, where, text) => {
        if (!id || !text || globalSeen.has(id) || sink.seen.has(id) || local.length >= PER_BOOK) return
        sink.seen.add(id)
        local.push({ id, kind, ...(where ? { chapter: where } : {}), bookTitle: title, text: String(text).slice(0, 800) })
      },
    }
    collectFromEngine(eng, q, sink)
    for (const s of local) globalSeen.add(s.id)
    return local
  }

  const current = collectOne(engine, getBookName(engine.workId))
  const others = BOOKS.filter((b) => b.status === 'ready' && b.id !== engine.workId)
  const rest = await Promise.all(others.map(async (b) => {
    try {
      const eng = await engineFor(b.id)
      if (!eng) { failed.push(b.id); return [] }
      const list = collectOne(eng, b.title)
      if (list.length) books.push(b.id)
      return list
    } catch { failed.push(b.id); return [] }
  }))

  // 交错合并：轮流从每本书取一条，保证多书对比时各书都在场
  const pools = [current, ...rest].filter((p) => p.length)
  const out = []
  for (let i = 0; out.length < LIMIT; i++) {
    let added = false
    for (const pool of pools) {
      if (i < pool.length) {
        out.push(pool[i]); added = true
        if (out.length >= LIMIT) break
      }
    }
    if (!added) break
  }
  return { out, books, failed }
}

/** 书名（从 catalog 查，未登记的回退 workId）。 */
function getBookName(workId) {
  const b = BOOKS.find((x) => x.id === workId)
  return (b && b.title) || workId || ''
}

/**
 * 解析「操作路由」里的 work 段：`/plugins/<id>/<op>` 或 `/plugins/<id>/<op>/<work>`。
 *
 * 路由形态是「静态 op 段 + 自由 work 段」，DSH 不做参数解析，
 * 所以 work 由 handler 自己从 pathname 切。
 *
 * @param {string} opPrefix 形如 `/plugins/<id>/ask`（**不带尾部斜杠**，与注册路径一致）
 * @returns {string | undefined} workId；无 work 段返回 undefined（用默认书）
 */
function workFromOpPath(req, opPrefix, fallbackPath) {
  let pathname
  try {
    pathname = new URL(req.url === undefined ? fallbackPath : req.url, 'http://localhost').pathname
  } catch {
    pathname = fallbackPath
  }
  // 允许 `<op>` 本身（无 work，走默认书）与 `<op>/<work>`
  if (pathname !== opPrefix && !pathname.startsWith(opPrefix + '/')) return undefined
  const rest = pathname.slice(opPrefix.length).replace(/^\//, '')
  const seg = rest.split('/')[0]
  return seg ? decodeURIComponent(seg) : undefined
}

/**
 * 访问检查（2026-12-16 DSH 0.3.0 适配）。
 *
 * DSH 0.2.2-rc.2 起 `connection.requestRejection` 已移除（升级指南
 * v0.2.2-rc.2/connection-page-peer：「Use `admit` instead of `requestRejection`」），
 * 且 `webServer.register` 现在接受 `auth: 'anonymous' | 'required' | 'deny'`
 * 并**默认 `required`**：宿主的 `webserver/authorize` 在 handler 之前完成认证，
 * 通过后把 `peer` 作为 handler 的第三个参数传入（源码
 * dsh-host-webserver/src/index.ts:784-794 `authorize()` + 637/724 行 deny 分支）。
 *
 * 因此 0.3.0 的正确做法是：**路由声明 `auth: 'required'`，认证交给宿主**，
 * 插件不再自己调 `requestRejection` / `admit`（再调 `admit` 是重复认证，
 * 每次会新建一个 Peer，无意义且有泄漏风险）。
 *
 * 本函数保留为「0.3.0 之前的旧 DSH 兼容层」：
 *   - 0.3.x：connection 没有 requestRejection，直接返回 undefined（宿主已准入）；
 *   - 0.2.x：有 requestRejection 时仍调用（老版本宿主不做路由级 auth）。
 */
function makeGuard(connection) {
  return function reject(req) {
    if (!connection || typeof connection.requestRejection !== 'function') return undefined
    try {
      return connection.requestRejection(req)
    } catch {
      return undefined // 检查本身出错不影响路由
    }
  }
}

/**
 * 通用响应包装：访问检查 + 方法检查 + 错误兜底。
 *
 * @param {string} label 日志用的路由名
 * @param {(req, res, params) => Promise<void>} body 业务逻辑
 * @param {(req) => any} reject 访问检查函数（**显式传入**，不用模块级变量——
 *   模块级可变状态在「同一进程装多个实例」时会互相污染，且污染是静默的）
 */
function wrapHandler(label, body, reject) {
  return async (req, res) => {
    // 访问检查在读取 body 之前（POST 尤其重要，否则未认证方仍能让 Host 缓冲载荷）
    const rejection = reject(req)
    if (rejection) {
      json(res, rejection.status ?? 403, { error: rejection.message ?? 'forbidden' })
      return
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      json(res, 405, { error: 'method not allowed' })
      return
    }
    try {
      await body(req, res, readQuery(req, BASE))
    } catch (error) {
      console.error(`[__PLUGIN_ID__] route ${label} failed:`, error)
      json(res, 500, { error: 'internal error' })
    }
  }
}

export function apply(ctx, config = {}) {
  // ── Agent 工具（恒定 10 个，全部接受可选 work）─────────────────
  ctx.inject(['tools'], (toolCtx) => {
    const register = (def, label) => toolCtx.effect(() => toolCtx.tools.register(def), label)

    /** 取引擎；失败时返回统一错误文案。 */
    const needEngine = async (work) => {
      const engine = await engineFor(work)
      if (engine) return { engine }
      return { text: work ? `没有这本书：${work}。可用：${BOOKS.map((b) => b.id).join('、')}` : '书架是空的。' }
    }

    register({
      name: '__PREFIX___search',
      description: '全库检索（人物 / 地点 / 宝物 / 术语 / 事件），可按类别与书名收窄。',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: '关键词' },
          kind: { type: 'string', enum: ['character', 'place', 'artifact', 'glossary', 'event'] },
          work: WORK_PROP,
          maxTier: { type: 'number', description: '遮蔽档位 1-3，省略为全部' },
        },
        required: ['query'],
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const r = got.engine.searchAny(args.query, { kind: args.kind, maxTier: args.maxTier })
        if (r.characters) {
          if (!r.characters.length) return { text: `没有找到「${args.query}」。` }
          return { text: r.characters.map((c) => `- ${c.name ?? c.id}`).join('\n') }
        }
        if (!r.groups?.length) return { text: `没有找到「${args.query}」。` }
        const lines = r.groups.map((g) => {
          const items = g.list.slice(0, 6).map((x) => x.name ?? x.term ?? x.title ?? x.id).join('、')
          return `- ${g.kind}：${items}${g.list.length > 6 ? ` …共 ${g.list.length}` : ''}`
        })
        return { text: lines.join('\n') }
      },
    }, 'search')

    // 2026-12-07 P2：原文段落锚点。
    // G8 要求「面板可见 ⇒ 对话可达」——加了 /passages 路由就必须有对应工具，
    // 否则门禁会报「engine.passages — 面板可见、对话不可达」。
    register({
      name: '__PREFIX___passages',
      description: '原文段落锚点：某个人物/实体在原著里从哪几段进入故事（直引，带章节）。不传 character 则列全部段落。',
      parameters: {
        type: 'object',
        properties: {
          character: { type: 'string', description: '人物 id 或姓名，例如 guan-yu / 关羽' },
          work: WORK_PROP,
          maxTier: { type: 'number', description: '遮蔽档位 1-3，省略为全部' },
        },
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const list = got.engine.passages({ character: args.character })
        if (!list.length) {
          return { text: args.character ? `没有找到与「${args.character}」相关的原文段落。` : '这本书还没有录入原文段落。' }
        }
        const lines = list.slice(0, 12).map((p) => {
          const body = String(p.text || '').slice(0, 80)
          const mark = p.verified === false ? '（未逐字核对）' : ''
          return `- ${p.chapter || ''}：${body}${body.length >= 80 ? '…' : ''}${mark}`
        })
        return { text: lines.join('\n') }
      },
    }, 'passages')

    register({
      name: '__PREFIX___detail',
      description: '任一实体的完整档案（人物 / 地点 / 宝物 / 术语 / 篇目 / 异兽）。',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          kind: { type: 'string', enum: ['character', 'place', 'artifact', 'glossary', 'entry', 'creature'] },
          work: WORK_PROP,
          maxTier: { type: 'number' },
        },
        required: ['query'],
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const r = got.engine.detailAny(args.query, { kind: args.kind ?? 'character', maxTier: args.maxTier })
        if (r.error) return { text: `没有找到「${args.query}」。` }
        const rec = r.character ?? r.place ?? r.artifact ?? r.glossary ?? r.entry ?? r.creature
        const label = rec.name ?? rec.term ?? rec.title ?? rec.id
        const body = rec.details ?? rec.desc ?? rec.definition ?? rec.summary ?? ''
        const rel = (r.relations ?? []).map((x) => `${x.name ?? x.to}（${x.label ?? x.type}）`).join('、')
        return { text: `# ${label}\n\n${body}${rel ? `\n\n关系：${rel}` : ''}` }
      },
    }, 'detail')

    // 2026-12-19 ADR-0058：gazetteer 范式的契约工具（G22 判 *_place）。
    // 此前 place 查询只能走 detail(kind='place')——G22 的 toolSuffixes 不认它，
    // advisory 汇总里挂着 G22×1。山海经开工时本工具自动生效（空书返回 not found 提示）。
    register({
      name: '__PREFIX___place',
      description: '地点/山川详情：按 id、名称或别名查一处地点（gazetteer 范式核心查询）。',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: '地点 id、名称或别名' },
          work: WORK_PROP,
          maxTier: { type: 'number' },
        },
        required: ['query'],
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const r = got.engine.detailAny(args.query, { kind: 'place', maxTier: args.maxTier })
        if (r.error) return { text: `没有找到地点「${args.query}」。` }
        const p = r.place
        const parts = [
          `# ${p.name ?? p.id}`,
          p.type ? `类型：${p.type}` : null,
          p.region ? `方位：${p.region}` : null,
          p.summary ?? '',
          p.desc ?? '',
        ].filter(Boolean)
        return { text: parts.join('\n') }
      },
    }, 'place')

    register({
      name: '__PREFIX___relation',
      description: '两位人物之间的最短关系路径，逐跳标注关系。',
      parameters: {
        type: 'object',
        properties: { from: { type: 'string' }, to: { type: 'string' }, work: WORK_PROP },
        required: ['from', 'to'],
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const r = got.engine.relationPath(args.from, args.to)
        if (r.error) return { text: `没有找到：${r.error}` }
        if (r.hops < 0) return { text: `${args.from} 与 ${args.to} 之间没有可达路径。` }
        // 用姓名呈现（id 对读者无意义）；relationPath 已在每一跳带回角色名
        const chain = r.path.map((p) => {
          const a = p.fromName ?? p.from
          const b = p.toName ?? p.to
          return `${a} → ${b}（${p.label ?? p.type}）`
        }).join('\n')
        return { text: `相距 ${r.hops} 跳：\n${chain}` }
      },
    }, 'relation')

    register({
      name: '__PREFIX___timeline',
      description: '按纪元 / 人物筛选事件时间线。',
      parameters: {
        type: 'object',
        properties: { era: { type: 'string' }, character: { type: 'string' }, work: WORK_PROP, maxTier: { type: 'number' } },
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const r = got.engine.timeline({ era: args.era, character: args.character, maxTier: args.maxTier })
        if (!r.events.length) return { text: '没有符合条件的事件。' }
        return { text: r.events.map((e) => `- ${e.year ?? ''} ${e.title ?? e.id}`).join('\n') }
      },
    }, 'timeline')

    register({
      name: '__PREFIX___graph',
      description: '关系图谱：全图统计、某人的邻居，或两人最短路径。',
      parameters: {
        type: 'object',
        properties: { focus: { type: 'string' }, from: { type: 'string' }, to: { type: 'string' }, work: WORK_PROP, maxTier: { type: 'number' } },
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        if (args.from && args.to) {
          const r = got.engine.relationPath(args.from, args.to)
          return { text: r.hops < 0 ? '无路径。' : `相距 ${r.hops} 跳。` }
        }
        if (args.focus) {
          const r = got.engine.neighbors(args.focus, { maxTier: args.maxTier })
          if (r.error) return { text: '没有找到这个人。' }
          return { text: r.neighbors.map((n) => `- ${n.character?.name ?? n.from}（${n.label ?? n.type}）`).join('\n') || '没有邻居。' }
        }
        const g = got.engine.buildGraph({ maxTier: args.maxTier })
        return { text: `节点 ${g.nodes.length}、关系边 ${g.edges.length}。` }
      },
    }, 'graph')

    register({
      name: '__PREFIX___levels',
      description: '按顺序列出关卡序列（任务链范式）。',
      parameters: { type: 'object', properties: { work: WORK_PROP } },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const list = got.engine.levels()
        if (!list.length) return { text: '本作品没有关卡序列。' }
        return { text: list.map((l) => `${l.order ?? '?'}. ${l.title ?? l.id}`).join('\n') }
      },
    }, 'levels')

    register({
      name: '__PREFIX___journey',
      description: '一个角色按顺序经历的事件（主导 / 在场）。',
      parameters: { type: 'object', properties: { name: { type: 'string' }, work: WORK_PROP }, required: ['name'] },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const r = got.engine.characterJourney(args.name)
        if (r.error) return { text: `没有找到「${args.name}」。` }
        if (!r.events.length) return { text: `${r.character.name} 没有登记事件。` }
        return { text: r.events.map((e) => `- [${e.role}] ${e.title ?? e.id}`).join('\n') }
      },
    }, 'journey')

    register({
      name: '__PREFIX___theme',
      description: '读某个议题的多方立场与开放讨论。',
      parameters: { type: 'object', properties: { topic: { type: 'string' }, work: WORK_PROP } },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const list = got.engine.themes()
        if (!list.length) return { text: '本作品没有登记议题。' }
        const hit = args.topic
          ? list.find((t) => (t.title ?? '').includes(args.topic) || (t.id ?? '') === args.topic)
          : list[0]
        if (!hit) return { text: `没有找到议题「${args.topic}」。` }
        const sides = (hit.sides ?? []).map((s) => `**${s.name}**：${s.view}`).join('\n\n')
        return { text: `# ${hit.title}\n\n${hit.question ?? ''}\n\n${sides}\n\n${hit.discussion ?? ''}` }
      },
    }, 'theme')

    // 剧情脉络 / 史源差异 / 分级说明 —— 面板有三个标签页，对话也要能问到
    register({
      name: '__PREFIX___meta',
      description: '剧情脉络、史源差异（底本 / 史书 / 续书 / 影视 / 游戏）、分级说明。',
      parameters: {
        type: 'object',
        properties: {
          section: { type: 'string', enum: ['plot', 'differences', 'tiers'] },
          work: WORK_PROP,
        },
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const section = args.section ?? 'plot'
        if (section === 'differences') {
          const list = got.engine.differences()
          if (!list.length) return { text: '本作品没有登记史源差异。' }
          return { text: list.map((d) => `- ${d.topic}：${d.versionA ?? ''} ↔ ${d.versionB ?? ''}`).join('\n') }
        }
        if (section === 'tiers') {
          const tiers = got.engine.tierSummary()
          return { text: tiers.map((x) => `- ${x.tier}: ${x.zh}`).join('\n') }
        }
        const list = got.engine.plot()
        if (!list.length) return { text: '本作品没有登记剧情脉络。' }
        return { text: list.map((p) => `## ${p.name}\n${(p.beats ?? []).map((b) => `- ${b.title}`).join('\n')}`).join('\n\n') }
      },
    }, 'meta')

    register({
      name: '__PREFIX___ask',
      description: '自由提问，答案来自同一套数据。',
      parameters: { type: 'object', properties: { question: { type: 'string' }, work: WORK_PROP }, required: ['question'] },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        return { text: got.engine.ask(args.question).text }
      },
    }, 'ask')

    register({
      name: '__PREFIX___quiz',
      description: '测验题：从已有数据确定性生成四选一题目（势力归属/术语释义/妖怪结局/史源对照），'
        + '每题附 evidence 依据。题目固定不随机，可复核。答完显示依据以检验理解，不是背诵。',
      parameters: {
        type: 'object',
        properties: {
          work: WORK_PROP,
          limit: { type: 'number', description: '每类题数，1-8，默认 4' },
        },
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const list = got.engine.quiz({ limit: args.limit })
        if (!list.length) return { text: '这本书的数据不足以生成测验题。' }
        const lines = []
        for (const q of list) {
          lines.push(q.question)
          for (const o of q.options) lines.push('  ' + (o.id === q.answerId ? '✓' : ' ') + ' ' + o.text.slice(0, 60))
          lines.push('  依据：' + q.evidence.slice(0, 120))
          lines.push('')
        }
        return { text: lines.join('\n').trim() }
      },
    }, 'quiz')

    register({
      name: '__PREFIX___guides',
      description: '阅读路径（导读）。每条路径是一种有立场的读法，每步的 why 说明「为什么读这一段」。'
        + '每本已就绪的书各收录若干条，立场为人民史观：'
        + '看谁在劳动、谁承担代价、这套秩序靠谁维持。'
        + '数据是手写策展，不是算法生成。',
      parameters: {
        type: 'object',
        properties: { work: WORK_PROP },
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const list = got.engine.paths({})
        if (!list.length) return { text: '这本书还没有阅读路径。' }
        const lines = []
        for (const p of list) {
          lines.push(`${p.icon} ${p.name}${p.nameEn ? ' / ' + p.nameEn : ''}`)
          if (p.blurb) lines.push('  ' + p.blurb)
          for (const st of p.steps) {
            lines.push(`  ${st.index}. ${st.title}（${st.cast} 人 / ${st.eventCount} 事件）`)
            if (st.why) lines.push('     ' + st.why)
          }
          lines.push('')
        }
        return { text: lines.join('\n').trim() }
      },
    }, 'guides')

    register({
      name: '__PREFIX___compute',
      description: '对已整理数据做量化分析：关系网络中心性（度/介数）、图谱指标（密度/直径/连通分量）、'
        + '阵营内跨边占比、史源构成与 edition 覆盖率、未核清单、关卡序列与目标缺口、内容密度。'
        + '结果是描述统计，每项都带范围声明与样本量。',
      parameters: {
        type: 'object',
        properties: {
          work: WORK_PROP,
          target: { type: 'number', description: '目标关卡数（如西游记 81 难），用于计算完成度与缺口。省略则不计算。' },
        },
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const r = got.engine.compute({ target: args.target })
        const lines = []
        lines.push(`【${got.engine.workId}】${r.centrality.scope}`)
        lines.push('')
        lines.push('关系中心性（度数 / 介数）：')
        // 介数用全量表按 id 查：度中心性前几名不一定是介数前几名，
        // 只在前 8 里 find 会漏（关羽度 4 但介数排名靠后，曾显示为「—」）
        for (const d of r.centrality.degree.slice(0, 6)) {
          const b = r.centrality.betweennessAll[d.id]
          lines.push(`  ${d.name}  度 ${d.degree}  介数 ${b === undefined ? '—' : b.toFixed(1)}`)
        }
        const g = r.graph.value
        lines.push('')
        lines.push(`图谱：${g.n} 节点 / ${g.edges} 边，密度 ${g.density.toFixed(3)}，`
          + `平均路径 ${g.avgPath === null ? '—' : g.avgPath.toFixed(2)}，直径 ${g.diameter ?? '—'}，`
          + `连通分量 ${g.components}`)
        lines.push(`阵营边：内 ${r.factions.inner} / 跨 ${r.factions.cross}（内占比 ${(r.factions.innerRatio * 100).toFixed(0)}%）`)
        lines.push('')
        lines.push(`史源：canon 覆盖 ${(r.canon.canonCoverage * 100).toFixed(0)}%，`
          + `edition 覆盖 ${(r.canon.editionCoverage * 100).toFixed(0)}%`)
        lines.push(`核对：${r.verify.verified}/${r.verify.total}（${(r.verify.rate * 100).toFixed(0)}%），未核 ${r.verify.unverified.length} 条`)
        if (r.levels.count) {
          lines.push('')
          lines.push(`关卡：${r.levels.count}${r.levels.target ? '/' + r.levels.target : ''} 关`
            + (r.levels.gap !== null ? `，缺口 ${r.levels.gap}` : '')
            + (r.levels.completion !== null ? `，完成度 ${(r.levels.completion * 100).toFixed(0)}%` : ''))
        }
        // 妖怪结局（ADR-0015）。样本量必须随数字出现 ——
        // 24 个妖魔的 72.7% 不能表述成「西游妖怪的普遍规律」。
        if (r.demons && r.demons.n) {
          const d = r.demons
          lines.push('')
          lines.push(`妖怪结局（${d.scope}，分母 ${d.denominator}，不含「原著未明写」）`)
          for (const k of ['slain', 'taken', 'converted', 'escaped', 'unknown']) {
            if (d.tally[k]) lines.push(`  ${d.labels[k]}：${d.tally[k]}`)
          }
          lines.push(`  存活率 ${d.survivalRate === null ? '算不出来（分母为 0）' : (d.survivalRate * 100).toFixed(1) + '%'}`
            + `（存活 ${d.survived}/${d.denominator}）`)
          if (d.levels.coverage !== null) {
            lines.push(`  关卡关联：${d.levels.withDemons}/${d.levels.total} 难挂了妖怪`
              + `（${(d.levels.coverage * 100).toFixed(0)}%）`)
          }
          if (d.notInAnyLevel.length) {
            lines.push(`  ⚠ ${d.notInAnyLevel.length} 个妖怪有结局但未关联到任何关卡`
              + '（多为关卡尚未做到该回目，不是它们没出场）')
          }
          lines.push(`  ⚠ ${d.caveat}`)
        }

        // ── T7 扩展（2026-12-03）──
        // 势力演化 / 连接强度 / 活跃跨度 / 史源分歧。
        // 前三项依赖可解析为纪年的 year；西游用回目，会显式说明「无法计算」，
        // 而不是算出一条假时间轴。
        const ft = r.factionTimeline
        if (ft) {
          lines.push('')
          if (ft.years && ft.years.length) {
            lines.push(`势力规模演化（${ft.scope}，${ft.span.min}–${ft.span.max}）`)
            for (const s of ft.series) {
              lines.push(`  ${s.faction}  总 ${s.total} 人  峰值 ${s.peak}  活跃 ${s.firstYear ?? '—'}–${s.lastYear ?? '—'}`)
            }
            lines.push(`  ⚠ ${ft.note}`)
            if (ft.undated) lines.push(`  ⚠ 另有 ${ft.undated} 个事件无纪年，未计入`)
          } else {
            lines.push(`势力规模演化：无法计算（${ft.note}）`)
          }
        }

        const fm = r.factionMatrix
        if (fm && fm.factions.length) {
          lines.push('')
          lines.push(`势力连接强度（密度，${fm.scope}）`)
          const ids = fm.factions.map((f) => f.id)
          lines.push('        ' + ids.map((x) => x.slice(0, 6).padStart(7)).join(''))
          for (const row of fm.matrix) {
            const cells = row.cells.map((c) => c.density.toFixed(3).padStart(7)).join('')
            lines.push('  ' + row.faction.slice(0, 6).padEnd(6) + cells)
          }
          lines.push(`  ⚠ ${fm.note}`)
        }

        const cs = r.characterSpans
        if (cs) {
          lines.push('')
          if (cs.list && cs.list.length) {
            lines.push(`人物活跃跨度（${cs.scope}，平均 ${cs.avgSpan.toFixed(1)} 年）`)
            for (const x of cs.list.slice(0, 8)) {
              lines.push(`  ${x.name}  ${x.first}–${x.last}  跨度 ${x.span} 年  出场 ${x.count} 次`)
            }
            lines.push(`  ⚠ ${cs.note}`)
          } else {
            lines.push(`人物活跃跨度：无法计算（${cs.note}）`)
          }
        }

        const cd = r.canonDivergence
        if (cd && cd.n) {
          lines.push('')
          lines.push(`史源分歧（${cd.scope}，多 canon ${cd.multiCanon} 条 / ${(cd.multiCanonRatio * 100).toFixed(1)}%）`)
          for (const k of cd.perKind) {
            if (!k.multi) continue
            lines.push(`  ${k.kind}：${k.multi}/${k.total} 条同时属于多类史源`)
          }
          if (cd.crossCheck.count) {
            lines.push(`  演义 vs 史书对照：${cd.crossCheck.count} 条`)
          }
          lines.push(`  ⚠ ${cd.note}`)
        }

        return { text: lines.join('\n') }
      },
    }, 'compute')

    register({
      name: '__PREFIX___faction',
      description: '某势力的全景：成员、跨势力关系（外向/内向边）、参与事件、活跃年份跨度与纪元。'
        + '不传 id 时返回全部势力的总览（含成员数与空势力标记）。',
      parameters: {
        type: 'object',
        properties: {
          work: WORK_PROP,
          faction: { type: 'string', description: '势力 id 或中文名，如 shu / 蜀汉 / 曹魏。省略则返回总览。' },
        },
      },
      output: textOutput,
      async execute(args) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }

        const key = args.faction
        if (!key) {
          const ov = got.engine.factionOverview()
          const lines = [`【${got.engine.workId}】共 ${ov.total} 个势力`]
          for (const f of ov.factions) {
            lines.push(`  ${f.name}（${f.id}）成员 ${f.memberCount}${f.isEmpty ? '  ⚠ 空势力（登记了但无成员）' : ''}`)
          }
          if (ov.empty.length) lines.push(`\n⚠ 空势力：${ov.empty.join('、')} —— 这是数据缺口，不是「该势力不重要」`)
          if (ov.unregistered.length) lines.push(`⚠ 人物引用了未登记的 faction：${ov.unregistered.join('、')}`)
          return { text: lines.join('\n') }
        }

        const d = got.engine.factionDetail(key)
        if (d.error) return { text: `没有找到势力「${key}」。` }

        const lines = [`【${d.faction.name}】${d.faction.desc ?? ''}`]
        lines.push(`成员 ${d.memberCount} 人：${d.members.map((m) => m.name).join('、') || '（无）'}`)
        if (d.span) lines.push(`活跃年份：${d.span.from}–${d.span.to}`)
        if (d.eras.length) lines.push(`涉及纪元：${d.eras.map((e) => `${e.name}(${e.range})`).join('、')}`)
        const all = [...d.outward, ...d.inbound]
        if (all.length) {
          lines.push('跨势力关系：')
          for (const g of all) {
            for (const e of g.edges) {
              lines.push(`  ${e.fromName} → ${e.toName}：${e.label ?? e.type ?? ''}`)
            }
          }
        }
        if (d.events.length) {
          lines.push(`参与事件 ${d.events.length} 个：`)
          for (const e of d.events.slice(0, 12)) lines.push(`  ${e.year ?? '?'} ${e.name}`)
        }
        return { text: lines.join('\n') }
      },
    }, 'faction')

    // 2026-12-07 P4：带原文出处的 AI 问答。
    // ⚠ 必须放在同一个 tools inject 块内——G8 按第一次 ctx.inject(['tools']) 切块。
    // ⚠ 工具名不被 G8 识别为「同源」解法；真正保证同源的是它与路由共用 askOnce/collectSources。
    register({
      name: '__PREFIX___ask_ai',
      description: '带原文出处的 AI 问答：先检索原文片段，再让模型基于这些片段作答，每条断言带 [来源: 片段id]。scope=all 可跨本插件全部作品检索（片段带书名）；scope=free 为 AI 自答（不检索片段、无出处，仅供理解参考）。',
      parameters: {
        type: 'object',
        properties: {
          question: { type: 'string', description: '要问的问题' },
          work: WORK_PROP,
          scope: { type: 'string', description: "可选 'book'（默认，仅当前书）、'all'（跨书检索）或 'free'（AI 自答，无原文出处）", enum: ['book', 'all', 'free'] },
          model: {
            type: 'object',
            description: '可选 {provider, model, reasoningEffort}；省略则用 DSH 当前默认模型',
            properties: {
              provider: { type: 'string' },
              model: { type: 'string' },
              reasoningEffort: { type: 'string', description: '可选思考强度档位（如 low/medium/high），具体值见 /models 的 reasoning.efforts' },
            },
          },
        },
        required: ['question'],
      },
      output: textOutput,
      async execute(args, exec) {
        const got = await needEngine(args.work)
        if (!got.engine) return { text: got.text }
        const resolved = resolveSelection({
          explicit: args.model,
          fromDefault: () => exec?.agent?.ctx?.get?.('agentDefaultModel')?.currentSelection?.(),
        })
        if (!resolved.ok) return { text: '没有可用的模型：请先在 DSH 设置里配置默认模型，或传入 model 参数。' }
        const llm = exec?.agent?.ctx?.llm
        if (!llm || typeof llm.stream !== 'function') return { text: 'llm 服务不可用。' }
        const scope = args.scope === 'all' ? 'all' : args.scope === 'free' ? 'free' : 'book'
        const gathered = scope === 'free'
          ? { out: [] }
          : scope === 'all'
            ? await collectSourcesAll(got.engine, args.question)
            : { out: collectSources(got.engine, args.question) }
        const sources = gathered.out
        if (scope !== 'free' && !sources.length) return { text: '这套数据里没有与问题相关的记录。' }
        const st0 = await aiStore.load()
        const prev = (st0.aiHistory || []).filter((x) => x.work === got.engine.workId).slice(-3)
        const r = await askOnce({
          question: args.question,
          bookTitle: got.engine.workId,
          sources,
          scope,
          selection: resolved,
          streamFn: (o) => llm.stream(o),
          history: prev.map((x) => ({ q: x.question, a: x.answer })),
        })
        if (!r.ok) return { text: '问答失败：' + r.reason + (r.detail ? '（' + r.detail + '）' : '') }
        try {
          await aiStore.update((st) => appendRecord(st, buildRecord({
            work: got.engine.workId,
            question: args.question,
            selection: resolved,
            citedIds: r.citedIds,
            sources: sources.slice(0, 6),
            answer: r.answer,
            engineVersion: AI_PLUGIN_VERSION,
            scope,
          })))
        } catch { /* 记录失败不影响回答 */ }
        // 思考过程附在工具文本末尾（Agent 可看到）；有才附，无则维持原输出形态。
        const thinkPart = r.reasoning
          ? '\n\n（模型思考过程：\n' + r.reasoning + '\n）'
          : ''
        return { text: r.answer + '\n\n（引用：' + (r.citedIds.join('、') || '无') + '）' + thinkPart }
      },
    }, 'ask-ai')
  })

  // ── 同源路由（恒定 18 条 + 1 条书架，全部带 work 段）──────────
  //
  // 形态：/<op>/<work>  例：/ask/xiyouji、/graph/sanguo
  //
  // 为什么不是 `/:work/<op>`：DSH 的 `WebRouteKind` 只有 'exact' | 'prefix'，
  // **不支持 `:param` 路径参数**，且重复的 (kind, path) 会抛异常。
  // 但「18 条静态 op 前缀 + work 由 handler 自己切」是合法的——
  // 18 条路径互不相同，路由总数恒定为 19（18 操作 + 1 书架），不随书数增长。
  ctx.inject(['webServer', 'connection'], (webCtx) => {
    const reject = makeGuard(webCtx.connection)

    // 2026-12-16 DSH 0.3.0：`webServer.register` 默认 auth 已是 'required'，
    // 这里显式声明，避免将来默认值变化时静默开放（升级指南
    // v0.2.2-rc.2/connection-page-peer：注册现在接受 auth: anonymous|required|deny）。
    const exact = (path, handler, label) => {
      webCtx.effect(
        () => webCtx.webServer.register({ kind: 'exact', path, handler, auth: 'required' }),
        label,
      )
    }
    const prefix = (path, handler, label) => {
      webCtx.effect(
        () => webCtx.webServer.register({ kind: 'prefix', path, handler, auth: 'required' }),
        label,
      )
    }

    // 书架本身不属于任何一本书
    exact(CATALOG_PATH, wrapHandler('catalog', async (req, res) => {
      if (req.method === 'HEAD') {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end()
        return
      }
      // 书架需要的不只是书名：卡片上要显示规模与更新时间。
      // 2026-12-03 加 stats / updatedAt。
      //
      // ⚠ 这里**故意不用 engineFor()**：那会为每本书建全量 Map 索引，
      //   2 本书是 2 套索引，50 本书就是 50 套 —— 而书架只需要几个长度。
      //   直接 loadBook() 读数组长度，开销可忽略。
      //
      // updatedAt 取自 catalog.js 里**人工维护**的常量，不是文件 mtime。
      // 原因：mtime 在 git checkout / 重新 clone / 打包后会变成当前时间，
      // 于是所有书都显示「刚更新」——比没有更新提示更糟。
      // 宁可要一个需要手动维护但不说谎的日期。
      const books = await Promise.all(BOOKS.map(async (b) => {
        // 占位书没有 data/<id>/，跳过加载：省一次注定失败的动态 import，
        // 也避免把 ERR_MODULE_NOT_FOUND 当成「数据坏了」记录。
        if (b.status === 'planned') {
          return {
            id: b.id,
            title: b.title,
            titleEn: b.titleEn,
            dynasty: b.dynasty,
            paradigm: b.paradigm,
            blurb: b.blurb,
            cover: b.cover ?? '',
            status: 'planned',
            plannedFocus: b.plannedFocus ?? '',
            stats: null,
            updatedAt: null,
            updateNote: '',
          }
        }
        let stats = null
        try {
          const data = await loadBook(b.id)
          if (data) {
            stats = {
              characters: (data.CHARACTERS || []).length,
              relations: (data.CHARACTERS || []).reduce((n, c) => n + (c.relations?.length ?? 0), 0),
              events: (data.EVENTS || []).length,
              places: (data.PLACES || []).length,
              artifacts: (data.ARTIFACTS || []).length,
              glossary: (data.GLOSSARY || []).length,
              quotes: (data.QUOTES || []).length,
              levels: (data.LEVELS || []).length,
              differences: (data.DIFFERENCES || []).length,
    passages: (data.PASSAGES || []).length,
              themes: (data.THEMES || []).length,
              factions: (data.FACTIONS || []).length,
            }
          }
        } catch {
          // 单本书的数据坏了不能让整个书架打不开
          stats = null
        }
        return {
          id: b.id,
          title: b.title,
          titleEn: b.titleEn,
          dynasty: b.dynasty,
          paradigm: b.paradigm,
          blurb: b.blurb,
          cover: b.cover ?? '',
          stats,
          updatedAt: b.updatedAt ?? null,
          updateNote: b.updateNote ?? '',
          status: b.status ?? 'ready',
          plannedFocus: b.plannedFocus ?? '',
        }
      }))
      json(res, 200, { books, defaultWork: DEFAULT_BOOK_ID })
    }, reject), 'catalog')

    // 18 条操作路由：一条一个 op，路径静态，work 在路径第二段
    for (const [op, compute] of Object.entries(OPS)) {
      const path = opPath(op)
      prefix(path, wrapHandler(op, async (req, res, params) => {
        const workId = workFromOpPath(req, path, BASE)
        const engine = await engineFor(workId)
        if (!engine) {
          json(res, 404, { error: 'unknown work', work: workId ?? null })
          return
        }
        const result = await compute(engine, params)
        if (req.method === 'HEAD') {
          res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
          res.end()
          return
        }
        json(res, 200, result)
      }, reject), 'op-' + op)
    }

    // ── 2026-12-07 P4：AI 问答路由（GET/POST 同注册内分支）─────────
    // ⚠ WebRoute 没有 method 字段；同一路径的 GET/POST 必须在一个注册内分派。
    // ⚠ 不要走 wrapHandler——它只放行 GET/HEAD，POST 会 405。
    const wrapJson = (label, body) => async (req, res) => {
      const rejection = reject(req)
      if (rejection) { json(res, rejection.status ?? 403, { error: rejection.message ?? 'forbidden' }); return }
      const method = req.method || 'GET'
      let payload = null
      if (method === 'POST') {
        payload = await readJsonBody(req)
        if (payload === undefined) {
          json(res, 400, { error: 'invalid or empty JSON body' }); return
        }
      } else if (method !== 'GET' && method !== 'HEAD') {
        json(res, 405, { error: 'method not allowed' }); return
      }
      try {
        await body(req, res, { params: readQuery(req, BASE), payload, method })
      } catch (error) {
        json(res, 500, { error: 'internal error: ' + String(error?.message || error).slice(0, 200) })
      }
    }

    /** 可用模型清单（面板模型选择器用）。 */
    prefix(MODELS_PATH, wrapJson('models', async (req, res, { method }) => {
      if (method === 'HEAD') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(); return }
      const result = await listModels(webCtx)
      json(res, 200, result)
    }), 'models')

    /** 模型选择与当前回答持久化：GET 读 / POST 写（不改 DSH 全局默认）。 */
    prefix(AI_STATE_PATH, wrapJson('ai-state', async (req, res, { payload, method }) => {
      if (method === 'HEAD') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(); return }
      if (method === 'POST') {
        // 三种写：{ model }（模型选择）/ { aiCurrent }（草稿，P4-d）/ { aiScope }（检索范围，P6）
        // 允许一次同时写多种（客户端分次调用，路由不设限）。
        const patch = {}
        const m = payload && payload.model
        if (m !== undefined) {
          if (!m || typeof m.provider !== 'string' || typeof m.model !== 'string') {
            json(res, 400, { error: 'model must be {provider, model}' }); return
          }
          const clean = { provider: m.provider.trim(), model: m.model.trim() }
          if (!clean.provider || !clean.model) { json(res, 400, { error: 'empty provider/model' }); return }
          patch.aiModel = clean
        }
        const cur = payload && payload.aiCurrent
        if (cur !== undefined) {
          if (!cur || typeof cur !== 'object' || Array.isArray(cur)) {
            json(res, 400, { error: 'aiCurrent must be object' }); return
          }
          patch.aiCurrent = cur
        }
        const scope = payload && payload.aiScope
        if (scope !== undefined) {
          if (scope !== 'book' && scope !== 'all' && scope !== 'free') {
            json(res, 400, { error: 'aiScope must be book|all|free' }); return
          }
          patch.aiScope = scope
        }
        if (!Object.keys(patch).length) { json(res, 400, { error: 'nothing to write (need model/aiCurrent/aiScope)' }); return }
        const st = await aiStore.update((s) => ({ ...s, ...patch }))
        json(res, 200, { ok: true, model: st.aiModel || null, aiCurrent: st.aiCurrent || null, aiScope: st.aiScope || 'book' })
        return
      }
      const st = await aiStore.load()
      json(res, 200, { model: st.aiModel || null, aiCurrent: st.aiCurrent || null, aiScope: st.aiScope || 'book' })
    }), 'ai-state')

    /** AI 问答：GET（query 参数）/ POST（JSON body）都支持。 */
    prefix(ASK_AI_PATH, wrapJson('ask-ai', async (req, res, { params, payload, method }) => {
      if (method === 'HEAD') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(); return }
      const workId = workFromOpPath(req, ASK_AI_PATH, BASE)
      const engine = await engineFor(workId)
      if (!engine) { json(res, 404, { error: 'unknown work', work: workId ?? null }); return }
      const input = method === 'POST' ? (payload || {}) : {
        question: params.get('question'), scope: params.get('scope'),
      }
      const scope = input.scope === 'all' ? 'all' : input.scope === 'free' ? 'free' : 'book'
      const resolved = resolveSelection({
        explicit: input.model || (await aiStore.load()).aiModel,
        fromDefault: () => webCtx.get?.('agentDefaultModel')?.currentSelection?.(),
      })
      if (!resolved.ok) { json(res, 503, { ok: false, reason: resolved.reason }); return }
      const llm = webCtx.get?.('llm')
      if (!llm || typeof llm.stream !== 'function') {
        json(res, 503, { ok: false, reason: 'llm-service-missing' }); return
      }
      // free 模式（2026-12-16）：不检索片段、不因无片段拒答——AI 凭自身知识回答。
      const gathered = scope === 'free'
        ? { out: [], books: [], failed: [] }
        : scope === 'all'
          ? await collectSourcesAll(engine, input.question)
          : { out: collectSources(engine, input.question), books: [], failed: [] }
      const sources = gathered.out
      if (scope !== 'free' && !sources.length) {
        json(res, 200, { ok: false, reason: 'no-context', detail: '这套数据里没有与问题相关的记录' }); return
      }
      const st0 = await aiStore.load()
      const prev = (st0.aiHistory || []).filter((x) => x.work === engine.workId).slice(-3)
      const r = await askOnce({
        question: input.question, bookTitle: engine.workId, sources, scope,
        selection: resolved, streamFn: (o) => llm.stream(o),
        history: prev.map((x) => ({ q: x.question, a: x.answer })),
      })
      if (!r.ok) { json(res, 400, { ok: false, ...r }); return }
      try {
        await aiStore.update((st) => appendRecord(st, buildRecord({
          work: engine.workId, question: input.question, selection: resolved,
          citedIds: r.citedIds, sources: sources.slice(0, 6),
          answer: r.answer, engineVersion: AI_PLUGIN_VERSION, scope,
        })))
      } catch { /* 记录失败不影响回答 */ }
      const stNow = await aiStore.load()
      json(res, 200, {
        ok: true, answer: r.answer, citedIds: r.citedIds,
        questionHash: questionHash(engine.workId, input.question),
        usage: r.usage ?? null, scope,
        // 思考过程只随本次响应返回，不写进 aiHistory（避免记录膨胀）——
        // 历史条目回看时没有 reasoning，面板会隐藏思考面板。
        reasoning: r.reasoning || '',
        searchedBooks: gathered.books, failedBooks: gathered.failed,
        turn: ((stNow.aiHistory || []).filter((x) => x.work === engine.workId).length) + 1,
        provider: resolved.provider, model: resolved.model,
        sources: sources.slice(0, 6).map((x) => ({ id: x.id, kind: x.kind, chapter: x.chapter || '', bookTitle: x.bookTitle || '', preview: x.text.slice(0, 80) })),
      })
    }), 'ask-ai')

    /** 历史列表（新→旧）。2026-12-16：无 work 段时不再返回全部书（跨书泄漏）。 */
    prefix(AI_HISTORY_PATH, wrapJson('ai-history', async (req, res, { params, method }) => {
      if (method === 'HEAD') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(); return }
      const raw = workFromOpPath(req, AI_HISTORY_PATH, BASE)
      // 未指定 work 时回退到默认书（与其它路由 resolveWorkId 语义一致），
      // 不再把全部书的历史混在一起返回——实测此前 /ai-history 返回 sanguo+xiyouji 混合。
      const workId = raw || resolveWorkId('')
      if (!workId) { json(res, 404, { error: 'unknown work', work: raw ?? null }); return }
      const all = await aiStore.load()
      const items = listHistory(all, {
        work: workId,
        model: params.get('model') || undefined,
        limit: Number(params.get('limit')) || 20,
      })
      json(res, 200, { ok: true, work: workId, total: (all.aiHistory || []).length, items })
    }), 'ai-history')

    /**
     * 历史删除（2026-12-16，用户要求）：POST { id } 删单条 / { clear: true } 清空本书。
     *
     * 为什么不是 HTTP DELETE：DSH 的 WebRoute 只有 exact|prefix、无 method 字段
     * （GET/POST 分派在 handler 内），与现有 wrapJson POST 模式保持一致。
     *
     * 删除语义：
     *   - 只删当前 work 的记录（跨书删除禁止——与 ADR-0048 的隔离语义一致）；
     *   - 单条删除时同步清 aiCurrent[work]（若其 questionHash 与被删记录相同），
     *     避免「删了历史但右栏还挂着同一条」；
     *   - clear 只清本书（100 条 FIFO 之外用户唯一可控的清理手段）。
     */
    prefix(AI_HISTORY_DELETE_PATH, wrapJson('ai-history-delete', async (req, res, { payload, method }) => {
      if (method === 'HEAD') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(); return }
      const raw = workFromOpPath(req, AI_HISTORY_DELETE_PATH, BASE)
      const workId = raw || resolveWorkId('')
      if (!workId) { json(res, 404, { error: 'unknown work', work: raw ?? null }); return }
      if (method !== 'POST') { json(res, 405, { error: 'method not allowed' }); return }
      const id = payload && typeof payload.id === 'string' ? payload.id : ''
      const clear = payload && payload.clear === true
      if (!id && !clear) { json(res, 400, { error: 'need id or clear:true' }); return }
      const st = await aiStore.update((s) => {
        const history = Array.isArray(s.aiHistory) ? s.aiHistory : []
        // 删除目标记录（用于判断 aiCurrent 是否要连带清）
        const target = id ? history.find((x) => x.work === workId && x.id === id) : null
        const nextHistory = clear
          ? history.filter((x) => x.work !== workId)
          : (id ? history.filter((x) => !(x.work === workId && x.id === id)) : history)
        const next = { ...s, aiHistory: nextHistory }
        // aiCurrent 同步清理：被删/被清的记录若是当前草稿，一并清掉
        const cur = s.aiCurrent && s.aiCurrent[workId]
        if (cur && (clear || (target && cur.questionHash === target.questionHash))) {
          const nextCur = { ...s.aiCurrent }
          delete nextCur[workId]
          next.aiCurrent = nextCur
        }
        return next
      })
      const remaining = (st.aiHistory || []).filter((x) => x.work === workId).length
      json(res, 200, { ok: true, work: workId, cleared: !!clear, removed: id || null, remaining })
    }), 'ai-history-delete')

    /** 跨模型对比：?hash=<questionHash>。2026-12-16：按 work 限定范围，防止跨书串。 */
    prefix(AI_COMPARE_PATH, wrapJson('ai-compare', async (req, res, { params, method }) => {
      if (method === 'HEAD') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(); return }
      const raw = workFromOpPath(req, AI_COMPARE_PATH, BASE)
      // 无 work 段时回退默认书（同 /ai-history）：否则 work='' 会让 compareHistory
      // 跳过 work 过滤，变成「任意 hash 都能查到任意书的记录」（审核实测发现的漏洞）。
      const workId = raw || resolveWorkId('')
      if (!workId) { json(res, 404, { error: 'unknown work', work: raw ?? null }); return }
      const hash = params.get('hash')
      if (!hash || !/^[0-9a-f]{16}$/.test(hash)) { json(res, 400, { error: 'hash must be 16 hex chars' }); return }
      const result = compareHistory(await aiStore.load(), hash, { work: workId })
      json(res, 200, { ok: true, ...result })
    }), 'ai-compare')

    // 卸载时等 store 队列清空（观妄同款）
    webCtx.effect(() => aiStore.disposer, 'ai-store-disposer')
  })
}

/**
 * 工作区操作表：op 名 → 计算函数。
 *
 * 与 Agent 工具一一对应（G8 判定同源）：工具调 engine 的哪些入口，这里就调哪些。
 * 加一个操作只需在这里加一行，**路由注册自动跟随**（18 条静态 op 前缀）。
 *
 * ⚠ 参数名必须与工具 `parameters.properties` 一致。
 *   2026-12-02 实测抓到：工具用 `query`/`question`/`name`/`topic`/`focus`，
 *   而这里曾读 `q`/`id` —— 面板传 `?query=曹操` 全部落空，返回 `query: ""`。
 *   这是缺陷族「入口不一致」的第 7 次。修法不是改一处，而是**只认工具的参数名**，
 *   并用 `pick()` 做一次宽容读取（兼容旧链接的 `q`/`id`）。
 *
 * @param {URLSearchParams} p
 * @param {...string} names 依次尝试的参数名
 */
function pick(p, ...names) {
  for (const n of names) {
    const v = p.get(n)
    if (v !== null && v !== '') return v
  }
  return ''
}

// 2027-01-01 ADR-0063：HTTP /detail 支持按类别取详情（与 Agent 工具 classics_detail 的 kind enum 一致）。
// 白名单外的值或缺省一律回落 character，保持旧调用行为不变；面板与工具由此共用 engine.detailAny。
const DETAIL_KINDS = new Set(['character', 'place', 'artifact', 'glossary', 'entry', 'creature'])

const OPS = {
  bundle: (e, p) => e.bundle({ maxTier: p.get('maxTier') }),
  search: (e, p) => e.searchAny(pick(p, 'query', 'q'), { kind: 'character', maxTier: p.get('maxTier') }),
  'search-all': (e, p) => e.searchAny(pick(p, 'query', 'q'), { maxTier: p.get('maxTier') }),
  detail: (e, p) => {
    const k = p.get('kind')
    return e.detailAny(pick(p, 'query', 'id'), { kind: DETAIL_KINDS.has(k) ? k : 'character', maxTier: p.get('maxTier') })
  },
  place: (e, p) => e.detailAny(pick(p, 'query', 'id'), { kind: 'place', maxTier: p.get('maxTier') }),
  artifact: (e, p) => e.detailAny(pick(p, 'query', 'id'), { kind: 'artifact', maxTier: p.get('maxTier') }),
  glossary: (e, p) => e.detailAny(pick(p, 'query', 'id'), { kind: 'glossary', maxTier: p.get('maxTier') }),
  graph: (e, p) => {
    const focus = pick(p, 'focus')
    const from = pick(p, 'from')
    const to = pick(p, 'to')
    if (from && to) return e.relationPath(from, to)
    if (focus) return e.neighbors(focus, { maxTier: p.get('maxTier') })
    return e.buildGraph({ maxTier: p.get('maxTier') })
  },
  neighbors: (e, p) => e.neighbors(pick(p, 'focus', 'query', 'id'), { maxTier: p.get('maxTier') }),
  path: (e, p) => e.relationPath(pick(p, 'from'), pick(p, 'to')),
  timeline: (e, p) => e.timeline({
    era: pick(p, 'era') || undefined,
    character: pick(p, 'character') || undefined,
    maxTier: p.get('maxTier'),
  }),
  plot: (e) => ({ plots: e.plot({}) }),
  guides: (e, p) => ({ guides: e.paths({ maxTier: p.get('maxTier') }) }),
  quiz: (e, p) => ({ questions: e.quiz({ limit: p.get('limit') }) }),
  levels: (e) => ({ levels: e.levels() }),
  themes: (e) => ({ themes: e.themes() }),
  differences: (e) => ({ differences: e.differences() }),
  // 2026-12-07 P2：原文段落锚点
  passages: (e, p) => ({ passages: e.passages({ character: pick(p, 'character', 'entity', 'query', 'id') || undefined }) }),
  journey: (e, p) => e.characterJourney(pick(p, 'name', 'query', 'id')),
  tiers: (e) => ({ tiers: e.tierSummary() }),
  ask: (e, p) => ({ text: e.ask(pick(p, 'question', 'q')).text }),
  // 计算：对已整理数据做描述统计与图论量（推导而非检索，结果可复算）
  compute: (e, p) => {
    const t = p.get('target')
    return e.compute({ target: t ? Number(t) : undefined })
  },
  // 势力全景（faction-chronicle 范式的必需能力，G22 判）
  faction: (e, p) => e.factionDetail(pick(p, 'id', 'name', 'faction', 'query') || ''),
  factions: (e) => e.factionOverview(),
}
