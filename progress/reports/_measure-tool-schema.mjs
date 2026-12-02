// 从 spill 文件里量每个工具 schema 的实际体积
import fs from 'node:fs'

const f = 'C:/Users/natur/AppData/Local/Temp/dsh-spill-egfFzf/session-f824e2749137/8d3fdb5fca73-cordis_inspect.txt'
const c = fs.readFileSync(f, 'utf8')

// 用名字定位，逐个抽取到下一个 "name": 之前
const names = ['movie_kb_search', 'middle_earth_analysis', 'three_body_simulate', 'jiangsu_housing_analysis']
for (const n of names) {
  const at = c.indexOf(`"name": "${n}"`)
  if (at < 0) { console.log(n, '(未找到)'); continue }
  const start = c.lastIndexOf('{', at)
  const nextName = c.indexOf('"name": "', at + 10)
  const end = nextName > 0 ? c.lastIndexOf('}', nextName) : c.length
  const seg = c.slice(start, end)
  const bytes = Buffer.byteLength(seg)
  console.log(`${n.padEnd(30)} ${String(bytes).padStart(6)} 字节  ≈ ${Math.round(bytes / 3.2)} token`)
}

// 全量
const total = Buffer.byteLength(c)
console.log(`\n全部 95 个工具 schema：${(total / 1024).toFixed(1)} KB ≈ ${Math.round(total / 3.2 / 1024)} K token`)
console.log('（token 粗估：英文 4 字节/token，但 schema 含中文描述，取 3.2 字节/token）')
console.log('')
for (const n of [7, 20, 50]) {
  const kb = total / 95 * n * 10 / 1024
  console.log(`${String(n).padStart(2)} 部作品（每部 10 工具）→ ${n * 10} 个工具 → 约 ${kb.toFixed(0)} KB ≈ ${Math.round(kb / 3.2)} K token`)
}
