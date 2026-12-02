/**
 * 规模量尺：当前形态离红线还有多远。
 *
 * 依据：progress/planning/05-讨论-几十本的形态上限.md
 * ROADMAP 的「形态改造触发点」用它判定。
 *
 * 只读，不联网。
 * 运行：node progress/reports/_measure-form-scale.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = path.resolve('.')
const facts = JSON.parse(fs.readFileSync(path.join(ROOT, 'OS/facts.json'), 'utf8'))

// 红线（与 ROADMAP 表严格一致）
const LIMITS = {
  tools: { yellow: 40, red: 60 },
  sidebarRows: { yellow: 3, red: 5 },
  bundleKB: { yellow: 500, red: 1500 },
  works: { yellow: 3, red: 6 },
}

const enforce = (facts.works ?? []).filter((w) => w.scope === 'enforce')
const resolved = (w) => {
  const d = String(w.dir ?? '')
  if (d.startsWith('plugin:')) return path.join(ROOT, 'plugins', d.slice(7))
  return path.isAbsolute(d) ? d : path.join(ROOT, d)
}

let toolCount = 0
let sidebarRows = 0
let bundleBytes = 0
const perWork = []

for (const w of enforce) {
  const dir = resolved(w)
  const hostPath = path.join(dir, 'index.js')
  const clientPath = path.join(dir, 'client.js')
  let tools = 0
  let rows = 0
  if (fs.existsSync(hostPath)) {
    const s = fs.readFileSync(hostPath, 'utf8')
    tools = (s.match(/^\s+name: '[a-z0-9]+_[a-z]+'/gm) ?? []).length
  }
  if (fs.existsSync(clientPath)) {
    const s = fs.readFileSync(clientPath, 'utf8')
    rows = (s.match(/name: 'sidebar\.panellist'/g) ?? []).length
  }
  // bundle 体积
  let bytes = 0
  try {
    const eng = await import(pathToFileURL(path.join(dir, 'engine.js')).href)
    if (typeof eng.bundle === 'function') {
      bytes = Buffer.byteLength(JSON.stringify(eng.bundle()))
    }
  } catch { /* 引擎不可导入时按 0 计 */ }

  toolCount += tools
  sidebarRows += rows
  bundleBytes += bytes
  perWork.push({ id: w.id, tools, rows, kb: Number((bytes / 1024).toFixed(1)) })
}

const bundleKB = Number((bundleBytes / 1024).toFixed(1))

function verdict(value, limit) {
  if (value > limit.red) return '🔴 超红线'
  if (value > limit.yellow) return '🟡 过黄线'
  return '✅ 安全'
}

console.log('=== 当前形态规模 ===\n')
console.log('作品明细：')
for (const p of perWork) {
  console.log(`  ${p.id.padEnd(16)} 工具 ${String(p.tools).padStart(3)}  侧边栏 ${p.rows} 行  bundle ${String(p.kb).padStart(7)} KB`)
}

console.log('\n与红线对照：\n')
const rows = [
  ['工具总数', toolCount, LIMITS.tools],
  ['侧边栏行数', sidebarRows, LIMITS.sidebarRows],
  ['单次 bundle (KB)', bundleKB, LIMITS.bundleKB],
  ['作品数', enforce.length, LIMITS.works],
]
for (const [name, v, lim] of rows) {
  console.log(`  ${name.padEnd(18)} ${String(v).padStart(8)}   黄线 ${String(lim.yellow).padStart(5)}  红线 ${String(lim.red).padStart(6)}   ${verdict(v, lim)}`)
}

const reds = rows.filter(([, v, lim]) => v > lim.red)
const yellows = rows.filter(([, v, lim]) => v > lim.yellow && v <= lim.red)

console.log('\n' + '='.repeat(64))
if (reds.length) {
  console.log(`🔴 已超红线 ${reds.length} 项：${reds.map(([n]) => n).join('、')}`)
  console.log('   必须执行形态改造（ROADMAP「形态改造触发点」三件事）。')
} else if (yellows.length) {
  console.log(`🟡 过黄线 ${yellows.length} 项：${yellows.map(([n]) => n).join('、')}`)
  console.log('   开始规划形态改造，不必现在动手。')
} else {
  console.log('✅ 全部安全，保持当前形态（方案 A）。')
}
console.log('='.repeat(64))
