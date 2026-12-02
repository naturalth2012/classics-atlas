/**
 * 剧情 / 关卡（81 难骨架） / 史源差异 / 议题。
 *
 * LEVELS：按 task-chain 范式（OS/CONTRACT-paradigm.md P1）的必需导出。
 *   本次先落 20 难骨架，余 61 难随内容批补——这条欠账登记在 OS/facts.json 的
 *   denominators 里（reachable:false + debt），由 G10 核对，不是沉默的缺口。
 */
export const PLOT = [
  {
    work: 'shidetang', name: '《西游记》百回主线', nameEn: 'Main Line, 100 Chapters', canon: ['底本'],
    beats: [
      { id: 'b01', title: '石猴出世', desc: '花果山仙石产卵，石猴目运金光射冲斗府。', era: 'prologue', characters: ['sun-wukong'], eventId: 'stone-monkey-born', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b02', title: '求道与得名', desc: '渡海至西牛贺洲，拜须菩提祖师，得名孙悟空，学七十二变与筋斗云。', era: 'prologue', characters: ['sun-wukong'], canon: ['底本'], verified: true, tier: 3 },
      { id: 'b03', title: '闹天宫', desc: '两度招安、偷桃盗丹、与十万天兵相持，终被如来压于五行山。', era: 'prologue', characters: ['sun-wukong', 'yu-huang', 'rulai'], eventId: 'havoc-heaven', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b04', title: '观音东寻取经人', desc: '如来发愿传经，观音沿途点化三徒一马。', era: 'prologue', characters: ['guanyin', 'rulai'], eventId: 'guanyin-seeks', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b05', title: '唐僧出发', desc: '水陆大会后奉旨西行，出关即遇虎穴，随从尽死。', era: 'prologue', characters: ['tang-seng', 'tang-taizong'], eventId: 'tang-departs', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b06', title: '收三徒一马', desc: '五行山、鹰愁涧、高老庄、流沙河，队伍成型。', era: 'early', characters: ['tang-seng', 'sun-wukong', 'zhu-bajie', 'sha-seng', 'bai-long-ma'], canon: ['底本'], verified: true, tier: 3 },
      { id: 'b07', title: '五庄观与白骨', desc: '人参果之劫后紧接三打白骨精，师徒信任降到最低点。', era: 'middle', characters: ['sun-wukong', 'zhen-yuanzi', 'tang-seng'], eventId: 'white-bone', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b08', title: '被逐与请回', desc: '黄袍怪一节，八戒以激将法请回孙悟空。', era: 'middle', characters: ['sun-wukong', 'zhu-bajie', 'huang-pao'], eventId: 'yellow-robe', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b09', title: '中段诸难', desc: '平顶山、乌鸡国、红孩儿、车迟国、通天河，一路以「求人」解厄。', era: 'middle', characters: ['sun-wukong', 'guanyin'], canon: ['底本'], verified: true, tier: 3 },
      { id: 'b10', title: '真假美猴王', desc: '六耳猕猴现形，天宫地府皆不能辨，如来识破。', era: 'late', characters: ['sun-wukong', 'rulai'], eventId: 'true-false-monkey', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b11', title: '火焰山', desc: '三调芭蕉扇，牛魔王一家与取经队伍的旧怨在此了结。', era: 'late', characters: ['sun-wukong', 'niu-mowang', 'tie-shan'], eventId: 'flame-mountain', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b12', title: '狮驼岭与小雷音', desc: '全书规模最大的两次围困，三魔与黄眉皆有佛门来历。', era: 'late', characters: ['sun-wukong', 'rulai'], eventId: 'lion-camel-ridge', canon: ['底本'], verified: false, tier: 3 },
      { id: 'b13', title: '灵山取经', desc: '初取无字之经，重返取有字真经；归途通天河沉经，八十一难方足。', era: 'final', characters: ['tang-seng', 'sun-wukong', 'rulai'], eventId: 'lingshan-scriptures', canon: ['底本'], verified: true, tier: 3 },
      { id: 'b14', title: '五众封职', desc: '唐僧旃檀功德佛、孙悟空斗战胜佛、八戒净坛使者、沙僧金身罗汉、白龙马八部天龙马。', era: 'final', characters: ['tang-seng', 'sun-wukong', 'zhu-bajie', 'sha-seng', 'bai-long-ma', 'rulai'], canon: ['底本'], verified: true, tier: 3 },
    ],
  },
]

/**
 * 关卡：81 难中的前 20 难骨架。
 * 每一难锚定一个回次与一个真实事件；`insight` 写「这一难想告诉你什么」。
 * ⚠ 余 61 难见 OS/facts.json 的 denominators 欠账登记（G10 核对）。
 */
export const LEVELS = [
  { id: 'lv01', order: 1, title: '金蝉遭贬', titleEn: 'The Golden Cicada Banished', avatars: ['tang-seng'], scene: '灵山，如来座前', progress: '前史', desc: '金蝉子因轻慢佛法被贬东土，转世十次。此难不在路上，在出发之前。', insight: '取经不是一次远行，而是一次早已开始的偿还。', canon: ['底本'], verified: true },
  { id: 'lv02', order: 2, title: '出胎几杀', titleEn: 'Nearly Killed at Birth', avatars: ['tang-seng'], scene: '江州，江边', progress: '第 9 回', desc: '父陈光蕊遇害，母殷温娇产子后置于木盆顺江漂流，故乳名江流儿。', insight: '主角的出身被写成一场遗弃——他不是被选中的人，是被捡回的人。', canon: ['底本'], verified: true },
  { id: 'lv03', order: 3, title: '满月抛江', titleEn: 'Cast on the River', avatars: ['tang-seng'], scene: '江州江面', progress: '第 9 回', desc: '满月即抛江，被金山寺法明和尚救养。', insight: '「难」的第一条就发生在他能作选择之前：有些苦难与德行无关。', canon: ['底本'], verified: true },
  { id: 'lv04', order: 4, title: '寻亲报冤', titleEn: 'Seeking Kin, Righting Wrong', avatars: ['tang-seng'], scene: '江州府衙', progress: '第 9 回', desc: '十八岁寻母，江边认亲，最终奏请朝廷擒贼报仇。', insight: '唐僧唯一一次亲手完成的「复仇」，用的是官法而不是神通。', canon: ['底本'], verified: true },
  { id: 'lv05', order: 5, title: '出城逢虎', titleEn: 'Tiger at the City Gate', avatars: ['tang-seng'], scene: '双叉岭', progress: '第 13 回', desc: '出关不久即遇虎，随从尽被吃掉，唐僧孤身。', insight: '刚离开秩序，立刻就失去了秩序的全部保护。', canon: ['底本'], verified: true },
  { id: 'lv06', order: 6, title: '折从落坑', titleEn: 'Falling into the Pit', avatars: ['tang-seng'], scene: '双叉岭陷坑', progress: '第 13 回', desc: '太白金星化作老叟相救，告以「前行自有神徒助」。', insight: '第一次获救来自天上——这个模式会重复八十次。', canon: ['底本'], verified: true },
  { id: 'lv07', order: 7, title: '双叉岭上', titleEn: 'On the Forked Ridge', avatars: ['tang-seng'], scene: '双叉岭', progress: '第 13 回', desc: '遇寅将军、熊山君、特处士三怪，从者被食。', insight: '妖魔第一次出场就没有「为什么」，只有「吃什么」。', canon: ['底本'], verified: false },
  { id: 'lv08', order: 8, title: '两界山头', titleEn: 'At the Two Realms Ridge', avatars: ['sun-wukong'], scene: '五行山', progress: '第 14 回', desc: '唐僧揭去六字真言帖，孙悟空破山而出。', insight: '解锁的动作由弱者完成：他没有力量，但有资格。', canon: ['底本'], verified: true },
  { id: 'lv09', order: 9, title: '陡涧换马', titleEn: 'The Horse Swapped in the Ravine', avatars: ['bai-long-ma'], scene: '鹰愁涧', progress: '第 15 回', desc: '白龙吞马，观音点化，化马为脚力。', insight: '取经队伍的第四个成员，是以「吃掉原有坐骑」的方式加入的。', canon: ['底本'], verified: true },
  { id: 'lv10', order: 10, title: '夜被火烧', titleEn: 'Burned in the Night', avatars: ['tang-seng'], scene: '观音院', progress: '第 16 回', desc: '老僧贪锦襕袈裟，夜纵火焚唐僧所居，反被烧了自己的寺。', insight: '第一场灾难的起因不是妖魔，是同行僧人的贪。', canon: ['底本'], verified: true },
  { id: 'lv11', order: 11, title: '失却袈裟', titleEn: 'The Cassock Lost', avatars: ['sun-wukong'], scene: '黑风山', progress: '第 17 回', desc: '黑风山妖王趁火夺袈裟，孙悟空求观音以「变作凌虚子」之计取回。', insight: '孙悟空第一次主动向观音借力，而不是单打。', canon: ['底本'], verified: true },
  { id: 'lv12', order: 12, title: '收降八戒', titleEn: 'Subduing Bajie', avatars: ['zhu-bajie'], scene: '高老庄', progress: '第 18–19 回', desc: '孙悟空变作高翠兰戏弄猪八戒，追至云栈洞收之。', insight: '入队方式是「被戏弄」——八戒此后一路被戏弄，但从未离队。', canon: ['底本'], verified: true },
  { id: 'lv13', order: 13, title: '黄风怪阻', titleEn: 'The Yellow Wind Demon', avatars: ['sun-wukong'], scene: '黄风岭', progress: '第 20–21 回', desc: '黄风怪三昧神风吹伤孙悟空眼目，须灵吉菩萨以定风丹制之。', insight: '第一次出现「孙悟空解决不了、必须找专门对口的神仙」的结构。', canon: ['底本'], verified: true },
  { id: 'lv14', order: 14, title: '请求灵吉', titleEn: 'Seeking Lingji', avatars: ['sun-wukong'], scene: '小须弥山', progress: '第 21 回', desc: '灵吉菩萨告以妖魔来历——灵山脚下的黄毛貂鼠。', insight: '「问来历」成了此后每一次解厄的标准第一步。', canon: ['底本'], verified: true },
  { id: 'lv15', order: 15, title: '流沙难渡', titleEn: 'The Flowing Sands', avatars: ['sha-seng'], scene: '流沙河', progress: '第 22 回', desc: '八百里流沙鹅毛不浮，沙僧项下九骷髅结船渡之。', insight: '渡河的工具是他吃掉的前九个取经人——队伍是用前任的失败搭起来的。', canon: ['底本'], verified: true },
  { id: 'lv16', order: 16, title: '收得沙僧', titleEn: 'Sha Seng Joins', avatars: ['sha-seng'], scene: '流沙河岸', progress: '第 22 回', desc: '观音预先点化，沙僧拜师得名悟净。', insight: '队伍到齐，此后全书再没有新成员。', canon: ['底本'], verified: true },
  { id: 'lv17', order: 17, title: '四圣显化', titleEn: 'The Four Sages Manifest', avatars: ['zhu-bajie'], scene: '一座庄院', progress: '第 23 回', desc: '黎山老母与三位菩萨化母女四人试探禅心，独八戒动心被吊。', insight: '第一次「难」完全由上级设计，目的不是阻碍而是考试。', canon: ['底本'], verified: true },
  { id: 'lv18', order: 18, title: '五庄观中', titleEn: 'At Five Villages', avatars: ['sun-wukong'], scene: '万寿山五庄观', progress: '第 24–26 回', desc: '偷人参果、推倒果树、遍求无解、观音以甘露救活。', insight: '全书求人链条最长的一段：三岛十洲都问遍了，答案仍在原点。', canon: ['底本'], verified: true },
  { id: 'lv19', order: 19, title: '难活人参', titleEn: 'Reviving the Ginseng Tree', avatars: ['guanyin'], scene: '五庄观', progress: '第 26 回', desc: '观音以净瓶甘露救活果树，镇元子与孙悟空结为兄弟。', insight: '「解厄者」被显式地写成一个人：观音。这一节把机制说破了。', canon: ['底本'], verified: true },
  { id: 'lv20', order: 20, title: '贬退心猿', titleEn: 'The Mind-Monkey Dismissed', avatars: ['tang-seng'], scene: '白虎岭', progress: '第 27 回', desc: '三打白骨精，唐僧写下贬书，孙悟空被逐。', insight: '全书唯一一次「队伍主动减员」。分不清真假时，被牺牲的是最有能力的那个人。', canon: ['底本'], verified: true },
]

export const DIFFERENCES = [
  {
    id: 'diff-xuanzang-edict', topic: '玄奘西行是否奉旨', topicEn: 'Was Xuanzang sent by imperial decree?',
    media: '史书', canon: ['底本', '史书'],
    book: '小说：唐太宗开水陆大会、与玄奘结拜、亲送出关，赐号三藏。',
    screen: '史实：贞观三年（一说元年）玄奘因求法心切私自出关，未获朝廷批准，归国后始受太宗礼遇。',
    impact: '这一改写改变了整个故事的因果起点：小说需要一个「奉命」的理由，史实是一个「违规」的决心。',
  },
  {
    id: 'diff-wukong-origin', topic: '孙悟空的来历', topicEn: 'Origin of Sun Wukong',
    media: '史书', canon: ['底本'],
    book: '小说：花果山仙石产卵，天生地养，无父无母。',
    screen: '史无其人。学界对原型有哈奴曼说、无支祁说等多种推测，均无定论。',
    impact: '「无来历」本身是角色设计的核心：他不在任何既有秩序里，所以既不能被收编，也不能被彻底消灭。',
  },
  {
    id: 'diff-81-exact', topic: '八十一难与回目的对应', topicEn: 'Eighty-one tribulations vs. chapters',
    media: '底本内部', canon: ['底本'],
    book: '第九十九回列出八十一难清单，但部分「难」是人际困境而非妖魔遭遇，与回目并非一一对应。',
    screen: '影视改编多按「一集一难」重排，强化了「一难一回」的印象。',
    impact: '本图鉴的「关卡」按回次与事件锚定，不声称与八十一难清单逐条等价——这条差异是数据设计的前提。',
  },
  {
    id: 'diff-cctv-tone', topic: '央视版对血腥与讽刺的弱化', topicEn: 'The 1986 series softened the satire',
    media: '影视', canon: ['底本', '影视'],
    book: '底本有大量暴力描写（吃人、剖腹、剜心）与对官场的直接讽刺。',
    screen: '1986 版以合家欢为主调，删减血腥，弱化讽刺，强化师徒情。',
    impact: '多数中文读者的第一印象来自剧集而非底本，这是「原著 vs 改编」条目里影响最大的一条。',
  },
  {
    id: 'diff-black-myth', topic: '《黑神话：悟空》与原著的叙事关系', topicEn: 'Black Myth: Wukong vs. the novel',
    media: '游戏', canon: ['游戏'],
    book: '底本结束于五众封佛，是一个闭合的结局。',
    screen: '游戏设定在取经「之后」，取经成果已被瓦解，属于基于世界观的再创作。',
    impact: '它不是改编转述，而是同人式续写。归入「游戏」层而非「续书」层，是因为它不主张接续底本的叙事权威。',
  },
  {
    id: 'diff-bajie-image', topic: '猪八戒的形象偏移', topicEn: 'The shifting image of Bajie',
    media: '影视', canon: ['底本', '影视'],
    book: '底本中的八戒好色、贪食、遇难即言散伙，是明确被讽刺的角色。',
    screen: '多数改编把他处理为喜剧配角，讽刺性被善意化。',
    impact: '这使「八戒的散伙论」在读者印象里变成笑点，而它在底本里是队伍解体的持续威胁。',
  },
]

export const THEMES = [
  {
    id: 'theme-constraint', title: '约束与自由', titleEn: 'Constraint and Freedom', canon: ['底本'],
    work: 'shidetang',
    question: '紧箍是必要的约束，还是对强者的不义？',
    summary: '全书用一件法器把「能力与秩序」的矛盾具象化：孙悟空越强，越需要被约束；而成佛之后紧箍自落，说明约束是过程而非本质。',
    sides: [
      { name: '唐僧的立场', view: '没有紧箍，队伍在第一回就散了。约束是取经得以发生的前提，不是对某个人的惩罚。' },
      { name: '孙悟空的立场', view: '他从未真正接受紧箍，只是学会了在约束下行动。成佛后紧箍自落，恰恰证明它本不属于他。' },
      { name: '观音的立场', view: '授予紧箍的是她，而她同时给了三根救命毫毛。同一个授予者，既给约束也给余地——这是全书最精细的一处设计。' },
    ],
    related: ['sun-wukong', 'tang-seng', 'guanyin', 'jinpou'],
    discussion: '如果孙悟空从一开始就不需要紧箍，取经还成立吗？反过来说，如果约束永远不会解除，成佛还值得吗？',
    verified: false,
  },
  {
    id: 'theme-background', title: '有背景与没背景', titleEn: 'Connections or None', canon: ['底本'],
    work: 'shidetang',
    question: '妖怪的结局由实力决定，还是由来历决定？',
    summary: '无来历的妖魔（白骨精、蜘蛛精）多被打死；有来历的（青牛、黄眉、狮驼三魔）多被原主带回，往往只「罚去烧火」。这条分布是本书最著名的社会性解读。',
    sides: [
      { name: '社会讽喻说', view: '这是对明代官场的直接影射：有靠山的犯事能复职，没靠山的犯事丢性命。' },
      { name: '宗教结构说', view: '神佛的坐骑与童子下界，是「考验」而非「犯罪」；被收回不等于无罪，而是归其本主处置。' },
      { name: '叙事功能说', view: '打死与收走是两种不同的收尾手法，用于调节节奏——一路全打死会单调，全收走会失重。' },
    ],
    related: ['tai-shang', 'rulai', 'huang-pao'],
    discussion: '本图鉴的关卡数据支持「有背景者存活率高」这一观察，但样本只有 20 难骨架；要真正验证，需要把 81 难全部落码后统计。这正是 G10 要求「分母可达」的现实意义。',
    verified: false,
  },
  {
    id: 'theme-process', title: '能力与过程', titleEn: 'Power vs. Process', canon: ['底本'],
    work: 'shidetang',
    question: '孙悟空一个筋斗十万八千里，为什么不能背着唐僧飞过去？',
    summary: '路程恰好等于一个筋斗的距离。这个数字上的巧合，把全书的主题说得最清楚：取经的意义在路上，不在终点。',
    sides: [
      { name: '形式必要说', view: '经不可轻传，也不可轻取。若可代取，则「求法」退化为「运输」，取经队伍的存在就没有理由。' },
      { name: '修行隐喻说', view: '心猿翻得再快，也是「心」的快；身的苦必须一步一步受。这是佛道两家共有的修行观。' },
      { name: '叙事需要说', view: '一百回的篇幅需要路程来承载。若允许代飞，全书在第一回就结束了。' },
    ],
    related: ['sun-wukong', 'tang-seng'],
    discussion: '现实里我们也在做同样的选择：明知有捷径，却常常必须走路。这是智慧，还是自我设限？',
    verified: false,
  },
]
