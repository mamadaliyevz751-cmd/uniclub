// Frontendni yigʻish: frontend/src/* -> public/index.html (bitta fayl) va server/core.js
// Ishga tushirish:  npm run build
'use strict';
const fs = require('fs');
const path = require('path');
const R = (...p) => path.join(__dirname, '..', ...p);
const SRC = R('frontend', 'src');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const ORDER = ['app0.js', 'core.js', 'app1.js', 'app2a.js', 'app2.js', 'app3.js', 'app4.js', 'app5.js', 'app6.js', 'app6b.js', 'app7.js'];
const dict = ['dict.txt', 'dict5.txt'].filter(f => fs.existsSync(path.join(SRC, f))).map(f => read(f).replace(/\n+$/, '') + '\n').join('');
const js = 'const DICT=`' + dict.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`;\n' + ORDER.map(f => read(f) + '\n').join('');
let html = read('shell.html');
html = html.replace('<!--QRLIB-->', () => '<script>\n' + read('qrcode.js') + '\n</script>');
html = html.replace('<!--APP-->', () => '<script>\n' + js + '</script>');
fs.mkdirSync(R('public'), { recursive: true });
fs.writeFileSync(R('public', 'index.html'), html);
fs.copyFileSync(path.join(SRC, 'core.js'), R('server', 'core.js'));
console.log('Tayyor: public/index.html (' + Math.round(html.length / 1024) + ' KB) va server/core.js');
