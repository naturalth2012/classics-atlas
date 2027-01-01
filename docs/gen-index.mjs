// 生成 DSH 插件市场索引（format 1），git 源固定到已推送的 commit。
// 用法：node site/gen-index.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'plugins', 'classics', 'package.json'), 'utf8'))
const iconSvg = fs.readFileSync(path.join(ROOT, 'plugins', 'classics', 'icon.svg'), 'utf8')
const iconDataUrl = 'data:image/svg+xml;base64,' + Buffer.from(iconSvg, 'utf8').toString('base64')

const COMMIT = process.env.MARKET_COMMIT || ''
if (!/^[0-9a-f]{40}$/.test(COMMIT)) {
  console.error('需要 40 位 commit SHA：设置环境变量 MARKET_COMMIT')
  process.exit(2)
}

const index = {
  format: 1,
  title: { en: 'DeepSeekBook · Chinese Classics Atlas', zh: '名著图谱插件索引' },
  description: {
    en: 'Installable DeepSeek Harness plugin: explorable knowledge graphs of Chinese classic novels.',
    zh: '可安装的 DeepSeek Harness 插件：中国古典名著的可探索知识图谱。',
  },
  metadata: {
    categories: {
      knowledge: { title: { en: 'Knowledge', zh: '知识图谱' } },
    },
  },
  plugins: [
    {
      name: pkg.name,
      title: { en: 'Classics Atlas', zh: '名著图谱' },
      description: {
        en: 'Chinese classics as explorable knowledge graphs: 5 ready books (Journey to the West, Romance of the Three Kingdoms, Dream of the Red Chamber, The Plum in the Golden Vase, The Scholars) plus 3 planned, each with its own structure. One sidebar panel and 17 agent tools share a single engine: relation graphs, shortest paths, centrality, era timelines, passage anchors, curated reading paths and recomputable statistics with sample sizes. Source layers and verification states are shown; offline, with hand-compiled public-domain data.',
        zh: '中国古典名著知识图谱：5 部已就绪（西游记 / 三国演义 / 红楼梦 / 金瓶梅 / 儒林外史）+ 3 部筹备中（山海经 / 水浒传 / 聊斋志异），各按自己的叙事结构组织。侧边栏面板与 17 个对话工具共用一套引擎：关系图谱、最短路径、中心性排名、纪元时间线、原文段落锚点、导读路径与带样本量的可复算统计。每条记录标注史源层级与核对状态；数据随插件打包，离线可用，基于公有领域原著人工整理。',
      },
      icon: iconDataUrl,
      author: pkg.author,
      homepage: pkg.homepage,
      repository: {
        url: 'https://github.com/naturalth2012/classics-atlas',
        directory: 'plugins/classics',
      },
      metadata: { category: 'knowledge' },
      versions: [
        {
          version: pkg.version,
          publishTimestamp: Math.floor(Date.now() / 1000),
          source: {
            type: 'git',
            url: 'https://github.com/naturalth2012/classics-atlas',
            commit: COMMIT,
            path: 'plugins/classics',
          },
          engines: { dsh: pkg.engines.dsh },
        },
      ],
    },
  ],
}

const out = path.join(HERE, 'index.json')
fs.writeFileSync(out, JSON.stringify(index, null, 2) + '\n', 'utf8')
console.log('已写入', path.relative(ROOT, out), '— commit', COMMIT, '— icon', iconDataUrl.length, 'chars')
