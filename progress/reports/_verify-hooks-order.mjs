/**
 * 静态检查：函数组件内「提前 return」之后是否还有 hook 调用。
 *
 * 动机（2026-12-09 真实白屏）：Reader 里把两个 useEffect 写在了
 * `if (!data && !error) return ...`（骨架屏）之后。首次渲染 data=null 走
 * 骨架屏分支，那两个 hook 不执行；数据到达后 hook 数从 N 变 N+2 →
 * React 抛 "Rendered more hooks than during the previous render" → 面板白屏。
 *
 * 门禁（G16/G20/G21）与探针（selfcheck/probe）都是静态文本检查，
 * 抓不到这类「词法合法、运行时炸」的缺陷（AGENTS.md 边界 55 同源）。
 *
 * ── 判定口径（关键，第一版曾误报 10 处）──────────────────────
 * 只认「顶层 return」：位于组件函数体内、缩进恰好为组件体缩进的那一层。
 * `useState(() => { ... return x })` 里的 return 缩进更深，不算。
 * 同理跳过对象字面量、三元表达式里的 return。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = 'D:/DeepSeekBook/plugins'
let fail = 0
let checked = 0
let reported = 0

function scanFile(file, label) {
  const src = fs.readFileSync(file, 'utf8')
  const lines = src.split('\n')

  const comps = []
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*)function\s+([A-Z][A-Za-z0-9_]*)\s*\([^)]*\)\s*\{/)
    if (m) comps.push({ name: m[2], line: i + 1, indent: m[1].length })
  }

  for (let ci = 0; ci < comps.length; ci++) {
    const comp = comps[ci]
    const end = ci + 1 < comps.length ? comps[ci + 1].line - 1 : lines.length
    // 组件体缩进 = function 缩进 + 2
    const bodyIndent = comp.indent + 2
    const returnRe = new RegExp(`^ {${bodyIndent}}return\\b`)
    let firstReturn = 0
    const hooks = []
    for (let i = comp.line; i < end; i++) {
      const line = lines[i - 1]
      if (!firstReturn && returnRe.test(line)) firstReturn = i
      if (/React\.use(State|Effect|Ref|Memo|Callback|Reducer|Context)\(/.test(line)) hooks.push(i)
    }
    checked++
    if (firstReturn) {
      const late = hooks.filter((h) => h > firstReturn)
      if (late.length) {
        fail++
        console.log(`  ✗ ${label} ${comp.name}() L${comp.line}`)
        console.log(`      顶层 return 在 L${firstReturn}，其后仍有 hook：L${late.join(', L')}`)
        console.log(`      → 运行时可能 "Rendered more hooks than during the previous render"`)
        reported++
      }
    }
  }
}

for (const [t, label] of [
  [path.join(ROOT, '_template/client.js'), '母版'],
  [path.join(ROOT, 'classics/client.js'), '实例'],
]) {
  if (fs.existsSync(t)) scanFile(t, label)
}

console.log(`\n检查 ${checked} 个组件函数，${reported} 处 hooks 顺序违规`)
process.exit(fail ? 1 : 0)
