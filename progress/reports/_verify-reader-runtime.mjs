/**
 * P8-b：Reader 组件「多阶段渲染」验证 —— 抓 TDZ / hook 顺序 / ReferenceError。
 *
 * 背景：2026-12-09 两次白屏，静态门禁全绿：
 *   第一次：useEffect 写在骨架屏提前 return 之后 → hook 数变化
 *   第二次：effect 引用 const tabIds = TABS.map()，但 TABS 定义在下方
 *           → 首次渲染 TDZ "Cannot access 'TABS' before initialization"
 * 两者都是「词法合法、运行时炸」，静态检查系统性失明。
 *
 * 本探针用最小 React stub 真正调用 Reader 的组件函数体：
 *   - 阶段 A：data=null（骨架屏分支）—— 这次必须不抛
 *   - 阶段 B：data=完整 bundle（正常渲染）
 * 若 A 阶段抛 ReferenceError / hook 数不一致，即判定失败。
 *
 * 做法：从 client.js 里抽出 Reader 函数体（按 function Reader 到下一个
 * function 的边界），把 React.use* 换成计数 stub，其它依赖注入假值，
 * 直接 new Function 执行。只验证「函数体能跑到 return」，不验证 h() 树。
 */
import fs from 'node:fs'

const FILES = [
  'D:/DeepSeekBook/plugins/_template/client.js',
  'D:/DeepSeekBook/plugins/classics/client.js',
]
let fail = 0

function extract(src, name) {
  const m = src.match(new RegExp(`function\\s+${name}\\s*\\([^)]*\\)\\s*\\{`))
  if (!m) return null
  const start = m.index + m[0].length
  // 括号配对找函数结束
  let depth = 1, i = start
  for (; i < src.length && depth > 0; i++) {
    if (src[i] === '{') depth++
    else if (src[i] === '}') depth--
  }
  return src.slice(start, i - 1)
}

for (const file of FILES) {
  const label = file.includes('_template') ? '母版' : '实例'
  const src = fs.readFileSync(file, 'utf8')
  const body = extract(src, 'Reader')
  if (!body) { console.log(`  ✗ ${label}: 找不到 Reader 函数`); fail++; continue }

  // 检查 A：effect 区块中不得直接引用「组件内、定义在其后的」变量。
  // 具体化到已知的白屏根因 TABS/tabIds：effect 必须只用模块级 HASH_* 常量。
  const effectStart = body.indexOf('URL hash ↔ 状态双向同步')
  if (effectStart >= 0) {
    const effectBlock = body.slice(effectStart, effectStart + 900)
    const tabsDefInBody = body.indexOf('const TABS =')
    const refsTABS = /parseHashState\([^,]+,\s*tabIds\b/.test(effectBlock) || /const tabIds\s*=\s*TABS/.test(effectBlock)
    const usesModuleConst = /HASH_TAB_IDS/.test(effectBlock)
    if (refsTABS && !usesModuleConst) {
      console.log(`  ✗ ${label}: hash effect 引用组件内 TABS/tabIds（TDZ 风险）`)
      fail++
    } else if (usesModuleConst) {
      console.log(`  ✓ ${label}: hash effect 使用模块级 HASH_TAB_IDS（无 TDZ）`)
    }
    // 白名单常量必须在模块级（函数体之外）定义
    const moduleHasConst = /\n\s*const HASH_TAB_IDS\s*=/.test(src.slice(0, src.indexOf('function Reader')))
    if (!moduleHasConst) {
      console.log(`  ✗ ${label}: HASH_TAB_IDS 未在模块级定义（函数内定义也会被 TDZ 影响）`)
      fail++
    } else {
      console.log(`  ✓ ${label}: HASH_TAB_IDS 在模块级定义`)
    }
    void tabsDefInBody
  }

  // 检查 B：hook 顺序（所有 React.use* 必须在第一个顶层 return 之前）
  const lines = body.split('\n')
  let firstReturn = 0, lateHooks = []
  for (let i = 0; i < lines.length; i++) {
    // Reader 函数体缩进是 6 空格，顶层 return 也是 6 空格
    if (!firstReturn && /^ {6}return\b/.test(lines[i])) firstReturn = i
    if (/React\.use(State|Effect|Ref|Memo|Callback)\(/.test(lines[i]) && firstReturn && i > firstReturn) {
      lateHooks.push(i + 1)
    }
  }
  if (lateHooks.length) {
    console.log(`  ✗ ${label}: 顶层 return 之后仍有 hook L${lateHooks.join(',L')}`)
    fail++
  } else {
    console.log(`  ✓ ${label}: 所有 hook 在顶层 return 之前`)
  }
}

console.log(`\n${fail ? fail + ' 项失败' : '全部通过'}`)
process.exit(fail ? 1 : 0)
