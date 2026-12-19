/**
 * One-shot check that the published copy matches the catalogue.
 *
 * The claim "eight books, three ready, five staged" is a fact about
 * catalog.js, so it is read from there rather than trusted from the prose.
 * Run: node scripts/check-copy.mjs
 */

import { readFileSync } from 'node:fs'
import { BOOKS } from '../catalog.js'

const all = BOOKS
const ready = all.filter((b) => b.status === 'ready')
const planned = all.filter((b) => b.status !== 'ready')

const zh = JSON.parse(readFileSync(new URL('../locale/zh.json', import.meta.url), 'utf8')).meta.description
const en = JSON.parse(readFileSync(new URL('../locale/en.json', import.meta.url), 'utf8')).meta.description
const entry = readFileSync(new URL('../market-entry.yml', import.meta.url), 'utf8')

let failures = 0
function ok(name, condition, detail) {
  if (condition) {
    console.log('  ok   ' + name)
  } else {
    failures += 1
    console.log('  FAIL ' + name + (detail === undefined ? '' : ' -> ' + detail))
  }
}

console.log('\n[catalogue]')
console.log('  total ' + all.length + ', ready ' + ready.length + ', staged ' + planned.length)
console.log('  ready : ' + ready.map((b) => b.title).join(' / '))
console.log('  staged: ' + planned.map((b) => b.title).join(' / '))

console.log('\n[locale/zh.json]')
ok('states the shelf total', zh.includes(String(all.length) + ' 部'), all.length)
ok('says staged books are marked as such', zh.includes('筹备中'))
ok('names every ready book',
  ready.every((b) => zh.includes(b.title)),
  ready.filter((b) => !zh.includes(b.title)).map((b) => b.title).join(','))
ok('names every staged book',
  planned.every((b) => zh.includes(b.title)),
  planned.filter((b) => !zh.includes(b.title)).map((b) => b.title).join(','))
ok('does not claim only three books', !zh.includes('三部中国古典名著'))
ok('keeps the sidebar label', zh.includes('名著图鉴'))
ok('discloses the single model-using tool', zh.includes('classics_ask_ai'))

console.log('\n[locale/en.json]')
ok('states the shelf total', /eight books/i.test(en), en.slice(0, 80))
ok('names every ready book',
  ready.every((b) => en.includes(b.titleEn)),
  ready.filter((b) => !en.includes(b.titleEn)).map((b) => b.titleEn).join(','))
ok('does not claim only three books', !/Three Chinese classics/.test(en))
ok('keeps the sidebar label', en.includes('Classics Atlas'))
ok('discloses the single model-using tool', en.includes('classics_ask_ai'))

console.log('\n[market-entry.yml]')
ok('shelf total present', /8 部|eight books/i.test(entry))
ok('staged count present', /5 部筹备中|five more staged/i.test(entry))
ok('names the three ready books in zh',
  ready.every((b) => entry.includes(b.title)))
ok('category is fun', /^category: fun$/m.test(entry))
ok('no comments in the file', !/^\s*#/m.test(entry))

console.log('\n' + (failures === 0 ? 'PASS' : 'FAIL') + ' - ' + failures + ' failure(s)')
process.exitCode = failures === 0 ? 0 : 1
