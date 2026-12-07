/**
 * G21 · 面板读取的字段必须真实存在于路由返回结构中。
 *
 * 为什么需要这条（2026-12-02 P0 实施时发现）：
 *
 *   把 18 条路由接进面板时，`GraphView` 用同一套逻辑处理两个接口：
 *     全图   /graph        → { nodes, edges }
 *     聚焦   /graph?focus= → { id, neighbors: [{character, label, type}] }
 *   我按全图形态写了 `graph.nodes || graph.neighbors`，于是聚焦时：
 *     - nodes 取到的是 neighbors 数组（元素没有 id/name，全是 undefined）
 *     - edges 取不到（该形态没有 edges 字段）
 *   结果是**聚焦后整张图渲染成空白**，但没有任何报错。
 *
 *   这类缺陷的共同点：**字段名写错不会抛错，只会静默渲染空**。
 *   G20 只判「路径能否命中路由」，命中之后读什么字段它管不到。
 *   G8 判「面板用的函数有没有对应工具」，也不看返回结构。
 *
 * 判据：
 *   ① 从 client.js 抽出 `data.<field>` 与 `graph.<field>` 这类读取
 *   ② 对每条 client 实际请求的路由，真实调用一次
 *   ③ 断言：被读取的顶层字段，必须在返回结构里存在（或在其归一化分支里）
 *
 * 豁免：client 里对**已知非顶层**结构的读取（如 record.relations）不判，
 *       只判从路由响应直接解构的那一层。用 RESOURCE_READS 白名单维护。
 */
import path from 'node:path'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { issue, resolveWorkDir } from './lib/core.mjs'

export const RULE = 'G21'

/**
 * client 里从「路由响应」直接读取的变量名 → 对应的路由 op。
 *
 * 只有这些变量的字段读取会被检查。新增路由接入时在这里登记。
 *
 * ⚠ 初版按变量名全局匹配，结果 `res` 这个常见名字在 SearchBox / PathFinder /
 *   JourneyView 里各有一份，且 `fetch` 的 Response 也叫 res —— 于是
 *   `res.ok` / `res.json` / `res.status` 全被当成字段读错，报出 8 条误报。
 *
 *   修法：不按变量名匹配，改按**组件作用域**切分。每个组件单独取源码片段，
 *   在片段内匹配该组件的变量。这样同名变量不会串味。
 */
export const RESOURCE_READS = {
  data: 'bundle',
  res: 'search-all',
  graph: 'graph',
}

/**
 * 同一变量名在不同组件里指向**不同路由**时的覆盖表。
 *
 * ⚠ 2026-12-03 发现 G21 有盲区：
 *   `Reader` 与 `AnalysisView` 都用一个叫 `data` 的变量，但来源完全不同 ——
 *     Reader       getJSON(`/bundle/...`)  → { characters, events, ... }
 *     AnalysisView getJSON(`/compute/...`) → { centrality, graph, demons, ... }
 *   `RESOURCE_READS` 只能登记 `data → bundle`，于是 AnalysisView 的
 *   `data.*` 读取**从未被检查过**。
 *
 *   验证方法：把 client 里 `data.factionTimeline` 改成不存在的
 *   `data.factionTimelineBOGUS`，G21 依然 PASS —— 门禁通过不等于门禁覆盖。
 *
 * 修法：按「组件名 → 变量 → 路由」登记。命中 COMPONENT_READS 的组件优先用它，
 *      否则回落到 RESOURCE_READS。新增读 compute 的组件时必须在此登记。
 */
export const COMPONENT_READS = {
  AnalysisView: { data: 'compute' },
  // 2026-12-07 P4：AI 问答组件读多条路由。按组件登记，避免同名变量串味（边界15）。
  // 注意：AIView 里 r / m / st 都短暂承接响应，G21 会按这些变量名抓字段读取。
  AIView: { r: 'ai-history', m: 'models' },
}

/**
 * 同一路由的**多形态字段**：某字段只在特定参数下才出现。
 *
 * 为什么需要这张表：`/graph` 有两个形态，返回结构完全不同——
 *   无参   → { nodes, edges }
 *   focus= → { id, neighbors }
 * GraphView 同时读这五个字段（用 `graph.nodes || graph.neighbors` 分派），
 * 这是**正确设计**。若只按无参形态判定，`neighbors` / `id` 会被误报。
 *
 * 判据因此改为：字段只要在**该路由的任一已知形态**中存在即合法。
 * 新增多形态路由时必须在此登记，否则会误报。
 */
export const MULTI_SHAPE = {
  graph: ['id', 'neighbors'],
}

/** 按 `function Name(` 切出每个组件的源码片段。 */
export function componentScopes(source) {
  const marks = []
  for (const m of source.matchAll(/\bfunction\s+([A-Z][A-Za-z0-9]*)\s*\(/g)) {
    marks.push({ name: m[1], start: m.index })
  }
  const scopes = new Map()
  for (let i = 0; i < marks.length; i++) {
    const end = i + 1 < marks.length ? marks[i + 1].start : source.length
    scopes.set(marks[i].name, source.slice(marks[i].start, end))
  }
  return scopes
}

/** 抽出某个变量上读取的顶层字段。 */
export function fieldsOf(source, varName) {
  const re = new RegExp(`\\b${varName}\\s*\\.\\s*([A-Za-z_$][\\w$]*)`, 'g')
  const out = new Set()
  for (const m of source.matchAll(re)) out.add(m[1])
  return out
}

/**
 * 从 client 源码找出「某变量对应哪条路由」的实证。
 * 只做存在性判断，不追求精确匹配。
 */
export function usesRoute(source, op) {
  return new RegExp(`['\`"]\\/` + op.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + `[\\/'\`$]`).test(source)
}

/**
 * 只在「同时读取该变量 + 调用该路由」的组件片段里判定字段。
 *
 * @returns {{component: string, fields: Set<string>}[]}
 */
export function resourceScopes(clientSrc, varName, op) {
  const out = []
  for (const [name, src] of componentScopes(clientSrc)) {
    if (!usesRoute(src, op)) continue
    const fields = fieldsOf(src, varName)
    if (fields.size) out.push({ component: name, fields })
  }
  return out
}

/** 真实执行 host 的 apply，返回路由表。 */
export async function captureRoutes(hostPath) {
  const routes = []
  const noop = () => () => {}
  const fakeCtx = {
    effect: (fn) => fn(),
    inject(deps, fn) {
      if (deps.includes('tools')) fn({ tools: { register: noop }, effect: (f) => f() })
      if (deps.includes('webServer')) fn({
        webServer: { register: (r) => { routes.push(r); return () => {} } },
        connection: {}, effect: (f) => f(),
      })
    },
  }
  try {
    const mod = await import(pathToFileURL(hostPath).href + '?g21=' + Date.now())
    if (typeof mod.apply === 'function') mod.apply(fakeCtx, {})
  } catch (e) {
    return { routes, error: e.message }
  }
  return { routes }
}

function findRoute(routes, pathname) {
  const exact = routes.find((r) => r.kind === 'exact' && pathname === r.path)
  if (exact) return exact
  let best
  for (const r of routes) {
    if (r.kind !== 'prefix') continue
    if (pathname === r.path || pathname.startsWith(r.path + '/')) {
      if (!best || r.path.length > best.path.length) best = r
    }
  }
  return best
}

/** 调一次路由，拿 JSON。 */
export async function callRoute(routes, url) {
  const route = findRoute(routes, url.split('?')[0])
  if (!route) return { __noRoute: true }
  let body = null
  const req = { url, headers: {}, method: 'GET' }
  const res = { statusCode: 200, setHeader() {}, writeHead() {}, end(b) { body = b } }
  try {
    await route.handler(req, res)
  } catch (e) {
    return { __err: e.message }
  }
  try {
    return JSON.parse(body)
  } catch {
    return { __raw: String(body).slice(0, 100) }
  }
}

export async function run(ctx) {
  const out = []

  for (const work of ctx.works) {
    const dir = resolveWorkDir(work)
    const clientPath = path.join(dir, 'client.js')
    const hostPath = path.join(dir, 'index.js')
    if (!fs.existsSync(clientPath) || !fs.existsSync(hostPath)) continue

    const clientSrc = fs.readFileSync(clientPath, 'utf8')
    const baseMatch = clientSrc.match(/const PATH = '([^']+)'/)
    if (!baseMatch) continue
    const base = baseMatch[1]

    const { routes, error } = await captureRoutes(hostPath)
    if (error || !routes.length) continue

    // ⚠ 不能用写死的包名拼 URL。fixture 里的 BASE 是未替换的占位符
    //   （`/plugins/__PLUGIN_ID__`），用真实包名拼路径会全部 __noRoute，
    //   于是门禁静默跳过、mutant 永远不失败 —— fixture 缺陷伪装成门禁通过。
    //   正确做法：从**实际注册的路由**里取真实前缀。
    const prefixOf = (op) => {
      const hit = routes.find((r) => r.kind === 'prefix' && r.path.endsWith('/' + op))
      return hit ? hit.path : null
    }

    // 每个登记的资源变量，检查它读的字段是否真在返回结构里。
    //
    // ⚠ 2026-12-03 修盲区：同名变量在不同组件里可能指向不同路由
    //   （Reader.data → /bundle，AnalysisView.data → /compute）。
    //   只按变量名登记会让后者**从未被检查**。
    //   所以这里把「组件级登记」展开成 (组件, 变量, 路由) 三元组一起遍历。
    const targets = []
    for (const [varName, op] of Object.entries(RESOURCE_READS)) {
      targets.push({ varName, op, component: null })
    }
    for (const [component, map] of Object.entries(COMPONENT_READS)) {
      for (const [varName, op] of Object.entries(map)) {
        targets.push({ varName, op, component })
      }
    }

    for (const { varName, op, component } of targets) {
      if (!usesRoute(clientSrc, op)) continue // client 没用这条路由

      // 只在「同时读该变量 + 调该路由」的组件片段里判定，避免同名变量串味。
      // 指定了 component 时，进一步收窄到该组件。
      let scopes = resourceScopes(clientSrc, varName, op)
      if (component) scopes = scopes.filter((s) => s.component === component)
      if (!scopes.length) continue

      // 用默认书调一次该路由
      //
      // ⚠ 同一路由可能有**多个形态**（/graph 与 /graph?focus= 返回结构完全不同）。
      //   只调无参形态会误报：GraphView 读 graph.neighbors 是合法的，
      //   但只有聚焦形态才有这个字段。
      //   所以对带可选参数的路由，额外用一组「典型参数」再调一次，
      //   字段只要在**任一形态**中存在就算合法。
      const opPrefix = prefixOf(op)
      if (!opPrefix) continue
      // ⚠ work id 不能用 ctx 里的 `work.id`。
      //   fixture 的 work.id 是 'fixture'，但 fixture 的 catalog 里
      //   真实 id 是 `__WORK_SLUG__`（母版占位符未替换）。
      //   用 'fixture' 调路由会返回 `{ error: 'unknown work' }`，
      //   被下面的 `if (body.error) continue` 跳过 → okCount=0 → 整节静默跳过
      //   → mutant 永不失败。这是「fixture 缺陷伪装成门禁通过」的第三次出现。
      //
      //   注意两点：
      //     ① catalog 是 **exact** 路由（不是 prefix），不带 work id
      //     ② 返回字段是 `books`（不是 works），另有 `defaultWork`
      const catRoute = routes.find((r) => r.path.endsWith('/catalog'))
      let realWorkId = work.id
      if (catRoute) {
        const cat = await callRoute(routes, catRoute.path)
        const list = Array.isArray(cat?.books) ? cat.books : Array.isArray(cat?.works) ? cat.works : []
        const ids = list.map((w) => w?.id).filter(Boolean)
        if (ids.includes(work.id)) realWorkId = work.id
        else if (typeof cat?.defaultWork === 'string' && cat.defaultWork) realWorkId = cat.defaultWork
        else if (ids.length) realWorkId = ids[0]
      }

      const urls = [`${opPrefix}/${realWorkId}`]
      if (op === 'graph') {
        // focus 必须用**真实存在的 id**，否则引擎返回 {error:'not found'}，
        // 探测不到聚焦形态。先从 bundle 取第一个角色。
        const bundleBody = await callRoute(routes, `${prefixOf('bundle')}/${realWorkId}`)
        const firstChar = bundleBody && !bundleBody.__err && Array.isArray(bundleBody.characters)
          ? bundleBody.characters[0]
          : null
        if (firstChar && firstChar.id) {
          urls.push(`${opPrefix}/${realWorkId}?focus=${encodeURIComponent(firstChar.id)}`)
        }
      }
      if (op === 'search-all') urls.push(`${opPrefix}/${work.id}?query=${encodeURIComponent('的')}`)

      const present = new Set()
      let okCount = 0
      for (const url of urls) {
        const body = await callRoute(routes, url)
        if (body.__noRoute || body.__err || body.__raw) continue
        // ⚠ 错误响应（如 { error: 'unknown work' }）不是业务结构。
        //   fixture 的 work id 常不在 catalog 里，若把错误响应当成正常结构比对，
        //   golden 会因「data.characters 不存在」整片报错 —— 误报。
        if (body.error) continue
        okCount++
        for (const k of Object.keys(body)) present.add(k)
      }
      // 一条有效响应都没有 → 无法判定，跳过（不制造假通过也不制造假失败）
      if (!okCount || !present.size) continue

      // 归一化分支可能引入的字段（如聚焦形态把 neighbors 转成 nodes/edges）
      // 这里只判「顶层直接读」的字段，避免误报归一化后的产物。
      //
      // MULTI_SHAPE 登记的是「同一路由多形态各自特有」的字段：
      //   /graph 无参 → {nodes,edges}，focus= → {id,neighbors}
      // 探测不到聚焦形态时（fixture 数据太少），neighbors/id 不该算错。
      const NORMALIZED = new Set(['nodes', 'edges', 'links', 'length', ...(MULTI_SHAPE[op] || [])])
      // fetch 的 Response 属性不属于业务字段
      const FETCH_API = new Set(['ok', 'status', 'json', 'text', 'headers'])

      for (const { component, fields } of scopes) {
        const missing = [...fields].filter(
          (f) => !present.has(f) && !NORMALIZED.has(f) && !FETCH_API.has(f),
        )
        for (const f of missing) {
          out.push(issue(RULE, work.id, 'client.js', `${component}: ${varName}.${f} 在 /${op} 返回结构中不存在`, {
            expected: `字段 ${f} 存在于 /${op} 的响应（实有：${[...present].join(', ')}）`,
            actual: `读取了 ${varName}.${f}，返回里没有`,
          }))
        }
      }
    }
  }

  return out
}

export const meta = { id: RULE, title: '面板读取字段与路由响应一致', level: 'work' }
