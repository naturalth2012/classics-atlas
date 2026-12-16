#!/usr/bin/env node
/**
 * 数据迭代变量字段探针（2026-12-12，第三版）
 *
 * 回答什么：client.js 里对**数据数组**做 .map/.filter 时，迭代变量读的字段
 * 是否真的存在于数据里。
 *
 * 为什么需要它（实测抓到的门禁盲区）：
 *   2026-12-12 给关卡页补渲染 scene/insight/progress/demons 后，
 *   把 `l.scene` 改成 `l.sceneBOGUS` 做 mutant —— **G21 依然 PASS**。
 *   G21 只检查 `data.*`（RESOURCE_READS: data → bundle），
 *   而 `levels.map((l) => l.scene)` 里的 `l` 是迭代变量，不在登记范围。
 *
 * ⚠ 前两版的教训（边界 44/51/55：探针也需要探针）：
 *   第一版：把**所有**迭代变量当数据源 → 272 组合、上百条误报
 *           （a.click / e.target / st.levels / node.vx 全是 DOM/事件/运行时对象）。
 *   第二版：只认数据数组名，但**仍按全文件匹配 `x.field`** →
 *           `factions.map((x)` 的 x 与文件别处另一个 x 串味，误报继续。
 *           这正是 G21 当初踩的同一个坑（边界 15：同名变量跨组件串味）。
 *   第三版：**就近匹配**——只取 `.map(` 之后紧邻的一段（到配对的 `)` 为止），
 *           在片段内找 `v.field`。这样同名变量不会跨作用域串味。
 *
 * 局限：
 *   - 括号配对是朴素的（不处理字符串里的括号），对当前代码够用；
 *   - 数据数组名写死，新增数据域需同步白名单（与 G4 同弱点）。
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const CLIENT = path.join(ROOT, 'plugins', 'classics', 'client.js')

const DATA_ARRAYS = {
  chars: 'characters',
  characters: 'characters',
  levels: 'levels',
  events: 'events',
  places: 'places',
  artifacts: 'artifacts',
  glossary: 'glossary',
  quotes: 'quotes',
  works: 'works',
  eras: 'eras',
  themes: 'themes',
  differences: 'differences',
  factions: 'factions',
  passages: 'passages',
  paths: 'paths',
  books: 'books',
}

const src = fs.readFileSync(CLIENT, 'utf8')

const METHODS = /^(map|filter|find|forEach|some|every|length|slice|join|includes|indexOf|push|concat|reduce|sort|split|replace|toFixed|trim|toString|padEnd|padStart|keys|values|entries|has|get|set|add|charAt|startsWith|endsWith|toLowerCase|toUpperCase|match|test|charCodeAt|fromCharCode|apply|call|bind)$/

/**
 * 运行时派生字段：不是静态数据，是 client 或 compute 在渲染前算出来的。
 * 实测（2026-12-12）这三处被第三版探针报出，核实后确认都是派生值，不是缺陷：
 *   e.role        — 事件在某条剧情弧里的角色（主线/在场/仅提及），渲染时算
 *   f.isEmpty     — 势力是否没有成员，factionDetail 算
 *   f.memberCount — 势力成员数，factionDetail 算
 * 新增派生字段时加到这里，并写清「谁算的」。
 */
const DERIVED_FIELDS = new Set([
  'role',       // 剧情弧里的事件角色，渲染时算
  'isEmpty',    // 势力空标记，factionDetail 算
  'memberCount', // 势力成员数，factionDetail 算
])

/** 从 openIdx（指向 '('）开始做朴素括号配对，返回配对 ')' 的下标。 */
function matchParen(s, openIdx) {
  let depth = 0
  for (let i = openIdx; i < s.length; i++) {
    const ch = s[i]
    if (ch === '(') depth++
    else if (ch === ')') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

const reads = new Map()

for (const [arr, kind] of Object.entries(DATA_ARRAYS)) {
  const re = new RegExp('\\b' + arr + '\\s*\\.\\s*(map|filter|forEach|find|some|every)\\(', 'g')
  let m
  while ((m = re.exec(src))) {
    const openIdx = m.index + m[0].length - 1
    const closeIdx = matchParen(src, openIdx)
    if (closeIdx < 0) continue
    const seg = src.slice(openIdx, closeIdx + 1)

    // 取迭代变量：第一个 (v) => 或 (v, i) =>
    const vm = seg.match(/^\(\s*\(?\s*([A-Za-z_$][\w$]*)\s*[,)]/)
    if (!vm) continue
    const v = vm[1]

    const fieldRe = new RegExp('\\b' + v + '\\.([A-Za-z_$][\\w$]*)', 'g')
    for (const fm of seg.matchAll(fieldRe)) {
      const field = fm[1]
      if (METHODS.test(field)) continue
      if (DERIVED_FIELDS.has(field)) continue
      reads.set(arr + ':' + v + '.' + field, { arr, kind, v, field })
    }
  }
}

// 载入三本书的字段并集（按类别）
const WORKS = ['xiyouji', 'sanguo', 'hongloumeng']
const fieldsByKind = {}
for (const w of WORKS) {
  let mod
  try {
    mod = await import('file:///' + path.join(ROOT, 'plugins/classics/data', w, 'index.js').replace(/\\/g, '/'))
  } catch { continue }
  const kindMap = {
    characters: mod.CHARACTERS,
    levels: mod.LEVELS,
    events: mod.EVENTS,
    places: mod.PLACES,
    artifacts: mod.ARTIFACTS,
    glossary: mod.GLOSSARY,
    quotes: mod.QUOTES,
    works: mod.WORKS,
    eras: mod.ERAS,
    themes: mod.THEMES,
    differences: mod.DIFFERENCES,
    factions: mod.FACTIONS,
    passages: mod.PASSAGES,
    paths: mod.PATHS,
    books: mod.BOOKS,
  }
  for (const [kind, list] of Object.entries(kindMap)) {
    if (!Array.isArray(list) || !list.length) continue
    fieldsByKind[kind] = fieldsByKind[kind] || new Set()
    for (const item of list) {
      if (!item || typeof item !== 'object') continue
      for (const k of Object.keys(item)) fieldsByKind[kind].add(k)
    }
  }
}

let pass = 0
let fail = 0
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('  ✓ ' + name + (detail ? '  ' + detail : '')) }
  else { fail++; console.log('  ✗ ' + name + (detail ? '  ' + detail : '')) }
}

console.log(`得到 ${reads.size} 个 (数组, 迭代变量, 字段) 组合\n`)

const missing = []
let checked = 0
for (const { arr, kind, v, field } of reads.values()) {
  const known = fieldsByKind[kind]
  if (!known) continue
  checked++
  if (!known.has(field)) missing.push(`${arr}.${v}.${field}（期望 ${kind}）`)
}

check('数据迭代读取的字段都存在于对应类别', missing.length === 0,
  missing.length ? `缺失 ${missing.length} 个` : `校验 ${checked} 个`)

check('探针自身有效（至少检查 30 个组合）', checked >= 30, `实检 ${checked}`)

console.log('\n' + '═'.repeat(50))
console.log(`${pass} 项通过，${fail} 项失败`)
if (missing.length) {
  console.log('\n⚠ client 读取了这些字段，但对应类别的数据里没有：')
  for (const m of missing) console.log('   ' + m)
}
process.exit(fail === 0 ? 0 : 1)
