// Teste do B632 (comissão do empréstimo novo para as conversões da Meta). Dados INVENTADOS (comissão real nunca neste repositório). uso: node --no-warnings nuvem/teste_b632.mjs [arquivo com_port.json real, opcional]
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { comNovoCalc };\n';
const tmp = new URL('./.tmp_b632.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const C = { novo: { 'C6 BANK': {
  '1': { n: 'WEB - NORMAL - ACIMA DE 20K', f: [[108, 108, 5, 'B']] }, '2': { n: 'WEB - NORMAL - DE 6K A 20K', f: [[108, 108, 4, 'B']] }, '3': { n: 'WEB - NORMAL - ATE 6K', f: [[108, 108, 3, 'B']] },
  '4': { n: 'WEB - INVALIDEZ NORMAL - ACIMA DE 20K', f: [[108, 108, 2, 'B']] }, '5': { n: 'WEB - NORMAL - ACIMA DE 20K - CAR 90D', f: [[108, 108, 6, 'B']] }, '6': { n: 'WEB PLUS - NORMAL - ACIMA DE 20K', f: [[108, 108, 9, 'B']] } },
  FACTA: { '7': { n: 'SMART 3', f: [[108, 108, 7, 'B']] }, '8': { n: 'SMART 1', f: [[108, 108, 3, 'B']] }, '9': { n: 'NOVO ESPECIAL (SEM COMISSAO)', f: [[1, 108, 0, '']] } } } };
let r = W.comNovoCalc(C, { banco: 'C6', lib: '25.000,00', prazo: '108', esp: '32', inval: 1, tabela: 'Tkt > 20k Inval-DWeb-ML' }); T('C6 invalidez acima de 20 mil → tabela de invalidez', r && r.pct === 2 && r.valor === 500, r);
r = W.comNovoCalc(C, { banco: 'C6', lib: '10.000,00', prazo: '108', esp: '41', tabela: 'DWeb-ML' }); T('C6 normal 10 mil → faixa 6K a 20K', r && r.pct === 4 && r.valor === 400, r);
r = W.comNovoCalc(C, { banco: 'C6', lib: '30.000,00', prazo: '108', esp: '41', tabela: 'DWeb 90 dias' }); T('C6 com carência → tabela CAR 90D', r && r.pct === 6, r);
r = W.comNovoCalc(C, { banco: 'C6', lib: '30.000,00', prazo: '108', esp: '41', tabela: 'DWeb' }); T('nunca PLUS', r && r.pct === 5, r);
r = W.comNovoCalc(C, { banco: 'FACTA', lib: '8.000,00', prazo: '108', esp: '41', tabela: 'Smart 1 SB' }); T('FACTA pelo Smart do nome', r && r.pct === 3, r);
T('banco sem tabela → nada', W.comNovoCalc(C, { banco: 'BMG', lib: '8.000,00' }) === null);
T('sem valor → nada', W.comNovoCalc(C, { banco: 'C6', lib: '' }) === null);
const arq = process.argv[2]; if (arq && fs.existsSync(arq)) { const R = JSON.parse(fs.readFileSync(arq, 'utf8')); for (const P of [{ banco: 'C6', lib: '25.047,71', prazo: '108', esp: '32', inval: 1, tabela: 'Tkt > 20k Inval-DWeb-ML' }, { banco: 'FACTA', lib: '12.000,00', prazo: '108', esp: '41', tabela: 'Smart 3 SB' }, { banco: 'QUALIBANK', lib: '7.000,00', prazo: '108', esp: '41', tabela: '631' }]) console.log('  real:', P.banco, P.lib, '→', JSON.stringify(W.comNovoCalc(R, P))); }
console.log('B632:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
