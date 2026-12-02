/**
 * 时间线：取经进程按「回」推进。
 *
 * 说明：《西游记》没有严格的纪年（书中偶有「贞观十三年」等字样，但与回目进度不完全一致），
 * 所以这里用「回次」作轴，而不是编造年份。这是与三体（有明确纪元）不同的地方。
 */
export const ERAS = [
  { id: 'prologue', name: '前传', nameEn: 'Prologue', range: '第 1–12 回', desc: '石猴出世、闹天宫、被压五行山、观音东寻取经人、唐僧出身与出发', order: 1, canon: ['底本'] },
  { id: 'early', name: '西行初程', nameEn: 'Early Journey', range: '第 13–22 回', desc: '收服三徒一马，观音院、黑风山、高老庄、黄风岭', order: 2, canon: ['底本'] },
  { id: 'middle', name: '中途诸难', nameEn: 'Middle Trials', range: '第 23–49 回', desc: '五庄观、白骨、宝象国、平顶山、乌鸡国、红孩儿、车迟国、通天河', order: 3, canon: ['底本'] },
  { id: 'late', name: '后段诸难', nameEn: 'Later Trials', range: '第 50–79 回', desc: '金兜山、女儿国、真假美猴王、火焰山、小雷音、盘丝洞、狮驼岭、比丘国', order: 4, canon: ['底本'] },
  { id: 'final', name: '尾声', nameEn: 'Finale', range: '第 80–100 回', desc: '无底洞、灭法国、玉华州、天竺国、铜台府、灵山取经与封职', order: 5, canon: ['底本'] },
]

export const EVENTS = [
  {
    id: 'stone-monkey-born', era: 'prologue', year: '第 1 回', order: 1,
    title: '花果山仙石产卵，石猴出世', canon: ['底本'], edition: '世德堂本',
    desc: '东胜神洲花果山顶一块仙石，受天真地秀、日精月华，内育仙胞，一日迸裂产一石卵，见风化作石猴。目运两道金光，射冲斗府。',
    characters: ['sun-wukong'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'havoc-heaven', era: 'prologue', year: '第 4–7 回', order: 2,
    title: '两度招安与大雨天宫', canon: ['底本'], edition: '世德堂本',
    desc: '先封弼马温，再封齐天大圣虚职。偷蟠桃、盗金丹、闹瑶池，天庭倾力不能制，最终请如来救驾。',
    characters: ['sun-wukong', 'yu-huang', 'tai-shang', 'rulai'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'five-elements-mountain', era: 'prologue', year: '第 7 回', order: 3,
    title: '压五行山五百年', canon: ['底本'], edition: '世德堂本',
    desc: '如来以手掌化五行山压之，贴上六字真言帖。饥食铁丸，渴饮铜汁，历五百年。',
    characters: ['sun-wukong', 'rulai'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'guanyin-seeks', era: 'prologue', year: '第 8 回', order: 4,
    title: '观音奉佛旨东寻取经人', canon: ['底本'], edition: '世德堂本',
    desc: '如来言南赡部洲多贪多杀，需真经劝善。观音携锦襕袈裟、九环锡杖东行，沿途点化三徒一马。',
    characters: ['guanyin', 'rulai'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'tang-departs', era: 'prologue', year: '第 12–13 回', order: 5,
    title: '唐僧奉旨西行', canon: ['底本'], edition: '世德堂本',
    desc: '唐太宗开水陆大会，玄奘登坛说法，观音现身指点大乘佛法，太宗与之结拜，赐号三藏，送出关外。',
    characters: ['tang-seng', 'tang-taizong', 'guanyin'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'wukong-freed', era: 'early', year: '第 14 回', order: 6,
    title: '五行山收孙悟空', canon: ['底本'], edition: '世德堂本',
    desc: '唐僧行至五行山，揭去六字真言帖，孙悟空破山而出，拜为徒弟。观音预置的紧箍随之戴上。',
    characters: ['tang-seng', 'sun-wukong'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'bajie-joins', era: 'early', year: '第 18–19 回', order: 7,
    title: '高老庄收猪八戒', canon: ['底本'], edition: '世德堂本',
    desc: '孙悟空变作高翠兰模样戏弄猪八戒，追至云栈洞，八戒拜师，得名悟能。',
    characters: ['tang-seng', 'sun-wukong', 'zhu-bajie', 'gao-cuilan'], works: ['shidetang'], importance: 2, verified: true,
  },
  {
    id: 'shaseng-joins', era: 'early', year: '第 22 回', order: 8,
    title: '流沙河收沙僧', canon: ['底本'], edition: '世德堂本',
    desc: '流沙河八百里，鹅毛不浮。沙僧项下九个骷髅化船，渡唐僧过河，拜师得名悟净。',
    characters: ['tang-seng', 'sun-wukong', 'zhu-bajie', 'sha-seng'], works: ['shidetang'], importance: 2, verified: true,
  },
  {
    id: 'ginseng-fruit', era: 'middle', year: '第 24–26 回', order: 9,
    title: '五庄观人参果', canon: ['底本'], edition: '世德堂本',
    desc: '孙悟空偷打人参果，推倒果树。遍求三岛十洲无解，最终观音以甘露救活，镇元子与孙悟空结为兄弟。',
    characters: ['sun-wukong', 'zhen-yuanzi', 'guanyin'], works: ['shidetang'], importance: 2, verified: true,
  },
  {
    id: 'white-bone', era: 'middle', year: '第 27 回', order: 10,
    title: '三打白骨精', canon: ['底本'], edition: '世德堂本',
    desc: '白骨夫人三度化形，孙悟空三度打杀。唐僧以「行凶」逐之，写贬书断绝师徒。这一节是全书师徒信任的最低点。',
    characters: ['tang-seng', 'sun-wukong', 'zhu-bajie'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'yellow-robe', era: 'middle', year: '第 28–31 回', order: 11,
    title: '黄袍怪与宝象国', canon: ['底本'], edition: '世德堂本',
    desc: '孙悟空被逐后，唐僧遭黄袍怪所擒。八戒以激将法请回孙悟空。妖魔本相为奎木狼，仅「罚去烧火」。',
    characters: ['tang-seng', 'sun-wukong', 'zhu-bajie', 'huang-pao', 'baihua-xiu'], works: ['shidetang'], importance: 2, verified: true,
  },
  {
    id: 'red-boy', era: 'middle', year: '第 40–42 回', order: 12,
    title: '红孩儿与三昧真火', canon: ['底本'], edition: '世德堂本',
    desc: '火云洞圣婴大王三昧真火，凡水不能灭。孙悟空求龙王降雨反助火势。观音以天罡刀化莲台收之，为善财童子。',
    characters: ['sun-wukong', 'hong-haier', 'guanyin'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'true-false-monkey', era: 'late', year: '第 57–58 回', order: 13,
    title: '真假美猴王', canon: ['底本'], edition: '世德堂本',
    desc: '六耳猕猴化形作乱，二猴自天宫至地府无人能辨，最终由如来识破。此节是全书最具哲学意味的一段：分辨的标准不在能力，而在来历。',
    characters: ['sun-wukong', 'tang-seng', 'rulai', 'guanyin'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'flame-mountain', era: 'late', year: '第 59–61 回', order: 14,
    title: '三调芭蕉扇', canon: ['底本'], edition: '世德堂本',
    desc: '火焰山八百里烈焰。铁扇公主因红孩儿之仇不与，孙悟空三度求扇：一调被扇走，二调得假扇，三调借天兵收牛魔王方得。',
    characters: ['sun-wukong', 'niu-mowang', 'tie-shan', 'hong-haier'], works: ['shidetang'], importance: 3, verified: true,
  },
  {
    id: 'thunder-temple', era: 'late', year: '第 65–66 回', order: 15,
    title: '小雷音寺假佛', canon: ['底本'], edition: '世德堂本',
    desc: '黄眉怪设小雷音寺，以金铙扣住孙悟空。弥勒佛亲至收之——他原是弥勒座下司磬童子。',
    characters: ['sun-wukong', 'tang-seng'], works: ['shidetang'], importance: 2, verified: false,
  },
  {
    id: 'lion-camel-ridge', era: 'late', year: '第 74–77 回', order: 16,
    title: '狮驼岭三魔', canon: ['底本'], edition: '世德堂本',
    desc: '青狮、白象、大鹏三魔据狮驼岭，是全书规模最大的一次妖魔围困。三魔皆与佛门有渊源，最终由如来与文殊、普贤分别收之。',
    characters: ['sun-wukong', 'tang-seng', 'rulai'], works: ['shidetang'], importance: 3, verified: false,
  },
  {
    id: 'lingshan-scriptures', era: 'final', year: '第 98–100 回', order: 17,
    title: '灵山取经与封职', canon: ['底本'], edition: '世德堂本',
    desc: '抵灵山，初次所取为无字之经。重返取有字真经，归途通天河老鼋沉水，经卷湿损——八十一难方足。五众各得封职。',
    characters: ['tang-seng', 'sun-wukong', 'zhu-bajie', 'sha-seng', 'bai-long-ma', 'rulai'], works: ['shidetang'], importance: 3, verified: true,
  },
]
