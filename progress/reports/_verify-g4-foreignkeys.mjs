/**
 * 审核探针：直接验证 G4 对外键字段的实际覆盖（不靠正则猜）。
 * 运行：node progress/reports/_verify-g4-foreignkeys.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { pathToFileURL } from 'node:url'

const ROOT = path.resolve('.')
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'g4t-'))

const facts = JSON.parse(fs.readFileSync(path.join(ROOT, 'OS/facts.json'), 'utf8'))
const contract = JSON.parse(fs.readFileSync(path.join(ROOT, 'OS/contract-fields.json'), 'utf8'))
const g4 = await import(pathToFileURL(path.join(ROOT, 'OS/gates/g4-references.mjs')).href)

const cases = [
  ['faction 悬空', 'data/characters.js', (s) => s.replace("faction: 'pilgrim'", "faction: 'nope'")],
  ['era 悬空', 'data/timeline.js', (s) => s.replace("era: 'prologue'", "era: 'nope'")],
  ['events.works 悬空', 'data/timeline.js', (s) => s.replace("works: ['shidetang'], importance: 3", "works: ['nope'], importance: 3")],
  ['characters.works 悬空', 'data/characters.js', (s) => s.replace("works: { 'shidetang': '主角' }", "works: { 'nope': '主角' }")],
  ['characters.firstWork 悬空', 'data/characters.js', (s) => s.replace("firstWork: 'shidetang'", "firstWork: 'nope'")],
  ['places.works 悬空', 'data/lore.js', (s) => s.replace("works: ['shidetang'], verified: true", "works: ['nope'], verified: true")],
]

console.log('G4 对外键字段的实际覆盖（真跑，不猜）\n')
for (const [name, rel, fn] of cases) {
  const d = path.join(TMP, name.replace(/[^a-z0-9]/gi, ''))
  fs.cpSync(path.join(ROOT, 'plugins/xiyouji'), d, { recursive: true })
  const p = path.join(d, rel)
  fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8')), 'utf8')

  const w = { ...facts.works.find((x) => x.id === 'xiyouji'), dir: d }
  const f = JSON.parse(JSON.stringify(facts))
  f.works = [w]
  const r = (await g4.run({ facts: f, contract, works: [w], root: ROOT })).filter((x) => !x.advisory)
  console.log(`${name.padEnd(26)} ${r.length ? '✅ G4 抓到' : '❌ G4 未抓到（盲区）'}`)
}
fs.rmSync(TMP, { recursive: true, force: true })
