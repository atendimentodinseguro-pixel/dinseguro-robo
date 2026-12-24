// Teste SEM ENVIO do B884 (engenheiro 24/12, falhas 3984–3999). uso: node --no-warnings nuvem/teste_b884.mjs  (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { aumAceita, aumTrata, aumRelogio, aumDepoisFila, aumDb, f2Db };\n';
const tmp = '/tmp/worker_b884_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const ST = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ST(f, 0, ...a);   // esperas não atrasam o teste
const RD = Date.now.bind(Date); let desl = 0; Date.now = () => RD() + desl;
const hora = h => { const d = new Date(RD() - 3 * 3600000); desl = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h + 3, 0, 0) - RD(); };
const FONE = '5511900008840', CPF = '11122233344';
function mundo(o = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE zj (fone TEXT PRIMARY KEY, tCli INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const kv = new Map(); const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', SEGREDO_URL: 'seg', AG_URL: '',
    KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); }, async list() { return { keys: [] }; } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, o.env || {});
  const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
  const m = { env, db, kv, envios: [], sims: 0, digs: 0, banco: 'lento', noSim: null };
  globalThis.fetch = async (u, i) => { u = String(u);
    if (/\/api\/whatsapp\/message\//.test(u)) { let b = {}; try { b = JSON.parse(i.body); } catch (e) {} m.envios.push(String(b.message || '')); return J({}); }
    if (/simulate-margin/.test(u)) { m.sims++; if (m.noSim) await m.noSim(); return J({ data: { execution_id: 'e1' } }); }
    if (/integrations\/executions\//.test(u)) return J({ data: m.banco === 'lento' ? { status: 'running' } : m.banco === 'recusa' ? { status: 'failed', error: { message: 'fora das políticas do banco' } } : { status: 'completed', result: { simulations: [{ status: 'success', offer_token: 'tk', table_id: 1, table_name: 'SMART NORMAL', released_amount: 2000, installment: 50, term: 108 }] } } });
    if (/send-margin/.test(u)) { m.digs++; return J({ data: { operation_id: '900' } }); }
    if (/integrations\/operations\//.test(u)) return J({ data: { status: 'completed', bank_external_id: '777', result: { formalization_link: 'https://exemplo.test/l' } } });
    if (/chatId\//.test(u)) return J({}, 404);
    return J({}); };
  m.log = () => JSON.parse(kv.get('log:f2') || '[]').join('\n');
  m.A = () => JSON.parse(db.prepare('SELECT v FROM aum WHERE fone = ?').get(FONE).v);
  m.poe = A => db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?,?,?,?)').run(FONE, A.st, +A.prox || 0, JSON.stringify(A));
  return m; }
const A0 = () => ({ fone: FONE, fEnvio: FONE, sid: 'dep-884', conv: 'a'.repeat(24), cpf: CPF, banco: 'FACTA', parc: 50, nm: 'Fulana', nome: 'Fulana Teste', origem: 'sem', st: 'junto', esp: '32', idade: 61, libOf: '2.000,00', parcOf: '50,00', tCli: Date.now(), conta: { banco: '341', agencia: '1234', conta: '56789', dv: '0', tipo: 'corrente' }, ficha: { nome: 'FULANA TESTE', nascimento: '01/01/1965', beneficio: '1234567890', renda: 1700, cep: '01001000', endereco: 'RUA A', bairro: 'SE', cidade: 'SAO PAULO', uf: 'SP', sexo: 'F' } });
const novo = async (o) => { hora(10); const m = mundo(o); await W.aumDb(m.env); await W.f2Db(m.env); return m; };
const passa = min => { desl += min * 60000 + 1000; };
{ const m = await novo(); await W.aumAceita(m.env, A0()); let A = m.A();
  T('1.1 banco lento: espera, não chama o agente', A.st === 'dig' && A.b884 && A.b884.n === 1 && !/agente/.test(m.log().replace(/e chama o agente/g, '')), [A.st, A.b884, m.log()]);
  T('1.2 nenhuma linha de falha nova', !m.db.prepare("SELECT name FROM sqlite_master WHERE name='falhas'").get() || !m.db.prepare('SELECT * FROM falhas').all().length, m.log());
  const s = m.sims; passa(5); await W.aumRelogio(m.env); T('1.3 antes de 10 min não simula', m.sims === s);
  passa(6); m.banco = 'ok'; await W.aumRelogio(m.env); A = m.A();
  T('1.4 banco voltou: digita uma vez e manda o link', m.digs === 1 && A.st === 'link' && !A.b884 && m.envios.some(x => /exemplo\.test\/l/.test(x)), [m.digs, A.st, m.log()]);
  passa(12); await W.aumRelogio(m.env); T('1.5 não digita de novo', m.digs === 1); }
{ const m = await novo(); await W.aumAceita(m.env, A0()); for (let i = 0; i < 9; i++) { passa(11); await W.aumRelogio(m.env); } const A = m.A();
  T('2.1 acabaram as 6 tentativas → agente', A.st === 'agente' && !A.b884 && /sem oferta no aceite → agente/.test(m.log()), [A.st, m.log()]);
  T('2.2 nada digitado e só a mensagem do aceite', m.digs === 0 && m.envios.length === 1, m.envios); }
{ const m = await novo(); m.banco = 'recusa'; await W.aumAceita(m.env, A0()); T('3.1 recusa de verdade → agente na hora, como antes', m.A().st === 'agente' && !m.A().b884, m.log()); }
{ const m = await novo(); await W.aumAceita(m.env, A0()); passa(11); m.banco = 'recusa'; await W.aumRelogio(m.env); T('3.2 recusa na 2ª tentativa → agente', m.A().st === 'agente' && m.digs === 0); }
{ const m = await novo(); await W.aumAceita(m.env, A0()); passa(3); const n = m.envios.length; m.banco = 'ok'; await W.aumTrata(m.env, FONE, 'não quero mais', {}); const A = m.A();
  T('4.1 cliente escreveu na espera → para, agente, sem prometer link', A.st === 'agente' && m.envios.length === n && m.digs === 0, [A.st, m.envios]);
  passa(11); await W.aumRelogio(m.env); T('4.2 não digita depois', m.digs === 0); }
{ const m = await novo(); await W.aumAceita(m.env, A0()); passa(11); m.banco = 'ok'; m.noSim = async () => { const N = m.A(); N.tCli = Date.now() + 1; m.poe(N); m.noSim = null; }; await W.aumRelogio(m.env);
  T('4.3 cliente escreveu durante a simulação: não digita', m.digs === 0 && m.A().st === 'dig', m.A().st); passa(1); await W.aumRelogio(m.env); T('4.4 a volta seguinte chama o agente', m.A().st === 'agente' && m.digs === 0, m.A().st); }
{ const m = await novo(); hora(20); const a = A0(); a.tCli = Date.now() - 9 * 3600000; await W.aumAceita(m.env, a); hora(22); m.banco = 'ok'; const s = m.sims; await W.aumRelogio(m.env); const A = m.A();
  T('5.1 22h e cliente parado há horas: espera as 8h', m.sims === s && m.digs === 0 && new Date(A.prox - 3 * 3600000).getUTCHours() === 8 && A.b884.n === 1, [new Date(A.prox).toISOString(), A.b884]); }
{ const m = await novo({ env: { B884: '0' } }); await W.aumAceita(m.env, A0()); T('6.1 B884 = 0: agente na hora (prova do defeito)', m.A().st === 'agente' && !m.A().b884); }
{ const m = await novo(); await W.aumAceita(m.env, A0()); passa(3); await W.aumTrata(m.env, FONE, '', {}); T('7.1 mensagem vazia não derruba a espera na hora', m.A().st === 'dig' && !!m.A().b884); }
/* AUMENTO DEPOIS: conferência do texto do código (o fluxo passa por FullConsig) */
const S = fs.readFileSync(SRC, 'utf8');
T('8.1 a fila respeita a hora da nova tentativa', S.includes('if (+V.ate884 > Date.now()) continue;'));
T('8.2 volta para a fila até 4 vezes, com o mesmo registro', /x\.trans884 && b884On\(env\) && \(\+V\.n884 \|\| 0\) < 4/.test(S) && /if \(x\.depois && aumSoTrans\(B\.falhas, env\)\) x\.trans884 = 1;/.test(S));
/* AUMENTO DEPOIS rodando de verdade, só com a FullConsig e o cálculo de mentira */
{ const s2 = S.replace('export default {', 'const WORKER8 = {').replace('fcFicha(cpf, c => fcPost(env, c));', '({ nome: "FULANA TESTE", nascimento: "01/01/1965", beneficio: "1234567890", idade: 61, especie: "32" });').replace('if (!aumLigado(env, x.fone) || !(await aumDb(env))) return false; if (await aumTemTag', 'if (await aumTemTag').replace(/(async function aumOfereceSem[\s\S]*?const r = )aumCalc\(/, (z, p1) => p1 + '((q) => ({ ok: 1, banco: "FACTA", parc: 50 }))(') + '\nexport { aumDepoisFila, aumDb, f2Db };\n';
  const t2 = '/tmp/worker_b884b_' + process.pid + '.mjs'; fs.writeFileSync(t2, s2); const X = await import(t2); fs.unlinkSync(t2);
  const m = await novo(); await X.aumDb(m.env); await X.f2Db(m.env); const K = 'aumdep:' + FONE; const V0 = { t: Date.now(), motivo: 'erro do banco na simulação', x: { fone: FONE, fEnvio: FONE, sid: 'dep-884', conv: 'a'.repeat(24), cpf: CPF, nome: 'Fulana' } };
  m.db.prepare('INSERT INTO kv VALUES (?,?,?)').run(K, JSON.stringify(V0), Date.now() + 1e9); const le = () => { const r = m.db.prepare('SELECT v FROM kv WHERE k = ?').get(K); return r ? JSON.parse(r.v) : null; };
  await X.aumDepoisFila(m.env); let V = le(); T('9.1 banco lento: volta para a fila com os dados', V && V.n884 === 1 && V.x.cpf === CPF && V.t === V0.t && !/não entra no aumento/.test(m.log()), [V, m.log()]);
  const s = m.sims; passa(5); await X.aumDepoisFila(m.env); T('9.2 antes de 15 min não tenta', m.sims === s && !!le());
  for (let i = 0; i < 3; i++) { passa(16); await X.aumDepoisFila(m.env); } T('9.3 4 voltas', le() && le().n884 === 4, le());
  passa(16); await X.aumDepoisFila(m.env); T('9.4 na 5ª conclui como antes e sai da fila', !le() && /não entra no aumento ou o banco não deu oferta/.test(m.log()), m.log());
  m.db.prepare('INSERT INTO kv VALUES (?,?,?)').run(K, JSON.stringify(V0), Date.now() + 1e9); m.banco = 'ok'; await X.aumDepoisFila(m.env); T('9.5 banco respondeu: a oferta sai', !le() && m.envios.length === 1 && m.A().st === 'oferta', [m.envios, m.log()]); }
console.log(ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
