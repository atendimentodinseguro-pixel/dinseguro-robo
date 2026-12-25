// Teste SEM ENVIO do B930: "não é documento pendente — não mexi" não vira "o robô anexou"; C6 voltou a pedir → ordem nova ao robô. Dados falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b804.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b930_teste.mjs', SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { docVarre, docRes, docLe, docQuerLe, kvPut1438 };\n'); const W = await import('/tmp/worker_b930_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const RealDate = Date; const base = new RealDate('2026-12-23T10:00:00-03:00').getTime(); let agora = base; globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
const notas = []; globalThis.fetch = async (u, o) => { if (o && o.method === 'POST') notas.push(String(o.body || '')); if (/\/messages/.test(String(u))) return new Response(JSON.stringify(leFalha ? {} : { messages: MSGS }), { status: leFalha ? 500 : 200 }); return new Response(JSON.stringify({ data: [] }), { status: 200 }); };
let leFalha = false, MSGS = [];
const mem = {}; const env = { ZR_API_KEY: 'k', NC_TOKEN: 'n', DOC_ROBO_C6: '1', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } };
const poe = L => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), agora + 864e5);
const viva = t => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('batida_viva', ?, ?)").run(String(t), agora + 864e5);
const esteira = async (ativ, form, tl) => W.kvPut1438(env, 'c6_esteira', JSON.stringify({ t: agora, tl: tl ?? agora, p: { '980000001': { s: 'PEN', a: ativ, f: form || '' } } }));
const N = '980000001'; const item = o => Object.assign({ id: N, num: N, banco: 'C6', canal: 'Zap', ref: '5541900000001', conv: 'a'.repeat(24), nome: 'Maria', t: agora - 60000, t0: agora - 60000, n: 0, rb: 1, oid: N + '_abc', ens: 0, arqs: [{ u: 'https://s3.zapresponder.com.br/x.pdf', mime: 'application/pdf', c: 'zr' }, { u: 'https://s3.zapresponder.com.br/x.pdf', mime: 'application/pdf', c: 'zr' }] }, o);
const um = async () => (await W.docLe(env)).find(x => x.num === N) || {};
viva(agora - 30000);

const ID = 'b'.repeat(24), ID2 = 'c'.repeat(24), URL1 = 'https://s3.zapresponder.com.br/x.pdf';
const foto = (id, u) => ({ _id: id, autor: 'usuario', createdAt: new RealDate(base - 3600000).toISOString(), mensagem: { url: u } });
const nota = tx => ({ _id: 'd'.repeat(24), autor: 'comentario', createdAt: new RealDate(base - 60000).toISOString(), mensagem: { text: tx, texto: tx, body: tx, mensagem: tx } });
const quer = async () => (await W.docQuerLe(env)).filter(x => x.num === N);
async function roda(o, msgs) { db.exec("DELETE FROM kv WHERE k = 'doc_quer'"); viva(agora - 30000); MSGS = msgs; await esteira('DOCUMENTOS PENDENTES', 'PENDENTE DOCUMENTOS'); poe([item(Object.assign({ rb: 6, t6: agora - 11 * 60000 }, o))]); await W.docVarre(env); return { x: await um(), q: await quer() }; }
const VETO = '🧑‍💻 AGENTE NUVEM 13:59 — ⛔⛔ NÃO ANEXAR A IMAGEM DAS 09:17 (' + ID + '): é um print de erro do WhatsApp, NÃO é documento.';
let r = await roda({}, [foto(ID, URL1), nota(VETO)]); T('caso real: print vetado sai da fila e espera a foto nova', !r.x.num && r.q.length === 1 && r.q[0].t === base - 60000 + 5 * 60000, r);
const F3 = { rb: 3, rbR: 1, rbD: 'abri 2 vezes', tF: agora - 40 * 60000, agF: 1 };
r = await roda(F3, [foto(ID, URL1), nota(VETO)]); T('nova tentativa também respeita', !r.x.num && r.q.length === 1, r);
r = await roda({}, [foto(ID, URL1)]); T('sem nota: manda o robô como antes', r.x.rb === 1 && !r.q.length, r);
r = await roda(F3, [foto(ID, URL1)]); T('sem nota, nova tentativa como antes', r.x.rb === 1, r);
r = await roda({}, [foto(ID, URL1), foto(ID2, 'https://s3.zapresponder.com.br/outro.jpg'), nota(VETO.replace(ID, ID2))]); T('veto de OUTRO arquivo não barra o certo', r.x.rb === 1, r);
r = await roda({}, [foto(ID, URL1), nota('AGENTE NUVEM 13:44 — NUVEM: a foto das 13:42 NÃO é documento, não anexar.\nSTEFANY: anexar ' + ID)]); T('nota sem o id no veto não barra', r.x.rb === 1, r);
r = await roda({}, [foto(ID, URL1), Object.assign(nota(VETO), { autor: 'usuario' })]); T('texto do cliente não vale como veto', r.x.rb === 1, r);
leFalha = true; r = await roda({}, [foto(ID, URL1), nota(VETO)]); T('conversa não lida: como antes', r.x.rb === 1, r); leFalha = false;
env.B930 = '0'; r = await roda({}, [foto(ID, URL1), nota(VETO)]); T('B930 = 0 volta ao antigo', r.x.rb === 1, r);
console.log('B930: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
