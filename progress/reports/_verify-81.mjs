const { engineFor } = await import('file:///D:/DeepSeekBook/plugins/classics/engines.js?v=' + Date.now())
const eng = await engineFor('xiyouji')
const b = eng.bundle()
const r = eng.compute()

console.log('=== 关卡 ===')
console.log('  数量:', r.levels.count, '/', r.levels.target)
console.log('  缺口:', r.levels.gap, '| 完成度:', (r.levels.completion * 100).toFixed(1) + '%')
console.log('  回目范围:', r.levels.span.min, '-', r.levels.span.max)

// order 连续性
const orders = b.levels.map((l) => l.order).sort((a, b) => a - b)
let broken = []
for (let i = 0; i < orders.length; i++) if (orders[i] !== i + 1) broken.push(`第${i + 1}位是${orders[i]}`)
console.log('  order 连续:', broken.length ? '✗ ' + broken.slice(0, 5).join(', ') : '✓ 1..81 连续')

// 与难簿对照
const CANON = ['金蝉遭贬','出胎几杀','满月抛江','寻亲报冤','出城逢虎','折从落坑','双叉岭上','两界山头','陡涧换马','夜被火烧','失却袈裟','收降八戒','黄风怪阻','请求灵吉','流沙难渡','收得沙僧','四圣显化','五庄观中','难活人参','贬退心猿','黑松林失散','宝象国捎书','金銮殿变虎','平顶山逢魔','莲花洞高悬','乌鸡国救主','被魔化身','号山逢怪','风摄圣僧','心猿遭害','请圣降妖','黑河沉没','搬运车迟','大赌输赢','祛逐道士','路逢大水','身落天河','鱼篮现身','金兜山遇怪','普天神难伏','问佛根源','吃水遭毒','西梁国留婚','琵琶洞受苦','再贬心猿','难辨猕猴','路阻火焰山','求取芭蕉扇','收缚魔王','赛城扫塔','取宝救僧','棘林吟咏','小雷音遇难','诸天神遭困','稀柿衕秽阻','朱紫国行医','拯救疲癃','降妖取后','七情迷没','多目遭伤','路阻狮驼','怪分三色','城里遇灾','请佛收魔','比丘救子','辨认真邪','松林救怪','僧房卧病','无底洞遭困','灭法国难行','隐雾山遇魔','凤仙郡求雨','失落兵器','会庆钉钯','竹节山遭难','玄英洞受苦','赶捉犀牛','天竺招婚','铜台府监禁','凌云渡脱胎','通天河湿经']

const byOrder = new Map(b.levels.map((l) => [l.order, l]))
let mismatch = []
for (let i = 0; i < CANON.length; i++) {
  const lv = byOrder.get(i + 1)
  if (!lv) { mismatch.push(`难${i + 1} 缺失`); continue }
  if (lv.title !== CANON[i]) mismatch.push(`难${i + 1}: 「${lv.title}」≠「${CANON[i]}」`)
}
console.log('  难簿对照:', mismatch.length ? '✗ ' + mismatch.length + ' 处不一致' : '✓ 81 难全部与难簿原名一致')
for (const m of mismatch.slice(0, 8)) console.log('     ', m)

console.log('')
console.log('=== 妖怪 ===')
const d = r.demons
console.log('  数量:', d.n, '| 分母:', d.denominator, '| 存活率:', d.survivalRate === null ? 'null' : (d.survivalRate * 100).toFixed(1) + '%')
for (const k of ['slain','taken','converted','escaped','unknown']) console.log('   ', d.labels[k], d.tally[k])
console.log('  关卡关联:', d.levels.withDemons, '/', d.levels.total, '=', (d.levels.coverage * 100).toFixed(0) + '%')
console.log('  未挂关卡:', d.notInAnyLevel.length, '个')
if (d.notInAnyLevel.length) console.log('   ', d.notInAnyLevel.map(x=>x.name).join('、'))

console.log('')
console.log('=== 图谱 ===')
console.log('  ', r.graph.value, '| n =', r.graph.n)
