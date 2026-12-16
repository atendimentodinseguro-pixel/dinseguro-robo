// Teste SEM ENVIO do B582: escolha da oferta completa pelo AGENTE (OFERTA TUDO) também digita o aumento. uso: node --no-warnings nuvem/teste_b582.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2OfertaAgente, aumLe, aumPoe };\n';
fs.writeFileSync('/tmp/worker_b582_teste.mjs', src); const W = await import('/tmp/worker_b582_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
function mundo(o) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)');
  const env = { OFERTA_AG_AUM: o.desliga ? '0' : '1', REFIN_AUTO: '0', NC_TOKEN: 'x', BM_TOKEN: 'x', KV: { async get() { return null; }, async put() {}, async delete() {} },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } };
  globalThis.fetch = async () => new Response(JSON.stringify({}), { status: 500, headers: { 'content-type': 'application/json' } });
  return { env }; }
const P0 = () => ({ fone: '5511900000077', nm: 'Cliente', cpf: '00000000191', st: 'gente', semMargem: 1, conv: 'bm:XXXXXXXXXXXXXXXXXXX1', oferta: { itens: [{ n: 1, tipo: 'refin', valor: 500, parcela: 17.18, prazo: 108, banco: 'C6', contrato: '0100' }, { n: 2, tipo: 'aumento', valor: 1704.72, parcela: 38.95, prazo: 108, banco: 'QUALIBANK' }] } });
const io = { manda: async () => true, aviso: async () => {} };
{ const { env } = mundo({}); await W.aumPoe(env, { fone: '5511900000077', st: 'junto', banco: 'QUALIBANK', cpf: '00000000191', nm: 'Cliente', libOf: '1.704,72' }); const r = await W.f2OfertaAgente(env, P0(), [1, 2], io, false); const A = await W.aumLe(env, '5511900000077'); T('G01 OFERTA TUDO pelo agente → o aumento sai de "junto" e vai para a digitação', /aumento: digitando/.test(r) && A.st !== 'junto', { r, st: A.st }); }
{ const { env } = mundo({ desliga: 1 }); await W.aumPoe(env, { fone: '5511900000077', st: 'junto', banco: 'QUALIBANK', cpf: '00000000191', nm: 'Cliente' }); const r = await W.f2OfertaAgente(env, P0(), [1, 2], io, false); const A = await W.aumLe(env, '5511900000077'); T('G02 OFERTA_AG_AUM = 0 → como antes (aumento fica em junto)', A.st === 'junto' && !/aumento/.test(r), { r, st: A.st }); }
{ const { env } = mundo({}); await W.aumPoe(env, { fone: '5511900000077', st: 'junto', banco: 'QUALIBANK', cpf: '00000000191', nm: 'Cliente' }); const r = await W.f2OfertaAgente(env, P0(), [1], io, false); const A = await W.aumLe(env, '5511900000077'); T('G03 escolheu só a renovação → aumento não é digitado', A.st === 'junto' && !/aumento/.test(r), { r, st: A.st }); }
{ const { env } = mundo({}); const r = await W.f2OfertaAgente(env, P0(), [2], io, false); T('G04 sem registro do aumento → avisa no resultado, sem erro', /aumento: o registro/.test(r), { r }); }
console.log('teste_b582: ' + ok + ' certos · ' + er + ' errados');
