/**
 * Client 半部：React 面板。无 JSX、无构建步骤、仅用宿主主题变量。
 *
 * ⚠ 模块外壳必须是 `window.__ModuleLoader__.load({ id, factory(require) })`。
 *   **不能**用顶层的 `export function apply()` —— 那是 ESM 语法，浏览器以
 *   <script> 加载本文件时会直接 SyntaxError，面板完全空白。
 *   见 OS/JCP-OS.md G16 与 progress/reports/OS-架构缺陷-client模块形态.md。
 *
 * 约束（见 OS/JCP-OS.md）：
 * - UI 文案走 t()，不新增硬编码中文（G12 基线 + 增量判定）；
 * - 只通过 HTTP 路由取数，不 import engine（浏览器包不含领域逻辑）；
 * - 通过 ctx.slots 贡献，不写 DOM、不替换 app root；
 * - **hook 只能在组件内调用**：`apply()` 不是组件，里面不能 useXxx。
 *
 * ── 两级结构 ──────────────────────────────────────────────────
 *
 *   书架页（Shelf）  ：卡片列出全部书，点一本进入阅读器
 *   阅读器页（Reader）：概览 / 人物 / 关系 / 时间线 / 史源 / 议题 / 名句 / 名物 / 关卡
 *
 * ── 2026-12-02 内容可见性重写 ─────────────────────────────────
 *
 * 上一版只有 4 个标签页（概览/人物/时间线/关卡），而 bundle 里有 16 个类别。
 * 结果是：**史源差异、多方立场、名句、地理器物、阵营关系全部写了却没有入口**，
 * 人物记录 17 个字段只显示了 3 个（name / summary），details / fate / relations /
 * tags / canon 全被丢掉。
 *
 * 这使面板看起来「没数据」，但真实原因是**展示层丢掉了内容**，不是数据少。
 * 本版的原则：**数据里有的，面板必须有入口**；空类别不显示空标签页。
 *
 * 本项目的核心差异是「史源分层」——所以 canon 徽章出现在每一张卡片上，
 * 史源差异与多方立场各占一个独立标签页，而不是塞进概览里。
 */
window.__ModuleLoader__.load({
  id: '__PACKAGE_NAME__',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const CSS = `
.jcp-page{display:flex;flex-direction:column;gap:14px;padding:20px 22px 44px;height:100%;overflow:auto;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font-size:14px}
.jcp-head{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
.jcp-head h1{margin:0;font-size:22px;font-weight:650}
.jcp-sub{color:var(--dsw-alias-label-secondary);font-size:13px}
.jcp-tabs{display:flex;gap:6px;flex-wrap:wrap;border-bottom:1px solid var(--dsw-alias-border-l1);padding-bottom:8px}
.jcp-tab{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);padding:6px 12px;border-radius:8px;cursor:pointer;font-size:13px}
.jcp-tab:hover{background:var(--dsw-alias-bg-layer-1)}
.jcp-tab[aria-selected="true"]{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-weight:600}
.jcp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.jcp-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:14px 16px}
.jcp-card h3{margin:0 0 6px;font-size:15px}
.jcp-card p{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.6}
.jcp-muted{color:var(--dsw-alias-label-secondary)}
.jcp-empty{padding:40px 0;text-align:center;color:var(--dsw-alias-label-secondary)}
.jcp-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.jcp-input{flex:1 1 220px;min-width:160px;padding:7px 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px}
.jcp-book{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:18px 20px;cursor:pointer;transition:border-color .12s,transform .12s;display:flex;flex-direction:column;gap:8px}
.jcp-book:hover{border-color:var(--dsw-alias-label-secondary);transform:translateY(-1px)}
.jcp-book-title{font-size:17px;font-weight:650;margin:0}
.jcp-book-meta{font-size:12px;color:var(--dsw-alias-label-secondary)}
.jcp-book-blurb{margin:0;font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.jcp-back{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:13px;padding:4px 0;align-self:flex-start}
.jcp-back:hover{color:var(--dsw-alias-label-primary)}
.jcp-badge{display:inline-block;padding:1px 7px;border-radius:6px;background:var(--dsw-alias-bg-layer-2);font-size:11px;color:var(--dsw-alias-label-secondary)}
.jcp-chip{display:inline-block;padding:2px 8px;border-radius:6px;background:var(--dsw-alias-bg-layer-2);font-size:11px;color:var(--dsw-alias-label-secondary);margin:0 4px 4px 0}
.jcp-canon{display:inline-block;padding:1px 7px;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);font-size:11px;color:var(--dsw-alias-label-secondary)}
.jcp-faction{display:inline-block;padding:1px 8px;border-radius:6px;font-size:11px;font-weight:600;color:#fff}
.jcp-pick{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:18px 20px;cursor:pointer}
.jcp-pick:hover{border-color:var(--dsw-alias-label-secondary)}
.jcp-pick h2{margin:0 0 8px;font-size:19px}
.jcp-pick dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:13px}
.jcp-pick dt{color:var(--dsw-alias-label-secondary);white-space:nowrap}
.jcp-pick dd{margin:0;line-height:1.65}
.jcp-diff{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
.jcp-diff>div{background:var(--dsw-alias-bg-layer-2);border-radius:8px;padding:10px 12px}
.jcp-diff h4{margin:0 0 5px;font-size:12px;color:var(--dsw-alias-label-secondary);font-weight:600}
.jcp-diff p{margin:0;font-size:13px;line-height:1.65}
.jcp-side{background:var(--dsw-alias-bg-layer-2);border-radius:8px;padding:10px 12px;margin-top:8px}
.jcp-side b{font-size:13px}
.jcp-side p{margin:4px 0 0;font-size:13px;line-height:1.65}
.jcp-quote{font-size:15px;line-height:1.8;font-style:italic;margin:0}
.jcp-rel{font-size:13px;line-height:1.9;margin:6px 0 0;padding-left:0;list-style:none}
.jcp-rel li{color:var(--dsw-alias-label-secondary)}
.jcp-rel b{color:var(--dsw-alias-label-primary);font-weight:600}
.jcp-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}
.jcp-stat{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:12px 14px;text-align:center}
.jcp-stat b{display:block;font-size:22px;font-weight:650}
.jcp-stat span{font-size:12px;color:var(--dsw-alias-label-secondary)}
@media (max-width:720px){.jcp-page{padding:14px 12px 32px}.jcp-grid{grid-template-columns:1fr}.jcp-diff{grid-template-columns:1fr}}
`

    const PATH = '/plugins/__PLUGIN_ID__'

    async function getJSON(path) {
      const res = await fetch(`${PATH}${path}`, { credentials: 'same-origin' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json()
    }

    /** 极简双语词典。新增文案必须同时加 zh 与 en（G12）。 */
    const DICT = {
      zh: {
        title: '__WORK_TITLE__',
        nav: '__WORK_TITLE__',
        shelfTitle: '书架',
        shelfSub: '选一本书开始',
        backToShelf: '← 回到书架',
        overview: '概览',
        characters: '人物',
        relations: '关系',
        timeline: '时间线',
        differences: '史源',
        themes: '议题',
        quotes: '名句',
        lore: '名物',
        levels: '关卡',
        loading: '加载中…',
        loadFailed: '数据加载失败',
        empty: '这里还没有内容。',
        statCharacters: '人物',
        statEvents: '事件',
        statRelations: '关系',
        statPlaces: '地点',
        statQuotes: '名句',
        canonMix: '史源构成',
        factions: '阵营',
        detail: '详情',
        fate: '结局',
        alias: '别名',
        tags: '标签',
        relOf: '关系',
        source: '史源',
        edition: '版本',
        romance: '小说写法',
        chronicle: '史书记载',
        impact: '差异影响',
        positions: '立场',
        speaker: '出自',
        region: '地域',
        owners: '持有者',
        category: '类别',
        noData: '本作品没有这一类内容。',
        noLevels: '本作品没有关卡序列。',
      },
      en: {
        title: '__WORK_TITLE_EN__',
        nav: '__WORK_TITLE_EN__',
        shelfTitle: 'Bookshelf',
        shelfSub: 'Pick a book to begin',
        backToShelf: '← Back to shelf',
        overview: 'Overview',
        characters: 'Characters',
        relations: 'Relations',
        timeline: 'Timeline',
        differences: 'Sources',
        themes: 'Themes',
        quotes: 'Quotes',
        lore: 'Lore',
        levels: 'Levels',
        loading: 'Loading…',
        loadFailed: 'Failed to load data',
        empty: 'Nothing here yet.',
        statCharacters: 'characters',
        statEvents: 'events',
        statRelations: 'relations',
        statPlaces: 'places',
        statQuotes: 'quotes',
        canonMix: 'Source mix',
        factions: 'Factions',
        detail: 'Detail',
        fate: 'Fate',
        alias: 'Also known as',
        tags: 'Tags',
        relOf: 'Relations',
        source: 'Source',
        edition: 'Edition',
        romance: 'As fiction',
        chronicle: 'As chronicle',
        impact: 'Impact',
        positions: 'Positions',
        speaker: 'Speaker',
        region: 'Region',
        owners: 'Owners',
        category: 'Category',
        noData: 'This work has no such content.',
        noLevels: 'This work has no level sequence.',
      },
    }

    /** 从宿主 locale 服务读当前语言代码；失败回退 zh。纯函数，可在任何地方调用。 */
    function readLang(ctx) {
      try {
        const locale = ctx && typeof ctx.get === 'function' ? ctx.get('locale') : null
        const snap = locale && typeof locale.getSnapshot === 'function' ? locale.getSnapshot() : locale
        const active = snap && typeof snap.active === 'string' ? snap.active : null
        if (active) return String(active).toLowerCase().startsWith('en') ? 'en' : 'zh'
      } catch { /* 语言探测失败不影响渲染 */ }
      try {
        const nav = typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'zh'
        return String(nav).toLowerCase().startsWith('en') ? 'en' : 'zh'
      } catch { return 'zh' }
    }

    /** 纯翻译函数（不依赖 hook），供非组件处使用。 */
    function translate(lang, key) {
      return (DICT[lang] && DICT[lang][key]) || (DICT.zh && DICT.zh[key]) || key
    }

    /** 组件内使用的翻译 hook：跟随宿主语言变化重新渲染。 */
    function useTranslator(ctx) {
      const [lang, setLang] = React.useState(() => readLang(ctx))
      React.useEffect(() => {
        let alive = true
        try {
          const locale = ctx && typeof ctx.get === 'function' ? ctx.get('locale') : null
          if (locale && typeof locale.subscribe === 'function') {
            const off = locale.subscribe(() => { if (alive) setLang(readLang(ctx)) })
            return () => { alive = false; if (typeof off === 'function') off() }
          }
        } catch { /* 订阅失败时保持静态语言 */ }
        return () => { alive = false }
      }, [ctx])
      return (key) => translate(lang, key)
    }

    /** 史源徽章：本项目的核心标识，出现在每张卡片上。 */
    function Canon(props) {
      const list = props.list
      if (!Array.isArray(list) || !list.length) return null
      return h('span', { className: 'jcp-canon' }, list.join(' / '))
    }

    /** 阵营徽章（用数据里的 color 着色）。 */
    function Faction(props) {
      const { label, color } = props
      if (!label) return null
      return h('span', {
        className: 'jcp-faction',
        style: { background: color || 'var(--dsw-alias-bg-layer-2)', color: color ? '#fff' : undefined },
      }, label)
    }

    /** 书架页：列出全部书。 */
    function Shelf(props) {
      const { t, books, onPick } = props
      return h('div', { className: 'jcp-page' },
        h('style', null, CSS),
        h('div', { className: 'jcp-head' },
          h('h1', null, t('shelfTitle')),
          h('span', { className: 'jcp-sub' }, t('shelfSub'))),
        books.length
          ? h('div', { className: 'jcp-grid' },
              ...books.map((b) => h('div', {
                key: b.id,
                className: 'jcp-book',
                role: 'button',
                tabIndex: 0,
                onClick: () => onPick(b.id),
                onKeyDown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') onPick(b.id) },
              },
                h('h2', { className: 'jcp-book-title' }, b.title || b.id),
                h('div', { className: 'jcp-book-meta' },
                  [b.dynasty, b.titleEn].filter(Boolean).join(' · '),
                  b.paradigm ? h('span', { className: 'jcp-badge', style: { marginLeft: 8 } }, b.paradigm) : null),
                h('p', { className: 'jcp-book-blurb' }, b.blurb || ''))))
          : h('div', { className: 'jcp-empty' }, t('empty')))
    }

    /** 阅读器页：一本书的详情。 */
    function Reader(props) {
      const { t, workId, onBack } = props
      const [tab, setTab] = React.useState('overview')
      const [data, setData] = React.useState(null)
      const [error, setError] = React.useState(null)
      const [openId, setOpenId] = React.useState(null)

      React.useEffect(() => {
        let alive = true
        setData(null)
        setError(null)
        setOpenId(null)
        getJSON(`/bundle/${encodeURIComponent(workId)}`)
          .then((d) => { if (alive) setData(d) })
          .catch((e) => { if (alive) setError(e.message) })
        return () => { alive = false }
      }, [workId])

      const back = h('button', { className: 'jcp-back', onClick: onBack }, t('backToShelf'))

      if (error) {
        return h('div', { className: 'jcp-page' },
          h('style', null, CSS),
          back,
          h('div', { className: 'jcp-empty' }, `${t('loadFailed')}：${error}`))
      }
      if (!data) {
        return h('div', { className: 'jcp-page' },
          h('style', null, CSS),
          back,
          h('div', { className: 'jcp-empty' }, t('loading')))
      }

      const chars = data.characters || []
      const factions = data.factions || []
      const events = data.events || []
      const eras = data.eras || []
      const places = data.places || []
      const artifacts = data.artifacts || []
      const glossary = data.glossary || []
      const quotes = data.quotes || []
      const levels = data.levels || []
      const differences = data.differences || []
      const themes = data.themes || []

      const factionColor = new Map(factions.map((f) => [f.id, f.color]))
      const charName = new Map(chars.map((c) => [c.id, c.name]))
      const empty = (msg) => h('div', { className: 'jcp-empty' }, msg)

      // 标签页按数据是否存在决定 —— 不显示点开是空的标签
      const TABS = [['overview', t('overview')]]
      if (chars.length) TABS.push(['characters', t('characters')])
      if (chars.length) TABS.push(['relations', t('relations')])
      if (events.length) TABS.push(['timeline', t('timeline')])
      if (differences.length) TABS.push(['differences', t('differences')])
      if (themes.length) TABS.push(['themes', t('themes')])
      if (quotes.length) TABS.push(['quotes', t('quotes')])
      if (places.length || artifacts.length || glossary.length) TABS.push(['lore', t('lore')])
      if (levels.length) TABS.push(['levels', t('levels')])

      /** 人物详情：把记录里 17 个字段真正用起来。 */
      function charDetail(c) {
        const rel = c.relations || []
        return h('div', { className: 'jcp-pick' },
          h('h2', null, c.name || c.id),
          h('div', { className: 'jcp-row', style: { marginBottom: 10 } },
            h(Faction, { label: c.factionLabel, color: factionColor.get(c.faction) }),
            h(Canon, { list: c.canon }),
            c.kind ? h('span', { className: 'jcp-chip' }, c.kind) : null,
            c.verified === false ? h('span', { className: 'jcp-chip' }, 'unverified') : null),
          h('dl', null,
            c.alias && c.alias.length
              ? [h('dt', { key: 'dt-a' }, t('alias')), h('dd', { key: 'dd-a' }, c.alias.join('、'))]
              : null,
            c.summary ? [h('dt', { key: 'dt-s' }, t('overview')), h('dd', { key: 'dd-s' }, c.summary)] : null,
            c.details ? [h('dt', { key: 'dt-d' }, t('detail')), h('dd', { key: 'dd-d' }, c.details)] : null,
            c.fate ? [h('dt', { key: 'dt-f' }, t('fate')), h('dd', { key: 'dd-f' }, c.fate)] : null,
            c.edition ? [h('dt', { key: 'dt-e' }, t('edition')), h('dd', { key: 'dd-e' }, c.edition)] : null,
            c.tags && c.tags.length
              ? [h('dt', { key: 'dt-t' }, t('tags')), h('dd', { key: 'dd-t' }, c.tags.join(' · '))]
              : null),
          rel.length
            ? h('div', { style: { marginTop: 10 } },
                h('div', { className: 'jcp-muted', style: { fontSize: 12 } }, t('relOf')),
                h('ul', { className: 'jcp-rel' },
                  ...rel.map((r, i) => h('li', { key: i },
                    h('b', null, charName.get(r.to) || r.to),
                    ' — ', r.label || r.type))))
            : null)
      }

      const body = (() => {
        // ── 概览：不是数字墙，而是「这本书是什么 + 史源构成」 ──
        if (tab === 'overview') {
          const c = data.counts || {}
          const mix = new Map()
          for (const rec of [...chars, ...events, ...places, ...artifacts, ...glossary, ...quotes, ...differences]) {
            for (const k of (rec.canon || [])) mix.set(k, (mix.get(k) || 0) + 1)
          }
          const stat = (n, label, key) => h('div', { className: 'jcp-stat', key },
            h('b', null, String(n)), h('span', null, label))
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
            h('div', { className: 'jcp-stats' },
              stat(c.characters || 0, t('statCharacters'), 's1'),
              stat(c.relations || 0, t('statRelations'), 's2'),
              stat(c.events || 0, t('statEvents'), 's3'),
              stat(c.places || 0, t('statPlaces'), 's4'),
              stat(c.quotes || 0, t('statQuotes'), 's5')),
            mix.size
              ? h('div', null,
                  h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 6 } }, t('canonMix')),
                  h('div', null,
                    ...[...mix.entries()].map(([k, v]) =>
                      h('span', { className: 'jcp-chip', key: k }, `${k} ${v}`))))
              : null,
            factions.length
              ? h('div', null,
                  h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 6 } }, t('factions')),
                  h('div', null, ...factions.map((f) => h('span', { key: f.id, style: { marginRight: 8 } },
                    h(Faction, { label: f.name, color: f.color }),
                    f.desc ? h('span', { className: 'jcp-muted', style: { fontSize: 12, marginLeft: 6 } }, f.desc) : null))))
              : null)
        }

        // ── 人物：卡片可点开，展开完整档案 ──
        if (tab === 'characters') {
          if (!chars.length) return empty(t('noData'))
          const open = openId ? chars.find((c) => c.id === openId) : null
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            open ? h('div', null, charDetail(open)) : null,
            h('div', { className: 'jcp-grid' },
              ...chars.slice(0, 200).map((c) => h('div', {
                key: c.id,
                className: 'jcp-card',
                style: { cursor: 'pointer' },
                onClick: () => setOpenId(openId === c.id ? null : c.id),
              },
                h('h3', null, c.name || c.id),
                h('div', { className: 'jcp-row', style: { marginBottom: 6 } },
                  h(Faction, { label: c.factionLabel, color: factionColor.get(c.faction) }),
                  h(Canon, { list: c.canon })),
                h('p', null, c.summary || ''),
                (c.relations || []).length
                  ? h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 6 } },
                      `${(c.relations || []).length} ${t('relOf')}`)
                  : null))))
        }

        // ── 关系：按阵营分组，把关系边铺开 ──
        if (tab === 'relations') {
          if (!chars.length) return empty(t('noData'))
          const byFaction = new Map()
          for (const c of chars) {
            const k = c.faction || '_'
            if (!byFaction.has(k)) byFaction.set(k, [])
            byFaction.get(k).push(c)
          }
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            ...[...byFaction.entries()].map(([fid, list]) => {
              const f = factions.find((x) => x.id === fid)
              return h('div', { className: 'jcp-card', key: fid },
                h('h3', null, h(Faction, { label: (f && f.name) || fid, color: (f && f.color) || factionColor.get(fid) })),
                h('ul', { className: 'jcp-rel' },
                  ...list.map((c) => h('li', { key: c.id },
                    h('b', null, c.name || c.id),
                    (c.relations || []).length
                      ? ` — ${(c.relations || []).map((r) => `${charName.get(r.to) || r.to}(${r.label || r.type})`).join('、')}`
                      : '')))
              )
            }))
        }

        // ── 时间线：按纪元分组 ──
        if (tab === 'timeline') {
          if (!events.length) return empty(t('noData'))
          const byEra = new Map()
          for (const e of events) {
            const k = e.era || '_'
            if (!byEra.has(k)) byEra.set(k, [])
            byEra.get(k).push(e)
          }
          const eraName = new Map(eras.map((x) => [x.id, x.name]))
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            ...[...byEra.entries()].map(([eid, list]) => h('div', { key: eid },
              h('div', { className: 'jcp-muted', style: { fontSize: 12, marginBottom: 6 } },
                eraName.get(eid) || eid),
              h('div', { className: 'jcp-grid' },
                ...list.map((e) => h('div', { className: 'jcp-card', key: e.id },
                  h('h3', null, `${e.year || ''} ${e.title || e.id}`.trim()),
                  h('div', { className: 'jcp-row', style: { marginBottom: 6 } }, h(Canon, { list: e.canon })),
                  h('p', null, e.desc || '')))))))
        }

        // ── 史源差异：本项目的核心卖点，小说写法 ↔ 史书记载并排 ──
        if (tab === 'differences') {
          if (!differences.length) return empty(t('noData'))
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            ...differences.map((d) => h('div', { className: 'jcp-card', key: d.id },
              h('h3', null, d.topic || d.id),
              h('div', { className: 'jcp-row', style: { marginBottom: 4 } }, h(Canon, { list: d.canon })),
              h('div', { className: 'jcp-diff' },
                h('div', null, h('h4', null, t('romance')), h('p', null, d.book || '')),
                h('div', null, h('h4', null, t('chronicle')), h('p', null, d.screen || ''))),
              d.impact
                ? h('p', { style: { marginTop: 8, fontSize: 12 } }, `${t('impact')}：${d.impact}`)
                : null)))
        }

        // ── 议题：多方立场 ──
        if (tab === 'themes') {
          if (!themes.length) return empty(t('noData'))
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            ...themes.map((th) => h('div', { className: 'jcp-card', key: th.id },
              h('h3', null, th.title || th.id),
              th.question ? h('p', { style: { fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, th.question) : null,
              th.summary ? h('p', null, th.summary) : null,
              ...(th.sides || []).map((s, i) => h('div', { className: 'jcp-side', key: i },
                h('b', null, s.name || ''),
                h('p', null, s.view || ''))),
              th.discussion ? h('p', { style: { marginTop: 8, fontSize: 12 } }, th.discussion) : null)))
        }

        // ── 名句 ──
        if (tab === 'quotes') {
          if (!quotes.length) return empty(t('noData'))
          return h('div', { className: 'jcp-grid' },
            ...quotes.map((q) => h('div', { className: 'jcp-card', key: q.id },
              h('p', { className: 'jcp-quote' }, `「${q.text || ''}」`),
              h('div', { className: 'jcp-muted', style: { fontSize: 12, marginTop: 8 } },
                `${t('speaker')}：${charName.get(q.speaker) || q.speaker || '—'}`,
                q.context ? ` · ${q.context}` : ''),
              h('div', { style: { marginTop: 6 } }, h(Canon, { list: q.canon })))))
        }

        // ── 名物：地点 / 器物 / 术语 ──
        if (tab === 'lore') {
          const block = (title, list, render) => list.length
            ? h('div', null,
                h('div', { className: 'jcp-muted', style: { fontSize: 12, margin: '4px 0 8px' } }, title),
                h('div', { className: 'jcp-grid' }, ...list.map(render)))
            : null
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
            block(t('statPlaces'), places, (p) => h('div', { className: 'jcp-card', key: p.id },
              h('h3', null, p.name || p.id),
              h('div', { className: 'jcp-row', style: { marginBottom: 6 } },
                p.region ? h('span', { className: 'jcp-chip' }, p.region) : null,
                h(Canon, { list: p.canon })),
              h('p', null, p.desc || p.summary || ''))),
            block(t('lore'), artifacts, (a) => h('div', { className: 'jcp-card', key: a.id },
              h('h3', null, a.name || a.id),
              h('div', { className: 'jcp-row', style: { marginBottom: 6 } },
                a.type ? h('span', { className: 'jcp-chip' }, a.type) : null,
                h(Canon, { list: a.canon })),
              h('p', null, a.desc || a.summary || ''))),
            block(t('category'), glossary, (g) => h('div', { className: 'jcp-card', key: g.id },
              h('h3', null, g.term || g.id),
              h('div', { className: 'jcp-row', style: { marginBottom: 6 } },
                g.category ? h('span', { className: 'jcp-chip' }, g.category) : null,
                h(Canon, { list: g.canon })),
              h('p', null, g.definition || ''),
              g.detail ? h('p', { style: { marginTop: 6, fontSize: 12 } }, g.detail) : null)))
        }

        // ── 关卡 ──
        if (tab === 'levels') {
          if (!levels.length) return empty(t('noLevels'))
          return h('div', { className: 'jcp-grid' },
            ...levels.map((l) => h('div', { className: 'jcp-card', key: l.id },
              h('h3', null, `${l.order || ''}. ${l.title || l.id}`),
              h('p', null, l.desc || ''))))
        }

        return empty(t('noData'))
      })()

      const counts = data.counts || {}
      return h('div', { className: 'jcp-page' },
        h('style', null, CSS),
        back,
        h('div', { className: 'jcp-head' },
          h('h1', null, t('title')),
          h('span', { className: 'jcp-sub' },
            `${counts.characters || 0} ${t('statCharacters')} · ${counts.events || 0} ${t('statEvents')} · ${counts.differences || 0} ${t('differences')}`)),
        h('div', { className: 'jcp-tabs', role: 'tablist' },
          ...TABS.map(([id, label]) => h('button', {
            key: id, className: 'jcp-tab', role: 'tab',
            'aria-selected': tab === id ? 'true' : 'false',
            onClick: () => setTab(id),
          }, label))),
        body)
    }

    /** 顶层：书架 ↔ 阅读器。 */
    function Page(props) {
      const ctx = props && props.ctx
      const t = useTranslator(ctx)
      const [books, setBooks] = React.useState(null)
      const [error, setError] = React.useState(null)
      const [picked, setPicked] = React.useState(null)

      React.useEffect(() => {
        let alive = true
        getJSON('/catalog')
          .then((d) => { if (alive) setBooks(d.books || []) })
          .catch((e) => { if (alive) setError(e.message) })
        return () => { alive = false }
      }, [])

      if (error) {
        return h('div', { className: 'jcp-page' },
          h('style', null, CSS),
          h('div', { className: 'jcp-empty' }, `${t('loadFailed')}：${error}`))
      }
      if (!books) {
        return h('div', { className: 'jcp-page' },
          h('style', null, CSS),
          h('div', { className: 'jcp-empty' }, t('loading')))
      }
      if (picked) return h(Reader, { t, workId: picked, onBack: () => setPicked(null) })
      return h(Shelf, { t, books, onPick: setPicked })
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const PanelIcon = () => h('span', { style: { fontSize: 16 } }, '📖')
        const BoundPage = () => h(Page, { ctx })

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register({
            name: 'sidebar.panellist',
            id: '__PLUGIN_ID__',
            order: 35,
            // label 是 thunk：每次投影时重读，因此语言切换无需重新注册
            label: () => translate(readLang(ctx), 'shelfTitle'),
          }, PanelIcon))

        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: '__PLUGIN_ID__' }, BoundPage))
      },
    }
  },
})
