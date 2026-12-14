// 17.40: conversa com a 01 D (fechou negócio) conta como já assinou → não recebe link de novo. uso: node tools/teste_robo_1740.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../dinseguro-core.js', import.meta.url), 'utf8');
const i = src.indexOf('window.dinsJaAssinou = h => '); const j = src.indexOf('\n', i); if (i < 0) { console.log('ERRO: dinsJaAssinou não achado'); process.exit(1); }
const linha = src.slice(i, j);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x === undefined ? '' : JSON.stringify(x)); } };
const roda = (x, G = {}) => { const window = {}; const RG = () => ({ H1: x }); const faseEsteira = () => null; const GM_getValue = (k, d) => (k in G ? G[k] : d);
  new Function('window', 'RG', 'faseEsteira', 'GM_getValue', linha)(window, RG, faseEsteira, GM_getValue); return window.dinsJaAssinou('H1'); };
T('01 D pela API (InssFechouNegocio) → conta como assinado', /01 D/.test(roda({ apiTags: 'Fila_Inicial|InssFechouNegocio|InssComMargem' })), roda({ apiTags: 'InssFechouNegocio' }));
T('01 D pela tela (tags01) → conta como assinado', /01 D/.test(roda({ tags01: ['01 D - Inss Fechou Negocio - SEM 87 e 88'] })));
T('ja01D marcado → conta como assinado', /01 D/.test(roda({ ja01D: 1 })));
T('sem 01 D e sem esteira → não assinou', roda({ apiTags: 'InssComMargem|Fila_Inicial', tags01: ['01 A - Inss Com Margem'] }) === '');
T('v1740_off = 1 desliga', roda({ apiTags: 'InssFechouNegocio' }, { v1740_off: 1 }) === '');
T('vigia marcou assinado continua valendo', /vigia/.test(roda({ assinouT: 1 })));
console.log('robô 17.40: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
