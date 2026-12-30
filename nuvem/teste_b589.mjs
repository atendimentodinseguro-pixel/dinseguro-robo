// Teste SEM ENVIO do B589: aumento refeito pelo extrato (cota de pensão, parcela mínima, proposta já feita). uso: node --no-warnings nuvem/teste_b589.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { aumCalc, aumReconfere, aumLe, aumPoe };\n';
fs.writeFileSync('/tmp/worker_b589_teste.mjs', src); const W = await import('/tmp/worker_b589_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
function mundo(o) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT); CREATE TABLE agq (k TEXT PRIMARY KEY, t INTEGER, v TEXT)');
  const env = Object.assign({ NC_TOKEN: 'x', KV: { m: new Map(), async get(k) { return this.m.get(k) ?? null; }, async put(k, v) { this.m.set(k, v); }, async delete(k) { this.m.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async () => new Response(JSON.stringify({}), { status: 200, headers: { 'content-type': 'application/json' } });
  return { env, db }; }
// cálculo
{ const r = W.aumCalc({ valorBeneficio: 1621, idade: 46, especie: '21' }); T('I01 renda no mínimo sem extrato → R$ 42,00 (como antes)', r.ok && Math.abs(r.parc - 42) < 0.01, r); }
{ const r = W.aumCalc({ valorBeneficio: 1621, base: 578.29, idade: 46, especie: '21' }); T('I02 cota de pensão (base 578,29) → parcela ~R$ 15,23 abaixo do mínimo → não faz', !r.ok && /abaixo da parcela mínima/.test(r.m) && Math.abs(r.parc - 15.23) < 0.05, r); }
{ const r = W.aumCalc({ valorBeneficio: 1621, base: 1211.06, idade: 60, especie: '41', env: {} }); T('I03 cota maior (base 1.211,06) → parcela ~R$ 31 e faz', r.ok && r.parc > 30 && r.parc < 32, r); }
{ const r = W.aumCalc({ valorBeneficio: 2021.57, base: 1211.06, idade: 60, especie: '41' }); T('I04 benefício acima do mínimo com base menor → continua pelo benefício (B524)', r.ok && r.parc < 40 && r.parc > 30, r); }
{ const r = W.aumCalc({ valorBeneficio: 1621, base: 578.29, idade: 46, especie: '21', env: { AUM_COTA: '0' } }); T('I05 AUM_COTA = 0 → como antes (R$ 42,70 desde a B1294)', r.ok && Math.abs(r.parc - 42.7) < 0.01, r); }
// revisão pelo extrato
const A0 = () => ({ fone: '5511900000077', st: 'aguarda', banco: 'QUALIBANK', cpf: '00000000191', nm: 'Cliente', parc: 42, esp: '21', idade: 46, ficha: { renda: 1621, ddb: '14/09/2020' }, conv: 'XXXXXXXXXXXXXXXXXXXXXXX1', proposta: 'QUA0000000001' });
{ const { env } = mundo({}); await W.aumPoe(env, A0()); const r = await W.aumReconfere(env, { fone: '5511900000077', nm: 'Cliente' }, { ok: 1, base: 578.29, disp: 0, id: 'x1' }, 'teste'); const A = await W.aumLe(env, '5511900000077'); T('I06 com proposta e extrato diferente → marca o recálculo (não cabe) e avisa', r === 1 && A.recalc && A.recalc.ok === 0 && A.st === 'aguarda', { r, A }); const r2 = await W.aumReconfere(env, { fone: '5511900000077' }, { ok: 1, base: 578.29, disp: 0, id: 'x1' }, 'teste'); T('I07 mesmo extrato de novo → não repete', r2 === 0, r2); }
{ const { env } = mundo({}); const a = A0(); delete a.proposta; a.st = 'oferta'; await W.aumPoe(env, a); await W.aumReconfere(env, { fone: '5511900000077' }, { ok: 1, base: 578.29, disp: 0, id: 'x2' }, 'teste'); const A = await W.aumLe(env, '5511900000077'); T('I08 sem proposta e não cabe → aumento sai (st nao)', A.st === 'nao', A.st); }
{ const { env } = mundo({}); await W.aumPoe(env, A0()); const r = await W.aumReconfere(env, { fone: '5511900000077' }, { ok: 1, base: 1621, disp: 0, id: 'x3' }, 'teste'); T('I09 extrato igual à conta → nada', r === 0, r); }
{ const { env } = mundo({ env: { AUM_RECONF: '0' } }); await W.aumPoe(env, A0()); const r = await W.aumReconfere(env, { fone: '5511900000077' }, { ok: 1, base: 578.29, disp: 0, id: 'x4' }, 'teste'); T('I10 AUM_RECONF = 0 → desligado', r === 0, r); }
console.log('teste_b589: ' + ok + ' certos · ' + er + ' errados');
