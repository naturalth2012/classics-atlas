/**
 * 一次性数据脚本：给红楼梦 plot.js 补剧情弧 beat（锚定新增事件与遗漏的重大事件）。
 * 只做文本插入，不 import 数据。
 */
import fs from 'node:fs'

const f = 'plugins/classics/data/hongloumeng/plot.js'
let s = fs.readFileSync(f, 'utf8')

const lines = (...ls) => ls.join('\n')

// 每个 beat 插在某 arc 的最后一个 beat 之后（用该 beat 的 `id: 'xxx',` 作锚点）
const beats = [
  {
    after: 'pb-taixu',
    text: lines(
      '      {',
      "        id: 'pb-keqing',",
      "        title: '秦可卿之死',",
      "        titleEn: 'Death of Qin Keqing',",
      "        desc: '秦可卿病亡，丧事极尽奢华，王熙凤协理宁国府。**这是贾府盛极的第一场大戏，也是败落的第一个征兆。**',",
      "        era: 'hlm-prologue',",
      "        characters: ['qin-keqing', 'jia-zhen', 'wang-xifeng', 'jia-rong'],",
      "        eventId: 'qin-keqing-death',",
      "        canon: ['底本'],",
      "        edition: '庚辰本',",
      '        verified: true,',
      '      },',
      '',
    ),
  },
  {
    after: 'pb-visit',
    text: lines(
      '      {',
      "        id: 'pb-moving',",
      "        title: '入住大观园',",
      "        titleEn: 'Moving into the Garden',",
      "        desc: '元春命宝玉与众姐妹入住大观园。**大观园是全书唯一的「乌托邦」，也是它必然破灭的原因。**',",
      "        era: 'grand-view',",
      "        characters: ['jia-baoyu', 'lin-daiyu', 'xue-baochai', 'jia-tanchun', 'li-wan'],",
      "        eventId: 'moving-in',",
      "        canon: ['底本'],",
      "        edition: '庚辰本',",
      '        verified: true,',
      '      },',
      '',
    ),
  },
  {
    after: 'pb-society',
    text: lines(
      '      {',
      "        id: 'pb-bury-flowers',",
      "        title: '黛玉葬花',",
      "        titleEn: 'Daiyu Buries the Flowers',",
      "        desc: '黛玉独自葬花，作〈葬花吟〉：「侬今葬花人笑痴，他年葬侬知是谁。」**这是全书最著名的诗谶。**',",
      "        era: 'grand-view',",
      "        characters: ['lin-daiyu', 'jia-baoyu'],",
      "        eventId: 'daiyu-buries-flowers',",
      "        canon: ['底本'],",
      "        edition: '庚辰本',",
      '        verified: true,',
      '      },',
      '      {',
      "        id: 'pb-xuepoetry',",
      "        title: '香菱学诗',",
      "        titleEn: 'Xiangling Learns Poetry',",
      "        desc: '香菱拜黛玉为师学诗，苦志研求。**一个被拐卖的丫鬟，在诗里找到了自己的尊严。**',",
      "        era: 'grand-view',",
      "        characters: ['xiang-ling', 'lin-daiyu', 'xue-baochai'],",
      "        eventId: 'xiangling-learns-poetry',",
      "        canon: ['底本'],",
      "        edition: '庚辰本',",
      '        verified: true,',
      '      },',
      '      {',
      "        id: 'pb-newguests',",
      "        title: '宝琴岫烟进府',",
      "        titleEn: 'New Cousins Arrive',",
      "        desc: '薛蝌、薛宝琴兄妹与邢岫烟进京投靠，贾母留宝琴住下。**大观园最热闹的一冬。**',",
      "        era: 'grand-view',",
      "        characters: ['xue-baoqin', 'xing-xiuyan', 'xue-ke', 'jia-mu'],",
      "        eventId: 'qinqi-enter',",
      "        canon: ['底本'],",
      "        edition: '庚辰本',",
      '        verified: true,',
      '      },',
      '',
    ),
  },
  {
    after: 'pb-reform',
    text: lines(
      '      {',
      "        id: 'pb-yousanjie',",
      "        title: '尤三姐自刎',",
      "        titleEn: 'You Sanjie Kills Herself',",
      "        desc: '柳湘莲退婚，尤三姐当面拔剑自刎。**一个刚烈女子，用死证明了自己的清白。**',",
      "        era: 'decline',",
      "        characters: ['you-sanjie', 'liu-xianglian', 'you-erjie'],",
      "        eventId: 'yousanjie-suicide',",
      "        canon: ['底本'],",
      "        edition: '庚辰本',",
      '        verified: true,',
      '      },',
      '      {',
      "        id: 'pb-youshi',",
      "        title: '尤二姐吞金',",
      "        titleEn: 'You Erjie Swallows Gold',",
      "        desc: '王熙凤假意接尤二姐入府，暗中折辱。尤二姐吞金自逝。**凤姐「借剑杀人」，手上不沾血。**',",
      "        era: 'decline',",
      "        characters: ['you-erjie', 'wang-xifeng', 'jia-lian'],",
      "        eventId: 'youerjie-death',",
      "        canon: ['底本'],",
      "        edition: '庚辰本',",
      '        verified: true,',
      '      },',
      '      {',
      "        id: 'pb-xuepan',",
      "        title: '薛蟠娶夏金桂',",
      "        titleEn: 'Xue Pan Marries Xia Jingui',",
      "        desc: '薛蟠娶夏金桂，夏金桂泼悍善妒，折磨香菱。**判词「两地生孤木」的「桂」字成了催命符。**',",
      "        era: 'decline',",
      "        characters: ['xue-pan', 'xia-jingui', 'xiang-ling'],",
      "        eventId: 'xuepan-marries',",
      "        canon: ['底本'],",
      "        edition: '庚辰本',",
      '        verified: true,',
      '      },',
      '',
    ),
  },
  {
    after: 'pb-wedding',
    text: lines(
      '      {',
      "        id: 'pb-daiyu-death',",
      "        title: '黛玉焚稿',",
      "        titleEn: 'Daiyu Burns Her Poems',",
      "        desc: '宝玉娶宝钗之日，黛玉焚去诗稿与旧帕，气绝而亡。**程高本的写法；脂批暗示的原稿是「泪尽夭亡」。**',",
      "        era: 'aftermath',",
      "        characters: ['lin-daiyu', 'jia-baoyu', 'xue-baochai', 'zijuan'],",
      "        eventId: 'daiyu-death',",
      "        canon: ['续书'],",
      "        edition: '程甲本',",
      '        verified: true,',
      '      },',
      '',
    ),
  },
  {
    after: 'pb-collapse',
    text: lines(
      '      {',
      "        id: 'pb-jiamu',",
      "        title: '贾母寿终',",
      "        titleEn: 'Death of the Dowager',",
      "        desc: '贾母寿终正寝。她一死，贾府立刻分崩离析。**她是贾府的最后一根支柱。**',",
      "        era: 'aftermath',",
      "        characters: ['jia-mu', 'wang-xifeng', 'yuan-yang'],",
      "        eventId: 'jia-mu-death',",
      "        canon: ['续书'],",
      "        edition: '程甲本',",
      '        verified: true,',
      '      },',
      '      {',
      "        id: 'pb-xifeng',",
      "        title: '王熙凤之死',",
      "        titleEn: 'Death of Wang Xifeng',",
      "        desc: '凤姐失势后病重而死，草草殡葬。**判词「机关算尽太聪明」至此应验。**',",
      "        era: 'aftermath',",
      "        characters: ['wang-xifeng', 'ping-er', 'qiao-jie'],",
      "        eventId: 'xifeng-death',",
      "        canon: ['续书'],",
      "        edition: '程甲本',",
      '        verified: true,',
      '      },',
      '',
    ),
  },
]

for (const b of beats) {
  const anchor = "        id: '" + b.after + "',"
  const idx = s.indexOf(anchor)
  if (idx < 0) { console.log('ANCHOR MISS', b.after); continue }
  // 找到该 beat 的结束：下一个 "      },\n" 之后
  const endMarker = '      },\n'
  const end = s.indexOf(endMarker, idx)
  if (end < 0) { console.log('END MISS', b.after); continue }
  const insertAt = end + endMarker.length
  s = s.slice(0, insertAt) + b.text + s.slice(insertAt)
}

fs.writeFileSync(f, s, 'utf8')
console.log('beats inserted:', beats.length)
