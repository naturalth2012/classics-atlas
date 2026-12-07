/**
 * 红楼梦 · 原文段落锚点（2026-12-07 P2 新增）
 *
 * ⚠ 诚实边界：按程甲本/通行本文字录入。`verified: true` = 高度确信可用；
 *   `verified: false` = 大意可靠但字词未逐字核对。未与电子底本 diff（边界 1）。
 *   判词类段落与 quotes 的判词结构化数据（ADR-0023）互为印证。
 */

export const PASSAGES = [
  {
    id: 'hlm-p01', chapter: '第一回', order: 1,
    text: '满纸荒唐言，一把辛酸泪。都云作者痴，谁解其中味？',
    textEn: 'Pages full of idle words, penn\'d with hot tears and blood.',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: [], verified: true,
    note: '全书题诗。它先承认自己「荒唐」，再问有没有人读懂——这是作者对读者的一次直接发问。',
  },
  {
    id: 'hlm-p02', chapter: '第一回', order: 2,
    text: '无材可去补苍天，枉入红尘若许年。此系身前身后事，倩谁记去作奇传？',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: [], verified: true,
    note: '石头自述。「无材补天」是全书的自画像：不是不能，是不被用。',
  },
  {
    id: 'hlm-p03', chapter: '第三回', order: 3,
    text: '两弯似蹙非蹙罥烟眉，一双似喜非喜含情目。态生两靥之愁，娇袭一身之病。泪光点点，娇喘微微。闲静时如姣花照水，行动处似弱柳扶风。心较比干多一窍，病如西子胜三分。',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['lin-daiyu', 'jia-baoyu'], verified: true,
    note: '黛玉初进贾府，宝玉眼中的她。每一句都是「似…非…」，全书没有第二个人被这样写。',
  },
  {
    id: 'hlm-p04', chapter: '第三回', order: 4,
    text: '宝玉看罢，因笑道：「这个妹妹我曾见过的。」',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['jia-baoyu', 'lin-daiyu'], verified: true,
    note: '全书最重要的一句搭讪。它不是调情，是木石前盟在现实里的第一次回声。',
  },
  {
    id: 'hlm-p05', chapter: '第五回', order: 5,
    text: '可叹停机德，堪怜咏絮才。玉带林中挂，金簪雪里埋。',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['lin-daiyu', 'xue-baochai'], verified: true,
    note: '正册判词第一首，钗黛合写。「玉带林」倒读谐林黛玉，「金簪雪」谐薛宝钗——判词是可解的密码。',
  },
  {
    id: 'hlm-p06', chapter: '第五回', order: 6,
    text: '子系中山狼，得志便猖狂。金闺花柳质，一载赴黄粱。',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['jia-yingchun'], verified: true,
    note: '迎春判词。「子系」合为「孙」——指孙绍祖。判词用拆字把一个名字藏进诗里。',
  },
  {
    id: 'hlm-p07', chapter: '第五回', order: 7,
    text: '勘破三春景不长，缁衣顿改昔年妆。可怜绣户侯门女，独卧青灯古佛旁。',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['jia-xichun'], verified: true,
    note: '惜春判词。「三春」既是三个姐姐，也是三个春天——她的结局是把时间彻底放下。',
  },
  {
    id: 'hlm-p08', chapter: '第五回', order: 8,
    text: '凡鸟偏从末世来，都知爱慕此生才。一从二令三人木，哭向金陵事更哀。',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['wang-xifeng'], verified: true,
    note: '王熙凤判词。「凡鸟」合为「凤」，「人木」合为「休」——她的败落被预先写进了字里。',
  },
  {
    id: 'hlm-p09', chapter: '第二十七回', order: 9,
    text: '花谢花飞花满天，红消香断有谁怜？……侬今葬花人笑痴，他年葬侬知是谁？',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['lin-daiyu'], verified: true,
    note: '葬花吟。她埋的不是花，是自己——「他年葬侬知是谁」在全书结尾应验了。',
  },
  {
    id: 'hlm-p10', chapter: '第三十二回', order: 10,
    text: '宝玉忙笑道：「你放心。」黛玉道：「我有什么不放心的？我不明白这话。」',
    verbatim: false, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['jia-baoyu', 'lin-daiyu'], verified: false,
    note: '（大意）「你放心」三个字是全书感情线的顶点——他没有说喜欢，说的是「我知道你在怕什么」。',
  },
  {
    id: 'hlm-p11', chapter: '第七十回', order: 11,
    text: '好风频借力，送我上青云。',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['xue-baochai'], verified: true,
    note: '宝钗柳絮词。同样写柳絮，黛玉写「飘泊」，宝钗写「上青云」——两种人生态度的一次短兵相接。',
  },
  {
    id: 'hlm-p12', chapter: '第九十七回', order: 12,
    text: '黛玉道：「宝玉，宝玉，你好……」说到「好」字，便浑身冷汗，不作声了。',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['lin-daiyu', 'jia-baoyu'], verified: true,
    note: '黛玉之死。最后半句话没有说完，是全书最著名的空白——程本写的，脂本没有这一段（边界 36）。',
  },
  {
    id: 'hlm-p13', chapter: '第九十八回', order: 13,
    text: '宝玉听了，倒在床上，一时魂魄出窍，到了阴司泉路。',
    verbatim: false, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: ['jia-baoyu'], verified: false,
    note: '（大意）宝玉知黛玉死后。作者让他先去阴司找一趟，再回来成亲——这是最残忍的叙事顺序。',
  },
  {
    id: 'hlm-p14', chapter: '第一百二十回', order: 14,
    text: '说到辛酸处，荒唐愈可悲。由来同一梦，休笑世人痴。',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: [], verified: true,
    note: '全书结诗。与第一回「满纸荒唐言」首尾相接，把一个梦收成另一个梦。',
  },
  {
    id: 'hlm-p15', chapter: '第一回', order: 15,
    text: '因空见色，由色生情，传情入色，自色悟空。',
    verbatim: true, edition: '程甲本', canon: ['底本'], work: 'chengjia',
    entities: [], verified: true,
    note: '十六个字概括全书结构：从空到色，再从色回到空。书名「情僧录」即由此而来。',
  },
]
