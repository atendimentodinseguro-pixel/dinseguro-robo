// Teste SEM ENVIO da B1093 (engenheiro 27/12, falhas 4767 e 4768). Dados inventados, mundo de mentira do teste_b984. uso: node --no-warnings nuvem/teste_b1093.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), t = fs.readFileSync(path.join(AQUI, 'teste_b984.mjs'), 'utf8'), i = t.indexOf('// (c) retomada'); if (i < 0) throw new Error('teste_b984 mudou');
const corpo = t.slice(0, i).replace("new URL('./worker.js', import.meta.url).pathname", 'process.env.W8SRC').replaceAll('/tmp/worker_b984_', '/tmp/worker_b1093_') + `
ok = 0; er = 0; const ROB = 'o robô do Chrome pegou o pedido, mas em 22 min não apareceu simulação, link nem resposta na conversa';
const NOTA = '🧑‍💻 AGENTE NUVEM 13:54 — SEM ENVIO, NADA MUDOU: o robô não devolveu a conferência.\\nRETORNO COMBINADO: amanhã às 08h', cli = m('usuario', 'ok', 401), nos = m('atendente', 'Amanhã cedo eu confiro e te chamo aqui, combinado?', 402);
const roda = async (ms, o = {}) => { const M = mundo(o.env); G.conv = { _id: CV, chatId: F, isFechado: false, sessionId: 'sid1' }; G.msgs = { [CV]: ms }; if (o.ret !== 0) M.db.prepare('INSERT INTO kv VALUES (?,?,?)').run('ret959:' + F.slice(-8), JSON.stringify({ fone: F, st: o.st || 'espera', t: A0 + (o.ret || 600) * MIN }), A0 + 9e8); const P = { fone: F, fEnvio: F, conv: CV, sid: 'sid1', st: 'gente', parou: o.parou || ROB, tRob: A0 - 400 * MIN, tParou: A0 - 358 * MIN, tSt: A0 - 358 * MIN }; M.db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(F, 'gente', 0, JSON.stringify(P)); await W.f2GenteRetoma(M.env, P); return { ch: G.fogo.length, st: M.st('f2'), n: M.cnt('b1093_nota') }; };
const baixa = r => r.ch === 0 && r.st === 'zelok' && r.n === 1, segue = r => r.st === 'gente' && r.n === 0;   /* segue aberto: é este estado que a B952 lê para devolver ao agente */ let r;
r = await roda([nos, cli, m('comentario', NOTA, 376)]); T('caso real: nota + retorno marcado → baixa, sem chamar', baixa(r), r);
r = await roda([nos, cli, m('comentario', NOTA, 376)], { ret: -5, st: 'feito' }); T('retorno já aconteceu → baixa', baixa(r), r);
r = await roda([nos, cli, m('comentario', NOTA, 376)], { ret: 0 }); T('sem retorno marcado → segue aberto', segue(r), r);
r = await roda([nos, cli, m('comentario', NOTA, 376)], { ret: -380 }); T('retorno de antes da nota → segue aberto', segue(r), r);
r = await roda([nos, m('comentario', NOTA, 376), m('usuario', 'e aí?', 370)]); T('cliente falou depois da nota → segue aberto', segue(r), r);
r = await roda([nos, cli]); T('sem nota → segue aberto e chama', segue(r) && r.ch === 1, r);
r = await roda([nos, cli, m('comentario', NOTA, 399)]); T('nota do próprio pedido → segue aberto', segue(r), r);
r = await roda([nos, cli, m('comentario', '🛠️ ENGENHEIRO — AGENTE NUVEM SEM ENVIO robô', 376)]); T('nota do engenheiro → segue aberto', segue(r), r);
r = await roda([nos, cli, m('comentario', NOTA, 376)], { parou: 'o robô do Chrome NÃO pegou o pedido em 10 min (computador desligado)' }); T('robô nem pegou → segue aberto', segue(r), r);
r = await roda([nos, cli, m('comentario', NOTA, 376)], { parou: 'outra resposta' }); T('outra parada → segue aberto', segue(r), r);
r = await roda([nos, cli, m('comentario', NOTA, 376)], { env: { B1093: '0' } }); T('desligada → segue aberto', segue(r), r);
console.log('teste_b1093: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1093_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
