/**
 * 验证 G25 会红：把一批关卡的 scene 改回等于 title。
 */
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'

const P = 'D:/DeepSeekBook/plugins/classics/data/xiyouji/plot.js'
const orig = fs.readFileSync(P, 'utf8')

function runGate() {
  try {
    return execFileSync('node', ['OS/gates/run.mjs', 'G25'], {
      cwd: 'D:/DeepSeekBook', encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (e) {
    return (e.stdout || '') + (e.stderr || '')
  }
}

// 把 20 关的 scene 改成等于 title（超过 10% 阈值）
let mutated = orig
let count = 0
for (const o of [22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]) {
  const id = `lv${String(o).padStart(2, '0')}`
  const i = mutated.indexOf(`id: '${id}',`)
  if (i < 0) continue
  const end = mutated.indexOf('\n  },', i)
  const block = mutated.slice(i, end)
  const title = block.match(/title: '([^']*)'/)?.[1]
  if (!title) continue
  const nb = block.replace(/scene: '[^']*',/, `scene: '${title}',`)
  if (nb !== block) { mutated = mutated.slice(0, i) + nb + mutated.slice(end); count++ }
}
console.log('改动关卡数:', count)

fs.writeFileSync(P, mutated, 'utf8')
const out = runGate()
fs.writeFileSync(P, orig, 'utf8')

const caught = out.includes('[G25]') || out.includes('占比过高')
console.log(caught ? '✓ G25 抓到占位填充' : '✗ G25 未抓到')
if (caught) {
  for (const l of out.split('\n')) if (l.includes('G25')) console.log('   ' + l.trim())
}
console.log('已还原')
process.exit(caught ? 0 : 1)
