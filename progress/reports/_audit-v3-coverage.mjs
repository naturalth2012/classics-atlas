// OS 自审探针：检查 V3/V11/V12/V4 的覆盖边界
import fs from 'node:fs'
import path from 'node:path'

const OS = 'D:/DeepSeekBook/OS'
const read = (p) => fs.readFileSync(path.join(OS, p), 'utf8')

const run = read('gates/run.mjs')
const g11 = read('gates/g11-claims.mjs')
const g12 = read('gates/g12-ui-locale.mjs')
const g4 = read('gates/g4-references.mjs')
const g3 = read('gates/g3-id-unique.mjs')
const g7 = read('gates/g7-unverified.mjs')

const checks = [
  ['V3 统计 progress/ 的 .md', run.includes('PROGRESS_DIR')],
  ['V3 统计 OS/ 的 .md', run.includes("dirSize(OS_DIR, ['.md'])")],
  ['G11 只扫实例 README.md', g11.includes("path.join(dir, 'README.md')") && !g11.includes('DETAIL')],
  ['G12 只扫实例 client.js', g12.includes("path.join(dir, 'client.js')") && !g12.includes("'index.js'")],
  ['G4 charIds 排除 silent 人物', /charIds = new Set\(characters\.filter\(\(c\) => c && c\.silent !== true\)/.test(g4)],
  ['G4 用 allCharIds 放行事件引用', g4.includes('allCharIds')],
  ['G3 允许同作品跨类别同 id', g3.includes('同作品内跨类别') || g3.includes('跨类别，允许')],
  ['G7 mode 可配', g7.includes("mode === 'enforce'")],
]
for (const [label, ok] of checks) console.log(`${ok ? 'YES' : 'NO '}  ${label}`)

// 量化：progress 文档体积是否被 V3 计入
const size = (dir, exts) => {
  if (!fs.existsSync(dir)) return 0
  let t = 0
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) t += size(full, exts)
    else if (exts.some((x) => e.name.endsWith(x))) t += fs.statSync(full).size
  }
  return t
}
const root = 'D:/DeepSeekBook'
const osMd = size(path.join(root, 'OS'), ['.md'])
const progMd = size(path.join(root, 'progress'), ['.md'])
const plugMd = size(path.join(root, 'plugins', 'xiyouji', 'docs'), ['.md'])
const code = size(path.join(root, 'OS', 'gates'), ['.mjs']) + size(path.join(root, 'plugins'), ['.js', '.mjs'])
console.log(`\nOS/*.md        = ${(osMd / 1024).toFixed(1)} KB  ← 计入 V3`)
console.log(`progress/**/*.md = ${(progMd / 1024).toFixed(1)} KB  ← 未计入 V3`)
console.log(`实例 docs/*.md   = ${(plugMd / 1024).toFixed(1)} KB  ← 计入 V3`)
console.log(`代码（门禁+插件）= ${(code / 1024).toFixed(1)} KB`)
console.log(`\n当前 V3 口径（不含 progress）= ${((osMd + plugMd) / code).toFixed(3)}`)
console.log(`若把 progress 计入        = ${((osMd + plugMd + progMd) / code).toFixed(3)}  ← 已超 0.5 上限`)
