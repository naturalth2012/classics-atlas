/**
 * 一次性探针：三国导读渲染效果（2026-12-09）。
 * 跑法：node progress/reports/_probe-sanguo-guides.mjs
 */
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const PLUGIN = path.resolve(import.meta.dirname, '../../plugins/classics')
const { createEngine } = await import(pathToFileURL(path.join(PLUGIN, 'engine.js')).href)

for (const id of ['sanguo', 'hongloumeng', 'xiyueji', 'xiyouji']) {
  let data
  try {
    data = await import(pathToFileURL(path.join(PLUGIN, `data/${id}/index.js`)).href)
  } catch { continue }
  const e = createEngine(data)
  const paths = e.paths()
  console.log('='.repeat(62))
  console.log(id)
  console.log('='.repeat(62))
  for (const p of paths) {
    console.log(`  ${p.icon} ${p.name} (${p.steps.length} 步)`)
    for (const s of p.steps) {
      console.log(`    步${s.index}  title="${s.title}"  cast=${s.cast}  events=${s.eventCount}  year=${s.year}  unknown=${s.unknown}`)
    }
  }
  console.log()
}
