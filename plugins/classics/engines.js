/**
 * 引擎注册表：按 workId 取引擎实例，带缓存。
 *
 * ── 为什么需要这一层（2026-12-02 集合化改造第 3 步）──────────────
 *
 * engine.js 导出的是 `createEngine(data)` 工厂 + 一个绑定默认书的兼容实例。
 * 多书形态下，每个请求/每次工具调用都要先问「这是哪本书」，再取那本书的引擎。
 *
 * 本文件就是那个「问」的地方，并且做了两件必要的事：
 *
 * 1. **缓存**：同一本书的 Map 索引只建一次。50 本书时这是数量级差异。
 * 2. **兜底**：不传 workId 时用默认书（catalog 的第一本）。
 *    这保证了单书形态下所有既有调用零改动——它们本来就不传 workId。
 *
 * 本文件是**骨架**（参与 G1 漂移比对）：它不含任何书的名字。
 */
import { createEngine } from './engine.js'
import { BOOKS, DEFAULT_BOOK_ID, getBook, loadBook } from './catalog.js'

/** workId → engine 实例。键为 workId，值为已建好索引的引擎。 */
const CACHE = new Map()

/** 解析 workId：空 / 未知 → 默认书。返回 null 表示一本书都没有。 */
export function resolveWorkId(workId) {
  if (workId && getBook(workId)) return workId
  if (workId) return null // 显式给了但不认识，不静默回退
  return DEFAULT_BOOK_ID
}

/**
 * 取某本书的引擎。
 *
 * @param {string} [workId] 省略 = 默认书
 * @returns {Promise<object|null>} 引擎；书不存在返回 null
 */
export async function engineFor(workId) {
  const id = resolveWorkId(workId)
  if (!id) return null
  if (CACHE.has(id)) return CACHE.get(id)
  const data = await loadBook(id)
  if (!data) return null
  const engine = createEngine(data)
  CACHE.set(id, engine)
  return engine
}

/** 已缓存的引擎数（探针与自检用）。 */
export function cachedCount() {
  return CACHE.size
}

/** 清缓存（测试用；生产不会调用）。 */
export function clearCache() {
  CACHE.clear()
}

/** 书目列表（供面板与工具共用，保证两侧看到同一份书架）。 */
export { BOOKS, DEFAULT_BOOK_ID, getBook, loadBook }
