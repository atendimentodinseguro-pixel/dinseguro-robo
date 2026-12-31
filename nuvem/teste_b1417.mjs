// Teste SEM ENVIO da B1417 (engenheiro 31/12, falha 6421): follow-up da manhã a quem tem a 00 N ou desfecho em conversa mais nova. Usa o mundo de mentira do teste_b979m.mjs. Dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t = fs.readFileSync(path.join(AQUI, 'teste_b979m.mjs'), 'utf8'), c1 = t.indexOf("{ const M = mundo(); M.cliente(1, 'sim'"); if (c1 < 0) throw new Error('teste_b979m mudou');
const arq = path.join(AQUI, '.tmp_b1417_' + process.pid + '.mjs');
fs.writeFileSync(arq, t.slice(0, c1).replaceAll('worker_b979m_teste', 'worker_b1417_teste') + `
db.exec('CREATE TABLE IF NOT EXISTS zv (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT)');
const U = ONTEM(15, 0), NV = 'dddddddddddddddddddd0001', MAIS = '6b3536045ed892b8a2a4abc0', TAG = v => 'Stefany ' + v + ' a etiqueta: 00 N - Não mandar mensagem', DSF = '🧑‍💻 AGENTE NUVEM 12:35 (sessão agmyaad7c2da66) — DESFECHO: SEM MARGEM → conversa fechada. x';
const vai = async (i, nova, o = {}) => { const M = mundo({ env: o.env }); M.cliente(i, o.tipo || 'sim', U, { ms: [...conversa(o.tipo || 'sim', U), ...(o.mais || [])], fechada: true, zsid: true }); if (nova) { M.S.C[i].convAberta = o.id || NV; M.S.C[i].msAberta = nova; db.prepare('INSERT OR REPLACE INTO zv (fone, t, conv) VALUES (?, ?, ?)').run(fone(i), U, o.id || NV); } await W.fupmRoda(M.env); return { z: M.S.zap.length, ag: M.S.ag.length, r: M.res(i), n: M.cnt('b1417_00n'), d: M.cnt('b1417_desf'), q: M.cnt('b971_desfecho') }; };
const c = (k, tx) => m('usuario', U + k * MIN, tx), s = (k, tx) => m('system', U + k * MIN, tx), n = (k, tx) => m('comentario', U + k * MIN, tx); let r;
r = await vai(1, null); T('sem conversa nova: o toque sai', r.z === 1, r);
r = await vai(2, [c(50, 'Não me procure mais'), s(55, TAG('adicionou')), n(56, 'x')]); T('00 N na conversa mais nova: nada sai, nem agente', !r.z && !r.ag && r.n === 1, r);
r = await vai(3, [s(55, TAG('adicionou')), s(58, TAG('removeu'))]); T('00 N posta e retirada: o toque sai', r.z === 1, r);
r = await vai(4, null, { mais: [s(5, TAG('adicionou'))] }); T('00 N na própria conversa', !r.z && r.n === 1, r);
r = await vai(5, [c(50, '300 reais tem como'), n(56, DSF)]); T('desfecho na conversa mais nova', !r.z && !r.ag && r.d === 1, r);
r = await vai(6, [n(50, DSF), c(56, 'e agora?')]); T('cliente escreveu depois do desfecho: o toque sai', r.z === 1, r);
r = await vai(7, null, { mais: [n(5, DSF)] }); T('desfecho com a sessão escrita, na própria conversa', !r.z && !r.ag && r.q === 1, r);
r = await vai(8, [c(50, 'ok'), n(56, DSF)], { id: '1' + '0'.repeat(23) }); T('conversa mais VELHA não conta', r.z === 1, r);
r = await vai(9, [c(50, 'oi'), n(56, '🧑‍💻 AGENTE NUVEM 12:35 — SEM ENVIO: vai ver amanhã.')]); T('conversa nova sem desfecho: como era', r.z === 1, r);
r = await vai(10, [s(55, TAG('adicionou'))], { env: { B1417: '0' } }); T('B1417 = 0: o defeito aparece', r.z === 1, r);
r = await vai(11, null, { mais: [n(5, DSF)], env: { B1417: '0' } }); T('B1417 = 0: o desfecho com sessão passava', r.z === 1, r);
console.log('teste_b1417: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); process.exit(r.status === 0 ? 0 : 1);
