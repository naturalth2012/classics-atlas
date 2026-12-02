// 验证 G2 二级嵌套：choices[].bad 必须报错
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { pathToFileURL } from 'node:url'

const ROOT = process.cwd()
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'g2nested-'))
const dir = path.join(TMP, 'w')
fs.mkdirSync(path.join(dir, 'data'), { recursive: true })
fs.writeFileSync(path.join(dir, 'data/index.js'), `export const AVATARS = [
  { id: 'a1', scenes: [
    { id: 's1', title: '第一幕', choices: [
      { label: 'x', tone: 'canon', canon: true, result: 'r', note: 'n', bad: 'oops' }
    ] }
  ] }
]\n`, 'utf8')

const facts = JSON.parse(fs.readFileSync(path.join(ROOT, 'OS/facts.json'), 'utf8'))
const contract = JSON.parse(fs.readFileSync(path.join(ROOT, 'OS/contract-fields.json'), 'utf8'))
const g2 = await import(pathToFileURL(path.join(ROOT, 'OS/gates/g2-contract-fields.mjs')).href)

const work = { id: 'w', scope: 'enforce', dir, dataModules: ['data/index.js'], paradigm: 'task-chain' }
const r = (await g2.run({ facts, contract, works: [work], root: ROOT })).filter((x) => !x.advisory)
console.log('G2 二级嵌套报错数:', r.length)
r.forEach((x) => console.log('  ', x.where, x.message))

fs.rmSync(TMP, { recursive: true, force: true })
