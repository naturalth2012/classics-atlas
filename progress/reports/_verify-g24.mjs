/**
 * 验证 G24 的判据都会红。
 */
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'

const P = 'D:/DeepSeekBook/plugins/classics/data/xiyouji/plot.js'
const orig = fs.readFileSync(P, 'utf8')

function runGate() {
  try {
    return execFileSync('node', ['OS/gates/run.mjs', 'G24'], {
      cwd: 'D:/DeepSeekBook', encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (e) {
    return (e.stdout || '') + (e.stderr || '')
  }
}

const CASES = [
  {
    name: '① order 跳号（把 lv30 改成 lv30x 的 order=99）',
    mutate: (s) => s.replace("id: 'lv30', order: 30,", "id: 'lv30', order: 99,"),
    expect: '不是 1..N 连续',
  },
  {
    name: '② id 与 order 不一致（lv30 的 order 改成 31）',
    mutate: (s) => s.replace("id: 'lv30', order: 30,", "id: 'lv30', order: 31,"),
    expect: '不一致',
  },
  {
    name: '③ order 重复（lv31 的 order 改成 30）',
    mutate: (s) => s.replace("id: 'lv31', order: 31,", "id: 'lv31', order: 30,"),
    expect: '重复',
  },
]

let pass = 0
for (const c of CASES) {
  const mutated = c.mutate(orig)
  if (mutated === orig) { console.log(`✗ ${c.name} —— 替换未生效`); continue }
  fs.writeFileSync(P, mutated, 'utf8')
  const out = runGate()
  fs.writeFileSync(P, orig, 'utf8')
  const caught = out.includes(c.expect) || out.includes('[G24]')
  console.log(`${caught ? '✓' : '✗'} ${c.name}`)
  if (!caught) console.log('   输出:', out.split('\n').filter((l) => l.includes('G24')).join(' | ').slice(0, 200))
  if (caught) pass++
}

console.log('')
console.log(`${pass}/${CASES.length} 通过`)
console.log('已还原')
process.exit(pass === CASES.length ? 0 : 1)
