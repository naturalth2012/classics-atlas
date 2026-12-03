/**
 * 《红楼梦》版本与底本。
 *
 * 红楼梦的史源问题与其它名著根本不同：
 *   三国是「演义 vs 史书」（两种不同性质的书）
 *   红楼是「脂本 vs 程本」（同一部书的两个体系）
 *
 * 脂本（抄本系统，80 回）：带脂砚斋批语，止于 80 回，结局未定
 * 程本（印本系统，120 回）：程伟元、高鹗补足后 40 回，结局已定
 *
 * 这不是「版本差异」而是「两个不同的故事」——尤其人物结局。
 *
 * 字段口径按既有数据：kind ∈ 五类 canon，media ∈ {book, tv, game}。
 * 版本区别写在 edition 与 byline 里，不新造 media 值。
 *
 * ⚠ 已知边界：本数据集主要依据庚辰本（脂本代表）与程甲本（印本代表），
 *   未逐字比对全部十余种脂本异文。判词文字依庚辰本。
 */

export const WORKS = [
  {
    id: 'gengchen',
    title: '《红楼梦》（庚辰本）',
    titleEn: 'Dream of the Red Chamber (Gengchen Manuscript)',
    kind: '底本',
    media: 'book',
    year: 1760,
    author: '曹雪芹',
    byline: '清乾隆二十五年（1760）脂砚斋四阅评本 · 存 78 回 · 抄本',
    summary:
      '现存脂本中最完整的一种，存 78 回（缺 64、67 回）。带大量脂砚斋批语，是研究曹雪芹原意与八十回后情节的最重要依据。本次所有「底本」记录以此为准。',
    canon: ['底本'],
    edition: '庚辰本',
    tone: '悲凉，以乐景写哀',
    readingHours: 60,
  },
  {
    id: 'hlm-jiaxu',
    title: '《红楼梦》（甲戌本）',
    titleEn: 'Dream of the Red Chamber (Jiaxu Manuscript)',
    kind: '底本',
    media: 'book',
    year: 1754,
    author: '曹雪芹',
    byline: '清乾隆十九年（1754）脂砚斋重评本 · 存 16 回 · 抄本',
    summary:
      '现存最早的脂本，仅存 16 回。胡适发现并收藏，是「脂砚斋为曹雪芹亲友」说的核心证据。批语最密，保留了成书过程的痕迹。',
    canon: ['底本'],
    edition: '甲戌本',
    tone: '悲凉，以乐景写哀',
    readingHours: 12,
  },
  {
    id: 'chengjia',
    title: '《红楼梦》（程甲本）',
    titleEn: 'Dream of the Red Chamber (Cheng-A Edition)',
    kind: '底本',
    media: 'book',
    year: 1791,
    author: '曹雪芹、高鹗',
    byline: '清乾隆五十六年（1791）萃文书屋活字本 · 120 回 · 首个完整印本',
    summary:
      '第一个完整印本，120 回。程伟元、高鹗自称得后 40 回残稿而「补遗订讹」。此后一百三十年的通行本皆源于此。后 40 回作者归属至今存疑。',
    canon: ['底本'],
    edition: '程甲本',
    tone: '悲凉，后半部转平',
    readingHours: 80,
  },
  {
    id: 'chengyi',
    title: '《红楼梦》（程乙本）',
    titleEn: 'Dream of the Red Chamber (Cheng-B Edition)',
    kind: '底本',
    media: 'book',
    year: 1792,
    author: '曹雪芹、高鹗',
    byline: '清乾隆五十七年（1792）萃文书屋修订活字本 · 120 回',
    summary:
      '程甲本的修订版，改动两万余字。文字更通顺，但也改掉了一些脂本原意。1927 年亚东图书馆以程乙本为底点校，影响深远。',
    canon: ['底本'],
    edition: '程乙本',
    tone: '悲凉，后半部转平',
    readingHours: 80,
  },
  {
    id: 'hou-40',
    title: '《红楼梦》后四十回',
    titleEn: 'The Later Forty Chapters',
    kind: '续书',
    media: 'book',
    year: 1791,
    author: '高鹗（存疑）',
    byline: '程伟元、高鹗整理 · 一说无名氏续 · 120 回本的第 81–120 回',
    summary:
      '黛玉焚稿断痴情、宝玉中举后出家、贾府「兰桂齐芳」家道复初。结局与脂批暗示的原意多有冲突：原著应是「白茫茫大地真干净」的彻底败落，而非复兴。',
    canon: ['续书'],
    tone: '悲凉转温，有团圆气',
    readingHours: 25,
  },
  {
    id: 'zhiyan',
    title: '《脂砚斋批语》',
    titleEn: 'Zhiyanzhai Commentary',
    kind: '底本',
    media: 'book',
    year: 1760,
    author: '脂砚斋',
    byline: '附于各脂本正文的眉批、夹批、回前回后批',
    summary:
      '脂砚斋身份不明（一说曹雪芹叔父，一说即史湘云原型）。批语透露了大量八十回后的情节线索：狱神庙、情榜、黛玉之死的真实方式。这些线索与程本后 40 回往往冲突，是红学争论的核心材料。',
    canon: ['底本'],
    edition: '庚辰本批语',
    tone: '知情人语，多叹惋',
    readingHours: 10,
  },
]
