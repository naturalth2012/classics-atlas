/** 验证导读 label 生效（2026-12-09）。 */
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const PLUGIN = path.resolve(import.meta.dirname, '../../plugins/classics')
const { createEngine } = await import(pathToFileURL(path.join(PLUGIN, 'engine.js')).href)
for (const id of ['sanguo', 'xiyouji', 'hongloumeng']) {
  const d = await import(pathToFileURL(path.join(PLUGIN, `data/${id}/index.js`)).href)
  const e = createEngine(d)
  const paths = e.paths()
  console.log(`=== ${id} ===`)
  for (const p of paths) {
    console.log(`  ${p.icon} ${p.name}: ${p.steps.map((s) => s.title).join(' | ')}`)
  }
}
