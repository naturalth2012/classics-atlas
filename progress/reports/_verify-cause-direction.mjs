#!/usr/bin/env node
/**
 * 事件因果方向探针（2026-12-12）
 *
 * 回答什么：`events[].cause` 是否指向「更早」的事件。
 *
 * 为什么需要它：
 *   2026-12-12 给西游补 cause 字段时，我把 ev-wuzhuang（五庄观，order 23）的
 *   cause 写成 ev-baigujing（三打白骨精，order 24）—— 原因发生在结果之后。
 *   **G4 只判「引用能否解析」，不判「因果方向对不对」**，所以门禁全绿。
 *   这与边界 54（照搬阈值失效）、边界 21（合法但不正确）同源：
 *   字段合法、引用可解析、门禁通过，但语义是反的。
 *
 * 判据（两条，都可机检）：
 *   ① cause 必须能解析到同作品事件（G4 已覆盖，这里复算以便独立运行）
 *   ② cause 指向的事件 order 应当小于当前事件（因果不能倒置、不能自指）
 *
 * ⚠ 判据 ② 只作 WARN，不作 FAIL。实测发现它会产生误报：
 *   order 是**叙事编排顺序**，不是严格时间戳。典型反例（三国既有数据）：
 *     - guandu-battle(order 12) <- guandu-fire(order 15)
 *       「官渡之战」是总述（先讲结果），「乌巢烧粮」是细节（后讲关键环节）。
 *       因果上确实是乌巢→官渡溃败，但叙事上总述在前。这是合法的。
 *     - guan-yu-dies(order 33) <- lv-meng-crosses(order 37)
 *       同理：麦城之死是总述，白衣渡江是细节。
 *
 *   所以本探针的正确用途是「提示人去看一眼」，不是「判定数据错了」。
 *   这与边界 54（照搬阈值失效）、边界 25（静态分析只能看源码）同源：
 *   机检能发现「顺序反了」，但判不了「这个反序是叙事技巧还是笔误」。
 *
 *   真正应该 FAIL 的只有 ①（悬空）与自指 —— 那两个无论叙事怎么排都是错的。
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
  const events = mod.EVENTS ?? []
  if (!events.length) { console.log(`\n【${w.id}】无事件，跳过`); continue }

  console.log(`\n【${w.id}】${events.length} 个事件`)

  const byId = new Map(events.map((e) => [e.id, e]))
  const withCause = events.filter((e) => e.cause)

  let dangling = 0
  let reversed = 0
  let selfRef = 0

  for (const e of withCause) {
    const c = byId.get(e.cause)
    if (!c) { dangling++; console.log(`    悬空: ${e.id} -> ${e.cause}`); continue }
    if (c.id === e.id) { selfRef++; console.log(`    自指: ${e.id}`); continue }
    if (typeof c.order === 'number' && typeof e.order === 'number' && c.order >= e.order) {
      reversed++
      console.log(`    因果倒置: ${e.id}(order ${e.order}) <- ${e.cause}(order ${c.order})`)
    }
  }

  check(`cause 全部可解析`, dangling === 0, `悬空 ${dangling}`)
  check(`cause 无自指`, selfRef === 0, `自指 ${selfRef}`)
  // 判据 ② 只 WARN：见文件头注释，order 是叙事顺序不是时间戳。
  if (reversed === 0) {
    check(`cause 顺序无异常`, true, '倒置 0')
  } else {
    console.log(`  ⚠ cause 顺序待人工确认（${reversed} 处）——可能是叙事倒装，也可能是笔误`)
  }
  check(`有 cause 的事件数已登记`, true, `${withCause.length}/${events.length}`)
}

console.log('\n' + '═'.repeat(50))
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail === 0 ? 0 : 1)
