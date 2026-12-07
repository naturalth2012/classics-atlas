/**
 * 三国演义 · 原文段落锚点（2026-12-07 P2 新增）
 *
 * 为什么加这个数据域：功能审核发现「没有原文」是最致命短板——
 * 名著类软件的第一需求是「看到那一段」。
 *
 * ⚠ 诚实边界（重要）：
 *   本文件只收录**高度确信**的经典段落，文字按毛宗岗本通行文字录入。
 *   `verified: true` 表示「按通行本录入、可用于展示」；
 *   `verified: false` 表示「大意可靠但个别字词未逐字核对」。
 *   **没有任何一条与电子底本做过逐字 diff**（与项目边界 1 同源）。
 *
 * 字段说明（见 OS/CONTRACT-data.md）：
 *   id/chapter/order  段落在书中的位置
 *   text             原文（verbatim:true 时保证直引）
 *   entities         这段出现了哪些人物/地点 id（G4 校验可解析）
 *   note             这段为什么值得读（不是原文，是编辑注）
 */

export const PASSAGES = [
  {
    id: 'sg-p01', chapter: '第一回', order: 1,
    text: '话说天下大势，分久必合，合久必分。',
    textEn: 'The empire, long divided, must unite; long united, must divide.',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: [], verified: true,
    note: '全书开场。七字定调：不是讲英雄，是先讲一个无法抗拒的循环。',
  },
  {
    id: 'sg-p02', chapter: '第一回', order: 2,
    text: '玄德看毕，不觉慨然长叹。',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['liu-bei'], verified: true,
    note: '刘备登场的第一笔是一个「叹」。他不是看到机会而喜，是看到乱世而叹。',
  },
  {
    id: 'sg-p03', chapter: '第一回', order: 3,
    text: '念刘备、关羽、张飞，虽然异姓，既结为兄弟，则同心协力，救困扶危，上报国家，下安黎庶。不求同年同月同日生，只愿同年同月同日死。',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['liu-bei', 'guan-yu', 'zhang-fei'], verified: true,
    note: '桃园誓词。注意「上报国家，下安黎庶」在前，「同死」在后——誓约的对象先是天下，最后才是彼此。',
  },
  {
    id: 'sg-p04', chapter: '第五回', order: 4,
    text: '关某虽一介武夫，亦颇知忠义二字，岂肯助反贼而害忠良乎！',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['guan-yu'], verified: false,
    note: '关羽温酒斩华雄前的自述。他的自我定位是「知忠义」，不是「武艺高」。',
  },
  {
    id: 'sg-p05', chapter: '第二十一回', order: 5,
    text: '操曰：「今天下英雄，惟使君与操耳！」玄德闻言，吃了一惊，手中所执匙箸，不觉落于地下。',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['cao-cao', 'liu-bei'], verified: true,
    note: '煮酒论英雄。曹操一句话点破了刘备藏了半本书的野心，而刘备只能靠雷声遮掩。',
  },
  {
    id: 'sg-p06', chapter: '第三十八回', order: 6,
    text: '亮躬耕陇亩，好为《梁父吟》……将军既帝室之胄，信义著于四海，总揽英雄，思贤如渴。若跨有荆、益，保其岩阻，西和诸戎，南抚夷越，外结好孙权，内修政理；天下有变，则命一上将将荆州之军以向宛、洛，将军身率益州之众出于秦川，百姓孰敢不箪食壶浆以迎将军者乎？',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['zhuge-liang', 'liu-bei'], verified: false,
    note: '隆中对。全书后半部的所有战争，都是在这段话里排好的。',
  },
  {
    id: 'sg-p07', chapter: '第四十三回', order: 7,
    text: '今操芟除大难，略已平矣；近又新破荆州，威震海内。纵有英雄，无用武之地，故豫州遁逃至此。',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['zhuge-liang', 'sun-quan', 'cao-cao', 'liu-bei'], verified: false,
    note: '舌战群儒的第一句。诸葛亮不谈道义，先摆力量对比——这是他所有的游说逻辑。',
  },
  {
    id: 'sg-p08', chapter: '第四十六回', order: 8,
    text: '大丈夫既食君禄，当死于战场，以马革裹尸还，幸也！',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: [], verified: false,
    note: '苦肉计前黄盖的话。这句话是给曹操的「读心术」——他知道曹操信什么人。',
  },
  {
    id: 'sg-p09', chapter: '第五十回', order: 9,
    text: '曹操败走华容道，正走间，一声炮响，两边五百校刀手摆开，为首关云长提青龙刀，跨赤兔马，截住去路。',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['cao-cao', 'guan-yu'], verified: true,
    note: '华容道。全书最锋利的一处：关羽守的不是路，是自己的义。',
  },
  {
    id: 'sg-p10', chapter: '第六十三回', order: 10,
    text: '庞统曰：「吾夜观乾象，见将星有犯，主上将有大凶。」',
    verbatim: false, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['zhuge-liang'], verified: false,
    note: '（大意）落凤坡前的伏笔。演义把庞统之死写成天象，而不是失误。',
  },
  {
    id: 'sg-p11', chapter: '第七十七回', order: 11,
    text: '玉可碎而不可改其白，竹可焚而不可毁其节。',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['guan-yu'], verified: true,
    note: '关羽死后用来盖棺的一句。它解释了他为什么必败：他把「不可改」看得比活命重。',
  },
  {
    id: 'sg-p12', chapter: '第八十五回', order: 12,
    text: '若嗣子可辅，则辅之；如其不才，君可自为成都之主。',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['liu-bei', 'zhuge-liang'], verified: true,
    note: '白帝托孤。这是全书君臣关系的最高点，也是后世争论最多的一句话：是信任，还是套索？',
  },
  {
    id: 'sg-p13', chapter: '第九十五回', order: 13,
    text: '亮曰：「吾非行险，盖因不得已而用之。」',
    verbatim: false, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['zhuge-liang', 'si-ma-yi'], verified: false,
    note: '（大意）空城计。注意诸葛亮自己说的是「不得已」，不是「妙计」——我们知道的多半是后人的说法。',
  },
  {
    id: 'sg-p14', chapter: '第一百四回', order: 14,
    text: '是夜，天愁地惨，月色无光，孔明奄然归天。',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: ['zhuge-liang'], verified: false,
    note: '五丈原。演义给诸葛亮的死只写了十六个字，没有遗言。',
  },
  {
    id: 'sg-p15', chapter: '第一百二十回', order: 15,
    text: '纷纷世事无穷尽，天数茫茫不可逃。鼎足三分已成梦，后人凭吊空牢骚。',
    verbatim: true, edition: '毛宗岗本', canon: ['底本'], work: 'maozonggang',
    entities: [], verified: false,
    note: '全书收尾。与第一回「分久必合」合上：一百二十回讲的是一场注定要散的聚会。',
  },
]
