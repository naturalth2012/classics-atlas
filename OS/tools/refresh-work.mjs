/**
 * 母版 → 实例：刷新骨架，保留数据。
 *
 * 为什么需要它：`new-work.mjs` 只能从零生成。母版改动后（如修一个引擎 bug），
 * 已有实例**不能**重新生成——那会抹掉全部内容。而手工复制骨架文件又无法保证
 * 「只碰骨架、不碰数据」。
 *
 * 本脚本的边界（与 OS/JCP-OS.md §6.1 母版单向流一致）：
 *   **替换** plugins/_template 里的骨架文件（替换占位符后）
 *   **保留** 实例的数据（data/*.js 中除 index.js）、README、docs、baseline
 *   **重写** 实例的 TEMPLATE-VERSION（来源哈希更新为新母版）
 *
 * 用法：
 *   node OS/tools/refresh-work.mjs --id xiyouji          刷新一个
 *   node OS/tools/refresh-work.mjs --all                刷新全部 enforce 实例
 *   node OS/tools/refresh-work.mjs --id xiyouji --dry   只看会动哪些文件
 *
 * ⚠ data/index.js 是骨架（它只做 re-export），会被替换；data/characters.js 等
 *   是内容，**永不替换**。这条区分是本脚本的核心，写错一次就会丢数据。
 */
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { hashSkeleton, SKELETON } from '../gates/g1-template-drift.mjs'
import { resolveWorkDir } from '../gates/lib/core.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const TEMPLATE = path.join(ROOT, 'plugins', '_template')
const FACTS = path.join(ROOT, 'OS', 'facts.json')

/** 内容文件：绝不替换。 */
const CONTENT = new Set([
  // 2026-12-02 集合化：data/index.js 从骨架降为内容文件。
  // 它按实例指向各自的默认书目录，母版与实例本就该不同；
  // 留在骨架里会让「加一本书」变成「改骨架」，直接违反单向流。
  'catalog.js',
  'data/index.js',
  'data/characters.js',
  'data/works.js',
  'data/timeline.js',
  'data/lore.js',
  'data/plot.js',
  'README.md',
  'icon.svg',
])

function parseArgs(argv) {
  const out = { all: false, dry: false }
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (a === '--all') out.all = true
    else if (a === '--dry') out.dry = true
    else if (a === '--id') { out.id = argv[i + 1]; i += 1 }
  }
  return out
}

/** 替换占位符。值从实例现有文件回读，保证不改变已定的命名。 */
function detectSubstitutions(dir) {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
  const pluginId = pkg.name.replace(/^@[^/]+\//, '')
  const indexHost = fs.readFileSync(path.join(dir, 'index.js'), 'utf8')
  const prefixMatch = indexHost.match(/name: '([a-z0-9]+)_search'/)
  const baseMatch = indexHost.match(/const BASE = '\/plugins\/([^']+)'/)
  const resolvedPluginId = baseMatch ? baseMatch[1] : pluginId

  const readMeta = (rel) => {
    const p = path.join(dir, rel)
    return fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, 'utf8')).meta ?? {}) : {}
  }
  const zh = readMeta('locale/zh.json')
  const en = readMeta('locale/en.json')

  return {
    __PLUGIN_ID__: resolvedPluginId,
    __PLUGIN_DIR__: path.relative(ROOT, dir).replace(/\\/g, '/'),
    __PACKAGE_NAME__: pkg.name,
    __PREFIX__: prefixMatch ? prefixMatch[1] : pluginId.replace(/-atlas$/, ''),
    __WORK_TITLE__: zh.title ?? resolvedPluginId,
    __WORK_TITLE_EN__: en.title ?? resolvedPluginId,
    __WORK_SLUG__: resolvedPluginId,
    __VERSION__: pkg.version ?? '0.1.0',
    __DESCRIPTION__: zh.description ?? '',
    __DESCRIPTION_EN__: en.description ?? '',
    // detail 路径按语言区分：实例可声明本地化详情文档（如 docs/DETAIL.zh.md）。
    // 缺省回退 docs/DETAIL.md，保证未提供本地化文档的书仍有详情页。
    __DETAIL_ZH__: zh.detail ?? 'docs/DETAIL.md',
    __DETAIL_EN__: en.detail ?? 'docs/DETAIL.md',
  }
}

function substituteText(text, map) {
  let out = text
  for (const [k, v] of Object.entries(map)) out = out.split(k).join(v)
  return out
}

/**
 * 母版 package.json 带 `"private": true`（母版不是可发布包，防止 Git 源索引把它
 * 当插件收进去）。实例是真正要 npm publish 的，refresh 时去掉这一行。
 */
function stripTemplatePrivate(text) {
  return text.replace(/^\s*"private":\s*true,?\r?\n/m, '')
}

function refreshOne(work, { dry }) {
  const dir = resolveWorkDir(work)
  if (!fs.existsSync(dir)) {
    console.error(`  ✗ ${work.id}: 目录不存在 ${work.dir}`)
    return false
  }
  const subs = detectSubstitutions(dir)
  const changed = []

  const swap = (rel) => {
    if (CONTENT.has(rel)) return
    const src = path.join(TEMPLATE, rel)
    const dst = path.join(dir, rel)
    if (!fs.existsSync(src)) return
    let next = substituteText(fs.readFileSync(src, 'utf8'), subs)
    if (rel === 'package.json') next = stripTemplatePrivate(next)
    const prev = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : null
    if (prev === next) return
    changed.push(rel)
    if (!dry) {
      fs.mkdirSync(path.dirname(dst), { recursive: true })
      fs.writeFileSync(dst, next, 'utf8')
    }
  }

  for (const rel of SKELETON) swap(rel)

  if (!dry) {
    const templateStamp = JSON.parse(fs.readFileSync(path.join(TEMPLATE, 'TEMPLATE-VERSION'), 'utf8'))
    const inst = hashSkeleton(dir)
    fs.writeFileSync(path.join(dir, 'TEMPLATE-VERSION'), JSON.stringify({
      _note: '由 OS/tools/refresh-work.mjs 生成，勿手改。骨架改动必须回到母版后重新刷新。',
      workId: work.id,
      templateAggregate: templateStamp.aggregate,
      version: templateStamp.version,
      refreshedAt: new Date().toISOString(),
      skeleton: SKELETON,
      aggregate: inst.aggregate,
      files: inst.files,
    }, null, 2) + '\n', 'utf8')
  }

  console.log(`  ${changed.length ? '✓' : '·'} ${work.id}: ${changed.length ? changed.join(', ') : '已是最新'}`)
  return true
}

const args = parseArgs(process.argv.slice(2))
const facts = JSON.parse(fs.readFileSync(FACTS, 'utf8'))
const targets = (facts.works ?? []).filter((w) => {
  if (w.scope !== 'enforce') return false
  return args.all ? true : w.id === args.id
})

if (!targets.length) {
  console.error(args.all ? '没有 enforce 实例' : '请指定 --id <workId> 或 --all')
  process.exit(2)
}

console.log(`母版 → 实例刷新${args.dry ? '（dry run）' : ''}`)
for (const w of targets) refreshOne(w, { dry: args.dry })
console.log('\n内容文件（data/characters.js 等）与 README 一律不动；只换骨架与版本戳。')
console.log('刷新后请跑：node OS/gates/run.mjs')
