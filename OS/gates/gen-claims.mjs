/**
 * G11 的工具半部：从实测数据生成 README 的 CLAIMS 块。
 *
 * 为什么需要生成器而不是手写：既有两个图鉴的散文数字已经真实漂移
 * （三体 README「56 位」实测 59、「52 个事件」实测 56；中土 README「56 位」实测 68、
 * 「33 个事件」实测 46、「27 个地点」实测 33）。oxniu 的 INDEX.md 原话是这类计数
 * 「六次同族复发、留痕类处置实证无效」，最后靠 gen-index-counts.ps1 机器生成才止住。
 *
 * 用法：node OS/gates/gen-claims.mjs [workId]
 *   无参数 = 刷新所有 enforce 作品；带 workId = 只刷新一个。
 */
import path from 'node:path'
import fs from 'node:fs'
import { ROOT, loadFacts, resolveWorkDir, loadWorkData, countAll } from './lib/core.mjs'

export const CLAIMS_BEGIN = '<!-- CLAIMS:BEGIN · 由 OS/gates/gen-claims.mjs 生成，勿手改（G11 对拍） -->'
export const CLAIMS_END = '<!-- CLAIMS:END -->'

const LABELS = {
  characters: '人物',
  relations: '关系',
  events: '事件',
  places: '地点',
  artifacts: '宝物',
  tech: '技术',
  glossary: '术语',
  quotes: '名句',
  works: '作品',
  eras: '纪元',
  levels: '关卡',
  themes: '议题',
  differences: '差异条目',
  avatars: '可扮演角色',
}

export function renderClaims(counts) {
  const rows = Object.entries(LABELS)
    .filter(([key]) => typeof counts[key] === 'number')
    .map(([key, label]) => `| ${label} | **${counts[key]}** |`)
  // 2027-01-01 ADR-0063：仅选集作品（entries > 0）展示「篇目」行，避免非选集书多出一行「篇目 0」。
  if (typeof counts.entries === 'number' && counts.entries > 0) {
    rows.push(`| 篇目 | **${counts.entries}** |`)
  }
  const body = [
    CLAIMS_BEGIN,
    '',
    '| 项 | 实测 |',
    '|---|---:|',
    ...rows,
    '',
    CLAIMS_END,
  ].join('\n')
  return body
}

/** 把 README 里的 CLAIMS 块替换/插入。返回新全文。 */
export function upsertClaims(readme, claims) {
  const begin = readme.indexOf(CLAIMS_BEGIN)
  const end = readme.indexOf(CLAIMS_END)
  if (begin >= 0 && end > begin) {
    return readme.slice(0, begin) + claims + readme.slice(end + CLAIMS_END.length)
  }
  // 没有就在标题后插入
  const lines = readme.split('\n')
  const h1At = lines.findIndex((l) => l.startsWith('# '))
  const insertAt = h1At >= 0 ? h1At + 2 : 0
  lines.splice(insertAt, 0, claims, '')
  return lines.join('\n')
}

async function main() {
  const facts = loadFacts()
  const only = process.argv[2]
  let touched = 0

  for (const work of facts.works ?? []) {
    if (work.scope !== 'enforce') continue
    if (only && work.id !== only) continue
const dir = resolveWorkDir(work)
    // 2026-12-02 集合化：同目录多本书各有自己的 CLAIMS 文件，用 claimsFile 指定。
    const claimsRel = work.claimsFile ?? 'README.md'
    const readmePath = path.join(dir, claimsRel)
    if (!fs.existsSync(readmePath)) {
      console.warn(`(skip) ${work.id}: ${claimsRel} 不存在`)
      continue
    }
    const data = await loadWorkData(work)
    if (!data.ok) {
      console.warn(`(skip) ${work.id}: ${data.error}`)
      continue
    }
    const counts = countAll(data.exports)
    const readme = fs.readFileSync(readmePath, 'utf8')
    const next = upsertClaims(readme, renderClaims(counts))
    if (next !== readme) {
      fs.writeFileSync(readmePath, next, 'utf8')
      touched += 1
      console.log(`已刷新 ${path.relative(ROOT, readmePath)}`)
    } else {
      console.log(`无变化 ${path.relative(ROOT, readmePath)}`)
    }
  }
  console.log(`\n刷新 ${touched} 个 README。`)
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('gen-claims.mjs')) {
  await main()
}
