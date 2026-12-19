/**
 * 从既有插件里抽取「每个实体类别实际用到的字段」。
 *
 * 用途：生成 OS/contract-fields.json 的初稿。契约若手写必然漏字段，
 * 所以契约必须先由实测抽取、再人工裁剪（见 JCP-OS.md §四 G2）。
 *
 * 运行：node OS/gates/extract-contract.mjs
 */
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { loadFacts, resolveWorkDir } from './lib/core.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '../..')

// 两个既有图鉴作为校准样本（facts.json 里登记为 advisory）
// 目录从 facts.json 读取，不再硬编码本机绝对路径。
const ADVISORY_IDS = ['three-body-atlas', 'middle-earth-atlas']
const facts = loadFacts()
const SAMPLES = ADVISORY_IDS
  .map((id) => facts.works?.find((w) => w.id === id))
  .filter(Boolean)
  .map((work) => ({ id: work.id, dir: resolveWorkDir(work), modules: work.dataModules ?? [] }))

/** 实体类别 ↔ 可能的导出名（既有插件的命名并不统一，这正是契约存在的理由） */
const KIND_EXPORTS = {
  characters: ['CHARACTERS'],
  events: ['EVENTS'],
  places: ['PLACES'],
  artifacts: ['ARTIFACTS'],
  tech: ['TECH'],
  glossary: ['GLOSSARY'],
  quotes: ['QUOTES'],
  works: ['WORKS'],
  eras: ['ERAS'],
  plot: ['PLOT'],
  themes: ['THEMES'],
  differences: ['DIFFERENCES'],
  levels: ['GAME_LEVELS'],
  paths: ['PATHS'],
  avatars: ['AVATARS', 'JOURNEYS'],
  factions: ['FACTIONS'],
  relationTypes: [], // 不是实体，是枚举
}

const collected = {}

for (const sample of SAMPLES) {
  for (const rel of sample.modules) {
    const full = path.join(sample.dir, rel)
    if (!fs.existsSync(full)) {
      console.warn(`  (skip) ${sample.id}: ${rel} 不存在`)
      continue
    }
    let mod
    try {
      mod = await import(pathToFileURL(full).href)
    } catch (error) {
      console.warn(`  (skip) ${sample.id}: ${rel} 导入失败 — ${error.message}`)
      continue
    }
    for (const [kind, names] of Object.entries(KIND_EXPORTS)) {
      for (const name of names) {
        const value = mod[name]
        if (!Array.isArray(value) || value.length === 0) continue
        for (const record of value) {
          if (!record || typeof record !== 'object') continue
          collected[kind] ??= new Map()
          for (const key of Object.keys(record)) {
            collected[kind].set(key, (collected[kind].get(key) ?? 0) + 1)
          }
        }
      }
    }
  }
}

const out = {}
for (const [kind, counts] of Object.entries(collected)) {
  out[kind] = [...counts.keys()].sort()
}

// 抽取结果只作为初稿；真正的契约是人工裁剪后的 contract-fields.json。
const draftPath = path.join(HERE, '_contract-fields.draft.json')
fs.writeFileSync(draftPath, JSON.stringify(out, null, 2) + '\n', 'utf8')

console.log(`已写入 ${path.relative(ROOT, draftPath)}`)
for (const [kind, keys] of Object.entries(out)) {
  console.log(`  ${kind}: ${keys.length} 个字段`)
}
console.log('\n下一步：对照 JCP-OS.md §6.3 史源三分账与 CONTRACT-data.md，手工裁剪为正式契约。')
