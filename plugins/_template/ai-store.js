/**
 * 名著图鉴 — 本机状态存储（P4，仿观妄 store.js）。
 *
 * 存两样东西：
 *   - aiModel: 用户选的模型（不改 DSH 全局默认）
 *   - aiHistory: 问答历史（100 条 FIFO）
 *
 * 可靠性语义：
 *   - 串行队列：并发 update 全部生效且顺序一致；
 *   - temp + rename：进程崩溃不损坏既有文件；
 *   - 坏 JSON 备份为 .corrupt-<时间戳> 后按空状态继续，不吞用户数据。
 */

import { readFile, writeFile, rename, mkdir } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'

/** 数据目录：DSH_PROFILE_DIR 优先，回退 ~/.dsh/classics-atlas。 */
export function dataDirectory() {
  const profile = (process.env.DSH_PROFILE_DIR || '').trim()
  if (profile) return join(profile, 'classics-atlas')
  return join(homedir() || tmpdir(), '.dsh', 'classics-atlas')
}

const EMPTY = { version: 1, aiModel: null, aiHistory: [] }

export function createStore(options = {}) {
  const directory = options.directory || dataDirectory()
  const file = join(directory, 'state.json')

  let state = null
  let loaded = false
  let tail

  async function loadFromDisk() {
    let text
    try {
      text = await readFile(file, 'utf8')
    } catch {
      state = { ...EMPTY }
      loaded = true
      return null
    }
    try {
      const parsed = JSON.parse(text)
      state = parsed !== null && typeof parsed === 'object' ? parsed : { ...EMPTY }
      loaded = true
      return null
    } catch {
      const backup = `${file}.corrupt-${Date.now()}`
      await rename(file, backup).catch(() => {})
      state = { ...EMPTY }
      loaded = true
      return backup
    }
  }

  async function load() {
    if (!loaded) await loadFromDisk()
    return state
  }

  function update(fn) {
    const run = async () => {
      if (!loaded) await loadFromDisk()
      const next = fn(state) || state
      if (next === null || typeof next !== 'object') {
        throw new TypeError('update(fn) 必须返回对象或原地修改 state')
      }
      state = next
      await mkdir(directory, { recursive: true })
      const temp = `${file}.${process.pid}.tmp`
      await writeFile(temp, JSON.stringify(state, null, 2), 'utf8')
      await rename(temp, file)
      return state
    }
    const p = tail ? tail.then(run, run) : run()
    tail = p.catch(() => {})
    return p
  }

  function disposer() {
    return tail || Promise.resolve()
  }

  return { load, update, disposer, file, directory }
}
