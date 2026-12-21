// 17.69: ao clicar na atividade do C6 a proposta já fica pausada 47 min (o C6 trava ~46 min)
const fs = require('fs'), path = require('path'); const src = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
const i = src.indexOf("try { if (!+GM_getValue('v1769_off', 0))"); const j = src.indexOf('/* 17.69', i); const trecho = src.slice(i, j);
const roda = (off, P) => { const G = { c6doc_pausa1761: P, v1769_off: off }; new Function('GM_getValue', 'GM_setValue', 'num', trecho)((k, d) => (k in G ? G[k] : d), (k, v) => { G[k] = v; }, '980000001'); return G.c6doc_pausa1761; };
const agora = Date.now(); const a = roda(0, {})['980000001'] - agora; const b = roda(0, { '980000001': agora + 90 * 60000 })['980000001'] - agora; const c = roda(1, {})['980000001'];
console.log(Math.round(a / 60000), Math.round(b / 60000), c || 'nada'); if (Math.round(a / 60000) !== 47 || Math.round(b / 60000) !== 90 || c) process.exit(1);
// a escolha do pedido pula a proposta pausada
const k = src.indexOf("const P61 = GM_getValue('c6doc_pausa1761'"); if (k < 0) process.exit(1);
