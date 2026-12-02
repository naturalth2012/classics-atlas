/**
 * G27 · 面板交互密度下限。
 *
 * 判：`client.js` 必须达到「读者真的能操作」的下限 ——
 *     ① 交互元素（onClick / onChange / onKeyDown）总数 ≥ MIN_INTERACTIONS
 *     ② 输入控件（input / select / textarea）≥ MIN_INPUTS
 *     ③ 三态齐全：加载态（骨架或 loading 文案）、空态、错误态
 *     ④ 详情呈现方式：抽屉或展开，不能只有「点了没反应」的卡片
 *     ⑤ 可访问性：focus-visible 与 prefers-reduced-motion
 *
 * ── 为什么需要这条门禁（ADR-0019）─────────────────────────────
 *
 * 2026-12-03 用户说「功能比较简单不完整，对比三体或指环王差距非常大」。
 * 实测确认：我们的 onClick 只有 10 处，三体 86 处；CSS 规则 48 条，
 * 三体 237 条；无骨架屏、无抽屉、无持久化、无跨页跳转。
 *
 * 但当时 **24 条门禁全部通过**。原因是：所有门禁都只判数据层 ——
 * 字段合规、id 唯一、引用完整、文档数字、i18n、路由对齐、字段存在。
 * **没有一条判「这个页面能不能用」。**
 *
 * 于是「数据正确」被当成了「产品完成」。这是本项目第三次踩同一个坑：
 *   ① lv25 有两条 demons 行（合法但不正确）
 *   ② 61 关 scene/desc 是占位（合法但不正确）
 *   ③ 面板交互密度只有对标的 12%（合法但不正确）
 *
 * 前两次加了 G25 与 G26。这次加 G27 —— 让「页面能不能用」也变成
 * 一个会变红的判据，而不是靠人记得去看。
 *
 * ── 阈值怎么定的 ─────────────────────────────────────────────
 *
 * 不是拍脑袋，是实测三个插件的当前值后取下界（留出余量）：
 *
 *   指标            三体    中土    本系列(两轮修复后)   阈值
 *   onClick          86      45       28                （并入交互数）
 *   onChange         27      10       15                （并入交互数）
 *   输入控件          18      10       10                ≥ 7
 *   交互总数         120      56       43                ≥ 34
 *   CSS 规则         237     156      122                ≥ 70
 *
 * 阈值取「当前实测值的一半到八成之间」，目的是**防回退**，不是逼着追平三体。
 * 追平三体是产品目标，不是门禁目标 —— 门禁只保证「不会退回到不能用的状态」。
 *
 * 阈值调整史：
 *   2026-12-03 首版  18 / 4 / 40   （修复后实测 29 / 7 / 96）
 *   2026-12-03 二版  34 / 7 / 70   （力导向图谱 + 概览重写 + 六页筛选后实测 43 / 10 / 122）
 *   2026-12-03 三版  40 / 9 / 100  （书架重做：分区/收藏/筛选/徽标后实测 48 / 11 / 134）
 *
 * ── 判据的边界（重要）─────────────────────────────────────────
 *
 * ① **只判静态存在，不判好用**。有抽屉不代表抽屉好用，有搜索不代表搜得准。
 *    这条门禁能防「功能被删掉」，不能证明「体验良好」。
 * ② **不判视觉**。颜色对比度、暗色模式、窄屏排版仍需真实浏览器。
 * ③ **阈值是绝对数，不随代码规模缩放**。一个大文件可能靠重复堆数量过关，
 *    但那至少说明有人在写交互。
 * ④ 允许通过 `facts.json` 的 `uiFloor` 单独调低某个作品的阈值 ——
 *    用于确实有正当理由的特例，但**必须在 facts 里写明理由**。
 */
import fs from 'node:fs'
import path from 'node:path'
import { issue, resolveWorkDir } from './lib/core.mjs'

export const RULE = 'G27'

/** 阈值：见文件头「阈值怎么定的」。 */
export const FLOOR = {
  interactions: 40,
  inputs: 9,
  cssRules: 100,
}

const count = (src, re) => (src.match(re) || []).length

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    if (work.scope !== 'enforce') continue
    const dir = resolveWorkDir(work)
    const clientPath = path.join(dir, 'client.js')
    if (!fs.existsSync(clientPath)) {
      errors.push(issue(RULE, work.id, 'client.js', '找不到 client.js'))
      continue
    }
    const src = fs.readFileSync(clientPath, 'utf8')

    // 该作品可能登记了自定义下限（必须带理由）
    const floor = { ...FLOOR, ...(work.uiFloor || {}) }

    // ① 交互元素总数
    const interactions =
      count(src, /onClick/g) + count(src, /onChange/g) + count(src, /onKey(?:Down|Up|Press)/g)
    if (interactions < floor.interactions) {
      errors.push(issue(RULE, work.id, 'client.js',
        `交互元素 ${interactions} 处 < 下限 ${floor.interactions}`,
        { 实测: interactions, 下限: floor.interactions,
          含义: '读者能点的东西太少，面板只能看不能操作' }))
    }

    // ② 输入控件
    const inputs = count(src, /h\('(?:input|select|textarea)'/g)
    if (inputs < floor.inputs) {
      errors.push(issue(RULE, work.id, 'client.js',
        `输入控件 ${inputs} 个 < 下限 ${floor.inputs}`,
        { 实测: inputs, 下限: floor.inputs,
          含义: '没有搜索/筛选，读者只能从头翻到尾' }))
    }

    // ③ CSS 规则数（防「全靠内联 style」——那样改不动主题，做不了暗色）
    const cssRules = count(src, /^\s*\.[a-z][a-z0-9-]*[^{]*\{/gm)
    if (cssRules < floor.cssRules) {
      errors.push(issue(RULE, work.id, 'client.js',
        `CSS 规则 ${cssRules} 条 < 下限 ${floor.cssRules}`,
        { 实测: cssRules, 下限: floor.cssRules,
          含义: '样式规则过少，说明大量用内联 style，无法统一换肤' }))
    }

    // ④ 三态齐全
    const hasLoading = /jcp-skel|skeleton|shimmer|t\('loading'\)/.test(src)
    const hasEmpty = /jcp-empty|t\('noData'\)|t\('noMatch'\)/.test(src)
    const hasError = /t\('loadFailed'\)|setError/.test(src)
    const missingStates = [
      hasLoading ? null : '加载态',
      hasEmpty ? null : '空态',
      hasError ? null : '错误态',
    ].filter(Boolean)
    if (missingStates.length) {
      errors.push(issue(RULE, work.id, 'client.js',
        `缺少${missingStates.join('、')}`,
        { 含义: '三态不全时，慢网/空数据/失败会让读者看到一片空白，不知道发生了什么' }))
    }

    // ⑤ 详情呈现：抽屉或展开，且必须有键盘出口
    const hasDrawer = /jcp-drawer|drawer/.test(src)
    const hasEscape = /Escape/.test(src)
    if (!hasDrawer) {
      errors.push(issue(RULE, work.id, 'client.js', '没有抽屉/详情层，读者无法深入查看单条记录'))
    } else if (!hasEscape) {
      errors.push(issue(RULE, work.id, 'client.js', '有抽屉但没有 Esc 关闭，键盘用户被困在弹层里'))
    }

    // ⑥ 可访问性基线
    if (!/focus-visible/.test(src)) {
      errors.push(issue(RULE, work.id, 'client.js', '没有 :focus-visible 样式，键盘用户看不到焦点在哪'))
    }
    if (!/prefers-reduced-motion/.test(src)) {
      errors.push(issue(RULE, work.id, 'client.js', '没有 prefers-reduced-motion，动效无法被系统偏好关闭'))
    }
  }

  return errors
}
