/**
 * 整体审核：书架的边界情况。
 *
 * 重点验「书少时界面是否干净」——这是方案的核心取舍，
 * 如果 2 本书时三个分区都显示，那等于没做。
 */
import fs from 'node:fs'

const SRC = 'D:/DeepSeekBook/plugins/classics/client.js'
const src = fs.readFileSync(SRC, 'utf8')

console.log('═══ 书架分区显隐逻辑审核 ═══\n')

const CHECKS = [
  ['继续阅读：有进度才显示', /reading\.length[\s\S]{0,80}\? section\('▸ '/, 'reading.length ? section(...) : null'],
  ['我的收藏：有收藏才显示', /favBooks\.length[\s\S]{0,80}\? section\('★ '/, 'favBooks.length ? section(...) : null'],
  ['全部书目：恒显示', /section\('📚 ' \+ t\('allBooks'\)/, '无条件调用 section'],
  ['筛选条：≥3 本才显示', /list\.length >= 3/, 'list.length >= 3 才渲染筛选'],
  ['朝代下拉：多朝代才显示', /dynasties\.length > 1/, 'dynasties.length > 1 才渲染'],
]

let ok = 0
for (const [name, re, desc] of CHECKS) {
  const pass = re.test(src)
  console.log(`  ${pass ? '✓' : '✗'} ${name}`)
  if (pass) ok++
}

console.log('\n═══ 空结果与错误处理 ═══\n')
const EDGE = [
  ['无书时显示空态', /!list\.length\s*\n?\s*\? h\('div', \{ className: 'jcp-empty' \}/],
  ['筛选无命中显示出口', /shown\.length\s*\n?\s*\? h\('div', \{ className: 'jcp-grid' \}/],
  ['筛选无命中可清空', /setDynasty\(''\); setOnlyFav\(false\)/],
  ['收藏数据非法时回落空数组', /Array\.isArray\(v\) \? v : \[\]/],
  ['JSON 解析失败回落 fallback', /catch \{\s*\n\s*return fallback/],
]
for (const [name, re] of EDGE) {
  const pass = re.test(src)
  console.log(`  ${pass ? '✓' : '✗'} ${name}`)
  if (pass) ok++
}

console.log('\n═══ 持久化正确性 ═══\n')
const PERSIST = [
  ['收藏写入 localStorage', /writePrefJSON\(PREF_FAV, next\)/],
  ['进度写入 localStorage', /writePrefJSON\(PREF_PROGRESS, next\)/],
  ['收藏按钮阻止冒泡', /ev\.stopPropagation\(\); ev\.preventDefault\(\)/],
  ['收藏按钮有 aria-pressed', /'aria-pressed': fav\.includes\(b\.id\)/],
  ['书卡键盘可达', /role: 'button',\s*\n\s*tabIndex: 0/],
]
for (const [name, re] of PERSIST) {
  const pass = re.test(src)
  console.log(`  ${pass ? '✓' : '✗'} ${name}`)
  if (pass) ok++
}

console.log('\n═══ updatedAt 口径 ═══\n')
const UPD = [
  ['7 天判定', /86400000 <= 7|<= 7\s*$/],
  ['非法日期不崩', /Number\.isNaN\(d\.getTime\(\)\)/],
  ['文案是「更新于」不是「新版」', /updatedAt: '更新于'/],
  ['无「新版发布」措辞', !/新版发布|new release/i.test(src)],
]
for (const [name, re] of UPD) {
  const pass = typeof re === 'boolean' ? re : re.test(src)
  console.log(`  ${pass ? '✓' : '✗'} ${name}`)
  if (pass) ok++
}

const total = CHECKS.length + EDGE.length + PERSIST.length + UPD.length
console.log(`\n${ok}/${total} 项通过`)
process.exit(ok === total ? 0 : 1)
