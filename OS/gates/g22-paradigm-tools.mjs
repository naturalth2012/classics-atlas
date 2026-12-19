/**
 * G22 · 范式工具契约。
 *
 * 判：按 `facts.paradigm` 检查该范式**要求的 Agent 工具**是否真的注册了。
 *
 * ══════════════════════════════════════════════════════════════
 * 为什么必须加这条
 * ══════════════════════════════════════════════════════════════
 *
 * `OS/CONTRACT-paradigm.md` 对每个范式都写了「工具」一行：
 *
 *   P1 task-chain       必须有 *_levels 与 *_timeline（2026-12-19 ADR-0059 与契约统一；journey 可选）
 *   P2 faction-chronicle 必须有 *_faction 与 *_timeline
 *   P3 relation-community 必须有 *_relation 与 *_graph
 *   P4 anthology        必须有 *_search 与 *_detail
 *   P5 gazetteer        必须有 *_place 与 *_search
 *
 * 但在加这条门禁之前，**这句话完全没有任何机器执行**。
 *
 * 实测证据（2026-12-02）：
 *   三国演义声明 paradigm = 'faction-chronicle'，
 *   工具表里没有 faction —— **门禁全绿**。
 *
 * 这是同一缺陷形态的**第二次复发**：
 *   第一次是 G13 之前，「未登记范式 = 不许开工」没有判据；
 *   这次是「范式必须有某工具」没有判据。
 *
 * 两者的共同教训：**一句话规则没有判据，就是装饰。**
 * 写在契约里不等于被执行；只有门禁会判，才算真约束。
 *
 * ══════════════════════════════════════════════════════════════
 * 为什么读 host 源码而不是运行时
 * ══════════════════════════════════════════════════════════════
 *
 * 门禁是静态检查器，不该启动插件。工具注册在 `index.js` 的
 * `register({ name: '<prefix>_<op>', ... })` 调用里，正则提取即可。
 *
 * ⚠ 实例里的名字已被替换成 `<prefix>_<op>`（如 `classics_faction`），
 *   母版里是 `__PREFIX___faction`。两种形态都要认，否则 G22 在母版上假红。
 */
import fs from 'node:fs'
import path from 'node:path'
import { issue, resolveWorkDir } from './lib/core.mjs'

export const RULE = 'G22'

/**
 * 五范式**必需的 Agent 工具**（后缀，不含包前缀）。
 *
 * 与 `OS/CONTRACT-paradigm.md` §一 的「工具」行严格对应。
 * 改契约时必须同步改这里，否则门禁判的和契约写的会分叉。
 */
export const PARADIGM_TOOLS = {
  'task-chain': ['levels', 'timeline'],
  'faction-chronicle': ['faction', 'timeline'],
  'relation-community': ['relation', 'graph'],
  anthology: ['search', 'detail'],
  gazetteer: ['place', 'search'],
}

/**
 * 从 host 源码提取工具后缀名。
 *
 * 认两种形态：
 *   实例：name: 'classics_faction'
 *   母版：name: '__PREFIX___faction'
 *
 * 为什么不用 `\w+` 贪婪匹配整个名字再切：母版占位符里含下划线，
 * `__PREFIX___faction` 按 `_` 切会得到 `['', '', 'PREFIX', '', '', 'faction']`，
 * 必须取最后一段。显式两种分支比「取最后一段」更不容易被将来的命名骗过。
 */
export function toolSuffixes(source) {
  const out = new Set()
  // 实例形态：<prefix>_<suffix>，前缀只含小写字母、数字、连字符
  for (const m of source.matchAll(/name:\s*'([a-z0-9-]+)_(\w+)'/g)) out.add(m[2])
  // 母版形态：__PREFIX___<suffix>
  for (const m of source.matchAll(/name:\s*'__PREFIX___(\w+)'/g)) out.add(m[1])
  return out
}

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    const paradigm = work.paradigm
    if (!paradigm) continue // G13 已经报过「未登记范式」，这里不重复

    const required = PARADIGM_TOOLS[paradigm]
    if (!required) continue // 未知范式由 G13 负责

    // ⚠ work.dir 有三种形态（plugin:<id> / 相对 / 绝对），必须走 resolveWorkDir。
    //   直接 path.join(work.dir, ...) 会把 'plugin:classics' 当成字面目录名，
    //   导致「找不到 Host 入口」——本门禁第一版就是这么假红的。
    const hostPath = path.join(resolveWorkDir(work), 'index.js')
    if (!fs.existsSync(hostPath)) {
      errors.push(issue(RULE, work.id, 'index.js', '找不到 Host 入口，无法检查工具', {
        expected: hostPath,
        actual: '(文件不存在)',
      }))
      continue
    }

    const source = fs.readFileSync(hostPath, 'utf8')
    const have = toolSuffixes(source)
    const missing = required.filter((t) => !have.has(t))

    for (const t of missing) {
      errors.push(issue(RULE, work.id, `tools.${t}`, `范式 ${paradigm} 要求工具 *_${t}，但 Host 未注册`, {
        expected: `name: '<prefix>_${t}'`,
        actual: `已注册: ${[...have].sort().join(', ')}`,
      }))
    }
  }

  return errors
}

export const meta = { id: RULE, title: '范式工具契约', level: 'series' }
