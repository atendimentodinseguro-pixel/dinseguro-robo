// Teste da B974 (engenheiro 26/12, falhas 4338, 4339 e 4342). uso: node --no-warnings nuvem/teste_b974.mjs (W8SRC=outra cópia). Código REAL da nuvem, dados inventados.
import fs from 'node:fs'; import { DatabaseSync } from 'node:sqlite';
const H = 3600000, AG = Date.UTC(2026, 11, 26, 12, 5, 0); const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AG); } static now() { return AG; } };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); 
const arq = '/tmp/worker_b974_' + process.pid + '.mjs'; fs.writeFileSync(arq, SRC.replace('export default {', 'const WORKER974 = {') + '\nexport { evoFase, evoFase757, evoUm, f2Fase, f2Outra843, d1x1438' + ' };\n'); const W = await import(arq); fs.unlinkSync(arq);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const nc = t => new DR(t - 3 * H).toISOString().slice(0, 19).replace('T', ' '), iso = t => new DR(t).toISOString();
const FONE = '5511970009740', CPF = '52998224725', CONV = 'cccccccccccccccccccc9740', SID = '00001000-aaaa-4bbb-8ccc-100000000000';
const HW = '215 - AGUARDA AVERBACAO - ASSINATURA DIGITAL OK - Retorno Dataprev: HW - MARGEM CONSIGNÁVEL EXCEDIDA PARA O MUTUÁRIO DENTRO DO PRAZO DO CONTRATO | AUTORIZADO', CONC = '215 - AGUARDA AVERBACAO - ASSINATURA DIGITAL OK - Retorno Dataprev: IF - BENEFICIO BLOQUEADO NA CONCESSAO | AUTORIZADO';
const prop = (id, num, o = {}) => ({ id, stage: o.stage || 'in_progress', updated_at: nc(AG - H), customer: { cpf: CPF, name: 'MARIA TESTE' }, benefit: { registration_number: '1234567890' }, proposal: { bank: { name: o.banco || 'FACTA' }, product: { id: 1, name: 'Margem Livre' }, released_amount: o.v || 1000 }, bank_reference: { proposal_number: num, bank_status: 'PENDENTE', formalization_link: o.link === undefined ? 'https://facta.ly/teste' : o.link }, dates: { created_at: nc(o.cria || AG - 20 * H), formalization_date: o.ass ? nc(o.ass) : null } });
function mundo(o) { const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE zsid (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER)");
  globalThis.__nc822 = { t: 0, n: 0 }; const S = { ag: [], nota: [], obs: 0 }; const M = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste974/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return M.get(k) ?? null; }, async put(k, v) { M.set(k, String(v)); }, async delete(k) { M.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/anthropic/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/chatId/.test(u)) return R({ conversations: [{ _id: CONV, isFechado: false, sessionId: SID, pushName: 'Maria' }] }); if (/\/messages/.test(u)) return R({ messages: o.ms || [] }); if (/comment/.test(u)) S.nota.push(JSON.stringify(b)); return R({ ok: true }); }
    if (/newcorban/.test(u)) { let m; if ((m = u.match(/\/proposals\/(\d+)\/observations/))) { S.obs++; if (o.obsErro) return R({ message: 'erro' }, 500); return R({ data: ((o.obs || {})[m[1]] || []).map(([t, tx]) => ({ source: 'API', text: tx, created_at: iso(t) })) }); } if ((m = u.match(/\/proposals\/(\d+)$/))) return R({ data: o.props.find(p => String(p.id) === m[1]) }); if (/\/proposals\?/.test(u)) return R({ data: o.props }); }
    return R({}); };
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n) || 0; const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv VALUES (?, ?, ?)').run(k, v, AG + 1e9); return { env, S, cnt, kv, poe, db }; }
const chamou = S => S.ag.length;
// 1) fase do banco
const ddb = n => ({ benefit: { benefit_dispatch_date: iso(AG - n * 24 * H).slice(0, 10) + 'T00:00:00-03:00' } }), fz = (tx, d, env = {}) => (W.evoFase757(env, tx, d) || [])[0];
T('bloqueado NA CONCESSÃO com 60 dias: dar a data', fz(CONC, ddb(60)) === 'aprovado', fz(CONC, ddb(60)));
T('com 90 dias: ainda a data', fz(CONC, ddb(90)) === 'aprovado');
T('com 91 dias ou mais: desbloqueio (regras B352 e B537)', fz(CONC, ddb(92)) === 'desbloqueio' && fz(CONC, ddb(900)) === 'desbloqueio');
T('sem a data do benefício: como era', fz(CONC, {}) === 'desbloqueio' && fz(CONC, null) === 'desbloqueio');
T('bloqueado pelo beneficiário com 60 dias: como era', fz('266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO', ddb(60)) === 'desbloqueio');
T('B974 = 0: como era', fz(CONC, ddb(60), { B974: '0' }) === 'desbloqueio');
T('266 continua desbloqueio', (W.evoFase('266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO') || [])[0] === 'desbloqueio');
T('AVERBE JA continua desbloqueio', (W.evoFase('AVERBE JA') || [])[0] === 'desbloqueio');
{ const t = AG - 10 * 60000; const w = mundo({ props: [{ ...prop(7, '125000007', { ass: t }), benefit: { registration_number: '1', benefit_dispatch_date: ddb(60).benefit.benefit_dispatch_date } }], obs: { 7: [[t, CONC]] } }); w.poe('evo_7', 'desbloqueio|' + t); await W.evoUm(w.env, 7); T('fase guardada errada é corrigida sem chamar', chamou(w.S) === 0 && w.kv('evo_7') === 'aprovado|' + t, [w.S.ag, w.kv('evo_7')]); }
// 2) fase final
const msg = (autor, t, tx) => ({ autor, createdAt: iso(t), mensagem: { mensagem: tx } });
const MS = (cliDepois) => [msg('usuario', AG - 13 * H, 'oi'), msg('atendente', AG - 12.9 * H, 'o espaço do seu benefício continua usado'), msg('comentario', AG - 12.8 * H, '🧑‍💻 AGENTE NUVEM 20:23 — voltou margem consignável excedida'), ...(cliDepois ? [msg('usuario', AG - H, 'e agora?')] : [])];
const P0 = () => ({ fone: FONE, fEnvio: FONE, conv: CONV, sid: SID, nome: 'Maria', cpf: CPF, st: 'ass', banco: 'FACTA', proposta: '125000001', propNc: 1, lib: '25.220,72', libReal: '23.786,84', tLink: AG - 20 * H, assT: AG - 18 * H, assN: 2 });
const VELHA = [prop(1, '125000001', { ass: AG - 18 * H })];
const roda = async (o, P = P0()) => { const w = mundo(o); await W.f2Fase(w.env, P, { chk: 0 }); return { ...w, P }; };
{ const r = await roda({ props: VELHA, ms: MS(false), obs: { 1: [[AG - 2 * H, '215 - AGUARDA AVERBACAO - ASSINATURA DIGITAL OK'], [AG - 2 * H, HW]] } }); T('margem excedida já tratada: não chama', chamou(r.S) === 0, r.S.ag); T('e a próxima conferência fica marcada', r.P.tSt > AG); }
{ const r = await roda({ props: VELHA, ms: MS(true), obs: { 1: [[AG - 2 * H, HW]] } }); T('cliente escreveu depois: chama', chamou(r.S) === 1); }
{ const P = P0(); P.assN = 1; const r = await roda({ props: VELHA, ms: MS(false), obs: { 1: [[AG - 2 * H, HW]] } }, P); T('primeira chamada continua saindo', chamou(r.S) === 1); }
{ const r = await roda({ props: VELHA, ms: MS(false).slice(0, 2), obs: { 1: [[AG - 2 * H, HW]] } }); T('agente ainda não anotou a margem: chama', chamou(r.S) === 1); }
{ const r = await roda({ props: VELHA, ms: MS(false), obs: { 1: [[AG - H, '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO'], [AG - 26 * H, HW]] } }); T('margem velha, bloqueio novo: chama', chamou(r.S) === 1); T('fase final fala o valor da proposta', /23\.786,84/.test(r.S.ag[0]) && !/25\.220,72/.test(r.S.ag[0]), r.S.ag); }
{ const r = await roda({ props: VELHA, ms: MS(false), obsErro: 1 }); T('observação com erro: como era, chama', chamou(r.S) === 1); }
{ const r = await roda({ props: VELHA, ms: MS(false), obs: { 1: [[AG - 2 * H, HW]] }, env: { B974: '0' } }); T('B974 = 0 volta ao de antes', chamou(r.S) === 1 && /25\.220,72/.test(r.S.ag[0]), r.S.ag); }
const M171 = { 1: [[AG - 18 * H, '171 - FORA DA POLITICA DE CREDITO']] }; const NOVA = (o = {}) => prop(2, 'QUA0000000002', { banco: 'Quali Banking', v: 19108.72, cria: AG - 17 * H, ass: AG - 16 * H, ...o });
{ const r = await roda({ props: [...VELHA, NOVA()], ms: MS(true), obs: M171 }); T('recusada com substituta: aponta a que vale', chamou(r.S) === 1 && /Quali Banking nº QUA0000000002 \(R\$ 19\.108,72\)/.test(r.S.ag[0]) && /não falar da recusada/.test(r.S.ag[0]), r.S.ag); }
{ const r = await roda({ props: [...VELHA, NOVA({ stage: 'paid' })], ms: MS(true), obs: M171 }); T('substituta já paga: não chama', chamou(r.S) === 0, r.S.ag); }
{ const r = await roda({ props: VELHA, ms: MS(true), obs: M171 }); T('recusada sem substituta: chama como antes', chamou(r.S) === 1 && /125000001/.test(r.S.ag[0])); }
{ const r = await roda({ props: [...VELHA, NOVA()], ms: MS(true), obs: { 1: [[AG - 2 * H, '266 - BENEFÍCIO BLOQUEADO']] } }); T('duas vivas: segue a do registro', /FACTA nº 125000001/.test(r.S.ag[0] || ''), r.S.ag); }
console.log(`teste_b974: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
