#!/usr/bin/env node
/**
 * 关卡字段分工探针（2026-12-12）
 *
 * 回答什么：`levels[]` 的 scene / desc / insight 三个字段是否各司其职，
 * 还是互相复述。
 *
 * 为什么需要它：
 *   2026-12-12 给西游 81 关补 scene 字段（原来 72/81 只是地名标签）。
 *   第一版我写成「白虎岭，唐僧写下贬书，孙悟空叩首而去」——
 *   与 desc「三打白骨精，唐僧写下贬书，孙悟空被逐」**字面不同、语义全同**。
 *   我当时的自检只查「字面包含」，于是 0/81 重复，看起来完美。
 *   **这就是「合法但不正确」的又一次**：字段不重复（G25 过）、
 *   内容却是同一句话换个说法（没有门禁管）。
 *
 *   正确的分工：
 *     scene   = 镜头里的画面（看得见的光/声/动作/物件），不讲因果、不讲意义
 *     desc    = 发生了什么（事件经过）
 *     insight = 意味着什么（解读）
 *
 * 判据（都可机检，且刻意保守以避免误报）：
 *   ① scene !== title、desc !== insight（G25 已覆盖，这里复算以便独立运行）
 *   ② scene 与 desc 的**字符二元组重合率**不得超过阈值 —— 复述的典型特征是
 *      用词高度重叠，即使语序不同。
 *   ③ scene 不得以「因果词 + 抽象词」结尾（如「…因此…」「…体现了…」），
 *      那是 insight 的写法。
 *
 * 局限：二元组重合率对短文本偏敏感，阈值取 0.45 是为了只抓「明显复述」。
 *   语义等价但用词完全不同的复述抓不到 —— 与边界 25 同源：静态分析看字面。
 */

import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')

const WORKS = [
  { id: 'xiyouji', dir: 'plugins/classics/data/xiyouji' },
  { id: 'sanguo', dir: 'plugins/classics/data/sanguo' },
  { id: 'hongloumeng', dir: 'plugins/classics/data/hongloumeng' },
]

const norm = (s) => String(s || '').replace(/[，。、；：！？「」『』（）／\/\s—…·]/g, '')

function bigrams(s) {
  const t = norm(s)
  const out = new Set()
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2))
  return out
}

/** 二元组重合率：|A∩B| / min(|A|,|B|)。用 min 作分母，短文本复述更容易暴露。 */
function overlap(a, b) {
  const A = bigrams(a)
  const B = bigrams(b)
  if (!A.size || !B.size) return 0
  let hit = 0
  for (const g of A) if (B.has(g)) hit++
  return hit / Math.min(A.size, B.size)
}

// insight 常见的抽象/因果收尾词，scene 里不该出现
const ABSTRACT_TAIL = /(意味着|体现了|象征着|说明|因此|所以|本质|其实是|正是)$/

let pass = 0
let fail = 0
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('  ✓ ' + name + (detail ? '  ' + detail : '')) }
  else { fail++; console.log('  ✗ ' + name + (detail ? '  ' + detail : '')) }
}

for (const w of WORKS) {
  let mod
  try {
    mod = await import('file:///' + path.join(ROOT, w.dir, 'index.js').replace(/\\/g, '/'))
  } catch {
    console.log(`\n【${w.id}】数据不可加载，跳过`)
    continue
  }
  const levels = mod.LEVELS ?? []
  if (!levels.length) { console.log(`\n【${w.id}】无关卡，跳过`); continue }

  console.log(`\n【${w.id}】${levels.length} 关`)

  let sameTitle = 0
  let sameInsight = 0
  let duplicated = 0
  let abstractScene = 0
  const dupIds = []

  for (const l of levels) {
    if (l.scene === l.title) sameTitle++
    if (l.desc === l.insight) sameInsight++

    const r = overlap(l.scene, l.desc)
    if (r > 0.45) {
      duplicated++
      dupIds.push(`${l.id}:${r.toFixed(2)}`)
    }
    if (ABSTRACT_TAIL.test(norm(l.scene))) abstractScene++
  }

  check(`scene 不等于 title`, sameTitle === 0, `重复 ${sameTitle}`)
  check(`desc 不等于 insight`, sameInsight === 0, `重复 ${sameInsight}`)
  check(`scene 不是 desc 的换说法`, duplicated === 0,
    duplicated ? `重合率过高 ${duplicated} 关（${dupIds.slice(0, 6).join(', ')}）` : '重合率均 ≤0.45')
  check(`scene 不写解读`, abstractScene === 0, `抽象收尾 ${abstractScene}`)
}

console.log('\n' + '═'.repeat(50))
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail === 0 ? 0 : 1)
