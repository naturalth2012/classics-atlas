/**
 * 《儒林外史》真实浏览器端到端验证（一键自包含，跑完自动清理进程与临时 profile）。
 *
 * 为什么需要它：静态门禁（G1–G30）不执行浏览器渲染路径。本脚本启动：
 *   1. 一个只监听 127.0.0.1 的临时 HTTP 服务——前端原封不动加载生产 `plugins/classics/client.js`，
 *      后端把 `/plugins/classics-atlas/*` 请求转给由真实 `plugins/classics/index.js` `apply()` 注册的 Host 路由 handler；
 *   2. 一个真实 Microsoft Edge 的 `--headless=new` 实例（独立临时 `--user-data-dir`，不接触用户任何窗口或浏览器配置），
 *      通过 Chrome DevTools Protocol 做点击、母题筛选、抽屉、键盘 Esc、hash 分享深链冷启动、暗色 token 与窄屏几何/对比度实测，
 *      并把截图存到 `progress/reports/rulinsh-screenshots/`。
 *
 * 运行：node progress/reports/_verify-rulinsh-browser.mjs
 * 依赖：本机存在 Edge（默认 Windows 路径，可用环境变量 EDGE_BIN 覆盖）与已下载的 React 18 UMD（首次运行自动拉取到本机临时缓存目录，不进仓库）。
 */
import http from 'node:http'
import { spawn, execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = path.resolve('D:/DeepSeekBook')
const plugDir = path.join(ROOT, 'plugins', 'classics')
const EDGE = process.env.EDGE_BIN || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const HTTP_PORT = Number(process.env.RLWS_E2E_HTTP_PORT || 18766)
const CDP_PORT = Number(process.env.RLWS_E2E_CDP_PORT || 9340)
const BASE = `http://127.0.0.1:${HTTP_PORT}`
const vendorCache = path.join(os.tmpdir(), 'rlws-e2e-vendor')
fs.mkdirSync(vendorCache, { recursive: true })

const sleep = ms => new Promise(r => setTimeout(r, ms))

// 1. 准备 React 18 UMD（缓存优先，缺失时用 curl 下载到临时目录）
for (const [name, url] of [
  ['react.min.js', 'https://unpkg.com/react@18.3.1/umd/react.production.min.js'],
  ['react-dom.min.js', 'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js'],
]) {
  const fp = path.join(vendorCache, name)
  if (!fs.existsSync(fp) || fs.statSync(fp).size < 5000) {
    execFileSync('curl.exe', ['-k', '-L', '--max-time', '30', '-sS', '-o', fp, url], { timeout: 40000 })
  }
}

// 2. 启动真实 Host 路由桥
const hostMod = await import(pathToFileURL(path.join(plugDir, 'index.js')).href + `?t=${Date.now()}`)
const routes = []
const fakeEffect = (fn) => { try { fn() } catch {} return () => {} }
const sub = {
  effect: fakeEffect,
  tools: { register: () => () => {} },
  webServer: { register: (r) => { routes.push(r); return () => {} } },
  connection: { on: () => {}, removeListener: () => {} },
  logger: { info() {}, warn() {}, error() {} },
}
await hostMod.apply({
  ...sub, on: () => {}, get: () => undefined, inject: (deps, fn) => fn(sub),
})

const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>儒林外史 选集面板实测</title>
<style>:root { --dsw-alias-bg-base:#f5f3ee; --dsw-alias-bg-layer-1:#ffffff; --dsw-alias-bg-layer-2:#f0eee9; --dsw-alias-label-primary:#1f2328; --dsw-alias-label-secondary:#5a6068; --dsw-alias-label-tertiary:#7a808a; --dsw-alias-border-l1:#dfdcd4; }</style>
<script src="/react.min.js"></script><script src="/react-dom.min.js"></script>
<script>
window.__UI_ERRORS__ = [];
window.addEventListener('error', function(e) { window.__UI_ERRORS__.push(String(e.message || e)); });
window.addEventListener('unhandledrejection', function(e) { window.__UI_ERRORS__.push('rejection:' + String(e.reason)); });
window.__ModuleLoader__ = { load: function(def) { window.__PLUGIN_DEF__ = def; } };
</script><script src="/plugin-client.js"></script></head>
<body style="margin:0;background:var(--dsw-alias-bg-base,#f7f5f0);"><div id="root"></div>
<script>
(function() {
  try {
    var def = window.__PLUGIN_DEF__, mainComp = null;
    var ctx = { slots: { inject: function(name, fn) { return fn(); }, register: function(meta, Comp) { if (meta && meta.name === 'main') mainComp = Comp; return function(){}; } }, get: function() { return undefined; } };
    def.factory(function(name) { if (name === 'react') return window.React; throw new Error('unexpected require: ' + name); }).apply(ctx);
    if (!mainComp) { document.body.innerHTML = '<pre>NO MAIN COMPONENT</pre>'; return; }
    ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(mainComp));
  } catch (e) { window.__UI_ERRORS__.push('boot:' + e.message); document.body.innerHTML = '<pre>' + e.stack + '</pre>'; }
})();
</script></body></html>`

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, BASE)
  const pathname = u.pathname
  if (pathname === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html); return }
  if (pathname === '/react.min.js') { res.writeHead(200, { 'content-type': 'application/javascript' }); fs.createReadStream(path.join(vendorCache, 'react.min.js')).pipe(res); return }
  if (pathname === '/react-dom.min.js') { res.writeHead(200, { 'content-type': 'application/javascript' }); fs.createReadStream(path.join(vendorCache, 'react-dom.min.js')).pipe(res); return }
  if (pathname === '/plugin-client.js') { res.writeHead(200, { 'content-type': 'application/javascript' }); fs.createReadStream(path.join(plugDir, 'client.js')).pipe(res); return }
  const hit = routes.find(r => r.kind === 'exact' ? r.path === pathname : (pathname === r.path || pathname.startsWith(r.path + '/')))
  if (hit) {
    try {
      await hit.handler(req, res, { peer: '127.0.0.1' })
      if (!res.writableEnded) { res.writeHead(204); res.end() }
    } catch (e) {
      if (!res.headersSent) res.writeHead(500, { 'content-type': 'application/json' })
      if (!res.writableEnded) res.end(JSON.stringify({ error: e.message }))
    }
    return
  }
  res.writeHead(404); res.end('not found')
})
await new Promise(resolve => server.listen(HTTP_PORT, '127.0.0.1', resolve))

const shotDir = path.join(ROOT, 'progress', 'reports', 'rulinsh-screenshots')
fs.mkdirSync(shotDir, { recursive: true })
const profileDir = path.join(os.tmpdir(), `rlws-edge-e2e-${process.pid}`)
fs.mkdirSync(profileDir, { recursive: true })

let proc, ws
let pass = 0
const fails = []
const exceptions = []
const ok = (cond, label) => { if (cond) pass++; else fails.push(label) }

try {
  proc = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', `--user-data-dir=${profileDir}`, `--remote-debugging-port=${CDP_PORT}`,
    '--window-size=1440,960', 'about:blank',
  ], { stdio: 'ignore' })

  let wsUrl = null
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json()
      const page = list.find(x => x.type === 'page')
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break }
    } catch {}
    await sleep(300)
  }
  if (!wsUrl) throw new Error('Edge CDP endpoint 未就绪')

  ws = new WebSocket(wsUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let msgId = 0
  const pending = new Map()
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++msgId
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result)
    } else if (msg.method === 'Runtime.exceptionThrown') {
      exceptions.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || 'exception')
    }
  }
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error('eval error: ' + JSON.stringify(r.exceptionDetails).slice(0, 200))
    return r.result?.value
  }
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(shotDir, name), Buffer.from(r.data, 'base64'))
  }

  await send('Runtime.enable')
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 960, deviceScaleFactor: 1, mobile: false })

  await send('Page.navigate', { url: `${BASE}/` })
  await sleep(2500)
  const shelf = await ev(`(() => {
    const cards = [...document.querySelectorAll('.jcp-book')].map(el => ({ text: (el.innerText||'').slice(0,80), planned: el.classList.contains('jcp-book-planned') }));
    return { cards, errors: window.__UI_ERRORS__ || [], hasPre: !!document.querySelector('pre') };
  })()`)
  ok(!shelf.hasPre && shelf.cards.length >= 8, '书架在真实浏览器挂载成功')
  ok(!!shelf.cards.find(c => c.text.includes('儒林外史') && !c.planned), '《儒林外史》书卡为 ready 可点击状态')
  ok(shelf.errors.length === 0, '书架首屏无 JS 运行时错误')
  await shot('01-bookshelf.png')

  await ev(`(() => { [...document.querySelectorAll('.jcp-book')].find(x => (x.innerText||'').includes('儒林外史')).click(); return true; })()`)
  await sleep(1500)
  const tabs = await ev(`[...document.querySelectorAll('[role="tab"]')].map(b => b.innerText)`)
  ok(await ev(`document.querySelector('h1')?.innerText`) === '儒林外史', '点入后 h1 为儒林外史')
  ok(tabs.some(t => t.includes('篇目')) && tabs.some(t => t.includes('议题')) && tabs.some(t => t.includes('名句')), '篇目 / 议题 / 名句 tab 均显示')
  await shot('02-rulinsh-overview.png')

  await ev(`(() => { [...document.querySelectorAll('[role="tab"]')].find(x => (x.innerText||'').includes('篇目')).click(); return true; })()`)
  await sleep(500)
  ok(await ev(`document.querySelectorAll('.jcp-card.jcp-clickable').length`) === 37, '篇目页初始 37 张故事单元卡')
  await shot('03-entries-grid.png')

  await ev(`(() => { [...document.querySelectorAll('.jcp-filterbar button')].find(b => (b.innerText||'').includes('女性命运')).click(); return true; })()`)
  await sleep(300)
  const nFiltered = await ev(`document.querySelectorAll('.jcp-card.jcp-clickable').length`)
  ok(nFiltered > 0 && nFiltered < 37, `母题筛选生效（女性命运筛出 ${nFiltered} 篇）`)

  await ev(`(() => { [...document.querySelectorAll('.jcp-filterbar button')].find(b => (b.innerText||'').includes('全部母题')).click(); return true; })()`)
  await sleep(250)
  ok(await ev(`document.querySelectorAll('.jcp-card.jcp-clickable').length`) === 37, '清除母题筛选恢复 37 篇')

  await ev(`(() => { [...document.querySelectorAll('.jcp-card.jcp-clickable')].find(c => (c.querySelector('h3')?.innerText||'').includes('范进中举')).click(); return true; })()`)
  await sleep(450)
  const drawerText = await ev(`document.querySelector('[role="dialog"]')?.innerText || ''`)
  ok(drawerText.includes('原著第 3–4 回'), '范进中举卡片打开单篇详情抽屉并显示回目区间')
  const drawerOpaque = await ev(`(() => { const d = document.querySelector('[role="dialog"]'); const bg = getComputedStyle(d).backgroundColor; const m = bg.match(/[\\d.]+/g); return m && (m.length === 3 || Number(m[3]) >= 0.99); })()`)
  ok(drawerOpaque, '抽屉在仿真宿主 token 下背景不透明（避免透明叠字）')
  await shot('04-entry-drawer.png')

  // 浏览器 Back 关抽屉 / Forward 重开抽屉（同文档 history 触发 popstate）
  await ev(`history.back(); true`)
  await sleep(350)
  ok(await ev(`document.querySelectorAll('[role="dialog"]').length`) === 0, '浏览器 Back 触发 popstate 后抽屉关闭')
  await ev(`history.forward(); true`)
  await sleep(350)
  ok((await ev(`document.querySelector('[role="dialog"]')?.innerText || ''`)).includes('原著第 3–4 回'), '浏览器 Forward 触发 popstate 后抽屉恢复打开')

  // 多级抽屉历史（篇目抽屉 → 人物 chip 抽屉）连按两次 Back：验证 URL 与界面抽屉始终一致
  await ev(`(() => { const d = document.querySelector('[role="dialog"]'); [...d.querySelectorAll('button.jcp-chiplink')].find(b => b.innerText.trim() === '胡屠户').click(); return true; })()`)
  await sleep(350)
  await ev(`history.back(); true`)
  await sleep(350)
  const step1 = await ev(`(() => { const d = document.querySelector('[role="dialog"]'); return { open: !!d, text: d ? d.innerText.slice(0, 200) : '', hash: decodeURIComponent(location.hash) }; })()`)
  ok(step1.open && step1.text.includes('原著第 3–4 回') && step1.hash.includes('rls-e-fanjin-zhongju'), '多级历史第一次 Back 回到上一条篇目抽屉，且 URL 与界面一致')
  await ev(`history.back(); true`)
  await sleep(350)
  const step2 = await ev(`(() => ({ open: !!document.querySelector('[role="dialog"]'), hashHasOpen: decodeURIComponent(location.hash).includes('open=') }))()`)
  ok(!step2.open && !step2.hashHasOpen, '多级历史第二次 Back 关闭抽屉且 URL 不残留 open 参数')

  // 抽屉已被上一步 Back 关闭，重新打开范进中举篇目卡后再测人物跳转
  await ev(`(() => { [...document.querySelectorAll('.jcp-card.jcp-clickable')].find(c => (c.querySelector('h3')?.innerText||'').includes('范进中举')).click(); return true; })()`)
  await sleep(400)
  await ev(`(() => { const d = document.querySelector('[role="dialog"]'); [...d.querySelectorAll('button.jcp-chiplink')].find(b => b.innerText.trim() === '胡屠户').click(); return true; })()`)
  await sleep(400)
  ok((await ev(`document.querySelector('[role="dialog"]')?.innerText || ''`)).includes('胡屠户'), '抽屉内点人物 chip 打开对应人物详情而不串触外层')
  await shot('05-character-drawer-from-entry.png')

  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await sleep(300)
  ok(await ev(`document.querySelectorAll('[role="dialog"]').length`) === 0, '真实 Escape 键关闭抽屉')

  await ev(`(() => { [...document.querySelectorAll('[role="tab"]')].find(x => (x.innerText||'').includes('议题')).click(); return true; })()`)
  await sleep(300)
  ok((await ev(`document.body.innerText || ''`)).includes('八股科举如何重塑人的灵魂'), '议题 tab 渲染母题内容')

  await ev(`(() => { [...document.querySelectorAll('[role="tab"]')].find(x => (x.innerText||'').includes('篇目')).click(); return true; })()`)
  await sleep(400)
  await ev(`(() => { [...document.querySelectorAll('.jcp-card.jcp-clickable')].find(c => (c.querySelector('h3')?.innerText||'').includes('沈琼枝卖文自立')).click(); return true; })()`)
  await sleep(450)
  const generatedHash = await ev(`window.location.hash`)
  ok(generatedHash.includes('work=rulinsh') && decodeURIComponent(generatedHash).includes('open=entry:'), 'URL hash 自动包含 work 与 open 参数')

  // 注意：仅改 hash 在 Chromium 中是同文档导航不会重载；用全新查询参数强制完整冷加载模拟新标签页打开分享链接
  await send('Page.navigate', { url: `${BASE}/?seed=${Date.now()}` })
  await sleep(1500)
  await ev(`localStorage.clear(); true`)
  await send('Page.navigate', { url: `${BASE}/?cold=${Date.now()}` + generatedHash })
  await sleep(2500)
  const deep = await ev(`(() => { const d = document.querySelector('[role="dialog"]'); return d ? { title: d.querySelector('h2')?.innerText, h1: document.querySelector('h1')?.innerText } : null; })()`)
  ok(!!deep && deep.h1 === '儒林外史' && deep.title && deep.title.includes('沈琼枝'), '清空本地记忆后冷启动访问分享 hash 深链直达单篇抽屉')
  await shot('06-hash-deeplink-drawer.png')

  // 计算样式对比度与几何机检（浅色 + 暗色 + 窄屏）
  await ev(`window.__parseRgb = s => { const m = (s||'').match(/[\\d.]+/g); return m ? m.map(Number) : null; };
    window.__lum = rgb => { const a = rgb.slice(0,3).map(v => { v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); }); return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2]; };
    window.__contrast = (c1, c2) => { const l1 = window.__lum(c1), l2 = window.__lum(c2); return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05); };
    window.__bgOf = el => { let cur = el; while (cur && cur !== document.documentElement) { const bg = getComputedStyle(cur).backgroundColor; if (bg && bg !== 'transparent' && !bg.startsWith('rgba(0, 0, 0, 0')) return bg; cur = cur.parentElement; } return getComputedStyle(document.body).backgroundColor; }; true`)
  const lightC = await ev(`(() => { const d = document.querySelector('[role="dialog"]'); if (!d) return -1; const bodyEl = d.querySelector('.jcp-drawer-body'); return Number(window.__contrast(window.__parseRgb(getComputedStyle(bodyEl).color), window.__parseRgb(window.__bgOf(d))).toFixed(2)); })()`)
  ok(lightC >= 7, `浅色主题抽屉正文 WCAG 对比度 ${lightC}:1 ≥ 7（AAA 级）`)

  await ev(`(() => { const pairs = [['--dsw-alias-bg-base','#18191c'],['--dsw-alias-bg-layer-1','#232428'],['--dsw-alias-bg-layer-2','#2c2e34'],['--dsw-alias-label-primary','#f0f0f2'],['--dsw-alias-label-secondary','#b8bcc4'],['--dsw-alias-border-l1','#3a3d45']]; for (const [k,v] of pairs) document.documentElement.style.setProperty(k,v); document.body.style.backgroundColor = '#18191c'; return true; })()`)
  await sleep(250)
  await shot('07-entry-drawer-dark-tokens.png')
  const darkC = await ev(`(() => { const d = document.querySelector('[role="dialog"]'); if (!d) return -1; const bodyEl = d.querySelector('.jcp-drawer-body'); return Number(window.__contrast(window.__parseRgb(getComputedStyle(bodyEl).color), window.__parseRgb(window.__bgOf(d))).toFixed(2)); })()`)
  ok(darkC >= 7, `暗色主题抽屉正文 WCAG 对比度 ${darkC}:1 ≥ 7（AAA 级）`)

  // 非白名单 drawer kind（如 place:）不产生「有状态无渲染」的死抽屉
  await send('Page.navigate', { url: `${BASE}/?dead=${Date.now()}#work=rulinsh&tab=entries&open=place:rls-p-zhuji` })
  await sleep(2000)
  const deadCheck = await ev(`(() => ({ dialog: !!document.querySelector('[role="dialog"]'), hashHasOpen: decodeURIComponent(location.hash).includes('open=') }))()`)
  ok(!deadCheck.dialog && !deadCheck.hashHasOpen, '未实现的 open=place: 深链被白名单拦截且不残留死抽屉参数')

  // 复原浅色 token 再测窄屏网格（避免暗色背景变量污染窄屏截图）
  await ev(`(() => { const pairs = [['--dsw-alias-bg-base','#f5f3ee'],['--dsw-alias-bg-layer-1','#ffffff'],['--dsw-alias-bg-layer-2','#f0eee9'],['--dsw-alias-label-primary','#1f2328'],['--dsw-alias-label-secondary','#5a6068'],['--dsw-alias-label-tertiary','#7a808a'],['--dsw-alias-border-l1','#dfdcd4']]; for (const [k,v] of pairs) document.documentElement.style.setProperty(k,v); document.body.style.backgroundColor = '#f5f3ee'; return true; })()`)
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await sleep(350)
  ok(await ev(`document.documentElement.scrollWidth <= window.innerWidth + 5`), '窄屏 390px 无横向页面溢出')
  await shot('08-entries-narrow-390.png')

  // ── 图谱拖拽（pan）竞态回归（2027-01-01 用户实测白屏）：pointerdown→move→up 在同一任务内同步派发，
  // setView 的 updater 延迟到渲染期才执行；若 updater 读可变 ref pan.current，pointerup 已把它置 null →
  // 渲染期 TypeError → 无错误边界时整棵 React 树卸载 → 整个插件白屏。修复后必须在事件期捕获局部快照。
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 960, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: `${BASE}/?graph=${Date.now()}#work=rulinsh&tab=graph` })
  await sleep(2500)
  ok(await ev(`(() => { if (document.querySelector('.jcp-graphsvg')) return 'deep'; const tb = [...document.querySelectorAll('[role="tab"]')].find(x => (x.innerText || '').includes('图谱')); if (!tb) return ''; tb.click(); return 'click'; })()`) !== '', '进入儒林外史图谱 tab（hash 深链直达或点入）')
  await sleep(1500)
  ok(await ev(`!!document.querySelector('.jcp-graphsvg')`), '图谱 tab 渲染出 SVG 关系图与力导向节点')
  const errsBefore = await ev(`window.__UI_ERRORS__.length`)
  const excBefore = exceptions.length
  await ev(`(() => {
    const svg = document.querySelector('.jcp-graphsvg')
    if (!svg) return false
    const fire = (type, x, y) => { try { svg.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true })) } catch {} }
    // 合成 PointerEvent 无活跃 pointer，真实 setPointerCapture 会抛 NotFoundError 污染错误计数——仅测试期对实例打桩，finally 还原
    svg.setPointerCapture = function () {}
    try {
      fire('pointerdown', 700, 480)
      fire('pointermove', 760, 430)
      fire('pointermove', 820, 380)
      fire('pointerup', 820, 380)
    } finally {
      delete svg.setPointerCapture
    }
    return true
  })()`)
  await sleep(800)
  const panState = await ev(`(() => { const g = document.querySelector('.jcp-graphsvg g'); const t = g ? (g.getAttribute('transform') || '') : ''; const m = t.match(/translate\\(([-\\d.]+)[,\\s]+([-\\d.]+)\\)/); const root = document.getElementById('root'); return { alive: !!document.querySelector('.jcp-graphsvg'), rootChildren: root ? root.children.length : 0, tx: m ? Number(m[1]) : 0, ty: m ? Number(m[2]) : 0, errors: window.__UI_ERRORS__.length }; })()`)
  if (panState.errors !== errsBefore || exceptions.length !== excBefore) {
    console.log('  DEBUG 拖拽新增 window 错误:', JSON.stringify(await ev(`(window.__UI_ERRORS__ || []).slice(-2)`)))
    console.log('  DEBUG 拖拽新增 exception:', exceptions.slice(excBefore).join(' || ').slice(0, 600))
  }
  ok(panState.alive && panState.rootChildren > 0, 'pointerdown→move→up 同步拖拽序列后插件树未卸载（无白屏）')
  ok(panState.errors === errsBefore, `拖拽过程零新增 window 错误（+${panState.errors - errsBefore}）`)
  ok(exceptions.length === excBefore, '拖拽过程零新增 Runtime.exceptionThrown')
  ok(Math.abs(panState.tx) > 5 || Math.abs(panState.ty) > 5, `拖拽后视图实际平移（transform ${panState.tx},${panState.ty}，非零证明 pan 功能生效）`)
  await shot('09-graph-pan-drag.png')

  ok(await ev(`window.__UI_ERRORS__.length`) === 0, '全程 window.__UI_ERRORS__ 为 0')
  ok(exceptions.length === 0, '全程 Chrome Runtime.exceptionThrown 为 0')
} catch (e) {
  fails.push('E2E 异常中止：' + e.message)
  console.error(e.stack)
} finally {
  try { ws?.close() } catch {}
  if (proc) { try { proc.kill('SIGKILL') } catch {} }
  await new Promise(r => server.close(r))
  await sleep(500)
  try { fs.rmSync(profileDir, { recursive: true, force: true }) } catch {}
}

console.log(`_verify-rulinsh-browser: ${pass} 项浏览器 E2E/视觉几何断言通过，${fails.length} 项失败。截图目录：${shotDir}`)
for (const f of fails) console.log('  FAIL', f)
process.exit(fails.length ? 1 : 0)
