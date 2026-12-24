// Teste SEM ENVIO do B895: recusa da FACTA "fora das políticas" (plural) → próximo banco; aviso de CANCELADA sem FACTA para invalidez < 60. Dados inventados.
// uso: node --no-warnings nuvem/teste_b895.mjs (W8SRC=arquivo testa outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2Confere, f2Cancelada };\n';
const tmp = os.tmpdir() + '/worker_b895_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 700)); } };
const PLURAL = 'Cliente fora das políticas de crédito (REVERSÍVEL)';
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
{ const P = await conf(PLURAL); T('01 plural, não invalidez → C6', P.banco === 'C6' && (P.tent || []).includes('FACTA') && /recusou a operação/.test(P.trocou || ''), P); }
{ const P = await conf('CLIENTE FORA DAS POLITICAS DE CREDITO'); T('02 plural maiúsculo sem acento → C6', P.banco === 'C6', P); }
{ const P = await conf('fora da política de crédito'); T('03 singular segue como antes → C6', P.banco === 'C6', P); }
{ const P = await conf(PLURAL, { tent: ['C6'] }); T('04 C6 já tentado → QUALIBANK', P.banco === 'QUALIBANK', P); }
{ const P = await conf(PLURAL, { tent: ['C6', 'QUALIBANK'] }); T('05 todos tentados → não troca de banco', P.banco === 'FACTA' && !P.trocou, P); }
{ const P = await conf(PLURAL, { esp: '32', idade: 62 }); T('06 invalidez → continua com o agente', P.banco === 'FACTA' && !P.trocou, P); }
{ const P = await conf(PLURAL, {}, { B895: '0' }); T('07 B895 = 0 → como antes', P.banco === 'FACTA' && !P.trocou, P); }
{ const P = await conf('CPF com restrição interna'); T('08 outra falha → agente', P.banco === 'FACTA' && !P.trocou, P); }
async function canc(p, e) { const w = mundo('', Object.assign({ F2_REFAZ: '1' }, e)); const P = P0(Object.assign({ st: 'vig', banco: 'C6', proposta: '999', adotada: 1 }, p)); w.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?,?,?,?)').run(P.fone, 'vig', Date.now(), JSON.stringify(P)); await W.f2Cancelada(w.env, P, 'REPROVADA'); return w.notas.join('\n') + JSON.stringify([...w.env.KV.m.values()]) + JSON.stringify(w.db.prepare('SELECT v FROM kv').all()); }
{ const x = await canc({ esp: '32', idade: 47 }); T('09 invalidez 47 → não manda refazer em FACTA', /REFAZER em outro banco da régua/.test(x) && !/REFAZER em FACTA/.test(x), x); }
{ const x = await canc({ esp: '32', idade: 62 }); T('10 invalidez 62 → FACTA', /REFAZER em FACTA/.test(x), x); }
{ const x = await canc({ esp: '42', idade: 56 }); T('11 não invalidez → FACTA', /REFAZER em FACTA/.test(x), x); }
{ const x = await canc({ esp: '32', idade: 47 }, { B895: '0' }); T('12 B895 = 0 → como antes', /REFAZER em FACTA/.test(x), x); }
console.log('teste_b895: ' + ok + ' certos · ' + er + ' errados');
