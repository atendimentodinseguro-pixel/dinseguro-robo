// Teste SEM ENVIO do B657 (extrato: cabeçalho + contratos excluídos + guarda da troca). Coordenadas copiadas de um extrato real (sem dado de cliente). uso: node --no-warnings nuvem/teste_b657.mjs
process.env.TZ = 'America/Sao_Paulo';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { extratoExcl1687, extratoCab1687, extCls, extExclTx };\n';
fs.writeFileSync('/tmp/worker_b657_teste.mjs', src); const W = await import('/tmp/worker_b657_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const pg = [[20, 471, 'CONTRATOS EXCLUÍDOS E ENCERRADOS'], [13, 404, 'QUA000'], [14, 397, '123456'], [24, 390, '7'], [42, 418, '329 - QI'], [43, 411, 'SOCIED'], [72, 400, 'Excluí'], [77, 393, 'do'], [96, 407, 'Averbaç'], [98, 400, 'ão por'], [96, 393, 'portabili'], [101, 386, 'dade'], [251, 397, 'R$408,26'], [725, 397, '08/12/26'], [762, 407, 'Exclusão'], [770, 400, 'por'], [760, 393, 'portabilida'], [764, 386, 'de.'],
  [14, 348, '809999'], [20, 341, '999'], [46, 366, '389 -'], [43, 359, 'BANCO'], [72, 348, 'Excluí'], [77, 341, 'do'], [96, 355, 'Averbaç'], [98, 348, 'ão nova'], [253, 345, 'R$38,50'], [725, 345, '29/10/25'], [762, 355, 'Exclusão'], [770, 348, 'por'], [760, 341, 'refinancia'], [764, 334, 'mento.']];
const E = W.extratoExcl1687([pg]); T('2 contratos excluídos', E.length === 2, E);
T('1º: contrato, banco, data, motivo', E[0].contrato === 'QUA0001234567' && E[0].banco === '329' && E[0].excl === '08/12/26' && W.extCls(E[0].origem) === 'portabilidade' && E[0].parcela === 408.26, E[0]);
T('2º: refinanciamento', E[1].contrato === '809999999' && W.extCls(E[1].origem) === 'refinanciamento' && W.extCls(E[1].averb) === 'nova', E[1]);
const all = 'Instituto Nacional do Seguro Social\nHISTÓRICO DE\nEMPRÉSTIMO CONSIGNADO\nFULANA DE TAL\nBenefício\nPENSAO POR MORTE PREVIDENCIARIA\nNº Benefício:\n 123.456.789-0\nMeio:\n Cartão Magnético\nPago em:\n BANCO CREFISA S A\nAgência:\n 1\nNão possui procurador';
const C = W.extratoCab1687(all); T('cabeçalho', C.nome === 'FULANA DE TAL' && C.especieTx === 'PENSAO POR MORTE PREVIDENCIARIA' && C.meio === 'Cartão Magnético' && C.pagoEm === 'BANCO CREFISA S A', C);
const d = new Date(Date.now() - 5 * 86400000 - 3 * 3600000).toISOString(); const dd = d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(2, 4);
const tx = W.extExclTx({ excl: [{ contrato: '800000001', banco: '389', excl: dd, por: 'portabilidade', parcela: 408.27 }, { contrato: '1', banco: '1', excl: '01/01/20', por: 'x', parcela: 1 }] }); T('resumo: só excluídos dos últimos 60 dias', /800000001/.test(tx) && !/01\/01\/20/.test(tx), tx);
console.log('B657:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
