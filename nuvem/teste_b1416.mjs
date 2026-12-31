// Teste SEM ENVIO da B1416 (engenheiro 31/12, falhas 6417 e 6396): ordem de não cobrar com prazo + retorno combinado. Usa o mundo de mentira do teste_b1365.mjs. Dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js');
const t = fs.readFileSync(path.join(AQUI, 'teste_b1365.mjs'), 'utf8'), c1 = t.indexOf('// 1. a nota dos chats'); if (c1 < 0) throw new Error('teste_b1365 mudou');
const arq = path.join(AQUI, '.tmp_b1416_' + process.pid + '.mjs');
fs.writeFileSync(arq, t.slice(0, c1).replaceAll('worker_b1365_teste', 'worker_b1416_teste') + `
const RET = d => '\\nRETORNO COMBINADO: ' + d + ' às 10h — guiar o desbloqueio', A = '⛔ NUVEM: não mandar vídeo, cobrança, link nem oferta até sábado. Não aceitar senha. NÃO fechar.', B = '⛔ NUVEM: não repetir o vídeo da anuência nem mandar cobrança antes de 04/01 às 8h. Não digitar outra.';
const caso = async (n, tx, seg, h = 3, x) => { const M = await ab([msg('comentario', h, tx)], x); T(n + (seg ? ' → segura' : ' → cobra'), foi(M) === (seg ? 0 : 1), info(M)); return M; };
{ const M = await caso('caso 1: até sábado, retorno 02/01', AG + 'x\\n' + A + RET('02/01'), 1); T('conta', M.cnt('b1416_prazo') === 1); }
await caso('caso 1, nota de ontem', AG + 'x\\n' + A + RET('02/01'), 1, 27);
await caso('caso 2: antes de 04/01', AG + 'x\\n' + B + RET('04/01'), 1);
await caso('caso 2, nota de ontem', AG + 'x\\n' + B + RET('04/01'), 1, 27);
await caso('retorno é hoje', AG + 'x\\n' + A + RET('29/12'), 1);
await caso('retorno já passou', AG + 'x\\n' + A + RET('28/12'), 0);
await caso('sem retorno na nota', AG + 'x\\n' + A, 0);
await caso('até ela escrever', AG + 'x\\n⛔ NUVEM: não mandar vídeo nem cobrança até ela escrever.' + RET('02/01'), 0);
await caso('cobrança do link', AG + 'x\\n⛔ NUVEM: não mandar cobrança do link até sábado.' + RET('02/01'), 0);
await caso('cobrança da outra fase', AG + 'x\\n⛔ NUVEM: não mandar cobrança da anuência até sábado.' + RET('02/01'), 0);
await caso('cobrança automática do desbloqueio', AG + 'x\\n⛔ NUVEM: não mandar a cobrança automática do desbloqueio até sábado.' + RET('02/01'), 1);
await caso('só o link até sábado', AG + 'x\\n⛔ NUVEM: não mandar link até sábado.' + RET('02/01'), 0);
await caso('nota da própria nuvem não vale', '☁️ NUVEM 10:00 — x\\n' + A + RET('02/01'), 0);
await caso('B1416 = 0: o defeito aparece', AG + 'x\\n' + A + RET('02/01'), 0, 3, { env: { B1416: '0' } });
console.log('teste_b1416: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); process.exit(r.status === 0 ? 0 : 1);
