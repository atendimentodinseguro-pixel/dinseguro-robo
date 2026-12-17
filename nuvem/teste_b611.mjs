// Teste SEM ENVIO do B611: a régua da portabilidade acha a troca em qualquer página da lista do New Corban (cursor) e a troca C6 assinada cujo Refin da Port não mudou na janela (busca pelo CPF). uso: node --no-warnings nuvem/teste_b611.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { rptAcha };\n';
fs.writeFileSync('/tmp/worker_b587_teste.mjs', src); const W = await import('/tmp/worker_b587_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
const enche = id => ({ id, stage: 'awaiting_formalization', customer: { cpf: '000' + id }, proposal: { product: { id: 1 }, bank: { name: 'Banco C6' } }, bank_reference: { bank_status: 'PENDENTE FORMALIZACAO' } });
const port = (id, cpf, st) => ({ id, stage: st || 'awaiting_formalization', customer: { cpf, name: 'CLIENTE TESTE', phones: [{ area_code: '11', number: '900000077' }] }, proposal: { product: { id: 10 }, bank: { id: 626, name: 'Banco C6' } }, contracts: [{ origin_bank_code: '1' }], bank_reference: { bank_status: 'ANDAMENTO' }, dates: { created_at: new Date(Date.now() - 6 * 86400000 - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ') } });
const refin = (id, cpf, bs) => ({ id, stage: 'awaiting_formalization', customer: { cpf }, proposal: { product: { id: 9 }, bank: { id: 626, name: 'Banco C6' } }, bank_reference: { bank_status: bs } });
function mundo(o) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
  const env = Object.assign({ NC_TOKEN: 'x', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const pags = o.pags; const chamadas = [];
  globalThis.fetch = async (url) => { const u = String(url); chamadas.push(u); let j = {};
    if (/\/proposals\?per_page=100&/.test(u)) { const m = u.match(/cursor=(\d+)/); const i = m ? +m[1] : 0; j = { data: pags[i] || [], meta: { next_cursor: i + 1 < pags.length ? String(i + 1) : null } }; }
    else if (/search_type=cpf/.test(u)) j = { data: o.porCpf || [] };
    else { const m = u.match(/\/proposals\/(\d+)$/); if (m) j = { data: (o.det || {})[m[1]] || {} }; }
    return new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } }); };
  return { env, db, chamadas }; }
const rpt = db => db.prepare("SELECT k FROM kv WHERE k LIKE 'rpt:%'").all().map(x => x.k);
// B611: refin do C6 recém-digitado ('PENDENTE', 'PENDENTE · AGUARDA FORM DIG WEB') ou sem status = não assinou → a régua não começa
{ const p = port(15511786, '55555555555'), r = refin(15511787, '55555555555', 'PENDENTE'); const { env, db } = mundo({ pags: [[p, r]], det: { 15511786: p } }); await W.rptAcha(env); T('B611 refin PENDENTE não começa', !rpt(db).includes('rpt:15511786'), rpt(db)); }
{ const p = port(15431730, '66666666666'), r = refin(15431731, '66666666666', ''); const { env, db } = mundo({ pags: [[p, r]], det: { 15431730: p } }); await W.rptAcha(env); T('B611 refin sem status não começa', !rpt(db).includes('rpt:15431730'), rpt(db)); }
{ const p = port(15464080, '11111111111'), r = refin(15464081, '11111111111', 'ANDAMENTO'); const { env, db } = mundo({ pags: [[p, r]], det: { 15464080: p } }); await W.rptAcha(env); T('B611 refin ANDAMENTO (assinado) começa', rpt(db).includes('rpt:15464080'), rpt(db)); }
{ const p = port(15511786, '55555555555'), r = refin(15511787, '55555555555', 'PENDENTE'); const { env, db } = mundo({ env: { RPT_C6_PEND: '0' }, pags: [[p, r]], det: { 15511786: p } }); await W.rptAcha(env); T('B611 RPT_C6_PEND=0 volta ao de antes', rpt(db).includes('rpt:15511786'), rpt(db)); }
console.log(er ? 'FALHOU ' + er + ' / ' + (ok + er) : 'OK ' + ok + '/' + ok);
