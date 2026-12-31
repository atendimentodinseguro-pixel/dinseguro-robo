// Teste SEM ENVIO da B1398 (alarme falso da B829). Código REAL da nuvem; dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1398.mjs (W8SRC=outra cópia do worker)
import fs from 'node:fs'; import os from 'node:os';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WK = {');
const ARQ = os.tmpdir() + '/w_b1398_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, SRC + '\nexport { desac829, b829Fp };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } };
const d = (tx, e = {}) => W.desac829(W.b829Fp(e, tx, 0), 0);
const R = 'Entendo, Fulano, você precisava do dinheiro agora 🙏 Fica tranquilo: esse empréstimo só vale se você liberar no Meu INSS, em janeiro. Se não liberar, a proposta cancela sozinha.';
T('1 caso real', d(R) === null, d(R)); T('1 negrito e app', d('Só vale se a senhora *desbloquear* no app Meu INSS.') === null); T('1 desligada acusa', d(R, { B1398: '0' })?.g === 2);
for (const t of ['Só vale se você precisar muito.', 'Só vale a pena se você liberar no Meu INSS.', 'Só compensa se você liberar no Meu INSS.', 'Só vale se você liberar espaço.', R + ' Pode bloquear.', R + ' Não compensa.']) T('2 continua acusando: ' + t.slice(-40), d(t)?.g === 2, d(t));
console.log('teste_b1398: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
