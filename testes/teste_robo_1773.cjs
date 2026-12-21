// 17.73: a cópia nova desliga o vigia da cópia velha (v1755_off = 1) e usa v1773_off
const fs = require('fs'), path = require('path'); const src = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
const i = src.indexOf("try { if (typeof __dinsViaEvalLocal !== 'undefined' && !+GM_getValue('v1773_off'"), j = src.indexOf('/* 17.73', i); const linha = src.slice(i, j);
const roda = (viaEval, G) => { new Function('GM_getValue', 'GM_setValue', '__dinsViaEvalLocal', linha)((k, d) => (k in G ? G[k] : d), (k, v) => { G[k] = v; }, viaEval); return G.v1755_off; };
const a = roda(1, {}), b = roda(undefined, {}), c = roda(1, { v1773_off: 1 });
const usaNovo = src.includes("return +GM_getValue('v1773_off', 0); } catch (e) { return 0; } }; const ini = Date.now();");
console.log('nova', a, '| velha', b, '| desligado', c, '| off novo', usaNovo); if (a !== 1 || b === 1 || c === 1 || !usaNovo) process.exit(1);
