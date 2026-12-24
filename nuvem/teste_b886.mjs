// Teste SEM ENVIO do B886 (engenheiro 24/12, falhas 4007 e 4008). uso: node --no-warnings nuvem/teste_b886.mjs  (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { aumAceita, aumTrata, aumRelogio, aumDepoisFila, aumDb, f2Db };\n';
const tmp = '/tmp/worker_b886_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const ST = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ST(f, 0, ...a);   // esperas não atrasam o teste
const RD = Date.now.bind(Date); let desl = 0; Date.now = () => RD() + desl;
const hora = h => { const d = new Date(RD() - 3 * 3600000); desl = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h + 3, 0, 0) - RD(); };
const FONE = '5511900008850', CPF = '11122233344';
function mundo(o = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE zj (fone TEXT PRIMARY KEY, tCli INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const kv = new Map(); const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', SEGREDO_URL: 'seg', AG_URL: '',
    KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); }, async list() { return { keys: [] }; } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, o.env || {});
  const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
  const m = { env, db, kv, envios: [], sims: 0, digs: 0, banco: 'lento', noSim: null };
  globalThis.fetch = async (u, i) => { u = String(u);
    if (/\/api\/whatsapp\/message\//.test(u)) { let b = {}; try { b = JSON.parse(i.body); } catch (e) {} m.envios.push(String(b.message || '')); return J({}); }
    if (/simulate-margin/.test(u)) { m.sims++; if (m.cotaSim) return J({ message: 'Cota da API atingida para esta janela. Aguarde a renovação.' }, 429); if (m.noSim) await m.noSim(); return J({ data: { execution_id: 'e1' } }); }
    if (/integrations\/executions\//.test(u)) return J({ data: m.banco === 'lento' ? { status: 'running' } : m.banco === 'recusa' ? { status: 'failed', error: { message: 'fora das políticas do banco' } } : { status: 'completed', result: { simulations: [{ status: 'success', offer_token: 'tk', table_id: 1, table_name: 'SMART NORMAL', released_amount: 2000, installment: 50, term: 108 }] } } });
    if (/send-margin/.test(u)) { if (m.cotaDig) { m.negadas = (m.negadas | 0) + 1; return J({ message: 'Cota da API atingida para esta janela. Aguarde a renovação.' }, 429); } if (m.erroDig) return J({ message: 'dados inválidos' }, 422); m.digs++; return J({ data: { operation_id: '900' } }); }
    if (/integrations\/operations\//.test(u)) return J({ data: { status: 'completed', bank_external_id: '777', result: { formalization_link: 'https://exemplo.test/l' } } });
    if (/chatId\//.test(u)) return J({}, 404);
    return J({}); };
  m.log = () => JSON.parse(kv.get('log:f2') || '[]').join('\n');
  m.A = () => JSON.parse(db.prepare('SELECT v FROM aum WHERE fone = ?').get(FONE).v);
  m.poe = A => db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?,?,?,?)').run(FONE, A.st, +A.prox || 0, JSON.stringify(A));
  return m; }
const A0 = () => ({ fone: FONE, fEnvio: FONE, sid: 'dep-885', conv: 'a'.repeat(24), cpf: CPF, banco: 'FACTA', parc: 50, nm: 'Fulana', nome: 'Fulana Teste', origem: 'sem', st: 'junto', esp: '32', idade: 61, libOf: '2.000,00', parcOf: '50,00', tCli: Date.now(), conta: { banco: '341', agencia: '1234', conta: '56789', dv: '0', tipo: 'corrente' }, ficha: { nome: 'FULANA TESTE', nascimento: '01/01/1965', beneficio: '1234567890', renda: 1700, cep: '01001000', endereco: 'RUA A', bairro: 'SE', cidade: 'SAO PAULO', uf: 'SP', sexo: 'F' } });
const novo = async (o) => { hora(10); const m = mundo(o); await W.aumDb(m.env); await W.f2Db(m.env); return m; };
const passa = min => { desl += min * 60000 + 1000; };
{ const m = await novo(); m.cotaSim = 1; await W.aumAceita(m.env, A0()); let A = m.A();
  T('1.1 cota na simulação: espera, sem agente', A.st === 'dig' && A.b885 && A.b885.n === 1 && /cota do New Corban/.test(m.log()), [A.st, m.log()]);
  T('1.2 não repete em 8 s', m.sims === 1, m.sims); m.cotaSim = 0; m.banco = 'ok'; passa(11); await W.aumRelogio(m.env); A = m.A();
  T('1.3 cota voltou: digita uma vez e manda o link', m.digs === 1 && A.st === 'link', [m.digs, A.st, m.log()]); }
{ const m = await novo(); m.banco = 'ok'; m.cotaDig = 1; await W.aumAceita(m.env, A0()); let A = m.A();
  T('2.1 cota no envio: espera, sem agente', A.st === 'dig' && A.b885 && A.b885.n === 1 && !/digitação parou/.test(m.log()), [A.st, m.log()]);
  passa(11); await W.aumRelogio(m.env); T('2.2 a contagem continua', m.A().b885 && m.A().b885.n === 2, m.A().b885);
  m.cotaDig = 0; passa(11); await W.aumRelogio(m.env); T('2.3 digita uma vez só', m.digs === 1 && m.A().st === 'link', [m.digs, m.A().st]); passa(12); await W.aumRelogio(m.env); T('2.4 não digita de novo', m.digs === 1); }
{ const m = await novo(); m.banco = 'ok'; m.cotaDig = 1; await W.aumAceita(m.env, A0()); for (let i = 0; i < 12; i++) { passa(11); await W.aumRelogio(m.env); }
  T('3.1 tem fim: 7 envios negados → agente', m.A().st === 'agente' && !m.A().b885 && m.negadas === 7 && m.digs === 0, [m.A().st, m.negadas]); }
{ const m = await novo(); m.banco = 'ok'; m.cotaDig = 1; await W.aumAceita(m.env, A0()); passa(3); m.cotaDig = 0; await W.aumTrata(m.env, FONE, 'não quero mais', {}); passa(11); await W.aumRelogio(m.env);
  T('4.1 cliente escreveu na espera: não digita, agente', m.A().st === 'agente' && m.digs === 0, m.A().st); }
{ const m = await novo(); m.banco = 'ok'; m.erroDig = 1; await W.aumAceita(m.env, A0()); T('5.1 outro erro no envio → agente na hora, como antes', m.A().st === 'agente' && !m.A().b885, m.log()); }
{ const m = await novo({ env: { B886: '0' } }); m.cotaSim = 1; await W.aumAceita(m.env, A0()); T('6.1 B886 = 0: agente (prova do defeito na simulação)', m.A().st === 'agente'); }
{ const m = await novo({ env: { B886: '0' } }); m.banco = 'ok'; m.cotaDig = 1; await W.aumAceita(m.env, A0()); T('6.2 B886 = 0: agente (prova do defeito no envio)', m.A().st === 'agente'); }
console.log(ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
