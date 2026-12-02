/**
 * 地点 / 宝物 / 术语 / 名句。
 *
 * 名句口径：底本为公有领域（吴承恩逝世于 1582 年，远超保护期），
 * 因此可以逐字直引；但**标点**取通行整理本，故 `edition` 标注所据，
 * 且 `verbatim: true` 只表示「文字与通行本一致」，不表示「标点亦为原始刊本」。
 */
export const PLACES = [
  {
    id: 'huaguo-shan', name: '花果山', nameEn: 'Mount Huaguo', region: '东胜神洲傲来国',
    type: '仙山', faction: 'pilgrim', canon: ['底本'], edition: '世德堂本',
    summary: '十洲之祖脉，三岛之来龙，孙悟空的出生地与旧部所在。',
    desc: '山顶一块仙石产卵化猴。山中有水帘洞，洞天福地，自成一方。孙悟空两次离山（求道、闹天宫）两次归山，最终封佛后未再回。',
    characters: ['sun-wukong'], works: ['shidetang'], verified: true,
  },
  {
    id: 'shuilian-dong', name: '水帘洞', nameEn: 'Water Curtain Cave', region: '花果山',
    type: '洞府', faction: 'pilgrim', canon: ['底本'], edition: '世德堂本',
    summary: '花果山瀑布之后的天成洞府，石猴因敢入而得王位。',
    desc: '「一派白虹起，千寻雪浪飞」。石猴率先跃入，发现内有石窝、石灶、石碗，是天造地设的家当，众猴遂拜为美猴王。',
    characters: ['sun-wukong'], works: ['shidetang'], verified: true,
  },
  {
    id: 'wuxing-shan', name: '五行山', nameEn: 'Five Elements Mountain', region: '南赡部洲界',
    type: '山镇', faction: 'buddha', canon: ['底本'], edition: '世德堂本',
    summary: '如来手掌所化，压孙悟空五百年的山。',
    desc: '由金、木、水、火、土五座联山组成，山顶贴六字真言帖「唵嘛呢叭咪吽」。唐僧揭帖后山裂猴出。',
    characters: ['sun-wukong', 'tang-seng', 'rulai'], works: ['shidetang'], verified: true,
  },
  {
    id: 'liusha-he', name: '流沙河', nameEn: 'Flowing Sands River', region: '西牛贺洲界',
    type: '大河', faction: 'pilgrim', canon: ['底本'], edition: '世德堂本',
    summary: '八百里流沙，鹅毛不浮，沙僧据此为妖。',
    desc: '沙僧项下九个骷髅，是取经人前九世的头骨。九骷髅结作法船，方渡唐僧。',
    characters: ['sha-seng', 'tang-seng'], works: ['shidetang'], verified: true,
  },
  {
    id: 'gaolao-zhuang', name: '高老庄', nameEn: 'Gao Village', region: '乌斯藏国',
    type: '庄院', faction: 'mortal', canon: ['底本'], edition: '世德堂本',
    summary: '猪八戒入队之地。',
    desc: '高太公招猪八戒为婿，后因其现出本相而请法师驱之。孙悟空变作高翠兰，是全书最著名的一场戏弄。',
    characters: ['zhu-bajie', 'gao-cuilan', 'sun-wukong'], works: ['shidetang'], verified: true,
  },
  {
    id: 'wuzhuang-guan', name: '五庄观', nameEn: 'Five Villages Monastery', region: '万寿山',
    type: '道观', faction: 'taoist', canon: ['底本'], edition: '世德堂本',
    summary: '镇元子的道场，人参果树所在。',
    desc: '人参果三千年一开花、三千年一结果、三千年一成熟，一万年只结三十个。果树被推倒后，观音以甘露救活。',
    characters: ['zhen-yuanzi', 'sun-wukong', 'guanyin'], works: ['shidetang'], verified: true,
  },
  {
    id: 'huoyun-dong', name: '火云洞', nameEn: 'Fire Cloud Cave', region: '号山',
    type: '妖洞', faction: 'demon', canon: ['底本'], edition: '世德堂本',
    summary: '红孩儿的洞府，「三昧真火」的出处。',
    desc: '红孩儿在此自号圣婴大王，以三昧真火困住孙悟空。凡水不能灭，龙王降雨反助其势。',
    characters: ['hong-haier', 'sun-wukong'], works: ['shidetang'], verified: true,
  },
  {
    id: 'huoyan-shan', name: '火焰山', nameEn: 'Flaming Mountain', region: '西牛贺洲',
    type: '火山', faction: 'demon', canon: ['底本'], edition: '世德堂本',
    summary: '八百里烈焰，芭蕉扇一节的发生地。',
    desc: '火焰起处，寸草不生。本地人说此火是孙悟空当年蹬倒八卦炉时落下的几块砖所致——因果在此处闭合。',
    characters: ['sun-wukong', 'niu-mowang', 'tie-shan'], works: ['shidetang'], verified: true,
  },
  {
    id: 'shituo-ling', name: '狮驼岭', nameEn: 'Lion Camel Ridge', region: '西牛贺洲',
    type: '妖山', faction: 'demon', canon: ['底本'], edition: '世德堂本',
    summary: '青狮、白象、大鹏三魔盘踞，全书规模最大的一次围困。',
    desc: '「骷髅若岭，骸骨如林」。三魔与佛门皆有渊源，最终分别由文殊、普贤、如来收伏。',
    characters: ['sun-wukong', 'rulai'], works: ['shidetang'], verified: false,
  },
  {
    id: 'lingshan', name: '灵山', nameEn: 'Lingshan', region: '西牛贺洲',
    type: '佛地', faction: 'buddha', canon: ['底本'], edition: '世德堂本',
    summary: '如来道场，取经的终点。',
    desc: '雷音寺所在。初次所取为无字之经，重返方得有字真经五千零四十八卷。',
    characters: ['rulai', 'guanyin', 'tang-seng'], works: ['shidetang'], verified: true,
  },
  {
    id: 'tongtian-he', name: '通天河', nameEn: 'Tongtian River', region: '车迟国',
    type: '大河', faction: 'mortal', canon: ['底本'], edition: '世德堂本',
    summary: '灵感大王（金鱼精）据此，也是归途沉经之处。',
    desc: '取经归途，老鼋驮众过河，因唐僧未践代为问寿之诺而沉水，经卷湿损——第八十一难由此凑足。',
    characters: ['tang-seng', 'sun-wukong'], works: ['shidetang'], verified: false,
  },
]

export const ARTIFACTS = [
  {
    id: 'ruyi-jingu-bang', name: '如意金箍棒', nameEn: 'Ruyi Jingu Bang', type: '兵器',
    canon: ['底本'], edition: '世德堂本',
    summary: '定海神针，重一万三千五百斤，可随意变化长短。',
    desc: '原为东海龙宫定海神针铁，两头金箍，中间乌铁。孙悟空取其作兵器，平时收作绣花针藏于耳内。',
    owners: ['sun-wukong'], works: ['shidetang'], verified: true,
  },
  {
    id: 'jiuchi-dingpa', name: '九齿钉耙', nameEn: 'Nine-Toothed Rake', type: '兵器',
    canon: ['底本'], edition: '世德堂本',
    summary: '上宝沁金耙，太上老君亲手所铸，猪八戒的兵器。',
    desc: '重五千零四十八斤。名字里就有来处：太上老君以神冰铁亲自锤炼，五方五帝、六丁六甲助力。',
    owners: ['zhu-bajie'], works: ['shidetang'], verified: true,
  },
  {
    id: 'jiangmo-baochan', name: '降妖宝杖', nameEn: 'Demon-Subduing Staff', type: '兵器',
    canon: ['底本'], edition: '世德堂本',
    summary: '沙僧的兵器，原为月宫梭罗仙木所制。',
    desc: '鲁班以吴刚伐下的梭罗仙木所造，内里一条金趁心，外边万道珠丝玠。',
    owners: ['sha-seng'], works: ['shidetang'], verified: false,
  },
  {
    id: 'jinlan-jiasa', name: '锦襕袈裟', nameEn: 'Brocade Cassock', type: '法衣',
    canon: ['底本'], edition: '世德堂本',
    summary: '观音所赐，佛门至宝，观音院一节引来偷盗之祸。',
    desc: '「龙披一缕，免大鹏吞噬之灾；鹤挂一丝，得超凡入圣之妙」。观音院老僧见而起贪，黑风山妖王乘乱夺之。',
    owners: ['tang-seng', 'guanyin'], works: ['shidetang'], verified: true,
  },
  {
    id: 'jiuhuan-xizhang', name: '九环锡杖', nameEn: 'Nine-Ring Staff', type: '法器',
    canon: ['底本'], edition: '世德堂本',
    summary: '观音所赐，与锦襕袈裟并赐。',
    desc: '「铜镶铁造九连环，九节仙藤永驻颜」。小说中并未赋予它战斗功能，其意义在身份——它是「奉旨取经」的凭证。',
    owners: ['tang-seng', 'guanyin'], works: ['shidetang'], verified: true,
  },
  {
    id: 'bajiao-shan', name: '芭蕉扇', nameEn: 'Plantain Fan', type: '法宝',
    canon: ['底本'], edition: '世德堂本',
    summary: '铁扇公主所持，一扇熄火、二扇生风、三扇下雨。',
    desc: '火焰山一节的核心。孙悟空三调方得真扇，且需知晓「缩」的咒语方能收小。',
    owners: ['tie-shan'], works: ['shidetang'], verified: true,
  },
  {
    id: 'jingang-zhuo', name: '金刚琢', nameEn: 'Diamond Snare', type: '法宝',
    canon: ['底本'], edition: '世德堂本',
    summary: '太上老君之物，能套诸般兵器，青牛精据此为难取经队伍。',
    desc: '形如一个白森森的圈子，水火不侵，能套万物。金兜山一节，孙悟空请来的天兵兵器尽被套去。',
    owners: ['tai-shang'], works: ['shidetang'], verified: true,
  },
  {
    id: 'jinrao', name: '金铙', nameEn: 'Golden Cymbal', type: '法宝',
    canon: ['底本'], edition: '世德堂本',
    summary: '黄眉怪之物，扣住孙悟空，须弥勒亲至方解。',
    desc: '小雷音寺一节。孙悟空被困铙中，以毫毛变钻欲破而不得，最终由亢金龙以角钻入救出。',
    owners: [], works: ['shidetang'], verified: false,
  },
  {
    id: 'renshen-guo', name: '人参果', nameEn: 'Ginseng Fruit', type: '灵物',
    canon: ['底本'], edition: '世德堂本',
    summary: '五庄观灵根所结，形如三朝未满的婴孩。',
    desc: '三千年一开花、三千年一结果、三千年一成熟，一万年只结三十个。闻一闻活三百六十岁，吃一个活四万七千年。遇金而落，遇木而枯，遇水而化。',
    owners: ['zhen-yuanzi'], works: ['shidetang'], verified: true,
  },
  {
    id: 'jinpou', name: '紧箍', nameEn: 'Golden Headband', type: '法器',
    canon: ['底本'], edition: '世德堂本',
    summary: '观音授唐僧以制孙悟空，成佛后自落。',
    desc: '「这宝贝原是我佛如来赐我往东土寻取经人的」。戴上后以紧箍咒收紧，是全书「约束」主题的最具体载体。',
    owners: ['sun-wukong', 'tang-seng', 'guanyin'], works: ['shidetang'], verified: true,
  },
]

export const GLOSSARY = [
  {
    id: 'basics-eighty-one', term: '八十一难', termEn: 'Eighty-One Tribulations', category: '结构',
    canon: ['底本'], edition: '世德堂本',
    definition: '取经全程须历的劫难总数，凑足方可成佛。',
    detail: '回末有「九九八十一难」的清单，与回目并非一一对应。全书实际的妖魔遭遇少于 81，部分「难」是人际困境（如女儿国、灭法国）。这个数字的意义在仪式性，不在计数精确。',
    related: ['tang-seng'], verified: true,
  },
  {
    id: 'basics-jindou-yun', term: '筋斗云', termEn: 'Somersault Cloud', category: '法力',
    canon: ['底本'], edition: '世德堂本',
    definition: '孙悟空所学的腾云之法，一翻十万八千里。',
    detail: '须菩提祖师所授。十万八千里恰好等于取经路程，这个巧合被反复解读为「能力不能替代过程」——他翻得过去，但唐僧必须走过去。',
    related: ['sun-wukong'], verified: true,
  },
  {
    id: 'basics-72-bian', term: '七十二变', termEn: 'Seventy-Two Transformations', category: '法力',
    canon: ['底本'], edition: '世德堂本',
    definition: '地煞数变化，孙悟空所习。',
    detail: '与猪八戒的三十六变（天罡数）相对。变化之术在书中有明确限制：变人物时尾巴不好处理，变器物时体积受限——这些限制常成为情节的转折点。',
    related: ['sun-wukong', 'zhu-bajie'], verified: true,
  },
  {
    id: 'basics-you-background', term: '有背景的妖怪', termEn: 'Demons with Connections', category: '解读',
    canon: ['底本'], edition: '世德堂本',
    definition: '指那些本为神佛座下童子、坐骑或部属，被收伏而非打死的妖魔。',
    detail: '这是《西游记》最著名的社会性解读：无来历的妖魔（白骨精、蜘蛛精）多被打死，有来历的（青牛、黄眉、狮驼三魔）多被原主带回。小说本身并未作此议论，但数据的分布支持这一观察——可用本图鉴的「关卡」数据自行统计。',
    related: ['tai-shang', 'rulai'], verified: false,
  },
  {
    id: 'basics-zhenyan', term: '六字真言', termEn: 'Six-Syllable Mantra', category: '佛门',
    canon: ['底本'], edition: '世德堂本',
    definition: '「唵嘛呢叭咪吽」，贴于五行山顶以镇孙悟空。',
    detail: '观音所言六字真言。唐僧揭帖时「只闻得一声响亮，真个是地裂山崩」。',
    related: ['sun-wukong', 'guanyin'], verified: true,
  },
  {
    id: 'basics-wu-xing', term: '五行', termEn: 'Five Elements', category: '义理',
    canon: ['底本'], edition: '世德堂本',
    definition: '金木水火土，全书回目与情节编排的结构性依据。',
    detail: '回目中大量出现五行字眼（如「五行山下定心猿」）。有研究者认为百回本的回目编排本身按五行生克推进，此说可讨论，本图鉴不强行断言。',
    related: [], verified: false,
  },
  {
    id: 'basics-xinyuan', term: '心猿', termEn: 'Mind-Monkey', category: '义理',
    canon: ['底本'], edition: '世德堂本',
    definition: '对孙悟空的别称，出自「心猿意马」之说。',
    detail: '「心猿」是佛道两家共用的修行术语，指难以制伏的心念。回目中「定心猿」「心猿归正」等语，把这个角色同时读作一个人物与一种心性。',
    related: ['sun-wukong'], verified: true,
  },
  {
    id: 'basics-yima', term: '意马', termEn: 'Will-Horse', category: '义理',
    canon: ['底本'], edition: '世德堂本',
    definition: '与「心猿」并称，对应白龙马。',
    detail: '「心猿牢锁」「意马收缰」。五众的构成因此可以被读作一套修行隐喻：心（猴）、欲（猪）、性（沙）、意（马）、身（僧）。这是解读，不是小说的明言。',
    related: ['bai-long-ma', 'sun-wukong'], verified: false,
  },
]

export const QUOTES = [
  {
    id: 'q-wo-qu', text: '皇帝轮流做，明年到我家。', textEn: 'The throne rotates — next year it comes to my house.',
    speaker: 'sun-wukong', context: '第七回，孙悟空对玉帝的诘问，全书最具颠覆性的一句',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: true, verified: true,
  },
  {
    id: 'q-bu-fu', text: '俺老孙五百年前大闹天宫……', textEn: 'Five hundred years ago, old Sun made havoc in Heaven…',
    speaker: 'sun-wukong', context: '孙悟空自报家门时的惯用语，反复出现',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: false, verified: false,
  },
  {
    id: 'q-shi-fu', text: '师父，莫怕，有俺老孙在此。', textEn: 'Master, fear not — old Sun is here.',
    speaker: 'sun-wukong', context: '孙悟空在危难时的固定表态，概其言而非逐字',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: false, verified: false,
  },
  {
    id: 'q-san-da', text: '心生，种种魔生；心灭，种种魔灭。', textEn: 'When the mind arises, all demons arise; when the mind ceases, all demons cease.',
    speaker: 'narrator', context: '第十三回，全书最直接的一句义理表白',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: true, verified: true,
  },
  {
    id: 'q-lu-shang', text: '路在脚下。', textEn: 'The road is under your feet.',
    speaker: 'tang-seng', context: '唐僧被问「几时到得西天」时的回答，概括其态度',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: false, verified: false,
  },
  {
    id: 'q-9x9', text: '九九归真，八十一难。', textEn: 'Nine times nine returns to truth: eighty-one tribulations.',
    speaker: 'narrator', context: '第九十九回，难数不足而补之',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: false, verified: false,
  },
  {
    id: 'q-wuzi', text: '无字之经，也是真经。', textEn: 'Scriptures without words are scriptures all the same.',
    speaker: 'rulai', context: '第九十八回，初次所取无字经时如来的说法，大意概括',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: false, verified: false,
  },
  {
    id: 'q-bajie-chisan', text: '你回你的流沙河，我回我的高老庄。', textEn: 'You go back to the Flowing Sands, I go back to Gao Village.',
    speaker: 'zhu-bajie', context: '八戒在遇难时的散伙论，全书反复出现的心态',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: false, verified: false,
  },
  {
    id: 'q-baihua', text: '老师父，你自去取经，莫误了我夫妻。', textEn: 'Master, go fetch your scriptures; do not ruin my marriage.',
    speaker: 'huang-pao', context: '第三十回，黄袍怪对唐僧语，大意',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: false, verified: false,
  },
  {
    id: 'q-jinlan', text: '这袈裟，龙披一缕，免大鹏吞噬之灾。', textEn: 'One thread of this cassock saves a dragon from the great Peng\'s maw.',
    speaker: 'guanyin', context: '第十二回，观音说锦襕袈裟之妙',
    work: 'shidetang', canon: ['底本'], edition: '世德堂本', verbatim: true, verified: true,
  },
]
