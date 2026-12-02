/**
 * 默认书的数据入口（内容文件，不进 SKELETON）。
 *
 * 本实例的书目在 catalog.js 里登记；这里指向第一本（西游记）。
 * 单书形态下 engine.js 的默认实例绑这里；多书形态走 catalog.js 的 loadBook()。
 */
export * from './xiyouji/index.js'
