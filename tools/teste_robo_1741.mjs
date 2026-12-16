// 17.41: sem margem / fechamento do sem margem não acontecem em conversa da nuvem nem para cliente com aumento em andamento na nuvem. uso: node tools/teste_robo_1741.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../dinseguro-core.js', import.meta.url), 'utf8');
const ini = src.indexOf('globalThis.__donoSync1741 = '); const fim = src.indexOf('globalThis.__bmDaNuvem1608 = h => {'); if (ini < 0 || fim < 0) { console.log('ERRO: 17.41 não achado'); process.exit(1); }
const trecho = src.slice(ini, fim);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x === undefined ? '' : JSON.stringify(x)); } };
const monta = (G, daNuvem, fetchR) => { const g = {}; const GM_getValue = (k, d) => (k in G ? G[k] : d); const GM_setValue = (k, v) => { G[k] = v; }; const nuvem1280 = () => ({ base: 'https://n', seg: 'x' });
  g.__bmDaNuvem1608 = h => daNuvem.includes(h); const fetch = async () => ({ ok: true, json: async () => fetchR || {} });
  new Function('globalThis', 'GM_getValue', 'GM_setValue', 'nuvem1280', 'fetch', trecho)(g, GM_getValue, GM_setValue, nuvem1280, fetch); return g; };
const ag = Date.now();
{ const g = monta({ nuvem_aum1741: { t: ag, f: ['00000077'] } }, []); T('aumento na nuvem pelo telefone → não manda', /aumento/.test(g.__donoSync1741({ hash: 'H1', fone: '5511900000077' }))); T('outro telefone → segue', g.__donoSync1741({ hash: 'H1', fone: '5511900000088' }) === ''); }
{ const g = monta({}, ['H9']); T('conversa da nuvem → não manda', /nuvem/.test(g.__donoSync1741({ hash: 'H9' }))); }
{ const g = monta({ nuvem_aum1741: { t: ag - 25 * 3600000, f: ['00000077'] } }, []); T('lista com mais de 24 h não vale', g.__donoSync1741({ hash: 'H1', fone: '5511900000077' }) === ''); }
{ const g = monta({ v1741_off: 1, nuvem_aum1741: { t: ag, f: ['00000077'] } }, ['H1']); T('v1741_off = 1 desliga', g.__donoSync1741({ hash: 'H1', fone: '5511900000077' }) === ''); }
{ const G = { nuvem_aum1741: { t: ag - 5 * 60000, f: [] } }; const g = monta(G, [], { bmNuvem: ['H5'], nuvemAum: ['5511900000055'] }); const m = await g.__donoNuvem1741({ hash: 'X', fone: '5511900000055' }); T('lista velha → relê a /fila e acha o aumento', /aumento/.test(m) && G.nuvem_aum1741.f.includes('00000055'), [m, G]); }
// os dois pontos do robô chamam a trava
T('8.18 chama a trava 17.41', /const m41 = globalThis\.__donoNuvem1741 \? await globalThis\.__donoNuvem1741\(oM\)/.test(src));
T('8.23 (fechar) chama a trava 17.41', /if \(oP && \/\^\(sem_margem\(_k\)\?\|rep_sem\)\$\/\.test\(String\(oP\.acao \|\| ''\)\)\) \{ const m41 = globalThis\.__donoSync1741/.test(src));
T('a /fila grava a lista nuvemAum', (src.match(/GM_setValue\('nuvem_aum1741'/g) || []).length >= 3);
console.log('robô 17.41:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
