/**
 * G17 · Host 工具定义形态。
 *
 * 判：`index.js` 里每个 `tools.register({...})` 的工具定义必须用 **`parameters`** 承载
 *     入参 JSON Schema，**不能**用 `input`。
 *
 * 为什么需要（2026-12-02 真实缺陷）：
 *   母版 v1.0–v1.2 一直把入参 schema 写成 `input: {...}`，而 DSH 的工具契约字段是
 *   `parameters`。10 个工具全部注册失败，宿主每轮对话都报同一个错误，插件实际不可用。
 *   更糟的是 **G8（面板/工具同源）与 probe 都抓不到**——它们检查的是「有没有这个工具名」，
 *   不检查工具定义能不能被宿主接受。这与 G16（client 模块形态）是同族缺陷：
 *   **「写了一个看起来对的字段名，但从没有消费点校验它」。**
 *
 * 判据区分度：
 *   - 只用 `input` 不用 `parameters` ⇒ FAIL（本缺陷）
 *   - 用了 `parameters` 但没有 `type: 'object'` ⇒ FAIL（宿主无法解析）
 *   - 完全没有入参 schema 的工具（无参数工具）⇒ 允许（`parameters` 可为空对象）
 */
import { issue, resolveWorkDir } from './lib/core.mjs'
import fs from 'node:fs'
import path from 'node:path'

export const RULE = 'G17'

/**
 * 从源码里粗粒度提取 tools.register({...}) 的工具定义块。
 * 不追求完整解析 JS，只抓 `name:` 与其后的 `input:`/`parameters:` 出现情况。
 */
function extractToolBlocks(source) {
  const blocks = []
  const re = /name:\s*'([a-z][a-z0-9_]*)'[\s\S]{0,4000}?(?=\n\s{2,6}\}\s*,?\s*(?:'[^']*'|\))|$)/g
  let m
  while ((m = re.exec(source)) !== null) {
    blocks.push({ name: m[1], body: m[0] })
  }
  return blocks
}

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    // ctx.resolveWorkDir 是 run.mjs 注入的；selftest 的 ctxFor 不提供它，
    // 因此回退到 core.mjs 的同名导出，两条路径解析结果一致。
    const dir = (ctx.resolveWorkDir ?? resolveWorkDir)(work)
    const indexPath = path.join(dir, 'index.js')
    if (!fs.existsSync(indexPath)) continue

    const source = fs.readFileSync(indexPath, 'utf8')
    const blocks = extractToolBlocks(source)

    for (const block of blocks) {
      const hasParameters = /(^|\n)\s+parameters:\s*\{/.test(block.body)
      const hasInput = /(^|\n)\s+input:\s*\{/.test(block.body)

      if (hasInput && !hasParameters) {
        errors.push(issue(RULE, work.id, `index.js:${block.name}`, '工具入参用了 input 而非 parameters', {
          expected: 'parameters: { type: \'object\', ... }',
          actual: 'input: { ... }',
        }))
      } else if (hasParameters) {
        // parameters 必须是 JSON Schema 对象
        const schemaMatch = block.body.match(/(^|\n)\s+parameters:\s*(\{[\s\S]*)/)
        if (schemaMatch && !/type:\s*'object'/.test(schemaMatch[2].slice(0, 200))) {
          errors.push(issue(RULE, work.id, `index.js:${block.name}`, 'parameters 缺 type: object', {
            expected: "parameters: { type: 'object', properties: {...} }",
            actual: schemaMatch[2].slice(0, 60),
          }))
        }
      }
    }
  }
  return errors
}

export const meta = { id: RULE, title: 'Host 工具定义形态', level: 'work' }
