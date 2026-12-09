/**
 * 真实执行 client.js，然后在 factory 闭包内渲染 Reader 的骨架屏阶段。
 *
 * 与抽取函数体不同：本脚本把 Reader 的函数定义**连同 factory 的所有模块级常量**
 * 一起放进同一个 Function 作用域，避免 PREF_TAB / readPref 等未定义。
 *
 * 做法：在 factory 末尾 factory 源码里注入一段「测试钩子」，把 Reader 暴露到
 * globalThis，然后正常调 factory，再用 stub props 调 Reader(data=null)。
 */
import fs from 'node:fs'
import vm from 'node:vm'

const FILE = 'D:/DeepSeekBook/plugins/classics/client.js'
let src = fs.readFileSync(FILE, 'utf8')

// factory 返回对象形如：{ apply(ctx) { ... }, }，末尾是
//   `      },\n    }\n  },\n})`
// 在 `    }`（返回对象闭合）之前注入一个方法，保证语法合法。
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

// ── React stub：真正调用组件函数 ───────────────────────────────
const calls = []
const React = {
  createElement(type, props, ...children) {
    calls.push(type)
    return { type, props: props || {}, children }
  },
  Fragment: Symbol('Fragment'),
  useState(init) { return [typeof init === 'function' ? init() : init, () => {}] },
  useEffect() { return undefined },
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
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v) } },
  fetch: async () => ({ ok: true, json: async () => ({}) }),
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
  fetch: win.fetch, location: win.location, navigator: { language: 'zh-CN' },
  requestAnimationFrame: noop,
  __EXPOSE__: {}, __FACTORY__: null,
  Math, Date, JSON, Map, Set, Promise, RegExp, Array, Object, String, Number, Error,
}
sandbox.globalThis = sandbox

let fail = 0
try {
  vm.createContext(sandbox)
  vm.runInContext(src, sandbox, { filename: 'client.js' })
  console.log('  ✓ client.js 模块初始化无异常')
} catch (e) {
  console.log('  ✗ 模块初始化抛异常:', e.message)
  console.log(e.stack?.split('\n').slice(0, 6).join('\n'))
  process.exit(1)
}

const factory = win.__CAPTURED_FACTORY__
if (!factory) { console.log('  ✗ factory 未捕获'); process.exit(1) }

const ctx = {
  get: (k) => k === 'locale' ? { current: () => 'zh', subscribe: () => noop } : null,
  slots: { register: noop, inject: (k, fn) => { try { fn(ctx) } catch {} } },
  inject: (k, fn) => { try { fn(ctx) } catch {} },
  on: noop, effect: (fn) => { try { fn() } catch {} },
}
try {
  const api = factory(name => name === 'react' ? React : {})
  if (api && api.apply) api.apply(ctx)
  if (api && api.__testExpose) api.__testExpose()
  console.log('  ✓ factory + apply 无异常')
} catch (e) {
  console.log('  ✗ factory/apply 抛异常:', e.message)
  console.log(e.stack?.split('\n').slice(0, 8).join('\n'))
  fail++
}

const exposed = sandbox.__EXPOSE__
console.log(`  · 暴露的组件: ${Object.keys(exposed).join(', ')}`)

// ── 渲染 Reader 的骨架屏阶段（data=null）─────────────────────
const Reader = exposed.Reader
if (typeof Reader !== 'function') {
  console.log('  ✗ Reader 未暴露')
  process.exit(1)
}
const t = exposed.translate || (k => k)
const props = { t, workId: 'xiyouji', onBack: noop, book: { id: 'xiyouji' } }

// 注意：Reader 内部 getJSON 是异步，首次渲染 data=null 会走骨架屏 return。
// 若 hash effect 有 TDZ / hook 顺序错误，这里必抛。
try {
  const out = Reader(props)
  console.log('  ✓ Reader 首帧（骨架屏阶段）执行无异常')
  console.log(`    返回元素 type=${out && out.type === 'div' ? 'div' : String(out && out.type).slice(0, 30)}`)
} catch (e) {
  console.log('  ✗ Reader 首帧抛异常:', e.message)
  console.log(e.stack?.split('\n').slice(0, 10).join('\n'))
  fail++
}

// ── hook 数一致性的静态验证 ──────────────────────────────────
// React 要求每个渲染路径的 hook 调用序列完全一致。
// 首帧走骨架屏 return，第二帧走完整渲染；两帧之前的所有 hook 必须相同。
// 我们的 stub useState 不计数，这里改用文本检查：
//   所有 React.use* 调用必须出现在第一个提前 return（骨架屏 / error）之前。
const rawSrc = fs.readFileSync(FILE, 'utf8')
const readerMatch = rawSrc.match(/function Reader\(props\)\s*\{/)
if (readerMatch) {
  const start = readerMatch.index
  let d = 1, i = start + readerMatch[0].length
  for (; i < rawSrc.length && d > 0; i++) { if (rawSrc[i] === '{') d++; else if (rawSrc[i] === '}') d-- }
  const body = rawSrc.slice(start, i)
  const blines = body.split('\n')
  let firstReturn = 0
  const late = []
  for (let k = 0; k < blines.length; k++) {
    if (!firstReturn && /^\s{6}return\b/.test(blines[k])) firstReturn = k
    if (/React\.use(State|Effect|Ref|Memo|Callback)\(/.test(blines[k]) && firstReturn && k > firstReturn) {
      late.push(k + 1)
    }
  }
  if (late.length) {
    console.log(`  ✗ Reader 在提前 return 之后仍有 hook（行 ${late.join(',')}）→ 第二帧 hook 数变化会白屏`)
    fail++
  } else {
    console.log('  ✓ Reader 所有 hook 在提前 return 之前（两帧 hook 数一致）')
  }
}

console.log(`\n${fail ? fail + ' 项失败' : '全部通过'}`)
process.exit(fail ? 1 : 0)
