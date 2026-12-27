// Teste do B654 (régua da port conta a partir do pedido do saldo na CIP, no C6). uso: node --no-warnings nuvem/teste_b654.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const reE = new Function('return ' + src.match(/const RPT_ENVIOU = (\/.*?\/i);/)[1])(); const re = { test: x => !reE.test(x) };
for (const a of ['REPRESA ENVIO CIP', 'AGUARDA REFIN', 'AGUARDA FORM DIG WEB', 'DOCUMENTOS PENDENTES', 'CONSULTA MARGEM', 'AJUSTAR TABELA', 'ANALISE CREDITO']) T('não enviou: ' + a, re.test(a + ' AND'));
for (const a of ['AG SALDO', 'AGUARDA SLDO PORT', 'AGUARDA AVERBACAO', 'AVERBE JA', 'AGUARDA ANUENCIA', 'AGUARDA PAGAMENTO', 'INTEGRADA']) T('já enviou: ' + a, !re.test(a + ' AND'));
const i = src.indexOf('/* B654 RPT_CIP'); const bloco = src.slice(i, src.indexOf('/* Dias 1 a 5 */', i));
T('segura com continue antes dos Dias', /R\.prox = ag \+ (?:30|\(b1012On\(env\)[^;]*\? 5 : 30\)) \* 60000; await grava\(\); continue; \}/.test(bloco));
T('mensagem única', /!R\.cipAv && ag >= rptUtil\(\+R\.d0, 1\) && !nos\(RPT_MARCA\.cip\)/.test(bloco));
T('aviso 2 dias úteis', /!R\.cipAl && ag >= rptUtil\(\+\(R\.ass \|\| R\.d0\), 2\)/.test(bloco));
T('chave RPT_CIP', /String\(env\.RPT_CIP \|\| '1'\) !== '0'/.test(bloco));
const rest = src.slice(src.indexOf('/* Dias 1 a 5 */', i), src.indexOf('/* ===== ZELADOR DAS CONVERSAS', i));
T('dias contam da base54', !/rptUtil\(\+R\.d0/.test(rest) && (rest.match(/rptUtil\(base54/g) || []).length >= 4);
T('prazo do cabeçalho usa o envio', /\+R\.ret \|\| \(R\.cip \? rptUtil\(base54, 5\)/.test(rest));
T('texto cip casa com a marca', new Function('return ' + src.match(/cip: (\/enviando o pedido do saldo\/i)/)[1])().test('Agora o banco está enviando o pedido do saldo para o C6'));
console.log(`B654: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
