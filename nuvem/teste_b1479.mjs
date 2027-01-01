// Teste SEM ENVIO da B1479 (engenheiro 01/01, falha 6661): a sobra da nota de emergência de saúde fica com a Stefany. Dados inventados, no mundo de mentira do teste_b1308. uso: node --no-warnings nuvem/teste_b1479.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js'); let falhou = 0;
function roda(nome, de, corte, corpo) { const t = fs.readFileSync(path.join(AQUI, de), 'utf8'), i = t.indexOf(corte); if (i < 0) throw new Error(de + ' mudou'); const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, t.slice(0, i).replaceAll('/tmp/worker_', '/tmp/worker_' + nome + '_') + corpo + "\nconsole.log('teste_" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);\n"); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) falhou = 1; }
roda('b1479', 'teste_b1308.mjs', "const A = [['sintoma'", String.raw`
const S1 = 'URGENTE — SAÚDE, NÃO É VENDA: LIGAR HOJE para o SAMU e pedir uma visita à Maria, que mora sozinha', S2 = '". O risco CONTINUA e nenhum agente resolve isso.';
const duas = async (a, b, o = {}) => { const M = mundo({ t: BR(21, 11), props: PROPS, env: o.env }); if (a) { await W.nota936(M.env, FO(8), CV(8), nota('STEFANY: PENDENTE — ' + a), AGORA, 24); await M.anda(5, 2); } await W.nota936(M.env, FO(o.fo || 8), CV(o.fo || 8), nota('STEFANY: PENDENTE — ' + b, 0), AGORA, 24); await M.anda(5, 3); await M.anda(180, 1); await M.anda(5, 2); return M; };
let M = await duas(S1, S2); T('caso 6661: a sobra da nota fica com ela', M.S.cham.length === 0 && abertas() >= 1, [M.S.cham, abertas()]);
M = await duas(S1, S2, { env: { B1479: '0' } }); T('B1479 = 0: o defeito aparece', M.S.cham.length >= 1, [M.S.cham, abertas()]);
M = await duas('', S2); T('sem pedido de saúde antes: volta ao agente como era', M.S.cham.length >= 1, M.S.cham);
M = await duas(S1, S2, { fo: 9 }); T('outro telefone: volta ao agente como era', M.S.cham.length >= 1, M.S.cham);
M = await duas(S1, 'refazer o link da C6 980000008, que deu erro na tela'); T('outro assunto do mesmo telefone: volta ao agente como era', M.S.cham.length >= 1, M.S.cham);
`);
process.exit(falhou);
