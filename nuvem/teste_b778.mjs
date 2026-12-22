// Teste do B778 (Port com Refin = portabilidade na conversão da Meta). uso: TZ=UTC node --no-warnings nuvem/teste_b778.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('function campTipo(d)'); const fn = src.slice(i, src.indexOf('\n', i));
const campTipo = new Function(fn + '\n; return campTipo;')();
const d = n => ({ proposal: { product: { name: n } } });
globalThis.__ENV778 = {};
T('Port com Refin → port', campTipo(d('Port com Refin')) === 'port');
T('Portabilidade → port', campTipo(d('Portabilidade')) === 'port');
T('Refin da Port → refin', campTipo(d('Refin da Port')) === 'refin');
T('Refinanciamento → refin', campTipo(d('Refinanciamento')) === 'refin');
T('Aumento Salarial → novo', campTipo(d('Aumento Salarial')) === 'novo');
T('Margem Livre (Novo) → novo', campTipo(d('Margem Livre (Novo)')) === 'novo');
globalThis.__ENV778 = { B778: '0' }; T('B778 = 0 → antigo (Port com Refin vira refin)', campTipo(d('Port com Refin')) === 'refin');
T('refaz aceita dias e reabre', /const d778 = Math\.max\(0, Math\.min\(7, \+o778\.dias \|\| 0\)\)/.test(src) && /v IN \('sem comissão', 'sem %'\)/.test(src));
T('capiCampAss guarda o env', /async function capiCampAss\(env, id, d\) \{ try \{ globalThis\.__ENV778 = env;/.test(src));
console.log(`B778: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
