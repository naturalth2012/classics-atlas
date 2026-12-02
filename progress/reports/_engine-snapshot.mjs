/**
 * 引擎输出快照 —— 「工厂化前后行为等价」的对照物。
 *
 * 一次性验证工具，不是门禁。用法：
 *   node progress/reports/_engine-snapshot.mjs before.json
 *   ...改造...
 *   node progress/reports/_engine-snapshot.mjs after.json
 *   然后逐键比对两个 JSON。
 */
import { writeFileSync } from 'node:fs'

const E = await import('file:///D:/DeepSeekBook/plugins/xiyouji/engine.js')

const CASES = [
  ['counts', () => E.counts()],
  ['bundle.t3', () => E.bundle({ maxTier: 3 })],
  ['bundle.t1', () => E.bundle({ maxTier: 1 })],
  ['bundle.t2', () => E.bundle({ maxTier: 2 })],
  ['searchAll.悟空', () => E.searchAll('孙悟空')],
  ['searchAll.空', () => E.searchAll('')],
  ['searchAll.无匹配', () => E.searchAll('zzzz')],
  ['searchCharacters.孙', () => E.searchCharacters('孙')],
  ['searchAny.all', () => E.searchAny('唐僧')],
  ['searchAny.place', () => E.searchAny('花果山', { kind: 'place' })],
  ['buildGraph', () => E.buildGraph({ maxTier: 3 })],
  ['neighbors.id', () => E.neighbors('sun-wukong')],
  ['neighbors.不存在', () => E.neighbors('nope')],
  ['relationPath.名', () => E.relationPath('孙悟空', '唐僧')],
  ['relationPath.id', () => E.relationPath('sun-wukong', 'tang-seng')],
  ['relationPath.远', () => E.relationPath('孙悟空', '如来佛祖')],
  ['relationPath.断', () => E.relationPath('孙悟空', 'zzz')],
  ['characterDetail.名', () => E.characterDetail('孙悟空')],
  ['characterDetail.id', () => E.characterDetail('sun-wukong')],
  ['characterDetail.无', () => E.characterDetail('zzz')],
  ['detailAny.place', () => E.detailAny('花果山', { kind: 'place' })],
  ['detailAny.bad', () => E.detailAny('x', { kind: 'nope' })],
  ['placeDetail', () => E.placeDetail('花果山')],
  ['artifactDetail', () => E.artifactDetail('紧箍')],
  ['glossaryDetail', () => E.glossaryDetail('筋斗云')],
  ['timeline.all', () => E.timeline({})],
  ['timeline.character', () => E.timeline({ character: 'sun-wukong' })],
  ['plot', () => E.plot({ maxTier: 3 })],
  ['levels', () => E.levels()],
  ['themes', () => E.themes()],
  ['differences', () => E.differences()],
  ['characterJourney.悟空', () => E.characterJourney('孙悟空')],
  ['tierSummary', () => E.tierSummary()],
  ['ask.是谁', () => E.ask('孙悟空是谁？')],
  ['ask.关系', () => E.ask('孙悟空和唐僧是什么关系')],
  ['ask.检索', () => E.ask('花果山')],
  ['ask.空', () => E.ask('')],
  ['suggestions.孙', () => E.suggestions('孙')],
]

const out = {}
for (const [name, fn] of CASES) {
  try { out[name] = fn() } catch (e) { out[name] = { __error: e.message } }
}

const dest = process.argv[2] ?? 'engine-snapshot.json'
writeFileSync(dest, JSON.stringify(out, null, 1), 'utf8')
console.log(`快照 ${Object.keys(out).length} 项 -> ${dest}`)
