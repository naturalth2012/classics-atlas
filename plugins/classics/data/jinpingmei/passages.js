/**
 * 《金瓶梅》原文段落与回目锚点。
 *
 * ⚠ 诚实边界（AGENTS 边界 1 / 56）：
 *   本插件不提供全文阅读器，只做高价值锚点。2026-12-30 复核后，凡据两系通行本
 *   原文核对过的回目/短句标 verified:true；未逐字核对的标 verified:false，
 *   面板会显示「（未逐字核对）」；`verbatim: false` = 情节锚点的大意概述，
 *   明确不冒充原文。宁可少给逐字引文，也不把概述伪装成作者原话。
 */

export const PASSAGES = [
  {
    id: 'jpm-pas-01', chapter: '第一回（词话本）', order: 1,
    text: '景阳冈武松打虎，潘金莲嫌夫卖风月',
    textEn: 'Wu Song Kills the Tiger at Jingyang Ridge',
    verbatim: true, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-wu-song'], verified: true,
    note: '词话本第一回回目。从英雄打虎起笔，与绣像本从西门庆结义起笔恰成两系分野。',
  },
  {
    id: 'jpm-pas-02', chapter: '第一回（绣像本）', order: 2,
    text: '西门庆热结十兄弟，武二郎冷遇亲哥嫂',
    textEn: 'Ximen Qing Swears Brotherhood with Ten Men; Wu Song Meets His Brother and Sister-in-Law',
    verbatim: true, edition: '绣像本', canon: ['底本'], work: 'jpm-xiuxiang',
    entities: ['jpm-ximen-qing', 'jpm-wu-song', 'jpm-wu-da', 'jpm-pan-jinlian', 'jpm-ying-bojue'],
    verified: false,
    note: '绣像本第一回回目（一作「热结十弟兄」，各本异文，未与电子底本逐字核对）。「热」与「冷」二字对举，先把西门家的热闹摆在武家的寒素之前。',
  },
  {
    id: 'jpm-pas-03', chapter: '卷首', order: 3,
    text: '酒损精神破丧家，语言无状闹喧哗。疏亲慢友多由你，背义忘恩也是他。',
    textEn: 'Wine saps the spirit and ruins the house; loose tongues start brawls.',
    verbatim: true, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: [], verified: false,
    note: '「四贪词」咏酒一首。卷首先把酒色财气四笔账摆明，后文百回只是逐条兑现。未与电子底本逐字核对。',
  },
  {
    id: 'jpm-pas-04', chapter: '卷首', order: 4,
    text: '休爱绿鬓美朱颜，少贪红粉翠花钿。',
    textEn: 'Do not dote on black hair and rosy cheeks; covet less the powdered face.',
    verbatim: true, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: [], verified: false,
    note: '「四贪词」咏色首二句。全书以三女命名，却先以「休爱」「少贪」发端，反讽自在其中。未逐字核对。',
  },
  {
    id: 'jpm-pas-05', chapter: '第二回', order: 5,
    text: '三寸丁谷树皮',
    textEn: 'A three-inch lump of withered bark',
    verbatim: true, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-wu-da', 'jpm-pan-jinlian'], verified: true,
    note: '形容武大郎貌丑身矮的惯用语，承《水浒传》而来。六个字把潘金莲「嫁得不甘」的起点写定。',
  },
  {
    id: 'jpm-pas-06', chapter: '第三回', order: 6,
    text: '王婆定十件挨光计，西门庆茶房戏金莲',
    textEn: 'Granny Wang Sets Ten Steps; Ximen Qing Teases Jinlian in the Tea Shop',
    verbatim: true, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-wang-po', 'jpm-ximen-qing', 'jpm-pan-jinlian'], verified: true,
    note: '第三回回目。全书第一桩命案不是从杀意开始，而是从「十件挨光计」这样一份操作清单开始。',
  },
  {
    id: 'jpm-pas-07', chapter: '第三回', order: 7,
    text: '【情节锚点·非逐字引文】王婆向西门庆逐条陈说「挨光」十件，从借茶请吃点心、替潘金莲做衣服，到留门成事，每一件都算定人情与银两；西门庆依计而行，潘金莲一步步入局。',
    textEn: '[Plot anchor, not a verbatim quote] Granny Wang outlines ten calibrated steps.',
    verbatim: false, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-wang-po', 'jpm-ximen-qing', 'jpm-pan-jinlian'], verified: false,
    note: '大意概述，不冒充原文。「挨光」的冷酷在于它把人情拆成工序，这是本段最值得看的结构。',
  },
  {
    id: 'jpm-pas-08', chapter: '第五至六回', order: 8,
    text: '【情节锚点·非逐字引文】郓哥向武大告发奸情，武大捉奸被踢伤；王婆献计以砒霜和药，潘金莲毒杀武大，又买嘱仵作何九遮掩死状。',
    textEn: '[Plot anchor, not a verbatim quote] Wu Dalang is poisoned after a failed confrontation.',
    verbatim: false, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-yunge', 'jpm-wu-da', 'jpm-pan-jinlian', 'jpm-wang-po', 'jpm-ximen-qing'],
    verified: false,
    note: '大意概述，不冒充原文。一桩命案里经手的人越多，越没有人觉得自己是凶手。',
  },
  {
    id: 'jpm-pas-09', chapter: '第九回', order: 9,
    text: '【情节锚点·非逐字引文】武松告状不准后上狮子街大酒楼寻西门庆；皂隶李外传抢先报信，西门庆从后楼窗跳入人家后院脱身，武松把李外传摔下街心再补两脚致死，遂被问罪刺配孟州。潘金莲此时已被西门庆计娶入府，并未在灵前被杀。',
    textEn: '[Plot anchor, not a verbatim quote] Wu Song misses Ximen Qing and kills the messenger instead.',
    verbatim: false, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-wu-song', 'jpm-ximen-qing', 'jpm-pan-jinlian'],
    verified: false,
    note: '大意概述，不冒充原文。与《水浒传》「斗杀西门庆」的分岔点正在此一处扑空，也是「金莲第一次被杀」误读的来源。',
  },
  {
    id: 'jpm-pas-10', chapter: '第十一回', order: 10,
    text: '【情节锚点·非逐字引文】西门庆在丽春院花重金「梳笼」李桂姐，又认吴月娘作干娘；潘金莲在家因受冷落大闹，被西门庆责打。',
    textEn: '[Plot anchor, not a verbatim quote] Ximen Qing pays to "comb" Li Guijie.',
    verbatim: false, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-ximen-qing', 'jpm-li-guijie', 'jpm-wu-yueniang', 'jpm-pan-jinlian'],
    verified: false,
    note: '大意概述，不冒充原文。「梳笼」与「干娘」两桩名分都是用银子买来的。',
  },
  {
    id: 'jpm-pas-11', chapter: '第四十九回', order: 11,
    text: '【情节锚点·非逐字引文】西门庆于永福寺遇胡僧，得赠壮阳药；此药三十回后成为他暴亡的直接诱因。',
    textEn: '[Plot anchor, not a verbatim quote] The foreign monk at Yongfu Temple gives Ximen Qing a drug.',
    verbatim: false, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-ximen-qing'], verified: false,
    note: '大意概述，不冒充原文。全书最要紧的一件「物」，在第四十九回埋下、第七十九回收账。',
  },
  {
    id: 'jpm-pas-12', chapter: '第六十二回', order: 12,
    text: '【情节锚点·非逐字引文】官哥儿夭折后李瓶儿血崩病重，临终托付后事与银钱于吴月娘，并嘱西门庆照看；西门庆痛哭。',
    textEn: '[Plot anchor, not a verbatim quote] Li Pinger entrusts her affairs to Wu Yueniang on her deathbed.',
    verbatim: false, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-li-pinger', 'jpm-wu-yueniang', 'jpm-ximen-qing', 'jpm-guan-geer'],
    verified: false,
    note: '大意概述，不冒充原文。瓶儿带财进门、因失子而亡，是「得」与「失」扣得最紧的一段。',
  },
  {
    id: 'jpm-pas-13', chapter: '第七十九回', order: 13,
    text: '【情节锚点·非逐字引文】西门庆连日赴宴、服胡僧药，先到王六儿家行房，回府后潘金莲把剩下三丸药连酒灌下，精脱力竭，当夜暴亡，年三十三；吴月娘守着遗腹子支撑门户，应伯爵等帮闲随即各寻新主。',
    textEn: '[Plot anchor, not a verbatim quote] Ximen Qing dies at thirty-three after excess.',
    verbatim: false, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-ximen-qing', 'jpm-wang-liuer', 'jpm-pan-jinlian', 'jpm-wu-yueniang', 'jpm-ying-bojue'],
    verified: false,
    note: '大意概述，不冒充原文。主人公一死，酒肉兄弟与账房伙计立刻现出本相。',
  },
  {
    id: 'jpm-pas-14', chapter: '第一百回', order: 14,
    text: '【情节锚点·非逐字引文】金兵南下，吴月娘携孝哥儿与玳安逃难至永福寺，遇普静禅师荐拔幽魂、点化孝哥出家，西门氏血脉断绝。',
    textEn: '[Plot anchor, not a verbatim quote] Xiao Ge\'er becomes a monk at Yongfu Temple.',
    verbatim: false, edition: '词话本', canon: ['底本'], work: 'jpm-cihua',
    entities: ['jpm-xiao-geer', 'jpm-wu-yueniang', 'jpm-dai-an'], verified: false,
    note: '大意概述，不冒充原文。词话本以此结「四贪」因果；绣像本末回回目与文字详略不同，荐拔幽魂的名单仍在。',
  },
]

export default PASSAGES
