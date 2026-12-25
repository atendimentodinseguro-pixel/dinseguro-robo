// Teste da B923: bônus do aumento recusado pelo banco por política não vira falha. Dados INVENTADOS.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { falhaTxt, FALHA_RE };\n';
const tmp = new URL('./.tmp_b923.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const f = (l, env) => W.FALHA_RE.test(W.falhaTxt(env || {}, l));
const L = m => '0001 AUMENTO bônus 2: a simulação do aumento não deu oferta → sem bônus · ' + m;
const R = 'QUALIBANK: simulação recusada: CPF impedido de operar';
T('caso 4126 não é falha', !f(L(R)));
T('B923 = 0 volta a ser falha', f(L(R), { B923: '0' }));
T('bônus 1 e 3 também', !f(L(R).replace('bônus 2', 'bônus 1')) && !f(L(R).replace('bônus 2', 'bônus 3')));
for (const m of ['FACTA: simulação recusada: Erro interno do servidor', 'QUALIBANK: timeout', 'FACTA: HTTP 502', 'FACTA: Limite de requisições em janela curta atingido.', R + ' · FACTA: fetch failed', 'não consegui simular', '']) T('continua falha: ' + m, f(L(m)));
T('mensagem que não saiu continua falha', f('0001 AUMENTO bônus 2: a mensagem NÃO saiu') === W.FALHA_RE.test('0001 AUMENTO bônus 2: a mensagem NÃO saiu'));
console.log('B923:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
