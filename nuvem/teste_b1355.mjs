// Teste SEM ENVIO da B1355 (parcela pedida sai como foi pedida) e da B1356 (TROCA com o número do benefício). Código REAL da nuvem; banco e internet de mentira; dados inventados.
// uso: node --no-warnings nuvem/teste_b1355.mjs (W8SRC=outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
let SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const troca = (a, b) => { if (SRC.split(a).length !== 2) throw new Error('molde: ' + a); SRC = SRC.replace(a, () => b); };
troca('export default {', 'const WK = {'); troca('async function f2NcSimula(env, P, max) {', "async function f2NcSimula(env, P, max) { globalThis.SIM.push(P.parc); const p = +String(P.parc).replace(/\\./g, '').replace(',', '.'); return { simulations: [{ status: 'success', eligibility: 'enabled_eligible', offer_token: 't', rate: 1.85, table_name: 'NOVO', installment: p, released_amount: Math.floor(p * 4396) / 100 }] }; }\nasync function velhoSimula(env, P, max) {");
const ARQ = os.tmpdir() + '/w_b1355_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, SRC + '\nexport { agFaz, f2Poe, f2Pega, f2ValorFaz };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 700)); } };
function mk(x) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  globalThis.fetch = async () => new Response('{}', { status: 200 }); globalThis.SIM = [];
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'x', DB: { prepare(sql) { let a = []; const q = { bind(...y) { a = y; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(y => y.run())) } }, x || {});
  return { db, env, pj: c => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get('portjob:' + c); return r ? JSON.parse(r.v) : null; } }; }
const F = '5511900000001', CPF = '11144477735';
// ---- B1355
async function valor(parc, x) { const { env } = mk(x); const P = { st: 'sim', fone: F, fEnvio: F, sid: 's', conv: 'c'.repeat(24), nome: 'Fulana', cpf: CPF, banco: 'FACTA', lib: '24.940,79', parc: '567,34', libMax: '24.940,79', parcMax: '567,34', prazo: '108', idade: 62, esp: '41', ficha: { nome: 'FULANA', nascimento: '01/01/1964', beneficio: '1234567890' } }; await W.f2Poe(env, P); const tx = []; await W.f2ValorFaz(env, P, 0, 'pedido do agente', { manda: async t => { tx.push(t); return true; } }, parc); return { tx: tx.join('\n'), parc: P.parc, lib: P.lib, sim: globalThis.SIM.slice() }; }
let r = await valor(552.28); T('1 caso real: 552,28 sai com 552,28, conferido no banco', r.parc === '552,28' && /552,28/.test(r.tx) && !/567,34/.test(r.tx) && r.sim[0] === '552,28', r);
r = await valor(552.28, { B1355: '0' }); T('2 desligada: volta o defeito (567,34)', r.parc === '567,34', r);
r = await valor(567.33); T('3 um centavo a menos também vale', r.parc === '567,33', r);
r = await valor(567.34); T('4 igual à máxima: a máxima, sem gastar simulação', r.parc === '567,34' && !r.sim.length, r);
r = await valor(600); T('5 acima da máxima: a máxima', r.parc === '567,34', r);
r = await valor(300); T('6 bem abaixo: como antes', r.parc === '300,00', r);
// ---- B1356
async function tr(cmd, x) { const { env, pj, db } = mk(x); await W.f2Poe(env, { st: 'vig', fone: F, fEnvio: F, sid: 's', conv: 'c1', nome: 'Fulano', nm: 'Fulano', cpf: CPF, banco: 'FACTA', proposta: '111', oferta: { itens: [] } }); await W.agFaz(env, F, 'c1', cmd); return { j: pj(CPF), n: Number((db.prepare("SELECT SUM(n) n FROM cnt WHERE k = 'b1356_nb'").get() || {}).n || 0) }; }
const so = a => (a.j && a.j.so || []).join(' ');
r = await tr('TROCA 600002460679 392088734-0 NB 1234567890'); T('7 dois contratos e o benefício', so(r) === '600002460679 392088734-0' && r.j.nb === '1234567890' && r.n === 1, r);
r = await tr('TROCA 600002460679 benefício: 123.456.789-0'); T('8 benefício por extenso, com pontos', so(r) === '600002460679' && r.j.nb === '1234567890', r);
r = await tr('TROCA NB 1234567890 600002460679'); T('9 benefício antes do contrato', so(r) === '600002460679' && r.j.nb === '1234567890', r);
r = await tr('TROCA 600002460679'); T('10 sem benefício: como antes', so(r) === '600002460679' && !r.j.nb && r.n === 0, r);
r = await tr('TROCA 600002460679 benefício final 7890'); T('11 só o final: como antes', so(r) === '600002460679' && !r.j.nb, r);
r = await tr('TROCA do benefício 392088734-0'); T('11b um número só: é o contrato, como antes', so(r) === '392088734-0' && !r.j.nb, r);
r = await tr('TROCA 600002460679 NB 1234567890', { B1356: '0' }); T('12 desligada: o benefício vira contrato (o defeito)', so(r).includes('1234567890') && !r.j.nb, r);
console.log('teste_b1355: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
