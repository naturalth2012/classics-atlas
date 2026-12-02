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
      { id: 'b-guandu', title: '官渡之战', titleEn: 'Guandu', desc: '曹操破袁绍，北方定', era: 'guandu-site',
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
        characters: ['guan-yu', 'lu-meng'], eventId: 'guan-yu-dies', canon: ['底本'], verified: true },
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
  {
    id: 'd-caochuan', topic: '草船借箭', topicEn: 'Borrowing Arrows', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·吴主传',
    book: '诸葛亮与周瑜立军令状，三日内造十万箭。趁大雾以草船逼近曹营，曹军射箭，得箭十万余。',
    screen: '《三国志·吴主传》裴注引《魏略》：孙权乘大船探曹营，曹军乱箭射之，船偏重将覆，孙权令调转船身受箭以平衡。与诸葛亮无关，也非「借箭」。',
    impact: '移花接木的典型：把孙权的应变移给诸葛亮，把「受箭」改成「借箭」。',
  },
  {
    id: 'd-jiedongfeng', topic: '借东风', topicEn: 'Borrowing the East Wind', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·周瑜传',
    book: '周瑜病倒，诸葛亮设坛祭风，借来东南风三日三夜，火攻得以成功。',
    screen: '《三国志·周瑜传》只记「时风盛猛，悉延烧岸上营落」。赤壁冬季偶有东南风，是自然现象。',
    impact: '把气象现象写成法术，是诸葛亮「多智近妖」形象的关键一环。',
  },
  {
    id: 'd-kongcheng2', topic: '空城计', topicEn: 'Empty Fort', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 裴松之注',
    book: '街亭失守后，诸葛亮在西城焚香抚琴，大开城门，司马懿疑有伏兵而退。',
    screen: '《三国志》无载。裴松之注辨其「举必然之理，亦已明矣」。且当时司马懿在宛城，与诸葛亮相距千里，不可能对垒。',
    impact: '时间地点均不符，是纯粹的文学虚构。',
  },
  {
    id: 'd-wenjiu', topic: '温酒斩华雄', topicEn: 'Slaying Hua Xiong', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·孙破虏传',
    book: '关羽请战，曹操温酒一杯，关羽曰「酒且斟下，某去便来」，斩华雄而回，其酒尚温。',
    screen: '《三国志·孙破虏传》：孙坚率军击破董卓军，「枭其都督华雄等」。斩华雄者是孙坚，非关羽。',
    impact: '把孙坚的战功移给关羽，为「武圣」形象添上第一笔。',
  },
  {
    id: 'd-sanying', topic: '三英战吕布', topicEn: 'Three Heroes against Lu Bu', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·吕布传',
    book: '虎牢关前，张飞、关羽、刘备三人轮流与吕布交战，吕布不敌而走。',
    screen: '《三国志》无此记载。吕布确曾与郭汜单挑刺伤之，但「三英战吕布」于史无据。',
    impact: '为凸显刘关张的勇武而虚构，是演义最著名的虚构场面之一。',
  },
  {
    id: 'd-lianhuan', topic: '貂蝉与连环计', topicEn: 'Diao Chan and the Chain Plot', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·吕布传',
    book: '王允设连环计，以貂蝉先许吕布后献董卓，使二人反目，吕布遂杀董卓。',
    screen: '《三国志·吕布传》：「卓常使布守中阁，布与卓侍婢私通，恐事发觉，心不自安。」此侍婢无名。貂蝉之名始见于元代《三国志平话》，是文学创造。',
    impact: '演义把一段私通改写成一整套政治阴谋，并创造了一个流传千古的女性角色。',
  },
  {
    id: 'd-guasangu', topic: '关羽刮骨疗毒', topicEn: 'Scraping the Bone', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·关羽传',
    book: '关羽中箭，华佗为其刮骨去毒，羽饮酒食肉、谈笑弈棋，全无痛苦之色。',
    screen: '《三国志·关羽传》确有刮骨去毒之事，但未载医者姓名。华佗死于建安十三年（208），而此事约在建安二十四年（219），**华佗已死十余年**。',
    impact: '事件真实但医者张冠李戴，是「名人嫁接」的典型。',
  },
  {
    id: 'd-zhouyu2', topic: '三气周瑜', topicEn: 'Zhuge Liang Provokes Zhou Yu', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·周瑜传',
    book: '诸葛亮三次设计激怒周瑜，周瑜金疮迸裂，仰天长叹「既生瑜，何生亮」而死，年三十六。',
    screen: '《三国志·周瑜传》：周瑜「性度恢廓，大率为得人」。死因为病，年三十六。与诸葛亮无私人恩怨，「既生瑜何生亮」不见于任何史书。',
    impact: '为衬托诸葛亮而彻底改写了周瑜的人格，是最影响历史认知的偏移。',
  },
  {
    id: 'd-huatuo', topic: '华佗之死', topicEn: 'The Death of Hua Tuo', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·华佗传',
    book: '曹操头痛，华佗欲开颅手术，曹操疑其欲害己，下狱拷死。',
    screen: '《三国志·华佗传》：华佗因不愿长期为曹操侍疾、屡次托妻病不归，被曹操下狱处死。「开颅」之说不见于正史。',
    impact: '把「不肯当侍医」的政治事件改写成「外科手术被误解」，戏剧性大增。',
  },
  {
    id: 'd-liubei', topic: '刘备的武力', topicEn: 'Liu Bei as a Warrior', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·先主传',
    book: '刘备以仁德著称，武力平平，遇险多靠关张赵云相救。',
    screen: '《三国志·先主传》记刘备「便弓马，膂力过人」，起兵时即率众讨黄巾，是实打实的武将出身。三英战吕布虽是虚构，但刘备的武力在史书中并不弱。',
    impact: '演义为突出「仁君」形象，弱化了其武将底色。',
  },
  {
    id: 'd-jiangwei', topic: '姜维降蜀', topicEn: 'Jiang Wei Surrenders', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·姜维传',
    book: '诸葛亮首次北伐，姜维中计被围，走投无路而降。',
    screen: '《三国志·姜维传》：姜维本为魏天水郡将，诸葛亮军至，郡守疑其有异心而闭门不纳，姜维走投无路方降蜀。非「中计」，而是被自己人逼走。',
    impact: '演义把「被弃」改为「被擒」，弱化了蜀汉得姜维的偶然性。',
  },
  {
    id: 'd-xiahou', topic: '夏侯惇拔矢啖睛', topicEn: 'Xiahou Dun Eats His Eye', media: '史书',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志·夏侯惇传',
    book: '夏侯惇攻吕布中箭，拔箭带出眼珠，大呼「父精母血，不可弃也」，遂啖之，复挺枪杀敌。',
    screen: '《三国志·夏侯惇传》：「为流矢所中，伤左目。」仅记伤目，无啖睛之事。裴注引《魏略》称其被人称为「盲夏侯」，惇恶之。',
    impact: '把一个真实的伤残事件夸张为忠烈传奇，「拔矢啖睛」成为勇烈的符号。',
  },]
