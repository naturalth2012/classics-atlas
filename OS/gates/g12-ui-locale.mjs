/**
 * G12 · UI 零硬编码中文（基线 + 增量）。
 *
 * 判：client.js 中含 CJK 的字符串字面量，必须全部在 baseline/cjk-literals.txt 内；
 *     且该文件的条目数不得高于 facts 的 cjkBaseline（基线只减不增）。
 * 什么错误会让它失败：新加控件忘了走 t()（两图鉴都踩过：三体 348 处、中土 169 处）。
 *
 * 为什么是增量而不是绝对（决策 D3，校准结论）：
 *   实测三体 client.js 348 处、中土 169 处含 CJK 字面量，而两者 locale/zh.json 都只有 2 个键
 *   —— UI 文案几乎全部硬编码。若定绝对门禁，新作品第一天就红，逼人要么破例要么停下做全量 i18n，
 *   两条都是坏结果。改为「基线只减不增」：每次顺手抽几条走 t()，门禁只拦新增。
 *
 * ── 2026-12-02 i18n 资源块豁免（ADR-0011）──────────────────────
 *
 * 原实现把所有含 CJK 的字面量都算作硬编码，于是**把 i18n 资源表本身也判成违规**：
 * 字典里 `overview: '概览'` 这样的条目是 t() 的数据源，是中文唯一合法的出处。
 * 集合化改造引入 DICT 后，一次就被判 46 处 ERROR。
 *
 * 直接豁免「叫 DICT 的块」是不行的——那就等于给硬编码开了一个后门，
 * 只要把中文塞进 `const DICT = { zh: { a: '中文' } }` 就绕过门禁了。
 *
 * 所以豁免带一个**可验证的前提**：资源块的 zh 与 en 键集合必须完全一致。
 * 这使豁免无法被滥用——真硬编码不会去写一份等键的英文对照；
 * 而漏翻（zh 有、en 无）反而会被抓出来，比原口径更严。
 */
import path from 'node:path'
import fs from 'node:fs'
import { issue, resolveWorkDir } from './lib/core.mjs'

export const RULE = 'G12'

const CJK = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/

/** 提取含 CJK 的字符串字面量（双引号 / 单引号 / 模板串，排除注释行）。 */
export function cjkLiterals(source) {
  const out = []
  const lines = source.split('\n')
  lines.forEach((line, i) => {
    const trimmed = line.trim()
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return
    for (const m of line.matchAll(/"([^"\\\n]{1,200})"|'([^'\\\n]{1,200})'|`([^`\\\n]{1,200})`/g)) {
      const value = m[1] ?? m[2] ?? m[3]
      if (value && CJK.test(value)) out.push({ line: i + 1, value })
    }
  })
  return out
}

/**
 * 找出 i18n 资源块（`const NAME = { zh: {...}, en: {...} }`）的行区间。
 *
 * 识别方式：以 `const X = {` 开头、块内同时出现 `zh:` 与 `en:` 子对象的顶层对象。
 * 用括号配平定位块尾，避免正则跨块。
 *
 * @returns {{start:number,end:number,zhKeys:Set<string>,enKeys:Set<string>}[]} 0-based 行号
 */
export function findI18nBlocks(source) {
  const lines = source.split('\n')
  const blocks = []

  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\{\s*$/)
    if (!m) continue

    // 括号配平找块尾
    let depth = 0
    let end = -1
    for (let j = i; j < lines.length; j++) {
      for (const ch of lines[j]) {
        if (ch === '{') depth++
        else if (ch === '}') depth--
      }
      if (depth === 0) { end = j; break }
    }
    if (end < 0) continue

    const body = lines.slice(i, end + 1).join('\n')
    // 必须同时有 zh / en 两个语言子对象才算资源表
    if (!/^\s{2,}zh\s*:\s*\{/m.test(body) || !/^\s{2,}en\s*:\s*\{/m.test(body)) continue

    const keysOf = (lang) => {
      const keys = new Set()
      const re = new RegExp(`(?:^|[{,\\s])${lang}\\s*:\\s*\\{`, 'm')
      const hit = re.exec(body)
      if (!hit) return keys
      // 从 lang 子对象的 `{` 之后开始配平（从 `zh:` 本身起算会把外层键也算进来）
      const openIdx = body.indexOf('{', hit.index)
      const sub = body.slice(openIdx)
      let d = 0
      let subEnd = -1
      for (let k = 0; k < sub.length; k++) {
        if (sub[k] === '{') d++
        else if (sub[k] === '}') { d--; if (d === 0) { subEnd = k; break } }
      }
      const seg = subEnd > 0 ? sub.slice(0, subEnd) : sub
      // 键可能同行（`{ a: 'x', b: 'y' }`）也可能独占一行，故不锚定行首。
      // 只认「标识符 + 冒号 + 非 { 开头」——排除嵌套对象与三目运算符。
      for (const km of seg.matchAll(/(?:^|[{,])\s*([A-Za-z_$][\w$]*)\s*:\s*(?!\{)/g)) keys.add(km[1])
      return keys
    }

    blocks.push({ start: i, end, zhKeys: keysOf('zh'), enKeys: keysOf('en') })
  }

  return blocks
}

export async function run(ctx) {
  const out = []

  for (const work of ctx.works) {
    const dir = resolveWorkDir(work)
    const clientPath = path.join(dir, 'client.js')
    if (!fs.existsSync(clientPath)) continue

    const source = fs.readFileSync(clientPath, 'utf8')
    const i18nBlocks = findI18nBlocks(source)

    // ① 资源块的 zh/en 键集合必须一致（漏翻即 ERROR；这是豁免的前提条件）
    for (const b of i18nBlocks) {
      const onlyZh = [...b.zhKeys].filter((k) => !b.enKeys.has(k))
      const onlyEn = [...b.enKeys].filter((k) => !b.zhKeys.has(k))
      if (onlyZh.length) {
        out.push(issue(RULE, work.id, `client.js:${b.start + 1}`, `i18n 资源块有 ${onlyZh.length} 个键只有 zh、缺 en 翻译`, {
          expected: 'zh 与 en 键集合完全一致',
          actual: onlyZh.slice(0, 6).join(', '),
        }))
      }
      if (onlyEn.length) {
        out.push(issue(RULE, work.id, `client.js:${b.start + 1}`, `i18n 资源块有 ${onlyEn.length} 个键只有 en、缺 zh 原文`, {
          expected: 'zh 与 en 键集合完全一致',
          actual: onlyEn.slice(0, 6).join(', '),
        }))
      }
    }

    // 资源块内的行不参与「硬编码」判定（它们是 t() 的数据源，不是 UI 里的裸字符串）
    const inI18n = (line) => i18nBlocks.some((b) => line >= b.start + 1 && line <= b.end + 1)
    const literals = cjkLiterals(source).filter((l) => !inI18n(l.line))

    const baselinePath = path.join(dir, 'baseline', 'cjk-literals.txt')
    const baseline = fs.existsSync(baselinePath)
      ? fs.readFileSync(baselinePath, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)
      : []
    const baselineSet = new Set(baseline)

    // ② 基线只减不增
    const limit = work.cjkBaseline
    if (typeof limit === 'number' && baseline.length > limit) {
      out.push(
        issue(RULE, work.id, 'baseline/cjk-literals.txt', '基线条目数高于 facts 记录值（基线只减不增）', {
          expected: `≤ ${limit}`,
          actual: baseline.length,
        }),
      )
    }

    // ③ 新增字面量必须为 0
    const added = literals.filter((l) => !baselineSet.has(l.value))
    const reported = new Set()
    for (const item of added) {
      if (reported.has(item.value)) continue
      reported.add(item.value)
      out.push(
        issue(RULE, work.id, `client.js:${item.line}`, '新增硬编码中文（须走 t() 或先登记基线）', {
          expected: '在 baseline/cjk-literals.txt 内',
          actual: `「${item.value.slice(0, 40)}」`,
        }),
      )
    }

    // ④ 基线里有、代码里已没有的条目 → 提示可以删（让基线真的往下走）
    const present = new Set(literals.map((l) => l.value))
    const stale = baseline.filter((v) => !present.has(v))
    if (stale.length) {
      out.push({
        ...issue(RULE, work.id, 'baseline/cjk-literals.txt', `${stale.length} 条基线已不存在，可删除（基线应向下收敛）`, {
          expected: '删除过期条目',
          actual: stale.slice(0, 3).map((s) => `「${s.slice(0, 20)}」`).join(' '),
        }),
        advisory: true,
      })
    }
  }

  return out
}

export const meta = { id: RULE, title: 'UI 零硬编码中文（增量）', level: 'work' }
