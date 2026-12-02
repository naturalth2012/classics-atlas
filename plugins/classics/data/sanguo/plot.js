/**
 * 《三国演义》剧情脉络、议题与史源差异。
 *
 * 三国是 faction-chronicle 范式，没有 LEVELS（关卡序列）——
 * 这正是引擎工厂化的验证点：缺失的导出按空数组处理，不应报错。
 */

export const PLOT = [
  {
    id: 'arc-warlords', work: 'maozonggang', name: '群雄逐鹿', nameEn: 'Warlords Contend',
    canon: ['底本'], verified: true,
    beats: [
      { id: 'b-yellow', title: '黄巾起义', titleEn: 'Yellow Turban', desc: '汉室衰微，群雄并起', era: 'yellow-turban',
        characters: ['liu-bei', 'cao-cao'], eventId: 'yellow-turban-uprising', canon: ['底本'], verified: true },
      { id: 'b-dongzhuo', title: '董卓乱政', titleEn: 'Dong Zhuo Usurps', desc: '废立天子，诸侯讨伐', era: 'warlords',
        characters: ['cao-cao'], eventId: 'dong-zhuo-entry', canon: ['底本'], verified: true },
      { id: 'b-guandu', title: '官渡之战', titleEn: 'Guandu', desc: '曹操破袁绍，北方定', era: 'guandu',
        characters: ['cao-cao', 'yuan-shao'], eventId: 'guandu-battle', canon: ['底本'], verified: true },
    ],
  },
  {
    id: 'arc-three-way', work: 'maozonggang', name: '三分天下', nameEn: 'The Realm Divides',
    canon: ['底本'], verified: true,
    beats: [
      { id: 'b-sangu', title: '三顾茅庐', titleEn: 'Three Visits', desc: '隆中对定三分之策', era: 'chibi',
        characters: ['liu-bei', 'zhuge-liang'], eventId: 'three-visits', canon: ['底本'], verified: true },
      { id: 'b-chibi', title: '赤壁之战', titleEn: 'Red Cliffs', desc: '孙刘破曹，鼎足之势成', era: 'chibi',
        characters: ['cao-cao', 'zhou-yu', 'zhuge-liang'], eventId: 'chibi-battle', canon: ['底本'], verified: true },
    ],
  },
  {
    id: 'arc-shu', work: 'maozonggang', name: '蜀汉兴亡', nameEn: 'Rise and Fall of Shu',
    canon: ['底本'], verified: true,
    beats: [
      { id: 'b-maicheng', title: '败走麦城', titleEn: 'Fall of Guan Yu', desc: '荆州失，关羽死', era: 'three-kingdoms',
        characters: ['guan-yu', 'lu-meng'], eventId: 'guan-yu-death', canon: ['底本'], verified: true },
      { id: 'b-yiling', title: '夷陵之战', titleEn: 'Yiling', desc: '刘备伐吴大败', era: 'three-kingdoms',
        characters: ['liu-bei', 'lu-xun'], eventId: 'yiling-battle', canon: ['底本'], verified: true },
      { id: 'b-baidi', title: '白帝托孤', titleEn: 'Baidi Entrustment', desc: '君臣之义的顶点', era: 'three-kingdoms',
        characters: ['liu-bei', 'zhuge-liang'], eventId: 'baidi-tuogu', canon: ['底本'], verified: true },
      { id: 'b-wuzhang', title: '五丈原', titleEn: 'Wuzhang', desc: '诸葛亮病逝，蜀汉失柱', era: 'three-kingdoms',
        characters: ['zhuge-liang', 'si-ma-yi'], eventId: 'wuzhang-plain', canon: ['底本'], verified: true },
    ],
  },
  {
    id: 'arc-jin', work: 'maozonggang', name: '三家归晋', nameEn: 'Jin Unifies',
    canon: ['底本'], verified: true,
    beats: [
      { id: 'b-shufall', title: '邓艾灭蜀', titleEn: 'Fall of Shu', desc: '偷渡阴平，后主出降', era: 'unification',
        characters: ['deng-ai', 'jiang-wei'], eventId: 'shu-falls', canon: ['底本'], verified: true },
      { id: 'b-wufall', title: '晋灭吴', titleEn: 'Fall of Wu', desc: '三国归晋', era: 'unification',
        characters: ['sun-quan'], eventId: 'wu-falls', canon: ['底本'], verified: true },
    ],
  },
]

export const THEMES = [
  {
    id: 't-yi', title: '义', titleEn: 'Righteousness', question: '关羽的"义"是道德还是固执？',
    summary: '演义把"义"放在最高位置，但义的对象在桃园、曹操、汉室之间并不一致。',
    work: 'maozonggang', canon: ['底本'], edition: '毛宗岗本',
    sides: [
      { name: '义为立身之本', view: '关羽降汉不降曹、千里走单骑、华容道释曹，都是"义"的具体化。没有这一层，蜀汉就只是又一个割据势力。' },
      { name: '义误大事', view: '华容道释曹放走最大敌人；荆州之失源于轻慢同僚；刘备为复仇伐吴而败亡。义在关键处成为国家的负担。' },
    ],
    related: ['guan-yu', 'liu-bei', 'cao-cao'], discussion: '毛宗岗在评点中反复强调"义"，但也承认关羽之败与其性格有关。这个张力是全书未解决的。',
    verified: true,
  },
  {
    id: 't-zhong', title: '忠与择主', titleEn: 'Loyalty and Choosing a Lord',
    question: '荀彧忠于汉室还是忠于曹操？',
    summary: '三国人物的"忠"往往不是忠于某个人，而是忠于某个秩序。',
    work: 'maozonggang', canon: ['底本'], edition: '毛宗岗本',
    sides: [
      { name: '忠于汉室', view: '荀彧为曹操定"奉天子"之策，本质是借曹操之力存汉。反对称魏公而死，说明他的底线始终是汉。' },
      { name: '忠于曹操', view: '他一生为曹操筹谋，成就的是曹魏基业。所谓"汉室"在他手中只是工具，反对称公不过是节奏之争。' },
    ],
    related: ['xun-yu', 'cao-cao'], discussion: '《三国志》与演义对此的处理不同：史书更冷，演义更同情。',
    verified: true,
  },
  {
    id: 't-yanyi', title: '演义与史书', titleEn: 'Romance vs Chronicle',
    question: '我们记住的三国，有多少是罗贯中写的？',
    summary: '草船借箭、空城计、三气周瑜、华容道释曹——这些最著名的情节都出自演义而非史书。',
    work: 'maozonggang', canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志',
    sides: [
      { name: '文学自有其真', view: '演义塑造的是民族共同记忆中的三国，其价值不在史实准确，而在把历史变成了可传承的道德叙事。' },
      { name: '史实不可让渡', view: '周瑜被写成气量狭小、诸葛亮被写成近乎妖，这是对历史人物的扭曲。读者有权知道哪些是虚构。' },
    ],
    related: ['zhou-yu', 'zhuge-liang', 'cao-cao-shi'],
    discussion: '本项目的做法是：每个实体标 canon，让"这条是底本还是史书"可查，而不是替读者下判断。',
    verified: true,
  },
]

export const DIFFERENCES = [
  {
    id: 'd-chibi', topic: '赤壁之功归谁', topicEn: 'Credit for Red Cliffs', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志',
    book: '演义把首功给诸葛亮：草船借箭、借东风、智算华容。',
    screen: '《三国志》记赤壁主将为周瑜，黄盖献火攻计并诈降，诸葛亮此时仅出使促成联盟。',
    impact: '这是全书最大的史实偏移，直接塑造了"诸葛亮多智近妖"的民间形象。',
  },
  {
    id: 'd-zhouyu', topic: '周瑜的气量', topicEn: 'Zhou Yu\'s Temperament', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志',
    book: '演义写周瑜气量狭小，三气而亡，临终叹"既生瑜何生亮"。',
    screen: '《三国志》称其"性度恢廓"，与程普不睦而终使程普叹服"与周公瑾交，若饮醇醪，不觉自醉"。',
    impact: '为衬托诸葛亮而牺牲了周瑜的真实性格。',
  },
  {
    id: 'd-kongcheng', topic: '空城计', topicEn: 'Empty Fort', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 裴松之注',
    book: '诸葛亮以空城抚琴退司马懿十五万兵。',
    screen: '裴松之注已辨其不合情理：司马懿当时不在阳平战场，且蜀军并未空虚至此。',
    impact: '纯属虚构，但已成为"智谋"的经典符号。',
  },
  {
    id: 'd-guanzhang', topic: '桃园结义', topicEn: 'Peach Garden Oath', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志',
    book: '刘关张于桃园结为兄弟，誓同生死。',
    screen: '《三国志》仅载三人"寝则同床，恩若兄弟"，未言结义，亦无"同年同月同日死"之誓。',
    impact: '"义"的仪式化来源，是演义最成功的文学创造之一。',
  },
]
