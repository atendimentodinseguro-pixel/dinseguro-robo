// Teste SEM ENVIO do B604: cliente com AUMENTO em andamento na nuvem → conversa do Botmaker entra na lista da nuvem (bmNuvem), telefone na nuvemAum, e o pedido de CPF dele sai da fila do robô. Dados fictícios. uso: node --no-warnings nuvem/teste_b604.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nconst nuvemPadrao = { fetch: (...a) => WORKER8.fetch(...a) };\nexport { nuvemPadrao };\n';
fs.writeFileSync('/tmp/worker_b604_teste.mjs', src); const W = await import('/tmp/worker_b604_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
globalThis.fetch = async () => new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
function mundo(envX, aumSt) { const db = new DatabaseSync(':memory:'); for (const t of ['CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)', 'CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)', 'CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)', 'CREATE TABLE zj (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)']) db.exec(t);
  const ag = Date.now(); const fila = { ordens: [{ t: ag, fone: '5511900000077', cpf: '00000000191', fonte: 'informado' }, { t: ag, fone: '5511900000088', cpf: '00000000272', fonte: 'informado' }], gente: [] };
  db.prepare('INSERT INTO kv VALUES (?,?,?)').run('fila', JSON.stringify(fila), ag + 1e9); db.prepare('INSERT INTO kv VALUES (?,?,?)').run('bm_donos', JSON.stringify({ OUTRACONVERSA01: ag }), ag + 1e9);
  if (aumSt) db.prepare('INSERT INTO aum VALUES (?,?,?,?)').run('5511900000077', aumSt, ag - 60000, JSON.stringify({ fone: '5511900000077', sid: 'bm:CONVERSATESTE77', st: aumSt }));
  const mk = sql => { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; };
  const env = Object.assign({ SEGREDO_URL: 'seg', BM_NUVEM: '1', DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, envX || {}); return { env, db }; }
const pega = async m => (await W.nuvemPadrao.fetch(new Request('https://x/fila/seg'), m.env, { waitUntil() {} })).json();
{ const m = mundo({}, 'oferta'); const r = await pega(m);
  T('1 nuvemAum tem o telefone', Array.isArray(r.nuvemAum) && r.nuvemAum.includes('5511900000077'), r.nuvemAum);
  T('1 conversa do Botmaker entra na bmNuvem', Array.isArray(r.bmNuvem) && r.bmNuvem.includes('CONVERSATESTE77') && r.bmNuvem.includes('OUTRACONVERSA01'), r.bmNuvem);
  T('1 pedido dele sai da fila do robô, o outro fica', Array.isArray(r.ordens) && r.ordens.length === 1 && r.ordens[0].fone === '5511900000088', r.ordens);
  T('1 sem campo interno', !('aumH' in r)); }
{ const m = mundo({}, 'fim'); const r = await pega(m); T('2 aumento encerrado não conta', r.ordens.length === 2 && !r.bmNuvem.includes('CONVERSATESTE77') && !(r.nuvemAum || []).length, r); }
{ const m = mundo({ FILA_DONO: '0' }, 'oferta'); const r = await pega(m); T('3 desligado', r.ordens.length === 2 && !r.bmNuvem.includes('CONVERSATESTE77'), r); }
{ const m = mundo({}, null); const r = await pega(m); T('4 sem aumento nada muda', r.ordens.length === 2 && r.bmNuvem.length === 1, r); }
console.log('B604:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
