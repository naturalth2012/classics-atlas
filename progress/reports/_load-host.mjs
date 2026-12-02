/**
 * 诊断工具：用真实 Host 契约加载 index.js，列出注册的工具与路由。
 *
 * 用途：当「面板打不开 / 路由 404」时，先跑这个确认 Host 半部本身是否正常。
 * 它能区分两种情况：
 *   - 这里就失败 → 代码问题
 *   - 这里正常，但运行时 404 → 进程未加载新代码（需重启）
 *
 * 运行：node progress/reports/_load-host.mjs
 */
const mod = await import('file:///D:/DeepSeekBook/plugins/classics/index.js?v=' + Date.now())

const tools = []
const routes = []

const fakeCtx = {
  inject(deps, fn) {
    if (deps.includes('tools')) {
      fn({ tools: { register: (d) => { tools.push(d); return () => {} } }, effect: (f) => f() })
    }
    if (deps.includes('webServer')) {
      fn({
        webServer: { register: (r) => { routes.push(r); return () => {} } },
        connection: {},
        effect: (f) => f(),
      })
    }
  },
  effect: (f) => f(),
}

console.log('=== 执行 apply ===')
try {
  mod.apply(fakeCtx, {})
} catch (e) {
  console.log('✗ apply 抛错：', e.message)
  console.log(e.stack?.split('\n').slice(0, 10).join('\n'))
  process.exit(1)
}

console.log('✓ apply 完成')
console.log('  工具数:', tools.length)
console.log('  路由数:', routes.length)
console.log('')

console.log('=== 路由清单 ===')
for (const r of routes) console.log(`  ${r.kind.padEnd(7)} ${r.path}`)
console.log('')

const keys = routes.map((r) => `${r.kind}:${r.path}`)
const dup = keys.filter((k, i) => keys.indexOf(k) !== i)
console.log('重复 (kind,path):', dup.length ? dup.join(', ') : '无')

const bad = routes.filter((r) => r.path.includes(':'))
console.log('含 :param 的路由:', bad.length ? bad.map((r) => r.path).join(', ') : '无')
console.log('')

console.log('=== 工具清单 ===')
for (const t of tools) {
  const ok = t.parameters && t.parameters.type === 'object'
  console.log(`  ${ok ? '✓' : '✗'} ${t.name}`)
}
