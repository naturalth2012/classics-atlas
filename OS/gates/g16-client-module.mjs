/**
 * G16 · client 模块形态。
 *
 * 判：`client.js` 必须是宿主可加载的模块形态 ——
 *   ① 以 `window.__ModuleLoader__.load({ id, … factory(require) {…} })` 包裹；
 *   ② **不得**有顶层的 `export function apply` / `export const` / `export default`
 *      （那是 ESM 语法，浏览器以 <script> 加载会直接 SyntaxError，面板全空白）；
 *   ③ `id` 等于 package.json 的 name；
 *   ④ React 来自 `require('react')`，不依赖 `window.__DSH_BOOT__` / `globalThis.React`。
 *
 * 什么错误会让它失败：
 *   ① 模板写成 ESM export（本项目 v1.0 真实犯过，面板全空白）；
 *   ② id 写死成别的包名（装到错误的 entry）；
 *   ③ 从全局对象拿 React（宿主不保证存在）。
 *
 * 为什么必须有这条（2026-11-29 架构审核）：
 *   v1.0 模板用 `export function apply(ctx)`，而 `D:\DeepseekAPP` 下 8 个真实可用插件
 *   **全部**用 `window.__ModuleLoader__.load(...)`。两者不兼容，而自己的 probe 检查的
 *   正是那个错误格式，于是"通过"了 —— **判据照着实现写，而不是照着契约写**。
 *   见 progress/reports/OS-架构缺陷-client模块形态.md。
 */
import path from 'node:path'
import fs from 'node:fs'
import { issue, resolveWorkDir } from './lib/core.mjs'

export const RULE = 'G16'

export async function run(ctx) {
  const out = []

  for (const work of ctx.works) {
    const dir = resolveWorkDir(work)
    const clientPath = path.join(dir, 'client.js')
    if (!fs.existsSync(clientPath)) continue
    const src = fs.readFileSync(clientPath, 'utf8')

    // ① 模块外壳
    if (!/window\.__ModuleLoader__\.load\s*\(/.test(src)) {
      out.push(issue(RULE, work.id, 'client.js', '缺少 window.__ModuleLoader__.load 外壳（浏览器无法加载）', {
        expected: 'window.__ModuleLoader__.load({ id, factory(require) { … } })',
        actual: '未找到该调用',
      }))
    }

    // ② 不得有 ESM 顶层导出（注释里提到不算）
    const withoutComments = src
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:])\/\/[^\n]*/g, '$1')
    const esmExport = withoutComments.match(/^\s*export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|var|class)\s+(\w+)/m)
    if (esmExport) {
      out.push(issue(RULE, work.id, 'client.js', '存在 ESM 顶层导出（浏览器 <script> 加载会 SyntaxError）', {
        expected: '无顶层 export；逻辑包在 factory(require) 内',
        actual: `export … ${esmExport[1]}`,
      }))
    }

    // ③ id 与包名一致
    const pkgPath = path.join(dir, 'package.json')
    if (fs.existsSync(pkgPath)) {
      let pkgName = null
      try {
        pkgName = JSON.parse(fs.readFileSync(pkgPath, 'utf8')).name ?? null
      } catch { /* 由 G15 负责 package.json 解析错误 */ }
      if (pkgName) {
        const idMatch = src.match(/__ModuleLoader__\.load\s*\(\s*\{\s*id:\s*'([^']+)'/)
        if (idMatch && idMatch[1] !== pkgName) {
          out.push(issue(RULE, work.id, 'client.js', '模块 id 与 package.json name 不一致', {
            expected: pkgName,
            actual: idMatch[1],
          }))
        }
      }
    }

    // ④ React 来源
    if (!/require\(\s*['"]react['"]\s*\)/.test(src)) {
      out.push(issue(RULE, work.id, 'client.js', '未通过 require(\'react\') 获取 React', {
        expected: "const React = require('react')",
        actual: '未找到该调用',
      }))
    }
    for (const bad of ['window.__DSH_BOOT__', 'globalThis.React']) {
      if (src.includes(bad)) {
        out.push(issue(RULE, work.id, 'client.js', `依赖了宿主不保证提供的全局对象 ${bad}`, {
          expected: "require('react')",
          actual: bad,
        }))
      }
    }
  }

  return out
}

export const meta = { id: RULE, title: 'client 模块形态', level: 'work' }
