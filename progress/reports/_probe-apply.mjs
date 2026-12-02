// 模拟宿主加载 index.js：apply(ctx) 走完整注册路径，捕获真实异常
const registered = { tools: [], routes: [], effects: [] }

function makeCtx() {
  const ctx = {
    inject(services, cb) {
      // 模拟服务就绪后回调
      const sub = {
        effect(fn, label) {
          try {
            const r = fn()
            registered.effects.push({ label, ok: true })
            return r
          } catch (e) {
            registered.effects.push({ label, ok: false, err: e.message })
            throw e
          }
        },
        tools: {
          register(def) {
            registered.tools.push(def.name)
            // 校验工具定义形态
            if (!def.name) throw new Error('tool without name')
            if (!def.input) throw new Error(`${def.name}: no input schema`)
            if (!def.output) throw new Error(`${def.name}: no output schema`)
            if (typeof def.execute !== 'function') throw new Error(`${def.name}: no execute`)
            return { dispose() {} }
          },
        },
        webServer: {
          register(spec) {
            registered.routes.push(spec.path)
            if (spec.kind !== 'exact') throw new Error(`${spec.path}: kind must be exact`)
            if (typeof spec.handler !== 'function') throw new Error(`${spec.path}: handler not a function`)
            return { dispose() {} }
          },
        },
        connection: { requestRejection: () => undefined },
      }
      cb(sub)
    },
  }
  return ctx
}

const mod = await import('file:///D:/DeepSeekBook/plugins/xiyouji/index.js')
console.log('index.js 导出:', Object.keys(mod).join(', '))

try {
  mod.apply(makeCtx(), {})
  console.log('\napply 成功')
  console.log('工具数:', registered.tools.length)
  console.log('路由数:', registered.routes.length)
  const bad = registered.effects.filter((e) => !e.ok)
  console.log('失败 effect:', bad.length)
  bad.forEach((b) => console.log('  ', b.label, b.err))
} catch (e) {
  console.log('\napply 抛错:', e.message)
  console.log(e.stack?.split('\n').slice(0, 6).join('\n'))
}

// 逐个工具执行一遍，找运行时错误
console.log('\n=== 逐工具执行 ===')
const { default: _ } = { default: null }
for (const name of registered.tools) {
  void name
}
