import fs from 'node:fs'

const P = 'D:/DeepSeekBook/AGENTS.md'
const lines = fs.readFileSync(P, 'utf8').split('\n')

// 定位「## 11. 本项目特有的诚实边界」
const start = lines.findIndex((l) => l.startsWith('## 11.'))
if (start < 0) { console.log('✗ 找不到第 11 节'); process.exit(1) }
console.log(`第 11 节在 L${start + 1}`)

// 只取这一节内的编号行
const nums = []
for (let i = start + 1; i < lines.length; i++) {
  if (/^## /.test(lines[i])) break
  const m = lines[i].match(/^(\d+)\. \*\*/)
  if (m) nums.push(Number(m[1]))
}

console.log('边界编号:', nums.join(', '))
const continuous = nums.every((n, i) => n === i + 1)
console.log(continuous ? `✓ 1–${nums.length} 连续` : '✗ 不连续')
console.log(`共 ${nums.length} 条`)

// 检查 26-30 内容存在
const text = lines.slice(start).join('\n')
for (const n of [26, 27, 28, 29, 30]) {
  const has = new RegExp(`^${n}\\. \\*\\*`, 'm').test(text)
  console.log(`  ${has ? '✓' : '✗'} 第 ${n} 条`)
}

process.exit(continuous ? 0 : 1)
