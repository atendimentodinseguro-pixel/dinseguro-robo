// Teste da B1505 (oferta antiga do aumento não segura o pedido do extrato, falha 6818). uso: TZ=UTC node --no-warnings nuvem/teste_b1505.mjs (WORKER=/caminho testa outra cópia). Funções reais, dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const T0 = Date.UTC(2026, 11, 23, 17, 0, 0);   // 14:00 em Brasília
let AGORA = T0; const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1505_')), 'w.mjs'); fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER827 = {') + '\nexport { aumPede827, AUM_TX827, ext825, aumRelogio, aumCalc, viva1131 };\n');
const W = await import(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const CPF = '01234567890', FONE = '5511970000827', CONV = 'aaaaaaaaaaaaaaaaaaaa0827', NB = '1234567890';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', B827_ESPERA_MS: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], notas: [], sims: [], pedidos: [], chamadas: [], falhaEnvio: !!o.falhaEnvio };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/zapresponder/.test(u)) { if (/\/conversation\/[^/]+\/comment/.test(u)) { S.notas.push(String(b.text || '')); return R({ ok: true }); } if (m === 'POST') { if (b.message !== undefined || b.number !== undefined) S.envios.push({ para: String(b.number || ''), texto: String(b.message || '') }); return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) { if (/\/proposals\?/.test(u)) return R({ data: o.props || [], meta: {} }); let mm; if ((mm = u.match(/\/integrations\/([a-z0-9]+)\/simulate-margin/))) { S.sims.push({ banco: mm[1], corpo: b }); return R({ data: { execution_id: 'e' + S.sims.length } }); }
      if (/\/integrations\/executions\//.test(u)) return R({ data: { status: 'completed', result: { simulations: [{ status: 'success', offer_token: 'tok827', table_id: 617, table_name: 'NOVO AUMENTO 108x', released_amount: 1838.21, installment: 42, term: 108, eligibility: 'enabled_eligible' }] } } });
      return R({ data: [], meta: {} }); }
    return R({}); };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:f2', 'log:f1', 'log:aum', 'log:erro', 'log:fire']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const f2 = () => { const r = db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { _st: r.st }) : null; };
  const poeF2 = P => db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, P.st, AGORA, JSON.stringify(Object.assign({ fone: FONE }, P)));
  const aum = () => { try { const r = db.prepare('SELECT st, t, v FROM aum WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { _st: r.st, _t: r.t }) : null; } catch (e) { return null; } };
  const poeAum = A => { db.exec('CREATE TABLE IF NOT EXISTS aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, A.st, 0, JSON.stringify(Object.assign({ fone: FONE }, A))); };
  // "x" da consulta: quem manda é a própria consulta (aqui só guarda o que sairia)
  const x = Object.assign({ fone: FONE, fEnvio: FONE, sid: '', conv: CONV, nome: 'Cliente Teste', cpf: CPF, nm: '', ag: AGORA, teste: 0, manda: async (t, rot) => { if (S.falhaEnvio) return false; S.envios.push({ para: FONE, texto: String(t), rot: String(rot || '') }); return true; }, L: async () => {}, E: {} }, o.x || {});
  return { env, S, KVM, cnt, reg, f2, poeF2, aum, poeAum, x };
}
const FICHA = (o = {}) => Object.assign({ nome: 'MARIA TESTE DA SILVA', valorBeneficio: 1621, especie: '21', idade: 60, margem: 0, beneficio: NB, nascimento: '10/05/1966', ddb: '01/02/2015', contratos: [], conta: null }, o);
const EXT = (o = {}) => Object.assign({ ok: 1, nb: NB, base: 1621, disp: 0, consig: 567.35, bloq: 0, emit: '23/12/2026 14:20', id: 'e.pdf', ult: true }, o);
const REF = { fone: FONE, fEnvio: FONE, sid: '', conv: CONV, nome: 'Cliente Teste' };
const anda = min => { AGORA += min * MIN; };

const D = 24 * H, velha = (o = {}) => Object.assign({ st: 'oferta', origem: 'sem', cpf: CPF, banco: 'QUALIBANK', parc: 42.7, libOf: '1.838,21', parcOf: '42,00', tOf: T0 - 9 * D, b825: { t: T0 - 9 * D, base: 1621 }, t0: T0 - 9 * D, tMod: T0 - 9 * D }, o);
const pediu = (r, M) => /pedi o EXTRATO/.test(r) && M.S.envios.length === 1;
{ const M = mundo(); M.poeAum(velha()); const r = await W.aumPede827(M.env, M.x, FICHA()); T('oferta de 9 dias sem resposta: pede o extrato', pediu(r, M), r); T('contador', M.cnt('b1505_volta') === 1);
  M.KVM.set('aum825_' + FONE, String(T0 - 2 * D)); anda(20); const e = await W.ext825(M.env, REF, EXT()); const A = M.aum(); T('chega o extrato: o aumento novo entra na agenda', e.aum === 'agenda' && A && A._st === 'agenda' && A.t0 === AGORA, [e, A && A._st]);
  anda(1); await W.aumRelogio(M.env); T('a oferta nova sai', M.S.envios.length === 2 && /R\$ 1\.838,21/.test((M.S.envios[1] || {}).texto), M.S.envios.length);
  anda(5); const e2 = await W.ext825(M.env, REF, EXT({ id: 'f.pdf' })); T('segundo PDF: não oferece de novo', !e2.aum && M.S.envios.length === 2, e2); }
for (const [n, a] of [['disse não', { st: 'nao' }], ['oferta de hoje', { tOf: T0 - 2 * H, tMod: T0 - 2 * H }], ['aumento na agenda', { st: 'agenda' }], ['link sem proposta guardada', { st: 'link' }], ['encerrado (fim)', { st: 'fim' }]]) { const M = mundo(); M.poeAum(velha(a)); const r = await W.aumPede827(M.env, M.x, FICHA()); T(n + ': como era, não pede', r === '' && !M.S.envios.length, r); }
{ const M = mundo({ props: [{ id: 9, stage: 'in_progress', customer: { cpf: CPF }, dates: { created_at: '2026-12-20 10:00:00' }, bank_reference: { proposal_number: 'QUA1' }, proposal: { product: { id: 12, name: 'Aumento Salarial' }, bank: { name: 'QUALIBANK' }, table_name: 'NOVO AUMENTO 108x', released_amount: 1800, installment_amount: 42, term: 108 } }] }); M.poeAum(velha()); const v = await W.viva1131(M.env, CPF); T('o exemplo é mesmo proposta de aumento viva', !!v, v); const r = await W.aumPede827(M.env, M.x, FICHA()); T('proposta de aumento viva no New Corban: não pede', r === '' && !M.S.envios.length, r); }
{ const M = mundo(); M.poeAum(velha()); M.poeF2({ st: 'gente', cpf: CPF, semMargem: 1, esp: '21', idade: 60, nb: NB, ficha: { beneficio: NB, renda: 1621 }, b827: T0 - 10 * D }); const e = await W.ext825(M.env, REF, EXT()); T('extrato sem pedido novo depois da oferta: como era', !e.aum && M.aum()._st === 'oferta', e); }
{ const M = mundo({ env: { B1505: '0' } }); M.poeAum(velha()); const r = await W.aumPede827(M.env, M.x, FICHA()); T('B1505 = 0: como antes', r === '' && !M.S.envios.length, r); }
console.log(`teste_b1505: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
