/**
 * 诊断工具：用浏览器等价方式加载 client.js。
 *
 * 用途：面板空白时先跑这个，确认是「模块加载失败」还是「数据取不到」。
 * 它模拟 window.__ModuleLoader__ 与 require('react')，真正执行 factory 与 apply。
 *
 * 运行：node progress/reports/_load-client.mjs
 */
import fs from 'node:fs'
import vm from 'node:vm'

const file = 'D:/DeepSeekBook/plugins/classics/client.js'
const source = fs.readFileSync(file, 'utf8')

let loaded = null

const ReactStub = {
  createElement: (type, props, ...children) => ({ type, props, children }),
  useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
  useEffect: () => {},
  useMemo: (fn) => fn(),
  useRef: (v) => ({ current: v }),
  Fragment: 'Fragment',
}

const sandbox = {
  console,
  window: {},
  document: { createElement: () => ({}) },
  navigator: { language: 'zh-CN' },
  setTimeout,
  clearTimeout,
  fetch: async () => ({ ok: true, json: async () => ({}) }),
}
sandbox.window.__ModuleLoader__ = { load(spec) { loaded = spec } }
sandbox.globalThis = sandbox

const ctx = vm.createContext(sandbox)

try {
  vm.runInContext(source, ctx, { filename: file, timeout: 5000 })
} catch (e) {
  console.log('✗ 执行失败：', e.message)
  console.log(e.stack?.split('\n').slice(0, 5).join('\n'))
  process.exit(1)
}

if (!loaded) { console.log('✗ 没有调用 __ModuleLoader__.load'); process.exit(1) }
console.log('✓ 调用了 __ModuleLoader__.load')
console.log('  id:', loaded.id)

if (typeof loaded.factory !== 'function') { console.log('✗ factory 不是函数'); process.exit(1) }
console.log('✓ factory 是函数')

const require = (name) => {
  if (name === 'react') return ReactStub
  throw new Error(`未知模块：${name}`)
}

let mod
try {
  mod = loaded.factory(require)
} catch (e) {
  console.log('✗ factory 执行抛错：', e.message)
  console.log(e.stack?.split('\n').slice(0, 6).join('\n'))
  process.exit(1)
}
console.log('✓ factory 执行成功')
console.log('  返回键:', Object.keys(mod || {}).join(', '))

if (typeof mod?.apply !== 'function') { console.log('✗ 没有 apply 函数'); process.exit(1) }
console.log('✓ 有 apply 函数')
console.log('  inject:', JSON.stringify(mod.inject))

const registered = []
const fakeCtx = {
  get: () => null,
  slots: {
    inject(name, fn) { fn() },
    register(spec, comp) { registered.push({ spec, comp }) },
  },
  effect(fn) { return fn() },
}

try {
  mod.apply(fakeCtx)
} catch (e) {
  console.log('✗ apply 抛错：', e.message)
  console.log(e.stack?.split('\n').slice(0, 8).join('\n'))
  process.exit(1)
}
console.log('✓ apply 执行成功')
for (const r of registered) console.log('  注册:', r.spec.name, r.spec.id ?? r.spec.key)

for (const r of registered) {
  if (typeof r.spec.label === 'function') {
    try {
      console.log('  label thunk →', JSON.stringify(r.spec.label()))
    } catch (e) {
      console.log('✗ label thunk 抛错：', e.message)
      process.exit(1)
    }
  }
}

// client 请求的路径（与 G20 同源判据）
console.log('\n=== client 请求的路径 ===')
for (const m of source.matchAll(/getJSON\(\s*[`'"]([^`'"]+)[`'"]/g)) {
  if (m[1].startsWith('/')) console.log('  ', m[1])
}

console.log('\n全部通过。')
