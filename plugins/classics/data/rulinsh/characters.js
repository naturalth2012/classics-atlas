/**
 * 《儒林外史》人物与关系。
 * 由底本逐字核对与策展生成（ADR-0063）。底本：维基文库校录本（56回本）。
 * ⚠ 内容文件，refresh-work 不覆盖。
 */

export const RELATION_TYPES = [
  "family",
  "marriage",
  "mentor",
  "friend",
  "patron",
  "conflict",
  "swindle",
  "servant",
  "acquaintance",
  "colleague",
  "romance",
  "kin-in-law"
]

export const FACTIONS = [
  {
    "id": "rls-f-kj",
    "name": "科场功名追求者",
    "nameEn": "Examination Aspirants",
    "color": "#4f6bed",
    "desc": "把科举功名当作立身唯一尺度，或因中举而变形、或为科举终身苦熬的儒生群体（非政治阵营）。",
    "canon": [
      "底本"
    ]
  },
  {
    "id": "rls-f-shen",
    "name": "乡绅土豪与官场",
    "nameEn": "Gentry & Officialdom",
    "color": "#c0504d",
    "desc": "凭功名、钱势、衙门关系网通吃乡里的乡绅、土豪与胥吏官员（非政治阵营）。",
    "canon": [
      "底本"
    ]
  },
  {
    "id": "rls-f-ms",
    "name": "假名士与清客圈",
    "nameEn": "Pretentious Literati & Hangers-on",
    "color": "#b8860b",
    "desc": "以诗酒、书画、高人名头装点门面、攀附官府盐商的斗方名士与清客食客（非政治阵营）。",
    "canon": [
      "底本"
    ]
  },
  {
    "id": "rls-f-zr",
    "name": "真儒与清峻出处者",
    "nameEn": "True Scholars & Recluses",
    "color": "#2e8b8b",
    "desc": "重德行礼乐、淡泊功名或能自省人格的知识者与清峻之士（非政治阵营）。",
    "canon": [
      "底本"
    ]
  },
  {
    "id": "rls-f-sj",
    "name": "市井百姓与民间奇人",
    "nameEn": "Townsfolk & Independent Commoners",
    "color": "#d9772b",
    "desc": "屠夫、戏子、裁缝、小贩、艺人、穷塾师、烈女与独立女性等在市井劳动中自立的群像（非政治阵营）。",
    "canon": [
      "底本"
    ]
  }
]

export const CHARACTERS = [
  {
    "id": "rls-c-wangmian",
    "name": "王冕",
    "nameEn": "Wang Mian",
    "alias": [
      "王元章"
    ],
    "faction": "rls-f-zr",
    "factionLabel": "真儒与清峻出处者",
    "kind": "隐士儒者",
    "tags": [
      "楔子",
      "隐逸",
      "反八股"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "第一回楔子人物：诸暨放牛娃自学画荷成才，拒绝以八股功名换富贵，终身未做一日官。",
    "details": "七岁丧父、十岁放牛，从画荷花自学成才，名闻四方。因权贵危素与地方官相逼不愿屈身，避走他乡；明太祖（吴王）微服登门向他请教取浙之道，他直言「若以仁义服人，何人不服」。见洪武四年邸钞议定「三年一科，用五经、四书、八股文」，断言这法子将来会使读书人「把那文行出处都看得轻了」，并指着天象说「贯索犯文昌，一代文人有厄」（第1回）。",
    "fate": "为避朝廷征聘为咨议参军，私自连夜逃入会稽山隐居，后病故葬于会稽山下；村里文人后来说起他都称「王参军」，作者特为点明「究竟王冕何曾做过一日官？」（第1回）。",
    "relations": [
      {
        "to": "rls-c-qinlao",
        "type": "friend",
        "label": "十年雇主兼忘年知己，贫贱之交"
      }
    ],
    "places": [
      "rls-p-zhuji",
      "rls-p-kuaiji"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-qinlao",
    "name": "秦老",
    "nameEn": "Old Qin",
    "alias": [
      "秦老夫子"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "乡邻长者",
    "tags": [
      "乡邻",
      "厚道"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "王冕的邻家恩人：雇王冕放牛、资助其母子，王冕成名后依然贫贱之交不移。",
    "details": "间壁秦老把牛交给十岁的王冕放养，给他饭食与每日两个钱买点心；王冕画荷成名后，秦老依然与他平等往来，夏夜在打麦场同坐小饮、看星谈天。洪武四年秦老进城带回邸钞给王冕看，二人共读八股取士之法（第1回）。王冕夜逃入会稽山后，面对奉旨征聘的官员，秦老如实说久不知其去向，领官员到王冕家只见蛛网蓬蒿（第1回）。",
    "fate": "王冕隐于会稽山后「是年，秦老亦寿终于家」（第1回原文）。",
    "relations": [
      {
        "to": "rls-c-wangmian",
        "type": "friend",
        "label": "幼年资助的邻家孤儿，视若知己"
      }
    ],
    "places": [
      "rls-p-zhuji"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-zhoujin",
    "name": "周进",
    "nameEn": "Zhou Jin",
    "alias": [
      "周学道",
      "周司业",
      "周蒙师",
      "周進",
      "周學道"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "科举人物",
    "tags": [
      "科举翻身",
      "师恩链"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "山东汶上老童生，苦熬数十年进学无望、贡院撞号板痛哭，一朝中举登第后成为提拔范进的学道。",
    "details": "本贯山东兖州府汶上县，六十多岁（出场时年已老大、须发花白）还在薛家集做蒙馆，连秀才都不是，被前科新中举人王孝廉当众羞辱、后遭辞退，随妹夫金有余记账经商。到省城贡院见号板一头撞去昏死，救醒后满地打滚大哭直哭出血，商客被其苦情打动凑钱替他捐监，乡试中举、会试中三甲进士授部属，三年升御史、钦点广东学道到广州上任（第2–3回）。做学道时因自己吃苦久，不肯全凭幕客屈没真才，细翻卷子提拔了实年五十四岁的范进（第3回）。",
    "fate": "后任国子监司业（周司业），仍不忘儿时在乡下七岁的启蒙学生荀玫，嘱托门生范进任山东学道时推情提拔（第7回）；第56回列名幽榜91人候选册已登仕籍档，但不在最终钦点55人黄榜内。",
    "relations": [
      {
        "to": "rls-c-jinyouyu",
        "type": "kin-in-law",
        "label": "姐夫金有余（带他经商、凑银助其捐监中举的亲戚）"
      },
      {
        "to": "rls-c-fanjin",
        "type": "mentor",
        "label": "广东学道任上识拔的童生（后成门生）"
      },
      {
        "to": "rls-c-xunmei",
        "type": "mentor",
        "label": "少年在乡下训蒙时七岁的启蒙学生"
      }
    ],
    "places": [
      "rls-p-xuejiaji",
      "rls-p-gongyuan",
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-jinyouyu",
    "name": "金有余",
    "nameEn": "Jin Youyu",
    "alias": [
      "金老客"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "商人",
    "tags": [
      "商人",
      "周进恩人"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "周进的姐夫兼经商合伙人：在周进最落魄时带他做账房，又是凑钱替他捐监最热心的人。",
    "details": "第2回明写「他姊丈金有余来看他」、周进晚间向「姐夫」说想去看贡院，可见金有余是周进的姐夫（金有余在客人面前以「舍舅」称周进，即妻弟之意）。是他带周进出门经商并为之解难，第3回周进在贡院痛哭时向客人介绍「因他苦读了几十年的书，秀才也不曾做得一个」。周进在贡院撞号板大哭时，金有余扶他回家、同客人商量捐监；周进乡试中举后连上京会试的盘费衣服也都是金有余替他设处（第3回）。",
    "fate": "助周进完成中举、会试后，随周进官场线转入背景，原著未再单独交代其结局。",
    "relations": [
      {
        "to": "rls-c-zhoujin",
        "type": "kin-in-law",
        "label": "妻弟周进（他口中的「老舅/舍舅」），失馆后随他经商"
      }
    ],
    "places": [
      "rls-p-xuejiaji",
      "rls-p-gongyuan"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-fanjin",
    "name": "范进",
    "nameEn": "Fan Jin",
    "alias": [
      "范举人",
      "范学道",
      "范進",
      "范學道"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "科举人物",
    "tags": [
      "范进中举",
      "前后反差"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "五十四岁才进学、随即中举喜极发疯的广东书生；日后自己也做了学道、张乡绅的世兄弟。",
    "details": "二十岁应考到五十四岁考过二十余次仍是童生，穿破烂麻布直裰在号里冻得乞乞缩缩。受周学道细阅试卷拔为秀才第一（第3回），随即不顾岳父胡屠户痛骂去考乡试，中举捷报来时拍手大笑「噫！好了！我中了！」往后一交跌倒痰迷心窍，被胡屠户一巴掌打醒。母亲欢喜疯了痰迷心窍去世后，他丁忧守制，与张静斋同去高要县汤知县处打秋风，席间迂论刘基洪武三年墨卷闹出笑话（第3–5回）。",
    "fate": "守制进京会试中进士（第7回「如今中了，来京会试」投帖拜周司业），后钦点山东学道，上任不忘周老师所托从六百多落卷里细查提拔荀玫；第56回只在幽榜91人候选册「已登仕籍」15人中列名（周进、范进），未在最终55人黄榜内。",
    "relations": [
      {
        "to": "rls-c-zhoujin",
        "type": "mentor",
        "label": "广东学道恩师（后又同入国子监师承圈）"
      },
      {
        "to": "rls-c-xunmei",
        "type": "mentor",
        "label": "奉老师周进之托从落卷中提拔的童生"
      },
      {
        "to": "rls-c-hutuhu",
        "type": "kin-in-law",
        "label": "岳父，中举前屡遭他痛骂，中举后对他极恭敬"
      },
      {
        "to": "rls-c-zhangjingzhai",
        "type": "friend",
        "label": "攀亲世谊、怂恿其打秋风的同县乡绅"
      },
      {
        "to": "rls-c-tangfeng",
        "type": "mentor",
        "label": "高要县知县房师（汤公，乡试阅卷房师）"
      }
    ],
    "places": [
      "rls-p-gaoyao",
      "rls-p-gongyuan"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-hutuhu",
    "name": "胡屠户",
    "nameEn": "Butcher Hu",
    "alias": [
      "胡老爹"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "市井屠户",
    "tags": [
      "势利小民",
      "前倨后恭"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "范进的岳父：卖肉为生的市井下等人，却对女婿使出最刻薄与最谄媚的两副面孔。",
    "details": "范进进学向他借乡试盘费，被他一口啐在脸上痛骂「癞虾蟆想吃天鹅肉」「尖嘴猴腮」，说女儿嫁他以来「不知猪油可曾沾过嘴」。范进中举发疯后，众人要寻胡屠户来打醒他，他竟吓得说女婿如今是「天上的星宿」打不得，喝酒壮胆后才硬着胆子打了一巴掌（第3回）；打完又替女婿披衣、一路低头跟在后面。（第4回范进丁忧时亦有其家往来。）",
    "fate": "随范进中举家族地位翻转后不再出现重要独立情节，原著未另写其死期。",
    "relations": [
      {
        "to": "rls-c-fanjin",
        "type": "kin-in-law",
        "label": "女婿，中举前骂其癞虾蟆想吃天鹅肉，中举后称其贤婿老爷"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-zhangjingzhai",
    "name": "张静斋",
    "nameEn": "Zhang Jingzhai",
    "alias": [
      "张乡绅",
      "张师陆",
      "張靜齋",
      "張師陸",
      "張鄉紳"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "乡绅",
    "tags": [
      "打秋风",
      "乡绅丑态"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "高要县做过知县的卸任乡绅：登门攀附新举人、怂恿打秋风、禁牛闹官，张口尽是神鬼荒谬典故。",
    "details": "范进中举当日即上门送银五十两并赠房屋，自称房师高要县汤知县是「先祖的门生」与范进是世弟兄（第3回）。第4回以安葬费为说辞怂恿范进丁忧中外出「打秋风」，带他同拜汤知县汤奉，席间大讲洪武三年进士刘基「雪夜访普」与「瓜子金」的荒诞掌故（范进误以为第三名他还纠正说第五名，原文据他口述），后禁牛案引出回民闹衙、知县遭殃（第4–5回）。",
    "fate": "牛肉风波后未再作独立主角，第56回幽榜91人候选册「已登仕籍」15人中见「张师陆」名，不在最终55人黄榜内。",
    "relations": [
      {
        "to": "rls-c-fanjin",
        "type": "friend",
        "label": "新科门生世侄，借其功名地位同去县衙打秋风"
      },
      {
        "to": "rls-c-tangfeng",
        "type": "colleague",
        "label": "惯常来打秋风的世交乡绅（汤奉内心甚厌）"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-tangfeng",
    "name": "汤奉",
    "nameEn": "Tang Feng",
    "alias": [
      "汤知县",
      "汤父母",
      "湯奉",
      "湯知縣"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "知县",
    "tags": [
      "汤知县",
      "非汤镇台"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "高要县知县：范进乡试房师，收受打秋风时极讲体面，接到禁令后办事又僵又酷。",
    "details": "第4回接住张静斋、范进帖子时心里暗忖「张世兄屡次来打秋风，甚是厌恶」，但因范进是门生仍请入叙师生之礼。席间面对牛肉禁案与回族人情，处置严酷致回民老师父被枷死、众回子大闹衙门，知县向上司申诉后又被上司责问，回县将五名领头回子重责发落（第4–5回）。审严贡生王小二、黄梦统二案时，公堂直言「一个做贡生的人，忝列衣冠，不在乡里间做些好事」（第5回）。",
    "fate": "牛肉案后由上司转圜保住官位（第5回他对上司磕头称谢），此后未再出场；注意他与第43–44回贵州镇远总兵汤镇台（汤奏）不是同一人。",
    "relations": [
      {
        "to": "rls-c-fanjin",
        "type": "mentor",
        "label": "中举门生（帖子自称门生范进）"
      },
      {
        "to": "rls-c-zhangjingzhai",
        "type": "colleague",
        "label": "房师门生圈里的乡绅老友汤父母"
      },
      {
        "to": "rls-c-yangongsheng",
        "type": "conflict",
        "label": "赖猪讹利被告贡生，知县觉得他难以约束"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-yangongsheng",
    "name": "严贡生",
    "nameEn": "Yan Gongsheng",
    "alias": [
      "严致中",
      "严大位",
      "嚴貢生",
      "嚴致中",
      "嚴大位"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "劣绅贡生",
    "tags": [
      "云片糕",
      "劣绅",
      "严大位"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名严大位、字致中：贡生功名在身的广东高要劣绅，关猪、赖利、赖船钱，精于用官府条文反咬一口。",
    "details": "先以「猪回人家不利市」强押邻居王小二出八钱买下小猪，猪养到一百多斤走回严家又把猪关了，小二之兄王大上门讨猪被严贡生几个儿子拿门闩擀面杖打断腿；又强逼未取过银子的黄梦统偿付二十两借约大半年利息、扣走驴米；公堂供词被汤知县当面斥为「忝列衣冠」，弟弟严监生花了十几两替他收拾残局（第5回）。第6回云片糕船上装头晕吃下十几片，剩下的放在船板被掌舵船家偷食，便诬为治病之药向船家赖索船钱并写帖送县审究。严监生死后强立自己二儿子为二房嗣子，逼弟媳赵氏迁出正房；赵氏告到府县司皆准其直，他又进京想冒认周学台的亲戚上告，被周司业当面拆穿（第6–7回）。",
    "fate": "赵氏案与京控受挫后退出主线；第56回幽榜贡生档有「严大位」，最终钦点黄榜第三甲第二十六名列「严大位，广东高要县人」——按本名严大位对应的是贡生严贡生，不是弟严监生。",
    "relations": [
      {
        "to": "rls-c-yanjiansheng",
        "type": "family",
        "label": "胞弟严监生（严大育字致和），夺其遗产"
      },
      {
        "to": "rls-c-tangfeng",
        "type": "conflict",
        "label": "被他公堂痛斥「忝列衣冠」的高要知县"
      },
      {
        "to": "rls-c-zhaoshi",
        "type": "conflict",
        "label": "弟媳赵氏，强立嗣子夺正房逼其上告"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-yanjiansheng",
    "name": "严监生",
    "nameEn": "Yan Jiansheng",
    "alias": [
      "严致和",
      "严大育",
      "二老官",
      "嚴致和",
      "嚴大育"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "乡绅监生",
    "tags": [
      "两茎灯草",
      "守财",
      "严大育"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名严大育、字致和：胆小有钱、家有十余万银子的监生，临终因两茎灯草费油伸着两指断不了气。",
    "details": "第5回明写「二老官叫做严大育，字致和；他哥字致中」，兄弟二人两宅分居。严贡生惹下两宗官司逃走后，他拿钱请两位阿舅王德王仁平息，又在家请二位舅爷喝酒掷骰，正妻王氏病重时由妾赵氏抱三岁幼子殷勤侍疾（第5回）。临终前多日不省人事又回光返照，把手从被单里拿出来伸着两个指头总不肯断气，大侄、二侄、奶妈连着猜了两三个人、两笔田地都不对，直到第6回初赵氏说破「两茎灯草」恐费了油、挑掉一茎，他才点头登时断气。",
    "fate": "第5回末–第6回初病逝（正寝），死后家产引发严贡生立嗣夺房之争（第6回）。注意：第56回幽榜贡生档「严大位」与其字「致和/名大育」不符，他并未以本人名上55人黄榜。",
    "relations": [
      {
        "to": "rls-c-yangongsheng",
        "type": "family",
        "label": "胞兄严贡生（严大位字致中），惹祸连累、死后被夺产"
      },
      {
        "to": "rls-c-wangshi",
        "type": "marriage",
        "label": "正妻王氏，因病早逝"
      },
      {
        "to": "rls-c-zhaoshi",
        "type": "marriage",
        "label": "妾赵氏，生三岁幼子，后扶正之议引发争产"
      },
      {
        "to": "rls-c-wangde",
        "type": "kin-in-law",
        "label": "大舅爷王德（收钱帮平官司的秀才内兄）"
      },
      {
        "to": "rls-c-wangren",
        "type": "kin-in-law",
        "label": "二舅爷王仁（帮他找原告诉说的内弟）"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-wangshi",
    "name": "王氏",
    "nameEn": "Wang Shi",
    "alias": [
      "严监生妻"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "士绅妻室",
    "tags": [
      "妻妾关系",
      "严家"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "严监生的正妻、王德王仁之妹：体弱多病的正房奶奶，见证赵氏由妾扶正的微妙家事。",
    "details": "第5回出场时已面黄肌瘦，吃饭时还要在房中自己装瓜子、剥栗子办围碟招待娘家人；病重卧床不起时，日用四五医生人参附子，妾赵氏在旁侍奉汤药极殷勤，抱三岁的儿子在床脚哭泣，向王氏表示情愿菩萨把自己带去换大娘病好（第5回）。其后议立偏房扶正的安排在家中展开（第5回回目「王秀才议立偏房」）。",
    "fate": "病重去世于第5回内（严监生为其治丧后家内扶正之事继起），死期与细节在第5回正文。",
    "relations": [
      {
        "to": "rls-c-yanjiansheng",
        "type": "marriage",
        "label": "丈夫严监生"
      },
      {
        "to": "rls-c-wangde",
        "type": "family",
        "label": "大哥王德（府学廪生）"
      },
      {
        "to": "rls-c-wangren",
        "type": "family",
        "label": "二哥王仁（县学廩生）"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-zhaoshi",
    "name": "赵氏",
    "nameEn": "Zhao Shi",
    "alias": [
      "赵新娘",
      "赵奶奶",
      "趙氏"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "妾室母亲",
    "tags": [
      "灯草知情人",
      "抗大伯"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "严监生的妾、所生三岁儿子的母亲：最早看懂「两茎灯草」，也是后面对抗严贡生夺产最坚韧的寡妇。",
    "details": "原是生儿子之妾，在王氏病重时侍疾哭泣并抱子诉苦；严监生临终众人猜不透两个指头的意思时，只有她说「爷，只有我能知道你的心事。你是为那灯盏里点的是两茎灯草，不放心，恐费了油。我如今挑掉一茎就是了」，说罢挑掉一茎他才断气（第6回初）。她力主早立亲近的子侄（第五房侄子）以抗大伯立嗣，被严贡生抢房后上告到府县司（第6回）。",
    "fate": "官司告至府县司后使严贡生不得不进京再告（第6回末分教「不知严贡生告状得准否，且听下回分解」）；此后书中未再详写她的个人结局。",
    "relations": [
      {
        "to": "rls-c-yanjiansheng",
        "type": "marriage",
        "label": "丈夫严监生，挑灯草的心事只有她懂"
      },
      {
        "to": "rls-c-yangongsheng",
        "type": "conflict",
        "label": "大伯严贡生，严监生死后立嗣夺产的冤家"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-wangde",
    "name": "王德",
    "nameEn": "Wang De",
    "alias": [],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "秀才舅爷",
    "tags": [
      "廪生",
      "秀才嘴脸"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "严监生的阿舅（王氏之兄）、府学廪膳生员：见钱可通融，见了严贡生的财势与规矩又立刻「之乎者也」。",
    "details": "与弟王仁同为「极兴头的馆，铮铮有名」的廪膳生员。严贡生被控时，弟弟严监生请他们商议，王德主张「釜底抽薪」安抚原告、退猪销借约（第5回）；王家宴席上两人被严家姐弟吹捧「两位就中了几十回状元」的吉利话哄得开心。严监生议立赵氏扶正与死后立嗣时，两人态度随严贡生出场而转变，王德在王仁之后更讲「宗嗣大事外姓如何做主」（第5–6回）。",
    "fate": "随严氏家产讼案在地方上走动，此后未单独交代归宿。",
    "relations": [
      {
        "to": "rls-c-wangren",
        "type": "family",
        "label": "胞弟王仁，同为廪膳生员、严监生阿舅"
      },
      {
        "to": "rls-c-wangshi",
        "type": "family",
        "label": "妹子王氏"
      },
      {
        "to": "rls-c-yanjiansheng",
        "type": "kin-in-law",
        "label": "妹丈严监生（花钱请吃饭摆平哥哥的烂账）"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-wangren",
    "name": "王仁",
    "nameEn": "Wang Ren",
    "alias": [],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "秀才舅爷",
    "tags": [
      "礼法幌子",
      "廪生"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "严监生的另一位阿舅（王氏之弟）、县学廪膳生员：嘴上礼法最多，转弯也最快。",
    "details": "第5回他负责去寻王小二、黄梦统分说平事，收钱办事与兄王德同进退。到赵氏请立嗣时，他一口一个「宗嗣大事，我们外姓如何做得主」，把皮球推回给严家宗族；待严贡生回家处理后，又随着大伯的礼法说辞转（第5–6回）。他与王德在宴席间互吹当年宗师不是文章出身、补廪全凭时运，活画廪生自我标榜与酸腐（第5回）。",
    "fate": "家产讼案后渐退至背景，原著未另写个人结局。",
    "relations": [
      {
        "to": "rls-c-wangde",
        "type": "family",
        "label": "胞兄王德"
      },
      {
        "to": "rls-c-wangshi",
        "type": "family",
        "label": "妹子王氏"
      },
      {
        "to": "rls-c-yanjiansheng",
        "type": "kin-in-law",
        "label": "妹丈严监生"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-xunmei",
    "name": "荀玫",
    "nameEn": "Xun Mei",
    "alias": [],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "科举人物",
    "tags": [
      "师恩承上启下"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "周进儿时训蒙的学生：周进发迹后仍记挂着这个农家孩子，托付门生范进提携。",
    "details": "第7回周司业（周进）亲口告诉范进：「只心里记得训蒙的时候，乡下有个学生，叫做荀玫，那时才得七岁……不知可读得成书。」范进任山东学道后差点把此事忘断，直到发童生案前夜才猛然想起，命幕客从六百多本童生落卷中一个个对名查坐号细查（第7回）。荀玫与后来的王惠有同朝交游关联（第7回回目下半「王员外立朝敦友谊」的王员外即王惠，荀玫在京与王惠同僚相与见第7回）。",
    "fate": "经范进报周进师恩提拔进学，后至京城与王惠同官交好（第7回）；此后原著未再详写他的事迹，第56回幽榜的候选名册与最终黄榜中也未列荀玫之名。",
    "relations": [
      {
        "to": "rls-c-zhoujin",
        "type": "mentor",
        "label": "训蒙恩师周司业，多年不忘其推情之意"
      },
      {
        "to": "rls-c-fanjin",
        "type": "mentor",
        "label": "山东学道任上提拔自己的座师（代报周师之恩）"
      },
      {
        "to": "rls-c-wanghui",
        "type": "friend",
        "label": "知遇提携后同朝交游的王员外（第7回）"
      }
    ],
    "places": [
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": false
  },
  {
    "id": "rls-c-wanghui",
    "name": "王惠",
    "nameEn": "Wang Hui",
    "alias": [
      "王观察",
      "王太守",
      "王道台",
      "王員外",
      "王觀察"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "官吏降人",
    "tags": [
      "王员外",
      "枕箱源头"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "心狠手辣却又精明求名的进士官：在南昌问刑逼比出名，降顺宁王又兵败潜逃，最后把一只旧枕箱留成后文祸根。",
    "details": "由部曹转外任南昌知府，接交盘时与前任蘧太守因亏空库银交涉，听蘧公孙（世侄）话收了补亏银子，随后钉头号库戥追逼六房书办各项余利充公、用重暗号板子打得人魂飞魄散，博取「江西第一个能员」名声（第8回）。升任南赣道催趱军需时逢宁王起兵，被拿上大船后降顺宁王；宁王败于新建伯王守仁后，他青衣小帽携枕箱潜逃至乌镇，遇蘧公孙赠二百两路费，并把枕箱托给蘧公孙轻装逃亡（第8回）。",
    "fate": "赠银托箱后潜逃无踪，正文未再写其本人下落（郭孝子的父亲同样「曾在江西做官、降过宁王」而削发为僧，但作者在第37回未点明姓名，二者不在本数据集强行合并为一人）。",
    "relations": [
      {
        "to": "rls-c-xunmei",
        "type": "friend",
        "label": "同朝相与、王员外立朝敦友谊的朋友"
      },
      {
        "to": "rls-c-qugongsun",
        "type": "patron",
        "label": "乌镇逃亡时赠银二百两的年轻世侄"
      }
    ],
    "places": [
      "rls-p-wuzhen",
      "rls-p-gaoyao"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": false
  },
  {
    "id": "rls-c-qugongsun",
    "name": "蘧公孙",
    "nameEn": "Qu Gongsun",
    "alias": [
      "蘧公子",
      "蘧相公",
      "蘧公孫"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "名士公子",
    "tags": [
      "枕箱保管者",
      "名士公子"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "嘉兴官宦门第出身的年轻名士：喜诗名、招赘鲁府，因一只收存的旧枕箱惹出敲诈官司。",
    "details": "祖父蘧太守（文中兰谱世交关系）与王惠有官场交代，第8回在乌镇遵祖命带银办事时，偶遇流落夜逃的王惠，拿出四封共二百两银子相赠，并接下王惠的枕箱保管（第8回）。后被翰林鲁编修择为女婿入赘鲁府（第10回），娶才貌双全的鲁小姐，婚后被妻子以制义文章难为（第11、13回）；因不懂科举举业，在家中了秀才也无趣。因怜惜家里奴仆宦成与丫头双红，收王惠旧枕箱给双红盛针线，反被拐逃的二人拿去首呈官府敲诈，幸得马二先生仗义九十二两赎回（第13–14回）。",
    "fate": "枕箱案解后渐渐脱离核心舞台，第13回他已喜与学校中朋友谈举业，第56回幽榜三甲第四有「蘧来旬」等蘧家后辈名，正文未明写蘧来旬与蘧公孙的具体辈分，不作强绑。",
    "relations": [
      {
        "to": "rls-c-wanghui",
        "type": "patron",
        "label": "先相敬赠银托箱的世交长辈（蘧府故交王太守）"
      },
      {
        "to": "rls-c-luxiaojie",
        "type": "marriage",
        "label": "妻子鲁小姐（招赘鲁府，婚后以八股制义相课）"
      },
      {
        "to": "rls-c-lubianxiu",
        "type": "kin-in-law",
        "label": "岳父鲁编修，招赘自己入府"
      },
      {
        "to": "rls-c-maer",
        "type": "friend",
        "label": "相慕结交的选家马纯上，遭难时蒙他仗义九十二两赎箱"
      },
      {
        "to": "rls-c-lousan",
        "type": "friend",
        "label": "嘉兴名士交游圈里的娄府公子（荐贤会宴常客）"
      }
    ],
    "places": [
      "rls-p-jiaxing",
      "rls-p-wuzhen",
      "rls-p-yingdouhu"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-lousan",
    "name": "娄三公子",
    "nameEn": "Lou San Gongzi (Third Lou)",
    "alias": [
      "三公子",
      "娄府三公子"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "世家公子",
    "tags": [
      "好士受骗",
      "太师府"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "太师府出身的娄家三公子：与四弟好客轻财、到处礼贤下士，却屡屡被假名士与假侠客糊弄。",
    "details": "与四公子退居乡间，因倾慕高贤，派家人晋爵查新市镇盐店在监案犯，查出杨执中（杨允）侵用成本七百余两，便动支赎田款兑七百五十两代为上库并出娄府名帖具保赎出（第9回）；在船上遇刘守备冒姓打船家事，轻财好施（第9回）。与四公子一同大宴莺脰湖名士，对杨执中推荐的权勿用、侠客张铁臂皆深信不疑；张铁臂虚设人头会提革囊来骗五百两银，他们还郑重相待（第12–13回）。",
    "fate": "连着被名士骗局与人头会骗局戏弄后退回乡居生活，后文未写二人专门的结局（第56回幽榜候选名单举人档有「娄奉」、监生档有「娄瓒」，正文未明写二者与娄三、娄四公子本名的一一对应，此处不作强指）。",
    "relations": [
      {
        "to": "rls-c-qugongsun",
        "type": "friend",
        "label": "蘧公孙世侄辈名士交往圈"
      },
      {
        "to": "rls-c-lousi",
        "type": "family",
        "label": "同母/同府四弟娄四公子，一同散财好士"
      },
      {
        "to": "rls-c-yangzhizhong",
        "type": "patron",
        "label": "兑银七百五十两从盐店监中赎出的廪生"
      },
      {
        "to": "rls-c-quanwuyong",
        "type": "conflict",
        "label": "最后庇护不成、交出权勿用的娄府主人"
      },
      {
        "to": "rls-c-zhangtiebi",
        "type": "swindle",
        "label": "信以为真、赠金五百两酬谢「侠客」的娄三公子"
      }
    ],
    "places": [
      "rls-p-jiaxing",
      "rls-p-yingdouhu"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-lousi",
    "name": "娄四公子",
    "nameEn": "Lou Si Gongzi (Fourth Lou)",
    "alias": [
      "四公子",
      "娄府四公子"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "世家公子",
    "tags": [
      "好士受骗"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "太师府娄家四公子：与三哥形影不离，宽厚好客到不辨贤愚。",
    "details": "与三公子同进退：第9回查盐店呈文得知杨执中是「廪生挨贡」被寄监，即说「这也可笑的紧……今不过侵用盐商这几两银子，就要将他褫革追比，是何道理」，推动赎杨执中出狱；第11回相府荐贤、第12–13回莺脰湖名士宴与人头会，他都与三公子一同礼贤下士，直到骗局揭穿也只觉不好意思、吩咐悄悄赏猪头给家人吃下，不让人外扬（第13回）。",
    "fate": "未单独交代个人结局，与娄三公子同以「相府/太师府好士」群像留于读者印象。",
    "relations": [
      {
        "to": "rls-c-lousan",
        "type": "family",
        "label": "三哥娄三公子，形影不离的兄长"
      },
      {
        "to": "rls-c-yangzhizhong",
        "type": "patron",
        "label": "做主赎出狱的名士杨贡生"
      },
      {
        "to": "rls-c-zhangtiebi",
        "type": "swindle",
        "label": "一同被假侠客革囊猪头骗局戏耍的四公子"
      }
    ],
    "places": [
      "rls-p-jiaxing",
      "rls-p-yingdouhu"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-yangzhizhong",
    "name": "杨执中",
    "nameEn": "Yang Zhizhong",
    "alias": [
      "杨允",
      "杨贡生",
      "楊允",
      "楊貢生"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "名士清客",
    "tags": [
      "杨允",
      "假高人引介人"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "本名杨允：在新市镇盐店当管事嫖赌侵吞亏空下狱的廪生，被娄府赎出后包装成「管、乐经纶」的高人。",
    "details": "第9回县衙案卷写得清楚：「新市镇公裕旗盐店呈首：商人杨执中（即杨允），累年在店不守本分。嫖赌穿吃，侵用成本七百余两，有误国课」，因系廪生挨贡，先寄监候褫革。娄氏两公子兑银七百五十两替他上库并具名帖保状赎出（第9回）。出狱后经几度周折登娄府之门，先称杨执中，向娄氏兄弟力荐自己「当世第一等人」的朋友权勿用（第11–12回回目「杨司训相府荐贤士」），言谈高自标置，实则思想与行径多是酸儒夸张与市井圆滑；第13回权勿用被捕时还劝他「自古道蜂虿人怀，解衣去赶」，帮娄府解尴尬（第13回）。",
    "fate": "经其荐的权勿用也露出地棍本色后，名士神话渐破；第17回、第54回仍有其旧名士余绪被提及，个人死期未写。",
    "relations": [
      {
        "to": "rls-c-lousan",
        "type": "patron",
        "label": "拿钱赎自己出狱又敬礼自己的娄府公子"
      },
      {
        "to": "rls-c-lousi",
        "type": "patron",
        "label": "仗义代赔赎己出狱的娄府四公子"
      },
      {
        "to": "rls-c-quanwuyong",
        "type": "friend",
        "label": "向娄府力荐的「管、乐经纶」第一好友"
      }
    ],
    "places": [
      "rls-p-yingdouhu",
      "rls-p-jiaxing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-quanwuyong",
    "name": "权勿用",
    "nameEn": "Quan Wuyong",
    "alias": [
      "权潜斋",
      "权先生",
      "權潛齋"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "假高士",
    "tags": [
      "权潜斋",
      "地棍假贤"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "号潜斋的萧山人：被杨执中吹成「管、乐经纶、程朱学问」的当世第一高人，实为奸拐尼僧的在逃地棍。",
    "details": "第12回杨执中向娄府公子力荐此人，称其有经天纬地之才；权勿用到娄府后在众人面前满口谈「经济」「权力」与奇门纵横之术，衣着行事装疯卖怪（第12回）。就在名士宴会不久，萧山县正堂吴姓知县的关文与乌程县差人追至娄府指名要人——关文写明兰若庵僧慧远控告徒弟尼僧心远「被地棍权勿用奸拐霸占在家」，权勿用案发潜逃至此（第13回）。娄府三公子、四公子与杨执中看了关文都觉惭愧，只得把这位高人交出带走。",
    "fate": "被萧山、乌程两县差人当席从娄府拿获解案（第13回），后来第54、56回作为旧典故被提及：幽榜候选布衣档列有「权勿用」，最终钦点55人黄榜上没有他。",
    "relations": [
      {
        "to": "rls-c-yangzhizhong",
        "type": "friend",
        "label": "把自己吹成当世高人的杨执中，一同在宴后现形"
      },
      {
        "to": "rls-c-lousan",
        "type": "conflict",
        "label": "原当作座上高贤供养的权勿用，被关文指名拿人"
      }
    ],
    "places": [
      "rls-p-yingdouhu"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-zhangtiebi",
    "name": "张铁臂",
    "nameEn": "Zhang Tiebi",
    "alias": [
      "张侠客"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "假侠客",
    "tags": [
      "人头会骗局",
      "假侠客"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "以剑术侠义面目混进娄府的江湖骗子：用一只肥猪头冒充仇人头颅，骗走五百两酬谢银。",
    "details": "第12回名士宴中他自称剑客侠士、能替人报仇雪恨；娄氏公子待为上客，托他行侠义报仇之事。第12末–13初他深夜提一只沉重革囊回来，声称囊中便是仇人的首级，要求五百两银子酬谢去办事；公子赠银后打开革囊细看，里面滚出来的竟是一颗大猪头，所谓侠客早已卷款逃走（第13回开头公子命把猪头拿到厨下赏与家人们去吃，极见荒唐）。",
    "fate": "骗得五百两银后一去无踪（第13回），后文第37、54回人物闲谈旧名士时才作笑谈提及。",
    "relations": [
      {
        "to": "rls-c-lousan",
        "type": "swindle",
        "label": "以人头会侠客名义骗走五百两的骗子"
      },
      {
        "to": "rls-c-lousi",
        "type": "swindle",
        "label": "虚设人头会骗过的娄府四公子"
      }
    ],
    "places": [
      "rls-p-yingdouhu"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-luxiaojie",
    "name": "鲁小姐",
    "nameEn": "Miss Lu",
    "alias": [
      "鲁夫人",
      "魯小姐"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "才女闺秀",
    "tags": [
      "八股才女",
      "课夫课子"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "翰林鲁编修的独女：长于八股制义与诗文的真才女，偏以举业尺度苛求丈夫蘧公孙。",
    "details": "第10回因鲁编修无子，择蘧公孙招赘入府；第11回回目「鲁小姐制义难新郎」，成亲后发现丈夫虽会作诗、却不肯在八股举业上下功夫，便以女塾师般的严格管束他，教他读文章、将科举当作一门心思的正事（第11、13回）。第13回原文可见她每日拘着四岁的儿子在房里讲《四书》、读文章，蘧公孙在旁指点；待马二先生这样的举业选家来访，她听说「是个举业当行」便欣然备饭招待（第13回）。",
    "fate": "育有一子（第13回时已四岁），与蘧公孙维持夫妻关系；第14回「鲁小姐」「蘧公孙」段后不再作主要角色。",
    "relations": [
      {
        "to": "rls-c-qugongsun",
        "type": "marriage",
        "label": "丈夫蘧公孙"
      },
      {
        "to": "rls-c-lubianxiu",
        "type": "family",
        "label": "父亲鲁编修，从小教她举业制义"
      }
    ],
    "places": [
      "rls-p-jiaxing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-lubianxiu",
    "name": "鲁编修",
    "nameEn": "Hanlin Compiler Lu",
    "alias": [
      "鲁翰林",
      "魯編修"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "翰林官员",
    "tags": [
      "择婿",
      "翰林"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "翰林院编修：爱才怜才又无子，把八股举业的全部希望寄托到女婿与外孙身上。",
    "details": "第10回回目「鲁翰林怜才择婿」：因蘧公孙文章才情出众，招赘为婿；家中无子嗣，把女儿教育成制义好手，也对女婿寄望能在科举上高中，好接续家声（第10–11回）。",
    "fate": "其仕途终点与卒年在第11回后陆续被人物提及（第34回名人往事追忆中出现），具体细节未逐句核对，本条目只取第10–11回确定信息。",
    "relations": [
      {
        "to": "rls-c-qugongsun",
        "type": "kin-in-law",
        "label": "入赘女婿蘧公孙"
      },
      {
        "to": "rls-c-luxiaojie",
        "type": "family",
        "label": "独女鲁小姐（无子，寄望女婿与外孙）"
      }
    ],
    "places": [
      "rls-p-jiaxing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": false
  },
  {
    "id": "rls-c-maer",
    "name": "马二先生",
    "nameEn": "Mr. Ma Er (Ma Chunshang)",
    "alias": [
      "马纯上",
      "马静",
      "马先生",
      "馬純上",
      "馬靜"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "选家塾师",
    "tags": [
      "马静",
      "马纯上",
      "选家侠肠"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名马静字纯上的处州廪生、著名八股选家：满脑子举业理法，为人却古道热肠、三次大手笔救人于难。",
    "details": "身长八尺、面皮深黑，替书坊批选「三科乡会墨程」为生，言谈三句不离文章理法与举业，第13回提出「举业二字，是从古及今人人必要做的」，把孔子孟子唐宋八大家也全解释成各时代的「举业」（第13回）。蘧公孙敬他文章山斗，他却肯掏自己仅有的束脩余银九十二两，替一个非亲非故、还使他难做人的后生把惹祸的王惠旧枕箱赎回来销案（第14回）；游湖遇洪憨仙仙术骗局受骗后，仍拿十两银替骗子料理棺材丧葬（第15回）；同一回在西湖边见落魄拆字的少年匡超人，慷慨赠银十两、旧棉袄与鞋让他回去做小生意奉养父母（第15回）。",
    "fate": "泰伯祠大祭时受众人公推担任三献，与主祭虞博士、亚献庄征君同列行礼（第37回），是他人生少有的与真儒礼乐同台的体面时刻；第56回幽榜以本名「马静」列二甲第三名（籍贯浙江处州府人）。",
    "relations": [
      {
        "to": "rls-c-qugongsun",
        "type": "friend",
        "label": "名士蘧公孙，以文章同道相与，危急时出手相救"
      },
      {
        "to": "rls-c-honghanxian",
        "type": "swindle",
        "label": "设「烧银」幻术欺骗、死后却蒙他出十两助葬的洪憨仙"
      },
      {
        "to": "rls-c-kuangchaoren",
        "type": "mentor",
        "label": "赠银十两棉衣鞋助其回乡的落魄少年（后渐忘恩变质）"
      },
      {
        "to": "rls-c-yuyude",
        "type": "friend",
        "label": "泰伯祠大祭三献的主祭虞老先生（受推举敬服）"
      }
    ],
    "places": [
      "rls-p-jiaxing",
      "rls-p-hangzhou",
      "rls-p-xihu",
      "rls-p-taiboci"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-honghanxian",
    "name": "洪憨仙",
    "nameEn": "Hong Hanxian",
    "alias": [
      "洪仙人"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "骗子方士",
    "tags": [
      "烧银幻术",
      "假神仙"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "自称三百岁的「活神仙」：用黑煤倾银的幻术设下圈套骗人，骗局未成便病死于客邸。",
    "details": "第15回出场题诗署「天台洪憨仙题」，自称台州人、寿三百岁，在丁仙祠遇马二先生后假装谈诗论仙，以所谓烧银法术变戏法——把那些黑煤倾完，上戥子一秤竟足有八九十两重（第15回）；马二信以为真、满心欢喜收在包里，实则落入他的圈套。他旋即托故骗钱远遁，马二还替他着急（原文「这时棺材也不够买」已是他客死病亡后的转折），女婿后来当面拆穿他今年只得六十六岁、哪来的三百岁（第15回）。",
    "fate": "病故于客店（第15回），由马二先生厚道出资十两与家属共同料理棺木入殓。",
    "relations": [
      {
        "to": "rls-c-maer",
        "type": "swindle",
        "label": "被骗财却仍厚道助棺的马二先生"
      }
    ],
    "places": [
      "rls-p-hangzhou",
      "rls-p-xihu"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-kuangchaoren",
    "name": "匡超人",
    "nameEn": "Kuang Chaoren",
    "alias": [
      "匡迥",
      "超人",
      "匡二相公",
      "匡童生"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "变质儒生",
    "tags": [
      "匡迥",
      "变质典型",
      "先儒"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名匡迥号超人：从受恩人资助的贫苦孝子少年，一步步变成贪利忘义、重婚薄友、自吹「先儒」的伪君子。",
    "details": "起初在乐清乡村家贫，到杭州拆字测字为业，第15回受马二先生赠银十两与旧棉袄鞋回乡做小生意奉养病父；第16回本村失火，别人抢家什，他背出病在床上的父亲逃命，表现孝行；随后得乐清县知县赏识提拔进学做秀才（第16–17回）。父死后与景兰江等斗方诗人诗酒交游（第17–18回），结识潘三后眼界全转到银钱与门路：在潘三安排下扮作军牢换衣混进考棚，替金东崖儿子金跃做文章使其进学，得二百两笔资，又由潘三做媒招赘郑老爹第三女（第19回）。",
    "fate": "潘三入狱后托人请见，他冷言「便是我做地方官，我也是要访拿他的」拒绝探监（第20回）；进京考取教习时嫌丈人是衙门差役被给谏看轻，谎称未婚，招赘给谏外甥女辛小姐；回浙江取结才知原妻郑氏已在乡下操劳吐血病故（第20回）。船上对牛布衣、冯琢庵吹嘘「先儒匡子之神位」，被牛布衣纠正「先儒是去世之儒」，他强辩「所谓先儒者，乃先生之谓也」（第20回）。第56回幽榜以本名「匡迥」列第三甲第二十一名（贡生档、榜列均见）。",
    "relations": [
      {
        "to": "rls-c-maer",
        "type": "mentor",
        "label": "恩人兼八股选家马二先生，赠银助其返乡进学"
      },
      {
        "to": "rls-c-kuangtaigong",
        "type": "family",
        "label": "父亲匡太公，火中背出奉养，临终训以德行"
      },
      {
        "to": "rls-c-jinglanjiang",
        "type": "friend",
        "label": "引他入诗会名士圈的斗方诗人景兰江"
      },
      {
        "to": "rls-c-pansan",
        "type": "conflict",
        "label": "曾出资谋差、代考分银、做媒娶亲、带他赚钱的恩兄潘三，下狱后被其拒绝探监"
      },
      {
        "to": "rls-c-niubuyi",
        "type": "conflict",
        "label": "船上纠正其「先儒」误称、让他红了脸的老诗人"
      }
    ],
    "places": [
      "rls-p-hangzhou",
      "rls-p-daliuzhuang",
      "rls-p-leqing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-kuangtaigong",
    "name": "匡太公",
    "nameEn": "Old Kuang (Kuang Taigong)",
    "alias": [],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "贫苦农民",
    "tags": [
      "遗言",
      "德行重于功名"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "匡超人的父亲：一辈子穷苦无产的乡下老人，临终一眼看穿儿子仕途将顺时的最大危险。",
    "details": "卧病在床不能自理，儿子上府赶考二十多天就像过了两年，每日眼泪汪汪望着门外盼儿（第17回）。第16回本村失火，二儿子匡超人冒险把他从床上背出来，他成为全书「孝」的一面真实镜子。第17回临终时对两个儿子留下遗言，直说自己一生没用、一块土也没丢下、两间房子也没了（第17回）。",
    "fate": "听完匡超人应诺孝弟后瞑目而逝（第17回），就在他死后不久，儿子便在势利与银钱路上越走越远。",
    "relations": [
      {
        "to": "rls-c-kuangchaoren",
        "type": "family",
        "label": "进学的儿子匡超人，晚年最大希望也是他"
      }
    ],
    "places": [
      "rls-p-daliuzhuang"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-jinglanjiang",
    "name": "景兰江",
    "nameEn": "Jing Lanjiang",
    "alias": [
      "景本蕙",
      "景先生",
      "景蘭江"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "斗方诗人",
    "tags": [
      "头巾店诗人",
      "斗方名士"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "开两三千两头巾店生意却把本钱做诗赔光的生意人：斗方名士圈里的活标本。",
    "details": "第17–18回与匡超人结伴在诗坛诗会活动（第17回「约诗会名士携匡二」、赵雪斋诗坛等交际圈）。第19回潘三在匡超人面前毫不留情地揭他的底：「这姓景的开头巾店，本来有两千银子的本钱，一顿诗做的精光。他每日在店里，手里拿着一个刷子刷头巾，口里还哼的是‘清明时节雨纷纷’」——手做生意心做诗人，把诗当作点缀身份的玩意儿（第19回）。",
    "fate": "诗酒朋友散后未再作独立叙述，第56回幽榜最终55人黄榜第三甲第十一名列有「景本蕙」（浙江温州府人），与景兰江是否同一人，原著未点明全名互证，此处不并作同一人看待。",
    "relations": [
      {
        "to": "rls-c-kuangchaoren",
        "type": "friend",
        "label": "诗酒相伴、一同约诗会的新科举生"
      },
      {
        "to": "rls-c-pansan",
        "type": "conflict",
        "label": "背后嘲笑其做诗赔光两千两头巾店本钱的潘三"
      }
    ],
    "places": [
      "rls-p-hangzhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-pansan",
    "name": "潘三",
    "nameEn": "Pan San (Pan Ziye)",
    "alias": [
      "潘自业",
      "潘三哥",
      "潘老爹",
      "潘自業"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "衙门胥吏",
    "tags": [
      "潘自业",
      "江湖胥吏"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名潘自业的衙门豪横胥吏：在市井有真本事、有豪侠气、也干违法勾当；曾全力提携匡超人却被其反噬。",
    "details": "第17末–18回与匡超人结交，带他看市面、教他实用人情。说话极直极狠：骂景兰江那班名士是呆子、写诗把本钱做光；第19回他穿针引线替绍兴童生金跃找枪手——金东崖出了五百两求进学，潘三谈定价钱分派、给匡超人安排扮作跟班军牢混进考棚换衣代考，事后亲自交给匡超人二百两笔资，又苦口婆心劝他别乱花，做媒把抚院衙门郑老爹的第三女说给他成亲（第19回）。他行事虽狠辣有章法，对朋友却极仗义、不吝银钱。",
    "fate": "后因案遭官府查办拿问（第19末–20回，款单牵出多项罪状），在监中托蒋刑房传话请匡超人见一面叙苦情，遭匡超人冷言拒绝（第20回）；此后再未出狱露面。",
    "relations": [
      {
        "to": "rls-c-jinglanjiang",
        "type": "conflict",
        "label": "把景兰江贬得体无完肤的市井豪吏"
      },
      {
        "to": "rls-c-kuangchaoren",
        "type": "conflict",
        "label": "受过自己百两横财与娶亲之惠、却在自己下狱后冷面翻脸的匡二相公"
      }
    ],
    "places": [
      "rls-p-hangzhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-niubuyi",
    "name": "牛布衣",
    "nameEn": "Niu Buyi",
    "alias": [],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "老诗人",
    "tags": [
      "客死诗人",
      "被盗诗名"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "以布衣身份游幕卖诗的老名士：生前在官场边缘讨生活，死后诗稿反成了骗子冒名的招牌。",
    "details": "第20回在船上与冯琢庵同坐，听新科举人/教习出身的匡超人自吹「先儒匡子」，当场毫不客气地纠正他「所谓先儒者，乃已经去世之儒者；今先生尚在，何得如此称呼」，噎得匡超人强词夺理（第20回）。他以作诗为生、诗稿两本用锦面线装珍藏，题目多是「呈相国某大人」「怀督学某大人」之类拜谒名公之作（第21回牛浦所见诗题），可见生前亦在权贵幕门外奔走。",
    "fate": "第20回后半客死于芜湖关，遗嘱身后事依靠所投宿的庵中老和尚照拂，其诗稿与枕箱存于芜湖甘露庵内（第20–21回），不久即被夜宿偷念的牛浦郎偷走。第56回幽榜第三甲第九名列「牛布衣，浙江绍兴府人」。",
    "relations": [
      {
        "to": "rls-c-kuangchaoren",
        "type": "conflict",
        "label": "当面吹嘘「先儒乃先生之谓」的新贵后生"
      },
      {
        "to": "rls-c-niupulang",
        "type": "swindle",
        "label": "客死之后诗稿被其偷去、姓名遭其冒用的老诗人"
      }
    ],
    "places": [
      "rls-p-wuhuguan"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-niupulang",
    "name": "牛浦郎",
    "nameEn": "Niu Pulang (Niu Pu)",
    "alias": [
      "牛浦",
      "浦郎",
      "小牛"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "冒名骗徒",
    "tags": [
      "冒名",
      "偷诗稿",
      "幽榜牛浦"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "小香蜡店学徒：偷得两本《牛布衣诗稿》便冒名诗坛名士，走出一串骗亲骗友、招人笑柄的荒唐路。",
    "details": "父母早亡，祖父开香蜡店度日，他在浦口外婆家长大，因偷店里钱买经书、每晚到甘露庵琉璃灯下偷念，得老和尚怜悯让他在殿上桌子夜读（第21回）。一日偷开枕箱发现「牛布衣诗稿」两本，见是自己看得懂的时人诗、且满篇呈相国怀督学，欢喜得手舞足蹈，取出诗稿便把名姓换成了牛布衣（第21回）。随后与江湖老骗子牛玉圃攀认祖孙、入万雪斋盐商公馆代笔吹牛，因言语失当被牛玉圃推下河（第22–23回）；后逃至安东县黄姓人家招赘，门口大书「牛布衣代做诗文」，被无赖石老鼠冒充「长房舅舅」纠缠敲诈，又被原配牛奶奶寻夫等旧账牵连，官司不断（第23–24回）。",
    "fate": "第24回「牵连多讼事」后逐渐从主舞台退场；最辛辣的收束在第56回——幽榜最终钦点黄榜第三甲第三十名，赫然列着「牛浦，南直隶芜湖县人」，冒名者连死后都被追赠了翰林功名！",
    "relations": [
      {
        "to": "rls-c-niubuyi",
        "type": "swindle",
        "label": "偷走《牛布衣诗稿》冒充牛布衣闯荡江湖的少年"
      },
      {
        "to": "rls-c-niuyupu",
        "type": "swindle",
        "label": "冒认联宗的「叔祖」牛玉圃，后被他推下河反目"
      },
      {
        "to": "rls-c-shilaoshu",
        "type": "conflict",
        "label": "冒称「长房舅舅」上门借银讹诈的无赖石老鼠"
      }
    ],
    "places": [
      "rls-p-wuhuguan",
      "rls-p-yangzhou",
      "rls-p-andong"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-niuyupu",
    "name": "牛玉圃",
    "nameEn": "Niu Yupu",
    "alias": [],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "江湖清客",
    "tags": [
      "代笔清客",
      "江湖联宗"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "冒充诗坛前辈、在扬州盐商家吃闲饭代笔的江湖老名士：靠吹嘘官府人脉混饭，容不得后生拆穿自己。",
    "details": "第22回与牛浦郎在旅途相逢，被对方冒称的牛布衣诗名唬住，进而论起「宗谊」认作祖孙同宗，把牛浦当自己门下孙辈带在身边（第22回回目「认祖孙玉圃联宗」）。他向牛浦吹嘘自己在扬州官府相与极多、懒出门，实际是在盐商万雪斋家吃每年几百两银的代笔饭，自己住在道观子午宫享乐（第22回）；还带牛浦穿整齐衣帽去万雪斋公馆充场面，替万雪斋第七位如夫人买「雪虾蟆」等稀奇药材报销账目、显露江湖油滑（第22–23回）。",
    "fate": "因牛浦在道人面前或言语间泄了他的底、不懂规矩，二人翻脸；第23回开头即见牛浦被他作践得跌在水里、不成模样，之后各走各路。",
    "relations": [
      {
        "to": "rls-c-niupulang",
        "type": "swindle",
        "label": "攀认宗谊带在身边代笔、后因失言泄底惹怒自己的后生"
      }
    ],
    "places": [
      "rls-p-yangzhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-shilaoshu",
    "name": "石老鼠",
    "nameEn": "Shi Laoshu (Rat Shi)",
    "alias": [],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "地痞无赖",
    "tags": [
      "无赖敲诈"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "芜湖无赖老流氓：假冒牛浦的「长房舅舅」上门打秋风，专讹冒名发财者的钱。",
    "details": "第24回原文写他「是芜湖县的一个旧邻居。这人叫做石老鼠，是个有名的无赖，而今却也老了」。他打听到牛浦在安东招赘发财，一路盘缠用光后特意找上门，先以长辈身份诈近，开口便要「借几两银子用用」，里屋牛浦浑家隔着屏风看见他，竟把他误认成去年就来过的「长房舅舅」——牛浦在里间立刻否认「他哪里是我什么舅舅」，无赖泼皮嘴脸与骗子的虚伪撞个正着（第24回）。",
    "fate": "敲诈纠缠惹出安东县里连串讼事的一部分，事后未单独交代下落。",
    "relations": [
      {
        "to": "rls-c-niupulang",
        "type": "conflict",
        "label": "冒名牛布衣贴招牌卖文、怕旧人揭穿的招赘女婿"
      }
    ],
    "places": [
      "rls-p-andong"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-baowenqing",
    "name": "鲍文卿",
    "nameEn": "Bao Wenqing",
    "alias": [
      "鲍老爹",
      "鲍师父"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "戏班艺人",
    "tags": [
      "戏子义士",
      "皇明义民"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "南京有操守的老戏子：不识一字而有古君子之风，为一个素不相识的清官肯向按察司下跪求情。",
    "details": "本是教班子弄行头的戏行中人，性格自尊自重、安守本业，不做非分之事。第24回在崔按察（按察司）府下看见按察司灯下看参劾安东知县向鼎的揭帖稿，他素不相识这位县令，只因听说是好官，便在灯烛影里双膝跪下替他求情，说话恳切本分，最终使按察司收回参劾或从轻发落（第24–25回）；事后他也不居功张扬。家贫却愿给过继文书邻居，花二十两过继倪霜峰第六子倪廷璽，不肯让孩子像自己一样学戏，坚持供他读书两年、再帮家里管班，亲生父亲倪老爹去世又出几十两替他料理后事，让儿子披麻戴孝送终（第25回）。",
    "fate": "五十九岁时病故（第26回向鼎题铭旌原文「享年五十有九」），向鼎已升向道台，亲题「皇明义民鲍文卿享年五十有九之柩」并送一百两助丧。第56回幽榜二甲第十九名列「鲍文卿，南直隶江宁县人」。",
    "relations": [
      {
        "to": "rls-c-xiangding",
        "type": "patron",
        "label": "素昧平生却为救向鼎向按察司下跪求情、后蒙向鼎厚报哭祭的戏子"
      },
      {
        "to": "rls-c-baotingxi",
        "type": "family",
        "label": "义子鲍廷玺（原倪霜峰第六子倪廷璽，供读书不学戏）"
      },
      {
        "to": "rls-c-nishuangfeng",
        "type": "acquaintance",
        "label": "因日食无措把六子过继给他的亲生父亲倪老爹"
      }
    ],
    "places": [
      "rls-p-nanjing",
      "rls-p-andong"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-xiangding",
    "name": "向鼎",
    "nameEn": "Xiang Ding",
    "alias": [
      "向知府",
      "向道台",
      "向观察",
      "向太爷",
      "向鼎"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "地方官员",
    "tags": [
      "向观察",
      "知恩报德"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "由安东知县升至知府、道台的清官能员：受过戏子鲍文卿救身之恩，后真心厚报，是全书中少见的念旧知恩官员。",
    "details": "初任安东县知县时遭崔按察拟参「昏庸不职」，只因戏子鲍文卿在他门下素不相识却下跪陈情，得以被从轻宽免或未被参倒，他自己后来得知此事，对鲍文卿感恩戴德（第24–25回）；鲍文卿也曾在他手下/府中招亲扶持，鲍廷玺在其衙门里结过亲（第27回鲍廷玺自述「怎样在向太爷衙门里招亲」）。鲍文卿五十九岁病故时，他已官居向道台（铭旌落款「赐进士出身中宪大夫福建汀漳道老友向鼎」，官职由知府升观察道台，第26回回目「向观察升官哭友」），亲自登门哭吊、题写铭旌，又派管家送一百两银子助丧（第26回）。",
    "fate": "升官福建汀漳道赴任，扶危济困之义名与鲍文卿相互成全；第56回幽榜以「向鼎」列二甲第十五名（榜注浙江绍兴府人）。",
    "relations": [
      {
        "to": "rls-c-baowenqing",
        "type": "patron",
        "label": "被鲍文卿舍身求情救下的清官县令，后升向道台厚葬报恩"
      }
    ],
    "places": [
      "rls-p-andong",
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-nishuangfeng",
    "name": "倪霜峰",
    "nameEn": "Ni Shuangfeng",
    "alias": [
      "倪老爹"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "贫困手艺人",
    "tags": [
      "过继文书",
      "嘉靖十六年"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "儿女众多、穷到日食无措的父亲：亲手写文书把六子出继给戏子鲍文卿，换二十两银救全家口粮。",
    "details": "膝下弟兄六人，因家境贫困日食无措，夫妻商量后于「嘉靖十六年十月初一日」请左邻张国重、右邻王羽秋作中，立《过继文書》将第六子倪廷璽（年方十六岁）出继与鲍文卿名下为义子、改名鲍廷玺，鲍文卿拿出二十两银子给他做谢（第25回原文完整过继文书）。出继后两家来往不绝，鲍文卿并不把孩子当奴仆，反让他读书、料理家务；两年后倪老爹去世，鲍文卿拿出几十两替他办后事，还让鲍廷玺披麻戴孝送他入土（第25回）。",
    "fate": "于嘉靖十八年前后病故（过继两年后的文义，第25回「到十八岁上，倪老爹去世了」——倪廷璽时年十八，即其父死期），葬礼由鲍家厚助、鲍廷玺披麻执孝。",
    "relations": [
      {
        "to": "rls-c-baowenqing",
        "type": "acquaintance",
        "label": "立文书收二十两将幼子出继的养父"
      },
      {
        "to": "rls-c-baotingxi",
        "type": "family",
        "label": "第六子倪廷璽（出继鲍家改名鲍廷玺）"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-baotingxi",
    "name": "鲍廷玺",
    "nameEn": "Bao Tingxi (originally Ni Tingxi)",
    "alias": [
      "倪廷玺",
      "倪廷璽",
      "鲍师父"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "戏班经营者",
    "tags": [
      "倪廷璽",
      "改名过继",
      "飘零"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "本名倪廷璽：被亲生父亲过继给戏子鲍文卿的聪明少年，在鲍、倪两家情义与世俗婚事之间辗转沉浮。",
    "details": "十六岁立文书过继给鲍文卿，因「正经人家儿子」不肯被叫去学戏，供读书两年后帮他当管家理戏班；生父倪霜峰去世由养父厚葬并让他披麻戴孝（第25回）。养父鲍文卿死后，他在鲍家处境渐难，经人说合娶王太太为妻，婚后王太太嫌贫贱厨房规矩不肯做鱼「做利市」，把鱼拎尾巴往滚汤锅里一掼、溅人一脸热水，小两口闹得不可开交（第26–27回）。",
    "fate": "与失散多年的亲兄倪廷珠南京相认、抱头大哭，眼看兄长发迹（幕下年束脩千两）要买房接他同住过好日子，谁知兄长很快病逝，他上坟后盘缠用尽、仆人阿三辞去，只得当掉绸直裰换两把银子去扬州投奔季姑爷季苇萧（第27–28回）；后又随季苇萧、杜慎卿社交圈谋托办戏班，被杜慎卿引荐去求助杜少卿（第31回）。",
    "relations": [
      {
        "to": "rls-c-baowenqing",
        "type": "family",
        "label": "养父鲍文卿，出继后供读书、厚葬生父的恩人"
      },
      {
        "to": "rls-c-nishuangfeng",
        "type": "family",
        "label": "生父倪霜峰，去世时蒙养父资助披麻入土"
      },
      {
        "to": "rls-c-wangtaitai",
        "type": "marriage",
        "label": "妻子王太太，婚后厨房利市起冲突夫妻反目"
      },
      {
        "to": "rls-c-nitingzhu",
        "type": "family",
        "label": "亲胞兄倪廷珠，南京重逢抱头痛哭却很快病故"
      },
      {
        "to": "rls-c-jiweixiao",
        "type": "friend",
        "label": "内亲姑爷/季苇萧（亲兄死后投奔的扬州亲戚）"
      },
      {
        "to": "rls-c-dushenqing",
        "type": "patron",
        "label": "门下时常供奉效忠的东家杜慎卿，跪求借银办班被拒"
      }
    ],
    "places": [
      "rls-p-nanjing",
      "rls-p-yangzhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-nitingzhu",
    "name": "倪廷珠",
    "nameEn": "Ni Tingzhu",
    "alias": [
      "大太爷",
      "倪大太爷"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "幕宾师爷",
    "tags": [
      "幕宾",
      "寻弟遗恨"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "鲍廷玺（倪廷璽）失散的胞兄：在外做幕宾多年攒下束脩，寻遍各省终于找到弟弟，却来不及共享天伦。",
    "details": "二十岁出头便学会幕道在各衙门做馆，因鲍家出继而与弟弟失散，一直四处打听兄弟下落；五年前随一位知县赴广东任时在三牌楼找着旧邻，才打听到弟弟过继在鲍家、父母双亡的消息（第27回自述）。后投在姬大人幕下做幕，宾主相得，年束脩一千两银子，随姬大人由山东调到苏州巡抚任，趁在故乡附近赶紧派人满城贴红纸帖寻弟，帖上写明弟弟原名与生庚排行（第27回）。",
    "fate": "在淮清桥抚院公馆茶馆与弟弟相认、二人抱头大哭，本打算用历年节省的银子买所房子、把嫂子从京里接来与弟一家同住，不久即去世——第28回开头鲍廷玺「去上了哥哥坟」，盘缠很快花尽。",
    "relations": [
      {
        "to": "rls-c-baotingxi",
        "type": "family",
        "label": "幼弟（六弟）倪廷璽即鲍廷玺，在外寻了多年"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-wangtaitai",
    "name": "王太太",
    "nameEn": "Mrs. Wang (Bao Family)",
    "alias": [],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "市井妇人",
    "tags": [
      "夫妻反目",
      "厨房利市"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "鲍廷玺的妻子：由媒婆沈大脚说合进门，过不惯官宦旧礼规矩与贫贱家务的硬碰硬日子，弄得夫妻反目。",
    "details": "婚事由媒婆沈大脚说定，进门时不肯让鲍老太下插定（第27回沈大脚夫妇商量）。嫁到鲍家按南京风俗，新媳妇进门第三天须到厨房做一道鱼讨「富贵有余」的彩头：众人烧锅请她上锅，她坐着不动，被钱麻子老婆催了几遍才忍气吞声系上围裙进厨房，刮了三四刮连鳞也不干净，拎着鱼尾巴望滚汤锅里一掼，滚烫汤水溅了看热闹的婆娘一脸、连二色金缎衣裳也溅了（第27回）。夫妻二人为此日日怄气反目（第27回回目「王太太夫妻反目」）。",
    "fate": "夫妻矛盾不睦后，鲍廷玺在家立不住脚，加上亲兄倪廷珠去世，更加失意外出谋食（第27–28回），王太太此后未单独成篇。",
    "relations": [
      {
        "to": "rls-c-baotingxi",
        "type": "marriage",
        "label": "丈夫鲍廷玺"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-jiweixiao",
    "name": "季苇萧",
    "nameEn": "Ji Weixiao",
    "alias": [
      "季姑爷",
      "季先生",
      "葦蕭",
      "季葦蕭"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "名士帮闲",
    "tags": [
      "扬州入赘",
      "莫愁湖筹办人"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "与鲍家有姻亲关联的风流帮闲：在扬州尤家入赘当新郎，又帮杜慎卿张罗莫愁湖花榜大会。",
    "details": "与鲍廷玺有内亲关系，鲍廷玺落魄时称他为「季姑爷」（鲍廷玺被他称作「姑老爷/姑丈」的姻亲称呼往来）。第28回鲍廷玺寻到扬州兴教寺问下处，和尚说他在五城巷引行公店隔壁尤家招亲，鲍廷玺赶去正撞见他戴新方巾、穿银红绸直裰陪喜酒（第28回回目「季苇萧扬州入赘」）。后他在南京又与杜慎卿、萧金铉、季恬逸、诸葛佑（诸葛天申）等名士清客交游（第29回），与杜慎卿在莫愁湖策划戏曲旦脚大会，听到评选色艺出一榜的点子高兴得跳起来（第30回）。",
    "fate": "随杜慎卿一场豪华花榜盛会后渐渐淡出主线，第33、46、47回仍有南京文人圈交游身影。",
    "relations": [
      {
        "to": "rls-c-baotingxi",
        "type": "friend",
        "label": "鲍姑老爷（落魄时来扬州投奔自己的姻亲长辈）"
      },
      {
        "to": "rls-c-dushenqing",
        "type": "friend",
        "label": "同游南京、合伙操办莫愁湖花榜大会的好友"
      }
    ],
    "places": [
      "rls-p-yangzhou",
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-dushenqing",
    "name": "杜慎卿",
    "nameEn": "Du Shenqing (Du Qian)",
    "alias": [
      "杜倩",
      "杜十七",
      "慎卿",
      "杜慎卿"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "贵族名士",
    "tags": [
      "杜倩",
      "莫愁湖花榜",
      "杜少卿堂兄"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名杜倩字慎卿的天长杜氏名门公子：有真才情、爱风雅排场与男色风月，精打细算下却把钱留着等科举高中。",
    "details": "府第显赫：家里七大房，做礼部尚书的太老爷、中过状元的大老爷、做赣州知府的伯父，满门簪缨（第31回自述）。他有文名，江东郡县诗赋合考他常拿首卷，却自谦「一时应酬之作，何足挂齿」（第29回）；性情风雅却又癖好娈童少俊，在神乐观访友、莫愁湖大会，把通省梨园子弟一百几十班旦脚全召到湖亭一人做一出戏，暗记身段模样，评选色艺双绝者列榜贴通衢，每人酬五钱银子、荷包、诗扇（第30回）。",
    "fate": "在莫愁湖大会上挥金如土，却在鲍廷玺跪求借几百两重整戏班时拒绝——明言家中虽有几千现银却收着不敢动，要留着「这一两年内要中」做科场使费；随后转而把堂弟杜仪（号少卿）夸成挥霍小孟尝荐给鲍廷玺（第31回）。第56回幽榜正式黄榜以本名「杜倩」列二甲第七名（与其堂弟杜仪的一甲第三名探花分开，不可混作一人）。",
    "relations": [
      {
        "to": "rls-c-jiweixiao",
        "type": "friend",
        "label": "风月雅集同调季苇萧，替其操办园林花榜"
      },
      {
        "to": "rls-c-baotingxi",
        "type": "patron",
        "label": "想借几百两银子重整戏班过日子的鲍师父"
      },
      {
        "to": "rls-c-dushaoqing",
        "type": "family",
        "label": "同族堂弟杜仪（号少卿，行二十五），不肯借钱给他便转荐鲍廷玺去找他"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-dushaoqing",
    "name": "杜少卿",
    "nameEn": "Du Shaoqing (Du Yi)",
    "alias": [
      "杜仪",
      "杜少爷",
      "少卿先生",
      "杜儀"
    ],
    "faction": "rls-f-zr",
    "factionLabel": "真儒与清峻出处者",
    "kind": "真儒豪士",
    "tags": [
      "杜仪",
      "杜探花",
      "轻财辞官"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名杜仪号少卿：杜慎卿口中「不像一万银子家私、却像十几万」的大老官，也是全书最坦荡脱俗、轻财重情的真名士。",
    "details": "杜宗伯之后、天长杜府二十五房少爷，家产本近万银子，却听见别人诉苦便大捧给人家用、极爱做大老官（第31–32回）。平居豪举送同乡师友、厚奉娄太爷娄焕文，卖田散财迁居南京利涉桥河房（第32–33回）。初到南京就携娘子同游清凉山，在姚园八角亭拿赤金杯痛饮，大醉后拉着娘子的手大笑走出园门，在冈子上走了一里多路，毫不理会旁人眼光（第33回）。世叔李大人举荐他进京做官，他走河房后窗雇船回家，包头装病「得了暴病」，娘子笑他「粧病」，他答「放着南京这样好玩的所在……为什么送我到京里去」（第34回）。",
    "fate": "在扬子江畔做个自由的布衣名士，与虞博士、迟衡山、庄绍光、武书同道修礼乐，又欣赏奇女子沈琼枝、资助郭孝子（第37–41回），散尽家财后坦然以卖文为活（第44回）。第56回幽榜皇帝亲点状元榜眼探花——探花（一甲第三名）正是本名「杜仪」！",
    "relations": [
      {
        "to": "rls-c-dushenqing",
        "type": "family",
        "label": "堂房兄长杜慎卿（第31回向鲍廷玺介绍其性情家底）"
      },
      {
        "to": "rls-c-duniangzi",
        "type": "marriage",
        "label": "妻子娘子（夫人），同游清凉山、知情装病辞征的知己"
      },
      {
        "to": "rls-c-louhuanwen",
        "type": "patron",
        "label": "厚奉并送别赠资的杜府老尊长娄太爷"
      },
      {
        "to": "rls-c-chihengshan",
        "type": "friend",
        "label": "倡修泰伯祠、兴复礼乐志同道合的好友"
      },
      {
        "to": "rls-c-yuyude",
        "type": "friend",
        "label": "推重诗才与德行的国子监虞博士（忘年知己）"
      },
      {
        "to": "rls-c-zhuangshaoguang",
        "type": "friend",
        "label": "相邀与虞博士一同携樽访游的庄征君"
      },
      {
        "to": "rls-c-wushu",
        "type": "friend",
        "label": "常相唱和的好朋友武正字（字正字）"
      },
      {
        "to": "rls-c-guoxiaozi",
        "type": "friend",
        "label": "豪侠孝子郭铁山，敬其万里寻父之志"
      },
      {
        "to": "rls-c-shenqiongzhi",
        "type": "friend",
        "label": "见识巾帼奇气、不以风尘视之的奇女子沈琼枝"
      }
    ],
    "places": [
      "rls-p-nanjing",
      "rls-p-taiboci",
      "rls-p-qingliangshan"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-duniangzi",
    "name": "杜娘子",
    "nameEn": "Du Shaoping’s Wife",
    "alias": [
      "娘子",
      "拙荆"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "名士之妻",
    "tags": [
      "粧病知己",
      "杜少卿妻"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "杜少卿的妻子：性情温和旷达、夫妻如友，既陪他游山饮酒，也懂得欣赏他的不肯做官。",
    "details": "杜少卿卖田迁居南京与她商量，她虽然舍不得但「依了」，跟丈夫商量定了便同往（第33回）。第34回杜少卿装病躲邓老爷登门催征，她在旁笑他：「朝廷叫你去做官，你为什么粧病不去？」听完丈夫一番不愿离家受冻、只想春秋同游看花吃酒的道理后，她并不责备，夫妻二人一起把病装得像模像样把知县搪塞过去（第34回）。",
    "fate": "随杜少卿定居南京河房，第41回沈琼枝听说她与杜少卿同住南京，主动提出「我就到府拜谒夫人，好将心事细说」——成为两位奇女子精神相认的纽带。",
    "relations": [
      {
        "to": "rls-c-dushaoqing",
        "type": "marriage",
        "label": "丈夫杜少卿"
      },
      {
        "to": "rls-c-shenqiongzhi",
        "type": "friend",
        "label": "听她谈艺、佩服其独立的沈家姑娘"
      }
    ],
    "places": [
      "rls-p-nanjing",
      "rls-p-qingliangshan"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-louhuanwen",
    "name": "娄焕文",
    "nameEn": "Lou Huanwen",
    "alias": [
      "娄太爷",
      "婁煥文"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "杜府老仆",
    "tags": [
      "娄太爷",
      "忠仆遗言"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "杜家几代尊贵的老家人「娄太爷」：临终（临去）有直言劝主，杜少卿视之如尊长厚养厚赠。",
    "details": "第31回韦四太爷等宾客与娄太爷在杜府相聚，杜少卿对这位家中长辈般的老人十分恭敬（第31回回目上有「天长县同访豪杰」）；第32回回目下句「娄焕文临去遗言」，他要回故乡，杜少卿舍不得却亲自张罗路费、派人护送，临走娄焕文向杜少卿留下诚恳的劝诫之言，杜少卿哭着拜受（第32回）。",
    "fate": "返乡后不久去世——幽榜候选及榜文里「娄焕文」赫然列在二甲第十名（榜注南直隶江宁县人），追入已故儒修金榜，可与他当年的遗言相证。",
    "relations": [
      {
        "to": "rls-c-dushaoqing",
        "type": "patron",
        "label": "敬养自己的杜家贤公子（临去以遗言相规）"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-chihengshan",
    "name": "迟衡山",
    "nameEn": "Chi Hengshan",
    "alias": [
      "迟先生"
    ],
    "faction": "rls-f-zr",
    "factionLabel": "真儒与清峻出处者",
    "kind": "礼乐儒者",
    "tags": [
      "修礼泰伯",
      "古乐祀典"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "倡议重修泰伯祠、以礼乐救士风的名儒：泰伯祠大祭的总设计者与实务操办人。",
    "details": "眼看当时士人追逐功名、礼乐崩坏，与杜少卿志同道合，最先提出集资修泰伯祠、按古礼乐器修明祀典（第33回回目「迟衡山朋友议礼」），又奔走各地联络有志士绅（第34–35回）。第37回他恭恭敬敬到南京国子监博士署公请虞育德老先生主祭，说「祭的是大圣人，必要个贤者主祭，方为不愧」，商定四月初一日正祭、先一日到祠斋戒；正祭前日他带着武书等人安排乐器、祝版、香案、麾、庭燎、盥盆，分班请司球、司琴、司瑟、司管、司鼓、司祝、司敔、笙箫编钟编磬之人各执其器（第37回）。",
    "fate": "泰伯祠大祭后与杜少卿同为引赞躬逢其盛，晚年名士散后仍念旧交；第56回幽榜黄榜二甲第二名列「迟均」（南直隶句容县人），本数据集据正文与榜列顺序人物对应关系注为同一名士，具体以第37回「迟衡山」礼乐事绩为主。",
    "relations": [
      {
        "to": "rls-c-dushaoqing",
        "type": "friend",
        "label": "赞助礼乐大祭、与已同任引赞的好友"
      },
      {
        "to": "rls-c-yuyude",
        "type": "friend",
        "label": "敬其贤能主祭的倡议人迟衡山"
      }
    ],
    "places": [
      "rls-p-nanjing",
      "rls-p-taiboci"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": false
  },
  {
    "id": "rls-c-zhuangshaoguang",
    "name": "庄绍光",
    "nameEn": "Zhuang Shaoguang (Zhuang Shangzhi)",
    "alias": [
      "庄尚志",
      "庄征君",
      "莊尚志",
      "莊徵君"
    ],
    "faction": "rls-f-zr",
    "factionLabel": "真儒与清峻出处者",
    "kind": "征君隐士",
    "tags": [
      "庄尚志",
      "庄征君",
      "辞爵还湖"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名庄尚志字绍光：天子两道上谕征召、赐禁中乘马的「庄征君」，却不恋官场荣华，辞爵归隐元武湖。",
    "details": "以学问品行著称，经礼部侍郎徐基荐举于朝廷，内阁于十月初二、初三连续下旨召他入朝引见、便殿朝见，天子特赐他在禁中骑马，派太监牵着御马、跪着坠蹬扶他上马，荣宠之极（第35回上谕与原文）。面圣时从容应对天子求贤问道，却不肯借此钻营富贵，坚持还山（第35回回目「圣天子求贤问道 庄征君辞爵还家」）；回南京后住进天子赐给他的元武湖湖岛住所，轻易不肯出来会见俗客，连来拜的客人也要挑着见（第36回）。",
    "fate": "在元武湖清修养静，后应众贤之约出山担任泰伯祠大祭的亚献（与主祭虞育德并列，第37回）；郭孝子西行求书时，他听说其孝行也主动写一封书信并赠四两银子助盘缠（第38回）。第56回幽榜皇帝钦点一甲第二名「庄尚志」——即榜眼！",
    "relations": [
      {
        "to": "rls-c-dushaoqing",
        "type": "friend",
        "label": "相知相敬、文酒相邀的杜少卿"
      },
      {
        "to": "rls-c-yuyude",
        "type": "friend",
        "label": "泰伯祠大祭主祭虞博士，曾亲赴湖上相访"
      }
    ],
    "places": [
      "rls-p-yuanwuhu",
      "rls-p-taiboci"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-yuyude",
    "name": "虞育德",
    "nameEn": "Yu Yude (Yu Boshi)",
    "alias": [
      "虞博士",
      "虞果行",
      "虞老先生",
      "果行",
      "虞育德"
    ],
    "faction": "rls-f-zr",
    "factionLabel": "真儒与清峻出处者",
    "kind": "真儒祭酒",
    "tags": [
      "虞果行",
      "虞状元",
      "泰伯主祭"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名育德字果行：五十岁中进士照实填年庚被授闲官的真儒，补南京国子监博士，泰伯祠大祭的主祭，幽榜钦点状元。",
    "details": "家乡在应天苏州府常熟县麟绂镇，父亲因梦见《易经》一句「君子以果行育德」给他取名育德字果行（第36回）。自幼丧母，十四岁丧父，由父亲生前好友祁太公抚养课读。五十岁殿试履历上不跟众人一样虚报年龄，只填实在年庚五十岁，天子说「这虞育德年纪大了，着他去做一个闲官罢」，补授南京国子监博士——他反而欢喜说「南京好地方！有山有水，又和我家乡相近」，只求一家团聚、强于穷翰林（第36回）。",
    "fate": "在任上温和诚信、接济贫寒、不与人争名（诸多弟子武书、门人等环绕）；第37回主祭泰伯祠行古礼乐，使南京名坛鼎盛一时，连后来的王玉辉都叹「当年南京有虞博士在这里，名坛鼎盛」（第48回）。第56回幽榜三鼎甲状元（一甲第一名）正是他！",
    "relations": [
      {
        "to": "rls-c-dushaoqing",
        "type": "friend",
        "label": "有奇才而又轻财好士的杜少卿"
      },
      {
        "to": "rls-c-zhuangshaoguang",
        "type": "friend",
        "label": "主祭泰伯祠时任亚献的庄征君（元武湖主人）"
      },
      {
        "to": "rls-c-chihengshan",
        "type": "friend",
        "label": "公请主祭泰伯祠的虞博士"
      },
      {
        "to": "rls-c-wushu",
        "type": "mentor",
        "label": "国子监学生武书（受老友王侍读托关照的门人）"
      },
      {
        "to": "rls-c-maer",
        "type": "friend",
        "label": "三献马纯上先生，古礼祭祀共同敬事"
      },
      {
        "to": "rls-c-guoxiaozi",
        "type": "patron",
        "label": "感念恩德却未当面受名的孝子（虞博士叮嘱不要说是我出的）"
      }
    ],
    "places": [
      "rls-p-nanjing",
      "rls-p-taiboci"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-wushu",
    "name": "武书",
    "nameEn": "Wu Shu (courtesy name Zhengzhi)",
    "alias": [
      "武正字",
      "正字兄",
      "武書"
    ],
    "faction": "rls-f-zr",
    "factionLabel": "真儒与清峻出处者",
    "kind": "国子监生",
    "tags": [
      "武正字",
      "事母至孝",
      "杜少卿挚友"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名书字正字：事母至孝、有真才情的国子监生，因家贫不会八股却考进学的才子，虞博士门生、杜少卿好友。",
    "details": "第36回翰林院侍读王老先生活生前特意托虞博士到南京照顾自己的门人武书，介绍「姓武，名书，字正字；这事母至孝，极有才情」（按原文「这人事母至孝」）。武书自己向虞博士坦白读书缘起：门生并不会作八股文章，只因后来穷之无奈、求个馆也没得做，没奈何寻两篇念念学学，随便去考竟就进了学（第36回原文）——反照那些苦读八股二十余次不中的人。",
    "fate": "在杜少卿、虞博士、迟衡山之间穿针引线（如引见郭孝子、夜访沈琼枝，第37–41回；第38回郭孝子缺盘缠，他与杜少卿一样回家当衣服——他当二两银子相助）；泰伯祠大祭亦在执事人员之列。第56回幽榜以本名「武书」列二甲第四名（籍贯南直隶江宁县人）。",
    "relations": [
      {
        "to": "rls-c-yuyude",
        "type": "mentor",
        "label": "国子监老师虞博士，感其关照"
      },
      {
        "to": "rls-c-dushaoqing",
        "type": "friend",
        "label": "文酒同游、一同夜访沈琼枝的好友"
      },
      {
        "to": "rls-c-guoxiaozi",
        "type": "friend",
        "label": "以孝行相交、竭力帮凑的孝子"
      },
      {
        "to": "rls-c-shenqiongzhi",
        "type": "friend",
        "label": "与杜少卿同来谈诗相识、赞她有奇气的武书"
      }
    ],
    "places": [
      "rls-p-nanjing",
      "rls-p-taiboci"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-guoxiaozi",
    "name": "郭孝子",
    "nameEn": "Guo Xiaozi (Guo Li)",
    "alias": [
      "郭力",
      "郭铁山",
      "郭鐵山"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "孝义侠客",
    "tags": [
      "郭力",
      "郭铁山",
      "万里寻父"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名郭力字铁山：武艺高强、性情刚毅的孝子，二十年走遍天下寻访降顺宁王亡命出家的父亲。",
    "details": "湖广长沙人（第56回榜注），二十年走遍天下寻访父亲，声名被士林称为「有名的郭孝子」（第37回武书介绍）。第37回他与杜少卿、武书相识后，武书附耳告诉杜少卿底细：他父亲「曾在江西做官，降过宁王，所以逃窜在外」（第37回原文）——这是一个让江南名士听了都骇然的罪臣家庭背景。经虞博士匿名出十两并写书、杜少卿当衣四两、武书当银二两、庄征君赠四两书银，凑足二十两与两封书信（给西安尤公、成都东山萧昊轩）西行（第38回）。",
    "fate": "翻山越岭途中在深山遇猛虎、失足跌在冰凌上冻伤手脚（第38回写其冻僵跌涧又醒来），历尽艰险到成都府外四十里小庵中找见已做和尚的父亲，下跪痛哭，父亲却冷面不认（说贫僧没有儿子），最后终求得父亲骸骨归葬故里（第39回萧昊轩语「他今求的他太翁骸骨归葬，也算了过一生心事」）。第56回幽榜黄榜以本名「郭力」列二甲第九名（湖广长沙府人）。",
    "relations": [
      {
        "to": "rls-c-yuyude",
        "type": "patron",
        "label": "匿名赠十两盘缠并修书助其寻父的虞博士"
      },
      {
        "to": "rls-c-dushaoqing",
        "type": "friend",
        "label": "留宿相待、当衣凑银助其寻父的杜少卿"
      },
      {
        "to": "rls-c-wushu",
        "type": "friend",
        "label": "引见给杜少卿、当银相助的武书"
      },
      {
        "to": "rls-c-xiaoyunxian",
        "type": "friend",
        "label": "在成都因尤公书信结交萧家而结识的萧云仙（父辈旧谊）"
      }
    ],
    "places": [
      "rls-p-chengdu"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-xiaoyunxian",
    "name": "萧云仙",
    "nameEn": "Xiao Yunxian (Xiao Cai)",
    "alias": [
      "萧采",
      "蕭雲仙",
      "蕭采"
    ],
    "faction": "rls-f-zr",
    "factionLabel": "真儒与清峻出处者",
    "kind": "儒侠将领",
    "tags": [
      "萧采",
      "青枫城",
      "儒侠"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "本名萧采：有绝世弹子硬功的少年儒侠，先救高僧脱险，后率军筑边城兴文教，却因工部核账赔累罢官。",
    "details": "四川成都萧昊轩之子，在明月岭打弹子百步穿杨（一里山冈弹子打铜钱大白石百发百中），受老妇人指引从药酒陷阱里救下被响马恶僧赵大掳去的小庵里的海月禅林老和尚，第39回回目「萧云仙救难明月岭」即此。他本不愿离家远游，在父亲萧昊轩「借口不肯前去，便是贪图安逸……乃是不孝之子」的严训下，投到与父亲有旧的督师平少保（名平治）帐下效力（第39回）。",
    "fate": "随军收复边城青枫城后，奉命督筑城垣三四年：起十围城墙六座城门、五处衙署，出榜招流民居住，亲自指点开凿沟渠水利，还建先农坛、办学校教化百姓把乡野子弟教知读书体面（第40回）。然而城工上报工部核算，被以「水草附近烧造甚便、流民可作工役」为由核减报销银七千五百二十五两有零，着落在他名下赔补，无力赔出落得罢官回乡（第40回）；第40回回目上句「萧云仙广武山赏雪」写他失意后登广武山叹英雄用武之地不在。第56回幽榜黄榜二甲第一名正是他的本名「萧采」（四川成都府人）！",
    "relations": [
      {
        "to": "rls-c-guoxiaozi",
        "type": "friend",
        "label": "少年英雄萧云仙（其父与郭力是早年齐名的武友）"
      }
    ],
    "places": [
      "rls-p-chengdu",
      "rls-p-qingfengcheng"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-shedanian",
    "name": "沈大年",
    "nameEn": "Shen Danian",
    "alias": [],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "常州贡生",
    "tags": [
      "沈琼枝之父",
      "官司输于关节"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "沈琼枝的父亲：一个想靠名教面子护住女儿的穷贡生，却在盐商银钱关节面前被官府一口咬成「刁棍」。",
    "details": "常州府贡生，将女儿沈琼枝许给江都大盐商宋为富为妻（以为明媒正娶做正室），谁知女儿送到宋府，宋为富打发家人传话说「老爷叫把新娘就抬到府里去，沈老爷留在旗下店里」——明摆着当妾充房，沈大年当场意识到「他分明拿我女儿做妾」，立刻到江都县喊状（第40回）。知县起初还批了几句公道话（说沈大年既是常州贡生也是衣冠中人，怎么肯把女儿给人做妾、盐商豪横一至如此），次日宋家打通关节送来诉呈后，知县立刻倒戈，反批「何至自行私送上门……显系做妾可知」，把沈大年说成架词混渎；沈大年又补呈一张，知县大怒说他是个「刁健讼棍」，一张批、两个差人押解他回常州去（第40回）。",
    "fate": "被差人押解离江都，女儿沈琼枝此后独自抗争；第56回幽榜贡生档4人中有「沈大年」，但他未出现在最终55人钦点黄榜内。",
    "relations": [
      {
        "to": "rls-c-shenqiongzhi",
        "type": "family",
        "label": "独女沈琼枝，为护她不为妾而告状"
      },
      {
        "to": "rls-c-songweifu",
        "type": "conflict",
        "label": "把女儿许为正室却骗作妾的盐商宋为富，告官反被其银钱关节斗败"
      }
    ],
    "places": [
      "rls-p-yangzhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-songweifu",
    "name": "宋为富",
    "nameEn": "Song Weifu",
    "alias": [
      "宋盐商",
      "宋老爷",
      "宋為富"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "盐商豪绅",
    "tags": [
      "盐商",
      "骗婚纳妾"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "江都县豪横盐商：用钱开路买通官府，把明媒正娶骗来的良家女子当作妾室收房。",
    "details": "家财豪富、与江都县衙内外关节熟稔。以正室婚聘名义娶沈大年之女沈琼枝，人一到便吩咐抬入府里做妾，把亲家沈老爷晾在旗下店（第40回）。面对沈大年告状，宋家晓得利害，马上叫小司客具诉呈、打通关节，次日知县批词立刻偏向宋家，还把沈大年押解回常州（第40回）。在药房里看着药匠弄人参时听家人报沈琼枝出逃的言语，他气得脸红跳脚，即刻动用官府关系缉拿（第40–41回），后来反诬沈琼枝偷窃宋家银两潜逃（第41回知县转述指控）。",
    "fate": "官司依仗银钱暂占上风，但未能留住沈琼枝；此后再未登场，原著未交代其个人结局。",
    "relations": [
      {
        "to": "rls-c-shedanian",
        "type": "conflict",
        "label": "告他的常州贡生，买通知县将他断输成「刁健讼棍」押回原籍"
      },
      {
        "to": "rls-c-shenqiongzhi",
        "type": "conflict",
        "label": "一心想收作小妾却被连夜逃走的沈琼枝，事后反诬她偷银私奔"
      }
    ],
    "places": [
      "rls-p-yangzhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-shenqiongzhi",
    "name": "沈琼枝",
    "nameEn": "Shen Qiongzhi",
    "alias": [
      "毗陵女士",
      "沈姑娘",
      "沈女士",
      "沈瓊枝"
    ],
    "faction": "rls-f-zr",
    "factionLabel": "真儒与清峻出处者",
    "kind": "奇女子诗人",
    "tags": [
      "卖文自立",
      "槐树诗",
      "幽榜三甲第一"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "常州贡生沈大年之女：会写诗、精顾绣、通武艺，不甘做盐商妾连夜出逃，在南京靠卖诗文自立，幽榜唯一女才子。",
    "details": "被父亲以正室之聘许给宋为富，发觉被骗为妾后果断收拾金银衣饰连夜逃奔南京（第40回末–41回初），在利涉桥边王府塘手帕巷挂出招牌：「毗陵女士沈琼枝，精工顾绣，写扇作诗」（第41回）。面对南京满城好事者视她为私门暗娼或江湖女盗、无赖恶少尾随买香囊讹诈，她毫不怯懦，亲自支支喳喳痛骂退一群喇子（第41回）。她与杜少卿、武书倾心交谈时说：「我在南京半年多，凡到我这里来的，不是把我当作倚门之娼，就是疑我为江湖之盗。两样人皆不足与言。」并登门拜见杜夫人细说心事（第41回）。",
    "fate": "后因宋家控告被江都差人拿获解县，知县命她以堂下槐树为题当面赋诗，她立成七言八句又快又好，知县赏鉴查点行装知她与本地名士倡和，签批关文押送江都，又暗写密信托江都县同年「开释此女，断还伊父，另行择婿」（原著明写「此是后事不题」，**最终归宿并未明写**）。离县后船上差人向她索要水脚钱，她一毛不拔跳上岸要走，被差人追赶时竟使出武术一招把差人打个仰八叉（第41回末）。第56回幽榜黄榜以「沈琼枝」列**第三甲第一名**，是最终55人榜文里唯一的女子！",
    "relations": [
      {
        "to": "rls-c-shedanian",
        "type": "family",
        "label": "父亲沈大年（常州贡生）"
      },
      {
        "to": "rls-c-songweifu",
        "type": "conflict",
        "label": "用正室名义骗婚、买通官府缉拿她的盐商"
      },
      {
        "to": "rls-c-dushaoqing",
        "type": "friend",
        "label": "南京最敬重、愿将心事细说的豪侠知己杜少卿"
      },
      {
        "to": "rls-c-wushu",
        "type": "friend",
        "label": "陪杜少卿夜访、又觉她有豪侠光景的武正字（武书）"
      },
      {
        "to": "rls-c-duniangzi",
        "type": "friend",
        "label": "慕名登门拜谒、愿把心事细说的杜夫人"
      }
    ],
    "places": [
      "rls-p-yangzhou",
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-tangyou",
    "name": "汤由",
    "nameEn": "Tang You",
    "alias": [
      "汤大爷",
      "汤大公子"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "军门公子",
    "tags": [
      "汤由",
      "汤镇台长子"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "贵州镇远总兵汤镇台（汤奏）的大公子：省城应试落榜大骂主考，转头投入苗疆军营的武门长子。",
    "details": "与弟汤实同到省城参加乡试，等待二十多天取进墨卷、满心想中举，结果揭榜后弟兄两个都没中，在寓处足足气了七八天，领出落卷各三本「都三篇不曾看完」，两个人伙着大骂帘官、主考不通（第42回原文「汤由三本，汤实三本」）。正在大骂时，贵州镇远府的家人来送家信，带来父亲在苗疆军情消息（第42末–43回）。",
    "fate": "后往贵州父亲镇远营中办事（第43回「汤大爷、汤二爷领得落卷来」前后家信衔接、回目「野羊塘将军大战 歌舞地酋长劫营」），在军中有涉险经历；幽榜监生档9人有「汤由」，最终55人黄榜三甲第二十四名列「汤由，南直隶仪征县人」。",
    "relations": [
      {
        "to": "rls-c-tangzhentai",
        "type": "family",
        "label": "父亲汤镇台（总兵汤奏）"
      },
      {
        "to": "rls-c-tangshi",
        "type": "family",
        "label": "胞弟汤实，一同下场应试一起落榜同骂考官"
      }
    ],
    "places": [
      "rls-p-wuhe"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": false
  },
  {
    "id": "rls-c-tangshi",
    "name": "汤实",
    "nameEn": "Tang Shi",
    "alias": [
      "汤二爷",
      "汤二公子"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "军门公子",
    "tags": [
      "汤实",
      "汤镇台次子"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "汤镇台的二公子：与兄汤由一同乡试落第、一起痛骂考官，后随兄赴父亲军中。",
    "details": "第42回与兄汤由同住寓处应考，放榜双双落榜，领落卷各三本，都是三篇不曾看完便生气骂人；「家人苗疆报信息」后跟着兄长卷进父亲军营与苗疆部落军事线（第42–43回，第43回开头家人报贵州来信、回目「歌舞地酋长劫营」）。",
    "fate": "在军中随父经历镇远军务后回归家族；在幽榜91人候选监生档中有「汤实」，但最终55人钦点黄榜上未列其名。",
    "relations": [
      {
        "to": "rls-c-tangzhentai",
        "type": "family",
        "label": "父亲汤镇台（总兵汤奏）"
      },
      {
        "to": "rls-c-tangyou",
        "type": "family",
        "label": "胞兄汤由"
      }
    ],
    "places": [
      "rls-p-wuhe"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": false
  },
  {
    "id": "rls-c-tangzhentai",
    "name": "汤镇台",
    "nameEn": "General Tang (Tang Zou)",
    "alias": [
      "汤奏",
      "汤总镇",
      "湯奏",
      "湯總鎮"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "边镇武将",
    "tags": [
      "汤奏",
      "武途名将",
      "非汤奉"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "本名汤奏的贵州镇远总兵：身经百战平定边地苗民起事，战功反遭文官上司压抑，功高归乡反失官场人情。",
    "details": "第42回回目末「家人苗疆报信息」引出其边镇军情，第43回回目「野羊塘将军大战 歌舞地酋长劫营」写其在野羊塘与苗寨首领间的大战与夜袭劫营之战，他率部平定变乱（第43回）。然而边地战功并未换来文官赏识：第44回回目「汤总镇成功归故乡 余明经把酒问葬事」，雷太守馈以代席四两银子便草草饯行，他在地方上因不事逢迎而与上官相左，最终交卸兵权解甲归乡（第43–44回）。",
    "fate": "归乡后与五河县地方士绅（余大先生等）同席饮酒（第44回）；第56回幽榜正式黄榜二甲第五名「汤奏，南直隶仪征县人」即他本名，武途出身3人档亦列「汤奏」。注意与第4–5回广东高要县知县汤奉严格区分。",
    "relations": [
      {
        "to": "rls-c-tangyou",
        "type": "family",
        "label": "长子汤由（乡试落榜后赴军中效力）"
      },
      {
        "to": "rls-c-tangshi",
        "type": "family",
        "label": "次子汤实（与兄同科落榜后同赴军门）"
      },
      {
        "to": "rls-c-yudaxiansheng",
        "type": "friend",
        "label": "归乡后同席把酒论葬事的余明经"
      }
    ],
    "places": [
      "rls-p-wuhe"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": false
  },
  {
    "id": "rls-c-yudaxiansheng",
    "name": "余大先生",
    "nameEn": "Mr. Yu Senior",
    "alias": [
      "余明经",
      "余老师"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "老贡生塾师",
    "tags": [
      "余明经",
      "礼义廉耻之叹"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "五河县余家长兄、贡生（明经）：心地厚道却不通世故，在外惹出祸事躲进南京表弟杜少卿家避难。",
    "details": "第44回与汤镇台把酒论葬事（回目「余明经把酒问葬事」），不久老家五河县出事，弟弟写家书给他叫他千万不可回家、安心住在杜少卿表弟处（第45回开头信文）。他为人尚古礼、好面子，后因故离开南京回五河奔丧祭母（第45–47回），与虞华轩等本地人家往来；第47回在节孝祠前看见方六房以满城功名牌匾排场和戏酒挤占本家礼位、连祭桌都无处安放，气得在街头发感叹：「我们县里，礼义廉耻，一总都灭绝了！」（第47回原文）。",
    "fate": "回五河料理家事与母丧后，为谢杜少卿又和二弟准备渡江去南京拜谢（第46回开头自述），在名士圈与乡土庸俗之间来回穿插。",
    "relations": [
      {
        "to": "rls-c-tangzhentai",
        "type": "friend",
        "label": "致仕回乡后宴饮相交的汤总镇"
      },
      {
        "to": "rls-c-yuerxiansheng",
        "type": "family",
        "label": "胞弟余二先生（名余持），替自己跑官司担惊受怕"
      },
      {
        "to": "rls-c-yuhuaxuan",
        "type": "friend",
        "label": "请他坐馆、席间同赏料丝灯的五河世家虞华轩"
      },
      {
        "to": "rls-c-wangyuhui",
        "type": "mentor",
        "label": "带着帖子和三部书志向前来拜入门下、论兄长的徽州老秀才"
      },
      {
        "to": "rls-c-chenglaodie",
        "type": "acquaintance",
        "label": "在虞府酒席上同坐寒暄的田产掮客"
      }
    ],
    "places": [
      "rls-p-wuhe",
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-yuerxiansheng",
    "name": "余二先生",
    "nameEn": "Mr. Yu Second",
    "alias": [
      "余持",
      "余二哥",
      "二先生"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "五河生员",
    "tags": [
      "余持",
      "代兄受过",
      "公堂争辩"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "名余持的秀才（生员）：替兄分担官司、跑腿受气，在衙门里靠一张借文凭据争辩求生。",
    "details": "第45回无为一桩被参知州赃案发出关文，指名五河县「贡生余持」有过赃一款，差人到县要提他。他在知县堂上跪下据理力争：「关文上要的是贡生余持，生员离出贡还少十多年哩。」知县问县里可另有「余持贡生」，礼房书办却回说「他余家就有贡生，却没有个余持」（第45回公堂原话——同名错名与家族隐情搅成一团）。余二先生想走差人拉扯，被逼着到茶馆后头找代书具清白呈子，连写呈子还要用代书戳子、差人说「他不给你钱，少不得也是我当灾」（第45回，极写秀才在差人眼里的地位）。",
    "fate": "为家里兄长与丧事看风水择地（第45–46回与堪舆师余敷余殷等的纠纷）疲于奔命，与兄长始终相扶持；第56回幽榜91人候选生员档26人中有「余持」，最终55人黄榜上生员余夔在列（三甲31名），余持本人不在最终55人榜内。",
    "relations": [
      {
        "to": "rls-c-yudaxiansheng",
        "type": "family",
        "label": "兄长余大先生（余明经），代兄受过多受累"
      },
      {
        "to": "rls-c-yuhuaxuan",
        "type": "friend",
        "label": "同席议论五河风气与虞博士德化的虞华轩"
      }
    ],
    "places": [
      "rls-p-wuhe",
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-yuhuaxuan",
    "name": "虞华轩",
    "nameEn": "Yu Huaxuan",
    "alias": [
      "虞大爷",
      "虞秀才",
      "虞公子"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "愤世乡绅",
    "tags": [
      "撒银戏掮客",
      "料丝灯"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "五河县清官后人、富家秀才：心怀不平到了近乎乖僻的地步，用撒银买田的假局戏弄掮客成老爹，又修元武阁。",
    "details": "父亲是做过太守的清官，家里尚存曾祖尚书公御赐六十余年的料丝灯（第46回「料丝灯」细节原文），自小是神童、经史子集无不通彻，可因看不得五河县方彭两家以盐财与功名横行的恶俗，心里憋火而变得行事古怪：明明有钱却假意谈买田，叫小厮搬三十锭大元宝在桌上一掀，看得成老爹的眼珠跟着元宝滚，随后拿去银子散给修元武阁的木匠瓦匠，到真要成契时睁着眼说「那田贵了！我不要！」把上门卖田的农民叫「泥腿」赶出去（第47回）——既耍了掮客，也拿真穷苦人开了刀，讽刺极复杂。",
    "fate": "在虞府坐馆宴请余大先生，送自家穷八房叔祖母入节孝祠，却被成老爹根本不信（笑他穷人没人送），他懒得争辩只说「这事已过，不必细讲」（第47回），继续监修元武阁。",
    "relations": [
      {
        "to": "rls-c-yudaxiansheng",
        "type": "friend",
        "label": "敬重的老贡生余大先生（坐馆先生兼朋友）"
      },
      {
        "to": "rls-c-yuerxiansheng",
        "type": "friend",
        "label": "懂得他「德化」之说的余二先生"
      },
      {
        "to": "rls-c-chenglaodie",
        "type": "swindle",
        "label": "眼里只有银元宝与方家排场的掮客成老爹，故意设假买田局戏弄他"
      }
    ],
    "places": [
      "rls-p-wuhe"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-chenglaodie",
    "name": "成老爹",
    "nameEn": "Old Cheng (Broker)",
    "alias": [
      "成先生"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "田产掮客",
    "tags": [
      "牙侩",
      "眼里只有银钱"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "五河县「兴贩行」的行头（牙侩）：一双眼睛只盯银子滚，心里只敬方府彭府，不肯相信穷人家的体面。",
    "details": "职业替人买田卖房、说合田产，也替大户跑节孝牌坊、领银、拜寿的人情路线（第47回自述日程「明日到王父母那里领先婶母举节孝牌坊银子，顺便交钱粮；后日彭老二小令爱整十岁拜寿；外后日方六房里请我吃饭」）。他给虞华轩介绍田产想从中打五十两「背公」回扣，又在方老太太入节孝祠的豪门排场里迷了眼，当面冷笑虞华轩「你八房里本家穷得有腿没裤子……你一定是送方老太太的」（第47回）。",
    "fate": "自以为吃定虞华轩想赚丰厚私扣，结果在成契当日看着对方大把撒银给工匠、临到签字被一句「田贵了，我不要」当众翻掉，「吓得一个痴」「气得了愁眉苦脸」去回那群乡下卖主（第47回末）。",
    "relations": [
      {
        "to": "rls-c-yuhuaxuan",
        "type": "swindle",
        "label": "富得流油却行事古怪的虞大爷，自己在他手里栽了大跟头"
      },
      {
        "to": "rls-c-yudaxiansheng",
        "type": "acquaintance",
        "label": "虞府席间遇上的余明经"
      }
    ],
    "places": [
      "rls-p-wuhe"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-wangyuhui",
    "name": "王玉辉",
    "nameEn": "Wang Yuhui (Wang Yun)",
    "alias": [
      "王蕴",
      "王蘊",
      "玉辉先生"
    ],
    "faction": "rls-f-kj",
    "factionLabel": "科场功名追求者",
    "kind": "迂儒秀才",
    "tags": [
      "王蕴",
      "三部书",
      "礼教与父性撕裂"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "本名王蕴字玉辉：徽州做了三十年秀才的穷儒，立志纂三部书，却在女儿殉节一事上说出最冰冷又最后痛裂的胡话。",
    "details": "在府学里做了三十年秀才，自述是个迂拙的人；带着书稿到五河拜见仰慕已久的余大先生、余二先生，想求老师「不认做大概学里的门生，竟要把我做个受业弟子才好」（第48回）。他向余氏兄弟陈述毕生志向：纂三部书嘉惠来学——一部礼书（将三礼分类印证经文）、一部字书、一部乡约书（第48回原文）。第三女婿病故后，女儿自愿绝食殉夫，他竟对亲家说「我这小女要殉节的真切，倒也由着他行罢。自古心去意难留」，又回家对妻子说「这是青史上留名的事，我难道反拦阻你？」（第48回）。",
    "fate": "女儿绝食九日而亡后，他在老妻整日痛哭与丧女剧痛中精神被撕裂，不忍在家听妻子哭声，便带着书稿箱子、托余老师写书到南京来会朋友——结果旧友一个也没会着，得邓质夫接待，叹道当年泰伯祠大祭「天下皆闻，自从虞博士去了，这些贤人君子风流云散」（第48回）。第56回幽榜黄榜二甲第十一列本名「王蕴」（南直隶徽州府人）。",
    "relations": [
      {
        "to": "rls-c-yudaxiansheng",
        "type": "mentor",
        "label": "拜为老师的余大老师（先素昧平生、二十年闻声相慕）"
      },
      {
        "to": "rls-c-wangsanguniang",
        "type": "family",
        "label": "三女儿：她绝食殉节时他以「青史留名」相许、日后痛不欲生"
      }
    ],
    "places": [
      "rls-p-huizhou",
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-wangsanguniang",
    "name": "王三姑娘",
    "nameEn": "Third Daughter of Wang Yuhui",
    "alias": [
      "三姑娘",
      "王玉辉之女"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "节烈少女",
    "tags": [
      "节烈悲剧",
      "名教与生计",
      "幽榜精神对照"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "王玉辉的三女儿：丈夫病故后选择绝食殉节，但她留给父亲的那段话里，除了名教还有穷人家养不活女儿的现实绝境。",
    "details": "公公婆婆劝她「自古蝼蚁尚且贪生」，她早已去意坚定，平静地向公婆和父亲说明理由：「父亲在上，我一个大姐姐死了丈夫，在家累着父亲养活，而今我又死了丈夫，难道又要父亲养活不成？父亲是寒士，也养活不来这许多女儿！」（第48回原文）——这句话既符合她从小受的节烈伦理，也赤裸裸揭开一个五口贫寒秀才家庭养不起寡女的生计绝境。父母给不给她劝解的机会都不由她，每日照常梳洗陪母亲坐，只是茶饭全不吃，饿到第六天不能起床，母亲看着她伤心病倒抬回家，又过三日（二更天气）绝食而死（第48回原文时间线）。",
    "fate": "绝食数日殉夫而死，被地方官请旌为「烈妇」（第48回「立刻传书办备文书请旌烈妇」）。她的死换来家族与官府的一纸旌表，却没能换来父亲后来的心安。",
    "relations": [
      {
        "to": "rls-c-wangyuhui",
        "type": "family",
        "label": "父亲王玉辉（穷秀才）"
      }
    ],
    "places": [
      "rls-p-huizhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-gaohanlin",
    "name": "高翰林",
    "nameEn": "Academician Gao",
    "alias": [
      "高老爷",
      "高老爺"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "翰林官员",
    "tags": [
      "翰林清谈",
      "趋利避害"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "好摆翰林架子、拉交情吹前程的京官：宴席上把万中书夸成栋梁之才，出了事却第一个怕被拖累。",
    "details": "第49回请施御史、秦中书、迟衡山、武正字（武书）等赴宴，吹嘘他引荐的浙江万中书：夸他「一笔好字」「二十年前在扬州就是秀才，举动就不同」，前日从京师回来说已由序班授了中书，将来与秦中书是同衙门（第49回原文）。哪知第二天万中正在秦中书家看戏，当场被一位官员带着捕役锁了去（第50回开头）；高翰林被问起时连声说「这件事情，小弟丝毫不知」，只嫌县官何必装那模子（第50回）。",
    "fate": "在凤四老爹点拨「要把事情办干净」后，接下秦中书捧出的十二封一千二百两银子，送到施御史家托他连夜打发人进京办保举揭帖（第50回末）。",
    "relations": [
      {
        "to": "rls-c-qinzhongshu",
        "type": "kin-in-law",
        "label": "姻亲秦中书（秦亲家，常相请宴饮）"
      },
      {
        "to": "rls-c-shiyushi",
        "type": "friend",
        "label": "相好的御史施老先生（托他进京办保举关节）"
      },
      {
        "to": "rls-c-wanzhongshu",
        "type": "conflict",
        "label": "在席上极力吹嘘引荐的旧友万中书，一出事便说毫不知情"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-qinzhongshu",
    "name": "秦中书",
    "nameEn": "Secretary Qin (Zhongshu)",
    "alias": [
      "秦亲家",
      "秦老爷",
      "秦中翰",
      "秦中書"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "中书官员",
    "tags": [
      "保举中书",
      "破财消灾"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "遵例保举出身的中书舍人、高翰林亲家：因自家客厅请的假中书被官府拿走，怕身家受连累，只得掏一千二百两替他「洗假成真」。",
    "details": "第49回作为高翰林的姻亲东道主参与聚会；第50回万中书在他家看戏被官府当众锁拿，他和施御史、高翰林面面相觑摸头不着，戏也只得停了。凤四老爹故意吓他说案子若牵连上，浙江巡抚本上只要带上一笔，他这位东家也得「滚水泼老鼠」完蛋；当凤四说「假官就输，真官就不输」「他已是假的，如何又得真？」「你保举得，他就保举不得？」时，秦中书只得叹气认账（第50回末原文）。",
    "fate": "掏出十二封足纹一百两的银子共一千二百两交给高翰林转施御史进京办妥，事情平息后面对假老友只觉得像一笔冤债；第50回中万中书去谢他与高翰林，两家都只收帖回说不在家——人情冷暖全写在帖子上（第50回末）。",
    "relations": [
      {
        "to": "rls-c-gaohanlin",
        "type": "kin-in-law",
        "label": "亲家高翰林"
      },
      {
        "to": "rls-c-shiyushi",
        "type": "friend",
        "label": "席上常客御史，替他包揽送礼行贿的人"
      },
      {
        "to": "rls-c-wanzhongshu",
        "type": "conflict",
        "label": "请来看戏却在自家厅上被官府拿走的假中书，害他掏一千二百两收拾"
      },
      {
        "to": "rls-c-fengsilaodie",
        "type": "acquaintance",
        "label": "看穿他官身也是保举买办、敢当面敲打的凤四老爹"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-shiyushi",
    "name": "施御史",
    "nameEn": "Censor Shi",
    "alias": [
      "施老先生",
      "施老爷"
    ],
    "faction": "rls-f-shen",
    "factionLabel": "乡绅土豪与官场",
    "kind": "御史官员",
    "tags": [
      "御史门路",
      "官场运作"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "与秦中书、高翰林结为一党的小官僚：平日互相标榜御史清贵，转身便能收钱替人打通内阁保举门路。",
    "details": "第49回在高翰林书房中与秦中书一同出来陪客，第50回万中中锁拿案后他是圈子里的主谋联络人：高翰林把秦中书的一千二百两送给他后，他「连夜打发人进京办去了」（第50回末原文），由朝中有门路的人把保举揭帖送进内阁存案，果然让假中书万里的「遵例保举中书」知照很快到了省院（第51回祁知府堂上查验知照已到）。",
    "fate": "办完关节深藏功名，未再单独出场；其名字未入第56回最终55人幽榜黄榜。",
    "relations": [
      {
        "to": "rls-c-gaohanlin",
        "type": "friend",
        "label": "翰林高老爷，相与投契的官员"
      },
      {
        "to": "rls-c-qinzhongshu",
        "type": "friend",
        "label": "相熟应酬、有事可托的秦中书"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-wanzhongshu",
    "name": "万中书",
    "nameEn": "Wan Zhongshu (Wan Li)",
    "alias": [
      "万里",
      "万先生",
      "萬里"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "假官穷秀才",
    "tags": [
      "万里",
      "假中书成真",
      "恩将仇报"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "本名万里：本来只是个穷秀才，因为说自己是中书商家乡绅才肯照应，便穿起假官服混世，最终靠一千二百两银子变成真官。",
    "details": "第50回在秦中书家看戏被当街锁拿后，在书房里向凤四老爹说了实话：「不瞒老爹说，我实在是个秀才，不是个中书。只因家下日计艰难，没奈何出来走走——要说是秀才，只好喝风痾烟；说是中书，那些商家同乡绅财主们，才肯有些照应。」他又说怕自己假官服色写在批上解回去，惹出「假官的官司吃不起」（第50回原文）。台州府的案由则是因苗镇台被参抄出他一叠阿谀诗笺与图章（第51回祁知府转述）。",
    "fate": "被凤四老爹办成「真中书」后，第51回穿七品公服纱帽上祁知府堂审，面临通逆大罪竟吓得恩将仇报——把说不会作诗推作「家中住的一个客」代笔，图章也是那客刻的，当堂供出那人「姓凤，叫做凤鸣岐」（凤四）！结果害得救命恩人上堂被上夹棍。后得释放，他抱着凤四磕头称「重生父母」，凤四大笑不受。原著未再写其后续官职（幽榜55人榜文中无其名）。",
    "relations": [
      {
        "to": "rls-c-gaohanlin",
        "type": "conflict",
        "label": "吹捧过自己、又在朋友席上让自己破财受吓的高翰林"
      },
      {
        "to": "rls-c-qinzhongshu",
        "type": "conflict",
        "label": "自称中书博他照应、实则连累他破费的假同僚"
      },
      {
        "to": "rls-c-fengsilaodie",
        "type": "conflict",
        "label": "费尽心机替他办真官的恩人凤四，过堂受审时为脱罪竟反咬诗章是凤四所刻"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-fengsilaodie",
    "name": "凤四老爹",
    "nameEn": "Master Feng Si (Feng Mingqi)",
    "alias": [
      "凤鸣岐",
      "凤四哥",
      "凤鸣歧",
      "鳳鳴岐",
      "鳳四老爹"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "民间豪侠",
    "tags": [
      "凤鸣岐",
      "夹棍迸断",
      "义侠"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "本名凤鸣岐：身怀绝技的内功侠士，专爱管别人不敢管的闲事——给假官办真官、替人挨夹棍不吭声、为五十两拆楼讨债。",
    "details": "因与万中书萍水相逢意气相投，甘愿陪差人长途送他去浙江台州审案（第50回）。看出万中书是假官后，他定下「假官就输，真官就不输」的妙计：指点秦中书出银、让高翰林找施御史托阁部关系办保举揭帖，硬把假中书办成了真中书（第50–51回），一路护送中还挫败船上水性骗子夫妇与丝客的连环局（第51回船上巧计拿住骗钱妇人、令其丈夫原封送回四封银）。台州堂上万中书反咬诗笺图章是他代刻，祁知府拿他问话，他镇定答「就是做诗送人，也算不得一件犯法的事」，被上夹棍重刑——**三副夹棍足足迸成十八截，他只是笑、并无一句口供**（第51回）！第52回在杭州又露硬功：四尺高八块叠砖一掌拍到底碎成十几块，任胡八乱子使尽全力一脚踢来如踢生铁，反把胡八五个脚趾几乎碰断、腿肿得七八日脱不下靴（第52回）。",
    "fate": "官司了结后拒绝万中书感激，次日「不曾受他杯水之谢」便往杭州（第51回末）；在杭州为讨朋友陈正公欠他的五十两旧银（中间毛二胡子赖账），作势拆平房子吓得毛二胡子本利还清，事后陈正公送他两封一百两酬谢，他只留下五十两清前账、退回五十两（第52回）。第56回幽榜黄榜以「凤鸣歧」列三甲第七名（榜字作「歧」，正文多作「岐」，照录底本并注）。",
    "relations": [
      {
        "to": "rls-c-wanzhongshu",
        "type": "conflict",
        "label": "萍水相逢、救假官成真的万中书（万里），恩将仇报供他受刑"
      },
      {
        "to": "rls-c-qinzhongshu",
        "type": "acquaintance",
        "label": "被凤四吓得脸色发白的真中书秦老爷，最后出银一千二百两"
      },
      {
        "to": "rls-c-chenzhengong",
        "type": "conflict",
        "label": "欠五十两不还的老朋友陈正公，作势拆屋吓他还钱后只收本金"
      },
      {
        "to": "rls-c-maoerhuzi",
        "type": "conflict",
        "label": "怂恿赖账又被当场吓得本利全还的吝啬鬼毛二胡子"
      }
    ],
    "places": [
      "rls-p-nanjing",
      "rls-p-hangzhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-chenzhengong",
    "name": "陈正公",
    "nameEn": "Chen Zhenggong",
    "alias": [],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "杭州丝商",
    "tags": [
      "赖账老友",
      "贩丝商"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "凤四老爹在杭州的旧朋友：欠人五十两想赖，却又与同样一文如命的毛二胡子合伙贩丝，结果两个人都栽在凤四手里。",
    "details": "向凤四挪欠了五十两银子（第52回凤四托陈正公侄子陈虾子带话：「他向日挪我的五十两银子，得便叫他算还给我」），自己却与毛二胡子合伙在南京贩丝——原文介绍二人「毛二胡子一文如命，陈正公也是一文如命的人，因此志同道合」（第52回）。因听到毛二胡子的话或心存侥幸想赖掉这笔无凭据的债（原文毛二胡子自认不是并愿本利平还后，秦二侉子点破「原以为没有中人借券，打不起官司就可以白骗他的」），惹得凤四动怒上楼拆屋。",
    "fate": "在凤四拆屋威胁下（由毛二胡子把帐本利还清），送二人上船时拿出两封一百两谢凤四；凤四退回一封五十两，只留五十清前账，令他连声叩谢后上船而去（第52回）。",
    "relations": [
      {
        "to": "rls-c-fengsilaodie",
        "type": "conflict",
        "label": "不好惹的老朋友凤四哥，惹不起只得连本带息归还"
      },
      {
        "to": "rls-c-maoerhuzi",
        "type": "friend",
        "label": "合伙贩丝、同样一文如命的生意搭档毛二胡子"
      }
    ],
    "places": [
      "rls-p-hangzhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-maoerhuzi",
    "name": "毛二胡子",
    "nameEn": "Bearded Mao Er",
    "alias": [
      "毛胡子",
      "毛二"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "吝啬掮客",
    "tags": [
      "一文如命",
      "精穷讨债英雄"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "开绒线铺起家、给胡三公子做篾片又开当铺的财迷：一文如命，专靠挑拨赖账占便宜，被凤四当场治服。",
    "details": "先年在杭州开绒线铺有两千两本钱，后钻到胡三公子家做篾片又赚两千两，搬到嘉兴开当铺；此人有个毛病「啬细非常，一文如命」（第52回原文），如今与陈正公合伙贩丝，两个一毛如命的人在一块算计。面对凤四向陈正公讨五十两欠款，毛二胡子以无中人借券为由在其中挑唆赖账，还暗里想着怎么把银子挪作他用；第52回后段他自己也曾欠下凤四一笔，仗着无借券想骗过去，直到凤四老爹拿出真本事拆屋。",
    "fate": "被凤四老爹提上楼柱间作势拆房、一句「谅你有多大的个巢窝！不彀我一顿饭时，都拆成平地」当场吓垮，自认不是，情愿把这一笔帐本利清还，只求不要动手；秦二侉子在旁冷冷一句「不怕该债的精穷，只怕讨债的英雄」（第52回）彻底揭穿他的算盘。",
    "relations": [
      {
        "to": "rls-c-chenzhengong",
        "type": "friend",
        "label": "同样精于算计、一文如命的合伙人陈正公"
      },
      {
        "to": "rls-c-fengsilaodie",
        "type": "conflict",
        "label": "威胁一顿拆平房子的活阎王"
      }
    ],
    "places": [
      "rls-p-hangzhou"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-chenmunan",
    "name": "陈木南",
    "nameEn": "Chen Munan",
    "alias": [
      "陈四老爷",
      "陈四先生",
      "陳木南",
      "陳四老爺"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "国公府清客",
    "tags": [
      "青楼债主",
      "逃往福建"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "住在国公府河房里的世家闲散公子（陈四老爷）：做着给名妓赎身、金榜题名娶娇妻的好梦，实际靠借债撑场面，最后一溜烟逃跑。",
    "details": "第53回在贡院附近河房与国公府徐九公子等来往，常到来宾楼找名妓聘娘吃酒下棋听曲，两人私情甚密，聘娘一心盼他从了良嫁作官人太太。可他的钱全靠向国公府借：第54回向徐九公子再借二百两，长随跑回来说九公子的三老爷选了福建漳州府正堂、九老爷也要随去任所，银子等明日来辞行再说——结果陈木南跟着去候三老爷，三公子与九公子却亲自来河房辞行，他未能如数拿到银钱（第54回原文）。",
    "fate": "到第54回末处境彻底崩盘：长随跑了不见面，虔婆那边不瞅不睬连好茶也不肯泡，银子用得精光还欠了一屁股人参铺的债；他心想「不如卷卷行李往福建去罢」，便**瞒着房东董老太一溜烟逃走，连董老太的房钱都骗着赖掉**（第54回原文董老太骂「你还说这话！连我的房钱都骗了！」）。次日卖人参者找他只见空房，与赶来送新诗的丁言志扑个空。",
    "relations": [
      {
        "to": "rls-c-pinniang",
        "type": "romance",
        "label": "青楼相许、一心想赎娶的佳人聘娘，终究让他一屁股债逃去福建"
      },
      {
        "to": "rls-c-dingyanzhi",
        "type": "acquaintance",
        "label": "曾来送诗结交、后来替他向人参铺债主说好话的丁言志"
      }
    ],
    "places": [
      "rls-p-nanjing",
      "rls-p-guogongfu"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-pinniang",
    "name": "聘娘",
    "nameEn": "Pinniang",
    "alias": [
      "张家姑娘",
      "陈娘娘"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "青楼歌妓",
    "tags": [
      "青楼从良梦",
      "延寿庵出家"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "南京来宾楼最红的名妓：会唱《清平调》、懂诗下棋，一心想从良做太太，最后却被鸨母打醒剃发为尼。",
    "details": "色艺双绝——金修义夸她李太白《清平三调》在十六楼没有赛得过的（第54回）；她与客人谈诗下棋，又会察言观色逢迎贵客，但心里极厌烦老鸨贪财无厌。丁言志拿二十个铜钱当「花钱」求看诗，她大笑嘲讽：「你这个钱，只好送给仪征丰家巷的捞毛的，不要砧污了我的桌子！快些收了回去买烧饼吃罢！」（第54回原文）——她并非不通世故，只是太想抓住一根脱离火坑的稻草。她对虔婆喊出的真心话是：「我将来从了良，不怕不做太太！……放我一条生路去罢！」",
    "fate": "向虔婆索要风流花销不得反被追讨所有嫖客花钱，被虔婆一个嘴巴打倒在地、打滚哭骂寻刀要上吊；虔婆慌了再三劝解也不依，闹得要死要活，最后无可奈何，由她**拜延寿庵本慧为师，剃光了头出家去了**（第54回末原文）。第55回才子佳人风流梦就此「薪尽火传」。",
    "relations": [
      {
        "to": "rls-c-chenmunan",
        "type": "romance",
        "label": "许她从良做太太、最后却卷行李赖账逃走的陈四爷"
      },
      {
        "to": "rls-c-dingyanzhi",
        "type": "conflict",
        "label": "进楼不肯给足箱钱又只摸二十铜钱的寒酸穷秀才样客人"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-dingyanzhi",
    "name": "丁言志",
    "nameEn": "Ding Yanzhi",
    "alias": [
      "丁相公",
      "丁先生"
    ],
    "faction": "rls-f-ms",
    "factionLabel": "假名士与清客圈",
    "kind": "测字穷文人",
    "tags": [
      "测字攒银",
      "二十铜钱看诗"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "靠测字算命攒下几两银子的穷文人：揣着一卷拙诗硬往青楼去「谈诗」，被现实的花钱规矩与妓女的双面嘲笑撞得头破血流。",
    "details": "第54回先拿着陈木南那里没兑成的诗稿兴冲冲去拜访陈四先生（上门时还揣着一卷新诗「来送新诗请教陈四先生的」），正撞见人参铺债主在房里跳脚，他还替陈木南打圆场：「陈四先生是个读书人，也未必就骗你，将来他回来，少不得还哩。」转头自己走出巷子却动了心思：「堂客也会看诗，那十六楼不曾到过，何不把这几两测字积下的银子，也去那里顽顽？」于是带着诗卷、换了半新不旧衣服、戴方巾摇着白纸诗扇进了来宾楼（第54回原文）。",
    "fate": "上楼前被老乌龟拿戥子称箱钱，他在腰里摸出一个包子散散碎碎只有二两四钱五分，被讹差五钱五分；上楼见到聘娘自称是来同她谈诗的，被下院规矩索要花钱时，他在腰里摸了半天摸出**二十个铜钱**放在花梨桌上，遭聘娘一阵大笑羞辱，羞得脸上一红二白、低头卷诗揣怀悄悄下楼回家（第54回末）。",
    "relations": [
      {
        "to": "rls-c-pinniang",
        "type": "conflict",
        "label": "拿二十个铜钱当花钱想谈诗、被聘娘嘲为污桌逐下楼"
      },
      {
        "to": "rls-c-chenmunan",
        "type": "acquaintance",
        "label": "想去送新诗请教、却与债主一起扑空的陈四先生"
      }
    ],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-jixianian",
    "name": "季遐年",
    "nameEn": "Ji Xianian",
    "alias": [
      "季先生"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "狂傲书家",
    "tags": [
      "书法狂士",
      "不慕势利"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "流浪寺院的穷书法家：凭一手好字换口饭吃，却绝不肯为权贵与富人的银子折腰。",
    "details": "自小无家无业，总在寺院里安身（第55回「此人姓季，名遐年，自小儿无家无业，总在这些寺院里安身」），见和尚传板上堂吃斋便捧碗同吃。性格褊狷自尊到了极点：第55回人家看他鞋子破得不像样、要好心买鞋送他换，只要写一幅字交换，他立刻顶回去：「我难道没有鞋，要你的！」把主人羞恼得骂他腌臜转身进屋，他还独自在门外大骂一场才回天界寺。写到得意处，大户人家出重金求字他都爱写不写；第55回后段他到施御史家（施御史孙子当时在场的乡绅府上），竟走到敞厅迎着脸大骂施乡绅：「你是何等之人，敢来叫我写字！我又不贪你的钱，又不慕你的势，又不借你的光，你敢叫我写起字来！」把对方骂得低头进屋（第55回原文）。",
    "fate": "依然回寺院过他那破衣烂鞋、听其自然的生活（第55回末写他的段落后各自收束，无具体死期）；第56回幽榜黄榜三甲第十九名列「季遐年」（榜注南直隶上元县人）——一个最恨趋炎附势的写字穷人死后竟也被追赠了翰林！",
    "relations": [],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-wangtai",
    "name": "王太",
    "nameEn": "Wang Tai",
    "alias": [
      "卖火纸筒的",
      "王棋客"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "卖筒小贩棋士",
    "tags": [
      "火纸筒小贩",
      "杀棋快活"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "在虎踞关沿街卖火纸筒子糊口的小贩：一身绝世围棋本领，只为杀棋痛快，赢了官家大钱局却连酒都不肯喝人家的。",
    "details": "祖代在三牌楼卖菜，到父亲手里穷了把菜园卖掉，他自小最爱下围棋，父亲死后无以谋生，每日挑着到虎踞关一带卖火纸筒过活（第55回原文「这人姓王，名太」）。第55回妙意庵做会时他挤进人群看大老官下棋，瞧出破绽忍不住插话，被穿宝蓝缎直裰的老者等人轻视后亲自下场，与那姓卞的以及来头不小的棋手连过几着，对方大惊「觉得他出手不同」。棋局未终或取胜时众人要拉他吃酒结交，他大笑起来说：「天下哪里还有个快活似杀矢棋的事！我杀过矢棋，心里快活极了，哪里还吃得下酒！」说罢哈哈大笑、头也不回地走了（第55回原文）。",
    "fate": "继续以卖火纸筒为生，不求闻达；第56回幽榜黄榜三甲第二十三名列「王太」（南直隶上元县人），死后亦被拉进朝廷的名册。",
    "relations": [],
    "places": [
      "rls-p-nanjing"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-gaikuan",
    "name": "盖宽",
    "nameEn": "Gai Kuan",
    "alias": [
      "盖先生"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "破产茶商画家",
    "tags": [
      "破产画人",
      "开茶馆的儒士"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "本开当铺有田地洲场的中产之家：因酷爱诗画、广交朋友接济亲友而把家产散尽，最后开个小茶馆卖茶度日。",
    "details": "二十多岁时家里有钱，开着当铺又有田地和洲场，嫌亲族本家俗气，每日在书房做诗看书、画几笔山水花鸟，画得好了便有许多做诗画的人同他往来；他「爱才如命」，只要是有才气的客人来了就留吃酒吃饭有说有笑，那些人家遇冠婚丧祭缺银来向他借，他也慷慨周济，就这样把一份家业渐渐赔贴空了（第55回原文）。妻子死后开丧出殡连小房子都卖了，带着一子一女在僻静巷内租两间小房开茶馆过日子（第55回）。",
    "fate": "邻居老爹陪他重游旧日泰伯祠遗址，看见当年迟先生买来的古式乐器连大柜都不见了，感叹「拿着整千的银子去起盖僧房道院，那一个肯来修理圣贤的祠宇」，他怅然说「这些古事，提起来令人伤感，我们不如回去罢」。卖了半年茶后，次年三月有一户人家出八两银束修请他到家教馆（第55回原文，这是他后半生的平淡着落）；第56回幽榜黄榜三甲第十四名列「盖宽」（南直隶江宁县人）。",
    "relations": [],
    "places": [
      "rls-p-nanjing",
      "rls-p-taiboci"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  },
  {
    "id": "rls-c-jingyuan",
    "name": "荆元",
    "nameEn": "Jing Yuan",
    "alias": [
      "荆裁缝",
      "裁缝制琴人"
    ],
    "faction": "rls-f-sj",
    "factionLabel": "市井百姓与民间奇人",
    "kind": "裁缝琴师",
    "tags": [
      "裁缝诗人",
      "高山流水之琴",
      "独立人格"
    ],
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "summary": "南京三山街开裁缝铺的手艺人：每天替人缝衣谋生，余下的工夫弹琴、写字、做诗，堪称全书最后的「自由人」。",
    "details": "五十多岁在三山街开着一间裁缝铺，每日替人家做针线活计，余下来的工夫弹琴写字、也喜欢做诗。朋友问他「你既要做裁缝，怎么又要弹琴写字做诗？」他的回答是全书写人格独立最舒展的一段话：「吃饱了饭，要弹琴，要写字，诸事都由得我。又不贪图人的富贵，又不伺候人的颜色，天不收，地不管，倒不快活？」（第55回原文）——手艺人用双手挣来不依附权贵的底气。他的老友是住在清凉山背后种着二三百亩园圃的灌园丁老者（原文「于老者」，不识字也不做生意，督率五个儿子灌园）。",
    "fate": "一日去清凉山探访于老者，饮过城中难得的好井泉茶、看园中梧桐花卉后，于老者请他弹琴。他抱琴至园中焚香安弦席地弹奏，琴声「锵锵锵锵，声振林木」，鸟雀都栖息枝间窃听；忽作变徵之音凄清宛转，于老者听到深微之处不觉凄然泪下。两人自此常常往来（第55回末正文收束处）；第56回幽榜黄榜三甲第十五名列「荆元」（南直隶江宁县人）。",
    "relations": [],
    "places": [
      "rls-p-nanjing",
      "rls-p-qingliangshan"
    ],
    "works": [
      "rls-w-wikisource56"
    ],
    "firstWork": "rls-w-wikisource56",
    "verified": true
  }
]
