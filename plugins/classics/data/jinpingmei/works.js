/**
 * 《金瓶梅》版本与底本。
 *
 * 金瓶梅的史源问题与三国、红楼都不同：
 *   三国是「演义 vs 史书」（虚构与史实）
 *   红楼是「脂本 vs 程本」（抄本与印本，后 40 回续书）
 *   金瓶梅是**三大传本系统**：万历词话本、崇祯绣像本、康熙张评本
 *
 * 三系都是 100 回，但第一回开法、第五十三至五十七回文字、诗词说唱、
 * 结尾度脱等处有实质异文。词话本保存了更多说书人口吻（「词话」套语、
 * 韵文插入），绣像本改成案头小说并加绣像评点，张评本以绣像本为底加评。
 *
 * ⚠ 诚实边界：本数据集以通行词话本叙事为骨架，版本异文仅作结构化对照，
 *   未与 electronic 底本逐字 diff。因此 differences 条目标 verified:false。
 */

export const WORKS = [
  {
    id: 'jpm-cihua',
    title: '《金瓶梅词话》（万历本）',
    titleEn: 'The Plum in the Golden Vase (Cihua Edition)',
    kind: '底本',
    media: 'book',
    year: 1617,
    author: '兰陵笑笑生',
    byline: '明万历四十五年（1617）东吴弄珠客序刊本 · 10 卷 100 回 · 1932 年山西发现，海内孤本（日本慈眼堂、栖息堂另藏）',
    summary:
      '传统视为现存最早的完整刻本（梅节等主张二十卷本先刊，学界有争议），卷首有「四贪词」与欣欣子序，正文从「景阳冈武松打虎」起，保留大量词话说唱套语与韵文。本数据集的回目定位以此系统为骨架。',
    canon: ['底本'],
    edition: '词话本',
    tone: '市井烟火，冷峻直白',
    readingHours: 55,
  },
  {
    id: 'jpm-xiuxiang',
    title: '《新刻绣像批评金瓶梅》（崇祯本）',
    titleEn: 'The Plum in the Golden Vase (Xiuxiang Edition)',
    kind: '底本',
    media: 'book',
    year: 1640,
    author: '兰陵笑笑生（评者不详）',
    byline: '明崇祯年间刊本（约 1640，推定）· 20 卷 100 回 · 附绣像与眉批',
    summary:
      '通行说以为由词话本改定而来（梅节主张二十卷本先刊、词话本后刊，学界有争议）：第一回改从「西门庆热结十兄弟」开场，删改大量词话韵文与说书套语，补足回目对仗，加插图与评点，完成从「说话底本」到「案头小说」的转变。',
    canon: ['底本'],
    edition: '绣像本',
    tone: '文人案头，删繁就简',
    readingHours: 52,
  },
  {
    id: 'jpm-zhangping',
    title: '《张竹坡批评第一奇书金瓶梅》（康熙本）',
    titleEn: 'First Marvelous Book: Jin Ping Mei with Zhang Zhupo Commentary',
    kind: '底本',
    media: 'book',
    year: 1695,
    author: '兰陵笑笑生 · 张竹坡评',
    byline: '清康熙三十四年（1695）刊本 · 以绣像本为底 · 附回评、眉批与《金瓶梅寓意说》',
    summary:
      '张竹坡以绣像本为底作系统评点，提出「《金瓶梅》是一部《史记》」与《寓意说》《苦孝说》《读法》，把此书从「淫书」之讥中拨出，确立其世情小说地位。此后三百年通行本多出此系。',
    canon: ['底本'],
    edition: '张评本',
    tone: '评点夹议，寓意索隐',
    readingHours: 60,
  },
]
