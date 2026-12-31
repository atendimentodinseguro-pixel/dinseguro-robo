// Teste SEM ENVIO da B1419 (alarme falso da B829) e da B1420 ('não tem margem' segura a cobrança do desbloqueio). Usa o mundo de mentira do teste_b1227.mjs. Dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i)); } };
const w = path.join(os.tmpdir(), 'w_b1419_' + process.pid + '.mjs'); fs.writeFileSync(w, fs.readFileSync(SRC, 'utf8') + '\nexport { desac829, b829Fp };\n'); const W = await import(w); fs.unlinkSync(w);
const d = (tx, e = {}) => W.desac829(W.b829Fp(e, tx, 0), 0);
const R = 'Ótimo sinal, Fulana! 👏 Se a tela falou em análise, a sua parte no link parece ter ido até o final.\n\nAgora falta o banco confirmar que recebeu a selfie e o RG. Não precisa abrir o link de novo por enquanto, tá? Assim que a conferência voltar, eu te conto aqui 💛';
T('caso real não acusa', d(R) === null, d(R)); T('B1419 = 0: o defeito aparece', d(R, { B1419: '0' })?.g === 2);
T('só o banco confirmar', d('Agora falta o banco confirmar que recebeu a selfie. Não precisa abrir o link de novo.') === null);
for (const t of ['Não precisa abrir o link de novo.', 'Não precisa abrir o link.', 'Agora falta o banco confirmar que recebeu a selfie. Não precisa abrir o link.', 'Não abra o link.', R + ' Pode desconsiderar a proposta.', R + ' Não compensa.']) T('continua acusando: ' + t.slice(-45), d(t)?.g === 2, d(t));
const t = fs.readFileSync(path.join(AQUI, 'teste_b1227.mjs'), 'utf8'), i1 = t.indexOf('// 1. o entrante'), i4 = t.indexOf('const nota = (h, tx)'), i5 = t.indexOf('{ const M = await comNota(2,'); if (i1 < 0 || i4 < 0 || i5 < 0) throw new Error('teste_b1227 mudou');
const arq = path.join(AQUI, '.tmp_b1419_' + process.pid + '.mjs');
fs.writeFileSync(arq, t.slice(0, i1) + t.slice(i4, i5) + `
for (const [tx, s] of [['ela está assinada, mas NÃO tem margem (extrato: disponível R$ 0,00)', 1], ['proposta que NÃO tem margem para averbar', 1], ['não há margem no extrato', 1], ['assinada, sem margem', 1], ['não tem margem para outro empréstimo', 0], ['não tem margem para um novo', 0], ['passo a passo enviado', 0]]) { const M = await comNota(26, tx); T(tx + (s ? ' → segura' : ' → cobra'), foi(M) === (s ? 0 : 1), info(M)); }
{ const M = await comNota(26, 'ela NÃO tem margem'); T('conta', M.cnt('b1420_margem') === 1); const N = await comNota(26, 'ela NÃO tem margem', { env: { B1420: '0' } }); T('B1420 = 0: o defeito aparece', foi(N) === 1, info(N)); }
console.log('RES ' + ok + ' ' + er); process.exit(0);
`);
let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
const m = /RES (\d+) (\d+)/.exec(r.stdout || ''); console.log((r.stdout || '').replace(/RES.*\n/, '').trim() + (m ? '' : (r.stderr || '').slice(0, 1500))); if (m) { ok += +m[1]; er += +m[2]; } else er++;
console.log('teste_b1419: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
