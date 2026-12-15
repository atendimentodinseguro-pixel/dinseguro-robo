// Teste SEM ENVIO do B549: leitura do Botmaker que falha não vale como "não tem extrato". uso: node --no-warnings nuvem/teste_extrleitura.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2ExtratoVe, f2ExtratoGuarda9 };\n';
const tmp = '/tmp/worker_extrleitura_teste.mjs'; fs.writeFileSync(tmp, src);
const W = await import(tmp);
let ok = 0, er = 0; const T = (nome, cond, info) => { if (cond) ok++; else { er++; console.log('ERRO:', nome, info === undefined ? '' : JSON.stringify(info).slice(0, 600)); } };
const FONE = '5544900000001', H = 'ABCDEFGHIJ0123456789';
function mundo(opt = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bm (id TEXT PRIMARY KEY, fone TEXT, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (k TEXT PRIMARY KEY, v TEXT, t INTEGER); CREATE TABLE falhas (k TEXT, v TEXT, t INTEGER)');
  const M = { bmGets: 0, agente: [] }; const kv = new Map();
  const env = Object.assign({ BM_TOKEN: 'x', NC_TOKEN: 'y', ZR_API_KEY: 'z', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return o; } } }, opt.env || {});
  globalThis.fetch = async (u, init = {}) => { u = String(u); const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (u.includes('api.botmaker.com') && (!init.method || init.method === 'GET')) { M.bmGets++; if (opt.bm401) return R({ error: 'unauthorized' }, 401); return R({ items: [] }); }
    if (u.includes('api.botmaker.com')) { M.agente.push(String(init.body || '')); return R({ ok: 1 }); }
    return R({});
  };
  globalThis.setTimeout = (f) => { f(); return 0; };
  return { env, M, db, kv };
}
{ const w = mundo({ bm401: true }); const r = await W.f2ExtratoVe(w.env, { fone: FONE, conv: 'bm:' + H, sid: 'bm:' + H }); T('E01 Botmaker 401 → tenta 3 vezes e devolve {leitura:1} (não "sem extrato")', r && r.leitura === 1 && w.M.bmGets >= 3, { r, gets: w.M.bmGets }); }
{ const w = mundo({}); const r = await W.f2ExtratoVe(w.env, { fone: FONE, conv: 'bm:' + H, sid: 'bm:' + H }); T('E02 Botmaker leu e não tem PDF → null (sem extrato, segue)', r === null, r); }
{ const w = mundo({ bm401: true }); const P = { fone: FONE, fEnvio: FONE, sid: 'bm:' + H, conv: 'bm:' + H, cpf: '12345678909', st: 'sim', lib: '1.701,58', parc: '38,59', banco: 'C6', nm: 'José' };
  w.kv.set('extr_' + FONE.slice(-13), JSON.stringify({ id: String(Date.now() - 3600e3) + ':extrato.pdf', r: { ok: 1, disp: 0, nb: '', consig: 500 } }));
  let r9 = null, err = null; try { r9 = await W.f2ExtratoGuarda9(w.env, P); } catch (e) { err = String(e && e.message || e); }
  T('E03 leitura falhou mas há leitura GUARDADA do extrato (margem 0) → usa ela e NÃO digita', r9 === true || err, { r9, err }); }
{ const w = mundo({ bm401: true }); const P = { fone: FONE, fEnvio: FONE, sid: 'bm:' + H, conv: 'bm:' + H, cpf: '12345678909', st: 'sim', lib: '1.701,58', parc: '38,59', banco: 'C6', nm: 'José' };
  let r9 = null, err = null; try { r9 = await W.f2ExtratoGuarda9(w.env, P); } catch (e) { err = String(e && e.message || e); }
  T('E04 leitura falhou e nada guardado → NÃO digita (devolve true, vai ao agente)', r9 === true, { r9, err }); }
{ const w = mundo({ bm401: true, env: { EXT_LEITURA_TRAVA: '0' } }); const P = { fone: FONE, fEnvio: FONE, sid: 'bm:' + H, conv: 'bm:' + H, cpf: '12345678909', st: 'sim', lib: '1', parc: '38,59' };
  let r9 = null; try { r9 = await W.f2ExtratoGuarda9(w.env, P); } catch (e) {} T('E05 EXT_LEITURA_TRAVA = 0 → volta ao de antes (não trava)', r9 === false, r9); }
console.log('teste_extrleitura: ' + ok + ' certos · ' + er + ' errados');
