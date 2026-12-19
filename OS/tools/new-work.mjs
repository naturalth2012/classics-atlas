/**
 * 从母版生成一个作品实例。
 *
 * 做五件事：
 *   1. 复制 plugins/_template/ → plugins/<id>/，替换全部占位符；
 *   2. 写实例的 TEMPLATE-VERSION（记录来源母版 aggregate + 自己的生成时哈希）；
 *   3. 生成 baseline/cjk-literals.txt（G12 的基线，只减不增）；
 *   4. 生成 README 的 CLAIMS 块（G11）；
 *   5. 登记进 OS/facts.json。
 *
 * 用法：
 *   node OS/tools/new-work.mjs --id xiyouji --name 西游记 --nameEn "Journey to the West" \
 *        --paradigm task-chain --prefix xiyou
 *
 * 为什么不由人手工复制：手工复制会漏文件、会忘记改占位符、会忘记生成基线——
 * 而这三种疏漏都会让 G1/G11/G12 报出与真实问题无关的错，久了就没人看门禁了。
 */
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { hashSkeleton, SKELETON } from '../gates/g1-template-drift.mjs'
import { renderClaims, upsertClaims } from '../gates/gen-claims.mjs'
import { cjkLiterals } from '../gates/g12-ui-locale.mjs'
import { countAll } from '../gates/lib/core.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const TEMPLATE = path.join(ROOT, 'plugins', '_template')
const FACTS = path.join(ROOT, 'OS', 'facts.json')

function parseArgs(argv) {
  const out = {}
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i]
    if (!key.startsWith('--')) continue
    out[key.slice(2)] = argv[i + 1]
    i += 1
  }
  return out
}

function copyTree(src, dest) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name)
    const to = path.join(dest, entry.name)
    if (entry.name === 'TEMPLATE-VERSION') continue // 实例要写自己的
    if (entry.isDirectory()) copyTree(from, to)
    else fs.copyFileSync(from, to)
  }
}

/** 占位符替换（文本文件）。二进制文件原样复制。 */
const TEXT_EXT = new Set(['.js', '.mjs', '.json', '.yml', '.md', '.svg', '.txt'])
function substitute(dir, map) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) { substitute(full, map); continue }
    if (!TEXT_EXT.has(path.extname(entry.name))) continue
    let text = fs.readFileSync(full, 'utf8')
    let touched = false
    for (const [key, value] of Object.entries(map)) {
      if (text.includes(key)) { text = text.split(key).join(value); touched = true }
    }
    if (touched) fs.writeFileSync(full, text, 'utf8')
  }
}

const fileUrl = (p) => pathToFileURL(p).href

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const id = args.id
  if (!id) {
    console.error('用法：node OS/tools/new-work.mjs --id <slug> --name <中文名> [--nameEn <英文名>] [--paradigm <范式>] [--prefix <工具前缀>]')
    process.exit(2)
  }
  const dir = path.join(ROOT, 'plugins', id)
  if (fs.existsSync(dir)) {
    console.error(`已存在：plugins/${id}（不覆盖。删掉再生成，或直接用现有实例）`)
    process.exit(2)
  }
  if (!fs.existsSync(path.join(TEMPLATE, 'TEMPLATE-VERSION'))) {
    console.error('母版未盖章。先跑：node OS/tools/stamp-template.mjs')
    process.exit(2)
  }

  const name = args.name ?? id
  const nameEn = args.nameEn ?? id
  const paradigm = args.paradigm ?? 'relation-community'
  const prefix = args.prefix ?? (id.replace(/[^a-z0-9]/g, '').slice(0, 8) || 'classic')
  const pluginId = `${id}-atlas`
  const packageName = `@naturalth2012/${pluginId}`

  // 1. 复制与替换
  copyTree(TEMPLATE, dir)
  substitute(dir, {
    __PLUGIN_ID__: pluginId,
    __PLUGIN_DIR__: `plugins/${id}`,
    __PACKAGE_NAME__: packageName,
    __PREFIX__: prefix,
    __WORK_TITLE__: name,
    __WORK_TITLE_EN__: nameEn,
    __WORK_SLUG__: pluginId,
    __VERSION__: '0.1.0',
    __DESCRIPTION__: `${name}知识图谱：人物、事件、地点与术语的可探索图鉴，面板与对话工具共用同一套数据。`,
    __UPDATED_AT__: new Date().toISOString().slice(0, 10),
    __DESCRIPTION_EN__: `An explorable atlas of ${nameEn}: characters, events, places and glossary, sharing one dataset between the panel and the agent tools.`,
  })

  // 母版 package.json 是 private（不是可发布包）；实例是真正要 publish 的，去掉这一行。
  {
    const pkgPath = path.join(dir, 'package.json')
    const pkgText = fs.readFileSync(pkgPath, 'utf8')
    fs.writeFileSync(pkgPath, pkgText.replace(/^\s*"private":\s*true,?\r?\n/m, ''), 'utf8')
  }

  // 1b. 数据目录：母版的 data/_book/ → 实例的 data/<id>/
  //     2026-12-02 集合化：一本书一个子目录，data/index.js 只做转发。
  const bookDir = path.join(dir, 'data', id)
  const templateBook = path.join(dir, 'data', '_book')
  if (fs.existsSync(templateBook)) {
    fs.renameSync(templateBook, bookDir)
  } else {
    fs.mkdirSync(bookDir, { recursive: true })
  }
  fs.writeFileSync(
    path.join(dir, 'data', 'index.js'),
    [
      '/**',
      ' * 默认书的数据入口（内容文件，不进 SKELETON）。',
      ' *',
      ` * 本实例的书目在 catalog.js 里登记；这里指向第一本（${name}）。`,
      ' * 单书形态下 engine.js 的默认实例绑这里；多书形态走 catalog.js 的 loadBook()。',
      ' */',
      `export * from './${id}/index.js'`,
      '',
    ].join('\n'),
    'utf8',
  )


  // 2. 实例版本戳
  const templateStamp = JSON.parse(fs.readFileSync(path.join(TEMPLATE, 'TEMPLATE-VERSION'), 'utf8'))
  const inst = hashSkeleton(dir)
  fs.writeFileSync(path.join(dir, 'TEMPLATE-VERSION'), JSON.stringify({
    _note: '由 OS/tools/new-work.mjs 生成，勿手改。骨架改动必须回到母版后重新生成。',
    workId: id,
    templateAggregate: templateStamp.aggregate,
    version: templateStamp.version,
    generatedAt: new Date().toISOString(),
    skeleton: SKELETON,
    aggregate: inst.aggregate,
    files: inst.files,
  }, null, 2) + '\n', 'utf8')

  // 3. CJK 基线（模板 client.js 的文案已走 DICT，剩下的就是 DICT 里的中文值）
  const literals = cjkLiterals(fs.readFileSync(path.join(dir, 'client.js'), 'utf8'))
  fs.mkdirSync(path.join(dir, 'baseline'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'baseline', 'cjk-literals.txt'), literals.map((l) => l.value).join('\n') + (literals.length ? '\n' : ''), 'utf8')

  // 4. CLAIMS 块（按真实数据算，空模板即全 0）
  const data = await import(fileUrl(path.join(dir, 'data', 'index.js')))
  const counts = countAll(data)
  const readmePath = path.join(dir, 'README.md')
  fs.writeFileSync(readmePath, upsertClaims(fs.readFileSync(readmePath, 'utf8'), renderClaims(counts)), 'utf8')

  // 5. 登记进 facts.json
  const facts = JSON.parse(fs.readFileSync(FACTS, 'utf8'))
  const existing = (facts.works ?? []).find((w) => w.id === id)
  if (existing) {
    Object.assign(existing, { name, dir: `plugin:${id}`, paradigm, cjkBaseline: literals.length })
  } else {
    facts.works.push({
      id,
      name,
      scope: 'enforce',
      dir: `plugin:${id}`,
      dataModules: ['data/index.js'],
      paradigm,
      spoiler: { enabled: false, maxTier: 3 },
      cjkBaseline: literals.length,
      proseNumbers: 'error',
      _why: `由 OS/tools/new-work.mjs 于 ${new Date().toISOString().slice(0, 10)} 生成；范式 ${paradigm}。`,
    })
  }
  fs.writeFileSync(FACTS, JSON.stringify(facts, null, 2) + '\n', 'utf8')

  console.log(`已生成 plugins/${id}`)
  console.log(`  包名       ${packageName}`)
  console.log(`  工具前缀   ${prefix}_`)
  console.log(`  范式       ${paradigm}`)
  console.log(`  母版哈希   ${templateStamp.aggregate}`)
  console.log(`  实例哈希   ${inst.aggregate}`)
  console.log(`  CJK 基线   ${literals.length} 条`)
  console.log('\n下一步：填 data/*.js，然后跑 node OS/gates/run.mjs')
}

await main()
