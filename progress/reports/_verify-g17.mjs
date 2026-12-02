// 验证 G17 能抓住 input/parameters 混用
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = process.cwd()
const g = await import(pathToFileURL(path.join(ROOT, 'OS/gates/g17-host-tool-shape.mjs')).href)

function makeWork(label, indexSource) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `g17-${label}-`))
  fs.mkdirSync(path.join(dir, 'data'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.js'), indexSource, 'utf8')
  return { id: label, dir, scope: 'enforce' }
}

const ctxFor = (work) => ({ works: [work], resolveWorkDir: (w) => w.dir })

const cases = [
  {
    label: 'golden-parameters',
    expect: 0,
    src: `
export function apply(ctx) {
  ctx.inject(['tools'], (c) => {
    c.effect(() => c.tools.register({
      name: 'xiyou_search',
      description: 'x',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string' } },
        required: ['query'],
      },
      output: {},
      async execute(a) { return { text: 'x' } },
    }), 'search')
  })
}
`,
  },
  {
    label: 'mutant-input',
    expect: 1,
    src: `
export function apply(ctx) {
  ctx.inject(['tools'], (c) => {
    c.effect(() => c.tools.register({
      name: 'xiyou_search',
      description: 'x',
      input: {
        type: 'object',
        properties: { query: { type: 'string' } },
        required: ['query'],
      },
      output: {},
      async execute(a) { return { text: 'x' } },
    }), 'search')
  })
}
`,
  },
  {
    label: 'mutant-no-type-object',
    expect: 1,
    src: `
export function apply(ctx) {
  ctx.inject(['tools'], (c) => {
    c.effect(() => c.tools.register({
      name: 'xiyou_search',
      description: 'x',
      parameters: {
        properties: { query: { type: 'string' } },
      },
      output: {},
      async execute(a) { return { text: 'x' } },
    }), 'search')
  })
}
`,
  },
]

for (const c of cases) {
  const work = makeWork(c.label, c.src)
  const r = await g.run(ctxFor(work))
  const ok = c.expect === 0 ? r.length === 0 : r.length >= 1
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.label}: ${r.length} 条 ${ok ? '' : '(期望 ' + c.expect + ')'}`)
  r.forEach((x) => console.log('      ', x.where, '|', x.message))
  fs.rmSync(work.dir, { recursive: true, force: true })
}
