// Teste SEM ENVIO do B804: "não é documento pendente — não mexi" não vira "o robô anexou"; C6 voltou a pedir → ordem nova ao robô. Dados falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b804.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b804_teste.mjs', SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { docVarre, docRes, docLe, kvPut1438 };\n'); const W = await import('/tmp/worker_b804_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const RealDate = Date; const base = new RealDate('2026-12-23T10:00:00-03:00').getTime(); let agora = base; globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
const notas = []; globalThis.fetch = async (u, o) => { if (o && o.method === 'POST') notas.push(String(o.body || '')); return new Response(JSON.stringify({ data: [] }), { status: 200 }); };
const mem = {}; const env = { ZR_API_KEY: 'k', NC_TOKEN: 'n', DOC_ROBO_C6: '1', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } };
const poe = L => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), agora + 864e5);
const viva = t => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('batida_viva', ?, ?)").run(String(t), agora + 864e5);
const esteira = async (ativ, form, tl) => W.kvPut1438(env, 'c6_esteira', JSON.stringify({ t: agora, tl: tl ?? agora, p: { '980000001': { s: 'PEN', a: ativ, f: form || '' } } }));
const N = '980000001'; const item = o => Object.assign({ id: N, num: N, banco: 'C6', canal: 'Zap', ref: '5541900000001', conv: 'a'.repeat(24), nome: 'Maria', t: agora - 60000, t0: agora - 60000, n: 0, rb: 1, oid: N + '_abc', ens: 0, arqs: [{ u: 'https://s3.zapresponder.com.br/x.pdf', mime: 'application/pdf', c: 'zr' }, { u: 'https://s3.zapresponder.com.br/x.pdf', mime: 'application/pdf', c: 'zr' }] }, o);
const um = async () => (await W.docLe(env)).find(x => x.num === N) || {};
viva(agora - 30000);
// 1) o robô devolve ok com "não é documento pendente — não mexi"
poe([item({})]); notas.length = 0;
await W.docRes(env, [{ id: N + '_abc', r: 'ok', d: 'a atividade da proposta ' + N + ' é "ANALISE CREDITO" (não é documento pendente) — não mexi' }]); let r = await um();
T('A1 "não mexi" NÃO vira "o robô anexou" (fica de olho, rb 6)', r.rb === 6 && r.rb !== 2, r);
T('A2 não grava a nota "o robô do Chrome anexou" na conversa', !notas.some(x => /anexou o documento/.test(x)), notas);
T('A3 o arquivo do cliente continua guardado', Array.isArray(r.arqs) && r.arqs.length === 2);
// 2) o banco ainda em análise → não manda o robô
await esteira('ANALISE CREDITO', 'CONCLUÍDO'); agora += 11 * 60000; viva(agora - 30000); await W.docVarre(env); r = await um();
T('B1 C6 ainda em análise de crédito → só espera', r.rb === 6, r);
// 3) o C6 voltou a pedir o documento → ordem nova
await esteira('DOCUMENTOS PENDENTES', 'PENDENTE DOCUMENTOS'); agora += 11 * 60000; viva(agora - 30000); await W.docVarre(env); r = await um();
T('B2 C6 voltou a pedir → ordem nova ao robô (rb 1, id novo, mesmo arquivo)', r.rb === 1 && r.oid !== N + '_abc' && r.rbR === 1 && r.arqs.length === 2 && r.ens === 0, r);
// 4) menos de 10 min da última olhada → não olha de novo
poe([item({ rb: 6, t6: agora - 3 * 60000, rbD: 'x (não é documento pendente) — não mexi' })]); await W.docVarre(env); r = await um(); T('B3 olhou há 3 min → espera os 10 min', r.rb === 6, r);
// 5) leitura da esteira velha (robô parado há 40 min) → não confia
poe([item({ rb: 6, t6: agora - 11 * 60000 })]); await esteira('DOCUMENTOS PENDENTES', 'PENDENTE DOCUMENTOS', agora - 40 * 60000); await W.docVarre(env); r = await um(); T('B4 esteira lida há 40 min → não manda (espera leitura nova)', r.rb === 6, r);
// 6) central do robô parada → espera
poe([item({ rb: 6, t6: agora - 11 * 60000 })]); await esteira('DOCUMENTOS PENDENTES', 'PENDENTE DOCUMENTOS'); viva(agora - 10 * 60000); await W.docVarre(env); r = await um(); T('B5 central do robô parada → espera', r.rb === 6, r); viva(agora - 30000);
// 7) anexo de verdade continua igual
poe([item({})]); notas.length = 0; await W.docRes(env, [{ id: N + '_abc', r: 'ok', d: 'anexado no C6 (DOC IDENTIFICACAO) e clicado em Aprova na proposta ' + N }]); r = await um(); T('C1 anexo de verdade → "o robô anexou" (rb 2) como antes', r.rb === 2, r);
// 8) chave desligada
env.B804 = '0'; poe([item({})]); await W.docRes(env, [{ id: N + '_abc', r: 'ok', d: 'a atividade é "ANALISE CREDITO" (não é documento pendente) — não mexi' }]); r = await um(); T('D1 B804 = 0 volta ao antigo', r.rb === 2, r); delete env.B804;
// 9) outro banco não entra
poe([item({ id: 'QUA0000001', num: 'QUA0000001', banco: 'Quali', oid: 'QUA0000001_abc' })]); await W.docRes(env, [{ id: 'QUA0000001_abc', r: 'ok', d: 'x (não é documento pendente) — não mexi' }]); const q = (await W.docLe(env)).find(x => x.num === 'QUA0000001') || {}; T('E1 só vale para o C6', q.rb === 2, q);
console.log('B804: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
