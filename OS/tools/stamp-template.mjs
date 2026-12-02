/**
 * 给母版盖章：重算 plugins/_template/ 骨架哈希并写入 plugins/_template/TEMPLATE-VERSION。
 *
 * 何时运行：**每次改动 plugins/_template/ 之后**。忘了跑 ⇒ G1 立刻报「母版内容与声明不符」。
 * 这是有意的：盖章这个动作本身就是「我确认母版变了」的签名。
 *
 * 运行：node OS/tools/stamp-template.mjs [版本号]
 */
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { hashSkeleton, SKELETON } from '../gates/g1-template-drift.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const templateDir = path.join(ROOT, 'plugins', '_template')

if (!fs.existsSync(templateDir)) {
  console.error(`母版目录不存在：${templateDir}`)
  process.exit(2)
}

const { files, aggregate } = hashSkeleton(templateDir)
const stamp = {
  _note: '由 node OS/tools/stamp-template.mjs 生成，勿手改。改母版后必须重新盖章，否则 G1 报错。',
  version: process.argv[2] ?? '1.0.0',
  stampedAt: new Date().toISOString(),
  skeleton: SKELETON,
  aggregate,
  files,
}
fs.writeFileSync(path.join(templateDir, 'TEMPLATE-VERSION'), JSON.stringify(stamp, null, 2) + '\n', 'utf8')
console.log(`已盖章：aggregate=${aggregate}，${Object.keys(files).length} 个骨架文件`)
for (const [rel, hash] of Object.entries(files)) console.log(`  ${hash}  ${rel}`)
