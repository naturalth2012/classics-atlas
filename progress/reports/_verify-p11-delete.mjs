/**
 * P11 增量验证：历史删除（单条 + 清空本书）+ aiCurrent 连带清理。
 */
import fs from 'node:fs'
const base = 'D:/DeepSeekBook/plugins/classics/'
let pass = 0, fail = 0
const check = (n, ok, d) => { if (ok) { pass++; console.log(`  ✓ ${n}${d ? '  ' + d : ''}`) } else { fail++; console.log(`  ✗ ${n}${d ? '  ' + d : ''}`) } }

console.log('═══ P11 历史删除验证 ═══\n')

console.log('【1】Host 路由')
const hostSrc = fs.readFileSync(base + 'index.js', 'utf8')
check('ai-history-delete 路由注册', /ai-history-delete/.test(hostSrc))
check('POST 语义（id 或 clear）', /need id or clear:true/.test(hostSrc))
check('只删当前 work（跨书删除禁止）', /x\.work === workId && x\.id === id/.test(hostSrc))
check('clear 只清本书', /history\.filter\(\(x\) => x\.work !== workId\)/.test(hostSrc))
check('aiCurrent 连带清理', /nextCur\[workId\]|delete nextCur\[workId\]/.test(hostSrc) || /delete nextCur\[workId\]/.test(hostSrc))
check('删除依据 questionHash 匹配', /cur\.questionHash === target\.questionHash/.test(hostSrc))

console.log('\n【2】运行时实测（子进程 + 临时 DSH_PROFILE_DIR，见 _p11-runtime.mjs）')
console.log('  由外部脚本 _p11-runtime.mjs 实测：真实 state 有 9 条用户记录，')
console.log('  绝不能在同进程污染——aiStore 是模块级单例，子进程隔离是唯一安全路径。')

console.log('\n【3】client 接线')
const cl = fs.readFileSync(base + 'client.js', 'utf8')
check('deleteHistory 函数', /const deleteHistory = async/.test(cl))
check('clearHistory 函数', /const clearHistory = async/.test(cl))
check('双击确认臂', /deleteArm !== confirmKey/.test(cl) && /deleteArm !== 'clear'/.test(cl))
check('条目 ✕ 按钮', /jcp-ai-del-btn/.test(cl))
check('清空本书按钮', /jcp-ai-clear-btn/.test(cl))
check('删除调 postJSON ai-history-delete', /postJSON\('\/ai-history-delete\//.test(cl))
check('删除后按 questionHash 清右栏', /cur\.questionHash === x\.questionHash \? null : cur/.test(cl))
check('清空后右栏同步清', /setAnswer\(null\)\s*\n\s*setQuestion\(''\)/.test(cl))
for (const k of ['aiDelTitle', 'aiDelConfirm', 'aiClearTitle', 'aiClearConfirm', 'aiEmptyHistory']) {
  check(k + ' 中英各一', (cl.match(new RegExp(k + ':', 'g')) || []).length === 2)
}
// aiEmptyHistory 是 P5 遗留缺失键，本次补上——确认真的有值了
check('aiEmptyHistory 不再缺定义（P5 遗留修复）', /aiEmptyHistory: '还没有问答记录/.test(cl))

console.log(`\n${pass} 项通过，${fail} 项失败`)
process.exit(fail ? 1 : 0)
