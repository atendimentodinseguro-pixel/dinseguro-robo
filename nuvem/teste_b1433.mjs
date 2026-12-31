// Teste SEM ENVIO da B1433 (engenheiro 31/12): FACTA com bloqueio geral de acessos → próximo banco da régua. Mundo do teste_b895. Dados inventados.
// uso: node --no-warnings nuvem/teste_b1433.mjs (W8SRC=arquivo testa outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2Confere, f2Cancelada };\n';
const tmp = os.tmpdir() + '/worker_b1433_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 700)); } };
const OZ = 'OZ - Bloqueio geral de acessos (Natal e Ano Novo)';
function mundo(msg, env0) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT)');
  const notas = [];
  const env = Object.assign({ NC_TOKEN: 'x', BM_TOKEN: 'x', ZR_API_KEY: 'x', F2_BANCOS: '1', KV: { m: new Map(), async get(k) { return this.m.get(k) ?? null; }, async put(k, v) { this.m.set(k, v); }, async delete(k) { this.m.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, env0 || {});
  globalThis.fetch = async (u, init) => { const s = String(u); if (init && init.body) notas.push(String(init.body)); const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (/\/integrations\/operations\//.test(s)) return R({ data: { status: 'failed', error: { message: msg } } });
    if (/\/integrations\//.test(s)) return R({ message: 'parado no teste' }, 422);
    if (/\/proposals/.test(s)) return R({ data: [] });
    return R({}); };
  return { env, db, notas }; }
const P0 = o => Object.assign({ fone: '5511900000077', nome: 'Cliente Teste', cpf: '00000000191', st: 'dig', opId: '1', tDig: Date.now(), banco: 'FACTA', prazo: 108, lib: '23.000,00', parc: '520,00', marg: 520, idade: 56, esp: '42', tipo: '30min', ficha: { nome: 'CLIENTE TESTE', nascimento: '01/01/1970', beneficio: '1234567890' }, fichaOk: 1, conv: 'c'.repeat(24), sid: 's', fEnvio: '5511900000077' }, o);
async function conf(msg, p, e) { const w = mundo(msg, e); const P = P0(p); w.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?,?,?,?)').run(P.fone, 'dig', Date.now(), JSON.stringify(P)); await W.f2Confere(w.env, P, false); return P; }
{ const P = await conf(OZ, { esp: '41', idade: 65 }); T('01 caso real → C6', P.banco === 'C6' && (P.tent || []).includes('FACTA') && P.tipo === '30min', P); }
{ const P = await conf(OZ, { tipo: 'aceite' }); T('02 aceite → C6, segue como aceite', P.banco === 'C6' && P.tipo === 'aceite', P); }
{ const P = await conf(OZ, { tent: ['C6'] }); T('03 C6 já tentado → QUALIBANK', P.banco === 'QUALIBANK', P); }
{ const P = await conf(OZ, { tent: ['C6', 'QUALIBANK'] }); T('04 todos tentados → agente', P.banco === 'FACTA' && !P.trocou, P); }
{ const P = await conf(OZ, { esp: '32', idade: 62 }); T('05 invalidez → agente', P.banco === 'FACTA' && !P.trocou, P); }
{ const P = await conf('CPF com bloqueio de acesso no banco'); T('06 bloqueio só do cliente → agente', P.banco === 'FACTA' && !P.trocou, P); }
{ const P = await conf('Cliente fora das políticas de crédito (REVERSÍVEL)', {}, { B1433: '0' }); T('07 B895 segue valendo sozinha', P.banco === 'C6', P); }
{ const P = await conf(OZ, {}, { B1433: '0' }); T('08 B1433 = 0 → como antes', P.banco === 'FACTA' && !P.trocou, P); }
console.log('teste_b1433: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
