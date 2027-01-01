/**
 * 《儒林外史》原文逐字核对脚本（ADR-0063 / 边界 56）。
 *
 * 判什么：
 *   1. 主底本语料 D:\rlws-corpus\chapters.json 存在、56 回齐全、回号 1..56 连续、无 □ 缺字；
 *   2. 合并全文本 wikisource-full.txt 的 SHA-256 与 README-rulinsh.md 公布的哈希一致（可复算）；
 *   3. 每一条 QUOTES（verbatim:true, verified:true）的 text 是**对应回正文的原生连续子串**（body.includes(text) 直接为 true，不做模糊容差），且不含缺字、不覆盖 {{另}} 异文区间；
 *   4. 每一条 PASSAGES（verbatim:true, verified:true）的 text 在规范化去空白后是底本**原回正文**的子串（跨行处去掉了换行缩进，非空白字符逐一相同）；
 *   5. 辅证：若本机存在 pg24032.txt，验证其「第 1 回后直接跳第 12 回、第 21 回重出两次」的残卷缺陷可复现（守住我们为什么弃用它的实证，不凭口头说）。
 *
 * 语料可移植性：默认读 process.env.RLWS_CORPUS 或 D:/rlws-corpus。若换机器没有这份语料目录，脚本打印明确的 SKIP 并以退出码 0 退出（不假报通过项数），绝不因缺语料而报 0 项「全过」。
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { pathToFileURL } from 'node:url'

const corpusDir = process.env.RLWS_CORPUS || 'D:/rlws-corpus'
const chaptersPath = path.join(corpusDir, 'chapters.json')
const root = 'D:/DeepSeekBook'
const dataPath = path.join(root, 'plugins/classics/data/rulinsh/index.js')

if (!fs.existsSync(chaptersPath)) {
  console.log(`SKIP _verify-rulinsh-text: 未找到底本语料 ${chaptersPath}（可设 RLWS_CORPUS 指向语料目录）。本机不执行原文核对，不虚报通过。`)
  process.exit(0)
}

const corpus = JSON.parse(fs.readFileSync(chaptersPath, 'utf8'))
const data = await import(pathToFileURL(dataPath).href + `?t=${Date.now()}`)

let pass = 0
const fails = []
const ok = (cond, msg) => { if (cond) pass++; else fails.push(msg) }
const norm = s => String(s || '').replace(/\s+/g, '')

ok(Array.isArray(corpus) && corpus.length === 56, `chapters.json 应有 56 回，实测 ${corpus?.length}`)
corpus.forEach((c, i) => ok(c.n === i + 1, `回号应连续：第 ${i + 1} 项回号是 ${c.n}`))
const boxes = corpus.reduce((s, c) => s + ((c.body.match(/□/g) || []).length), 0)
ok(boxes === 0, `主底本正文不应含缺字 □（实测 ${boxes}）`)

// SHA-256 对拍
const fullPath = path.join(corpusDir, 'wikisource-full.txt')
if (fs.existsSync(fullPath)) {
  const sha = crypto.createHash('sha256').update(fs.readFileSync(fullPath)).digest('hex')
  ok(sha === 'a450e6b9718b5bc9c8bd73f622954959cc2d82f097e599ed9f4f70f2f9e375eb', `wikisource-full.txt SHA-256 不符：实测 ${sha}`)
  const readme = fs.readFileSync(path.join(root, 'plugins/classics/README-rulinsh.md'), 'utf8')
  ok(readme.includes(sha), 'README-rulinsh.md 未写明当前语料的 SHA-256')
}

// QUOTES：每条映射回 chapter 字段之外的来源回——直接从全部 56 回中找它在哪一回出现，并核对 context 里写的回号与出现回一致
for (const q of data.QUOTES) {
  ok(q.verbatim === true && q.verified === true, `QUOTE 标记应全为 verbatim+verified：${q.id}`)
  const exactHits = corpus.filter(c => c.body.includes(q.text))
  ok(exactHits.length >= 1, `QUOTE ${q.id} 的 text 在任何一回都不是原生连续子串：${q.text}`)
  // context 格式「第 X 回 · …」
  const m = q.context.match(/^第 (\d+) 回/)
  ok(!!m, `QUOTE context 未以「第 X 回」开头：${q.id}`)
  if (m) {
    const claimedCh = Number(m[1])
    ok(exactHits.some(c => c.n === claimedCh), `QUOTE ${q.id} context 标第 ${claimedCh} 回，但原文未在该回连续命中（实际命中回：${exactHits.map(c => c.n).join(',')}）`)
    // 若在标注回命中，检查不覆盖 variantSpans
    for (const hitC of exactHits.filter(c => c.n === claimedCh)) {
      const pos = hitC.body.indexOf(q.text)
      const overlap = (hitC.variantSpans || []).some(v => pos < v.end && pos + q.text.length > v.start)
      ok(!overlap, `QUOTE ${q.id} 覆盖了 {{另}} 异文区间`)
    }
  }
  ok(!q.text.includes('□') && !q.text.includes('\n'), `QUOTE 含 □ 或换行：${q.id}`)
}

for (const p of data.PASSAGES) {
  ok(p.verbatim === true && p.verified === true, `PASSAGE 标记应为 verbatim+verified：${p.id}`)
  const m = p.chapter.match(/^第(.+)回/)
  ok(!!m, `PASSAGE chapter 格式不合：${p.chapter}`)
  // chapter 是中文回号（第一回…第五十六回），用 cnLabel 找对应回
  const chObj = corpus.find(c => c.cnLabel === p.chapter)
  ok(!!chObj, `PASSAGE chapter 无法对应到语料回号：${p.chapter}`)
  if (chObj) {
    ok(norm(chObj.body).includes(norm(p.text)), `PASSAGE ${p.id} 在 ${p.chapter} 去空白规范化后仍未命中底本正文`)
    ok(!p.text.includes('□'), `PASSAGE ${p.id} 含缺字 □`)
  }
}

// PG #24032 残卷实证复核（本机有该文件时）
const pgPath = path.join(corpusDir, 'pg24032.txt')
if (fs.existsSync(pgPath)) {
  const pg = fs.readFileSync(pgPath, 'utf8')
  const i1 = pg.indexOf('第一回')
  const i12 = pg.indexOf('第十二回')
  ok(i1 > 0 && i12 > i1 && !/^第[二三四五六七八九十]回/m.test(pg.slice(i1, i12)), 'PG #24032 第1回与第12回之间应无第2–11回行首回目（残卷缺陷实证）')
  ok(pg.split('第二十一回　冒姓字小子求名').length - 1 === 2, 'PG #24032 第21回回目应出现 2 次（重复粘贴实证）')
}

console.log(`_verify-rulinsh-text: ${pass} 项原文/语料断言通过，${fails.length} 项失败。`)
for (const f of fails) console.log('  FAIL', f)
process.exit(fails.length ? 1 : 0)
