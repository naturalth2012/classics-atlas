/**
 * 门禁公共层：载入权威清单、解析作品、导入数据、实体计数、报告格式化。
 *
 * 设计要点（见 OS/JCP-OS.md §四）：
 * - 直接 import 作品的 data 模块拿**真实对象**，不解析源码文本。
 *   这是选 Node 而非 PowerShell 的唯一理由（决策 D2）：正则扫源码的误报高一个量级。
 * - 每个门禁是一个独立模块，导出 run(ctx) → { errors, warnings }。
 *   run 不许 throw：异常一律转成 error，否则一个门禁崩掉会掩盖其余十一个。
 */
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const HERE = path.dirname(fileURLToPath(import.meta.url))
export const ROOT = path.resolve(HERE, '../../..')
export const OS_DIR = path.join(ROOT, 'OS')
export const PLUGINS_DIR = path.join(ROOT, 'plugins')
export const TEMPLATE_DIR = path.join(PLUGINS_DIR, '_template')
export const PROGRESS_DIR = path.join(ROOT, 'progress')

/** 实体类别 ↔ 导出名。与 contract-fields.json 的键一一对应。 */
export const KIND_EXPORTS = {
  characters: ['CHARACTERS'],
  events: ['EVENTS'],
  places: ['PLACES'],
  artifacts: ['ARTIFACTS'],
  creatures: ['CREATURES'],
  tech: ['TECH'],
  glossary: ['GLOSSARY'],
  quotes: ['QUOTES'],
  works: ['WORKS'],
  entries: ['ENTRIES'],
  eras: ['ERAS'],
  plot: ['PLOT'],
  themes: ['THEMES'],
  differences: ['DIFFERENCES'],
  levels: ['LEVELS'],
  paths: ['PATHS'],
  avatars: ['AVATARS'],
  factions: ['FACTIONS'],
}

/** 反查：导出名 → 类别 */
export const EXPORT_KIND = Object.fromEntries(
  Object.entries(KIND_EXPORTS).flatMap(([kind, names]) => names.map((n) => [n, kind])),
)

/**
 * 类别（复数）→ 遮蔽系统里的实体种类（单数）。
 *
 * 为什么需要这张表：数据层的导出名是复数（CHARACTERS / PLACES），
 * 而遮蔽的 FIELD_SAFETY 用单数（character / place）。两者拼错一个字母的后果不是报错，
 * 而是 `FIELD_SAFETY[kind]` 取到 undefined ⇒ maskList 原样返回 ⇒ **判据静默失效**。
 * 这个坑在本项目自测里真实发生过（G9 一度恒通过），所以映射必须显式列出。
 */
export const SPOILER_KIND = {
  characters: 'character',
  places: 'place',
  artifacts: 'artifact',
  creatures: 'creature',
  glossary: 'glossary',
  events: 'event',
  quotes: 'quote',
  works: 'work',
  entries: 'entry',
  tech: 'tech',
  levels: 'level',
  themes: 'theme',
  avatars: 'avatar',
  paths: 'path',
  differences: 'difference',
  plot: 'plot',
  eras: 'era',
  factions: 'faction',
}

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
}

export function loadFacts() {
  return readJson(path.join(OS_DIR, 'facts.json'))
}

export function loadContract() {
  return readJson(path.join(OS_DIR, 'contract-fields.json'))
}

/** 解析作品目录。
 *
 * 路径规则（见 AGENTS.md §3）：
 *   `plugin:<id>` → plugins/<id>（推荐，与目录结构解耦）
 *   相对路径     → 相对 ROOT
 *   绝对路径     → 原样（外部参照件用，如 D:/DeepseekAPP/xxx；可移植写法用相对路径）
 */
export function resolveWorkDir(work) {
  const dir = String(work.dir ?? '')
  if (dir.startsWith('plugin:')) return path.join(PLUGINS_DIR, dir.slice(7))
  return path.isAbsolute(dir) ? dir : path.join(ROOT, dir)
}

/**
 * 导入一个作品的全部数据模块，合并导出。
 * 返回 { ok, error, exports }；导入失败不抛，由调用方决定如何报。
 */
export async function loadWorkData(work) {
  const dir = resolveWorkDir(work)
  const exports = {}
  const missing = []
  for (const rel of work.dataModules ?? []) {
    const full = path.join(dir, rel)
    if (!fs.existsSync(full)) {
      missing.push(rel)
      continue
    }
    try {
      const mod = await import(pathToFileURL(full).href)
      for (const [k, v] of Object.entries(mod)) {
        // 先到先得：data/index.js 通常已汇总，重复导出不覆盖
        if (!(k in exports)) exports[k] = v
      }
    } catch (error) {
      return { ok: false, error: `导入 ${rel} 失败：${error.message}`, exports: {}, missing }
    }
  }
  return { ok: true, error: null, exports, missing }
}

/** 取某类实体数组（不存在返回空数组，不报错——类别本身可能对该范式可选）。 */
export function kindOf(exports, kind) {
  for (const name of KIND_EXPORTS[kind] ?? []) {
    const v = exports[name]
    if (Array.isArray(v)) return v
  }
  return []
}

/** 关系总数（跨人物的 relations 数组长度之和）。 */
export function relationCount(characters) {
  return characters.reduce((n, c) => n + (Array.isArray(c?.relations) ? c.relations.length : 0), 0)
}

/** 全作品的实体计数，用于 CLAIMS 比对（G11）与 facts 复算（V4）。
 *  所有类别都返回，空集合返回 0 —— 缺键会让 G11 静默跳过，那正是要避免的失败模式。 */
export function countAll(exports) {
  const out = {}
  for (const kind of Object.keys(KIND_EXPORTS)) {
    out[kind] = kindOf(exports, kind).length
  }
  out.relations = relationCount(kindOf(exports, 'characters'))
  return out
}

/** 是否 core circle（进图谱）人物：有 ≥1 条关系且非 silent。 */
export function coreCircle(characters) {
  return characters.filter((c) => {
    if (!c || c.silent === true) return false
    const own = Array.isArray(c.relations) ? c.relations.length : 0
    const inbound = characters.some(
      (o) => o !== c && Array.isArray(o?.relations) && o.relations.some((r) => r?.to === c.id),
    )
    return own > 0 || inbound
  })
}

/** 收集一条问题的标准形态，保证 V2（回显含定位 + 实测 + 期望）。 */
export function issue(rule, work, where, message, extra = {}) {
  return { rule, work, where, message, ...extra }
}

/** 把一个门禁的异常包成 error，绝不让它中断整轮。 */
export function guard(rule, work, fn) {
  try {
    return fn()
  } catch (error) {
    return [issue(rule, work, '(gate crashed)', String(error?.message ?? error))]
  }
}

/** 简洁的格式化输出一行。 */
export function formatIssue(i) {
  const parts = [`[${i.rule}]`]
  if (i.work) parts.push(i.work)
  if (i.where) parts.push(`:: ${i.where}`)
  if (i.message) parts.push(`— ${i.message}`)
  return parts.join(' ')
}
