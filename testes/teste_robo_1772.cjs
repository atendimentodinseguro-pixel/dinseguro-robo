// 17.72: DOCUMENTAÇÃO aberta sem pedido → acha o pedido pelo nº na tela; senão sai pelo Voltar
const fs = require('fs'), path = require('path'); const src = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
const ok = ['17.72: a DOCUMENTAÇÃO da proposta', "document.querySelector('#btnVoltar_txt')", "/98\\d{7}(?!\\d)/g", "!(!+GM_getValue('v1772_off', 0) && /CNANMT/i.test(location.pathname))) return;"].every(t => src.includes(t));
const re = /98\d{7}(?!\d)/g; const a = [...new Set('x 980545844 y 980545844 z 9805458441'.match(re))]; const b = [...new Set('980545844 980545845'.match(re))];
const vt = (src.match(/btnVoltar_txt/g) || []).length;
console.log('trechos', ok, '| um nº', a, '| dois nºs', b.length, '| voltar', vt); if (!ok || a.length !== 1 || a[0] !== '980545844' || b.length !== 2 || vt < 3) process.exit(1);
