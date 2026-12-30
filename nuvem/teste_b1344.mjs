// Teste SEM ENVIO da B1344 ("não mandar link e não mandar toque" segura também o toque). Engenheiro 30/12, falha 6024. Funções reais, dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1344.mjs (W8SRC=outra cópia do worker). Usa o mundo de mentira do teste_b1230.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
let t = fs.readFileSync(path.join(AQUI, 'teste_b1230.mjs'), 'utf8'); const c = t.indexOf('let M = await (await mundo({ aum: J(100) }))'); if (c < 0) throw new Error('teste_b1230 mudou'); t = t.slice(0, c);
const troca = (a, b) => { if (t.split(a).length !== 2) throw new Error('teste_b1230 mudou: ' + a); t = t.replace(a, () => b); };
troca("ddb: '23/12/2013', renda: 1621,", "ddb: '05/03/2026', dib: '05/03/2026', renda: 4000,"); troca('export { agFaz, aumLe };', 'export { agFaz, aumLe, velha1294, nota979, notaT979 };'); troca('/tmp/w_b1230_', '/tmp/w_b1344_');
const corpo = t + `
const M = await mundo({});
/* B1344 */
const n = x => W.nota979('🧑‍💻 AGENTE NUVEM 18:58 — RECUSOU\\n⛔ NUVEM: ' + x);
T('caso real 1', n('não digitar o empréstimo novo, não mandar link e não mandar toque.') === true); T('caso real 2', n('não digitar, não mandar link nem toque.') === true); T('link, toque', n('não mandar o link nem lembrete') === true);
T('só link: não segura o toque', n('não mandar link.') === false); T('toque do link: só do link', n('não mandar toque do link.') === false); T('com prazo: não segura', n('não mandar link nem toque antes das 13:30') === false); T('link do aumento: não segura', n('não mandar link do aumento nem toque da troca') === false); T('não mandar toque: como antes', n('não mandar toque') === true);
globalThis.__q = 0; const m = (a, min, tx) => ({ autor: a, createdAt: new DR(T0 - min * 60000).toISOString(), mensagem: { mensagem: tx } }); T('vale para o toque da simulação', W.notaT979(M.env, [m('usuario', 300, 'Não quero'), m('comentario', 280, '🧑‍💻 AGENTE NUVEM 18:58\\n⛔ NUVEM: não digitar, não mandar link nem toque.')], T0) > 0);
console.log('teste_b1344: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1344_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); } process.stdout.write(r.stdout || ''); if (r.status) console.log((r.stderr || '').slice(0, 1500)); process.exit(r.status === null ? 1 : r.status);
