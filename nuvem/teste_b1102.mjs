// Teste SEM ENVIO da B1102 (engenheiro 28/12, falha 4784): o aumento ainda sem aceite de um CPF não segura o CONSULTAR CPF de outro, e resposta ambígua não digita. uso: node --no-warnings nuvem/teste_b1102.mjs (W8SRC=outra cópia). SQLite de verdade em memória, internet de mentira. Dados inventados.
import fs from 'node:fs'; import { DatabaseSync } from 'node:sqlite';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const ARQ = '/tmp/worker_b1102_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER1102 = {') + '\nexport { jobVivoCpf, aumTrata, aumPoe, aumLe, f2Poe, f2Pega };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
const A1 = '01234567890', B2 = '98765432100', FONE = '5511970008830', H = 3600000; let pedidos = [];
globalThis.fetch = async (url, o) => { pedidos.push(String(url) + ' ' + String((o && o.body) || '')); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');   /* um banco só: o worker guarda que já criou as tabelas */
const banco = () => { for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'").all()) db.exec('DELETE FROM ' + name); const st = (sql, a) => { const n = sql.replace(/\?(?!\d)/g, '?'); const run = m => { const p = db.prepare(n); const uso = /\?\d/.test(n) ? a.slice(0, Math.max(0, ...[...n.matchAll(/\?(\d+)/g)].map(x => +x[1]))) : a; if (/\?\d/.test(n) && uso.length !== a.length) throw new Error('parâmetro a mais'); return p[m](...uso.map(v => v === undefined ? null : v)); }; return { first: async () => run('get') || null, all: async () => ({ results: run('all') }), run: async () => { const r = run('run'); return { meta: { changes: Number(r.changes) } }; } }; };
  return { prepare: sql => Object.assign(st(sql, []), { bind: (...a) => st(sql, a) }), batch: async L => { const r = []; for (const x of L) r.push(await x.run()); return r; } }; };
const aum = (o = {}) => Object.assign({ fone: FONE, fEnvio: FONE, sid: 's', conv: 'c', nome: 'CLIENTE', nm: 'Cliente', cpf: A1, banco: 'QUALIBANK', st: 'oferta', origem: 'sem', libOf: '2.000,00', parcOf: '50,00', prazo: 108, tOf: Date.now() - 2 * H, prox: Date.now() + H }, o);
const viva = async (o, cpf, ag, e = {}) => { const env = Object.assign({ DB: banco() }, e); await W.aumPoe(env, aum(o)); return W.jobVivoCpf(env, cpf, FONE, ag); };
let r = await viva({}, B2, 1); T('1 agente pede outro CPF, aumento só oferecido: consulta', r === '', r);
r = await viva({}, B2, 0); T('2 CPF mandado pelo cliente: segura como antes (B625)', /OUTRO CPF final 7890/.test(r), r);
r = await viva({}, A1, 1); T('3 mesmo CPF: segura', /aumento \(oferta/.test(r), r);
for (const st of ['dig', 'link', 'aguarda', 'junto', 'combo']) { r = await viva({ st }, B2, 1); T('4 outro CPF com aumento em ' + st + ': segura', /OUTRO CPF/.test(r), r); }
r = await viva({}, B2, 1, { B1102: '0' }); T('5 B1102 = 0: como antes', /OUTRO CPF/.test(r), r);
{ const env = { DB: banco() }; await W.aumPoe(env, aum()); await env.DB.prepare('INSERT INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('portjob:' + A1, JSON.stringify({ cpf: A1, t0: Date.now() - H, estado: 'extrato', fone: FONE }), Date.now() + H).run(); r = await W.jobVivoCpf(env, B2, FONE, 1); T('6 troca de outro CPF no telefone: segura', /troca\/portabilidade de OUTRO CPF/.test(r), r); }
const resp = async (tx, o = {}, e = {}) => { const env = Object.assign({ DB: banco(), AUM_ON: '1' }, e); await W.aumPoe(env, aum(o.a)); if (!o.semP) { await W.f2Pega(env, FONE); await W.f2Poe(env, Object.assign({ fone: FONE, fEnvio: FONE, sid: 's', conv: 'c', cpf: B2, st: 'sim', lib: '5.000,00', parc: '120,00', tSim: Date.now() - H, tSt: Date.now() - H, tPed: Date.now() - H }, o.p)); } pedidos = []; const v = await W.aumTrata(env, FONE, tx, { sid: 's', conv: 'c', fEnvio: FONE }); const A = await W.aumLe(env, FONE); const k = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().some(t => JSON.stringify(db.prepare('SELECT * FROM ' + t.name).all()).includes('b1102_resp')); return { v, st: A.st, tAce: A.tAce, k: !!k, n: pedidos.length }; };
for (const tx of ['sim', '1', 'não', '3']) { r = await resp(tx); T('7 "' + tx + '" com duas ofertas: não digita, não encerra, chama o agente', r.v === true && r.st === 'oferta' && !r.tAce && r.k, r); }
r = await resp('sim', { semP: 1 }); T('8 só o aumento: o SIM vale', !r.k && r.st !== 'oferta', r);
r = await resp('sim', { p: { cpf: A1 } }); T('9 simulação do MESMO CPF: como antes', !r.k, r);
r = await resp('sim', { p: { tSim: Date.now() - 5 * H } }); T('10 simulação anterior ao aumento: como antes', !r.k, r);
r = await resp('sim', { p: { st: 'fim' } }); T('11 simulação encerrada: como antes', !r.k, r);
r = await resp('sim', {}, { B1102: '0' }); T('12 B1102 = 0: como antes', !r.k, r);
r = await resp('98765432100'); T('13 CPF solto segue para a consulta', r.v === false && !r.k, r);
T('14 a consulta avisa quando o pedido é do agente', /jobVivoCpf\(env, x\.cpf, x\.fone, x\.agenteCpf \? 1 : 0\)/.test(SRC));
console.log('teste_b1102: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
