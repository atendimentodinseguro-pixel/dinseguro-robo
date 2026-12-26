// Teste da B955: a B829 não acusa "pode bloquear o seu benefício" (bloqueio do INSS). Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b955.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b955-')), 'w.mjs');
fs.writeFileSync(tmp, SRC.replace('export default {', 'const W955 = {') + '\nexport { desac829, b829Fp };\n');
const W = await import(tmp); let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
const d = (tx, env = {}, nota = 0) => W.desac829(W.b829Fp(env, tx, nota), nota);
const BOA = 'Pode atrapalhar, sim: cada proposta nova pode bloquear o seu benefício de novo, e isso pode atrasar a troca. O mais seguro é terminar a nossa primeira 🙏';
T('bloqueio do INSS: não acusa', d(BOA) === null, d(BOA));
T('outro empréstimo: não acusa', d('Um empréstimo em outro banco pode bloquear o benefício.') === null);
T('chave desliga', d(BOA, { B955: '0' })?.g === 2);
for (const t of ['Se quiser bloquear, pode bloquear sem problema.', 'Pode bloquear.', 'Pode me bloquear', 'Se não gostou da proposta, pode bloquear.', 'Se não quer a proposta, você pode bloquear o benefício.', 'Você pode bloquear o seu benefício.', BOA + ' Se preferir, pode bloquear.', BOA + ' Não compensa.']) T('acusa: ' + t.slice(-40), d(t)?.g === 2, d(t));
console.log('B955: ' + ok + ' certos, ' + er + ' errados'); process.exit(er ? 1 : 0);
