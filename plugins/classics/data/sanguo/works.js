/**
 * 《三国演义》版本与史源。
 *
 * 底本取毛宗岗评本（清康熙年间，通行百二十回本）；
 * 史书取《三国志》（陈寿）与裴松之注。
 */
export const WORKS = [
  {
    id: 'maozonggang', kind: '底本', title: '三国演义（毛宗岗评本）',
    titleEn: 'Romance of the Three Kingdoms (Mao Zonggang edition)',
    canon: ['底本'], edition: '清康熙年间毛宗岗评本，百二十回',
    author: '罗贯中 著，毛宗岗 评',
    year: 1680, media: 'book',
    summary: '现存最通行的《三国演义》版本，毛宗岗父子修订并加评，文字较嘉靖本更整饬。',
  },
  {
    id: 'sanguozhi', kind: '史书', title: '三国志',
    titleEn: 'Records of the Three Kingdoms',
    canon: ['史书'], edition: '中华书局点校本（陈寿 撰，裴松之 注）',
    author: '陈寿', year: 289, media: 'book',
    summary: '西晋陈寿所撰纪传体史书，是三国史的第一手依据。裴松之注补充大量异说。',
  },
  {
    id: 'houhanshu', kind: '史书', title: '后汉书',
    titleEn: 'Book of the Later Han',
    canon: ['史书'], edition: '中华书局点校本',
    author: '范晔', year: 445, media: 'book',
    summary: '记载东汉一朝史事，汉末群雄部分可与《三国志》互证。',
  },
  {
    id: 'sanguo-yanyi', kind: '影视', title: '三国演义（1994 央视版）',
    titleEn: 'Romance of the Three Kingdoms (1994 TV series)',
    canon: ['影视'], year: 1994, media: 'tv',
    summary: '影响最广的影视改编，人物塑造基本依毛本，部分情节有取舍。',
  },
]
