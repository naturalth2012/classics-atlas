/**
 * 引擎：纯查询 + 图算法，无 I/O、无网络、无 await。
 *
 * Host 路由与 Agent 工具共用这一份实现，因此「面板显示 A、对话回答 B」在结构上不可能
 * （G8 判定同源）。
 *
 * 分层（见 README）：data → engine → index（Host）/ client（Client，经 HTTP 取数）
 *
 * ── 工厂化（2026-12-02，集合化改造第 1 步）──────────────────────────────
 *
 * 历史形态：本文件把 14 个数据数组**静态 import** 进来，模块级建一次 INDEX。
 * 后果是一个 engine 模块只能服务一本书，装 N 本就要 N 个模块、N 份索引常驻。
 *
 * 现在：`createEngine(data)` 接受一份数据集，返回绑定该数据集的全部查询函数。
 * 模块底部仍保留同名的「默认实例」导出（绑定 ./data/index.js），
 * 因此**既有调用方一行都不用改**，改造前后行为逐字节等价。
 *
 * 为什么不直接把默认导出删掉：index.js 与 selfcheck.mjs 都按名字调用；
 * 保留兼容层让「工厂化」与「多作品接线」成为两个独立可验证的步骤。
 */
import * as defaultData from './data/index.js'
import { maskRecord, maskList, normalizeTier, TIER_LABELS, MAX_TIER } from './spoiler.js'
import { computeAll } from './compute.js'

const norm = (s) => String(s ?? '').trim().toLowerCase()

/**
 * 问句归一：去掉句末标点与全角空格，供 ask() 的意图正则使用。
 *
 * 为什么单独一个函数：`norm` 被检索复用，不能去标点（「金铙」这类词本身可能含符号）。
 * 但 ask 的正则都是 `^(.+?)(?:是谁|的档案)$` 这种锚定到句末的形式，
 * 用户输入「孙悟空是谁？」带问号时永远匹配不上——2026-12-02 实测确认。
 */
const normQuestion = (s) =>
  String(s ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s\u3000]+/g, '')
    .replace(/[?？!！。.~～、,，;；:：]+$/g, '')

/**
 * 建一个绑定指定数据集的引擎。
 *
 * @param {object} data 数据集。键名与 ./data/index.js 的导出一致；
 *   缺失的键按空数组处理——这正是「三国没有 LEVELS、红楼没有 LEVELS」需要的形态。
 * @returns 22 个查询函数 + workId/paradigm 元信息。
 */
export function createEngine(data = {}) {
  const FACTIONS = data.FACTIONS ?? []
  const RELATION_TYPES = data.RELATION_TYPES ?? []
  const CHARACTERS = data.CHARACTERS ?? []
  const WORKS = data.WORKS ?? []
  const ERAS = data.ERAS ?? []
  const EVENTS = data.EVENTS ?? []
  const PLACES = data.PLACES ?? []
  const ARTIFACTS = data.ARTIFACTS ?? []
  // 2026-12-19 ADR-0057/0058：anthology 篇目（ENTRIES）与 gazetteer 异兽（CREATURES）。
  // 门禁（G13/G22）已要求这两类导出非空；引擎此前不消费它们 ——
  // 「数据建了取不到」（边界 49 模式）会在未来书开工当天重演。此为执行面接线。
  const ENTRIES = data.ENTRIES ?? []
  const CREATURES = data.CREATURES ?? []
  const GLOSSARY = data.GLOSSARY ?? []
  const QUOTES = data.QUOTES ?? []
  // 2026-12-07 P2：原文段落锚点。与 QUOTES 的区别见 data/*/passages.js 头注释。
  const PASSAGES = data.PASSAGES ?? []
  const PLOT = data.PLOT ?? []
  // 2026-12-03：阅读路径（人民史观导读）。数据里是手写策展，steps[].why 是散文。
  const PATHS = data.PATHS ?? []
  const LEVELS = data.LEVELS ?? []
  const DIFFERENCES = data.DIFFERENCES ?? []
  const THEMES = data.THEMES ?? []

  const INDEX = {
    characters: new Map(CHARACTERS.map((c) => [c.id, c])),
    places: new Map(PLACES.map((p) => [p.id, p])),
    artifacts: new Map(ARTIFACTS.map((a) => [a.id, a])),
    entries: new Map(ENTRIES.map((x) => [x.id, x])),
    creatures: new Map(CREATURES.map((x) => [x.id, x])),
    glossary: new Map(GLOSSARY.map((g) => [g.id, g])),
    events: new Map(EVENTS.map((e) => [e.id, e])),
    works: new Map(WORKS.map((w) => [w.id, w])),
    levels: new Map(LEVELS.map((l) => [l.id, l])),
    // 2026-12-02 补：势力与纪元此前**载入了但没有建索引**，
    // 于是 factionDetail 无从 resolveId —— 势力数据是死数据。
    // G22 加的正是「范式要求的工具必须存在」，这条索引是它的前置。
    factions: new Map(FACTIONS.map((f) => [f.id, f])),
    eras: new Map(ERAS.map((e) => [e.id, e])),
  }

  /**
   * 统一实体解析：接受 id、中文名、英文名或别名，返回 id；解析不到原样返回。
   *
   * 为什么要集中：`neighbors` 曾只查 `INDEX.characters.get(id)`，而 `relationPath`
   * 自己写了一份姓名解析。结果同一个数据「对话能查、图工具查不到」——
   * 这是本项目**第 6 次**出现同一族缺陷（入口不一致）。
   * 修法不是再补一处，而是让所有入口共用这一个函数。
   *
   * ⚠ `kind` 用**复数**（与 INDEX 的键一致）：'characters' / 'places' / …
   *   早期版本传单数 'character'，`INDEX[kind]` 为 undefined 就静默返回原值，
   *   于是「解析器写了但没生效」——比不写更危险，因为它看起来是对的。
   *
   * @param {'characters'|'places'|'artifacts'|'glossary'|'events'|'works'|'levels'} kind
   */
  function resolveId(kind, key) {
    if (typeof key !== 'string' || !key) return key
    const index = INDEX[kind]
    if (!index) return key
    if (index.has(key)) return key
    const q = norm(key)
    for (const rec of index.values()) {
      const names = [rec.id, rec.name, rec.nameEn, rec.title, rec.titleEn, rec.term, rec.termEn, ...(rec.alias ?? [])]
      if (names.some((v) => typeof v === 'string' && v && norm(v) === q)) return rec.id
    }
    return key
  }

  /** 人物解析的简写（最常用）。 */
  const resolveCharacter = (key) => resolveId('characters', key)

  function counts() {
    return {
      characters: CHARACTERS.length,
      relations: CHARACTERS.reduce((n, c) => n + (c.relations?.length ?? 0), 0),
      events: EVENTS.length,
      places: PLACES.length,
      artifacts: ARTIFACTS.length,
      glossary: GLOSSARY.length,
      quotes: QUOTES.length,
    passages: PASSAGES.length,
      works: WORKS.length,
      eras: ERAS.length,
      levels: LEVELS.length,
      themes: THEMES.length,
      paths: PATHS.length,
      differences: DIFFERENCES.length,
      factions: FACTIONS.length,
      entries: ENTRIES.length,
      creatures: CREATURES.length,
    }
  }

  /** 全量载荷。按档位遮蔽。 */
  function bundle({ maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    return {
      counts: counts(),
      tier,
      tierLabels: TIER_LABELS,
      factions: FACTIONS,
      relationTypes: RELATION_TYPES,
      characters: maskList('character', CHARACTERS, tier),
      works: maskList('work', WORKS, tier),
      eras: ERAS,
      events: maskList('event', EVENTS, tier),
      places: maskList('place', PLACES, tier),
      artifacts: maskList('artifact', ARTIFACTS, tier),
      // 2026-12-19 ADR-0057/0058：bundle 必须带上篇目与异兽——
      // 边界 40 的教训：bundle 是「能力建了但取不到」最容易漏的一处。
      entries: maskList('entry', ENTRIES, tier),
      creatures: maskList('creature', CREATURES, tier),
      glossary: maskList('glossary', GLOSSARY, tier),
      quotes: maskList('quote', QUOTES, tier),
      // 2026-12-07 P2：原文锚点。加新数据域时 bundle 是最容易漏的一处（边界 40）。
      passages: maskList('passage', PASSAGES, tier),
      levels: LEVELS,
      differences: DIFFERENCES,
      themes: THEMES,
      // 2026-12-03：bundle 此前不含 plot，而 engine.plot() 与 /plot 路由都有它。
      // 面板走 /bundle 就永远看不到情节页 —— 能力建了但取不到数据。
      plot: plot({ maxTier: tier }),
      // 2026-12-03：阅读路径。与 plot 同样，bundle 漏一次面板就取不到（边界第 40 条）。
      paths: paths({ maxTier: tier }),
    }
  }

  /** 全库检索：名称、别名、摘要。 */
  function searchAll(query, { maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    const q = norm(query)
    if (!q) return { query: '', groups: [] }
    const hit = (record, fields) =>
      fields.some((f) => {
        const v = record?.[f]
        if (Array.isArray(v)) return v.some((x) => norm(x).includes(q))
        return norm(v).includes(q)
      })

    const groups = []
    if (CHARACTERS.length) {
      const list = CHARACTERS.filter((c) => hit(c, ['id', 'name', 'nameEn', 'alias', 'summary']))
      if (list.length) groups.push({ kind: 'character', list: maskList('character', list, tier) })
    }
    if (PLACES.length) {
      const list = PLACES.filter((p) => hit(p, ['id', 'name', 'nameEn', 'summary']))
      if (list.length) groups.push({ kind: 'place', list: maskList('place', list, tier) })
    }
    if (ARTIFACTS.length) {
      const list = ARTIFACTS.filter((a) => hit(a, ['id', 'name', 'nameEn', 'summary']))
      if (list.length) groups.push({ kind: 'artifact', list: maskList('artifact', list, tier) })
    }
    // 2026-12-19 ADR-0057/0058：篇目与异兽进入全库检索。
    // 异兽的检索面含原书体例四类属性（shape/sound/effect/omen）——这正是它们
    // 结构化的理由：读者可以按「食之善走」找到狌狌。
    if (ENTRIES.length) {
      const list = ENTRIES.filter((x) => hit(x, ['id', 'title', 'titleEn', 'summary', 'volume']))
      if (list.length) groups.push({ kind: 'entry', list: maskList('entry', list, tier) })
    }
    if (CREATURES.length) {
      const list = CREATURES.filter((x) => hit(x, ['id', 'name', 'nameEn', 'type', 'region', 'shape', 'sound', 'effect', 'omen', 'summary']))
      if (list.length) groups.push({ kind: 'creature', list: maskList('creature', list, tier) })
    }
    if (GLOSSARY.length) {
      const list = GLOSSARY.filter((g) => hit(g, ['id', 'term', 'termEn', 'definition']))
      if (list.length) groups.push({ kind: 'glossary', list: maskList('glossary', list, tier) })
    }
    if (EVENTS.length) {
      const list = EVENTS.filter((e) => hit(e, ['id', 'title', 'desc']))
      if (list.length) groups.push({ kind: 'event', list: maskList('event', list, tier) })
    }
    return { query, groups }
  }

  function searchCharacters(query, { maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    const q = norm(query)
    const list = q
      ? CHARACTERS.filter((c) =>
          [c.id, c.name, c.nameEn, ...(c.alias ?? [])].some((v) => norm(v).includes(q)))
      : CHARACTERS
    return { characters: maskList('character', list, tier) }
  }

  /** 关系图：节点 + 边。 */
  function buildGraph({ maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    const visible = CHARACTERS.filter((c) => c.silent !== true)
    const ids = new Set(visible.map((c) => c.id))
    const edges = []
    for (const c of visible) {
      for (const r of c.relations ?? []) {
        if (!ids.has(r.to)) continue
        edges.push({ from: c.id, to: r.to, type: r.type, label: r.label })
      }
    }
    return {
      nodes: visible.map((c) => ({
        id: c.id, name: c.name, faction: c.faction, kind: c.kind,
        ...(c.locked ? { locked: true } : {}),
      })),
      edges,
      maxTier: tier,
    }
  }

  /** 某人的邻居（1 跳）。 */
  function neighbors(id, { maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    // 统一走 resolveId：接受 id / 中文名 / 英文名 / 别名（此前只认 id）
    const key = resolveCharacter(id)
    const me = INDEX.characters.get(key)
    if (!me) return { error: 'not found', id }
    const out = []
    for (const r of me.relations ?? []) {
      const other = INDEX.characters.get(r.to)
      if (other) out.push({ direction: 'out', type: r.type, label: r.label, character: maskRecord('character', other, tier) })
    }
    for (const c of CHARACTERS) {
      for (const r of c.relations ?? []) {
        if (r.to === key) out.push({ direction: 'in', from: c.id, type: r.type, label: r.label, character: maskRecord('character', c, tier) })
      }
    }
    return { id: key, neighbors: out }
  }

  /** 两人最短关系路径（BFS，逐跳带关系标签）。 */
  function relationPath(from, to) {
    // 接受 id 或姓名：读者和工具调用方给的多半是「孙悟空」而不是「sun-wukong」。
    // 2026-12-02 实测：只传姓名时返回 not found，而 ask() 里自己做了姓名解析，
    // 于是「对话能答、工具不能答」——同一套数据两个入口行为不一致（正是 G8 要防的形态）。
    const startKey = resolveCharacter(from)
    const goalKey = resolveCharacter(to)
    const start = INDEX.characters.get(startKey)
    const goal = INDEX.characters.get(goalKey)
    if (!start || !goal) return { error: 'not found', from, to }

    const adj = new Map()
    for (const c of CHARACTERS) {
      for (const r of c.relations ?? []) {
        if (!adj.has(c.id)) adj.set(c.id, [])
        adj.get(c.id).push({ to: r.to, type: r.type, label: r.label })
        if (!adj.has(r.to)) adj.set(r.to, [])
        adj.get(r.to).push({ to: c.id, type: r.type, label: r.label })
      }
    }
    const prev = new Map([[startKey, null]])
    const queue = [startKey]
    while (queue.length) {
      const cur = queue.shift()
      if (cur === goalKey) break
      for (const edge of adj.get(cur) ?? []) {
        if (prev.has(edge.to)) continue
        prev.set(edge.to, { from: cur, ...edge })
        queue.push(edge.to)
      }
    }
    if (!prev.has(goalKey)) return { from, to, path: [], hops: -1 }
    const path = []
    let cur = goalKey
    while (cur !== startKey) {
      const step = prev.get(cur)
      path.unshift({
        from: step.from, to: cur, type: step.type, label: step.label,
        // 每一跳都带回姓名：调用方（工具/面板）不该为了显示而再查一次索引
        fromName: INDEX.characters.get(step.from)?.name ?? step.from,
        toName: INDEX.characters.get(cur)?.name ?? cur,
      })
      cur = step.from
    }
    return { from, to, path, hops: path.length }
  }

function characterDetail(query, { maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    const q = norm(query)
    // 先走统一解析（id / name / nameEn / alias），再退回子串匹配。
    // 2026-12-02 G19 抓到：此前只匹配 id/name/nameEn，别名「玄德」查不到。
    const c = INDEX.characters.get(resolveCharacter(query)) ??
      CHARACTERS.find((x) => norm(x.name).includes(q) && q.length > 0)
    if (!c) return { error: 'not found', query }
    const masked = maskRecord('character', c, tier)
    const relations = (c.relations ?? [])
      .map((r) => {
        const other = INDEX.characters.get(r.to)
        return other ? { ...r, name: other.name, character: maskRecord('character', other, tier) } : null
      })
      .filter(Boolean)
    return { character: masked, relations, maxTier: tier }
  }

  function placeDetail(query, { maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    // 统一解析（id / 名称 / 英文名 / 别名）—— 2026-12-02 G19 扩展后抓到此处未走统一入口
    const p = INDEX.places.get(resolveId('places', query))
    if (!p) return { error: 'not found', query }
    return { place: maskRecord('place', p, tier), maxTier: tier }
  }

  function artifactDetail(query, { maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    // 统一解析 —— 同上
    const a = INDEX.artifacts.get(resolveId('artifacts', query))
    if (!a) return { error: 'not found', query }
    return { artifact: maskRecord('artifact', a, tier), maxTier: tier }
  }

  function glossaryDetail(query, { maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    // 统一解析 —— 同上。术语的「名字」字段是 term / termEn，已在 resolveId 的候选列表里
    const g = INDEX.glossary.get(resolveId('glossary', query))
    if (!g) return { error: 'not found', query }
    return { glossary: maskRecord('glossary', g, tier), maxTier: tier }
  }

  /** anthology 篇目详情（ADR-0057）。篇目「名字」字段是 title / titleEn，resolveId 已覆盖。 */
  function entryDetail(query, { maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    const x = INDEX.entries.get(resolveId('entries', query))
    if (!x) return { error: 'not found', query }
    return { entry: maskRecord('entry', x, tier), maxTier: tier }
  }

  /** gazetteer 异兽详情（ADR-0058）。 */
  function creatureDetail(query, { maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    const x = INDEX.creatures.get(resolveId('creatures', query))
    if (!x) return { error: 'not found', query }
    return { creature: maskRecord('creature', x, tier), maxTier: tier }
  }

  /**
   * 按类别分派的统一详情入口。
   *
   * 为什么要这一层：面板按类别走不同路由，而对话工具只有一个 `detail`。
   * 若两边各自直接调 characterDetail / placeDetail / …，G8 会看到「路由调用了、
   * 工具没调用」的假分歧。把分派集中在 engine 里，让两条通道调同一个入口，
   * 同源就成了结构事实而非人工承诺。
   */
  const DETAIL_FNS = {
    character: characterDetail,
    place: (q, o) => placeDetail(q, o),
    artifact: (q, o) => artifactDetail(q, o),
    glossary: (q, o) => glossaryDetail(q, o),
    entry: (q, o) => entryDetail(q, o),
    creature: (q, o) => creatureDetail(q, o),
  }

  function detailAny(query, { kind = 'character', maxTier } = {}) {
    const fn = DETAIL_FNS[kind]
    if (!fn) return { error: 'unknown kind', kind, query }
    return { kind, ...fn(query, { maxTier }) }
  }

  /** 检索的统一入口：不传 kind 时按全库分组返回，传了就只查该类别。 */
  function searchAny(query, { kind, maxTier } = {}) {
    if (kind === 'character') return { kind, ...searchCharacters(query, { maxTier }) }
    if (!kind) return { kind: null, ...searchAll(query, { maxTier }) }
    const r = searchAll(query, { maxTier })
    return { kind, groups: r.groups.filter((g) => g.kind === kind) }
  }

  function timeline({ era, character, maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    let list = EVENTS
    if (era) list = list.filter((e) => e.era === era || e.age === era)
    if (character) list = list.filter((e) => (e.characters ?? []).includes(character))
    list = [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    return { eras: ERAS, events: maskList('event', list, tier) }
  }

  function plot({ maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    return PLOT.map((p) => ({
      ...p,
      beats: (p.beats ?? []).map((b) => maskRecord('event', b, tier)),
    }))
  }

  /**
   * 阅读路径。
   *
   * 数据是手写的策展（PATHS），每步的 why 是散文 —— 机器写不出来。
   * 这里只做三件事：把 work id 解析成标题、算该 work 有多少人物与事件、按档位遮蔽。
   *
   * 不硬编码作品名：一个 work id 解析不到就保留原 id 并标记 unknown，
   * 这样加新书时路径照样能显示，不会整块消失。
   */
  function paths({ maxTier } = {}) {
    const tier = normalizeTier(maxTier)
    return PATHS.map((p) => ({
      id: p.id,
      icon: p.icon || '',
      name: p.name,
      nameEn: p.nameEn || '',
      blurb: p.blurb || '',
      steps: (p.steps ?? []).map((step, index) => {
        const work = INDEX.works.get(step.work)
        // 该底本下有多少人物 / 事件 —— 让「这一步有多少可看」有数字，不是空话
        const cast = work
          ? CHARACTERS.filter((c) => {
              const w = c.works
              if (Array.isArray(w)) return w.includes(step.work)
              if (w && typeof w === 'object') return Boolean(w[step.work])
              return c.firstWork === step.work
            }).length
          : 0
        const eventCount = EVENTS.filter((e) => (e.works || []).includes(step.work)).length
        return {
          index: index + 1,
          work: step.work,
          // 2026-12-09：steps[].label 是契约已有字段（paths.steps.allow），
          // 但此前引擎一直用 work.title —— 于是三本书共 27 步全显示同一行标题。
          // 有 label 时优先用它；没有时退回作品名（兼容旧数据）。
          title: step.label || (work ? work.title : step.work),
          kind: work ? work.kind : '',
          year: work ? work.year : null,
          canon: work ? work.canon : [],
          edition: work ? work.edition : '',
          why: step.why || '',
          cast,
          eventCount,
          // 本项目的档位来自 works[].tier（若数据里有），没有就不遮蔽。
          // 三体的 tierOfWork(workId) 在这里不存在 —— 那是按作品推导档位的另一套机制。
          locked: work && typeof work.tier === 'number' ? work.tier > tier : false,
          unknown: !work,
        }
      }),
    }))
  }

  /**
   * 测验题（确定性生成，不随机、不落盘）。
   *
   * 为什么确定性：随机题无法写进文档、无法复现 bug，也不符合本项目「可复核」的原则。
   * 按数据顺序 + 固定步长取题，每次打开完全一致。
   *
   * 四类：势力归属 / 术语释义 / 结局判断（仅西游有 outcome） / 史源对照（三国/红楼）。
   * 干扰项按「长度相近」筛选，避免「最长的那个是答案」这类一眼看穿的题。
   *
   * 每题带 evidence —— 答完显示依据，让它成为「读懂没有」的检验，不是背选择题。
   */
  function quiz({ limit = 4 } = {}) {
    const out = []
    const take = Math.max(1, Math.min(8, Number(limit) || 4))
    const OUTCOME_ZH = {
      slain: '被打死', taken: '被原主收走', converted: '被收编',
      escaped: '逃走', unknown: '原著未明写',
    }

    // 统一展示长度：超过 n 字截断加省略号，避免长短成为答题线索。
    const clip = (text, n) => {
      const s = String(text || '')
      return s.length <= n ? s : s.slice(0, n) + '…'
    }

    // 所有题型的选项统一长度上限。28 字足以区分不同术语/史源说法，
    // 又短到不会让「最长的是答案」成为线索。
    const OPTION_MAX = 28

    // 干扰项：按与正确答案的长度差排序，取最近的 3 个。
    // 2026-12-07 修：比较必须在 **clip 之后** 的长度上做 —— 否则 glossary 题的
    // 答案（整段定义，往往最长）会成为「选最长的那个」的免费线索。
    // 实测修前：西游 9/12、三国 9/12、红楼 11/12 的答案是四个选项里最长的。
    const distract = (correctText, pool, n) => {
      const target = clip(correctText, OPTION_MAX).length
      const scored = pool
        .map((x) => {
          const t = clip(x.text, OPTION_MAX)
          return { x: { ...x, text: t }, d: Math.abs(t.length - target) }
        })
        .filter((o) => o.x.text && o.x.text !== clip(correctText, OPTION_MAX) && o.x.id)
        .sort((a, b) => a.d - b.d || String(a.x.id).localeCompare(String(b.x.id)))
      const picked = []
      const seen = new Set([clip(correctText, OPTION_MAX)])
      for (const o of scored) {
        if (seen.has(o.x.text)) continue
        seen.add(o.x.text)
        picked.push(o.x)
        if (picked.length >= n) break
      }
      return picked
    }

    // mk：组装一道四选一。
    // 答案位置按「已出题数 % 4」确定性轮转 —— 固定、可复核，但不会全挤在第一位。
    // 2026-12-03 探针抓到：原来按 id 排序让 'ans' 恒在第一位，成了位置偏差。
    const mk = (id, type, question, answerText, pool, evidence) => {
      const opts = distract(answerText, pool, 3)
      if (opts.length < 3) return null // 干扰项不足 3 个就不出题（宁缺毋滥）
      const at = out.length % 4
      // 答案同样按 OPTION_MAX 截断 —— 与干扰项同一标尺，长度不再泄露答案。
      // evidence 里保留完整原文（下面各题型的 evidence 参数用的仍是原值）。
      const answerShown = clip(answerText, OPTION_MAX)
      const all = [...opts.slice(0, at), { id: 'ans', text: answerShown }, ...opts.slice(at)]
      return { id, type, question, options: all, answerId: 'ans', evidence }
    }

    // ── 题型 1：势力归属 ──
    const facIds = FACTIONS.map((f) => f.id)
    const facPool = FACTIONS.map((f) => ({ id: f.id, text: f.name || f.id }))
    let n1 = 0
    for (const c of CHARACTERS) {
      if (n1 >= take) break
      if (!c.faction || !facIds.includes(c.faction)) continue
      const f = FACTIONS.find((x) => x.id === c.faction)
      const q = mk('q-fac-' + c.id, 'faction', '「' + c.name + '」属于哪一方？',
        f?.name || c.faction, facPool,
        c.name + '：' + (c.summary || '') + '（属于：' + (f?.name || c.faction) + '，faction=' + c.faction + '）')
      if (q) { out.push(q); n1++ }
    }

    // ── 题型 2：术语释义 ──
    const glPool = GLOSSARY.filter((g) => g.id && g.definition).map((g) => ({ id: g.id, text: g.definition }))
    let n2 = 0
    for (const g of GLOSSARY) {
      if (n2 >= take) break
      if (!g.id || !g.definition || !g.term) continue
      const q = mk('q-gloss-' + g.id, 'glossary', '术语「' + g.term + '」指的是什么？',
        g.definition, glPool,
        g.term + '：' + g.definition + (g.detail ? '｜考据：' + g.detail : ''))
      if (q) { out.push(q); n2++ }
    }

    // ── 题型 3：结局判断（只有西游有 outcome）──
    const outPool = Object.entries(OUTCOME_ZH).map(([k, v]) => ({ id: k, text: v }))
    let n3 = 0
    for (const c of CHARACTERS) {
      if (n3 >= take) break
      if (!c.outcome || !OUTCOME_ZH[c.outcome]) continue
      const q = mk('q-out-' + c.id, 'outcome', '妖魔「' + c.name + '」的最终结局是？',
        OUTCOME_ZH[c.outcome], outPool,
        c.name + '：' + (c.fate || c.summary || '') + '（结局：' + OUTCOME_ZH[c.outcome] + '，outcome=' + c.outcome + '）')
      if (q) { out.push(q); n3++ }
    }

    // ── 题型 4：史源对照（三国/红楼）──
    const diffs = DIFFERENCES.filter((d) => d.versionA && d.versionB && d.labelA && d.labelB)
    if (diffs.length >= 4) {
      // A+B 合并池：选项都是「某一侧的说法」，不区分哪一侧。
      // 同一 topic 的另一侧天然是好干扰项（同题不同版本）。
      const poolAll = diffs.flatMap((d) => [
        { id: d.id + '-a', text: d.versionA },
        { id: d.id + '-b', text: d.versionB },
      ])
      let n4 = 0
      for (const d of diffs) {
        if (n4 >= take) break
        const useA = n4 % 2 === 0
        const answerText = useA ? d.versionA : d.versionB
        const label = useA ? d.labelA : d.labelB
        const q = mk('q-diff-' + d.id + '-' + (useA ? 'a' : 'b'), 'source',
          '关于「' + d.topic + '」，' + label + '这一侧是怎么说的？',
          // 选项统一由 mk() 按 OPTION_MAX 截断，这里传原值即可。
          // evidence 里保留完整原文，截断只影响选项展示。
          answerText, poolAll,
          d.topic + '｜' + d.labelA + '：' + d.versionA + '｜' + d.labelB + '：' + d.versionB +
            (d.impact ? '｜影响：' + d.impact : ''))
        if (q) { out.push(q); n4++ }
      }
    }

    return out
  }

  function levels() {
    return [...LEVELS].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  }

  function themes() {
    return THEMES
  }

  /**
   * 原文段落（2026-12-07 P2）。
   *
   * 为什么单独一个入口：读者问「这个人物是从哪一段进入故事的」，
   * 答案不是 summary（编辑写的），而是原文（作者写的）。
   *
   * @param {object} opts
   * @param {string} [opts.character] 只看含此人物 id 的段落
   * @param {string} [opts.entity]    同 character，但可为地点/器物
   */
  function passages({ character, entity } = {}) {
    const want = character || entity
    const list = want
      ? PASSAGES.filter((p) => (p.entities || []).includes(want))
      : PASSAGES
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  }

  function differences() {
    return DIFFERENCES
  }

  /** 一个角色按顺序经历的事件，标注主导 / 被点名 / 在场。 */
  function characterJourney(query) {
    // 统一走 resolveId：此前只认 id 与 name，不认 alias / nameEn（如「孙行者」查不到）
    const c = INDEX.characters.get(resolveCharacter(query))
    if (!c) return { error: 'not found', query }
    const events = EVENTS.filter((e) => (e.characters ?? []).includes(c.id)).map((e) => {
      const named = norm(e.title).includes(norm(c.name))
      return { id: e.id, title: e.title, era: e.era, year: e.year, role: named ? 'focus' : 'present' }
    })
    return { character: { id: c.id, name: c.name }, events }
  }

  /** 分级概览。 */
  function tierSummary() {
    return TIER_LABELS.map((t) => ({ ...t, maxTier: MAX_TIER }))
  }

  /**
   * 规则式问答（不是模型调用）。只答已编码的问法，超出走兜底。
   * 诚实边界：这是正则分派器，不是自然语言理解。
   */
  function ask(question) {
    // 用 normQuestion 而非 norm：问句常带句末标点，而下面的正则都锚定句末。
    const q = normQuestion(question)
    if (!q) return { text: '问点什么吧。' }

    const rel = q.match(/(.+?)(?:和|与|跟)(.+?)(?:是什么关系|关系|什么关系)/)
    if (rel) {
      const a = CHARACTERS.find((c) => norm(c.name) === norm(rel[1]) || norm(c.id) === norm(rel[1]))
      const b = CHARACTERS.find((c) => norm(c.name) === norm(rel[2]) || norm(c.id) === norm(rel[2]))
      if (a && b) {
        const r = relationPath(a.id, b.id)
        if (r.hops < 0) return { text: `${a.name} 与 ${b.name} 之间没有可达的关系路径。` }
        // 用姓名而非 id 呈现：读者认的是名字
        const name = (id) => INDEX.characters.get(id)?.name ?? id
        const chain = r.path.map((p) => `${name(p.from)} → ${name(p.to)}（${p.label ?? p.type}）`).join('，')
        return { text: `${a.name} 与 ${b.name} 相距 ${r.hops} 跳：${chain}` }
      }
    }

    const detail = q.match(/^(.+?)(?:是谁|是什么人|的档案)$/)
    if (detail) {
      const d = characterDetail(detail[1].trim())
      if (!d.error) return { text: `${d.character.name}：${d.character.summary ?? d.character.details ?? '（暂无简介）'}` }
    }

    const s = searchAll(question)
    if (s.groups.length) {
      const first = s.groups[0]
      const item = first.list[0]
      const label = item.name ?? item.term ?? item.title ?? item.id
      return { text: `找到「${label}」等 ${s.groups.reduce((n, g) => n + g.list.length, 0)} 条结果。` }
    }
    return { text: '这套数据里没有这条。可以试试人物、地点、术语或关卡名。' }
  }

  function suggestions(prefix) {
    const p = norm(prefix)
    if (!p) return []
    return CHARACTERS.filter((c) => norm(c.name).startsWith(p)).slice(0, 8).map((c) => c.name)
  }

  /**
   * 势力全景：某势力的成员、跨势力关系、活跃纪元、关键事件。
   *
   * 为什么需要它：`CONTRACT-paradigm.md` 对 `faction-chronicle` 范式
   * 明确要求「必须有 *_faction 工具（某势力全景）」，但此前引擎里
   * `FACTIONS` 载入了却**没有任何函数使用它** —— 势力数据是死数据。
   *
   * @param {string} query 势力 id / 中文名 / 别名（走 resolveId，G19 判）
   */
  function factionDetail(query) {
    const id = resolveId('factions', query)
    const f = INDEX.factions.get(id)
    if (!f) return { error: 'not found', query }

    const members = CHARACTERS.filter((c) => c.faction === f.id)
    const memberIds = new Set(members.map((c) => c.id))

    // 跨势力边：只算「成员 → 非成员」的关系，按对面势力分组
    const outward = new Map()
    const inbound = new Map()
    for (const c of members) {
      for (const r of c.relations || []) {
        if (memberIds.has(r.to)) continue // 同势力内部边不算跨势力
        const other = INDEX.characters.get(r.to)
        const oFac = other?.faction ?? '_'
        const key = `${f.id}→${oFac}`
        const rec = outward.get(key) ?? { from: f.id, to: oFac, edges: [] }
        rec.edges.push({ from: c.id, fromName: c.name, to: r.to, toName: other?.name ?? r.to, type: r.type, label: r.label })
        outward.set(key, rec)
      }
    }
    // 反向：别人指向本势力成员
    for (const c of CHARACTERS) {
      if (memberIds.has(c.id)) continue
      for (const r of c.relations || []) {
        if (!memberIds.has(r.to)) continue
        const key = `${c.faction ?? '_'}→${f.id}`
        const rec = inbound.get(key) ?? { from: c.faction ?? '_', to: f.id, edges: [] }
        const target = INDEX.characters.get(r.to)
        rec.edges.push({ from: c.id, fromName: c.name, to: r.to, toName: target?.name ?? r.to, type: r.type, label: r.label })
        inbound.set(key, rec)
      }
    }

    // 该势力成员参与的事件
    const events = EVENTS.filter((e) =>
      (e.characters || []).some((x) => memberIds.has(x)) || (e.faction === f.id))

    // 活跃纪元：成员参与事件的年份跨度 → 落在哪些 ERAS 区间
    //
    // ⚠ 数据里 year 是**字符串**（'184' / '208-209'），直接 Math.min 会得到 NaN。
    //   必须显式 Number() 并过滤非数字，否则 span 恒为 null、eras 恒为空。
    const years = events
      .map((e) => (typeof e.year === 'number' ? e.year : Number(String(e.year ?? '').match(/\d{3,4}/)?.[0])))
      .filter((y) => Number.isFinite(y))
    const span = years.length ? { from: Math.min(...years), to: Math.max(...years) } : null

    // 纪元匹配：ERAS.range 形如 '184' / '189-200' / '263-280'
    const eraRange = (er) => {
      const m = String(er.range ?? '').match(/(\d{3,4})(?:\s*[-–~]\s*(\d{3,4}))?/)
      if (!m) return null
      const start = Number(m[1])
      return { start, end: m[2] ? Number(m[2]) : start }
    }
    const eras = span
      ? ERAS.filter((er) => {
          const r = eraRange(er)
          return r && span.to >= r.start && span.from <= r.end
        }).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      : []

    return {
      faction: {
        id: f.id, name: f.name, nameEn: f.nameEn, color: f.color,
        desc: f.desc, canon: f.canon,
      },
      memberCount: members.length,
      members: members.map((c) => ({
        id: c.id, name: c.name, kind: c.kind, summary: c.summary, fate: c.fate,
      })),
      outward: [...outward.values()],
      inbound: [...inbound.values()],
      events: events.map((e) => ({
        id: e.id, name: e.title ?? e.name, year: e.year, era: e.era,
        importance: e.importance,
      })),
      span,
      eras: eras.map((e) => ({ id: e.id, name: e.name, range: e.range })),
    }
  }

  /**
   * 势力总览：全部势力 + 成员数 + 阵营色 + 空势力标记。
   *
   * ⚠ 空势力必须显式标出来（`isEmpty: true`）。
   *   三国演义数据里 `han`（汉室）登记了但 0 成员 ——
   *   如果面板静默跳过，读者会以为「汉室不重要」，
   *   实际是「我们没填」。G13 只判 factions 数组非空，查不到这个。
   */
  function factionOverview() {
    const counts = new Map()
    for (const c of CHARACTERS) {
      if (c.faction) counts.set(c.faction, (counts.get(c.faction) || 0) + 1)
    }
    const rows = FACTIONS.map((f) => ({
      id: f.id, name: f.name, nameEn: f.nameEn, color: f.color, desc: f.desc,
      memberCount: counts.get(f.id) ?? 0,
      isEmpty: (counts.get(f.id) ?? 0) === 0,
    }))
    // 有 faction 值但 FACTIONS 里没登记 —— 这是数据缺陷，暴露出来而不是吞掉
    const unregistered = [...counts.keys()].filter((k) => !INDEX.factions.has(k))
    return {
      factions: rows,
      total: rows.length,
      empty: rows.filter((r) => r.isEmpty).map((r) => r.id),
      unregistered,
      membersWithoutFaction: CHARACTERS.filter((c) => !c.faction).map((c) => c.id),
    }
  }

  /**
   * 计算入口：对已整理数据做描述统计与图论量。
   * 与查询入口分开，因为它是**推导**而非**检索**：
   * 输入同一份数据必然得到同一份结果（可复算），因此能被门禁与 selfcheck 直接验证。
   *
   * ⚠ 每项结果都带 `scope`（范围）与 `n`（样本量）。
   *   这不是装饰：19 人子图算出的中心性，不能表述成「三国全量」的结论。
   *   范围不清的数字是误导，比不给数字更糟。
   *
   * @param {object} [opts] { target } target = 目标关卡数（西游记 81）
   *
   * target 的取值顺序：显式传入 > 数据层的 LEVEL_TARGET > null（不计算缺口）。
   * 数据层优先是因为「81 难」是作品事实，该跟着数据走；
   * 显式传入优先是为了让工具能临时换目标做假设分析。
   */
  function compute(opts = {}) {
    const target = opts.target !== undefined
      ? opts.target
      : (typeof data.LEVEL_TARGET === 'number' ? data.LEVEL_TARGET : undefined)
    return computeAll(bundle({}), { target })
  }

  return {
    workId: data.workId,
    paradigm: data.paradigm,
    counts, bundle, searchAll, searchCharacters, buildGraph, neighbors,
    relationPath, characterDetail, placeDetail, artifactDetail, glossaryDetail,
    entryDetail, creatureDetail,
    detailAny, searchAny, timeline, plot, paths, quiz, levels, themes, differences,
    characterJourney, tierSummary, ask, suggestions, compute, passages,
    factionDetail, factionOverview,
  }
}

/**
 * 默认实例：绑定 ./data/index.js。
 *
 * 兼容层，不是遗留垃圾——它让 index.js / selfcheck.mjs 继续按名字调用，
 * 从而把「工厂化」和「多作品接线」拆成两个可独立验证的步骤。
 * 多作品接线完成后，本层可由 `createEngine(await loadWork(id))` 取代。
 */
const defaultEngine = createEngine(defaultData)

export const counts = (...a) => defaultEngine.counts(...a)
export const bundle = (...a) => defaultEngine.bundle(...a)
export const searchAll = (...a) => defaultEngine.searchAll(...a)
export const searchCharacters = (...a) => defaultEngine.searchCharacters(...a)
export const buildGraph = (...a) => defaultEngine.buildGraph(...a)
export const neighbors = (...a) => defaultEngine.neighbors(...a)
export const relationPath = (...a) => defaultEngine.relationPath(...a)
export const characterDetail = (...a) => defaultEngine.characterDetail(...a)
export const placeDetail = (...a) => defaultEngine.placeDetail(...a)
export const artifactDetail = (...a) => defaultEngine.artifactDetail(...a)
export const glossaryDetail = (...a) => defaultEngine.glossaryDetail(...a)
export const entryDetail = (...a) => defaultEngine.entryDetail(...a)
export const creatureDetail = (...a) => defaultEngine.creatureDetail(...a)
export const detailAny = (...a) => defaultEngine.detailAny(...a)
export const searchAny = (...a) => defaultEngine.searchAny(...a)
export const timeline = (...a) => defaultEngine.timeline(...a)
export const plot = (...a) => defaultEngine.plot(...a)
export const paths = (...a) => defaultEngine.paths(...a)
// 2026-12-07 补：compute 早已在 createEngine 的返回对象里（L786），但底部导出漏了。
// Host 走 createEngine 不受影响，但默认实例 `import * as e` 拿不到 compute ——
// 这是边界 49「建了能力但取不到」的第 8 次。
export const compute = (...a) => defaultEngine.compute(...a)
export const passages = (...a) => defaultEngine.passages(...a)
export const quiz = (...a) => defaultEngine.quiz(...a)
export const levels = (...a) => defaultEngine.levels(...a)
export const themes = (...a) => defaultEngine.themes(...a)
export const differences = (...a) => defaultEngine.differences(...a)
export const characterJourney = (...a) => defaultEngine.characterJourney(...a)
export const tierSummary = (...a) => defaultEngine.tierSummary(...a)
export const ask = (...a) => defaultEngine.ask(...a)
export const suggestions = (...a) => defaultEngine.suggestions(...a)
