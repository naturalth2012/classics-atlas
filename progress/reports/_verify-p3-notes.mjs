/**
 * P3 验证：本地笔记落盘。
 * 纯 localStorage 实现，锚定实体 id，导出 JSON。
 */
import fs from 'node:fs'
const P='D:/DeepSeekBook/plugins/classics/client.js'
const s=fs.readFileSync(P,'utf8')
let pass=0,fail=0
const check=(n,ok,d)=>{if(ok){pass++;console.log(`  ✓ ${n}${d?'  '+d:''}`)}else{fail++;console.log(`  ✗ ${n}${d?'  '+d:''}`)}}

console.log('═══ P3 本地笔记验证 ═══\n')

console.log('【1】存储函数')
check('PREF_NOTES 键定义', /const PREF_NOTES = 'jcp:notes'/.test(s))
check('readNotes 定义', /function readNotes\(\)/.test(s))
check('getNote 定义', /function getNote\(workId, entityKey\)/.test(s))
check('setNote 定义（空内容=删除）', /function setNote\(workId, entityKey, text\)/.test(s) && /delete work\[entityKey\]/.test(s))
check('countNotes 定义', /function countNotes\(workId\)/.test(s))
check('exportNotes 定义', /function exportNotes\(workId, bookTitle, desc\)/.test(s))
check('导出用 Blob + download', /new Blob\(/.test(s) && /\.download =/.test(s))

console.log('\n【2】UI 接线')
check('NoteBox 组件存在', /function NoteBox\(props\)/.test(s))
check('textarea 输入', /h\('textarea'/.test(s))
check('保存按钮', /jcp-note-save/.test(s))
check('删除按钮', /jcp-note-clear/.test(s))
check('人物抽屉挂 NoteBox', /h\(NoteBox, \{ t, workId, entityKey: 'character:'/.test(s))
check('charDetail 加 workId 参数', /function charDetail\(c, t, factionColor, chars, passages, workId\)/.test(s))
check('导出按钮在 Reader', /jcp-note-export/.test(s) && /exportNotes\(workId/.test(s))
check('导出按钮仅在有笔记时显示', /noteCount\s*\n\s*\? h\('button'/.test(s) || /const exportBtn = noteCount/.test(s))

console.log('\n【3】i18n')
for(const k of ['noteLabel','notePlaceholder','noteSave','noteSaved','noteClear','noteChars','noteExport','noteExportDesc','noteEmpty']){
  check(`${k} 中英各一处`, (s.match(new RegExp(k+':','g'))||[]).length===2)
}

console.log('\n【4】存储逻辑实测（复刻函数）')
const store=new Map()
const readPrefJSON=(k,f)=>{const v=store.get(k);if(!v)return f;try{return JSON.parse(v)}catch{return f}}
const writePrefJSON=(k,v)=>store.set(k,JSON.stringify(v))
const PREF_NOTES='jcp:notes'
const readNotes=()=>{const r=readPrefJSON(PREF_NOTES,{});return r&&typeof r==='object'&&!Array.isArray(r)?r:{}}
const getNote=(w,e)=>{const a=readNotes();const n=a[w]&&a[w][e];return n&&typeof n.text==='string'?n.text:''}
const setNote=(w,e,text)=>{const a=readNotes();const work=a[w]&&typeof a[w]==='object'?a[w]:{};const clean=String(text||'').trim();if(clean){work[e]={text:clean,updatedAt:Date.now()}}else{delete work[e]}a[w]=work;writePrefJSON(PREF_NOTES,a)}
const countNotes=(w)=>{const a=readNotes();const wk=a[w];return wk&&typeof wk==='object'?Object.keys(wk).length:0}

check('初始无笔记', countNotes('sanguo')===0)
setNote('sanguo','character:guan-yu','关羽义薄云天')
check('写入后可读取', getNote('sanguo','character:guan-yu')==='关羽义薄云天')
check('笔记计数=1', countNotes('sanguo')===1)
setNote('sanguo','difference:d-chibi','演义与史书不同')
check('第二个笔记计数=2', countNotes('sanguo')===2)
check('跨作品隔离', countNotes('xiyouji')===0)
setNote('sanguo','character:guan-yu','')
check('空内容=删除', getNote('sanguo','character:guan-yu')==='' && countNotes('sanguo')===1)
setNote('sanguo','character:guan-yu','   ')
check('纯空格=删除', getNote('sanguo','character:guan-yu')==='')

console.log('\n【5】不越界')
check('P3 不改 Host 路由方法限制（仍 GET/HEAD）', /method !== 'GET'/.test(fs.readFileSync('D:/DeepSeekBook/plugins/classics/index.js','utf8')))
check('笔记全在前端 localStorage，无后端调用', !/jcp:notes/.test(fs.readFileSync('D:/DeepSeekBook/plugins/classics/index.js','utf8')))

console.log(`\n${'═'.repeat(50)}`)
console.log(`${pass} 项通过，${fail} 项失败`)
process.exit(fail?1:0)
