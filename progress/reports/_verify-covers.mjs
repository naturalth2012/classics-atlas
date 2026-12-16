import fs from 'node:fs'
const covers = JSON.parse(fs.readFileSync('D:/DeepSeekBook/progress/reports/_covers.json', 'utf8'))
let html = `<!doctype html><html><head><meta charset="utf-8"><title>名著封面预览</title>
<style>body{font-family:system-ui;background:#f5f5f5;padding:24px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;max-width:900px}.card{background:#fff;border-radius:10px;padding:16px;text-align:center;box-shadow:0 2px 8px #0001}.card img{width:100px;height:140px;border-radius:6px}.card h4{margin:8px 0 0;font-size:14px}</style></head><body>
<h2>8 本名著程序化 SVG 封面预览</h2><div class="grid">`
for (const [id, uri] of Object.entries(covers)) {
  html += `<div class="card"><img src="${uri}"><h4>${id}</h4></div>`
}
html += `</div></body></html>`
fs.writeFileSync('D:/DeepSeekBook/progress/reports/covers-preview.html', html, 'utf8')

// 结构校验
const ids = Object.keys(covers)
console.log('═══ SVG 结构校验 ═══')
let ok = true
for (const id of ids) {
  const uri = covers[id]
  const svg = decodeURIComponent(uri.slice('data:image/svg+xml,'.length))
  const checks = {
    viewBox: svg.includes('viewBox="0 0 100 140"'),
    sized: svg.includes('width="100"') && svg.includes('height="140"'),
    noText: !/<text|foreignObject/.test(svg),
    noScript: !/<script|on\w+=/.test(svg),
    hasArt: (svg.match(/<(path|circle|rect|ellipse)/g) || []).length >= 3,
    cjkFree: !/[\u4e00-\u9fff]/.test(svg),
  }
  const good = Object.values(checks).every(Boolean)
  if (!good) ok = false
  console.log('  ' + id.padEnd(12) + (good ? '✓' : '✗') + '  ' + JSON.stringify(checks))
}
console.log('\n' + (ok ? '✓ 8 张全部结构合规' : '✗ 有失败'))
console.log('  预览文件: progress/reports/covers-preview.html（浏览器打开可看实际效果）')
process.exit(ok ? 0 : 1)
