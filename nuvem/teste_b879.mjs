// Teste da B879: "o banco só ofereceu refin Flex e não deu…" na linha PORT não vira falha. Dados INVENTADOS.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { falhaTxt, FALHA_RE };\n';
const tmp = new URL('./.tmp_b879.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const f = (l, env) => W.FALHA_RE.test(W.falhaTxt(env || {}, l));
const Q = 'QUALIBANK: contrato com 38 dias, o banco pede 360', C = 'C6: o banco só ofereceu refin Flex e não deu a portabi';
const L = m => 'PORT …0001: 1 contrato(s) · sem oferta (' + m + ') · 50 s';
T('linha real não é falha', !f(L(Q + ' | FACTA: contrato do próprio banco (é refin, não portabilid | ' + C)));
T('B879 = 0 volta a ser falha', f(L(C), { B879: '0' }));
T('dois contratos com a mesma frase', !f(L(C + ' | ' + C)));
for (const m of ['QUALIBANK: HTTP 502', 'FACTA: a consulta falhou', 'QUALIBANK: não consegui simular', 'FACTA: o banco não deu resposta', 'FACTA: recusou']) T('outro motivo continua falha: ' + m, f(L(m)) && f(L(m + ' | ' + C)));
T('a mesma frase em outra linha continua falha', f('0001 TROCA: o banco só ofereceu refin Flex e não deu a portabilidade'));
T('linha comum continua falha', f('0001 PORT LINK: envio falhou na mensagem 1'));
console.log(ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
