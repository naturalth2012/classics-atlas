/**
 * 《儒林外史》纪元与情节锚点事件。
 * 由底本逐字核对与策展生成（ADR-0063）。底本：维基文库校录本（56回本）。
 * ⚠ 内容文件，refresh-work 不覆盖。
 */

export const ERAS = [
  {
    "id": "rls-era-hongwu",
    "name": "洪武与楔子期（元末至明初洪武年间）",
    "nameEn": "Founding Era and Prologue",
    "range": "元末至洪武四年（小说纪年）",
    "desc": "第1回王冕故事：元末避难、吴王定鼎建国号大明、洪武四年邸钞议定三年一科八股取士之法。这是全书的“预言年代”。",
    "order": 1,
    "canon": [
      "底本"
    ]
  },
  {
    "id": "rls-era-hongzhi-zhengde",
    "name": "科举群相初起期（明中期，小说中段偏早）",
    "nameEn": "Examination Order Takes Shape",
    "range": "约弘治至正德年间（以回序为主，个别文书含具体年号见注）",
    "desc": "第2–10回：薛家集周进、范进中举、严氏兄弟家产、王惠降宁与蘧公孙。原著多数回目不标明确年号，只以事件先后与人物接力推进，故本分阶段以回序为主。",
    "order": 2,
    "canon": [
      "底本"
    ]
  },
  {
    "id": "rls-era-jiajing",
    "name": "嘉靖年号明写期与名士转型（第15–33回主体）",
    "nameEn": "Jiajing-Era Anchors and Literati Turn",
    "range": "嘉靖年间（第20回明写嘉靖九年、第25回文书明写嘉靖十六年）",
    "desc": "第11–33回主体：马二选书、洪憨仙骗局、匡超人蜕变、牛氏骗子、鲍家过继（嘉靖十六年十月过继文书实证）、杜慎卿与杜少卿登场。正文中少数年号点明嘉靖，整体以回序推进。",
    "order": 3,
    "canon": [
      "底本"
    ]
  },
  {
    "id": "rls-era-wanli-mid",
    "name": "万历前期的真儒与奇女子（第34–52回主体）",
    "nameEn": "Mid-Wanli Idealists and Commoners’ Chivalry",
    "range": "约万历前中期（回序推定，原著此段少标具体年号）",
    "desc": "第34–52回：杜少卿辞征、庄绍光辞爵、虞育德主祭泰伯祠、沈琼枝卖文、五河恶俗、万中书与凤四老爹。小说以空间转到南京与江宁/五河圈完成时代重心的暗移。",
    "order": 4,
    "canon": [
      "底本"
    ]
  },
  {
    "id": "rls-era-wanli-end",
    "name": "万历二十三至四十四年的尾声与幽榜",
    "nameEn": "Late Wanli Coda and Posthumous Roll",
    "range": "万历二十三年（第55回明写）至万历四十四年（第56回榜文）",
    "desc": "第55回明写「万历二十三年」，说南京名士已渐渐消磨尽，四客登场；第56回明写「万历四十三年」御史单扬言上疏、「万历四十四年」礼部奉旨悬榜赐祭。故事内时间与小说实际成书刊刻年代不同，切勿混淆。",
    "order": 5,
    "canon": [
      "底本"
    ]
  }
]

export const EVENTS = [
  {
    "id": "rls-ev-wangmian-pao-niu",
    "era": "rls-era-hongwu",
    "year": "第 1 回",
    "order": 1,
    "title": "王冕放牛画荷与八股预言",
    "titleEn": "Wang Mian Tends Cattle and Paints Lotus",
    "desc": "王冕七岁丧父、十岁在间壁秦老家放牛，自学画荷成名；明太祖（吴王）登门问政，他答「以仁义服人」。见洪武四年议定八股取士法，预言将来读书人「把那文行出处都看得轻了」，又夜观星象说「贯索犯文昌，一代文人有厄」。",
    "characters": [
      "rls-c-wangmian",
      "rls-c-qinlao"
    ],
    "place": "rls-p-zhuji",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-zhoujin-shiguan",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 2 回",
    "order": 2,
    "title": "周进失馆与薛家集蒙师的冷落",
    "titleEn": "Zhou Jin Loses His Tutoring Post",
    "desc": "老童生周进在汶上县薛家集观音庵做馆，因考过二十余场仍无秀才功名，被新中举的王孝廉（王大爺）倨傲相待，随后村人嫌他不吉利、不肯再请他，周进失了馆在家日食艰难，姐夫金有余来劝他跟自己出去经商做记账。",
    "characters": [
      "rls-c-zhoujin",
      "rls-c-jinyouyu"
    ],
    "place": "rls-p-xuejiaji",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-zhoujin-hao-ban",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 2–3 回",
    "order": 3,
    "title": "贡院撞号板痛哭与众人凑银捐监",
    "titleEn": "Zhou Jin Crashes Against the Examination Boards",
    "desc": "周进跟金有余一行商客到省城，花小钱进贡院参观，见天字号两块号板整整齐齐，一头撞去昏死；醒后放声大哭、满地打滚直哭到吐鲜血。同行客商问明缘由后同金有余凑钱替他捐监生，取得乡试资格。",
    "characters": [
      "rls-c-zhoujin",
      "rls-c-jinyouyu"
    ],
    "place": "rls-p-gongyuan",
    "cause": "rls-ev-zhoujin-shiguan",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-fanjin-zhongju",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 3 回",
    "order": 4,
    "title": "周进取范进与范进中举发疯",
    "titleEn": "Fan Jin Passes the Exam and Goes Mad with Joy",
    "desc": "周进中举中进士后钦点广东学道到广州，念自己当年受苦、细阅卷子，把五十四岁实年的老童生范进拔取为秀才第一。范进回家后向岳父胡屠户借盘缠遭痛骂，仍去乡试，中举捷报传来时喜极而疯——「噫！好了！我中了！」往後一交跌倒。众人拉胡屠户来打醒他，胡屠户喝了两碗酒壮胆后狠狠一掌，范进醒转，胡屠户立刻改口称贤婿老爷，张静斋乡绅当天也来送五十两银子和房屋。",
    "characters": [
      "rls-c-fanjin",
      "rls-c-zhoujin",
      "rls-c-hutuhu",
      "rls-c-zhangjingzhai"
    ],
    "place": "rls-p-gaoyao",
    "cause": "rls-ev-zhoujin-hao-ban",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-yan-jia-song-shi",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 4–5 回",
    "order": 5,
    "title": "张静斋打秋风、禁牛风波与严贡生两案",
    "titleEn": "Autumn-wind Solicitation and Yan Gongsheng’s Cases",
    "desc": "范进母亲喜极去世后丁忧，张静斋怂恿他一起去高要县汤知县（汤奉）处打秋风，席间闹刘基墨卷的典故笑话。因汤知县遵禁宰牛并杖枷回民，回民老师父被枷死，众回子围衙吵闹，连知府按察司都惊动，最后上司帮汤知县转圜。随后王小二告严贡生强卖小猪后又关猪、打断他哥王大讨猪时的腿，黄梦统告他凭空索借约利钱扣驴米，汤知县斥严贡生「忝列衣冠」；严监生严大育（字致和）花钱请阿舅王德王仁，用十几两银和退猪销约把事情摆平。",
    "characters": [
      "rls-c-zhangjingzhai",
      "rls-c-fanjin",
      "rls-c-tangfeng",
      "rls-c-yangongsheng",
      "rls-c-yanjiansheng",
      "rls-c-wangde",
      "rls-c-wangren"
    ],
    "place": "rls-p-gaoyao",
    "cause": "rls-ev-fanjin-zhongju",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-liangjing-dengcao",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 5–6 回",
    "order": 6,
    "title": "严监生临终两茎灯草与王氏、赵氏之局",
    "titleEn": "Two Stems of Lampwick on Yan Jiansheng’s Deathbed",
    "desc": "严监生正妻王氏病重，妾赵氏殷勤侍疾并生有三岁幼子，家中议立偏房（第5回「王秀才议立偏房」）。严监生病势沉重弥留之际，把手从被单里伸出来、竖着两个指头怎么也不肯断气：大侄猜两个亲人不见面、二侄猜两笔田地银子没交代，奶妈也猜不着。只有赵氏说破「你是为那灯盏里点的是两茎灯草，不放心，恐费了油」，忙去挑掉一茎，他才把手放下、登时断气。",
    "characters": [
      "rls-c-yanjiansheng",
      "rls-c-zhaoshi",
      "rls-c-wangshi",
      "rls-c-wangde",
      "rls-c-wangren"
    ],
    "place": "rls-p-gaoyao",
    "cause": "rls-ev-yan-jia-song-shi",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-yan-lisi-jiufen",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 6 回",
    "order": 7,
    "title": "严贡生立嗣夺产与赵氏控大伯",
    "titleEn": "Disputed Heirship and Widow Zhao’s Lawsuit",
    "desc": "严监生死后，在外躲事的严贡生赶回家，不由分说立自己二儿子为二房嗣子，逼赵氏挪到二房窄屋去住。赵氏不服，控告到县里，县、府、司各级审理后严贡生均告输。走投无路之下，他想进京冒认在国子监做官的周学台（周进）的亲戚去部里告状（第6末–7回初）。",
    "characters": [
      "rls-c-yangongsheng",
      "rls-c-zhaoshi"
    ],
    "place": "rls-p-gaoyao",
    "cause": "rls-ev-liangjing-dengcao",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-yunpian-gao-shi",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 6 回",
    "order": 8,
    "title": "严贡生云片糕赖船钱",
    "titleEn": "Yan Gongsheng Refuses Boat Fare Over Yunpian Cake",
    "desc": "严贡生娶二儿子媳妇回程船上忽然装病头晕、作呕，开箱取出一方云片糕吃了几片，剩下几片放在后船板上故意不查点。掌舵船家嘴馋拿起来一片片吃了。靠岸时严贡生东张西望问「我的药往哪里去了」，把吃剩的云片糕说成名贵药饵，硬赖船家偷吃药材，写给县里帖字拘拿船家审问，以此讹赖船钱（第6回）。",
    "characters": [
      "rls-c-yangongsheng"
    ],
    "place": "rls-p-gaoyao",
    "cause": "rls-ev-yan-jia-song-shi",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-fanjin-ba-shi",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 7 回",
    "order": 9,
    "title": "严贡生冒亲碰壁与范学道报师恩拔荀玫",
    "titleEn": "False Kinship Claim and Fan Jin Repays His Teacher",
    "desc": "严贡生进京拿姻家帖子去拜周司业（周进），周进心里疑惑没这门亲戚，恰好范进进京会试来投帖拜恩师。范进认出严贡生是高要县人、和自己同乡周老先生这层关系说不清；周进不睬严贡生那套。周进转而嘱咐新任山东学道的范进：他训蒙时有个七岁学生荀玫不知现在如何，若还在应考请推情提拔。范进初时考事繁忙几乎忘断，发案前夜猛然想起，把六百多本童生落卷逐一查名对号细找（第7回）。",
    "characters": [
      "rls-c-yangongsheng",
      "rls-c-fanjin",
      "rls-c-zhoujin",
      "rls-c-xunmei"
    ],
    "place": "rls-p-gaoyao",
    "cause": "rls-ev-liangjing-dengcao",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-wanghui-jiangning",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 8 回",
    "order": 10,
    "title": "王惠南昌苛政、降宁王与夜逃乌镇",
    "titleEn": "Wang Hui’s Harsh Rule, Surrender to Prince of Ning and Flight",
    "desc": "王惠在南昌知府任上追逼六房书办余利充公，头号库戥称板子轻重做暗号，把人打得魂飞魄散，博得「江西第一个能员」名声；升南赣道后遇宁王起兵造反，他抵敌不住被拿上宁王战船，后来降顺了宁王。宁王作乱两年被新建伯王守仁（王阳明）一阵杀败，王惠见势不妙只取一个内装残书与几两银子的枕箱、换了青衣小帽黑夜逃走（第8回）。",
    "characters": [
      "rls-c-wanghui"
    ],
    "place": "rls-p-wuzhen",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-qugongsun-zengyin",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 8 回",
    "order": 11,
    "title": "乌镇赠银二百两与受托枕箱",
    "titleEn": "Two Hundred Taels of Silver and the Entrusted Pillow-box",
    "desc": "王惠逃到浙江乌镇，上岸吃点心时与一位少年拼桌，认出是旧交蘧太守之孙蘧公孙。王惠只说自己边疆不守逃亡、不肯把降顺宁王的话说出口；蘧公孙感念世交，当场取出四封共二百两银子赠作路费，劝他寻个僻静地方安身。王惠感泣下拜，担心随身枕箱留着是祸根被人识认，便把枕箱托付蘧公孙保管后轻身逃走（第8回）。",
    "characters": [
      "rls-c-wanghui",
      "rls-c-qugongsun"
    ],
    "place": "rls-p-wuzhen",
    "cause": "rls-ev-wanghui-jiangning",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-lou-shu-yang",
    "era": "rls-era-hongzhi-zhengde",
    "year": "第 9–10 回",
    "order": 12,
    "title": "娄氏公子赎杨执中与刘守备冒姓插曲",
    "titleEn": "The Lou Brothers Redeem Yang Zhizhong",
    "desc": "娄府三公子、四公子旅居好客，闻听新市镇盐店有人被监禁，派家人晋爵查案，得悉被押者是「廪生挨贡」杨执中（即杨允）因嫖赌侵用盐店成本七百余两。两位公子嫌官府动辄要褫革贡生太过，当即兑出赎田的七百五十两银子替他上库，又以娄府名帖写保状具保放人。杨执中出狱后经历一番周折才与娄公子见面，从此成为座上谈客（第9–10回）。",
    "characters": [
      "rls-c-lousan",
      "rls-c-lousi",
      "rls-c-yangzhizhong"
    ],
    "place": "rls-p-jiaxing",
    "cause": "rls-ev-qugongsun-zengyin",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-lu-xiaojie-nan-xinlang",
    "era": "rls-era-jiajing",
    "year": "第 10–11 回",
    "order": 13,
    "title": "鲁小姐制义难新郎与杨司训荐贤",
    "titleEn": "Miss Lu Tests Her Husband with Exam Essays",
    "desc": "鲁编修怜才，把蘧公孙招赘入府为婿。鲁小姐本是个才女，婚后见丈夫对八股制义不肯用功，便以举业标准课责他读书写文章，弄得蘧公孙在房里坐不住，想出去交游。杨执中（曾为司训教官身份往来相府）借机向娄府公子推荐自己好友权勿用（权潜斋），吹嘘此人有管、乐经纶与程朱学问，是当世第一等人（第11回）。",
    "characters": [
      "rls-c-luxiaojie",
      "rls-c-qugongsun",
      "rls-c-yangzhizhong"
    ],
    "place": "rls-p-jiaxing",
    "cause": "rls-ev-lou-shu-yang",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-yingdou-hu-yan",
    "era": "rls-era-jiajing",
    "year": "第 12 回",
    "order": 14,
    "title": "莺脰湖名士大宴与侠客登场",
    "titleEn": "The Scholars’ Grand Banquet at Yingdou Lake",
    "desc": "娄氏两公子广发请帖，在莺脰湖大张旗鼓设名士宴，邀请杨执中、权勿用、蘧公孙及地方名流雅集。权勿用满口高谈阔论经济权谋、以山人高人自居，众人正互相标榜，一个自称身怀绝技的侠客张铁臂在宴间登场，使枪弄棒、自称仗义恩仇必报，把两位好客公子唬得五体投地（第12回）。",
    "characters": [
      "rls-c-lousan",
      "rls-c-lousi",
      "rls-c-yangzhizhong",
      "rls-c-quanwuyong",
      "rls-c-zhangtiebi"
    ],
    "place": "rls-p-yingdouhu",
    "cause": "rls-ev-lu-xiaojie-nan-xinlang",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-rentou-hui-pianju",
    "era": "rls-era-jiajing",
    "year": "第 12–13 回",
    "order": 15,
    "title": "张铁臂虚设人头会与权勿用被差人锁拿",
    "titleEn": "The Pig’s Head Hoax and Quan Wuyong Arrested",
    "desc": "张铁臂借替娄府报仇之名深夜提回一只沉甸甸的革囊，声称里面装着仇人的首级，索要五百两银去料理远走。两公子立刻如数赠银；等人走后打开革囊一看，滚出来的竟是一颗大猪头，所谓侠客早已携银遁走。两位公子面面相觑、说不出口，只得吩咐悄悄把猪头拿到厨下赏给家人吃掉。偏在这同一晚，萧山县与乌程县差人持县太爷关文叩门指名捉人：关文指控权勿用奸拐霸占兰若庵尼僧心远，从萧山潜逃至此。娄府公子满心羞愧，只得交人带走（第13回）。",
    "characters": [
      "rls-c-zhangtiebi",
      "rls-c-lousan",
      "rls-c-lousi",
      "rls-c-quanwuyong",
      "rls-c-yangzhizhong"
    ],
    "place": "rls-p-jiaxing",
    "cause": "rls-ev-yingdou-hu-yan",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-maer-tan-juye",
    "era": "rls-era-jiajing",
    "year": "第 13–14 回",
    "order": 16,
    "title": "选家马二登场论「举业」与枕箱惹祸",
    "titleEn": "Anthologist Ma Er Discourses on Examination Success",
    "desc": "嘉兴书坊红纸招贴「处州马纯上先生精选三科乡会墨程」，蘧公孙为想谈举业无人理会，登门拜望选家马二先生。马二谈文章理法，更讲出一套「举业二字，是从古及今人人必要做的」大道理，说孔子孟子唐人也都是在做各自的「举业」（第13回）。另一面，蘧公孙因心疼使唤丫头双红，把王惠寄存的旧枕箱给她盛针线；恶仆宦成拐走双红被追回后，二人在差人看守下把枕箱偷去卖钱，又拿箱中文书把柄去向官府差人做首呈要挟，想狠狠敲一笔竹杠（第13–14回）。",
    "characters": [
      "rls-c-maer",
      "rls-c-qugongsun"
    ],
    "place": "rls-p-jiaxing",
    "cause": "rls-ev-yingdou-hu-yan",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-jiushier-shu-xiang",
    "era": "rls-era-jiajing",
    "year": "第 14 回",
    "order": 17,
    "title": "马二先生九十二两赎枕箱销案",
    "titleEn": "Ma Er Pays Ninety-two Taels to Redeem the Pillow-box",
    "desc": "差人向蘧公孙勒索二三百两才肯把枕箱和首呈案底压下。蘧公孙找来马二先生商量，马二先生虽只是书坊聘来的选家、自己束脩总共才一百两，本打算先垫二三十两解冤，差人不肯让步，他咬咬牙把自己的束脩抖包挤得干干净净，连回程盘费也省出来，挤出**九十二两银子**交与差人，先赚回枕箱，再写婚书断清双红、兑银打禀帖销案。他用一套巧话哄得宦成服服帖帖不敢再告，把一场大祸消于无形（第14回）。",
    "characters": [
      "rls-c-maer",
      "rls-c-qugongsun"
    ],
    "place": "rls-p-jiaxing",
    "cause": "rls-ev-maer-tan-juye",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-honghanxian-pian",
    "era": "rls-era-jiajing",
    "year": "第 14–15 回",
    "order": 18,
    "title": "洪憨仙烧银幻术与马二厚葬骗子",
    "titleEn": "The Fake Immortal’s Silver Trick and Ma Er’s Kind Burial",
    "desc": "马二先生游西湖、在丁仙祠遇自称三百岁的「活神仙」洪憨仙，洪憨仙设局与他认作中表兄弟，用烧银法把黑煤倾出一秤足有八九十两银子让马二满心欢喜。马二对仙术深信不疑，出钱贴补后被洪憨仙借故骗去，不久洪憨仙病死在客店，连棺材都买不起。马二先生赶去下处取出**十两银子**送给家属料理丧事，在茶馆听洪憨仙女婿笑说真话——他今年才六十六岁，哪里有三百岁（第14–15回）。",
    "characters": [
      "rls-c-maer",
      "rls-c-honghanxian"
    ],
    "place": "rls-p-xihu",
    "cause": "rls-ev-jiushier-shu-xiang",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-maer-zeng-kuang",
    "era": "rls-era-jiajing",
    "year": "第 15 回",
    "order": 19,
    "title": "马二赠匡超人十两银与棉衣",
    "titleEn": "Ten Taels for Kuang Chaoren",
    "desc": "马二先生刚为骗子送完丧，又遇见在街头测字拆字混饭吃的寒苦少年匡超人（名匡迥，号超人）。问知他因家贫出来谋生、父亲病重在家，马二先生不但帮他分析举业文章，更说「你这一到家，也要些须有個本钱奉养父母，才得有功夫读书」，当场开箱取出**十两银子**，又寻一件旧棉袄、一双鞋给他路上御寒。匡超人接过银子衣裳两泪交流叩谢（第15回）。",
    "characters": [
      "rls-c-maer",
      "rls-c-kuangchaoren"
    ],
    "place": "rls-p-hangzhou",
    "cause": "rls-ev-honghanxian-pian",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-kuang-huo-chang",
    "era": "rls-era-jiajing",
    "year": "第 16 回",
    "order": 20,
    "title": "大柳庄失火背父与知县提拔进学",
    "titleEn": "Carrying His Father Out of the Fire and Entering the Academy",
    "desc": "匡超人带着十两银子回乡，在村口遇本村失火，火光冲天，哥哥匡大只顾抢自己的担子，嫂子抢被褥，匡超人先进屋把病父背出来安置妥当——一时大柳庄人人称他是孝子。他拿剩钱做小生意、买猪蹄煨给父亲吃，又蒙乐清县知县赏识提拔，县考府考道考进学做了秀才（第16回）。",
    "characters": [
      "rls-c-kuangchaoren",
      "rls-c-kuangtaigong"
    ],
    "place": "rls-p-daliuzhuang",
    "cause": "rls-ev-maer-zeng-kuang",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-kuangtaigong-yiyan",
    "era": "rls-era-jiajing",
    "year": "第 17 回",
    "order": 21,
    "title": "匡太公临终遗言「功名身外、德行要紧」",
    "titleEn": "Kuang Taigong’s Deathbed Admonition",
    "desc": "匡太公病榻垂危，最牵挂的是儿子日后做了秀才进入官场会被名利带坏。他把两个儿子叫到跟前，流着泪说：「我一生是个无用的人，一块土也不曾丢给你们……但功名到底是身外之物，德行是要紧的。」又叮嘱儿子不可因日子略顺就添出势利见识、改变小时心事，将来结亲「总要穷人家的儿女，万不可贪图富贵，攀高结贵」，兄弟两个哭着听了，太公瞑目而逝（第17回）。",
    "characters": [
      "rls-c-kuangtaigong",
      "rls-c-kuangchaoren"
    ],
    "place": "rls-p-daliuzhuang",
    "cause": "rls-ev-kuang-huo-chang",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-doufang-shihui",
    "era": "rls-era-jiajing",
    "year": "第 17–18 回",
    "order": 22,
    "title": "斗方诗会风流与匡超人初染名士习",
    "titleEn": "Dufang Poetry Circles and Kuang’s Drift",
    "desc": "父丧服孝期间及之后，匡超人进了杭州名士圈，随景兰江（开头脑巾店的斗方诗人）、赵雪斋等人参加诗会，学做近体诗、谈诗坛掌故，渐渐看不起乡土旧业。他在文瀚楼书店听店家谈刻书生意与潘三的名头，第17末–18回在书店会见布政司衙门里精明强干的潘三（第17–19回，景兰江诗话与潘三素未谋面先闻名）。",
    "characters": [
      "rls-c-kuangchaoren",
      "rls-c-jinglanjiang"
    ],
    "place": "rls-p-hangzhou",
    "cause": "rls-ev-kuangtaigong-yiyan",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-pan-san-tidai",
    "era": "rls-era-jiajing",
    "year": "第 18–19 回",
    "order": 23,
    "title": "潘三揽事代考：枪手匡超人赚二百两笔资",
    "titleEn": "Pan San Arranges the Examination Proxy",
    "desc": "绍兴童生金跃的父亲金东崖在部里当差攒了钱，想给一字不通的儿子买个秀才功名，因宗师按临绍兴关防甚严，托李四找到潘三商量。潘三谈妥五百两总盘、挑中笔杆子快的匡超人。考那天五更学道升堂点名，匡超人装扮成军牢夜役拿着水火棍混进考棚，趁点名到「金跃」时与他交换衣帽，自己归号替做文章早早交卷出场。发案金跃高中进学，潘三回来递给匡超人**二百两银子**作笔资，又做媒把抚院差役郑老爹第三女说给他成亲（第18–19回）。",
    "characters": [
      "rls-c-pansan",
      "rls-c-kuangchaoren"
    ],
    "place": "rls-p-hangzhou",
    "cause": "rls-ev-doufang-shihui",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-pan-san-ru-yu",
    "era": "rls-era-jiajing",
    "year": "第 19–20 回",
    "order": 24,
    "title": "潘三获罪下狱与蒋刑房传话遭拒",
    "titleEn": "Pan San Imprisoned and Kuang Refuses to Visit",
    "desc": "潘三因包揽诉讼、替考作弊等多款罪名被官府拿问下狱（第19末–20初，款单开列各项罪名，把一向胆大妄为的潘三也惊住）。潘三在监里三番五次托相熟的蒋刑房带话，说匡超人回来了很想见一面叙叙苦情。蒋刑房特意置酒请匡超人来提这事，不料已自命「朝廷命官苗子」的匡超人讲起大道理：说潘三哥是豪杰、本该去看，只是自己如今既替朝廷办事就要照依赏罚，又补出狠话——「潘三哥所做的这些事，便是我做地方官，我也是要访拿他的」，最终不肯踏监门一步（第20回）。",
    "characters": [
      "rls-c-kuangchaoren",
      "rls-c-pansan"
    ],
    "place": "rls-p-hangzhou",
    "cause": "rls-ev-pan-san-tidai",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-kuang-zhonghun",
    "era": "rls-era-jiajing",
    "year": "第 20 回",
    "order": 25,
    "title": "谎称未婚重娶辛小姐与郑氏病故",
    "titleEn": "Bigamy and the Death of Zheng Shi",
    "desc": "给谏赏识匡超人才学，料理考取教习并问他可曾婚娶。匡超人暗想老师是大人，若说出丈人是抚院衙门差役恐被看轻，张口答道「还不曾」，旋即应允给谏把他外甥女**辛小姐**许配给自己，欣然写下「蔡状元招赘牛相府传为佳话」作心理台阶，风光大娶。几个月后回浙江取结，进门见丈人郑老爹红眼垂泪、丈母捶胸哭骂，才得知**郑氏娘子在他走后嫁到乡下过不惯劳累，忧急吐血早已病故**——丈母直哭「是你这天灾人祸把我娇滴滴的女儿生生的送死了」（第20回）。",
    "characters": [
      "rls-c-kuangchaoren"
    ],
    "place": "rls-p-hangzhou",
    "cause": "rls-ev-pan-san-ru-yu",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-xianru-mingyan",
    "era": "rls-era-jiajing",
    "year": "第 20 回",
    "order": 26,
    "title": "船上自夸「先儒」遭牛布衣当面纠正",
    "titleEn": "The \"Deceased Master\" Gaffe on the Boat",
    "desc": "匡超人上船赴京/赴任途中，与年老的牛布衣、冯琢庵同舱，大吹自己在省城被当作偶像，连书案上都供着「先儒匡子之神位」，香火蜡烛齐全。牛布衣当场笑道：「先生，你此言误矣！所谓『先儒』者，乃已经去世之儒者；今先生尚在，何得如此称呼？」一舱人掩口而笑，匡超人羞红了脸还强词夺理：「不然！所谓『先儒』者，乃先生之谓也！」（第20回）。",
    "characters": [
      "rls-c-kuangchaoren",
      "rls-c-niubuyi"
    ],
    "place": "rls-p-wuhuguan",
    "cause": "rls-ev-kuang-zhonghun",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-niubuyi-ke-si",
    "era": "rls-era-jiajing",
    "year": "第 20–21 回",
    "order": 27,
    "title": "牛布衣客死芜湖与牛浦窃稿冒名",
    "titleEn": "Death of Niu Buyi and Theft of His Poetry Manuscript",
    "desc": "牛布衣客死于芜湖关，身后两本锦面线装诗稿与枕箱留存在甘露庵里。小香蜡店学徒牛浦郎因夜晚常到庵里琉璃灯下偷念经卷/书本，得老和尚允许借殿上桌子夜读。一日他趁老和尚不在，撬开枕箱翻检，发现题着「牛布衣诗稿」的两本书，见里面诗句比深奥唐诗易懂、满篇「呈相国某大人」「怀督学某大人」，立刻喜得眉花眼笑，把诗稿偷了出来——从此他以牛布衣自居（第21回）。",
    "characters": [
      "rls-c-niubuyi",
      "rls-c-niupulang"
    ],
    "place": "rls-p-wuhuguan",
    "cause": "rls-ev-xianru-mingyan",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-niuyupu-lianzong",
    "era": "rls-era-jiajing",
    "year": "第 22–23 回",
    "order": 28,
    "title": "牛玉圃认亲联宗与万雪斋代笔现形",
    "titleEn": "False Kinship with Niu Yupu and the Salt Merchant’s Scribe",
    "desc": "牛浦郎打着牛布衣名号在外走动，碰上老江湖「诗人」牛玉圃。两人一个冒充名家、一个贪名号，牛玉圃竟认下这位「同宗孙辈」并带他同行。牛玉圃在东家盐商万雪斋家包饭混俸禄、每年拿几百两代笔银，平日住在子午宫道观里摆谱，向牛浦吹嘘官府关系通天，却连万雪斋第七房小老婆生病要用的「雪虾蟆」药材钱都过手沾润。牛浦不懂深浅、在人前说破露馅，牛玉圃恼羞成怒与他翻脸作践（第22–23回）。",
    "characters": [
      "rls-c-niupulang",
      "rls-c-niuyupu"
    ],
    "place": "rls-p-yangzhou",
    "cause": "rls-ev-niubuyi-ke-si",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-niupu-andong",
    "era": "rls-era-jiajing",
    "year": "第 24–25 回",
    "order": 29,
    "title": "安东招赘挂牌与石老鼠讹诈多讼",
    "titleEn": "Anton Marriage, Fake Signboard and Lawsuits",
    "desc": "牛浦郎流落安东县，被黄家招赘为婿，就在黄家三四间门面上贴出红帖「牛布衣代做诗文」招揽生意。旧邻无赖石老鼠闻讯赶来，自称是他「长房舅舅」，以借盘缠为名行敲诈之实；屋里牛浦娘子隔着屏风又把他认成旧年相识的「舅舅」，家里家外乱成一团。因冒名与过往亲旧纠葛，牛浦在安东连番惹出多场讼事（第24回）。",
    "characters": [
      "rls-c-niupulang",
      "rls-c-shilaoshu"
    ],
    "place": "rls-p-andong",
    "cause": "rls-ev-niuyupu-lianzong",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-baowenqing-qiu-xiangding",
    "era": "rls-era-jiajing",
    "year": "第 24–25 回",
    "order": 30,
    "title": "戏子鲍文卿跪救素不相识的向鼎知县",
    "titleEn": "The Actor Bao Wenqing Pleads for a County Magistrate He Never Met",
    "desc": "崔按察使在灯下细看参劾安东县知县向鼎「昏庸不职」的揭帖稿，他门下戏班出身的老艺人鲍文卿在旁侍奉，听到向知县是好官，竟双膝跪下替向鼎求情，说自己虽是下贱戏子，也知这官是个清官，愿老爷笔下超生。崔按察素知鲍文卿为人正直本分、从不说谎吹牛，听得动容，收回参劾意旨。鲍文卿并不图报，只是凭良心做了这件事（第24–25回）。",
    "characters": [
      "rls-c-baowenqing",
      "rls-c-xiangding"
    ],
    "place": "rls-p-andong",
    "cause": "rls-ev-niupu-andong",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-ba-ji-guo-ji",
    "era": "rls-era-jiajing",
    "year": "第 25–26 回",
    "order": 31,
    "title": "鲍文卿过继倪廷璽与向道台哭友题旌",
    "titleEn": "Adopting Ni Tingxi and Magistrate Xiang’s Mourning",
    "desc": "鲍文卿念倪老爹家贫子女多，于嘉靖十六年十月立正式过继文书，付倪霜峰二十两，将第六子倪廷璽过继为义子改名鲍廷玺，却坚持供他读书、不肯教他学戏。鲍文卿五十九岁病故时，当年受他救命之恩的向鼎已升任向道台（观察），亲来哭吊老友，取笔写下「皇明义民鲍文卿享年五十有九之柩。赐进士出身中宪大夫福建汀漳道老友向鼎顿首拜题」的铭旌，又送一百两助丧银，把「义民」二字郑重还给了这个戏子（第25–26回）。",
    "characters": [
      "rls-c-baowenqing",
      "rls-c-baotingxi",
      "rls-c-nishuangfeng",
      "rls-c-xiangding"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-baowenqing-qiu-xiangding",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-wangtai-fanmu",
    "era": "rls-era-jiajing",
    "year": "第 26–27 回",
    "order": 32,
    "title": "王太太不肯做利市鱼与夫妻反目",
    "titleEn": "Mrs. Wang Refuses to Cook the Fish and the Marital Discord",
    "desc": "鲍文卿死后，鲍廷玺在家境与身份夹缝里过活，经媒婆沈大脚说合娶王太太进门。南京规矩新媳妇第三天要下厨煎鱼讨「富贵有余」利市，王太太不肯受约束，被逼进厨房后把鱼拎着尾巴往滚汤锅里一掼，溅人热水，闹得满城亲邻看笑话，夫妻从此反目成仇，家里鸡犬不宁（第26–27回）。",
    "characters": [
      "rls-c-baotingxi",
      "rls-c-wangtaitai"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-ba-ji-guo-ji",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-ni-tingzhu-xundi",
    "era": "rls-era-jiajing",
    "year": "第 27–28 回",
    "order": 33,
    "title": "倪廷珠千里寻弟与兄亡人去",
    "titleEn": "Brother Ni Tingzhu’s Reunion and Sudden Death",
    "desc": "失散多年的胞兄倪廷珠辗转做了苏州巡抚姬大人的幕宾，年束脩一千两银子，托随从阿三贴红纸帖满城寻访，写明「水西门鲍文卿老爹家过继的儿子鲍廷玺，本名倪廷璽」。鲍廷玺见帖如喜从天降，到淮清桥抚院公馆茶坊与兄长相会，兄弟二人抱头痛哭。倪廷珠许诺拿出历年积蓄买房子，接嫂子从京里搬来与弟弟一家团圆。谁知喜事转眼成空，不久倪廷珠病故，鲍廷玺去上了哥哥坟回来连盘缠也花尽，只得当掉绸直裰去扬州寻亲戚（第27–28回）。",
    "characters": [
      "rls-c-baotingxi",
      "rls-c-nitingzhu"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-wangtai-fanmu",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-jiweixiao-mochou",
    "era": "rls-era-jiajing",
    "year": "第 28–30 回",
    "order": 34,
    "title": "季苇萧扬州入赘与莫愁湖百班旦脚大会",
    "titleEn": "Ji Weixiao’s Marriage and the Mochou Lake Flower Roll",
    "desc": "鲍廷玺到扬州寻季姑爷季苇萧，正撞上季苇萧在五城巷尤家入赘招亲、戴新方巾陪客（第28回）。鲍廷玺随后到南京在杜府公子杜慎卿门下走动，结识了萧金铉、季恬逸、诸葛佑（诸葛天申）等一班名士清客。杜慎卿与季苇萧、鲍廷玺凑到一处商量雅事，发起莫愁湖湖亭大会：传一百几十班做旦脚的伶人每人做一出戏，他们暗记身段模样后出一榜贴遍通衢大街，排定色艺高下，每班酬五钱银子、荷包诗扇（第29–30回）。",
    "characters": [
      "rls-c-jiweixiao",
      "rls-c-dushenqing",
      "rls-c-baotingxi"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-ni-tingzhu-xundi",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-du-shenqing-suanpan",
    "era": "rls-era-jiajing",
    "year": "第 31 回",
    "order": 35,
    "title": "杜慎卿攒银待科场、介绍堂弟杜少卿",
    "titleEn": "Du Shenqing’s Exam Fund and Referring Du Shaoqing",
    "desc": "鲍廷玺看着杜慎卿办花榜大会大把使银子，误以为他极好说话，便每日小心服侍、跪求他借出几百两银子让自己重新弄戏班行头。杜慎卿这才说了实话：家里虽有几千两现银却收着不敢动，因为「我就在这一两年内要中」，这笔钱要留着中举中进士前后打点使费。他不愿借给自己，便热情把堂弟——第七房（族中行二十五）的杜仪号少卿介绍给鲍廷玺，说那人是个「自己就像十几万的」大老官（第31回）。",
    "characters": [
      "rls-c-dushenqing",
      "rls-c-baotingxi",
      "rls-c-dushaoqing"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-jiweixiao-mochou",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-du-shaoping-hao-ju",
    "era": "rls-era-jiajing",
    "year": "第 31–33 回",
    "order": 36,
    "title": "杜少卿平居豪举、奉养娄太爷与游清凉山",
    "titleEn": "Du Shaoqing’s Generosity and Strolling with His Wife",
    "desc": "杜少卿接见了鲍廷玺等投奔来的人，果然豪爽挥洒、人人满意，在赐书楼大醉高朋。他对家里的老家人娄太爷（娄焕文）恭恭敬敬像对尊长，娄焕文临去时对他留下恳切遗言，杜少卿厚赠盘资亲自送行，后来人劝也不听，越发卖田散财在乡里做了半年好事，终于把田宅归并了，带娘子迁居南京利涉桥河房（第31–33回）。",
    "characters": [
      "rls-c-dushaoqing",
      "rls-c-duniangzi",
      "rls-c-louhuanwen",
      "rls-c-baotingxi"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-du-shenqing-suanpan",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-du-you-qingliang",
    "era": "rls-era-jiajing",
    "year": "第 33 回",
    "order": 37,
    "title": "杜少卿携娘子清凉山同醉大笑",
    "titleEn": "Drunken Stroll Hand in Hand at Qingliang Hill",
    "desc": "娘子初到南京想看景致，杜少卿二话不说雇轿请姚奶奶作陪，厨子挑酒菜到清凉山姚园八角亭摆开。杜少卿带着赤金杯子赶来痛饮，春光明媚、山色美好，他喝得大醉后竟**挽着娘子的手、一手拿金杯大笑走出园门，在清凉山冈子上旁若无人走了一里多路**，后面跟着丫鬟仆妇。在男女授受不亲的礼教社会，这一笔写出来满城的奇惊与杜少卿的洒脱（第33回）。",
    "characters": [
      "rls-c-dushaoqing",
      "rls-c-duniangzi"
    ],
    "place": "rls-p-qingliangshan",
    "cause": "rls-ev-du-shaoping-hao-ju",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-du-zhuang-bing",
    "era": "rls-era-jiajing",
    "year": "第 33–34 回",
    "order": 38,
    "title": "李大人荐举与杜少卿「粧病」辞征",
    "titleEn": "Du Shaoqing Fakes Illness to Decline Office",
    "desc": "先祖门生、如今做大人的李大人荐举杜少卿进京做官，县里邓老爷亲自上门来请。差人到家通报时，杜少卿不走前门，叫小厮在下浮桥雇一条船，从河房栏杆上翻进屋去！他换一身旧衣帽、手帕包头上床，让人传话「我得了暴病」。娘子笑他「朝廷叫你去做官，你为什么粧病不去？」他答：放着南京这样好玩的所在，同你春秋看花吃酒好不快活，何必要去京里挨冻做官！等邓老爷非要进来，他让两个小厮搀扶着装出十分有病的模样出来应付，硬是把这份别人求之不得的功名推脱了（第34回）。",
    "characters": [
      "rls-c-dushaoqing",
      "rls-c-duniangzi"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-du-you-qingliang",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-zhuang-zheng-jun-ci",
    "era": "rls-era-jiajing",
    "year": "第 34–35 回",
    "order": 39,
    "title": "庄绍光辞爵还元武湖",
    "titleEn": "Zhuang Shaoguang Declines Office to Return to Yuanwu Lake",
    "desc": "迟衡山修礼荐贤的风气引动了朝廷征聘：礼部侍郎徐基把庄绍光（本名庄尚志）荐给圣上，内阁连下上谕命他入朝引见、便殿召对，天子特赐他在禁中骑马，太监跪地坠蹬，大臣侧目羡慕。然而庄征君面圣对答之后不为荣禄所动，坚辞官职求归山林，皇帝尊重其志允他回还，赐元武湖给他居住（第34–35回，第36回虞博士口中确认「天子赐他元武湖的」）。",
    "characters": [
      "rls-c-zhuangshaoguang",
      "rls-c-chihengshan"
    ],
    "place": "rls-p-yuanwuhu",
    "cause": "rls-ev-du-zhuang-bing",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-yu-boshi-bu-shi",
    "era": "rls-era-jiajing",
    "year": "第 36 回",
    "order": 40,
    "title": "虞育德五十岁填实年庚补南京博士",
    "titleEn": "Yu Yude’s Honest Age and Nanjing Professorship",
    "desc": "常熟麟绂镇虞育德（名育德字果行，父取《易经》「君子以果行育德」之意）幼年丧亲、刻苦力学，五十岁才中进士。殿试履历上别人都虚填岁数，唯有他老老实实填「五十岁」，天子见了道「这虞育德年纪大了，着他去做一个闲官罢」，于是补授南京国子监博士。他接旨非但不懊恼，反而高兴地说南京山水好、离家乡近、能把妻儿老小接来团圆，「强如做个穷翰林」，喜滋滋上任去了（第36回）。",
    "characters": [
      "rls-c-yuyude",
      "rls-c-wushu"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-zhuang-zheng-jun-ci",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-taibo-da-ji",
    "era": "rls-era-jiajing",
    "year": "第 36–37 回",
    "order": 41,
    "title": "泰伯祠四月初一名贤大祭",
    "titleEn": "The Great Sacrifice at the Temple of Taibo",
    "desc": "迟衡山倡议已久、众人捐资重修的泰伯祠落成后议主祭之人，公推虞博士为主祭，他谦逊一番后答应，约定四月初一正祭、前一日斋戒。南京与四方名贤齐集祠下：正殿供泰伯神位，两厢奉历代先贤神主，楼上悬「习礼楼」金字匾。四更五鼓灯火辉煌，众人推举出主祭虞老先生、亚献庄徵君（庄绍光）、三献马纯上（马二先生），迟衡山、杜少卿做引赞，奏起古乐，按古礼一献二献三献行下去——这是全书礼乐理想最辉煌的高光时刻（第36–37回）。",
    "characters": [
      "rls-c-yuyude",
      "rls-c-zhuangshaoguang",
      "rls-c-maer",
      "rls-c-chihengshan",
      "rls-c-dushaoqing",
      "rls-c-wushu"
    ],
    "place": "rls-p-taiboci",
    "cause": "rls-ev-yu-boshi-bu-shi",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-guo-xiaozi-zixun",
    "era": "rls-era-jiajing",
    "year": "第 37–38 回",
    "order": 42,
    "title": "郭孝子万里寻父与众贤凑银修书",
    "titleEn": "Guo the Filial Son’s Journey West",
    "desc": "武书向杜少卿引荐「名力字铁山」的郭孝子：他二十年走遍天下寻访父亲，其父「曾在江西做官，降过宁王，所以逃窜在外」（武书附耳低言）。杜少卿把他引到虞博士处求一封书信，虞博士说这书自然写，更说长途盘费不易，当场拿出**十两银子**让杜少卿转交且叮嘱「不必说我的」；杜少卿自己当衣服得四两、武书回家当银二两、庄征君也写一封书送四两——几位江南名士为他凑成**二十两银子和两封书信**，送他上路往成都寻父（第37–38回）。",
    "characters": [
      "rls-c-guoxiaozi",
      "rls-c-dushaoqing",
      "rls-c-wushu",
      "rls-c-yuyude",
      "rls-c-zhuangshaoguang"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-taibo-da-ji",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-guo-xun-fu-bu-ren",
    "era": "rls-era-jiajing",
    "year": "第 38 回",
    "order": 43,
    "title": "深山遇虎、成都庵中找到父亲却不肯相认",
    "titleEn": "Finding His Monk Father in Chengdu",
    "desc": "郭孝子翻山越岭往西走，在半道深山夜里遇猛虎扑来，仓皇逃奔跌进深涧沟，被像刀剑一样的冰凌横拦着险些冻死，万幸老虎被冰凌吓走。他爬起身背起行李继续走，终于到了成都府，在城外四十里一座小庵里打听到父亲出家在那里做和尚。敲门见面时，他跪在地下痛哭喊父亲，老和尚却冷淡地说：「施主请起来，我是没有儿子的。你想是认错了。」（第38回）。",
    "characters": [
      "rls-c-guoxiaozi"
    ],
    "place": "rls-p-chengdu",
    "cause": "rls-ev-guo-xiaozi-zixun",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-xiao-yunxian-jiu-seng",
    "era": "rls-era-jiajing",
    "year": "第 38–39 回",
    "order": 44,
    "title": "甘露僧药酒险局与萧云仙明月岭救难",
    "titleEn": "Rescue on Mingyue Ridge",
    "desc": "芜湖甘露僧（海月禅林老和尚）慈悲收留了挂单恶和尚——实为响马贼头赵大。赵大在禅林酗酒行凶被逐出后怀恨在心，把路经成都路上的老和尚诓进小庵，逼他拿葫芦去山冈酒店打「药酒」，实则那是他用来迷杀人、吃人脑子的药酒！酒店老妇人认葫芦识局，冒险指点老和尚翻屋后山路去明月岭，找一位正在岭上打弹子的美貌少年求救。老和尚爬到岭上双膝跪下求救，正在打弹子的少年正是萧云仙（本名萧采）——他弹子百步穿杨，出手救下老和尚脱离恶僧毒手（第38末–39回）。",
    "characters": [
      "rls-c-xiaoyunxian"
    ],
    "place": "rls-p-chengdu",
    "cause": "rls-ev-guo-xun-fu-bu-ren",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-xiao-qingfeng-gongfu",
    "era": "rls-era-jiajing",
    "year": "第 39–40 回",
    "order": 45,
    "title": "萧云仙筑青枫城兴文教与工部核减赔累",
    "titleEn": "Building Qingfeng City and Ruined by Audit Deductions",
    "desc": "松藩卫边外生番作乱强占青枫城，朝廷派少保平治督师。萧云仙奉父萧昊轩之命投军效力，随军平定边事立功后，奉令监督修筑青枫城三四载，建城垣四门/六门与衙署、招集流民开垦，又亲自指点百姓兴修水利沟渠、立学校教当地子弟读书识字。然而工部收到城工报销银一万九千三百六十余两的账目后，咬定边地水草丛生、流民可当工役不该花钱，硬核减银**七千五百二十五两有零**，责令在萧云仙本人名下赔补。办实事的功臣拿不出这笔被核减的巨款，落得赔累败产（第39–40回）。",
    "characters": [
      "rls-c-xiaoyunxian"
    ],
    "place": "rls-p-qingfengcheng",
    "cause": "rls-ev-xiao-yunxian-jiu-seng",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-shen-qiongzhi-tao-hun",
    "era": "rls-era-jiajing",
    "year": "第 40 回",
    "order": 46,
    "title": "沈琼枝识破妾局、沈大年告状败与夜逃",
    "titleEn": "Shen Qiongzhi’s Escape from the Concubine Trap",
    "desc": "常州贡生沈大年把女儿许配给江都盐商宋为富做正室，送亲至旗下店却见宋家要把新娘径直抬入府做妾。沈大年识破后告到江都县，知县起初批语公道，次日宋家用银钱打通关节，知县马上改批，再把沈大年当「刁健讼棍」派两个差人押解回常州。沈琼枝在宋家住了几天不见父亲消息，看清「彼人一定不肯善罢甘休，以我终身不能自主」，连夜悄悄收拾了宋家一包银两首饰衣服，带了两个箱子/行李离开宋府，雇船直奔南京（第40回）。",
    "characters": [
      "rls-c-shenqiongzhi",
      "rls-c-shedanian",
      "rls-c-songweifu"
    ],
    "place": "rls-p-yangzhou",
    "cause": "rls-ev-xiao-qingfeng-gongfu",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-shen-mai-wen-jiaoyou",
    "era": "rls-era-jiajing",
    "year": "第 40–41 回",
    "order": 47,
    "title": "利涉桥卖文挂牌与杜少卿武书夜访知己",
    "titleEn": "Selling Poetry and Embroidery at Lishe Bridge",
    "desc": "沈琼枝到了南京，在王府塘手帕巷租屋住下，利涉桥马头贴出大招牌「毗陵女士沈琼枝，精工顾绣，写扇作诗」。南京人传开了，有真心求诗买绣的，也有把她当暗娼或江湖女盗来物色调戏的好事恶少，尾随者上百。杜少卿与武书酒后散步见了招牌，后受庄非熊怂恿同去探访；正撞上地方几个喇子来买绣香囊讹诈，被她一个人痛骂得跑散。沈琼枝见二人「既无狎玩我的意思，又无疑猜我的心肠」，坦诚说出半年来的委屈与志向，提出要到府拜谒杜夫人细说心事（第41回）。",
    "characters": [
      "rls-c-shenqiongzhi",
      "rls-c-dushaoqing",
      "rls-c-wushu",
      "rls-c-duniangzi"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-shen-qiongzhi-tao-hun",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-shen-huai-shu-shi",
    "era": "rls-era-jiajing",
    "year": "第 41 回",
    "order": 48,
    "title": "押解途中知县命赋槐树诗与四门斗打差人",
    "titleEn": "The Scholar-Tree Poem and Throwing a Bailiff",
    "desc": "江都宋家的缉拿文书追到了南京，两个差人一早到杜少卿河房外守候，等沈琼枝拜访杜夫人回来后拿人。沈琼枝不加二十四两轿钱以外的纠缠便随差人上轿到县（此处原文写她只添了二十四个轿钱从容而去，沉着不逃非走处）。知县三堂提审，拿「不守闺范、偷窃宋家银两」来问，她正气凛然答「宋为富强占良人为妾……怎肯把一个张耳之妻去事外黄佣奴？」知县叫她以堂下槐树为题当面作诗，她立成七言八句又快又好，知县赏鉴又翻看行李有本地名士倡和诗卷，便签发关文押送江都，并暗写一封密信托江都县同年「开释此女，断还伊父，另行择婿」。上船后两个差人拿她当财主敲船钱，她拒绝给钱起身要走，被追赶时使出武术招法，把差人打了个仰八叉（第41回）。",
    "characters": [
      "rls-c-shenqiongzhi"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-shen-mai-wen-jiaoyou",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-tang-shi-luo-di",
    "era": "rls-era-jiajing",
    "year": "第 42–43 回",
    "order": 49,
    "title": "汤由汤实妓院说科场落榜骂考官与苗疆来信",
    "titleEn": "Tang Brothers’ Examination Failure and Frontier News",
    "desc": "汤镇台家的两位公子在妓院与妓女老鸨等人听人夸谈科场关节、志得意满去应乡试，发榜时弟兄两个都没中，坐在寓处足足气了七八天，领回三本落卷来，三篇都不曾看完便破口大骂帘官主考不通。正骂得兴头，贵州镇远府家里差来的家人到了，递上家信报告父亲在苗疆边地的军情消息。随后他们又因替杜少卿写信荐来的长随臧歧引路等因缘，卷入贵州镇远军营的苗疆战事与家族命运（第42–43回）。",
    "characters": [
      "rls-c-tangyou",
      "rls-c-tangshi"
    ],
    "place": "rls-p-wuhe",
    "cause": "rls-ev-shen-huai-shu-shi",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": false
  },
  {
    "id": "rls-ev-tang-zhen-tai-zhan",
    "era": "rls-era-jiajing",
    "year": "第 43–44 回",
    "order": 50,
    "title": "汤镇台野羊塘大战与功成归乡受冷遇",
    "titleEn": "General Tang’s Frontier Victory and Cool Homecoming",
    "desc": "贵州苗疆起事，朝廷命汤镇台（汤奏）镇守征剿。他指挥精兵于野羊塘大破敌军，敌酋趁夜偷袭营寨又被他识破反击，战功赫赫（第43回）。然而功劳太大、性格梗直不肯仰文官上司鼻息，雷太守等地方文官对他心存忌惮又敷衍应付，只备代席四两银子草草饯行——所谓「成功归故乡」，实是边功不为朝中官场所容的解甲而退（第43–44回）。",
    "characters": [
      "rls-c-tangzhentai"
    ],
    "place": "rls-p-wuhe",
    "cause": "rls-ev-tang-shi-luo-di",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": false
  },
  {
    "id": "rls-ev-yu-er-dai-xiong",
    "era": "rls-era-jiajing",
    "year": "第 44–45 回",
    "order": 51,
    "title": "余二先生为关文「贡生余持」受累代兄奔走",
    "titleEn": "Yu Er Entangled in the Name on the Warrant",
    "desc": "余大先生在老家闯下干系不敢回五河，给住在杜少卿处的弟弟/兄长去信（书中是余二先生写信劝大哥暂勿归乡），家里差人却拿着无为州知州赃案关文找上了他——关文要提的是「贡生余持」过赃一款。余二先生也是生员名叫余持，他赶到县堂向知县说明「生员离出贡还少十多年」，礼房书办却说「他余家就有贡生，却没有个余持」，事情成了同名错扣的糊涂案。余二先生想出衙写清白呈子，连门口差人也拉着他当生意「这余二相要写个诉呈」不放，不请代书戳记就不放人走，把个清白秀才磨得焦头烂额（第44–45回）。",
    "characters": [
      "rls-c-yudaxiansheng",
      "rls-c-yuerxiansheng"
    ],
    "place": "rls-p-wuhe",
    "cause": "rls-ev-tang-zhen-tai-zhan",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-wuhe-fo-zhou",
    "era": "rls-era-jiajing",
    "year": "第 45–46 回",
    "order": 52,
    "title": "余氏讲堪舆葬亲与三山门贤人饯别",
    "titleEn": "Geomancy Disputes and Farewell at San Shan Gate",
    "desc": "余氏兄弟为父母安葬风水大兴堪舆之论：家里请来的余敷、余殷兄弟拿着罗盘挑了两根面条在桌上弯弯曲曲摆成「来龙」，说得天花乱坠（第45回末至46回初）。因家中官司与坟山争闹连绵，余大先生盘缠用完、二先生书信劝他暂居杜少卿处。后来兄弟处理好丧事，一同到南京来谢杜少卿，第46回回目上句「三山门贤人饯别」写名士们送别友人的一段温厚场面——但到了五河本地，却是另一幅「势利熏心」的图画（第45–46回）。",
    "characters": [
      "rls-c-yudaxiansheng",
      "rls-c-yuerxiansheng",
      "rls-c-dushaoqing"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-yu-er-dai-xiong",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": false
  },
  {
    "id": "rls-ev-cheng-laodie-pian",
    "era": "rls-era-jiajing",
    "year": "第 46–47 回",
    "order": 53,
    "title": "虞华轩撒大元宝戏掮客成老爹",
    "titleEn": "Silver Ingots and Tricking Broker Cheng",
    "desc": "五河县虞府秀才虞华轩家世清贵、满腹才学，却受不了本县「势利熏心」的风气，行事愈发出人意表。田产掮客成老爹跑来撺掇他买田，想从中捞五十两「背公」私扣，又在他面前吹嘘自己明日要进县见王父母、后日给彭老二拜寿、外后日赴方六房酒席。虞华轩叫小厮搬出**三十锭大元宝**往桌上一掀，看着成老爹的眼珠跟着银子滚；等田主和中人真上县来成契时，他偏把几十两一锭的大银子一锭锭散给修元武阁的木匠瓦匠，散掉几百两后忽然瞪眼说「那田贵了！我不要！」吩咐小厮把乡下卖主当「泥腿」赶出去（第46–47回）。",
    "characters": [
      "rls-c-yuhuaxuan",
      "rls-c-chenglaodie"
    ],
    "place": "rls-p-wuhe",
    "cause": "rls-ev-wuhe-fo-zhou",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-fang-yan-shang-ci",
    "era": "rls-era-jiajing",
    "year": "第 47 回",
    "order": 54,
    "title": "方六房大办节孝入祠与余大先生叹礼义廉耻",
    "titleEn": "Fanfare at the Shrine and Mr. Yu Senior’s Lament",
    "desc": "方盐商家族（方六房）给本家老太太办入节孝祠大礼，执事摆了半街，两把黄伞、八把旗、四队踹街马，牌子上金书「礼部尚书」「翰林学士」「提督学院」「状元及第」——细看全是向余、虞两家借来撑场面的功名头衔！尊经阁上挂灯摆酒唱戏，本县知县、学师、典史、把总与满街秀才乡绅六七十位跟在后头祭了一圈便一哄而上阁赴宴，把余家、虞家本家备好的祭桌挤得没地方坐。余大先生看了又羞又气，回去对表弟感叹：「我们县里，礼义廉耻，一总都灭绝了！」余二先生则叹服虞博士当年的德化（第47回）。",
    "characters": [
      "rls-c-yudaxiansheng",
      "rls-c-yuerxiansheng",
      "rls-c-yuhuaxuan",
      "rls-c-chenglaodie"
    ],
    "place": "rls-p-wuhe",
    "cause": "rls-ev-cheng-laodie-pian",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-wang-sangu-nue-si",
    "era": "rls-era-jiajing",
    "year": "第 48 回",
    "order": 55,
    "title": "王玉辉纵女殉节与「青史留名」之痛",
    "titleEn": "Wang Yuhui Lets His Daughter Starve for Virtue",
    "desc": "徽州老秀才王玉辉（王蕴字玉辉）拜望余大先生论学，回到二十里外女婿家时女婿病重不治去世。三姑娘不肯再在家累父亲养活，决意跟丈夫同去绝食殉节。婆婆亲家苦苦哀求，王玉辉竟对亲家说「自古心去意难留」，还回家告诉老妻这是「青史上留名的事，我难道反拦阻你」。老妻哭得死去活来赶去苦劝无效，三姑娘照常梳洗陪母亲说话只是滴水粒米不进，饿到第六天起不了床，母亲伤痛病倒被抬回家，又过三日于二更天绝食气绝（第48回）。",
    "characters": [
      "rls-c-wangyuhui",
      "rls-c-wangsanguniang",
      "rls-c-yudaxiansheng"
    ],
    "place": "rls-p-huizhou",
    "cause": "rls-ev-fang-yan-shang-ci",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-wang-yuhui-nan-you",
    "era": "rls-era-jiajing",
    "year": "第 48 回",
    "order": 56,
    "title": "死后请旌与王玉辉南京寻旧不遇",
    "titleEn": "Posthumous Honour and Wang Yuhui Wandering in Nanjing",
    "desc": "三姑娘死后，地方官与乡绅忙不迭备文书请旌烈妇、造册祭奠——一条人命换来的是门楣上一块节孝牌坊。王玉辉经不住老妻终日哭泣和自己的内伤，挑着书稿箩子出门来南京，想拜访当年几位朋友散散心，结果「不想一个也会不着」，只能在朝天宫寓所邂逅旧交邓质夫，对故人长叹：「当年南京有虞博士在这里，名坛鼎盛，那泰伯祠大祭的事，天下皆闻。自从虞博士去了，这些贤人君子，风流云散。」（第48回）。",
    "characters": [
      "rls-c-wangyuhui",
      "rls-c-yudaxiansheng"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-wang-sangu-nue-si",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-gao-hanlin-tan-guan",
    "era": "rls-era-jiajing",
    "year": "第 49 回",
    "order": 57,
    "title": "高翰林席中吹捧万中书",
    "titleEn": "Academician Gao Praises Mr. Wan at Dinner",
    "desc": "高翰林府里请施御史、秦中书、迟衡山、武正字（武书）陪客，高谈龙虎榜与仕途人物。他极力吹捧还没到的浙江万中书，说此人一笔好字、二十年前在扬州当秀才时举动就非凡、盐务诸公都不敢轻慢，去年自京师回来说已由序班授了中书，马上就是秦中书同衙门的人了。万中书到场后侃侃而谈，向高翰林夸「自老先生发解之后……小弟去年到京」，满厅官员互相恭维得体面非凡（第49回）。",
    "characters": [
      "rls-c-gaohanlin",
      "rls-c-qinzhongshu",
      "rls-c-shiyushi",
      "rls-c-wanzhongshu",
      "rls-c-wushu",
      "rls-c-chihengshan"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-wang-yuhui-nan-you",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-wan-bei-suo-na",
    "era": "rls-era-jiajing",
    "year": "第 50 回",
    "order": 58,
    "title": "看戏被锁与一千二百两把假官买成真",
    "titleEn": "Arrested at the Theatre and Buying a Genuine Title",
    "desc": "转天秦中书家请戏，万中书在厅上看戏正得意，忽然一个官员带着捕役闯进来将他当众锁了出去，戏班只得停戏，高翰林、施御史、秦中书面面相觑。差人把他押到江宁/住处安顿，凤四老爹因受朋友之托进监/书房问明实情，万中书这才招认：自己实在是个秀才不是中书，只因日子艰难假称中书好让商家乡绅照应。凤四不嫌弃反替他出主意「假官就输，真官就不输」，算定要去浙江受审前先把假身份坐实成真的。秦中书吓得怕受拖累，在凤四一手策划下拿出**十二封足纹一百两共一千二百两**，由秦中书交高翰林转施御史连夜进京办保举揭帖，果然把「遵例保举中书」办成了（第50回）。",
    "characters": [
      "rls-c-wanzhongshu",
      "rls-c-fengsilaodie",
      "rls-c-qinzhongshu",
      "rls-c-gaohanlin",
      "rls-c-shiyushi"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-gao-hanlin-tan-guan",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-feng-si-shi-guanxing",
    "era": "rls-era-jiajing",
    "year": "第 50–51 回",
    "order": 59,
    "title": "台州堂审反咬凤四与三副夹棍迸十八截",
    "titleEn": "Biting the Rescuer and Three Broken Leg-Screws",
    "desc": "凤四老爹一路保护万中书往台州审案，路上遇到骗子夫妇想骗丝客四封银子，他略施小计把假装投怀送抱的妇人扣在船里、派丝客拿包袱换回了原封不动的五十两，丝客拿一封银谢他，他随手分给三个差人做辛苦钱（第51回）。到了台州，祁太爷升堂审苗镇台案，把抄出的阿谀诗笺指作万中书手笔，万中书为脱罪竟一口咬定诗是家中住客代做、图章也是这客刻的，供出「他姓凤，叫做凤鸣岐」，火签立拿凤四上堂！祁知府命取大刑夹棍夹他两腿，第一次用力一收夹棍「格喳」一声迸成六段；换朱标封条新夹棍再夹，绳未扯紧又一声响断掉，一连换三副夹棍，足足迸做**十八截**散了一地——凤四老爹只是笑，并无一句口供！祁知府大惊退堂禀报抚军，正逢苗镇台已死于狱中、万中书的真中书知照已到院，抚院从宽办结，把万中书和凤鸣岐一起释放（第51回）。",
    "characters": [
      "rls-c-fengsilaodie",
      "rls-c-wanzhongshu"
    ],
    "place": "rls-p-hangzhou",
    "cause": "rls-ev-wan-bei-suo-na",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-feng-si-bi-wu",
    "era": "rls-era-jiajing",
    "year": "第 52 回",
    "order": 60,
    "title": "八块方砖一掌碎与胡八乱子踢生铁",
    "titleEn": "Palm Breaking Eight Bricks and the Iron Kick",
    "desc": "凤四办完万中书的事不要一分钱谢，直奔杭州寻旧友陈正公讨债，途中与相好秦二侉子、胡八乱子（胡老八）宴饮，众人请他施展武艺。他指天井花台子搬来八块大方砖叠成四尺高一垛，右手袖子一卷、手掌朝上一拍，八块砖齐齐整整碎成十几块直透到底。秦二侉子趁机打趣胡老八，说他踢马腿劲头等、敢在凤四肾囊上踢一下才服他，胡八乱子被众人一怂恿果然使尽平生力气飞起右脚向凤四裆里狠踢过去——谁知像踢在生铁上，五个脚趾几乎碰断、一条腿提也提不起来，靴都脱不下来，足足肿疼了七八日（第52回）。",
    "characters": [
      "rls-c-fengsilaodie"
    ],
    "place": "rls-p-hangzhou",
    "cause": "rls-ev-feng-si-shi-guanxing",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-feng-si-tao-zhai",
    "era": "rls-era-jiajing",
    "year": "第 52 回",
    "order": 61,
    "title": "作势拆厅逼还五十两、只留本金退谢银",
    "titleEn": "Tearing Down the Hall to Collect Fifty Taels",
    "desc": "凤四要找陈正公讨旧欠五十两，偏遇毛二胡子这等一文如命的吝啬角色在其中搅和，仗着没有中人借券、打不起官司，想把这五十两赖掉。凤四老爹发起性来闯进陈正公楼房，指柱拆梁，说出「谅你有多大的个巢窝！不彀我一顿饭时，都拆成平地！」毛二胡子眼看院子真要被他拆平，忙自认不是、情愿把这一笔帐本利清还。秦二侉子在旁点破天机：「不怕该债的精穷，只怕讨债的英雄！」事后陈正公拿两封一百两谢凤四，凤四笑道「这不过是我一时高兴，哪里要你谢我」，只抽出一封五十两清前帐，把另外五十两推还给他（第52回）。",
    "characters": [
      "rls-c-fengsilaodie",
      "rls-c-chenzhengong",
      "rls-c-maoerhuzi"
    ],
    "place": "rls-p-hangzhou",
    "cause": "rls-ev-feng-si-bi-wu",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-chen-munan-yao-shi",
    "era": "rls-era-jiajing",
    "year": "第 53–54 回",
    "order": 62,
    "title": "国公府借银无门、聘娘苦等从良梦",
    "titleEn": "Borrowing Silver at the Duke’s Mansion and Pinniang’s Dream",
    "desc": "南京国公府雪夜留宾，陈木南与公府子弟交游周旋，日日泡在宣武门外来宾楼名妓聘娘处。聘娘年貌才艺俱佳，一心想从了良嫁个做官的做太太，跟陈木南好得如胶似漆。可陈木南自己手头也紧，第54回向国公府徐九公子写札子再借二百两银子，正撞上公府三老爷选了福建漳州府正堂、九公子也要随去赴任，借款没有着落；他在虔婆家还要受冷淡，欠下人参铺几十两债被人上门追着讨（第53–54回）。",
    "characters": [
      "rls-c-chenmunan",
      "rls-c-pinniang"
    ],
    "place": "rls-p-guogongfu",
    "cause": "rls-ev-feng-si-tao-zhai",
    "importance": 3,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-chen-tao-pin-chu-jia",
    "era": "rls-era-jiajing",
    "year": "第 54 回",
    "order": 63,
    "title": "陈木南赖账逃福建与聘娘削发为尼",
    "titleEn": "Flight to Fujian and Pinniang Takes the Veil",
    "desc": "陈木南见虔婆家走不通门、银子精光又欠了一屁股外债，动了逃跑的念头：「不如卷卷行李往福建去罢。」他瞒着房东董老太一溜烟卷铺盖逃走，连房钱都欠着。次日人参铺债主上门寻了半日不见人，撞见揣着诗卷来送新诗请教陈四先生的丁言志，两人对着空房干瞪眼，董老太拄拐杖出来骂「他自从被来宾楼张家的妖精缠昏了头，那一处不脱空！背着一身的债……连我的房钱都骗了！」，把陈木南底细全抖了出来。丁言志一听「堂客也会看诗」，竟把测字攒下的几两银子揣进怀里去来宾楼「谈诗」，结果只摸出二十个铜钱被聘娘大笑逐走。聘娘过后被虔婆催逼花钱、一巴掌打倒在地，悲愤之下闹得死去活来，最后拜延寿庵本慧为师剃头出家，青楼一场大梦至此彻底散场（第54回）。",
    "characters": [
      "rls-c-chenmunan",
      "rls-c-pinniang",
      "rls-c-dingyanzhi"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-chen-munan-yao-shi",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-si-ke-lun-wen",
    "era": "rls-era-wanli-end",
    "year": "第 55 回",
    "order": 64,
    "title": "万历二十三年名士消尽与四客独立人间",
    "titleEn": "Four Independent Commoners in the 23rd Year of Wanli",
    "desc": "第55回开篇明写：「话说万历二十三年，那南京的名士，都已渐渐消磨尽了。」虞博士那一辈人有老有死有散，花坛酒社没了才俊高谈，礼乐文章也没了贤人讲究。作者笔锋一转，写下四个在街头自食其力的奇人：一个写字的季遐年、一个卖火纸筒的王太、一个开茶馆的盖宽、一个做裁缝的荆元。他们身分低微，却各有一门真艺，更可贵的是都有一股不伺候权贵颜色的硬气与天真（第55回）。",
    "characters": [
      "rls-c-jixianian",
      "rls-c-wangtai",
      "rls-c-gaikuan",
      "rls-c-jingyuan"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-chen-tao-pin-chu-jia",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-youbang-zhi-gong",
    "era": "rls-era-wanli-end",
    "year": "第 56 回",
    "order": 65,
    "title": "御史单扬言上疏与九十一人候选册",
    "titleEn": "Censor Shan Yangyan’s Memorial and the 91-name Pool",
    "desc": "第56回明写「话说万历四十三年」，天子多年不与群臣接见，内阁奉上谕求贤不拘一格。河南道监察御史**单扬言**随即上了一本奏疏，痛陈「自古立资格以限人才」，认为资格制度使得不得志者或佯狂或迂怪、甚至死后为妖为厉，恳请皇上仿唐朝身后追赐进士之典，为「已故儒修」赐一榜进士及第、授翰林职衔，以收沉冤抑塞之士。圣旨准奏采访一年，礼部与大学士合议，先开列各省采到的已故儒修「合共九十一人」（已登仕籍、武途、举人、荫生、贡生、监生、生员、布衣、释子、道士、女子诸档），请皇上钦点名次（第56回）。",
    "characters": [
      "rls-c-yuyude",
      "rls-c-zhoujin",
      "rls-c-fanjin"
    ],
    "place": "rls-p-nanjing",
    "cause": "rls-ev-si-ke-lun-wen",
    "importance": 4,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  },
  {
    "id": "rls-ev-youbang-xuan-bang",
    "era": "rls-era-wanli-end",
    "year": "第 56 回",
    "order": 66,
    "title": "钦点五十五人黄榜与刘尚书国子监承祭",
    "titleEn": "The Final 55-name Roll and the Imperial Sacrifice",
    "desc": "万历四十四年六月二十六日奉旨：礼部悬出正式黄榜，只列五十五人——第一甲三名是状元**虞育德**、榜眼**庄尚志**（庄绍光本名）、探花**杜仪**（杜少卿本名），授翰林修撰编修；第二甲以萧采（萧云仙）列第一、迟均（迟衡山）列第二、马静（马二先生）列第三，共二十人；第三甲第一名赫然是女子**沈琼枝**（也是全榜唯一女子），余下三十一名中还能见到匡迥（匡超人）、牛布衣、景本蕙、盖宽、荆元、季遐年、王太、凤鸣歧（凤四）、严大位（严贡生）、牛浦（牛浦郎）等各式人物。七月初一礼部刘尚书（正文祝文作刘迸贤/刘进贤，回目称刘尚书）奉旨赴国子监设祭三献，太常寺官读祝文，诵出千古酸辛八字：「**资格困人，贤豪同叹**」，词末收在「伴药炉经卷，自礼空王」（第56回）。",
    "characters": [
      "rls-c-yuyude",
      "rls-c-zhuangshaoguang",
      "rls-c-dushaoqing",
      "rls-c-shenqiongzhi",
      "rls-c-xiaoyunxian",
      "rls-c-maer",
      "rls-c-kuangchaoren",
      "rls-c-niupulang",
      "rls-c-yangongsheng"
    ],
    "place": "rls-p-taiboci",
    "cause": "rls-ev-youbang-zhi-gong",
    "importance": 5,
    "canon": [
      "底本"
    ],
    "edition": "维基文库校录本（56回本）",
    "verified": true
  }
]
