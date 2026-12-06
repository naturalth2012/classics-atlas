/**
 * 概念页丰富化验证 + 语义分裂修复验证。
 */
import fs from 'node:fs'

const base = 'file:///D:/DeepSeekBook/plugins/classics/data'
const books = [
  ['xiyouji', (await import(base + '/xiyouji/index.js'))],
  ['sanguo', (await import(base + '/sanguo/index.js'))],
  ['hongloumeng', (await import(base + '/hongloumeng/index.js'))],
]

let pass = 0, fail = 0
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log(`  ✓ ${name}${detail ? '  ' + detail : ''}`) }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ' + detail : ''}`) }
}

console.log('═══ 概念页丰富化 + 语义分裂修复 验证 ═══\n')

// ── 1. 语义分裂已修复 ──
console.log('【1】glossary.related 语义分裂修复')
for (const [n, m] of books) {
  const C = new Set((m.CHARACTERS || []).map((x) => x.id))
  const G = new Set((m.GLOSSARY || []).map((x) => x.id))
  let ch = 0, chBad = 0, te = 0, teBad = 0
  for (const g of m.GLOSSARY || []) {
    for (const r of g.relatedCharacters || []) { ch++; if (!C.has(r)) chBad++ }
    for (const r of g.relatedTerms || []) { te++; if (!G.has(r)) teBad++ }
  }
  check(`${n}: relatedCharacters 全部指向人物`, chBad === 0, `${ch} 处`)
  check(`${n}: relatedTerms 全部指向术语`, teBad === 0, `${te} 处`)
  // 旧字段必须不存在
  const stillHasOld = (m.GLOSSARY || []).some((g) => 'related' in g)
  check(`${n}: 旧 related 字段已清除`, !stillHasOld)
}

// ── 2. 契约已登记新字段 ──
console.log('\n【2】契约登记')
const cf = JSON.parse(fs.readFileSync('D:/DeepSeekBook/OS/contract-fields.json', 'utf8'))
check('glossary.allow 含 relatedCharacters', cf.glossary.allow.includes('relatedCharacters'))
check('glossary.allow 含 relatedTerms', cf.glossary.allow.includes('relatedTerms'))
check('glossary.allow 已移除 related', !cf.glossary.allow.includes('related'))
check('tech.related 未受影响', cf.tech.allow.includes('related'))
// 2026-12-05 第三次语义分裂修复：themes.related 拆成
// relatedCharacters（三国 8 处）+ relatedThemes（红楼 8 处）。
check('themes.allow 含 relatedCharacters', cf.themes.allow.includes('relatedCharacters'))
check('themes.allow 含 relatedThemes', cf.themes.allow.includes('relatedThemes'))
check('themes.allow 已移除 related', !cf.themes.allow.includes('related'))

// ── 3. 关联字段可解析（概念页要用）──
console.log('\n【3】概念页要用的关联字段')
for (const [n, m] of books) {
  const byId = new Set((m.CHARACTERS || []).map((c) => c.id))
  let pOk = 0, pBad = 0, aOk = 0, aBad = 0
  for (const p of m.PLACES || []) for (const c of p.characters || []) { if (byId.has(c)) pOk++; else pBad++ }
  for (const a of m.ARTIFACTS || []) for (const c of a.owners || []) { if (byId.has(c)) aOk++; else aBad++ }
  check(`${n}: 地点.characters 可解析`, pBad === 0, `${pOk} 处`)
  check(`${n}: 器物.owners 可解析`, aBad === 0, `${aOk} 处`)
}

// ── 4. 类型维度存在（筛选条要有内容）──
console.log('\n【4】类型筛选维度')
for (const [n, m] of books) {
  const pt = new Set((m.PLACES || []).map((p) => p.type).filter(Boolean))
  const at = new Set((m.ARTIFACTS || []).map((a) => a.type).filter(Boolean))
  const gc = new Set((m.GLOSSARY || []).map((g) => g.category).filter(Boolean))
  console.log(`  ${n.padEnd(12)} 地点 type ${pt.size} 种  器物 type ${at.size} 种  术语 category ${gc.size} 种`)
  check(`${n}: 至少一类有 ≥2 个类型（筛选条才有意义）`, pt.size >= 2 || at.size >= 2 || gc.size >= 2)
}

// ── 5. 面板侧：新元素都在 ──
console.log('\n【5】面板渲染代码')
const cl = fs.readFileSync('D:/DeepSeekBook/plugins/classics/client.js', 'utf8')
const markers = [
  ['charChips(p.characters,', '地点→人物'],
  ['charChips(a.owners', '器物→持有者'],
  ['charChips(g.relatedCharacters', '术语→人物'],
  ['termChips(g.relatedTerms', '术语→术语'],
  ['jcp-loretypes', '类型筛选条'],
  ['jcp-lore-detail', '考据块'],
  ['jcp-card-focus', '互链定位'],
  ['p.nameEn', '地点英文名'],
  ['a.nameEn', '器物英文名'],
  ['g.termEn', '术语英文名'],
]
for (const [k, label] of markers) {
  check(label, cl.includes(k))
}

// ── 6. 无硬编码类型值 ──
console.log('\n【6】类型值不硬编码（按结构渲染）')
// typeBar 是从数据里收集类型，不写死「山/城/关」
const typeBarSeg = cl.slice(cl.indexOf('const typeBar'), cl.indexOf('const section'))
const hardcoded = ['山', '城', '关', '兵器', '坐骑', '典故', '战略'].filter((x) => typeBarSeg.includes(`'${x}'`))
check('typeBar 不硬编码类型值', hardcoded.length === 0, hardcoded.length ? '发现: ' + hardcoded.join(',') : '✓')

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
