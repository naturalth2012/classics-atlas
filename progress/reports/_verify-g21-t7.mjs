/**
 * 验证 G21 真的能覆盖 T7 新字段：
 * 故意把 client 里的 data.factionTimeline 改成不存在的字段，看 G21 是否报错。
 */
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'

const P = 'D:/DeepSeekBook/plugins/classics/client.js'
const orig = fs.readFileSync(P, 'utf8')

function runG21() {
  try {
    return execFileSync('node', ['OS/gates/run.mjs', 'G21'], {
      cwd: 'D:/DeepSeekBook', encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (e) {
    return (e.stdout || '') + (e.stderr || '')
  }
}

// 把 data.factionTimeline 改成一个路由响应里不存在的字段名
const mutated = orig.replace('const ft = data.factionTimeline', 'const ft = data.factionTimelineBOGUS')
if (mutated === orig) { console.log('✗ 替换未生效'); process.exit(1) }

fs.writeFileSync(P, mutated, 'utf8')
const out = runG21()
fs.writeFileSync(P, orig, 'utf8')

const caught = out.includes('[G21]') || out.includes('FAIL')
console.log(caught ? '✓ G21 抓到了不存在的字段 factionTimelineBOGUS' : '✗ G21 未抓到 —— 说明它不覆盖新字段')
if (caught) {
  for (const l of out.split('\n')) if (l.includes('G21') || l.includes('factionTimeline')) console.log('   ' + l.trim())
}
console.log('已还原')
