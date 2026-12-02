/**
 * G19 · 实体解析一致性
 *
 * ── 为什么需要这条门禁 ──────────────────────────────────────────
 *
 * 本项目的缺陷族「入口不一致」已出现 6 次，其中 3 次在引擎里：
 *
 *   ① `relationPath` 只认 id，`ask()` 自己做姓名解析
 *      → 对话能答「孙悟空是谁」，工具答「not found」
 *   ② `neighbors` 只查 `INDEX.characters.get(id)`
 *      → `classics_graph` 传「关羽」返回「没有找到这个人」
 *   ③ 修 ② 时新增 `resolveId(kind, key)`，但 `kind` 传单数 `'character'`
 *      而 INDEX 的键是复数 `'characters'`，`INDEX[kind]` 为 undefined 就**静默 return 原值**
 *      → 解析器写了、看起来对、实际完全没生效。这比不写更危险。
 *
 * ①②靠人工发现，③是靠调试打印才发现的——所以必须机器化。
 *
 * ── 判什么 ────────────────────────────────────────────────────
 *
 * 对每个作品，找出引擎里**接受实体标识的公开函数**（参数名含 id/name/query/from/to/focus），
 * 然后用三种输入各调一次：id、中文名、别名。
 * 若「id 能查到、中文名查不到」→ ERROR（说明该入口没走统一解析）。
 *
 * 判据刻意选「id 能过而名字不过」这个方向：反向（名字能过而 id 不过）几乎不会发生，
 * 而这一方向正是历史上真实发生的那次。
 */
import { resolveWorkDir, loadWorkData, issue, KIND_EXPORTS } from './lib/core.mjs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const RULE = 'G19'

/** 接受实体标识的入参名。命中即视为「解析入口」。 */
const ENTITY_PARAM = /^(id|name|query|from|to|focus|character|topic)$/

/** 取一个可解析的样本：id / 中文名 / 别名。 */
function sampleOf(records) {
  for (const rec of records) {
    if (!rec || typeof rec.id !== 'string' || !rec.id) continue
    const name = typeof rec.name === 'string' ? rec.name : null
    const alias = Array.isArray(rec.alias) ? rec.alias.find((a) => typeof a === 'string' && a) : null
    // 优先挑「id 与 name 不同」的记录，否则区分不出解析是否生效
    if (name && name !== rec.id) return { id: rec.id, name, alias }
  }
  return null
}

/** 判断一次调用是否「成功拿到实体」。失败形态统一是 { error: ... } 或空数组。 */
function succeeded(result) {
  if (result == null) return false
  if (typeof result !== 'object') return false
  if (result.error) return false
  // 常见成功形态：{ characters: [...] } / { neighbors: [...] } / { character: {...} } / { events: [...] }
  for (const v of Object.values(result)) {
    if (Array.isArray(v) && v.length > 0) return true
    if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 0) return true
  }
  return false
}

export async function run(ctx) {
  const errors = []

  for (const work of ctx.works) {
    if (work.scope !== 'enforce') continue
    const dir = resolveWorkDir(work)
    const enginePath = path.join(dir, 'engine.js')
    let mod
    try {
      mod = await import(pathToFileURL(enginePath).href + `?g19=${Date.now()}`)
    } catch (e) {
      errors.push(issue(RULE, work.id, 'engine.js', `无法载入引擎：${e.message}`))
      continue
    }
    if (typeof mod.createEngine !== 'function') {
      errors.push(issue(RULE, work.id, 'engine.js', '缺少 createEngine 导出（无法做解析一致性检查）', {
        expected: 'export function createEngine(data)',
        actual: typeof mod.createEngine,
      }))
      continue
    }

    const data = await loadWorkData(work)
    if (!data.ok) continue
    const engine = mod.createEngine(data.exports)

    // 人物是最常被查询的实体，用它做样本
    const records = data.exports.CHARACTERS ?? []
    const sample = sampleOf(records)
    if (!sample) continue

    // 找出所有「第一个参数是实体标识」的公开函数
    for (const [fnName, fn] of Object.entries(engine)) {
      if (typeof fn !== 'function') continue
      const src = fn.toString()
      // 取第一个形参名
      const m = src.match(/^\s*(?:async\s*)?(?:function\s*\w*\s*)?\(?\s*([A-Za-z_$][\w$]*)/)
      const firstParam = m ? m[1] : null
      if (!firstParam || !ENTITY_PARAM.test(firstParam)) continue

      // 用 id 调一次：必须成功（否则这个函数本身不可用，另有门禁管）
      let byId
      try { byId = await fn(sample.id) } catch { continue }
      if (!succeeded(byId)) continue // id 都不过，不属于「解析不一致」，跳过

      // 用中文名调：若失败，说明没走统一解析
      let byName
      try { byName = await fn(sample.name) } catch (e) {
        errors.push(issue(RULE, work.id, `engine.${fnName}`, `传中文名「${sample.name}」抛异常：${e.message}`, {
          expected: `与传 id「${sample.id}」一致`,
          actual: 'throw',
        }))
        continue
      }
      if (!succeeded(byName)) {
        errors.push(issue(RULE, work.id, `engine.${fnName}`, `传中文名「${sample.name}」查不到，但传 id「${sample.id}」可以`, {
          expected: '接受 id / 姓名 / 别名（走统一 resolveId）',
          actual: '只接受 id',
        }))
      }

      // 有别名时再验一次
      if (sample.alias) {
        let byAlias
        try { byAlias = await fn(sample.alias) } catch { continue }
        if (!succeeded(byAlias)) {
          errors.push(issue(RULE, work.id, `engine.${fnName}`, `传别名「${sample.alias}」查不到，但传 id 可以`, {
            expected: '接受别名',
            actual: '只接受 id',
          }))
        }
      }
    }

    // ── 按类别逐个验（2026-12-02 扩展）──────────────────────────
    //
    // 初版只用人物做样本，于是 `placeDetail` / `artifactDetail` / `glossaryDetail`
    // 三处「各自写了一份只认 id 的匹配」全部漏过 —— 直到面板传 `?query=官渡`
    // 返回 `not found` 才暴露。这是「样本单一导致门禁盲区」。
    //
    // 现在对每个有 detail 入口的类别都验一遍：id 能过则名称也必须能过。
    const KIND_CASES = [
      { exportKey: 'PLACES', fn: 'placeDetail', kind: 'places', nameField: 'name' },
      { exportKey: 'ARTIFACTS', fn: 'artifactDetail', kind: 'artifacts', nameField: 'name' },
      { exportKey: 'GLOSSARY', fn: 'glossaryDetail', kind: 'glossary', nameField: 'term' },
      // 2026-12-02 三国细化补：factionDetail 是新入口，若不登记就是
      // 「对话能查、门禁不验」——正是本门禁要防的形态。
      { exportKey: 'FACTIONS', fn: 'factionDetail', kind: 'factions', nameField: 'name' },
    ]
    for (const kase of KIND_CASES) {
      const list = data.exports[kase.exportKey] ?? []
      const fn = engine[kase.fn]
      if (typeof fn !== 'function') continue
      // 挑一条「id 与名称不同」的记录
      const rec = list.find((r) => typeof r?.id === 'string' && r.id
        && typeof r?.[kase.nameField] === 'string' && r[kase.nameField] && r[kase.nameField] !== r.id)
      if (!rec) continue

      let byId
      try { byId = await fn(rec.id) } catch { continue }
      if (!succeeded(byId)) continue

      const name = rec[kase.nameField]
      let byName
      try { byName = await fn(name) } catch (e) {
        errors.push(issue(RULE, work.id, `engine.${kase.fn}`, `传${kase.nameField}「${name}」抛异常：${e.message}`, {
          expected: `与传 id「${rec.id}」一致`, actual: 'throw',
        }))
        continue
      }
      if (!succeeded(byName)) {
        errors.push(issue(RULE, work.id, `engine.${kase.fn}`, `传${kase.nameField}「${name}」查不到，但传 id「${rec.id}」可以`, {
          expected: `接受 id / ${kase.nameField}（走统一 resolveId('${kase.kind}', …)）`,
          actual: '只接受 id',
        }))
      }
    }
  }

  return errors
}
