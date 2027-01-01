// Teste SEM ENVIO da B1482 (engenheiro 01/01, falha 6668): caso encerrado pelo agente fecha a tarefa "prometemos e não mandamos". Dados inventados, no mundo de mentira do teste_b1309. uso: node --no-warnings nuvem/teste_b1482.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js'); let falhou = 0;
function roda(nome, de, corte, corpo) { const t = fs.readFileSync(path.join(AQUI, de), 'utf8'), i = t.indexOf(corte); if (i < 0) throw new Error(de + ' mudou'); const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, t.slice(0, i).replaceAll('/tmp/worker_', '/tmp/worker_' + nome + '_') + corpo + "\nconsole.log('teste_" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);\n"); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) falhou = 1; }
roda('b1482', 'teste_b1309.mjs', "let M = mundo({ ms: [U, P] });", String.raw`
const Z = async (o = {}) => { const M = mundo({ ms: o.ms || [U, P], env: o.env }); if (o.enc !== 0) M.db.prepare('INSERT INTO kv VALUES (?,?,?)').run('enc:' + F, JSON.stringify({ t: o.enc || BR(21, 12, 30), mot: 'nao ha promessa em aberto' }), AGORA + 9e8); M.r = await W.zap936(M.env, { org: o.org || 'prom', fone: F, t1: BR(21, 12) }, 0); M.c = M.cnt('b1482_enc'); return M; }; let M;
M = await Z(); T('caso real: encerrado depois da última mensagem → fecha', M.r === 'o agente encerrou o caso' && M.c === 1, M.r);
M = await Z({ env: { B1482: '0' } }); T('B1482 = 0: o defeito aparece', M.r === '' && M.c === 0, M.r);
M = await Z({ enc: 0 }); T('sem encerramento → segue aberta', M.r === '', M.r);
M = await Z({ enc: BR(21, 10, 58) }); T('encerrado antes da nossa promessa → segue aberta', M.r === '', M.r);
M = await Z({ ms: [U, P, m('usuario', BR(21, 12, 40), 'cadê?')] }); T('cliente escreveu depois do encerramento → segue aberta', M.r === '', M.r);
M = await Z({ org: 'resp' }); T('outra tarefa → como antes', M.r === '', M.r);
M = await Z({ env: { AG_ENC_AUTO: '0' } }); T('regra do encerramento desligada → como antes', M.r === '', M.r);
M = await Z({ ms: [] }); T('conversa não lida → segue aberta', M.r === '', M.r);
`);
process.exit(falhou);
