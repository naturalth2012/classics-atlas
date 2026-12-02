/**
 * 书架目录（catalog）—— 一个插件装多本书的唯一登记处。
 *
 * ⚠ 本文件是**骨架**（参与 G1 漂移比对）。形态固定，内容按书目增删。
 *   加书时改 BOOKS 数组，但**不要改本文件的结构与注释**——那是母版的。
 *
 * ── 设计（2026-12-02 集合化改造）────────────────────────────────────
 *
 * 加一本书要改几个地方？**只有两处**：
 *   1. 建 `data/<workId>/` 并填数据（五个文件：characters/works/timeline/lore/plot）；
 *   2. 在下面的 BOOKS 里加一行。
 *
 * 工具数、路由数、面板结构**都不变**——这正是「加书只写数据」的判据。
 * 若加一本书需要改 engine.js / index.js / client.js，说明架构还没做干净。
 *
 * ── 为什么数据用静态 import ────────────────────────────────────────
 *
 * engine 的契约是「零 I/O、零网络、零 await」（见 engine.js 文首）。
 * 动态 import 会把 engine 变成 async，波及 Host 路由与全部工具。
 *
 * 折中：**书目静态、数据静态，但引擎索引按需建**。
 * 单本 37 KB 静态加载是毫秒级；真正贵的是「一次性建 50 份 Map 索引」，
 * 那部分已由 `createEngine(data)` 改成调用时才建。
 *
 * 将来单本涨到 MB 级，把 load 改成 `() => import(...)` 的 await 版即可，
 * 调用方只有 index.js 一处。
 */

/**
 * 一本书的元信息 + 数据加载器。
 *
 *   id        作品 id，与 facts.json 的 work.id 一致，也是 URL 的 :work 段
 *   title     中文书名（书架卡片主标题）
 *   titleEn   英文书名
 *   dynasty   成书朝代（书架分类）
 *   paradigm  五范式之一，决定面板显示哪些标签页
 *   blurb     一句话简介（书架卡片副标题）
 *   updatedAt 数据上次实质性改动的日期（人工维护，YYYY-MM-DD）。
 *             **不要用文件 mtime** —— 它在 checkout / clone / 打包后会变，
 *             导致所有书都显示「刚更新」，比没有更新提示更糟。
 *   updateNote 一句话说明这次更新改了什么（书架卡片上显示）
 *   load      () => 数据集模块，键名与 data/index.js 的导出一致
 */
export const BOOKS = [
  {
    id: '__WORK_SLUG__',
    title: '__WORK_TITLE__',
    titleEn: '__WORK_TITLE_EN__',
    dynasty: '—',
    paradigm: 'relation-community',
    blurb: '__DESCRIPTION__',
    // 人工维护：这份数据上次实质性改动的日期（不是文件 mtime）。
    // mtime 在 checkout / clone / 打包后会变成当前时间，于是所有书都显示
    // 「刚更新」—— 比没有更新提示更糟。宁可要一个需要手动维护但不说谎的日期。
    updatedAt: '__UPDATED_AT__',
    updateNote: '',
    // 状态：'ready' 可读 | 'planned' 已上架但内容未开工。
    // planned 的书不建 data/<id>/，loadBook 返回 null，
    // 书架显示「筹备中」且不可点入 —— 点进去看到空白比看不到更糟。
    status: 'ready',
    // 筹备中的书要说明「将来做什么」，否则只是一个空书名。
    plannedFocus: '',
    // 默认书：不带 workId 的工具调用与 engine 默认实例绑这本。
    // 必须显式标记 —— 书架按时代排序时占位书会排在前面，
    // 靠 BOOKS[0] 会让默认调用打到一本还没开工的书上。
    default: true,
    load: () => import('./data/__WORK_SLUG__/index.js'),
  },
]

/** 按 id 取一本书的元信息（不含数据）。 */
export function getBook(id) {
  return BOOKS.find((b) => b.id === id) ?? null
}

/** 书架清单：只给面板需要的字段，不带数据体。 */
export function catalog() {
  return BOOKS.map(({ id, title, titleEn, dynasty, paradigm, blurb }) => ({
    id, title, titleEn, dynasty, paradigm, blurb,
  }))
}

/**
 * 加载一本书的数据集。
 *
 * @returns {Promise<object|null>} 数据集（含 workId/paradigm）；找不到或未就绪返回 null，不抛。
 *
 * ── 为什么要 try/catch（2026-12-03）────────────────────────────
 *
 * 书架要支持「占位书」：先上架、后补内容。占位书没有 `data/<id>/`，
 * `book.load()` 的动态 import 会直接抛 ERR_MODULE_NOT_FOUND。
 *
 * `/catalog` 用 `Promise.all` 逐本取 stats，**任何一本抛错都会让整个书架 500**。
 * 一本没开工的书不该让另外七本打不开。
 *
 * 所以这里吞掉加载错误并返回 null —— 与「书不存在」同样的处理：
 * 调用方只需判 null，不用区分「没有这本书」和「这本书还没内容」。
 */
export async function loadBook(id) {
  const book = getBook(id)
  if (!book) return null
  try {
    const mod = await book.load()
    return { ...mod, workId: book.id, paradigm: book.paradigm }
  } catch {
    return null
  }
}

/**
 * 默认书：`BOOKS` 里标了 `default: true` 的那本，没有标记则取第一本。
 *
 * ── 为什么不能直接取 BOOKS[0]（2026-12-03）────────────────────
 *
 * 书架要按时代顺序陈列（山海经 → 三国 → 红楼 …），占位书会排在前面。
 * 若默认书靠数组顺序，不带 workId 的工具调用会打到一本**还没开工的书**上，
 * 结果全是空数据 —— 而且看起来像功能坏了，不像数据没做。
 *
 * 显式标记让「默认书」与「陈列顺序」解耦：调整书架排序不再影响默认行为。
 */
export const DEFAULT_BOOK_ID =
  (BOOKS.find((b) => b.default === true) ?? BOOKS[0])?.id ?? null
