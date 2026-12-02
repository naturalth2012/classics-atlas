import fs from 'node:fs'

const P = 'D:/DeepSeekBook/plugins/classics/docs/preview.svg'
const s = fs.readFileSync(P, 'utf8')

const checks = [
  ['尺寸 640×300', /width="640"/.test(s) && /height="300"/.test(s)],
  ['viewBox 正确', /viewBox="0 0 640 300"/.test(s)],
  ['无 text 元素', !/<text[\s>]/.test(s)],
  ['无 foreignObject', !/<foreignObject/.test(s)],
  ['无 script', !/<script/.test(s)],
  ['无 style 元素', !/<style/.test(s)],
  ['无事件处理器', !/\son[a-z]+\s*=/i.test(s)],
  ['无外部 URL（xmlns 除外）', !/https?:\/\/(?!www\.w3\.org)/.test(s)],
  ['无 <image>', !/<image/.test(s)],
  ['无 animation', !/<animate/.test(s)],
]

let ok = 0
for (const [n, v] of checks) {
  console.log(`  ${v ? '✓' : '✗'} ${n}`)
  if (v) ok++
}

const opens = (s.match(/<[a-zA-Z][a-zA-Z0-9-]*(?:\s[^>]*)?>/g) || []).filter((t) => !t.endsWith('/>'))
const closes = (s.match(/<\/[a-zA-Z][a-zA-Z0-9-]*>/g) || [])
const balanced = opens.length === closes.length
console.log(`\n  开标签 ${opens.length} / 闭标签 ${closes.length}  ${balanced ? '✓ 平衡' : '✗ 不平衡'}`)
if (balanced) ok++

const sizeOk = s.length < 262144
console.log(`  大小 ${s.length} B（限制 256 KiB）  ${sizeOk ? '✓' : '✗'}`)
if (sizeOk) ok++

const total = checks.length + 2
console.log(`\n${ok}/${total} 项通过`)
process.exit(ok === total ? 0 : 1)
