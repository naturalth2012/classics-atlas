/**
 * G1 · 母版漂移。
 *
 * 判（三段）：
 *   ① 母版自身：重算 plugins/_template/ 骨架哈希 == 其 TEMPLATE-VERSION 声明值。
 *   ② 实例来源：每个 enforce 实例的 TEMPLATE-VERSION.templateAggregate == 母版当前 aggregate。
 *      不等 ⇒ 改了母版却没向下刷新实例（母版单向流被破坏）。
 *   ③ 实例自身：实例骨架文件哈希 == 实例 TEMPLATE-VERSION 里记录的值。
 *      不等 ⇒ 有人直接在实例里改了骨架（实例私自演化）。
 *
 * 为什么实例不能直接与母版逐字节比较：实例是母版**替换占位符后**的产物
 * （__PLUGIN_ID__ / __PREFIX__ / __WORK_TITLE__ 等），字节必然不同。
 * 所以采用「母版声明自己的哈希，实例声明来源母版哈希 + 自己的生成时哈希」两段式。
 *
 * 为什么排第一位：它管的是其余十一条门禁的前提。若实例可随意脱离母版，
 * 那 G2–G12 就只是在检查一个已经不存在的共同规范（JCP-OS §2.4）。
 *
 * 范围：scope=advisory 的外部参照件（两个既有图鉴）不参与 G1 —— 它们不是母版产物（决策 D4）。
 */
import path from 'node:path'
import fs from 'node:fs'
import crypto from 'node:crypto'
import { ROOT, TEMPLATE_DIR, issue, resolveWorkDir } from './lib/core.mjs'

export const RULE = 'G1'

/**
 * 参与漂移比对的骨架文件（数据与文档不算骨架）。
 *
 * ⚠ 2026-12-02 集合化改造，两处调整：
 *
 * 1. `data/index.js` **移出骨架**。它必须按实例指向各自的默认书目录
 *    （`export * from './xiyouji/index.js'`），而骨架的定义是「母版与实例逐字节相同」
 *    ——两者不可能同时成立。它现在是内容文件，由 new-work 生成。
 *
 * 2. `catalog.js` **也不进骨架**。它含书目清单，是每实例不同的内容。
 *    母版只是模板，不是「所有实例的书目必须一样」。
 *    真正防漂移的是 engine.js（工厂逻辑）与 index.js（工具/路由形态）。
 */
export const SKELETON = [
  'engine.js',
  'engines.js',
  'compute.js',
  'index.js',
  'client.js',
  'spoiler.js',
  'storage.js',
  'cordis.patch.yml',
  'package.json',
  'locale/zh.json',
  'locale/en.json',
  'scripts/selfcheck.mjs',
  'scripts/probe.mjs',
  // 2026-12-02 补：compute.js 的独立验证脚本此前只在母版存在，
  // 因为没进 SKELETON 而**从未被 refresh 复制到实例**。
  // 结果是母版有 24 项断言、实例一项都没跑过 —— 骨架清单漏一项，
  // 该文件在实例里就等于不存在。
  'scripts/verify-compute.mjs',
  // 2026-12-07 P4：AI 问答三模块。不进 SKELETON 则 refresh 不复制到实例，
  // index.js 的 import 当场 ERR_MODULE_NOT_FOUND（G20 抓到）。
  'ai-store.js',
  'ai-history.js',
  'ai-llm.js',
]

function sha(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 16)
}

export function hashSkeleton(dir) {
  const files = {}
  for (const rel of SKELETON) {
    const full = path.join(dir, rel)
    if (fs.existsSync(full)) files[rel] = sha(full)
  }
  const aggregate = crypto
    .createHash('sha256')
    .update(Object.entries(files).map(([k, v]) => `${k}:${v}`).sort().join('\n'))
    .digest('hex')
    .slice(0, 16)
  return { files, aggregate }
}

function readStamp(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
}

export function run(ctx) {
  const errors = []
  const templateDir = TEMPLATE_DIR
  const templateStampPath = path.join(templateDir, 'TEMPLATE-VERSION')

  if (!fs.existsSync(templateDir)) return [issue(RULE, 'template', 'plugins/_template/', '母版目录不存在')]
  if (!fs.existsSync(templateStampPath)) return [issue(RULE, 'template', 'TEMPLATE-VERSION', '母版缺少版本声明（跑 node OS/tools/stamp-template.mjs 生成）')]

  let stamp
  try {
    stamp = readStamp(templateStampPath)
  } catch (error) {
    return [issue(RULE, 'template', 'TEMPLATE-VERSION', `无法解析：${error.message}`)]
  }

  const actual = hashSkeleton(templateDir)
  const declared = stamp.files ?? {}

  // ① 母版自身
  for (const rel of SKELETON) {
    const have = actual.files[rel]
    const want = declared[rel]
    if (have && !want) {
      errors.push(issue(RULE, 'template', rel, '母版新增骨架文件但未登记到 TEMPLATE-VERSION', { expected: '(已登记)', actual: have }))
    } else if (!have && want) {
      errors.push(issue(RULE, 'template', rel, '母版声明的骨架文件不存在', { expected: want, actual: '(缺失)' }))
    } else if (have && want && have !== want) {
      errors.push(issue(RULE, 'template', rel, '母版内容与 TEMPLATE-VERSION 不符（改了母版未重新盖章）', { expected: want, actual: have }))
    }
  }
  if (stamp.aggregate && stamp.aggregate !== actual.aggregate) {
    errors.push(issue(RULE, 'template', 'TEMPLATE-VERSION', '母版聚合哈希不符', { expected: stamp.aggregate, actual: actual.aggregate }))
  }

  // ②③ 各 enforce 实例
  for (const work of ctx.facts.works ?? []) {
    if (work.scope !== 'enforce') continue
    const dir = resolveWorkDir(work)
    const instStampPath = path.join(dir, 'TEMPLATE-VERSION')

    if (!fs.existsSync(dir)) {
      errors.push(issue(RULE, work.id, work.dir, '实例目录不存在（facts.json 登记了但未生成）'))
      continue
    }
    if (!fs.existsSync(instStampPath)) {
      errors.push(issue(RULE, work.id, 'TEMPLATE-VERSION', '实例缺少来源版本戳（须由 node OS/tools/new-work.mjs 生成）'))
      continue
    }

    let inst
    try {
      inst = readStamp(instStampPath)
    } catch (error) {
      errors.push(issue(RULE, work.id, 'TEMPLATE-VERSION', `无法解析：${error.message}`))
      continue
    }

    // ② 来源母版哈希必须等于母版当前值
    if (inst.templateAggregate !== actual.aggregate) {
      errors.push(
        issue(RULE, work.id, 'TEMPLATE-VERSION.templateAggregate', '实例来自旧母版（须在母版改动后向下刷新）', {
          expected: actual.aggregate,
          actual: inst.templateAggregate ?? '(未记录)',
        }),
      )
    }

    // ③ 实例骨架未被私改
    const instActual = hashSkeleton(dir)
    const instDeclared = inst.files ?? {}
    for (const rel of SKELETON) {
      const have = instActual.files[rel]
      const want = instDeclared[rel]
      if (have && !want) {
        errors.push(issue(RULE, work.id, rel, '实例新增骨架文件但未登记（私设骨架）', { expected: '(不登记)', actual: have }))
      } else if (!have && want) {
        errors.push(issue(RULE, work.id, rel, '实例骨架文件被删除', { expected: want, actual: '(缺失)' }))
      } else if (have && want && have !== want) {
        errors.push(issue(RULE, work.id, rel, '实例骨架被直接修改（须回到母版改动再向下刷新）', { expected: want, actual: have }))
      }
    }
  }

  return errors
}

export const meta = { id: RULE, title: '母版漂移', level: 'series' }
