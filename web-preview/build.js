// 从 template.html 生成 index.html：词库+输入法内联为两个独立 <script>（隔离词法作用域）
const fs = require('fs')
const path = require('path')
const dir = __dirname

const dict = fs.readFileSync(path.join(dir, 'dict.bundle.js'), 'utf8')
const ime = fs.readFileSync(path.join(dir, 'ime.bundle.js'), 'utf8')
const tpl = fs.readFileSync(path.join(dir, 'template.html'), 'utf8')

// 单脚本注入：IIFE 隔离作用域，避免 minis:// 多 <script> 自然加载丢段的问题
const dictIife = '(function(){\n' + dict + '\n})();'
const imeIife = '(function(){\n' + ime + '\n})();'
const inject = '<script>\n' + dictIife + '\n' + imeIife + '\n</script>'
if (!tpl.includes('<!--BUNDLES-->')) { console.error('marker missing'); process.exit(1) }
const html = tpl.replace('<!--BUNDLES-->', inject)
fs.writeFileSync(path.join(dir, 'index.html'), html)
console.log('built index.html:', html.length, 'bytes')