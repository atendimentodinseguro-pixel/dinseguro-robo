// Teste SEM ENVIO da B1463 (engenheiro 01/01, falhas 6613 e 6614): a ordem diz a fase, e o prazo pode ser a decisão. Usa o mundo de mentira do teste_b1365.mjs. Dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js');
const t = fs.readFileSync(path.join(AQUI, 'teste_b1365.mjs'), 'utf8'), c1 = t.indexOf('// 1. a nota dos chats'); if (c1 < 0) throw new Error('teste_b1365 mudou');
const arq = path.join(AQUI, '.tmp_b1463_' + process.pid + '.mjs');
fs.writeFileSync(arq, t.slice(0, c1).replaceAll('worker_b1365_teste', 'worker_b1463_teste').replace(/export \{ /, 'export { prazo1416, ') + `
const RET = d => '\\nRETORNO COMBINADO: ' + d + ' às 10h — falar com ela', D = '⛔ NUVEM/ROBÔ: não mandar cobrança do desbloqueio, link, vídeo, averbação nem pedido de extrato antes da decisão. O "sim" dela agora só responde ao dia. NÃO fechar.', V = '⛔ NUVEM: não mandar desbloqueio (na consulta de 30/12 o benefício estava sem bloqueio) nem vídeo de anuência antes de 04/01 às 8h. Não digitar outra.';
const caso = async (n, tx, seg, h = 3, x) => { const M = await ab([msg('comentario', h, tx)], x); T(n + (seg ? ' → segura' : ' → cobra'), foi(M) === (seg ? 0 : 1), info(M)); return M; };
{ const M = await caso('caso 6614: antes da decisão', AG + 'x\\n' + D + RET('02/01'), 1); T('conta', M.cnt('b1416_prazo') === 1); }
await caso('caso 6614, nota de ontem', AG + 'x\\n' + D + RET('02/01'), 1, 27);
await caso('caso 6613: desbloqueio antes de 04/01', AG + 'x\\n' + V + RET('04/01'), 1);
await caso('caso 6614, retorno já passou', AG + 'x\\n' + D + RET('28/12'), 0);
await caso('caso 6614, sem retorno', AG + 'x\\n' + D, 0);
await caso('só o link antes da decisão', AG + 'x\\n⛔ NUVEM: não mandar link antes da decisão.' + RET('02/01'), 0);
await caso('só a anuência antes de 04/01', AG + 'x\\n⛔ NUVEM: não mandar vídeo de anuência antes de 04/01.' + RET('04/01'), 0);
await caso('link antes do desbloqueio', AG + 'x\\n⛔ NUVEM: não mandar link antes do desbloqueio.' + RET('02/01'), 0);
await caso('B1463 = 0: o defeito aparece', AG + 'x\\n' + D + RET('02/01'), 0, 3, { env: { B1463: '0' } });
{ const R = W.prazo1416, ag = Date.now(), x = AG + 'x\\n' + V + RET('04/01'); T('anuência: caso 6613', R({}, x, 'anuencia', ag) === true); T('anuência: a ordem do desbloqueio não segura', R({}, AG + 'x\\n' + D + RET('02/01'), 'anuencia', ag) === false); T('anuência, B1463 = 0', R({ B1463: '0' }, x, 'anuencia', ag) === false); }
console.log('teste_b1463: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); process.exit(r.status === 0 ? 0 : 1);
