// Teste SEM ENVIO do B587: a régua da portabilidade acha a troca em qualquer página da lista do New Corban (cursor) e a troca C6 assinada cujo Refin da Port não mudou na janela (busca pelo CPF). uso: node --no-warnings nuvem/teste_b587.mjs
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
const P = n => Array.from({ length: 100 }, (_, i) => enche(n * 1000 + i));
// 1) troca na 3ª página, Refin da Port na mesma lista e já assinado
{ const p = port(15464080, '11111111111'), r = refin(15464081, '11111111111', 'ANDAMENTO'); const { env, db, chamadas } = mundo({ pags: [P(1), P(2), [p, r]], det: { 15464080: p } }); await W.rptAcha(env); T('1 achou a troca da 3ª página', rpt(db).includes('rpt:15464080'), rpt(db)); T('1 leu as 3 páginas', chamadas.filter(u => /per_page=100&/.test(u)).length === 3, chamadas.length); T('1 1ª volta varre 20 dias', !!db.prepare("SELECT v FROM kv WHERE k='rpt_varre20_t'").get()); T('1 hora de Brasília no filtro', chamadas.some(u => /updated_since=[^&]*-03%3A00/.test(u)), chamadas[0]); }
// 2) troca C6 cujo Refin da Port não está na lista (não mudou) → busca pelo CPF
{ const p = port(15393035, '22222222222'), r = refin(15393036, '22222222222', 'ANDAMENTO'); const { env, db } = mundo({ pags: [[p]], porCpf: [p, r], det: { 15393035: p } }); await W.rptAcha(env); T('2 achou pelo CPF o refin assinado', rpt(db).includes('rpt:15393035'), rpt(db)); }
// 3) refin ainda PENDENTE FORMALIZACAO → não começa
{ const p = port(15432016, '33333333333'), r = refin(15432017, '33333333333', 'PENDENTE FORMALIZACAO'); const { env, db } = mundo({ pags: [[p, r]], det: { 15432016: p } }); await W.rptAcha(env); T('3 não assinado não começa', !rpt(db).includes('rpt:15432016'), rpt(db)); }
// 4) refin REPROVADO → não começa
{ const p = port(15486693, '44444444444'), r = refin(15486694, '44444444444', 'REPROVADA'); const { env, db } = mundo({ pags: [[p]], porCpf: [p, r], det: { 15486693: p } }); await W.rptAcha(env); T('4 refin reprovado não começa', !rpt(db).includes('rpt:15486693'), rpt(db)); }
// 5) chave desligada: só a 1ª página (como antes) → não acha a da 3ª
{ const p = port(15464080, '11111111111'), r = refin(15464081, '11111111111', 'ANDAMENTO'); const { env, db, chamadas } = mundo({ env: { RPT_PAG: '0' }, pags: [P(1), P(2), [p, r]], det: { 15464080: p } }); await W.rptAcha(env); T('5 RPT_PAG=0 volta ao de antes (1 página)', chamadas.filter(u => /per_page=100&/.test(u)).length === 1 && !rpt(db).includes('rpt:15464080'), chamadas.length); }
// 6) 2ª volta logo depois (dentro de 6 h) olha só 3 dias
{ const { env, db, chamadas } = mundo({ pags: [[]] }); db.prepare("INSERT INTO kv VALUES ('rpt_varre20_t', ?, 0)").run(String(Date.now() - 3600000)); await W.rptAcha(env); const u = chamadas.find(x => /updated_since=/.test(x)) || ''; const d = decodeURIComponent((u.match(/updated_since=([^&]*)/) || [])[1] || ''); const dias = (Date.now() - 3 * 3600000 - Date.parse(d.slice(0, 19) + 'Z')) / 86400000; T('6 dentro de 6 h a janela é de 3 dias', Math.abs(dias - 3) < 0.01, d); }
console.log(er ? 'FALHOU ' + er + ' / ' + (ok + er) : 'OK ' + ok + '/' + ok);
