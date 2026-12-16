/**
 * 西游记 · 原文段落锚点（2026-12-07 P2 新增）
 *
 * ⚠ 诚实边界：只收录高度确信的段落，按世德堂本通行文字录入。
 *   `verified: true` = 按通行本录入可用；`verified: false` = 大意可靠但字词未逐字核对。
 *   没有任何一条与电子底本做过逐字 diff（边界 1 同源）。
 */

export const PASSAGES = [
  {
    id: 'xy-p01', chapter: '第一回', order: 1,
    text: '诗曰：混沌未分天地乱，茫茫渺渺无人见。自从盘古破鸿蒙，开辟从兹清浊辨。',
    textEn: 'Before chaos divided, heaven and earth were a blur; none had seen them.',
    verbatim: true, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: [], verified: true,
    note: '全书开场诗。它先把时间拉到「盘古」，再讲一只石猴——这是把神话放进宇宙尺度的写法。',
  },
  {
    id: 'xy-p02', chapter: '第一回', order: 2,
    text: '那座山正当顶上，有一块仙石……每受天真地秀，日精月华，感之既久，遂有灵通之意。内育仙胞，一日迸裂，产一石卵，似圆球样大。因见风，化作一个石猴。',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['sun-wukong'], verified: false,
    note: '（摘引，中间有省略）孙悟空出世。注意：他是「感之既久」自然化生的，没有父母，也没有人给他取名。',
  },
  {
    id: 'xy-p03', chapter: '第一回', order: 3,
    text: '众猴拍手称扬道：「好水！好水！原来此处远通山脚之下，直接大海之波。」又道：「那一个有本事的，钻进去寻个源头出来，不伤身体者，我等即拜他为王。」',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['sun-wukong'], verified: false,
    note: '水帘洞。他当上猴王靠的不是力气，是第一个敢跳——这是全书唯一一次「纯粹靠自己」获得地位。（未逐字核对）',
  },
  {
    id: 'xy-p04', chapter: '第七回', order: 4,
    text: '常言道：「皇帝轮流做，明年到我家。」只教他搬出去，将天宫让与我，便罢了；若还不让，定要搅攘，永不清平！',
    verbatim: true, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['sun-wukong', 'yu-huang'], verified: true,
    note: '大闹天宫的核心一句。他要的不是自由，是「位置」——这个诉求和所有造反者一样具体。',
  },
  {
    id: 'xy-p05', chapter: '第七回', order: 5,
    text: '佛祖翻掌一扑，把这猴王推出西天门外，将五指化作金木水火土五座联山，唤名「五行山」，轻轻的把他压住。',
    verbatim: true, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['sun-wukong', 'rulai'], verified: true,
    note: '「轻轻的」三个字是这一段的重心。压住他的不是暴力，是一次不费力的处置。',
  },
  {
    id: 'xy-p06', chapter: '第八回', order: 6,
    text: '如来讲罢，对众言曰：「我观四大部洲，众生善恶，各方不一……我今有三藏真经，可以劝人为善。」',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['rulai', 'guanyin'], verified: false,
    note: '（摘引，中间有省略）取经项目的立项书。注意措辞：是「劝人为善」，不是「救苦救难」——这是一个传播任务。',
  },
  {
    id: 'xy-p07', chapter: '第十四回', order: 7,
    text: '三藏道：「你若不肯受，我与你念一念那话儿。」那怪道：「师父，我受了。」',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['tang-seng', 'sun-wukong'], verified: false,
    note: '（大意）紧箍咒。这段确立了取经队伍的真实结构：不是师徒，是「有把柄的人」和「握着把柄的人」。',
  },
  {
    id: 'xy-p08', chapter: '第二十七回', order: 8,
    text: '行者道：「师父，你错认了。这个女子，明明是妖精。」三藏道：「你这泼猴，又来胡说了！」',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['tang-seng', 'sun-wukong'], verified: false,
    note: '（大意）三打白骨精。全书最痛的一段：他每次都看对了，但每次都因为「看起来错」而受罚。',
  },
  {
    id: 'xy-p09', chapter: '第二十七回', order: 9,
    text: '行者道：「师父，我回去便也罢了，只是不曾报得你的恩哩。」',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['tang-seng', 'sun-wukong'], verified: false,
    note: '被逐时他说的是「恩没报完」，不是「你冤枉我」。这一句把整段的性质变了。（未逐字核对）',
  },
  {
    id: 'xy-p10', chapter: '第五十七回', order: 10,
    text: '假行者道：「师父，你且坐，待我寻些斋来你吃。」',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['tang-seng', 'sun-wukong'], verified: false,
    note: '（大意）真假美猴王。两个孙悟空都自称要伺候师父——这说明「想回去」这件事本身是可以被伪造的。',
  },
  {
    id: 'xy-p11', chapter: '第五十九回', order: 11,
    text: '行者道：「嫂嫂，我老孙一向西来，未曾伤生造孽，你怎么把我当贼看？」',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['sun-wukong', 'tie-shan'], verified: false,
    note: '（大意）三借芭蕉扇。他去借东西，先要辩白自己不是坏人——取经路上他一直在自证。',
  },
  {
    id: 'xy-p12', chapter: '第九十八回', order: 12,
    text: '阿傩、伽叶引唐僧看遍经名，对唐僧道：「圣僧东土到此，有些甚么人事送我们？快拿出来，好传经与你去。」',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['tang-seng', 'rulai'], verified: false,
    note: '索要「人事」。全书最尖锐的一笔：连灵山传经也要打点，而且如来还说「经不可轻传」。（未逐字核对）',
  },
  {
    id: 'xy-p13', chapter: '第九十八回', order: 13,
    text: '如来道：「经不可轻传，亦不可以空取。」',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['rulai'], verified: false,
    note: '如来为索贿辩护的一句话。它是全书对「神圣」最不留情的一次处理。（未逐字核对）',
  },
  {
    id: 'xy-p14', chapter: '第一百回', order: 14,
    text: '孙悟空，汝因大闹天宫，吾以甚深法力，压在五行山下，幸天灾满足，归于释教，且喜汝隐恶扬善，在途中炼魔降怪有功，全终全始，加升大职正果，汝为斗战胜佛。',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: ['sun-wukong', 'rulai'], verified: false,
    note: '封佛。他得到的不是自由，是一个编制——与第七回要的「位置」达成了，但方式完全不同。（未逐字核对）',
  },
  {
    id: 'xy-p15', chapter: '第九十八回', order: 15,
    text: '盖天地之数，有十二万九千六百岁为一元。',
    verbatim: false, edition: '世德堂本', canon: ['底本'], work: 'shidetang',
    entities: [], verified: false,
    note: '开篇第一句的数术框架。吴承恩先给了一个宇宙周期，再让一只猴子跳出来——这个尺度对比本身就是全书的态度。（未逐字核对）',
  },
]
