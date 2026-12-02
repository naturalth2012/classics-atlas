/**
 * 计算层：对已整理数据做**描述统计与图论量**。
 *
 * 与 engine.js 同样的约束：零 I/O、零网络、零 await、纯函数。
 * 因此可以被 selfcheck、门禁、Host 路由、工具直接调用，结果可复算。
 *
 * ══════════════════════════════════════════════════════════════
 * 这里为什么没有「妖怪存活率」
 * ══════════════════════════════════════════════════════════════
 *
 * AGENTS.md 承诺过「妖怪存活率 / 座次回归 / 判词-命运映射」。实测：
 *
 *   demon 阵营共 4 人：牛魔王（被收伏）、红孩儿（被收编）、
 *                      铁扇公主（fate 空）、黄袍怪（fate 空）
 *
 * 4 个样本、2 个缺失、「是否有背景」只能从 tags 里硬猜（只有 1 个命中）。
 * 任何统计量在这个基础上都是**伪科学** —— 比不做更糟，因为它假装有结论。
 *
 * 所以本文件只做**数据真正支撑得住**的计算：
 *   C1 关系网络中心性   —— 只依赖边结构，图论标准量
 *   C2 史源构成分析     —— 对数据本身的描述统计
 *   C3 关卡序列分析     —— 纯计数，且显式暴露 81 难欠账
 *   C4 内容密度         —— 字段填充率，直接指导补数据方向
 *
 * 每一项都必须在结果里带 `scope`（范围声明）与 `n`（样本量），
 * 因为「在 19 人子图里」和「在三国 1200 人里」是两回事。
 */

/** 把结果包成统一形态：值 + 范围 + 样本量。 */
function result(value, scope, n, note) {
  return { value, scope, n, note: note || null }
}

// ══════════════════════════════════════════════════════════════
// C1 关系网络中心性
// ══════════════════════════════════════════════════════════════

/**
 * 度中心性：每个节点的度数（出边 + 入边），归一化到 [0,1]。
 *
 * 归一化用 n-1（最大可能度数），这样不同规模的图可比。
 */
export function degreeCentrality(characters) {
  const adj = new Map()
  const touch = (id) => {
    if (!adj.has(id)) adj.set(id, new Set())
    return adj.get(id)
  }
  for (const c of characters) {
    touch(c.id)
    for (const r of c.relations || []) {
      touch(r.to)
      adj.get(c.id).add(r.to)
      adj.get(r.to).add(c.id)
    }
  }
  const n = adj.size
  if (n < 2) return []
  const rows = []
  for (const [id, set] of adj) {
    rows.push({ id, degree: set.size, normalized: set.size / (n - 1) })
  }
  rows.sort((a, b) => b.degree - a.degree || a.id.localeCompare(b.id))
  return rows
}

/**
 * 介数中心性（Brandes 算法，无权无向）。
 *
 * 含义：经过该节点的最短路径比例。高 = 桥梁，去掉会让图分裂。
 * 复杂度 O(n·m)，n=19 时瞬间完成。
 */
export function betweennessCentrality(characters) {
  const adj = new Map()
  const touch = (id) => {
    if (!adj.has(id)) adj.set(id, [])
    return adj.get(id)
  }
  for (const c of characters) {
    touch(c.id)
    for (const r of c.relations || []) {
      touch(r.to)
      const a = adj.get(c.id)
      const b = adj.get(r.to)
      if (!a.includes(r.to)) a.push(r.to)
      if (!b.includes(c.id)) b.push(c.id)
    }
  }
  const nodes = [...adj.keys()]
  const n = nodes.length
  if (n < 3) return []

  const CB = new Map(nodes.map((v) => [v, 0]))
  for (const s of nodes) {
    const S = []
    const P = new Map(nodes.map((v) => [v, []]))
    const sigma = new Map(nodes.map((v) => [v, 0]))
    const d = new Map(nodes.map((v) => [v, -1]))
    sigma.set(s, 1)
    d.set(s, 0)
    const Q = [s]
    while (Q.length) {
      const v = Q.shift()
      S.push(v)
      for (const w of adj.get(v)) {
        if (d.get(w) < 0) {
          d.set(w, d.get(v) + 1)
          Q.push(w)
        }
        if (d.get(w) === d.get(v) + 1) {
          sigma.set(w, sigma.get(w) + sigma.get(v))
          P.get(w).push(v)
        }
      }
    }
    const delta = new Map(nodes.map((v) => [v, 0]))
    while (S.length) {
      const w = S.pop()
      for (const v of P.get(w)) {
        delta.set(v, delta.get(v) + (sigma.get(v) / sigma.get(w)) * (1 + delta.get(w)))
      }
      if (w !== s) CB.set(w, CB.get(w) + delta.get(w))
    }
  }
  // 无向图：每对算两次，除以 2
  const rows = nodes.map((id) => ({ id, betweenness: CB.get(id) / 2 }))
  rows.sort((a, b) => b.betweenness - a.betweenness || a.id.localeCompare(b.id))
  return rows
}

/**
 * 图谱整体指标：密度、平均路径长度、直径、连通分量数。
 */
export function graphMetrics(characters) {
  const adj = new Map()
  const touch = (id) => {
    if (!adj.has(id)) adj.set(id, [])
    return adj.get(id)
  }
  for (const c of characters) {
    touch(c.id)
    for (const r of c.relations || []) {
      touch(r.to)
      if (!adj.get(c.id).includes(r.to)) adj.get(c.id).push(r.to)
      if (!adj.get(r.to).includes(c.id)) adj.get(r.to).push(c.id)
    }
  }
  const nodes = [...adj.keys()]
  const n = nodes.length
  if (n === 0) return { n: 0, density: 0, avgPath: null, diameter: null, components: 0 }

  let edges = 0
  for (const [, list] of adj) edges += list.length
  edges /= 2

  // 连通分量 + 全源 BFS（无权重图）
  const seen = new Set()
  let components = 0
  const allDist = []
  for (const start of nodes) {
    if (seen.has(start)) continue
    components++
    const dist = new Map([[start, 0]])
    const Q = [start]
    seen.add(start)
    while (Q.length) {
      const v = Q.shift()
      for (const w of adj.get(v)) {
        if (!dist.has(w)) {
          dist.set(w, dist.get(v) + 1)
          seen.add(w)
          Q.push(w)
        }
      }
    }
    for (const [to, d] of dist) if (to !== start) allDist.push(d)
  }

  const maxEdges = (n * (n - 1)) / 2
  return {
    n,
    edges,
    density: maxEdges ? edges / maxEdges : 0,
    avgPath: allDist.length ? allDist.reduce((a, b) => a + b, 0) / allDist.length : null,
    diameter: allDist.length ? Math.max(...allDist) : null,
    components,
  }
}

/** 阵营内 / 跨阵营边占比。 */
export function factionEdges(characters) {
  const factionOf = new Map(characters.map((c) => [c.id, c.faction || '_']))
  let inner = 0
  let cross = 0
  const pair = new Map()
  const seenEdge = new Set()
  for (const c of characters) {
    for (const r of c.relations || []) {
      const key = [c.id, r.to].sort().join('|')
      if (seenEdge.has(key)) continue
      seenEdge.add(key)
      const a = factionOf.get(c.id) || '_'
      const b = factionOf.get(r.to) || '_'
      if (a === b) inner++
      else {
        cross++
        const pk = [a, b].sort().join('↔')
        pair.set(pk, (pair.get(pk) || 0) + 1)
      }
    }
  }
  const total = inner + cross
  return {
    inner,
    cross,
    innerRatio: total ? inner / total : 0,
    pairs: [...pair.entries()].map(([k, v]) => ({ pair: k, count: v })).sort((x, y) => y.count - x.count),
  }
}

// ══════════════════════════════════════════════════════════════
// C2 史源构成
// ══════════════════════════════════════════════════════════════

const CANON_CLASSES = ['底本', '史书', '续书', '影视', '游戏']

/**
 * 史源构成：各类条数、每类实体的纯度、edition 与 verified 覆盖率。
 *
 * 这是本项目相对三体/中土的差异点 —— 那两个没有 edition 字段。
 */
export function canonProfile(bundle) {
  const groups = {
    characters: bundle.characters || [],
    events: bundle.events || [],
    places: bundle.places || [],
    artifacts: bundle.artifacts || [],
    glossary: bundle.glossary || [],
    quotes: bundle.quotes || [],
    differences: bundle.differences || [],
    works: bundle.works || [],
  }

  const tally = new Map(CANON_CLASSES.map((k) => [k, 0]))
  const byGroup = []
  let total = 0
  let withCanon = 0
  let withEdition = 0

  for (const [name, list] of Object.entries(groups)) {
    let gCanon = 0
    let gEdition = 0
    const pure = new Map()
    for (const rec of list) {
      total++
      const canon = rec.canon || []
      if (canon.length) {
        withCanon++
        gCanon++
        for (const k of canon) tally.set(k, (tally.get(k) || 0) + 1)
        const key = canon.length === 1 ? canon[0] : '跨类'
        pure.set(key, (pure.get(key) || 0) + 1)
      }
      if (rec.edition) {
        withEdition++
        gEdition++
      }
    }
    if (list.length) {
      byGroup.push({
        group: name,
        count: list.length,
        withCanon: gCanon,
        withEdition: gEdition,
        purity: [...pure.entries()].map(([k, v]) => ({ canon: k, count: v })).sort((a, b) => b.count - a.count),
      })
    }
  }

  return {
    total,
    withCanon,
    withEdition,
    canonCoverage: total ? withCanon / total : 0,
    editionCoverage: total ? withEdition / total : 0,
    tally: [...tally.entries()].map(([canon, count]) => ({ canon, count })).filter((x) => x.count > 0),
    byGroup,
  }
}

/** verified 覆盖率与未核清单。 */
export function verifyProfile(bundle) {
  const groups = ['characters', 'events', 'places', 'artifacts', 'glossary', 'quotes', 'levels']
  const unverified = []
  let total = 0
  let verified = 0
  const byGroup = []

  for (const name of groups) {
    const list = bundle[name] || []
    let v = 0
    for (const rec of list) {
      total++
      if (rec.verified === true) {
        verified++
        v++
      } else {
        unverified.push({ group: name, id: rec.id, name: rec.name || rec.title || rec.id })
      }
    }
    if (list.length) byGroup.push({ group: name, count: list.length, verified: v })
  }

  return {
    total,
    verified,
    rate: total ? verified / total : 0,
    unverified,
    byGroup,
  }
}

// ══════════════════════════════════════════════════════════════
// C3 关卡序列
// ══════════════════════════════════════════════════════════════

/**
 * 从 progress 字段抽回目号。
 *
 * 数据里形态多样：「第 9 回」「第 18–19 回」「前史」「第 27 回」。
 * 返回 { from, to } 或 null（前史等无回目）。
 */
export function parseChapter(progress) {
  if (!progress || typeof progress !== 'string') return null
  const range = progress.match(/第\s*(\d+)\s*[–\-~]\s*(\d+)\s*回/)
  if (range) return { from: Number(range[1]), to: Number(range[2]) }
  const single = progress.match(/第\s*(\d+)\s*回/)
  if (single) return { from: Number(single[1]), to: Number(single[1]) }
  return null
}

/**
 * 关卡序列分析：回目分布、主视角分布、前史分界、目标缺口。
 *
 * @param {object[]} levels
 * @param {number} target 目标关卡数（西游记 81 难）
 */
export function levelProfile(levels, target) {
  if (!levels.length) {
    return { count: 0, target: target || null, gap: target || null, note: '本作品没有关卡序列' }
  }

  const chapters = []
  const avatarTally = new Map()
  let preStory = 0
  let covered = 0

  for (const l of levels) {
    const ch = parseChapter(l.progress)
    if (ch) {
      chapters.push({ id: l.id, order: l.order, ...ch })
      covered++
    } else {
      preStory++
    }
    for (const a of l.avatars || []) {
      avatarTally.set(a, (avatarTally.get(a) || 0) + 1)
    }
  }

  const span = chapters.length
    ? { min: Math.min(...chapters.map((c) => c.from)), max: Math.max(...chapters.map((c) => c.to)) }
    : null

  // 回目密度：覆盖的回目数 / 跨度的回目数
  const density = span && span.max >= span.min
    ? chapters.length / (span.max - span.min + 1)
    : null

  return {
    count: levels.length,
    target: target || null,
    gap: target ? Math.max(0, target - levels.length) : null,
    completion: target ? levels.length / target : null,
    preStory,
    withChapter: covered,
    span,
    chapterDensity: density,
    avatars: [...avatarTally.entries()]
      .map(([id, count]) => ({ id, count, ratio: count / levels.length }))
      .sort((a, b) => b.count - a.count),
  }
}

// ══════════════════════════════════════════════════════════════
// C4 内容密度
// ══════════════════════════════════════════════════════════════

const TEXT_FIELDS = ['summary', 'details', 'fate', 'desc', 'insight', 'label', 'impact', 'book', 'screen']

/**
 * 字段填充率与描述长度。
 *
 * 直接指导补数据方向：哪个字段大面积为空，就是下一轮该补的。
 */
export function contentDensity(bundle) {
  const groups = {
    characters: bundle.characters || [],
    events: bundle.events || [],
    places: bundle.places || [],
    artifacts: bundle.artifacts || [],
    glossary: bundle.glossary || [],
    quotes: bundle.quotes || [],
    levels: bundle.levels || [],
    differences: bundle.differences || [],
    themes: bundle.themes || [],
  }

  const byGroup = []
  for (const [name, list] of Object.entries(groups)) {
    if (!list.length) continue
    const fieldFill = new Map()
    let totalChars = 0
    for (const rec of list) {
      for (const f of TEXT_FIELDS) {
        const v = rec[f]
        if (typeof v === 'string' && v.trim()) {
          fieldFill.set(f, (fieldFill.get(f) || 0) + 1)
          totalChars += v.length
        }
      }
    }
    byGroup.push({
      group: name,
      count: list.length,
      avgChars: Math.round(totalChars / list.length),
      fields: [...fieldFill.entries()]
        .map(([field, filled]) => ({ field, filled, rate: filled / list.length }))
        .sort((a, b) => b.filled - a.filled),
    })
  }
  return byGroup
}

// ══════════════════════════════════════════════════════════════
// 妖怪存活率（ADR-0015）
// ══════════════════════════════════════════════════════════════

/**
 * 妖怪结局分布与存活率。
 *
 * ⚠ 这不是「西游妖怪的普遍规律」，只是**本作品已收录的这批妖怪**的统计。
 *   每一项都带 n，样本量小时不做结论性表述。
 *
 * 定义（必须写清，否则算出来是废数）：
 *   分母 = 有结构化 outcome 的妖怪数，**排除 unknown**
 *   存活 = taken + converted + escaped
 *   存活率 = 存活 / 分母
 *
 * 为什么 unknown 排除在分母外：
 *   「原著没写」不等于「活着」，也不等于「死了」。
 *   把它算进任何一边都是替原著做判断。单独列出，不进率。
 *
 * 为什么 taken 与 converted 分开：
 *   金角银角被太上老君收回（**原主**），红孩儿被观音收编（**新主**）。
 *   前者是「主人来领人」，后者是「被另一家收走」。
 *   在「有无背景」的解读里，这两类意义不同，合并会掩盖差异。
 *
 * @param {object[]} chars bundle().characters
 * @param {object[]} levels bundle().levels
 */
export function demonSurvival(chars = [], levels = []) {
  const demons = chars.filter((c) => c && c.faction === 'demon' && c.silent !== true)

  const tally = { slain: 0, taken: 0, converted: 0, escaped: 0, unknown: 0 }
  const byOutcome = { slain: [], taken: [], converted: [], escaped: [], unknown: [] }
  let missingOutcome = 0

  for (const d of demons) {
    const o = d.outcome
    if (!o || !(o in tally)) {
      missingOutcome++
      continue
    }
    tally[o]++
    byOutcome[o].push({ id: d.id, name: d.name || d.id })
  }

  const denominator = tally.slain + tally.taken + tally.converted + tally.escaped
  const survived = tally.taken + tally.converted + tally.escaped

  // ── 关卡覆盖：有多少难挂了妖怪 ──
  const levelsWithDemons = levels.filter((l) => Array.isArray(l.demons) && l.demons.length > 0)
  const demonIdsInLevels = new Set()
  for (const l of levelsWithDemons) {
    for (const id of l.demons) demonIdsInLevels.add(id)
  }
  // 有结局但没出现在任何关卡里的妖怪 —— 数据缺口，暴露出来
  const notInAnyLevel = demons
    .filter((d) => !demonIdsInLevels.has(d.id))
    .map((d) => ({ id: d.id, name: d.name || d.id }))

  return {
    scope: `本作品已收录的 ${demons.length} 个妖魔`,
    n: demons.length,
    tally,
    byOutcome,
    missingOutcome,
    denominator,
    survived,
    // 分母为 0 时返回 null，不返回 0 —— 「0%」和「算不出来」是两回事
    survivalRate: denominator > 0 ? survived / denominator : null,
    // 按结局的可读中文名
    labels: {
      slain: '被打死',
      taken: '被原主收走',
      converted: '被收编',
      escaped: '逃走',
      unknown: '原著未明写',
    },
    levels: {
      total: levels.length,
      withDemons: levelsWithDemons.length,
      coverage: levels.length > 0 ? levelsWithDemons.length / levels.length : null,
    },
    // ⚠ 这些妖怪有结局但没挂到任何关卡上：关联不全，不是「它们没出场」
    notInAnyLevel,
    // ⚠ 文案必须**不绑定具体作品**。
    //   初版写死「不能表述成『西游妖怪的普遍规律』」，而三国也会调这个函数
    //   （n=0），于是三国页面上出现「西游」二字 —— 通用代码里写死专名，
    //   在第二个作品进来时就会露出来。
    caveat: '分母不含 unknown。样本量小时，这是本批已收录记录的统计，不能当作作品的普遍规律。',
  }
}

// ══════════════════════════════════════════════════════════════
// 汇总入口
// ══════════════════════════════════════════════════════════════

/**
 * 全部计算的汇总。
 *
 * @param {object} bundle 引擎的 bundle() 输出
 * @param {object} opts { target: 目标关卡数 }
 *
 * `target` 省略时**不猜**：缺口与完成度返回 null。
 * 目标数必须由调用方给出（面板从数据层的 LEVEL_TARGET 取，工具由 args 传），
 * 猜一个默认值会让「20/81」变成「20/20」这种假完成。
 */
export function computeAll(bundle, opts = {}) {
  const chars = bundle.characters || []
  const levels = bundle.levels || []
  const n = chars.length

  const deg = degreeCentrality(chars)
  const btw = betweennessCentrality(chars)
  const nameOf = new Map(chars.map((c) => [c.id, c.name || c.id]))
  const label = (rows) => rows.slice(0, 8).map((r) => ({ ...r, name: nameOf.get(r.id) || r.id }))

  return {
    // 每一项都带 scope 与 n —— 范围不清的数字是误导
    centrality: {
      scope: `本作品已收录的 ${n} 位人物子图`,
      n,
      degree: label(deg),
      betweenness: label(btw),
      // 完整介数表（按 id 索引）：度前几名不一定在介数前 8，
      // 调用方要按 id 查就得有全量，否则会出现「—」
      betweennessAll: Object.fromEntries(btw.map((r) => [r.id, r.betweenness])),
      degreeAll: Object.fromEntries(deg.map((r) => [r.id, r.degree])),
    },
    graph: result(graphMetrics(chars), `本作品已收录的 ${n} 位人物子图`, n,
      '节点数少于全集，密度与路径长度只在该子图内成立'),
    factions: factionEdges(chars),
    canon: canonProfile(bundle),
    verify: verifyProfile(bundle),
    levels: levelProfile(levels, opts.target),
    demons: demonSurvival(chars, levels),
    density: contentDensity(bundle),
  }
}
