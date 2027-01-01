/**
 * G11 · 文档数字 = 实测。
 *
 * 判：① README 的 <!-- CLAIMS --> 块内每个数字必须等于重算值；
 *     ② 块外的散文里，若出现「数字 + 量词 + 名物名词」（如「68 位人物」「46 个事件」），
 *        按 works[].proseNumbers 策略处理：error（原生作品）或 warn（外部参照件）。
 * 什么错误会让它失败：
 *   ① 抄了别的作品的数字（三体 README「56 位」实测 59）；
 *   ② 先写文档后写数据，数据没跟上（中土 DETAIL 停在 55 人/26 事件/18 地点）。
 *
 * 为什么不做散文全量扫描（校准结论，记录在此防后人「优化」回去）：
 *   用正则 (\d+)\s*(位|名|条|个|件|句|幕|篇) 扫两图鉴，产生大量误报 ——
 *   README 化身表逐行写「3 幕」是**单个角色**的幕数，被误判为全局。
 *   所以散文侧只查「数字紧跟名物名词」这一更窄的形态。
 */
import path from 'node:path'
import fs from 'node:fs'
import { CLAIMS_BEGIN, CLAIMS_END } from './gen-claims.mjs'
import { issue, resolveWorkDir, loadWorkData, countAll } from './lib/core.mjs'

export const RULE = 'G11'

/** CLAIMS 块键（中文标签）↔ counts 键 */
const LABEL_TO_KEY = {
  人物: 'characters',
  关系: 'relations',
  事件: 'events',
  地点: 'places',
  宝物: 'artifacts',
  技术: 'tech',
  术语: 'glossary',
  名句: 'quotes',
  作品: 'works',
  纪元: 'eras',
  关卡: 'levels',
  议题: 'themes',
  差异条目: 'differences',
  可扮演角色: 'avatars',
  篇目: 'entries',
}

/** 散文里「数字 + 量词 + 名物名词」的窄形态 */
const PROSE_PATTERNS = [
  { re: /(\d+)\s*位(?:角色|人物|可扮演)/g, key: 'characters' },
  { re: /(\d+)\s*条(?:关系|人际)/g, key: 'relations' },
  { re: /(\d+)\s*个(?:关键)?事件/g, key: 'events' },
  { re: /(\d+)\s*个(?:地点|坐标)/g, key: 'places' },
  { re: /(\d+)\s*件(?:宝物|法宝)/g, key: 'artifacts' },
  { re: /(\d+)\s*条(?:术语|词条)/g, key: 'glossary' },
  { re: /(\d+)\s*句(?:台词|名句|引文)/g, key: 'quotes' },
  { re: /(\d+)\s*(?:个)?(?:关卡|难)/g, key: 'levels' },
]

export async function run(ctx) {
  const out = []

  for (const work of ctx.works) {
    const dir = resolveWorkDir(work)
    // 2026-12-02 集合化：一个插件目录可装多本书，各书的数字不同，不能共用一份 README。
    // 作品可用 `claimsFile` 指定自己的 CLAIMS 文件（相对作品目录），省略则用 README.md。
    // 2026-12-19：占位书（未登记 dataModules）没有数字承诺，跳过对拍——
    // 否则它会继承共享目录里的 README CLAIMS，与自己的空数据对拍出 13 条假 WARN
    // （2026-12-19 审核实测：五本占位书各 G11×13，全部是机制噪音不是缺陷）。
    // 占位书开工时登记 dataModules，本门禁自动开始生效。
    if (!Array.isArray(work.dataModules) || work.dataModules.length === 0) continue
    const claimsRel = work.claimsFile ?? 'README.md'
    const readmePath = path.join(dir, claimsRel)
    if (!fs.existsSync(readmePath)) continue
    const data = await loadWorkData(work)
    if (!data.ok) continue
    const counts = countAll(data.exports)
    const readme = fs.readFileSync(readmePath, 'utf8')
    const policy = work.proseNumbers === 'error' ? 'error' : 'warn'

    // ① CLAIMS 块
    const begin = readme.indexOf(CLAIMS_BEGIN)
    const end = readme.indexOf(CLAIMS_END)
    if (begin < 0 || end < begin) {
      out.push({
        ...issue(RULE, work.id, claimsRel, '缺少 CLAIMS 块（跑 node OS/gates/gen-claims.mjs 生成）', {
          expected: CLAIMS_BEGIN,
          actual: '(未找到)',
        }),
        advisory: policy === 'warn',
      })
    } else {
      const block = readme.slice(begin, end)
      for (const m of block.matchAll(/^\|\s*([^|]+?)\s*\|\s*\*\*(\d+)\*\*\s*\|$/gm)) {
        const label = m[1].trim()
        const claimed = Number(m[2])
        const key = LABEL_TO_KEY[label]
        if (!key) continue
        const actual = counts[key]
        if (typeof actual !== 'number') continue
        if (claimed !== actual) {
          out.push({
            ...issue(RULE, work.id, `${claimsRel} CLAIMS「${label}」`, '数字与实测不符', { expected: actual, actual: claimed }),
            advisory: policy === 'warn',
          })
        }
      }
    }

    // ② 散文里的窄形态
    const before = readme.slice(0, begin >= 0 ? begin : readme.length)
    const after = end >= 0 ? readme.slice(end + CLAIMS_END.length) : ''
    const prose = before + '\n' + after
    const lines = prose.split('\n')
    lines.forEach((line, i) => {
      for (const { re, key } of PROSE_PATTERNS) {
        re.lastIndex = 0
        for (const m of line.matchAll(re)) {
          const claimed = Number(m[1])
          const actual = counts[key]
          if (typeof actual !== 'number') continue
          // 滞后（文档小于实测）允许：那是历史留痕，不是谎报
          if (claimed <= actual) continue
          out.push({
            ...issue(RULE, work.id, `${claimsRel}:${i + 1}`, `散文声称 ${claimed}（${key}）大于实测 ${actual}`, {
              expected: `≤ ${actual}`,
              actual: `${claimed} — 「${line.trim().slice(0, 60)}」`,
            }),
            advisory: policy === 'warn',
          })
        }
      }
    })
  }
  return out
}

export const meta = { id: RULE, title: '文档数字 = 实测', level: 'work' }
