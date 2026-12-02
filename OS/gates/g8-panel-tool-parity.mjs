/**
 * G8 · 面板与工具同源。
 *
 * 判：供面板读取数据的 engine 导出函数，必须有对应 Agent 工具；
 *     exemptions.parity 白名单里的是基建函数（首屏载荷/规模统计/输入补全），豁免。
 *     反向（工具可达、面板无入口）记 WARN。
 * 什么错误会让它失败：面板显示 A、对话回答 B（三体专门为此写过一节架构说明）。
 *
 * 校准依据（实测两侧 engine 消费面）：
 *   三体：27 导出 / 13 工具 / 21 路由 / 共用 13；仅路由侧 buildGraph,neighbors,plot,pathGuide,differences,counts,bundle,suggestions
 *   中土：19 导出 / 14 工具 / 19 路由 / 共用 14；仅路由侧 plot,journeys,bundle,counts,suggestions
 *   bundle/counts/suggestions 是基建，不该有独立工具 ⇒ 必须有豁免白名单，否则两者立刻不达标。
 *   剩下来的真缺口（三体 pathGuide/differences/plot、中土 journeys/plot）正是该抓的。
 */
import path from 'node:path'
import fs from 'node:fs'
import { issue, resolveWorkDir } from './lib/core.mjs'

export const RULE = 'G8'

/** 从源码里提取「被调用的函数名」集合（只认标识符后跟左括号的调用形态）。 */
function calledNames(source) {
  const names = new Set()
  for (const m of source.matchAll(/\b([a-zA-Z_$][\w$]*)\s*\(/g)) names.add(m[1])
  return names
}

/** 从 engine.js 提取导出函数名。 */
function engineExports(source) {
  const names = new Set()
  for (const m of source.matchAll(/^export\s+(?:async\s+)?(?:function|const)\s+([A-Za-z_$][\w$]*)/gm)) names.add(m[1])
  for (const m of source.matchAll(/^export\s*\{([^}]+)\}/gm)) {
    for (const part of m[1].split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop().trim()
      if (name) names.add(name)
    }
  }
  return names
}

export async function run(ctx) {
  const errors = []
  const warnings = []

  for (const work of ctx.works) {
    const dir = resolveWorkDir(work)
    const enginePath = path.join(dir, 'engine.js')
    const hostPath = path.join(dir, 'index.js')
    if (!fs.existsSync(enginePath) || !fs.existsSync(hostPath)) continue

    const engine = engineExports(fs.readFileSync(enginePath, 'utf8'))
    const host = fs.readFileSync(hostPath, 'utf8')

    const webAt = host.search(/ctx\.inject\(\['webServer/)
    const toolAt = host.search(/ctx\.inject\(\['tools'/)
    if (webAt < 0 || toolAt < 0) {
      errors.push(issue(RULE, work.id, 'index.js', '未找到 ctx.inject([tools]) 或 ctx.inject([webServer]) 块', { expected: '两者都存在', actual: `tools@${toolAt} webServer@${webAt}` }))
      continue
    }
    const toolBlock = host.slice(toolAt, webAt > toolAt ? webAt : undefined)
    const webBlock = host.slice(webAt)

    const inTools = calledNames(toolBlock)
    const inWeb = calledNames(webBlock)

    const exempt = new Set([
      ...(ctx.facts.exemptions?.parity?.all ?? []),
      ...(ctx.facts.exemptions?.parity?.[work.id] ?? []),
    ])

    // 正向：面板（路由）用到、但没有工具的 engine 函数
    for (const fn of engine) {
      if (!inWeb.has(fn)) continue
      if (inTools.has(fn)) continue
      if (exempt.has(fn)) continue
      errors.push(
        issue(RULE, work.id, `engine.${fn}`, '面板可见、对话不可达（缺对应 Agent 工具）', {
          expected: '有对应工具，或登记 exemptions.parity',
          actual: '仅路由侧调用',
        }),
      )
    }

    // 反向：有工具、面板无入口 —— 只 WARN（工具可以是纯对话能力）
    for (const fn of engine) {
      if (!inTools.has(fn)) continue
      if (inWeb.has(fn)) continue
      warnings.push(
        issue(RULE, work.id, `engine.${fn}`, '工具可达、面板无入口（WARN）', { expected: '面板有入口', actual: '仅工具侧调用', advisory: true }),
      )
    }
  }

  return [...errors, ...warnings]
}

export const meta = { id: RULE, title: '面板与工具同源', level: 'work' }
