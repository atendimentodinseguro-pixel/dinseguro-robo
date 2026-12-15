import fs from 'fs';
const SRC = new URL('./worker.js', import.meta.url);
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { rptUtil, rptFer, prtProd, prtOn, rptCab };\n';
const tmp = new URL('./.tmp_b552.mjs', import.meta.url); fs.writeFileSync(tmp, src);
const W = await import(tmp.href); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('  ✗ FALHOU: ' + n, x === undefined ? '' : JSON.stringify(x)); } };
const dia = t => new Date(t - 3 * 3600000).toISOString().slice(0, 10);
const brt = s => Date.parse(s + 'T14:00:00Z');
T('B552 assinou seg 14/12/2026 → 5 dias úteis = 21/12 (igual ao Quali)', dia(W.rptUtil(brt('2026-12-14'), 5)) === '2026-12-21', dia(W.rptUtil(brt('2026-12-14'), 5)));
T('B552 sexta 11/12 → 5 dias úteis = 18/12 (pula sábado e domingo)', dia(W.rptUtil(brt('2026-12-11'), 5)) === '2026-12-18', dia(W.rptUtil(brt('2026-12-11'), 5)));
T('B552 ter 22/12 → 5 dias úteis = 30/12 (pula o Natal 25/12)', dia(W.rptUtil(brt('2026-12-22'), 5)) === '2026-12-30', dia(W.rptUtil(brt('2026-12-22'), 5)));
T('B552 Carnaval 2027 (08 e 09/02): sex 05/02 + 1 dia útil = 10/02', dia(W.rptUtil(brt('2027-02-05'), 1)) === '2027-02-10', dia(W.rptUtil(brt('2027-02-05'), 1)));
T('B552 Corpus Christi 2027 (27/05): qua 26/05 + 1 dia útil = 28/05', dia(W.rptUtil(brt('2027-05-26'), 1)) === '2027-05-28', dia(W.rptUtil(brt('2027-05-26'), 1)));
T('B552 Sexta-feira Santa 2027 (26/03): qui 25/03 + 1 = 29/03', dia(W.rptUtil(brt('2027-03-25'), 1)) === '2027-03-29', dia(W.rptUtil(brt('2027-03-25'), 1)));
T('B552 PRT_ON = 0: só o produto 3 entra (como antes)', W.prtProd({ PRT_ON: '0' }, 3) && !W.prtProd({ PRT_ON: '0' }, 10));
T('B553 padrão LIGADO: o produto 10 (Port com Refin) entra', W.prtProd({}, 10) && W.prtProd({}, 3));
T('B552 PRT_ON = 1: Port com Refin (10) entra', W.prtProd({ PRT_ON: '1' }, 10) && W.prtProd({ PRT_ON: '1' }, 3) && !W.prtProd({ PRT_ON: '1' }, 9));
{ const c = W.rptCab(2, 'Caixa', Date.parse('2026-12-21T13:00:00Z')); T('B552 cabeçalho mostra a data do banco (21/12)', /Dia 2 de 5/.test(c) && /21\/12/.test(c), c); }
console.log('teste_b552: ' + ok + ' certos · ' + er + ' errados');
