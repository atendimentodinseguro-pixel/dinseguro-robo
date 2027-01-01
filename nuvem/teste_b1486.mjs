// Teste SEM ENVIO da B1486 (engenheiro 01/01, falha 6684): o agente já leu o "Obg" e deixou SEM ENVIO → a tarefa "escreveu e ninguém respondeu" fecha. Dados inventados, no mundo de mentira do teste_b1309. uso: node --no-warnings nuvem/teste_b1486.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js'); let falhou = 0;
function roda(nome, de, corte, corpo) { const t = fs.readFileSync(path.join(AQUI, de), 'utf8'), i = t.indexOf(corte); if (i < 0) throw new Error(de + ' mudou'); const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, t.slice(0, i).replaceAll('/tmp/worker_', '/tmp/worker_' + nome + '_') + corpo + "\nconsole.log('teste_" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);\n"); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) falhou = 1; }
roda('b1486', 'teste_b1309.mjs', "let M = mundo({ ms: [U, P] });", String.raw`
const q = (h, mi, x) => m('usuario', BR(21, h, mi), x), NT = (h, mi, x) => m('comentario', BR(21, h, mi), x), ST = m('atendente', BR(21, 9, 48), 'Bom dia! O banco ainda está analisando, eu te aviso assim que ele responder.'), SE = '🧑‍💻 AGENTE NUVEM 12:24 (sessão x) — SEM ENVIO, SÓ AGRADECEU: o "Obg" responde ao status.\nNão há pendência da Stefany nesta conversa.\nNÃO fechar.';
const Z = async (ms, o = {}) => { const M = mundo({ ms, env: o.env }); M.r = await W.zap936(M.env, { org: o.org || 'resp', fone: F, t1: BR(21, 12) }, 0); M.c = M.cnt('b1486_agrad'); return M; }; let M;
const B = [ST, q(9, 49, 'Feliz ano novo'), q(9, 49, 'Ok'), q(9, 50, 'Obg')];
M = await Z([...B, NT(12, 24, SE)]); T('caso real: agradeceu e o agente já leu → fecha', M.r === 'só agradeceu' && M.c === 1, M.r);
M = await Z([...B, NT(12, 24, SE)], { env: { B1486: '0' } }); T('B1486 = 0: o defeito aparece', M.r === '' && M.c === 0, M.r);
M = await Z(B); T('sem nota do agente → segue aberta', M.r === '', M.r);
M = await Z([ST, NT(9, 49, SE), q(9, 50, 'Obg')]); T('nota de antes da fala → segue aberta', M.r === '', M.r);
M = await Z([...B, NT(12, 24, SE), q(12, 40, 'e quanto vou receber?')]); T('perguntou depois → segue aberta', M.r === '', M.r);
M = await Z([ST, q(9, 50, 'quanto vou receber?'), NT(12, 24, SE)]); T('última fala é pergunta → segue aberta', M.r === '', M.r);
M = await Z([...B, NT(12, 24, SE + '\nSTEFANY: PENDENTE — decidir')]); T('nota com pendência da Stefany → segue aberta', M.r === '', M.r);
M = await Z([...B, NT(12, 24, '☁️ NUVEM 12:24 — SEM ENVIO')]); T('nota da nuvem não vale → segue aberta', M.r === '', M.r);
M = await Z([...B, NT(12, 24, SE)], { org: 'prom' }); T('outra tarefa → como antes', M.r === '', M.r);
M = await Z([...B, m('atendente', BR(21, 12, 30), 'Qualquer coisa estou aqui.')]); T('mensagem nossa depois → já respondemos', M.r === 'já respondemos', M.r);
`);
process.exit(falhou);
