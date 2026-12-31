// Teste SEM ENVIO da B1426 (decidir a regra é da Stefany), B1427 (nota 'não averbar' segura a ordem do arquivo) e B1428 (condição do Próximo não é tarefa). Usa os mundos de mentira dos testes b1394 e b1337. Dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js'); let ruim = 0;
function roda(base, corte, nome, corpo) { const t = fs.readFileSync(path.join(AQUI, base), 'utf8'), c = t.indexOf(corte); if (c < 0) throw new Error(base + ' mudou'); const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs');
  fs.writeFileSync(arq, t.slice(0, c).replace('worker_b1394_teste_', 'worker_' + nome + '_teste_').replace("'/worker_b1337_'", "'/worker_" + nome + "_'") + corpo + "\nconsole.log('teste_" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);\n");
  let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) ruim = 1; }
roda('teste_b1394.mjs', 'const T1 = ', 'b1426', `
const R1 = 'decidir a regra para cliente com ação de superendividamento: pode trocar contrato?'; let M;
M = await caso(R1); T('regra: não chama o agente', M.S.cham.length === 0, M.S.cham); T('regra: vai na lista dela', /decidir a regra/i.test(lista(M)), lista(M));
M = await caso(R1, { env: { B1426: '0' } }); T('B1426 = 0: o defeito aparece', M.S.cham.length >= 1, M.S.cham.length);
M = await caso('mandar o link pela regra da FACTA'); T('só cita regra: segue com o agente', M.S.cham.length >= 1, M.S.cham.length);`);
roda('teste_b1394.mjs', 'const T1 = ', 'b1428', `
const P1 = 'Contei a ela e perguntei se foi ela.\\nPróximo: foi ela → agradecer · não reconhece → STEFANY: PENDENTE — contrato que a cliente não reconhece no C6';
const poe1 = async (tx, env) => { const M = mundo({ t: BR(21, 11), env }); W.poeEnv(M.env); await W.nota936(M.env, FO(8), CV(8), nota(tx), AGORA, 24); return db.prepare('SELECT * FROM pst WHERE fim = 0').all(); }; let r;
r = await poe1(P1); T('condição do Próximo: não é tarefa', r.length === 0, r); r = await poe1(P1, { B1428: '0' }); T('B1428 = 0: o defeito aparece', r.length === 1, r);
r = await poe1('STEFANY: PENDENTE — contrato que a cliente não reconhece no C6\\nPróximo: respondeu → contar a ela'); T('tarefa de verdade: segue', r.length === 1, r);
r = await poe1('STEFANY: PENDENTE — golpe com a cliente\\n' + P1); T('as duas na mesma nota: só a de verdade', r.length === 1 && /golpe/.test(r[0].tx) && !/reconhece/.test(r[0].tx), r);
r = await poe1('Próximo: ver o banco.\\nSTEFANY: PENDENTE — contrato que a cliente não reconhece no C6'); T('linha própria depois do Próximo: segue', r.length === 1, r);`);
roda('teste_b1337.mjs', 'const LK = ', 'b1427', `
const NT = (x, t) => m('comentario', '🧑‍💻 AGENTE NUVEM 09:12 (sessão x) — RETORNO\\n⛔ NUVEM: ' + x, t), NAO = 'a foto é de TELA, NÃO é prova de desbloqueio. Não averbar por causa desse protocolo. NÃO fechar.', DB = m('atendente', 'Falta o desbloqueio do benefício no Meu INSS', 60); const q = M => M.db.prepare("SELECT n FROM cnt WHERE k='b1427_nota'").get()?.n || 0; let R;
R = await ord('[arquivo] comprovante.pdf', [DB, NT(NAO, 220)]); T('caso real: não averba e conta', R.n === 0 && q(R) === 1, [R.n, q(R)]); T('foto: não averba', (await ord('[imagem]', [DB, NT(NAO, 220)])).n === 0);
T('nota com "ele NÃO desbloqueou"', (await ord('[imagem]', [DB, NT('foto de TELA, e ele NÃO desbloqueou.', 20)])).n === 0); T('B1427 = 0: o defeito aparece', (await ord('[arquivo] comprovante.pdf', [DB, NT(NAO, 220)], { B1427: '0' })).n === 1);
T('disse que desbloqueou: averba', (await ord('[imagem] já desbloqueei', [DB, NT(NAO, 220)])).n === 1); T('"pronto, consegui": averba', (await ord('pronto, consegui', [DB, NT(NAO, 220)])).n === 1);
T('nota mais nova sem a trava: averba', (await ord('[imagem]', [DB, NT(NAO, 220), NT('não digitar outra. NÃO fechar.', 10)])).n === 1); T('nota de 3 dias: averba', (await ord('[imagem]', [DB, NT(NAO, 4400)])).n === 1); T('cliente escrevendo o texto não vale', (await ord('[imagem]', [DB, m('usuario', NT(NAO, 5).text, 5)])).n === 1); T('Zap fora: como antes', (await ord('[imagem]', [NT(NAO, 5)], {}, 500)).n === 1);
SD = 'AVERBE JA'; T('banco já em AVERBE JÁ: a ordem sai', (await ord('[imagem]', [DB, NT(NAO, 220)])).n === 1);`);
process.exit(ruim);
