// Teste SEM ENVIO da B1423 (desfecho 'sem troca'), B1424 (régua espera o documento fora do C6) e B1425 (tarefa já RESOLVIDA fecha). Usa os mundos de mentira dos testes b979m, b1217 e b1219. Dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js'); let ruim = 0;
function roda(base, corte, nome, corpo) { const t = fs.readFileSync(path.join(AQUI, base), 'utf8'), c = t.indexOf(corte); if (c < 0) throw new Error(base + ' mudou'); const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs');
  fs.writeFileSync(arq, t.slice(0, c).replace(/worker_b(979m|1217|1219)_teste/g, 'worker_' + nome + '_teste_' + process.pid) + corpo + "\nconsole.log('teste_" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);\n");
  let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) ruim = 1; }
roda('teste_b979m.mjs', "{ const M = mundo(); M.cliente(1, 'sim'", 'b1423', `
const U = ONTEM(15, 0), DF = x => '🧑‍💻 AGENTE NUVEM 16:46 (sessão agmyaj7g7q16r8) — DESFECHO: ' + x;
const vai = async (i, mais, env) => { const M = mundo({ env }); M.cliente(i, 'sim', U, { ms: [...conversa('sim', U), ...mais], fechada: true, zsid: true }); await W.fupmRoda(M.env); return { z: M.S.zap.length, ag: M.S.ag.length, q: M.cnt('b971_desfecho') }; }, n = (k, tx) => m('comentario', U + k * MIN, tx); let r;
const REAL = DF('sem troca possível agora → conversa fechada. Às 16:42 a cliente respondeu "Não".');
r = await vai(1, [n(5, REAL)]); T('caso real: nada sai', !r.z && !r.ag && r.q === 1, r);
r = await vai(2, [n(5, REAL), m('usuario', U + 9 * MIN, 'e agora?')]); T('escreveu depois: como era', r.z === 1, r);
r = await vai(3, [n(5, DF('sem troca possível agora, NÃO fechar'))]); T('não fechou: como era', r.z === 1, r);
r = await vai(4, [n(5, REAL)], { B1423: '0' }); T('B1423 = 0: o defeito aparece', r.z === 1, r);
r = await vai(5, [n(5, DF('SEM MARGEM → conversa fechada'))]); T('sem margem segue valendo', !r.z && r.q === 1, r);`);
roda('teste_b1217.mjs', '/* 1 — os textos */', 'b1424', `
const o = (t, text) => ({ text, created_at: new DataReal(t).toISOString() }), DOC = 'Documentos não encontrados', L0 = [o(d23(9, 6), '<strong>Alteração de Proposta:</strong> DATA DE FORMALIZAÇÃO'), o(d23(9, 5), DOC), o(d23(9, 4), 'Proposta Assinada'), o(d23(1), 'Aguardando Formalização')];
const poeObs = (M, L) => { M.S.obs[1001] = L; }, f0 = () => { const f = globalThis.fetch; globalThis.fetch = async (u, q) => { const x = String(u).match(/proposals\\/(\\d+)\\/observations/); return x && MM.S.obs[x[1]] && !MM.S.obsFalha[x[1]] ? new Response(JSON.stringify({ data: MM.S.obs[x[1]] }), { status: 200 }) : f(u, q); }; }; let MM;
const novo = (L, p = {}) => { const M = cen(Object.assign({ c6: 0, sp: 'PENDENTE', sr: 'PENDENTE' }, p)); MM = M; if (L) poeObs(M, L); f0(); return M; };
{ const M = novo(L0); await M.roda(d23(10, 5)); await M.roda(BR(2026, 12, 24, 10, 6)); await M.roda(BR(2026, 12, 28, 10, 6)); T('documento pendente: nem prazo, nem vídeo, nem Dia', !vid(M).length && !dias(M).length && M.cnt('b1424_doc') === 1 && M.R().doc1424 > 0 && !M.R().fim, [M.cli(), M.R()]);
  poeObs(M, [o(BR(2026, 12, 28, 11), 'Aguardando Retorno da CIP')].concat(L0)); await M.roda(BR(2026, 12, 28, 12)); T('entrou o documento: no mesmo dia não manda', !vid(M).length && !M.R().doc1424, [M.cli(), M.R()]); await M.roda(BR(2026, 12, 29, 10, 6)); T('1 dia útil depois manda, com o prazo contado de 28/12', vid(M).length === 1 && /05\\/01/.test(vid(M)[0]), [M.cli(), M.R()]); }
{ const M = novo(L0); await M.roda(d23(10, 5)); await M.roda(d23(14)); lt(M, 'Aguardando Retorno da CIP - Anuência Confirmada', d23(15)); await M.roda(d23(16)); T('anuência feita: o vídeo sai', vid(M).length === 1, [M.cli(), M.R()]); }
{ const M = novo([o(d23(9, 5), 'Aguardando Retorno da CIP')].concat(L0.slice(1))); await M.roda(d23(10, 5)); await M.roda(BR(2026, 12, 24, 12, 30)); T('documento já aceito: como era', vid(M).length === 1 && !M.cnt('b1424_doc'), [M.cli(), M.R()]); }
{ const M = novo(L0); M.S.obsFalha[1001] = 1; await M.roda(d23(10, 5)); await M.roda(BR(2026, 12, 24, 10, 6)); T('leitura falhou: como era', vid(M).length === 1, [M.cli(), M.R()]); }
{ const M = novo(L0, { env: { B1424: '0' } }); await M.roda(d23(10, 5)); await M.roda(BR(2026, 12, 24, 10, 6)); T('B1424 = 0: o defeito aparece', vid(M).length === 1, [M.cli(), M.R()]); }
{ const M = novo(L0, { r: { v17: d23(9, 30), d0: d23(9), lido: d23(9), cip: d23(9), cipOk893: 1 } }); await M.roda(BR(2026, 12, 24, 10, 6)); T('o vídeo já tinha saído (caso real): o Dia 1 espera', !dias(M).length && M.R().doc1424 > 0, [M.cli(), M.R()]); }
{ const M = novo(L0); await M.roda(d23(10, 5)); await M.roda(BR(2027, 1, 8, 10, 6)); await M.roda(BR(2027, 1, 12, 10, 6)); T('15 dias pedindo: a régua encerra, sem mensagem', /15 dias/.test(M.R().fim || '') && !vid(M).length, [M.cli(), M.R()]); }
{ const M = novo(L0, { r: { ret: BR(2026, 12, 30, 10, 0) } }); await M.roda(d23(10, 5)); await M.roda(BR(2026, 12, 24, 10, 6)); T('o banco já deu a data de volta do saldo: não espera', vid(M).length + dias(M).length > 0 && !M.cnt('b1424_doc'), [M.cli(), M.R()]); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', obs: { 1001: [DOC] } }); await M.roda(d23(10, 5)); T('C6: não muda', vid(M).length === 1 && !M.cnt('b1424_doc'), M.cli()); }`);
roda('teste_b1219.mjs', '/* 1 — o que é pedido do CLT */', 'b1425', `
const { prep1219 } = W.N19, R0 = 'RESOLVIDO — não precisa mais entrar no portal do Daycoval por causa da cliente'; const vai = async (tx, org = 'zj', env) => { const M = mundo({ env }); M.tar(1, org, tx, { num: '' }); const A = await prep1219(M.env, db.prepare('SELECT * FROM pst').all().map(x => ({ ...x })), AGORA); return { n: A.length, p: M.pst('1'), c: M.cnt('b1425_feito'), M }; }; let r;
r = await vai(R0); T('caso real: fecha', r.n === 0 && +r.p.fim > 0 && r.c === 1, r.p); r = await vai(R0, 'nota'); T('da nota também', r.n === 0, r.p);
r = await vai('RESOLVIDO no C6, mas falta o Quali: entrar no portal'); T('com mas/falta segue aberta', r.n === 1 && !r.c, r.p); r = await vai('entrar no portal do Daycoval e digitar'); T('tarefa de verdade segue aberta', r.n === 1 && !r.c, r.p); r = await vai('RESOLVIDO', 'cip'); T('só vale para nota', !r.c, r.p); r = await vai(R0, 'zj', { B1425: '0' }); T('B1425 = 0: o defeito aparece', r.n === 1, r.p);
{ const M = mundo(); M.tar(1, 'zj', R0, { num: '', banco: 'Daycoval' }); await M.anda(5, 3); T('na volta inteira não vira falha', !/B952 PARA O ENGENHEIRO/.test(M.reg()), M.reg()); }`);
process.exit(ruim);
