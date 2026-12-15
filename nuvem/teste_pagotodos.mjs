// Teste SEM ENVIO do B555: aviso de pago para qualquer banco (C6 no Botmaker). uso: node --no-warnings nuvem/teste_pagotodos.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { pagoAviso };\n';
fs.writeFileSync('/tmp/worker_pago_teste.mjs', src); const W = await import('/tmp/worker_pago_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
const AG = Date.now(); const fmt = t => { const d = new Date(t); const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) + ':00'; };
function mundo(o) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER)');
  if (o.f2) db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run('5521900000001', 'pos', AG, JSON.stringify(o.f2));
  db.prepare('INSERT INTO ag VALUES (?,?,?,0,0)').run('5521900000001', AG - 3600e3, 'bm:BBBBBBBBBBBBBBBBBBB1');
  const M = { bm: [] }; const kv = new Map();
  const env = { BM_TOKEN: 'x', ZR_API_KEY: 'z', NC_TOKEN: 'n', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } };
  globalThis.fetch = async (u, init = {}) => { u = String(u); const R = (x, st = 200) => new Response(JSON.stringify(x), { status: st, headers: { 'content-type': 'application/json' } });
    if (u.includes('newcorban') && u.includes('/observations')) return R({ data: o.obs || [] });
    if (u.includes('api.botmaker.com') && u.includes('/messages?')) return R({ items: (o.bmJa ? [{ from: 'agent', creationTime: new Date(AG - 3600e3).toISOString(), content: { text: 'Parabéns! Seu empréstimo foi aprovado e o valor será enviado para a sua conta' } }] : []).concat([{ from: 'user', creationTime: new Date(AG - 3600e3).toISOString(), content: { text: 'oi' } }]) });
    if (u.includes('api.botmaker.com') && init.method === 'POST') { M.bm.push(String(init.body || '')); return R({ id: 'ok' }); }
    if (u.includes('api.botmaker.com')) return R({ items: [], lastUserMessageDatetime: new Date(AG - 3600e3).toISOString() });
    return R({}); };
  return { env, M, db }; }
const D = (banco, pagoHa, ex = {}) => ({ id: 777, stage: 'paid', customer: { name: 'JORGE TESTE', phones: [{ area_code: 21, number: '900000001' }] }, proposal: { bank: { name: banco }, released_amount: 10132.32, installment_amount: 229.93 }, bank_reference: { proposal_number: '980000001', bank_status_description: 'PAGO', status_date: fmt(AG - pagoHa * 3600e3) }, dates: { payment_date: fmt(AG - pagoHa * 3600e3) }, payment: { bank_code: 341 }, ...ex });
const pv = (w) => (w.db.prepare("SELECT v FROM kv WHERE k = 'pagoav_777'").get() || {}).v;
{ const w = mundo({}); const r = await W.pagoAviso(w.env, 777, D('Banco C6', 0.5)); T('P01 C6 pago há 30 min no Botmaker → /22N enviada pela nuvem', r === 1 && w.M.bm.some(b => /valor será enviado/.test(b) && /Jorge/.test(b)), { r, bm: w.M.bm.map(b => b.slice(0, 160)) }); }
{ const w = mundo({}); const r = await W.pagoAviso(w.env, 777, D('Banco C6', 9)); T('P02 C6 pago há 9 h → antigo, nada enviado', r === 0 && !w.M.bm.length && pv(w) === 'pago antigo', { r, v: pv(w) }); }
{ const w = mundo({ bmJa: 1 }); const r = await W.pagoAviso(w.env, 777, D('Banco C6', 0.5)); T('P03 /22N já mandada nas últimas 48 h → não repete', !w.M.bm.length, { r, bm: w.M.bm }); }
{ const w = mundo({ f2: { fone: '5521900000001', propNc: 777, pos: { t: AG } } }); const r = await W.pagoAviso(w.env, 777, D('Banco C6', 0.5)); T('P04 proposta da própria nuvem (f2) → pós-pagamento dela cuida, não duplica', r === 0 && !w.M.bm.length && pv(w) === 'f2 cuida', { r, v: pv(w) }); }
{ const w = mundo({}); const r = await W.pagoAviso(w.env, 777, D('Qualibank', 1)); T('P05 Qualibank pago → /22N', r === 1 && w.M.bm.length === 1); }
{ const w = mundo({ obs: [{ source: 'API', text: 'CONTRATO PAGO', created_at: new Date(AG - 1800e3).toISOString() }] }); const r = await W.pagoAviso(w.env, 777, D('FACTA', 0.5)); T('P06 FACTA continua com o "confira agora"', r === 1 && w.M.bm.some(b => /acabou de confirmar a transfer/.test(b)), w.M.bm.map(b => b.slice(0, 120))); }
{ const w = mundo({}); w.env.PAGO_TODOS = '0'; const r = await W.pagoAviso(w.env, 777, D('Banco C6', 0.5)); T('P07 PAGO_TODOS=0 → volta ao só FACTA', r === 0 && !w.M.bm.length); }
console.log('teste_pagotodos: ' + ok + ' certos · ' + er + ' errados');
