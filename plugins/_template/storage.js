/**
 * 前端存档的唯一校验实现（纯函数）。
 *
 * 为什么单独成文件：Client 与测试要跑**同一套规则**。两处各写一份，今天一致、明天分叉，
 * 后果是「存档行为在 Node 测试与浏览器里不同」，这种 bug 极难发现。
 * 分工：本文件是**唯一真源**；client.js 把它内联进浏览器包（无构建步骤的代价）。
 *
 * 原则（来自实测教训）：陈旧或损坏的存档是**损失的便利**，不是值得报错的异常。
 * 无效键逐项丢弃，而不是整体拒绝。
 */

export const STORAGE_VERSION = 1

export function validateSnapshot(raw, { scenes = [] } = {}) {
  if (!raw || typeof raw !== 'object') return null
  if (raw.v !== STORAGE_VERSION) return null
  const picks = raw.picks && typeof raw.picks === 'object' ? raw.picks : {}
  const valid = {}
  const sceneIds = new Set(scenes.map((s) => s.id))
  for (const [sceneId, choice] of Object.entries(picks)) {
    if (sceneIds.size && !sceneIds.has(sceneId)) continue // 数据升级后已不存在的场景
    const n = Number(choice)
    if (!Number.isInteger(n) || n < 0) continue
    valid[sceneId] = n
  }
  const step = Number.isInteger(raw.step) && raw.step >= 0 ? raw.step : 0
  const tier = Number.isInteger(raw.tier) ? Math.min(3, Math.max(1, raw.tier)) : 3
  return { v: STORAGE_VERSION, picks: valid, step, tier }
}

export function makeSnapshot({ picks = {}, step = 0, tier = 3 } = {}) {
  return { v: STORAGE_VERSION, picks, step, tier }
}

/** 注入式存储：便于测试用内存实现替换 localStorage。 */
export function safeStorage(impl) {
  try {
    const probe = '__jcp_probe__'
    impl.setItem(probe, '1')
    impl.removeItem(probe)
    return impl
  } catch {
    return null
  }
}
