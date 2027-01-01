// Teste SEM ENVIO da B1491, B1492, B1493 e B1494 (engenheiro 01/01, falhas 6720, 6731, 6733, 6735 e 6741). Dados inventados, funções reais, nos mundos de mentira do teste_b885, teste_b950 e teste_b1309. uso: node --no-warnings nuvem/teste_b1491.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js'); let falhou = 0;
function roda(nome, de, corte, corpo) { const t = fs.readFileSync(path.join(AQUI, de), 'utf8'), i = t.indexOf(corte); if (i < 0) throw new Error(de + ' mudou'); const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, t.slice(0, i).replaceAll('/tmp/worker_', '/tmp/worker_' + nome + '_') + corpo + "\nconsole.log('" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);\n"); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) falhou = 1; }

roda('b1491', 'teste_b885.mjs', '{ const m = await novo(); await W.aumAceita(m.env, A0()); let A = m.A();', String.raw`
/* quando: 'sim' = logo depois do aceite, antes de digitar · 'dig' = depois de digitar, antes do link */
const Z = async (o = {}) => { const m = await novo(o); m.banco = 'ok'; m.ms = []; let n = 0; const poe = (tx, d) => m.ms.push({ _id: 'n' + (++n), autor: d.autor || 'comentario', createdAt: new Date(Date.now() + (d.s || 1000)).toISOString(), mensagem: { type: 'text', mensagem: tx } }); const f = globalThis.fetch;
  globalThis.fetch = async (u, i) => { u = String(u); if (/\/messages/.test(u) && !(i && i.method === 'POST')) return o.cai ? new Response('{}', { status: 500 }) : new Response(JSON.stringify({ messages: m.ms.slice().reverse() }), { status: 200, headers: { 'content-type': 'application/json' } }); if (/simulate-margin/.test(u)) for (const x of o.sim || []) poe(x, {}); if (/send-margin/.test(u)) for (const x of o.dig || []) poe(x, { s: 2000 }); return f(u, i); };
  if (o.antes) poe(o.antes, { s: -60000 }); await W.aumAceita(m.env, A0()); m.link = m.envios.filter(x => /exemplo\.test/.test(x)).length; m.c = k => Number((m.db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0); return m; };
const AG = '🧑‍💻 AGENTE NUVEM 16:51 — ', NO = '⛔ NUVEM: não digitar nada e não mandar link (a troca, o aumento, nenhuma das 3 partes)\n' + AG + 'o SIM não é aceite'; let M;
M = await Z(); T('sem nota: digita e manda o link', M.digs === 1 && M.link === 1 && M.A().st === 'link', [M.digs, M.link, M.log()]);
M = await Z({ sim: [NO] }); T('caso real: ordem antes de digitar → não digita', M.digs === 0 && M.link === 0 && M.A().st === 'agente' && M.c('b1491_dig') === 1, [M.digs, M.A().st, M.log()]);
M = await Z({ dig: [NO] }); T('caso real: ordem depois de digitar → o link não sai', M.digs === 1 && M.link === 0 && M.A().st === 'agente' && M.A().proposta === '777' && M.c('b1491_link') === 1, [M.digs, M.link, M.log()]);
M = await Z({ dig: ['⛔ NUVEM: não mandar link e não digitar a troca até ele responder à pergunta das 16:50'] }); T('não mandar link: segura', M.link === 0, M.log());
M = await Z({ sim: [NO], env: { B1491: '0' } }); T('B1491 = 0: o defeito aparece', M.digs === 1 && M.link === 1, [M.digs, M.link]);
M = await Z({ antes: NO }); T('ordem de antes do aceite: segue', M.link === 1, M.log());
for (const [n, tx] of [['ordem só da troca', AG + 'ok\n⛔ NUVEM: não digitar a troca 0123400000177'], ['link só da troca', AG + 'ok\n⛔ NUVEM: não mandar o link da troca'], ['não digitar outra', AG + 'ok\n⛔ NUVEM: não digitar outra proposta'], ['não digitar de novo', AG + 'ok\n⛔ NUVEM: não digitar de novo'], ['com condição', AG + 'ok\n⛔ NUVEM: não digitar nada sem o SIM dele'], ['nota da própria nuvem', '☁️ NUVEM 16:51 — ⛔ NUVEM: não digitar nada'], ['link antigo', AG + 'ok\n⛔ NUVEM: não mandar o link antigo']]) { M = await Z({ sim: [tx] }); T(n + ': digita e manda', M.digs === 1 && M.link === 1, [M.digs, M.link, M.log()]); }
M = await Z({ dig: [AG + 'ok\n⛔ NUVEM: não digitar nada'] }); T('já digitado e a ordem é só de não digitar: o link sai', M.link === 1, M.log());
M = await Z({ dig: [AG + 'ok\n⛔ NUVEM: não digitar o aumento'] }); T('não digitar O AUMENTO segura o link também', M.link === 0, M.log());
M = await Z({ cai: 1 }); T('conversa não lida: como antes', M.digs === 1 && M.link === 1, [M.digs, M.link]);
M = await Z({ sim: [NO, AG + 'confirmou\nPEDIDO À NUVEM: AUMENTO'].map((x, i) => x) }); T('pedido novo na mesma hora não derruba', [0, 1].includes(M.digs), M.digs);
`);

roda('b1492', 'teste_b950.mjs', '/* 1 — ler a ordem escrita */', String.raw`
const AUM = () => ({ t: BR(21, 19, 27), itens: [{ n: 1, tipo: 'port', origem: 'Mercantil', contrato: '0123400000177', valor: 100, parcela: 50 }, { n: 2, tipo: 'port', origem: 'Mercantil', contrato: '0123400000178', valor: 300, parcela: 60 }, { n: 3, tipo: 'refin', banco: 'C6', contrato: '010000000936', contratos: ['010000000936'], valor: 3500, parcela: 78, prazo: 108 }] });
const a = (mi, x, autor) => ({ a: autor || 'atendente', t: BR(21, 19, mi), x }), cli = x => ({ a: 'usuario', t: BR(21, 19, 29), x });
const PERG = 'Seu Fulano, entendi, é a sua esposa 😊 Para o BPC dela a gente não tem crédito no momento. Já o do senhor eu estou refazendo com o seu extrato, e o resultado chega aqui. O dinheiro é pra resolver alguma coisa agora?';
const Z = async (ms, txt, env) => { const M = mundo({ ms: ms.concat([cli(txt)]), P: { oferta: AUM(), semMargem: 1 }, env, t: BR(21, 19, 30) }); if (env) Object.assign(M.env, env); M.r = await W.f2Resposta(M.env, M.P, txt, M.io); M.fez = !!M.kv('refinjob:' + CPF) || !!M.kv('portjob:' + CPF); M.c = M.cnt('b1492_outra'); return M; }; let M;
M = await Z([a(28, PERG)], 'Sim'); T('caso real: responde ao agente → nada digitado, agente chamado', M.r === true && !M.fez && M.st() === 'gente' && M.c === 1 && !M.S.zap.length && !M.io.env9.some(x => /partes|links/.test(x)), [M.st(), M.fez, M.io.env9]);
T('a escolha não fica gravada', !(M.P.oferta.quer || []).length);
M = await Z([a(28, PERG)], 'Sim', { B1492: '0' }); T('B1492 = 0: o defeito aparece', M.fez && M.c === 0, [M.fez, M.st()]);
M = await Z([], 'Sim'); T('sem pergunta do agente: vale como antes', M.fez && M.c === 0);
M = await Z([a(28, 'Posso preparar tudo junto pra você?')], 'Sim'); T('pergunta sobre a oferta: vale', M.fez && M.c === 0);
M = await Z([a(28, 'Dá a partir de R$ 3.900 na sua conta.'), a(28, 'O que achou?')], 'Sim'); T('falou do valor na mensagem de cima: vale', M.fez && M.c === 0);
M = await Z([a(28, PERG), a(28.5, 'Responde SIM que eu preparo', 'bot')], 'Sim'); T('a última pergunta é da nuvem: vale', M.fez && M.c === 0);
for (const x of ['4', 'tudo', '1 e 2', 'Quero todas']) { M = await Z([a(28, PERG)], x); T('escolha clara "' + x + '": vale', M.fez && M.c === 0, [M.fez, M.st()]); }
M = await Z([a(26, PERG)], 'Sim'); T('pergunta de antes da oferta: vale', M.fez && M.c === 0);
`);

roda('b1494', 'teste_b1309.mjs', "let M = mundo({ ms: [U, P] });", String.raw`
const Z = async (o = {}) => { const M = mundo({ ms: o.ms || [U, P], env: o.env }); if (o.enc !== 0) M.db.prepare('INSERT INTO kv VALUES (?,?,?)').run('enc:' + F, JSON.stringify({ t: o.enc || BR(21, 12, 30), mot: 'nao ha promessa em aberto' }), AGORA + 9e8); if (o.fechou !== 0) M.db.prepare('INSERT INTO zj VALUES (?,?,?,?,?,?)').run(F, F, 0, 'fim', 0, JSON.stringify({ fechou: 'ok' })); const f = globalThis.fetch; globalThis.fetch = async (u, i) => { const r = await f(u, i); if (!/chatId\//.test(String(u))) return r; return new Response((await r.text()).replaceAll('"isFechado":false', '"isFechado":true'), { status: 200, headers: { 'content-type': 'application/json' } }); }; M.r = await W.zap936(M.env, { org: o.org || 'prom', fone: F, t1: BR(21, 12) }, 0); M.c = M.cnt('b1494_enc'); return M; }; let M;
M = await Z(); T('caso real: fechada pelo relógio e encerrada pelo agente → fecha a tarefa', M.r === 'o agente encerrou o caso' && M.c === 1, M.r);
M = await Z({ env: { B1494: '0' } }); T('B1494 = 0: o defeito aparece', M.r === '' && M.c === 0, M.r);
M = await Z({ enc: 0 }); T('sem encerramento do agente → segue aberta', M.r === '', M.r);
M = await Z({ enc: BR(21, 10, 58) }); T('encerrado antes da promessa → segue aberta', M.r === '', M.r);
M = await Z({ org: 'resp' }); T('outra tarefa → como antes', M.r === '', M.r);
M = await Z({ fechou: 0 }); T('fechada por gente → como antes', M.r === 'conversa encerrada', M.r);
`);

/* B1493: a linha real da f2Digita, tirada do código, com o New Corban de mentira */
{ let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } }; const s = fs.readFileSync(SRC, 'utf8'), i = s.indexOf("  if (P.seg2 && String(env.B1493 || '1') !== '0') {"), f = i < 0 ? '' : s.slice(i, s.indexOf('/* B1493 (engenheiro', i));
  T('a linha existe e vem antes da marca do envio', i > 0 && s.indexOf('P.tEnv = Date.now(); await f2Poe(env, P);', i) - i < 2500 && s.lastIndexOf('async function f2Digita(', i) > s.lastIndexOf('\nasync function f2Segue(', i) - 1e9);
  const AF = Object.getPrototypeOf(async () => {}).constructor; const ant = s.match(/const f2AntNums = (P => [^\n]*?);   \/\*/)[1];
  const Z = async (P, ja, env = {}) => { const L = [], C = []; const r = await new AF('env', 'P', 'f2AssReal', 'f2AntNums', 'cntMais', 'f2Log', 'para', f + '\nreturn "ENVIA";')(env, P, async (e, p, n) => ja && n.includes(ja.num) ? ja : null, (0, eval)(ant), async (e, k) => C.push(k), async (e, p, t) => L.push(t), async m => 'PAROU: ' + m); return { r, C, P }; };
  const P0 = x => Object.assign({ seg2: 'FACTA 125000001', banco: 'C6', ant: [{ proposta: '125000001', banco: 'FACTA', lib: '1.605,91', t: Date.now(), subst: 1 }] }, x), JA = { num: '125000001', desc: 'ASSINADA' }; let M;
  M = await Z(P0(), JA); T('caso real: assinou no meio → não envia', /^PAROU/.test(M.r) && M.P.proposta === '125000001' && M.P.banco === 'FACTA' && M.P.libReal === '1.605,91' && M.C[0] === 'b1493_ass', M);
  M = await Z(P0(), null); T('não assinou → envia', M.r === 'ENVIA' && M.P.banco === 'C6', M); M = await Z(P0({ seg2: undefined }), JA); T('não é segundo banco → como antes', M.r === 'ENVIA', M); M = await Z(P0(), JA, { B1493: '0' }); T('B1493 = 0 → como antes', M.r === 'ENVIA', M);
  console.log('b1493: ' + ok + ' certos · ' + er + ' errados'); if (er) falhou = 1; }
process.exit(falhou);
