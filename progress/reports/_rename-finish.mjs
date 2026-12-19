/** 改名收尾：noteExportDesc 显示串、注释、check-copy 断言（模板+实例同步）。 */
import fs from 'node:fs'

for (const f of ['plugins/_template/client.js', 'plugins/classics/client.js']) {
  let s = fs.readFileSync(f, 'utf8')
  const before = s
  s = s.split("noteExportDesc: '名著图鉴 · 本地笔记导出。").join("noteExportDesc: '名著图谱 · 本地笔记导出。")
  s = s.split('看到的却是「名著图鉴」').join('看到的却是「名著图谱」')
  if (s !== before) { fs.writeFileSync(f, s, 'utf8'); console.log('updated', f) }
  else console.log('no-op', f)
}
// check-copy 断言跟随新名
const cc = 'plugins/classics/scripts/check-copy.mjs'
let c = fs.readFileSync(cc, 'utf8')
c = c.split("zh.includes('名著图鉴')").join("zh.includes('名著图谱')")
fs.writeFileSync(cc, c, 'utf8')
console.log('check-copy assertion updated')
