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
 *   load      () => 数据集模块，键名与 data/index.js 的导出一致
 */
export const BOOKS = [
  // ── 已就绪（status: 'ready'）──────────────────────────────
  // 这两本有完整 data/<id>/，书架可点入。
  {
    id: 'xiyouji',
    title: '西游记',
    // 程序化 SVG 封面 key，对应 client.js 的 COVERS 表（2026-12-16）
    cover: 'xiyouji',
    titleEn: 'Journey to the West',
    dynasty: '明',
    paradigm: 'task-chain',
    blurb: '取经四人一马，九九八十一难。神魔小说的集大成者。',
    updatedAt: '2026-12-03',
    updateNote: '补齐 81 难关卡字段与妖魔结局，新增存活率计算',
    status: 'ready',
    plannedFocus: '',
    // 默认书：不带 workId 的工具调用绑这本。
    // 显式标记而不是靠 BOOKS[0] —— 书架按时代排序，占位书排在前面。
    default: true,
    load: () => import('./data/xiyouji/index.js'),
  },
  {
    id: 'sanguo',
    title: '三国演义',
    // 程序化 SVG 封面 key，对应 client.js 的 COVERS 表（2026-12-16）
    cover: 'sanguo',
    titleEn: 'Romance of the Three Kingdoms',
    dynasty: '明',
    paradigm: 'faction-chronicle',
    blurb: '百年群雄，三分天下。演义与史书差异最集中的一部。',
    updatedAt: '2026-12-03',
    updateNote: '核心圈 70 人 + 216 条关系，史源差异 16 组',
    status: 'ready',
    plannedFocus: '',
    default: false,
    load: () => import('./data/sanguo/index.js'),
  },

  // ── 筹备中（status: 'planned'）────────────────────────────
  //
  // 先上架、后补内容。不建 data/<id>/，loadBook() 返回 null，
  // 书架显示「筹备中」且不可点入 —— 点进去看到空白比看不到更糟。
  //
  // 选书标准：**五个范式各至少一部代表作**，让「五范式」不是空话。
  // 顺序按成书时代排，方便读者形成时间感。
  //
  // 开工一本书要做的三件事（见 progress/ROADMAP.md）：
  //   ① 建 data/<id>/（characters/works/timeline/lore/plot 五文件）
  //   ② 把 status 改成 'ready'、填 updatedAt/updateNote、加上 load
  //   ③ 在 OS/facts.json 把 scope 从 advisory 改成 enforce
  {
    id: 'shanhaijing',
    title: '山海经',
    // 程序化 SVG 封面 key，对应 client.js 的 COVERS 表（2026-12-16）
    cover: 'shanhaijing',
    titleEn: 'Classic of Mountains and Seas',
    dynasty: '先秦',
    paradigm: 'gazetteer',
    blurb: '山川异物、神祇异兽的地理志。非叙事文本的形态验证。',
    status: 'planned',
    plannedFocus: '地理志范式：按山系分卷，异兽可查其形、其音、其用',
    default: false,
  },
  {
    id: 'shuihu',
    title: '水浒传',
    // 程序化 SVG 封面 key，对应 client.js 的 COVERS 表（2026-12-16）
    cover: 'shuihu',
    titleEn: 'Water Margin',
    dynasty: '明',
    paradigm: 'relation-community',
    blurb: '一百单八将，替天行道。座次与派系是全书的结构骨架。',
    status: 'planned',
    plannedFocus: '座次回归：108 将的排座次可复算，天罡地煞分层与派系归属',
    default: false,
  },
  {
    id: 'hongloumeng',
    title: '红楼梦',
    // 程序化 SVG 封面 key，对应 client.js 的 COVERS 表（2026-12-16）
    cover: 'hongloumeng',
    titleEn: 'Dream of the Red Chamber',
    dynasty: '清',
    paradigm: 'relation-community',
    blurb: '贾府兴衰，千红一哭。判词与命运是全书的谜底。',
    updatedAt: '2026-12-17',
    updateNote: '31 个事件（新增送宫花/比通灵/晴雯撕扇等 7 个）、26 个剧情 beat、50 人全覆盖事件，判词映射 15 条',
    status: 'ready',
    plannedFocus: '',
    default: false,
    load: () => import('./data/hongloumeng/index.js'),
  },
  {
    id: 'liaozhai',
    title: '聊斋志异',
    // 程序化 SVG 封面 key，对应 client.js 的 COVERS 表（2026-12-16）
    cover: 'liaozhai',
    titleEn: 'Strange Tales from a Chinese Studio',
    dynasty: '清',
    paradigm: 'anthology',
    blurb: '近五百篇志怪短章。选集形态，篇篇独立。',
    status: 'planned',
    plannedFocus: '选集范式：按题材分类（狐/鬼/仙/侠），每篇可独立检索',
    default: false,
  },
  {
    id: 'jinpingmei',
    title: '金瓶梅',
    // 程序化 SVG 封面 key，对应 client.js 的 COVERS 表（2026-12-16）
    cover: 'jinpingmei',
    titleEn: 'The Plum in the Golden Vase',
    dynasty: '明',
    paradigm: 'relation-community',
    blurb: '世情小说之源。市井日常，与红楼的贵族视角互为镜像。',
    updatedAt: '2026-12-28',
    updateNote: '51 人核心圈 / 33 个锚点事件 / 13 处地标 / 词话本·绣像本·张评本三系版本对照',
    status: 'ready',
    plannedFocus: '',
    default: false,
    load: () => import('./data/jinpingmei/index.js'),
  },
  {
    id: 'rulinsh',
    title: '儒林外史',
    // 程序化 SVG 封面 key，对应 client.js 的 COVERS 表（2026-12-16）
    cover: 'rulinsh',
    titleEn: 'The Scholars',
    dynasty: '清',
    paradigm: 'anthology',
    blurb: '虽云长篇，颇同短制。37 个故事单元接力写出八股与银钱里的人心，收在 55/56 回两种结尾的分岔上。',
    updatedAt: '2027-01-01',
    updateNote: '37 个故事单元 / 77 人核心圈（194 条双向关系，97 条去重边）/ 66 个锚点事件 / 26 段逐字原文锚点 / 55 回与 56 回幽榜版本对照',
    status: 'ready',
    plannedFocus: '',
    default: false,
    load: () => import('./data/rulinsh/index.js'),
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
 * @returns {Promise<object|null>} 数据集（含 workId/paradigm）；找不到返回 null，不抛。
 */
export async function loadBook(id) {
  const book = getBook(id)
  if (!book) return null
  // 占位书没有 load（也没有 data/<id>/）。这里必须吞掉错误：
  // /catalog 用 Promise.all 逐本取 stats，任何一本抛错会让整个书架 500。
  // 一本没开工的书不该让另外七本打不开。
  if (typeof book.load !== 'function') return null
  try {
    const mod = await book.load()
    return { ...mod, workId: book.id, paradigm: book.paradigm }
  } catch {
    return null
  }
}

/** 默认书：标了 default: true 的那本，没有标记则取第一本。 */
export const DEFAULT_BOOK_ID =
  (BOOKS.find((b) => b.default === true) ?? BOOKS[0])?.id ?? null
