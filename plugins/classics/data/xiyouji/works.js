/**
 * 作品 / 底本 / 史源。
 *
 * 名著的「作品」不是一条线，而是一束：底本 + 史书 + 续书 + 影视 + 游戏。
 * 这里列出《西游记》实际参与本次建设的几层。
 */
export const WORKS = [  {
    id: 'shidetang', kind: '底本', title: '《西游记》（世德堂本）', titleEn: 'Journey to the West (Shidetang edition)',
    year: 1592, author: '吴承恩（传统署名）', canon: ['底本'], edition: '明万历二十年金陵世德堂刊本，百回本',
    byline: '明万历二十年（1592）金陵世德堂刊 · 百回 · 现存最早完整刻本',
    summary: '现存最早的百回完整刻本，本次所有「底本」记录以此为准。',
    media: 'book', tone: '诙谐与庄严并存，韵散相间', readingHours: 40,
  },
  {
    id: 'jiutangshu', kind: '史书', title: '《旧唐书》《大慈恩寺三藏法师传》', titleEn: 'Old Book of Tang / Biography of Xuanzang',
    author: '刘昫等 / 慧立、彦悰', canon: ['史书'], edition: '中华书局点校本',
    byline: '史源层：用于辨明「哪些是史实、哪些是演义」',
    summary: '玄奘西行的史实依据。史实中他私自出关，未奉旨；小说改为奉旨西行。',
    media: 'book', tone: '史传体', readingHours: 20,
  },
  {
    id: 'cctv1986', kind: '影视', title: '1986 年央视版《西游记》', titleEn: 'Journey to the West (CCTV, 1986)',
    year: 1986, author: '杨洁导演', canon: ['影视'],
    byline: '25 集 · 中国大陆最有影响力的改编',
    summary: '影响最深远的影视改编，也是「原著 vs 改编」差异条目最多的来源。',
    media: 'tv', tone: '合家欢，弱化原著的血腥与讽刺', readingHours: 25,
  },
  {
    id: 'black-myth', kind: '游戏', title: '《黑神话：悟空》', titleEn: 'Black Myth: Wukong',
    year: 2024, author: '游戏科学', canon: ['游戏'],
    byline: '2024 年动作角色扮演游戏',
    summary: '取原著世界观与角色，另起一条「取经之后」的叙事。属于再创作，不是改编转述。',
    media: 'game', tone: '暗黑、宿命感', readingHours: 30,
  },
]
/**
 * 关卡目标数（用于 compute 的完成度与缺口）。
 *
 * 为什么放在数据层而不是读 OS/facts.json：
 *   插件必须能独立运行 —— OS/ 是检查器，删掉它插件照样跑（见 AGENTS.md 边界 1）。
 *   所以「81 难」这个事实要跟着数据走，不能从检查器目录里取。
 *
 * G10 会在 OS 侧用 facts.denominators 复算这个值是否与声明一致。
 */
export const LEVEL_TARGET = 81