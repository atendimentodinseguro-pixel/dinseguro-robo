// 17.66: o vigia das abas mostra aviso na tela do Zap em vez de reabrir a aba
const fs = require('fs'); const path = require('path'); let JSDOM; try { ({ JSDOM } = require('jsdom')); } catch (e) { ({ JSDOM } = require('/tmp/node_modules/jsdom')); }
const src = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
const ini = src.indexOf('const NOME66'); const fim = src.indexOf('/* 17.66', ini); const trecho = src.slice(ini, fim);
const dom = new JSDOM('<body></body>'); const document = dom.window.document; const GM_getValue = () => 0;
const aviso66 = new Function('document', 'GM_getValue', trecho.replace('const d = document;', 'const d = document;') + '; return aviso66;')(document, GM_getValue);
aviso66('quali', 45); aviso66('wa', 70);
const b = document.getElementById('dins_aviso66'); console.log(b ? 'aviso na tela: ' + b.querySelector('.l66').textContent : 'SEM AVISO');
if (!b || !/Quali: sem sinal há 45 min/.test(b.textContent) || !/WhatsApp Web/.test(b.textContent)) process.exit(1);
console.log('reabre? ' + (/abre\(u\);/.test(src.split('const r = !+GM_getValue(\'v1766_off\'')[1].slice(0, 300)) ? 'só com v1766_off' : '?'));
