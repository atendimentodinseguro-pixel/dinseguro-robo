// Teste da B1017: a B829 não acusa "é só não assinar" dito sobre o link da outra empresa. Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1017.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1017-')), 'w.mjs');
fs.writeFileSync(tmp, SRC.replace('export default {', 'const W1017 = {') + '\nexport { desac829, b829Fp };\n');
const W = await import(tmp); let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
const d = (tx, env = {}) => W.desac829(W.b829Fp(env, tx, 0), 0);
const BOA = 'Muito bem! 👏 Seu pedido ficou registrado por escrito com eles. Eles voltam *segunda, 28/12, às 8h*; se mandarem link da de R$ 1.329,61 antes disso, é só não assinar.\n\nA nossa troca não precisa esperar: amanhã às *10h* eu tento no banco.';
for (const t of [BOA, 'Se eles te mandarem outro link, basta não assinar.', 'Se a outra empresa mandar o link, é só não assinar.']) T('não acusa: ' + t.slice(0, 40), d(t) === null, d(t));
T('chave desliga', d(BOA, { B1017: '0' })?.g === 2);
for (const t of ['Se não quiser, é só não assinar.', 'É só não assinar.', 'Se mudar de ideia, basta não assinar o link.', 'Se eu te mandar o link e não gostar, é só não assinar.', 'Se preferir o outro banco, é só não assinar.', 'Se eles mandarem o link, avise. É só não assinar.', 'Se eles mandarem uma proposta melhor que a nossa, é só não assinar.', 'Se eles mandarem uma proposta melhor, é só não assinar a nossa.', BOA + ' Não compensa.', BOA + ' Se desistir, é só não assinar.']) T('acusa: ' + t.slice(-45), d(t)?.g === 2, d(t));
console.log('B1017: ' + ok + ' certos, ' + er + ' errados'); process.exit(er ? 1 : 0);
