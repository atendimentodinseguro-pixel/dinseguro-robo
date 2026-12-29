// Teste SEM ENVIO do B801: dia real dos 90 dias (texto + vídeo às 6h mesmo depois do aviso antecipado) e AVERBE JÁ de 1 em 1 min. Telefones e CPFs falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b801.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b801_teste.mjs', SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { dia91Vigia, averbVeio716 };\n'); const W = await import('/tmp/worker_b801_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
const D = s => Date.parse(s + 'T00:00:00-03:00');
function mk(envX, props, opt = {}) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const M = { zap: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', D91_VARRE: opt.varre ? '1' : '0', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async (url, o) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/\/proposals\/(\d+)\/observations/.test(u)) { const id = +u.match(/\/proposals\/(\d+)\//)[1]; return R({ data: (props.find(p => p.id === id) || {}).obs || [] }); }
    if (/\/proposals\/(\d+)(\?|$)/.test(u)) { const id = +u.match(/\/proposals\/(\d+)/)[1]; return R({ data: props.find(p => p.id === id) }); }
    if (/\/proposals\?/.test(u)) return R({ data: props, meta: {} });
    if (/\/conversations\/chatId\//.test(u)) return opt.conv ? R({ conversation: opt.conv }) : R({});
    if (/\/conversations\/.*\/messages/.test(u)) return R({ messages: opt.msgs || [] });
    if (o && o.method === 'POST') { M.zap.push(String(o.body || '')); return R({ ok: 1 }); }
    return R({}); };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || '';
  const wa = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), D('2027-03-01'));
  poe('d91_seed', '1');
  return { db, env, M, wa, kv, poe }; }
const prop = (id, ddb, desc, extra = {}) => Object.assign({ id, stage: 'in_progress', is_duplicate: false, customer: { name: 'MARIA DO TESTE', cpf: '00000000191', phones: [{ area_code: 11, number: '900000' + String(id).slice(-3) }], benefits: [{ benefit_dispatch_date: ddb + 'T00:00:00-03:00' }] }, benefit: { benefit_dispatch_date: ddb + 'T00:00:00-03:00' }, proposal: { released_amount: 10000, bank: { name: 'Banco C6' } }, bank_reference: { bank_status: 'PENDENTE', bank_status_description: desc, proposal_number: '9' + id }, obs: [{ source: 'API', text: desc, created_at: '2026-12-10T10:00:00-03:00' }] }, extra);
const RealDate = Date; let AGORA = RealDate.now(); class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } }; globalThis.Date = FakeDate; const fixa = iso => { AGORA = RealDate.parse(iso); };
const cedo = (id, f) => ({ id: String(id), fone: f, t: D('2026-12-22'), t0: D('2026-12-23'), nm: 'Maria', bn: 'C6', vl: 10000, cedo: 1 });

// ---------- (1) dia real depois do aviso antecipado ----------
fixa('2026-12-23T06:05:00-03:00');
{ const { env, wa, kv, poe } = mk({}, [prop(201, '2026-09-23', 'AVERBE JA')]); poe('d91_201', cedo(201, '5511900000201')); poe('d91n_201', '1');
  const n = await W.dia91Vigia(env); const w = wa();
  T('A1 dia real às 6h05 → texto + vídeo na fila do WhatsApp Web', n === 1 && w.length === 1 && w[0].h === 'DESBWA_201_2026-12-23' && /completou o prazo de 90 dias/.test(w[0].texto) && /desbloqueio-padrao\.mp4/.test(w[0].texto), { n, w });
  T('A2 guardou a data real e tirou o "cedo"', JSON.parse(kv('d91_201')).t === D('2026-12-23') && !JSON.parse(kv('d91_201')).cedo, kv('d91_201'));
  T('A3 a contagem recomeçou (1º dia)', kv('d91n_201') === '1' && /texto \+ vídeo/.test(kv('d91d_201_2026-12-23')), [kv('d91n_201'), kv('d91d_201_2026-12-23')]); }
{ const { env, wa, poe } = mk({ B801: '0' }, [prop(202, '2026-09-23', 'AVERBE JA')]); poe('d91_202', cedo(202, '5511900000202')); poe('d91n_202', '1');
  const n = await W.dia91Vigia(env); T('A4 chave B801 = 0: às 6h não manda (antigo: só lembrete às 9h)', n === 0 && wa().length === 0, wa()); }
{ const { env, wa, kv, poe } = mk({}, [prop(203, '2026-09-23', 'AVERBE JA')]); poe('d91_203', cedo(203, '5511900000203')); poe('d91n_203', '3'); poe('d91f_203', '3 dias mandados');
  const n = await W.dia91Vigia(env); T('A5 aviso antecipado já tinha saído 3 dias → no dia real manda mesmo assim', n === 1 && wa().length === 1 && /completou o prazo/.test(wa()[0].texto), { n, f: kv('d91f_203') }); }
{ const { env, wa, poe } = mk({}, [prop(204, '2026-09-23', 'AVERBE JA')]); poe('d91_204', cedo(204, '5511900000204')); poe('d91f_204', 'nao mexer');
  const n = await W.dia91Vigia(env); T('A6 cliente marcado "não mexer" continua sem receber', n === 0 && wa().length === 0, wa()); }
{ // aviso antecipado de ontem 18h30 ainda está na fila (menos de 12 h): antes marcava como enviado sem enfileirar
  const { env, wa, poe } = mk({}, [prop(205, '2026-09-23', 'AVERBE JA')]); poe('d91_205', cedo(205, '5511900000205')); poe('d91n_205', '1');
  poe('wa_ord', [{ h: 'DESBWA_205_2026-12-22', fone: '5511900000205', nome: 'Maria', texto: 'ontem', t: RealDate.parse('2026-12-22T18:30:00-03:00') }]);
  const n = await W.dia91Vigia(env); const w = wa(); T('A7 pedido de ontem na fila não impede o de hoje', n === 1 && w.some(y => y.h === 'DESBWA_205_2026-12-23'), w); }
{ // mensagem de desbloqueio de ONTEM à tarde no Zap não conta como "já mandou hoje"
  const msgs = [{ autor: 'atendente', createdAt: new RealDate(RealDate.parse('2026-12-22T14:00:00-03:00')).toISOString(), mensagem: { type: 'text', mensagem: 'segue o passo a passo para realizar o desbloqueio' } }];
  const { env, wa, kv, poe } = mk({}, [prop(206, '2026-09-23', 'AVERBE JA')], { conv: { _id: 'c206', sessionId: 's1', status: 'open' }, msgs }); poe('d91_206', cedo(206, '5511900000206')); poe('d91n_206', '1');
  const n = await W.dia91Vigia(env); T('A8 desbloqueio mandado ontem no Zap não cancela o das 6h', n === 1 && wa().length === 1 && !/alguém já mandou/.test(kv('d91d_206_2026-12-23')), kv('d91d_206_2026-12-23')); }
{ // mensagem de desbloqueio de HOJE no Zap conta
  const msgs = [{ autor: 'atendente', createdAt: new RealDate(RealDate.parse('2026-12-23T05:50:00-03:00')).toISOString(), mensagem: { type: 'text', mensagem: 'segue o passo a passo para realizar o desbloqueio' } }];
  const { env, wa, kv, poe } = mk({}, [prop(207, '2026-09-23', 'AVERBE JA')], { conv: { _id: 'c207', sessionId: 's1', status: 'open' }, msgs }); poe('d91_207', cedo(207, '5511900000207')); poe('d91n_207', '1');
  await W.dia91Vigia(env); T('A9 desbloqueio já mandado hoje no Zap → não repete', wa().length === 0 && /alguém já mandou/.test(kv('d91d_207_2026-12-23')), kv('d91d_207_2026-12-23')); }
{ // proposta comum (sem aviso antecipado) no dia: segue igual
  const { env, wa, poe } = mk({}, [prop(208, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE')]); poe('d91_208', { id: '208', fone: '5511900000208', t: D('2026-12-23'), nm: 'Maria', bn: 'C6', vl: 10000 });
  const n = await W.dia91Vigia(env); T('A10 proposta comum no dia → texto + vídeo às 6h (como antes)', n === 1 && wa().length === 1 && /completou o prazo/.test(wa()[0].texto), wa()); }
fixa('2026-12-23T05:40:00-03:00');
{ const { env, wa, poe } = mk({}, [prop(209, '2026-09-23', 'AVERBE JA')]); poe('d91_209', cedo(209, '5511900000209')); const n = await W.dia91Vigia(env); T('A11 antes das 6h não manda', n === 0 && wa().length === 0); }
fixa('2026-12-22T10:00:00-03:00');
{ const { env, wa, kv, poe } = mk({}, [prop(210, '2026-09-23', 'AVERBE JA')]); poe('d91_210', cedo(210, '5511900000210')); poe('d91n_210', '1'); poe('d91d_210_2026-12-22', 'já foi');
  const n = await W.dia91Vigia(env); T('A12 véspera (aviso antecipado já saiu hoje) → não mexe na data', n === 0 && JSON.parse(kv('d91_210')).t === D('2026-12-22') && JSON.parse(kv('d91_210')).cedo === 1, kv('d91_210')); }
fixa('2026-12-24T09:30:00-03:00');
{ const { env, wa, kv, poe } = mk({}, [prop(211, '2026-09-23', 'AVERBE JA')]); poe('d91_211', { id: '211', fone: '5511900000211', t: D('2026-12-23'), nm: 'Maria', bn: 'C6', vl: 10000 }); poe('d91n_211', '1');
  const n = await W.dia91Vigia(env); T('A13 dia seguinte ao dia real → lembrete (2º dia), sem recomeçar', n === 1 && kv('d91n_211') === '2', [n, kv('d91n_211')]); }
// ---------- (1b) varredura guarda a data real quando entra antes ----------
fixa('2026-12-22T10:00:00-03:00');
{ const { env, kv } = mk({ D91_CEDO: '1' /* desligada desde a B1198 */ }, [prop(220, '2026-09-23', 'AVERBE JA')], { varre: 1 }); await W.dia91Vigia(env); let o = {}; try { o = JSON.parse(kv('d91_220')); } catch (e) {}
  T('V1 entrou antes da data (banco já liberou) guardando a data real', o.t === D('2026-12-22') && o.t0 === D('2026-12-23') && o.cedo === 1, o); }
// ---------- (4) AVERBE JÁ de 1 em 1 min ----------
globalThis.Date = RealDate;
{ const { env, kv, poe } = mk({}, [prop(230, '2026-09-23', 'AVERBE JA')]); poe('desbF_5511900000230', { id: 230, num: '9230', bn: 'C6' });
  const a = await W.averbVeio716(env, '5511900000230', 'já desbloqueei'); const ord = JSON.parse(kv('averb_ord') || '[]');
  T('V2 ordem ao robô de 1 em 1 min, até 180 vezes', ord.length === 1 && ord[0].cada === 60000 && ord[0].max === 180, ord); T('V3 recado ao agente fala de 1 em 1 min', /1 em 1 min/.test(a), a); }
{ const { env, kv, poe } = mk({ B801: '0' }, [prop(231, '2026-09-23', 'AVERBE JA')]); poe('desbF_5511900000231', { id: 231, num: '9231', bn: 'C6' });
  await W.averbVeio716(env, '5511900000231', 'já desbloqueei'); const ord = JSON.parse(kv('averb_ord') || '[]'); T('V4 chave B801 = 0 volta a 2 em 2 min, 20 vezes', ord.length === 1 && ord[0].cada === 120000 && ord[0].max === 20, ord); }
{ const { env, kv, poe } = mk({}, [prop(232, '2026-09-23', 'AG DESBLOQ BNF')]); poe('desbF_5511900000232', { id: 232, num: '9232', bn: 'C6' });
  await W.averbVeio716(env, '5511900000232', 'já desbloqueei'); const ord = JSON.parse(kv('averb_ord') || '[]'); T('V5 ainda sem AVERBE JÁ no banco → confere de 1 em 1 min também', ord.length === 1 && ord[0].cada === 60000 && ord[0].max === 180, ord); }
console.log('B801: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
