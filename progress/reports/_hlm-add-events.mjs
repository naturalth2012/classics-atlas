/**
 * 一次性数据脚本：给红楼梦 timeline.js 补 7 个原著事件并重排 order。
 * 只写文本，不 import 数据。跑完可删（保留作为审计痕迹亦可）。
 */
import fs from 'node:fs'

const f = 'plugins/classics/data/hongloumeng/timeline.js'
let s = fs.readFileSync(f, 'utf8')

// 1) 修正纪元范围（第 13 回秦可卿之死在 hlm-prologue 内）
s = s.replace(
  "    range: '第 1–5 回',\n    desc: '甄士隐出家、冷子兴演说、黛玉进府、宝钗入府、太虚幻境判词',",
  "    range: '第 1–13 回',\n    desc: '甄士隐出家、冷子兴演说、黛玉进府、宝钗入府、太虚幻境判词、秦可卿之死',",
)

const lines = (...ls) => ls.join('\n')

const events = [
  {
    before: 'qin-keqing-death',
    text: lines(
      '  {',
      "    id: 'song-gonghua',",
      "    era: 'hlm-prologue',",
      "    year: '第 7 回',",
      '    order: 0,',
      "    title: '送宫花·周瑞家的串场',",
      "    titleEn: 'The Palace Flowers',",
      "    canon: ['底本'],",
      "    edition: '庚辰本',",
      "    desc: '周瑞家的奉薛姨妈之命分送宫花，一路走过迎春、探春、惜春、黛玉、凤姐各处。黛玉听说「别人挑剩下的才给我」，冷笑一声。**用一个人的脚步，把散落的人物一个个引出来。**',",
      "    characters: ['zhou-rui-wife', 'lin-daiyu', 'jia-xichun', 'wang-xifeng', 'jia-tanchun', 'jia-yingchun'],",
      "    works: ['gengchen'],",
      '    importance: 3,',
      "    place: 'p-rongguofu',",
      '    verified: true,',
      '  },',
      '',
    ),
  },
  {
    before: 'qin-keqing-death',
    text: lines(
      '  {',
      "    id: 'bi-tongling',",
      "    era: 'hlm-prologue',",
      "    year: '第 8 回',",
      '    order: 0,',
      "    title: '比通灵·莺儿微露意',",
      "    titleEn: 'The Golden Lock and the Jade',",
      "    canon: ['底本'],",
      "    edition: '庚辰本',",
      "    desc: '宝玉到梨香院探宝钗，宝钗要看通灵玉，莺儿在旁说玉上的字与金锁上的字「倒像是一对」。**「金玉良缘」的说法，最早是从一个丫鬟嘴里说出来的。** 黛玉随后赶来，半含酸意。',",
      "    characters: ['xue-baochai', 'jia-baoyu', 'ying-er', 'lin-daiyu'],",
      "    works: ['gengchen'],",
      '    importance: 4,',
      "    place: 'p-rongguofu',",
      '    verified: true,',
      '  },',
      '',
    ),
  },
  {
    before: 'baoyu-beaten',
    text: lines(
      '  {',
      "    id: 'qingwen-tears-fan',",
      "    era: 'grand-view',",
      "    year: '第 31 回',",
      '    order: 0,',
      "    title: '晴雯撕扇·千金一笑',",
      "    titleEn: 'Qingwen Tears the Fans',",
      "    canon: ['底本'],",
      "    edition: '庚辰本',",
      "    desc: '宝玉因小事迁怒晴雯，晴雯顶撞。宝玉反劝她「爱听撕扇子的声音就撕」，晴雯果然撕了扇子，麝月也在旁。**这是全书最著名的一次「任性」：把价值当儿戏，是宝玉对「物」的态度。**',",
      "    characters: ['jia-baoyu', 'qing-wen', 'she-yue'],",
      "    works: ['gengchen'],",
      '    importance: 3,',
      "    place: 'p-yihongyuan',",
      '    verified: true,',
      '  },',
      '',
    ),
  },
  {
    before: 'tanchun-reforms',
    text: lines(
      '  {',
      "    id: 'qinqi-enter',",
      "    era: 'grand-view',",
      "    year: '第 49 回',",
      '    order: 0,',
      "    title: '宝琴岫烟进府·大观园添客',",
      "    titleEn: 'New Cousins Arrive',",
      "    canon: ['底本'],",
      "    edition: '庚辰本',",
      "    desc: '薛蝌、薛宝琴兄妹与邢岫烟等亲戚进京投靠，贾母留宝琴住下，还逼王夫人认作干女儿。宝琴作〈怀古绝句十首〉。**大观园最热闹的一冬，也是「外来者」第一次成批进入。**',",
      "    characters: ['xue-baoqin', 'xing-xiuyan', 'xue-ke', 'jia-mu', 'xue-baochai', 'jia-baoyu'],",
      "    works: ['gengchen'],",
      '    importance: 3,',
      "    place: 'p-rongguofu',",
      '    verified: true,',
      '  },',
      '',
    ),
  },
  {
    before: 'search-garden',
    text: lines(
      '  {',
      "    id: 'yousanjie-suicide',",
      "    era: 'decline',",
      "    year: '第 66 回',",
      '    order: 0,',
      "    title: '尤三姐自刎·柳湘莲出家',",
      "    titleEn: 'You Sanjie Kills Herself',",
      "    canon: ['底本'],",
      "    edition: '庚辰本',",
      "    desc: '柳湘莲以鸳鸯剑为聘，后闻宁府名声不净，上门退婚。尤三姐当面拔剑自刎，以死明志。柳湘莲抚尸大哭，截发出家，随一跛足道人而去。**一个刚烈女子，用死证明了自己的清白。**',",
      "    characters: ['you-sanjie', 'liu-xianglian', 'you-erjie'],",
      "    works: ['gengchen'],",
      '    importance: 5,',
      '    verified: true,',
      '  },',
      '',
    ),
  },
  {
    before: 'search-garden',
    text: lines(
      '  {',
      "    id: 'youerjie-death',",
      "    era: 'decline',",
      "    year: '第 69 回',",
      '    order: 0,',
      "    title: '尤二姐吞金',",
      "    titleEn: 'You Erjie Swallows Gold',",
      "    canon: ['底本'],",
      "    edition: '庚辰本',",
      "    desc: '王熙凤假意接尤二姐入府，暗中指使善姐、秋桐百般折辱。尤二姐怀孕，被庸医打下胎来，绝望中吞金自逝。**凤姐「借剑杀人」，手上不沾血。**',",
      "    characters: ['you-erjie', 'wang-xifeng', 'jia-lian', 'ping-er'],",
      "    works: ['gengchen'],",
      '    importance: 4,',
      '    verified: true,',
      '  },',
      '',
    ),
  },
  {
    before: 'yingchun-marriage',
    text: lines(
      '  {',
      "    id: 'xuepan-marries',",
      "    era: 'decline',",
      "    year: '第 79 回',",
      '    order: 0,',
      "    title: '薛蟠娶夏金桂·香菱受辱',",
      "    titleEn: 'Xue Pan Marries Xia Jingui',",
      "    canon: ['底本'],",
      "    edition: '庚辰本',",
      "    desc: '薛蟠娶了「桂花夏家」的夏金桂。夏金桂泼悍善妒，先压服薛蟠，又折磨香菱，改名「秋菱」。**判词「自从两地生孤木」的「桂」字，从此成了香菱的催命符。**',",
      "    characters: ['xue-pan', 'xia-jingui', 'xiang-ling', 'xue-yima'],",
      "    works: ['gengchen'],",
      '    importance: 4,',
      '    verified: true,',
      '  },',
      '',
    ),
  },
]

for (const ev of events) {
  const anchor = "  {\n    id: '" + ev.before + "',"
  const idx = s.indexOf(anchor)
  if (idx < 0) { console.log('ANCHOR MISS', ev.before); continue }
  s = s.slice(0, idx) + ev.text + s.slice(idx)
}

// 重排 EVENTS 内 order：按文件顺序 1..N
const evStart = s.indexOf('export const EVENTS = [')
let evPart = s.slice(evStart)
let n = 0
evPart = evPart.replace(/^    order: \d+,$/gm, () => `    order: ${++n},`)
s = s.slice(0, evStart) + evPart
fs.writeFileSync(f, s, 'utf8')
console.log('inserted', events.length, 'events; renumbered', n)
