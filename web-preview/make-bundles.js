// 把 ES module 词库/输入法转成浏览器可用的全局脚本（不改动源文件）
const fs = require('fs')
const path = require('path')
const dir = __dirname

let dict = fs.readFileSync(path.join(dir, 'pinyin-dict.js'), 'utf8')
dict = dict.replace(/export const /g, 'const ')
dict += '\nwindow.SYL = SYL; window.WORDS = WORDS;\n'
fs.writeFileSync(path.join(dir, 'dict.bundle.js'), dict)

let ime = fs.readFileSync(path.join(dir, 'ime.js'), 'utf8')
ime = ime.replace("import { SYL, WORDS } from './pinyin-dict'", 'const SYL = window.SYL, WORDS = window.WORDS')
ime = ime.replace('export function candidates', 'window.candidates = function candidates')
fs.writeFileSync(path.join(dir, 'ime.bundle.js'), ime)
console.log('bundles ok')