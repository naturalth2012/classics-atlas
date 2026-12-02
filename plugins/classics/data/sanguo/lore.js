/**
 * 《三国演义》地理、器物、术语、名句。
 */

export const PLACES = [
  {
    id: 'longzhong', name: '隆中', nameEn: 'Longzhong', region: '荆州', type: '山',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '诸葛亮隐居躬耕之地，三顾茅庐发生处。',
    desc: '襄阳城西二十里。刘备三顾于此，得"隆中对"。',
    characters: ['zhuge-liang', 'liu-bei'],
    works: ['maozonggang'], verified: true,
  },
  {
    id: 'chibi', name: '赤壁', nameEn: 'Red Cliffs', region: '荆州', type: '山',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '孙刘联军火攻破曹之处，三分之势的起点。',
    desc: '今湖北赤壁市西北长江南岸。',
    characters: ['zhou-yu', 'cao-cao', 'zhuge-liang'],
    works: ['maozonggang'], verified: true,
  },
  {
    id: 'wuzhang', name: '五丈原', nameEn: 'Wuzhang Plains', region: '关中', type: '原',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '诸葛亮病逝之地。',
    desc: '今陕西岐山县南，渭水南岸。诸葛亮第五次北伐屯兵于此。',
    characters: ['zhuge-liang', 'si-ma-yi'],
    works: ['maozonggang'], verified: true,
  },
  {
    id: 'baidi', name: '白帝城', nameEn: 'Baidi City', region: '益州', type: '城',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '刘备夷陵败后退守之地，托孤于此。',
    desc: '今重庆奉节。刘备于此病逝，托孤诸葛亮。',
    characters: ['liu-bei', 'zhuge-liang'],
    works: ['maozonggang'], verified: true,
  },
  {
    id: 'maicheng', name: '麦城', nameEn: 'Maicheng', region: '荆州', type: '城',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '关羽败走被擒之地。',
    desc: '今湖北当阳东南。',
    characters: ['guan-yu'],
    works: ['maozonggang'], verified: true,
  },
  {
    id: 'guandu', name: '官渡', nameEn: 'Guandu', region: '冀州', type: '地',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '曹操破袁绍之处。',
    desc: '今河南中牟东北。',
    characters: ['cao-cao', 'yuan-shao'],
    works: ['maozonggang'], verified: true,
  },
  {
    id: 'yiling', name: '夷陵', nameEn: 'Yiling', region: '荆州', type: '地',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '陆逊火烧连营、刘备大败之处。',
    desc: '今湖北宜昌东南。',
    characters: ['liu-bei', 'lu-xun'],
    works: ['maozonggang'], verified: true,
  },
  {
    id: 'huarong', name: '华容道', nameEn: 'Huarong Trail', region: '荆州', type: '道',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '曹操败退必经之路，关羽释曹之处（演义情节）。',
    desc: '今湖北监利北。史书载曹操走华容道遇泥泞，但无关羽拦截之事。',
    characters: ['cao-cao', 'guan-yu'],
    works: ['maozonggang'], verified: true,
  },
]

export const ARTIFACTS = [
  {
    id: 'green-dragon', name: '青龙偃月刀', nameEn: 'Green Dragon Crescent Blade', type: '兵器',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '关羽所用长刀，重八十二斤。',
    desc: '演义中的标志性兵器。史书仅载关羽"策马刺良于万众之中"，未言刀名。',
    owners: ['guan-yu'], works: ['maozonggang'], verified: true,
  },
  {
    id: 'zhangba-serpent', name: '丈八蛇矛', nameEn: 'Serpent Spear', type: '兵器',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '张飞所用长矛。',
    desc: '长一丈八寸，矛尖如蛇形。长坂桥上一声断喝时的标志。',
    owners: ['zhang-fei'], works: ['maozonggang'], verified: true,
  },
  {
    id: 'feather-fan', name: '羽扇', nameEn: 'Feather Fan', type: '器物',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '诸葛亮标志性持物，纶巾羽扇。',
    desc: '演义以此塑造其从容形象。史书未特载。',
    owners: ['zhuge-liang'], works: ['maozonggang'], verified: false,
  },
  {
    id: 'seven-star-sword', name: '七星宝刀', nameEn: 'Seven-Star Blade', type: '兵器',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '王允所有，曹操借以刺董卓。',
    desc: '曹操刺董不成，遂以献刀为名脱身。',
    owners: ['cao-cao'], works: ['maozonggang'], verified: true,
  },
  {
    id: 'jade-seal', name: '传国玉玺', nameEn: 'Imperial Jade Seal', type: '器物',
    canon: ['底本'], edition: '毛宗岗本',
    summary: '皇权象征，孙坚于洛阳井中得之，引发诸侯争夺。',
    desc: '孙坚得玺而招祸，其子孙策后来以此向袁术借兵。',
    owners: ['sun-quan'], works: ['maozonggang'], verified: true,
  },
]

export const GLOSSARY = [
  {
    id: 'longzhong-plan', term: '隆中对', termEn: 'Longzhong Plan', category: '战略',
    canon: ['底本'], edition: '毛宗岗本',
    definition: '诸葛亮为刘备制定的三分天下战略：先取荆州为家，再取益州成鼎足，待天下有变则两路北伐。',
    detail: '这一战略的成败在于"天下有变"——而关羽失荆州、刘备败夷陵之后，两路北伐的前提已不复存在。',
    related: ['zhuge-liang', 'liu-bei'], verified: true,
  },
  {
    id: 'jiaxu', term: '挟天子以令诸侯', termEn: 'Controlling the Emperor to Command the Lords', category: '战略',
    canon: ['底本'], edition: '毛宗岗本',
    definition: '曹操迎汉献帝都许，以天子名义号令天下。',
    detail: '荀彧为曹操定此策，是曹魏基业的设计图。',
    related: ['cao-cao', 'xun-yu'], verified: true,
  },
  {
    id: 'three-visits-term', term: '三顾茅庐', termEn: 'Three Visits', category: '典故',
    canon: ['底本'], edition: '毛宗岗本',
    definition: '刘备三次亲往隆中拜访诸葛亮，喻求贤之诚。',
    detail: '前两次不遇，第三次得见。此典成为后世"礼贤下士"的标准表述。',
    related: ['liu-bei', 'zhuge-liang'], verified: true,
  },
  {
    id: 'borrow-arrows', term: '草船借箭', termEn: 'Borrowing Arrows with Straw Boats', category: '典故',
    canon: ['底本'], edition: '毛宗岗本',
    definition: '诸葛亮以草船趁雾逼近曹营，借曹军射出的箭十万支。',
    detail: '史书无此记载，是演义为塑造诸葛亮而虚构的情节。',
    related: ['zhuge-liang', 'zhou-yu'], verified: true,
  },
  {
    id: 'empty-fort', term: '空城计', termEn: 'Empty Fort Strategy', category: '典故',
    canon: ['底本'], edition: '毛宗岗本',
    definition: '诸葛亮以空城抚琴退司马懿十五万兵。',
    detail: '裴松之注已辨其不合情理（司马懿当时不在阳平），演义采入以写"智"。',
    related: ['zhuge-liang', 'si-ma-yi'], verified: true,
  },
  {
    id: 'seven-captures', term: '七擒七纵', termEn: 'Seven Captures and Releases', category: '典故',
    canon: ['底本'], edition: '毛宗岗本',
    definition: '诸葛亮南征七次擒获孟获又七次释放，使其心服。',
    detail: '喻"攻心为上，攻城为下"。',
    related: ['zhuge-liang'], verified: false,
  },
  {
    id: 'yanyi-vs-shishu', term: '演义与史书', termEn: 'Romance vs Chronicle', category: '史源',
    canon: ['底本', '史书'], edition: '毛宗岗本 / 三国志',
    definition: '《三国演义》是小说，《三国志》是史书，二者对同一人物事件的叙述常有出入。',
    detail: '典型差异：草船借箭、空城计、三气周瑜、华容道释曹皆为演义虚构；史实中周瑜"性度恢廓"，赤壁首功在周瑜而非诸葛亮。本项目在每个实体上标注 canon，就是为了让这种差异可查。',
    related: ['zhou-yu', 'cao-cao-shi'], verified: true,
  },
]

export const QUOTES = [
  {
    id: 'q-taoyuan', text: '不求同年同月同日生，只愿同年同月同日死。', textEn: 'We ask not to be born on the same day, but to die on the same day.',
    speaker: 'liu-bei', context: '桃园三结义', work: 'maozonggang',
    canon: ['底本'], edition: '毛宗岗本', verbatim: true, verified: true,
  },
  {
    id: 'q-ningjiao', text: '宁教我负天下人，休教天下人负我。', textEn: 'I would rather betray the world than let the world betray me.',
    speaker: 'cao-cao', context: '杀吕伯奢一家后', work: 'maozonggang',
    canon: ['底本'], edition: '毛宗岗本', verbatim: true, verified: true,
  },
  {
    id: 'q-chushi', text: '鞠躬尽瘁，死而后已。', textEn: 'I will bend my back to the task until my dying day.',
    speaker: 'zhuge-liang', context: '《后出师表》', work: 'maozonggang',
    canon: ['底本'], edition: '毛宗岗本', verbatim: true, verified: true,
  },
  {
    id: 'q-jisheng', text: '既生瑜，何生亮。', textEn: 'Since Yu was born, why was Liang born too?',
    speaker: 'zhou-yu', context: '临终（演义虚构）', work: 'maozonggang',
    canon: ['底本'], edition: '毛宗岗本', verbatim: true, verified: true,
  },
  {
    id: 'q-shengzi', text: '生子当如孙仲谋。', textEn: 'A son should be like Sun Zhongmou.',
    speaker: 'cao-cao', context: '濡须口见孙权军容', work: 'maozonggang',
    canon: ['底本'], edition: '毛宗岗本', verbatim: true, verified: true,
  },
]
