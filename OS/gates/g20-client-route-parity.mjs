/**
 * G20 · client 请求路径必须能被 host 路由命中（跨半部联测）。
 *
 * 为什么需要这条（2026-12-02 事故直接产物）：
 *   那次「插件与 URL 都打不开」的根因是 client 请求 `/bundle/<work>`，
 *   而 host 注册的 prefix 路径带了尾部斜杠 `/bundle/`。
 *   DSH 的判据是 `pathname === prefix || pathname.startsWith(prefix + '/')`，
 *   带尾部斜杠就变成要求 `//`，**路由注册成功但永远命中不到**。
 *
 *   已有门禁全部漏过，因为它们分别只看一侧：
 *     - G8 判「面板用的 engine 函数有没有对应工具」（逻辑层，不看 URL）
 *     - G16 判 client 模块外壳形态（语法层，不看 URL）
 *     - G17 判工具 schema 形态（不看 URL）
 *     - 实例 selfcheck 判路由数量与形态（不看 client 请求什么）
 *   两侧各自都对、合起来错位 —— 「分项断言不验整体」的又一次复发。
 *
 * ── 实现方式（2026-12-02 第二次修正，重要）──────────────────
 *
 * 初版用**静态正则解析** index.js 推导路由表。它自己写错过三次：
 *   ① 把 `getJSON` 内部 `fetch(`${PATH}${path}`)` 的 `${path}` 当成请求路径
 *   ② 常量抽取用了 $ 锚点，Windows 的 \r 让正则整体失配
 *   ③ 动态拼接 `const path = BASE + '/' + op + '/'` 被当成常量，
 *      得到 `/plugins/<id>/` 这条**万能前缀**，任何请求都匹配 → 永远 PASS
 *
 * 而最致命的是第 ④ 点：**它推导路由，而不是读取真实注册**。
 * 于是 `opPath` 改成带斜杠后，G20 仍按自己"不带斜杠"的假设推导，
 * 照样报 PASS —— 门禁与它要检查的代码是两份实现，天然会漂移。
 *
 * 现在改为**真正执行 `apply()`**，用假 ctx 捕获实际注册的 (kind, path)。
 * 不再解析源码，因此不可能与真实行为漂移。
 */
import path from 'node:path'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { issue, resolveWorkDir } from './lib/core.mjs'

export const RULE = 'G20'

/** 从 client 源码抽出请求路径模板。 */
export function clientPaths(source) {
  const out = []
  // getJSON(`/bundle/${...}`) / getJSON('/catalog')
  //
  // 注意：`getJSON` 自身实现里有 `fetch(`${PATH}${path}`)`，
  // 那里的 `${path}` 是形参不是请求路径。所以只认**以 / 开头的字面量**。
  for (const m of source.matchAll(/getJSON\(\s*[`'"]([^`'"]+)[`'"]/g)) {
    const tpl = m[1]
    if (!tpl.startsWith('/')) continue
    out.push(tpl)
  }
  // fetch(`${PATH}/x`)：PATH 之后的字面量部分
  for (const m of source.matchAll(/fetch\(\s*`\$\{PATH\}([^`]*)`/g)) {
    const tpl = m[1]
    if (!tpl.startsWith('/')) continue
    out.push(tpl)
  }
  return out
}

/** 把含 ${...} 的模板展开成可匹配的样本。 */
export function expandTemplate(tpl) {
  if (!tpl.includes('${')) return [tpl]
  return [tpl.replace(/\$\{[^}]*\}/g, 'xiyouji')]
}

/**
 * 真正执行 host 的 apply()，返回它注册的 (kind, path) 列表。
 *
 * 这是本门禁的核心：**不解析源码，跑一遍**。
 * @returns {Promise<{routes: {kind:string,path:string}[], error?: string}>}
 */
export async function captureRoutes(hostPath) {
  const routes = []
  const noop = () => () => {}

  const fakeCtx = {
    effect: (fn) => fn(),
    inject(deps, fn) {
      if (deps.includes('tools')) {
        fn({ tools: { register: noop }, effect: (f) => f() })
      }
      if (deps.includes('webServer')) {
        fn({
          webServer: { register: (r) => { routes.push({ kind: r.kind, path: r.path }); return () => {} } },
          connection: {},
          effect: (f) => f(),
        })
      }
    },
  }

  try {
    // 带时间戳的 query 规避 ESM 模块缓存（同一 work 在多次 run 间会被复用）
    const mod = await import(pathToFileURL(hostPath).href + '?g20=' + Date.now())
    if (typeof mod.apply !== 'function') {
      return { routes, error: 'index.js 没有导出 apply()' }
    }
    mod.apply(fakeCtx, {})
  } catch (e) {
    return { routes, error: `apply() 抛错：${e.message}` }
  }
  return { routes }
}

/** DSH 的真实匹配语义（dsh-host-webserver/src/index.ts:802）。 */
export function dshMatches(route, url) {
  if (route.kind === 'exact') return url === route.path
  // if (pathname !== prefix && !pathname.startsWith(`${prefix}/`)) continue
  return url === route.path || url.startsWith(route.path + '/')
}

export async function run(ctx) {
  const out = []

  for (const work of ctx.works) {
    const dir = resolveWorkDir(work)
    const clientPath = path.join(dir, 'client.js')
    const hostPath = path.join(dir, 'index.js')
    if (!fs.existsSync(clientPath) || !fs.existsSync(hostPath)) continue

    const clientSrc = fs.readFileSync(clientPath, 'utf8')

    // 从 client 里取 BASE（必须与 host 一致，否则整体错位）
    const baseMatch = clientSrc.match(/const PATH = '([^']+)'/)
    if (!baseMatch) continue
    const clientBase = baseMatch[1]

    // ① 真实执行 apply()，拿到实际注册的路由
    const { routes, error } = await captureRoutes(hostPath)
    if (error) {
      out.push(issue(RULE, work.id, 'index.js', error, {
        expected: 'apply(ctx) 正常完成并注册路由',
        actual: '抛错或未导出',
      }))
      continue
    }
    if (!routes.length) continue // 无路由的插件不适用本门禁（别的门禁管注册形态）

    // ② prefix 路径不得带尾部斜杠
    //
    // DSH 判据是 `pathname === prefix || pathname.startsWith(prefix + '/')`。
    // 若 prefix 以 '/' 结尾，拼出来是 '//'，任何真实 URL 都不匹配 ——
    // 路由注册成功但永远命中不到，表现为「书架能开、点进去 404」。
    for (const r of routes) {
      if (r.kind !== 'prefix') continue
      if (r.path.endsWith('/')) {
        out.push(issue(RULE, work.id, 'index.js', `prefix 路由带尾部斜杠：${r.path}`, {
          expected: 'prefix 路径不带尾部斜杠（DSH 会拼成 //，永不匹配）',
          actual: `${r.path} → 实际要求 ${r.path}/`,
        }))
      }
    }

    // ③ client 的每个请求都必须命中某条真实注册的路由
    const tpls = clientPaths(clientSrc)
    for (const tpl of tpls) {
      for (const concrete of expandTemplate(tpl)) {
        const url = clientBase + concrete
        if (routes.some((r) => dshMatches(r, url))) continue
        out.push(issue(RULE, work.id, 'client.js', `client 请求的路径没有对应路由：${tpl}`, {
          expected: `命中 host 实际注册的某条 exact/prefix 路由（共 ${routes.length} 条）`,
          actual: `${url} 无匹配`,
        }))
      }
    }
  }

  return out
}

export const meta = { id: RULE, title: 'client 请求路径可命中 host 路由', level: 'work' }
