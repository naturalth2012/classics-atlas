/**
 * 默认书的数据入口（内容文件，不进 SKELETON）。
 *
 * 母版指向 `_book/` 空骨架；实例由 new-work 改成本实例的书目 id。
 * 单书形态下，engine.js 的默认实例绑这里；多书形态下走 catalog.js。
 */
export * from './_book/index.js'
