// Teste da B1434 (engenheiro 31/12, falhas 6497 e 6499): 'recusou o aumento' no ENCERRAR do agente não é falha. uso: node --no-warnings nuvem/teste_b1434.mjs (W8SRC=arquivo testa outra cópia). Função real, dados inventados.
import fs from 'node:fs'; import os from 'node:os';
const a = os.tmpdir() + '/worker_b1434_' + process.pid + '.mjs'; fs.writeFileSync(a, fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { falhaTxt, FALHA_RE };\n'); const W = await import(a); fs.unlinkSync(a);
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } }; const f = (l, env = {}) => W.FALHA_RE.test(W.falhaTxt(env, l));
const E = '0001 agente ENCERROU o caso: ', F = ' → pedido parado FECHADO';
const L = ['recusou o aumento depois do contorno e está sem margem', 'sem margem pelo extrato de hoje e recusou o aumento depois do contorno', 'sem margem, recusou a troca'];
for (const l of L) { T('não é falha: ' + l, !f(E + l + F)); T('B1434 = 0, como antes: ' + l, f(E + l + F, { B1434: '0' })); }
T('cliente recusou segue sem falha', !f(E + 'cliente recusou depois do contorno' + F));
T('o banco recusou segue falha', f(E + 'o banco recusou a troca' + F)); T('C6 recusou segue falha', f(E + 'sem margem e o C6 recusou o empréstimo' + F));
T('já estava encerrado segue falha', f(E + L[0] + F + ' · JÁ estava encerrado desde 15:32'));
T('outro motivo segue falha', f(E + 'recusou o aumento e o robô travou' + F)); T('outra linha segue falha', f('0001 AUMENTO: FACTA recusou o aumento'));
console.log('teste_b1434: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
