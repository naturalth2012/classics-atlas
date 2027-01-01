/**
 * 全书 × 全 tab 渲染冒烟 v2：复用 _runtime-smoke.mjs 的 __testExpose 注入法
 * 拿到 factory 闭包内的 Reader / Shelf，用**真实 bundle 数据**逐 tab 执行组件函数。
 * React 渲染期抛错在真实应用中 = 白屏（无 error boundary）。
 * 2027-01-01：排查金瓶梅白屏。
 */
import fs from 'node:fs'
import vm from 'node:vm'
import { loadBook } from '../../plugins/classics/catalog.js'
import { createEngine } from '../../plugins/classics/engine.js'

const FILE = 'D:/DeepSeekBook/plugins/classics/client.js'
let src = fs.readFileSync(FILE, 'utf8')

const anchor = '      },\n    }\n  },\n})'
const injectAt = src.lastIndexOf(anchor)
if (injectAt < 0) { console.log('✗ 找不到 factory 结尾'); process.exit(1) }
const injection = `
      __testExpose() {
        if (globalThis && globalThis.__EXPOSE__) {
          globalThis.__EXPOSE__.Reader = Reader
          globalThis.__EXPOSE__.Shelf = Shelf
          globalThis.__EXPOSE__.translate = translate
        }
      },
`
src = src.slice(0, injectAt + '      },'.length) + injection + src.slice(injectAt + '      },'.length)

const calls = []
const React = {
  createElement(type, props, ...children) { calls.push(type); return { type, props: props || {}, children } },
  Fragment: Symbol('Fragment'),
  useState(init) { return [typeof init === 'function' ? init() : init, () => {}] },
  useEffect() { return undefined },
  useLayoutEffect() { return undefined },
  useRef(v) { return { current: v } },
  useMemo(fn) { return fn() },
  useCallback(fn) { return fn },
  useReducer() { return [null, () => {}] },
  useContext() { return null },
}

const noop = () => {}
const store = {}
const win = {
  location: { hash: '', pathname: '/', search: '' },
  history: { replaceState: noop, pushState: noop },
  addEventListener: noop, removeEventListener: noop,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v) }, removeItem: (k) => { delete store[k] } },
  fetch: async () => ({ ok: true, json: async () => ({}) }),
  matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop }),
  requestAnimationFrame: noop,
  __ModuleLoader__: { load(entry) { win.__CAPTURED_FACTORY__ = entry.factory } },
}
const doc = {
  createElement: () => ({ style: {}, setAttribute: noop, addEventListener: noop, click: noop, remove: noop }),
  body: { appendChild: noop, removeChild: noop },
  addEventListener: noop, removeEventListener: noop, activeElement: null, querySelector: () => null,
}
const sandbox = {
  window: win, document: doc, console, setTimeout, clearTimeout,
  Buffer, URL, URLSearchParams, TextEncoder, TextDecoder, Intl,
  fetch: win.fetch, location: win.location, navigator: { language: 'zh-CN', clipboard: {} },
  requestAnimationFrame: noop,
  __EXPOSE__: {},
  Math, Date, JSON, Map, Set, Promise, RegExp, Array, Object, String, Number, Error,
  ResizeObserver: class { observe() {} disconnect() {} },
  MutationObserver: class { observe() {} disconnect() {} },
  IntersectionObserver: class { observe() {} disconnect() {} },
  CustomEvent: class {},
  history: win.history,
  localStorage: win.localStorage,
}
sandbox.globalThis = sandbox

let fail = 0, pass = 0
try {
  vm.createContext(sandbox)
  vm.runInContext(src, sandbox, { filename: 'client.js' })
  console.log('  ✓ client.js 模块初始化无异常')
} catch (e) {
  console.log('  ✗ 模块初始化抛异常:', e.message)
  process.exit(1)
}

const factory = win.__CAPTURED_FACTORY__
const ctx = {
  get: (k) => k === 'locale' ? { current: () => 'zh', subscribe: () => noop } : null,
  slots: { register: noop, inject: (k, fn) => { try { fn(ctx) } catch {} } },
  inject: (k, fn) => { try { fn(ctx) } catch {} },
  on: noop, effect: (fn) => { try { fn() } catch {} },
}
const api = factory((name) => (name === 'react' ? React : {}))
api.apply(ctx)
api.__testExpose()
const { Reader, Shelf, translate } = sandbox.__EXPOSE__
const t = translate

const TABS = ['overview', 'guides', 'ai', 'characters', 'search', 'relations', 'graph', 'path',
  'journey', 'faction', 'analysis', 'timeline', 'differences', 'themes', 'quotes', 'works',
  'entries', 'plot', 'ask', 'quiz', 'lore', 'levels']

for (const w of ['xiyouji', 'sanguo', 'hongloumeng', 'jinpingmei']) {
  const b = createEngine(await loadBook(w)).bundle({})
  for (const tab of TABS) {
    const name = `${w}/${tab}`
    try { Reader({ t, workId: w, data: b, tab }); pass++; console.log(`  ✓ ${name}`) }
    catch (err) {
      fail++
      console.log(`  ✗ ${name} → ${err.message}`)
      console.log('    ' + (err.stack || '').split('\n').slice(1, 4).join('\n    '))
    }
  }
  try { Shelf({ t, books: [b.counts] }); pass++; console.log(`  ✓ ${w}/Shelf`) }
  catch (err) { fail++; console.log(`  ✗ ${w}/Shelf → ${err.message}`) }
}

console.log(`\n${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
