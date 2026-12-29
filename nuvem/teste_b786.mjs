// Teste SEM ENVIO do B785 (aprovado não recebe cobrança de assinatura) e do B786 (régua pré-90: D-5 a D-1). CPFs e telefones falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b786.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { pre90Varre, pre90Faltam, PRE90_TX, nassAprov785, nassBancoAss731 };\n';
fs.writeFileSync('/tmp/worker_b786_teste.mjs', src); const W = await import('/tmp/worker_b786_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const D = s => Date.parse(s + 'T00:00:00-03:00');
// ---------- dias úteis ----------
const H = D('2026-12-22');   // terça
T('F1 lib 23/12 (quarta) = amanhã → 1', W.pre90Faltam(D('2026-12-23'), H) === 1);
T('F2 lib 24/12 → 2', W.pre90Faltam(D('2026-12-24'), H) === 2);
T('F3 lib 28/12 (pula 25/12 feriado e fim de semana) → 3', W.pre90Faltam(D('2026-12-28'), H) === 3);
T('F4 lib 29/12 → 4', W.pre90Faltam(D('2026-12-29'), H) === 4);
T('F5 lib 30/12 → 5', W.pre90Faltam(D('2026-12-30'), H) === 5);
T('F6 lib 04/01 (pula 31/12 e 01/01, dias sem banco: B1116) → 6', W.pre90Faltam(D('2027-01-04'), H) === 6);
// ---------- textos ----------
for (const n of [5, 4, 3, 2, 1]) { const t = W.PRE90_TX(n, 'Maria', 24890.62, '24/12'); T('X' + n + ' texto do D-' + n + ' com nome', t.length > 40 && t.includes('Maria')); T('X' + n + 'b sem pedir desbloqueio antes do dia', !/desbloque/i.test(t)); T('X' + n + 'c sem link de assinatura', !/http|assin/i.test(t)); }
T('X6 D-5 fala valor, data e aprovado', /R\$ 24\.890,62/.test(W.PRE90_TX(5, 'Maria', 24890.62, '24/12')) && /24\/12/.test(W.PRE90_TX(5, 'Maria', 24890.62, '24/12')) && /aprovado/.test(W.PRE90_TX(5, 'Maria', 24890.62, '24/12')));
T('X7 sem nome não quebra', /^Oi! /.test(W.PRE90_TX(5, '', 0, '24/12')) && /^Amanhã é o dia/.test(W.PRE90_TX(1, '', 0, '24/12')));
T('X8 fora da régua → vazio', W.PRE90_TX(6, 'A', 1, 'x') === '' && W.PRE90_TX(0, 'A', 1, 'x') === '');
// ---------- B785 ----------
T('A1 AGUARDA DESBLOQ ENTRANTE = aprovado', W.nassAprov785('AGUARDA DESBLOQ ENTRANTE'));
T('A2 APROVADO', W.nassAprov785('APROVADO'));
T('A3 ANALISE DOCUMENTAL', W.nassAprov785('ANALISE DOCUMENTAL'));
T('A4 FACTA 261 aguarda averbação entrante', W.nassAprov785('261 - AGUARDA AVERBACAO - ASSINATURA DIGITAL OK - ENTRANTE'));
T('A5 Quali Proposta Assinada', W.nassAprov785('Proposta Assinada'));
T('A6 AGUARDA FORM DIG WEB NÃO é aprovado', !W.nassAprov785('AGUARDA FORM DIG WEB'));
T('A7 FACTA 12 aguardando assinatura NÃO', !W.nassAprov785('12 - AGUARDANDO ASSINATURA DIGITAL'));
T('A8 "Motivos de aprovação: Consulta SRCC" NÃO (é da digitação, não do cliente)', !W.nassAprov785('Motivos de aprovação: 100001 - Consulta SRCC C Comissão'));
// ---------- mundo ----------
function mk(envX, props, opt = {}) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const M = { zap: [], nc: 0 };
  const env = Object.assign({ B1198: '0', B1199: '0' /* textos de antes; dias corridos em teste_b1198, o fluxo novo em teste_b1199 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async (url, o) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/\/proposals\/(\d+)\/observations/.test(u)) { const id = +u.match(/\/proposals\/(\d+)\//)[1]; return R({ data: (props.find(p => p.id === id) || {}).obs || [] }); }
    if (/\/proposals\/(\d+)(\?|$)/.test(u)) { M.nc++; const id = +u.match(/\/proposals\/(\d+)/)[1]; return R({ data: props.find(p => p.id === id) }); }
    if (/\/proposals\?/.test(u)) return R({ data: props, meta: {} });
    if (/\/conversations\/chatId\//.test(u)) return opt.conv ? R({ conversation: opt.conv }) : R({});
    if (/\/conversations\/.*\/messages/.test(u)) return R({ messages: opt.msgs || [] });
    if (/whatsapp\/message|\/messages$|send/.test(u) && o && o.method === 'POST') { M.zap.push(JSON.parse(o.body || '{}')); return R({ ok: 1 }); }
    return R({}); };
  const wa = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'wa_ord'").get() || {}).v || '[]'); } catch (e) { return []; } };
  return { db, env, M, wa }; }
const prop = (id, ddb, desc, obs, extra = {}) => Object.assign({ id, stage: 'awaiting_formalization', is_duplicate: false, customer: { name: 'MARIA DO TESTE', cpf: '00000000191', phones: [{ area_code: 11, number: '900000' + String(id).slice(-3) }] }, benefit: { benefit_dispatch_date: ddb + 'T00:00:00-03:00' }, proposal: { released_amount: 10000, bank: { name: 'Banco C6' } }, bank_reference: { bank_status: 'PENDENTE', bank_status_description: desc, proposal_number: '9' + id }, obs: (obs || []).map(t => ({ source: 'API', text: t, created_at: '2026-12-10T10:00:00-03:00' })) }, extra);
// relógio: terça 22/12/2026 10:00 (Brasília)
const RealDate = Date; let AGORA = RealDate.now(); class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } }; globalThis.Date = FakeDate; const fixa = iso => { AGORA = RealDate.parse(iso); };
fixa('2026-12-22T10:00:00-03:00');
{ // DDB 30/09 → 30/12 (D-5); aprovado entrante; sem janela no Zap → WhatsApp Web
  const { env, wa, db } = mk({}, [prop(101, '2026-09-30', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'])]);
  const n = await W.pre90Varre(env); const w = wa();
  T('R1 aprovado no D-5 → 1 mensagem na fila do WhatsApp Web', n === 1 && w.length === 1 && /5 dias úteis/.test(w[0].texto) && w[0].fone === '5511900000101', w);
  T('R1b nome e data', /Maria/.test(w[0].texto) && /30\/12/.test(w[0].texto));
  T('R1c marcou o dia', !!db.prepare("SELECT v FROM kv WHERE k = 'pre90_101_2026-12-22'").get());
  db.prepare("DELETE FROM kv WHERE k = 'pre90_t'").run(); const n2 = await W.pre90Varre(env); T('R2 mesma proposta no mesmo dia não repete', n2 === 0 && wa().length === 1);
}
{ const { env, wa } = mk({}, [prop(102, '2026-09-30', 'AGUARDA FORM DIG WEB', ['AGUARDA FORM DIG WEB'])]); const n = await W.pre90Varre(env); T('R3 sem assinar (não aprovado) → não entra', n === 0 && wa().length === 0); }
{ const { env, wa } = mk({}, [prop(103, '2026-10-02', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'])]); const n = await W.pre90Varre(env); T('R4 D-7 (04/01) ainda não entra', n === 0 && wa().length === 0); }
{ const { env, wa } = mk({}, [prop(104, '2026-09-23', 'AVERBE JA', ['AVERBE JA'])]); await env.DB.prepare('INSERT INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('d91_104', JSON.stringify({ id: '104', fone: '5511900000104', t: D('2026-12-22'), cedo: 1 }), D('2027-01-30')).run(); const n = await W.pre90Varre(env); T('R5 já está no dia da liberação (D91 cedo) → régua não manda', n === 0 && wa().length === 0); }
{ const { env, wa } = mk({}, [prop(105, '2026-09-24', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'], { stage: 'canceled' })]); const n = await W.pre90Varre(env); T('R6 cancelada não entra', n === 0 && wa().length === 0); }
{ const { env, wa } = mk({}, [prop(106, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'])]); const n = await W.pre90Varre(env); T('R7 D-1 (23/12): "amanhã é o dia"', n === 1 && /manhã é o dia/.test(wa()[0].texto), wa()); }
{ const { env, wa } = mk({ PRE90: '0' }, [prop(107, '2026-09-30', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'])]); const n = await W.pre90Varre(env); T('R8 chave PRE90 = 0 desliga', n === 0 && wa().length === 0); }
{ const { env, wa } = mk({}, [prop(108, '2026-09-30', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE']), prop(109, '2026-09-29', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'], { customer: { name: 'MARIA DO TESTE', phones: [{ area_code: 11, number: '900000108' }] } })]); const n = await W.pre90Varre(env); T('R9 duas propostas do mesmo telefone → 1 mensagem no dia', n === 1 && wa().length === 1); }
{ const msgs = [{ autor: 'usuario', createdAt: new Date(Date.now() - 2 * 3600000).toISOString(), mensagem: { type: 'text', mensagem: 'oi' } }, { autor: 'atendente', createdAt: new Date(Date.now() - 6 * 3600000).toISOString(), mensagem: { type: 'text', mensagem: 'ok' } }];
  const { env, wa, M } = mk({}, [prop(110, '2026-09-30', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'])], { conv: { _id: 'c1', sessionId: 's1', status: 'open' }, msgs }); const n = await W.pre90Varre(env); T('R10 janela do Zap aberta → vai pelo Zap, não pela fila', n === 1 && wa().length === 0 && M.zap.length >= 1, { n, wa: wa(), zap: M.zap.length }); }
{ const msgs = [{ autor: 'atendente', createdAt: new Date(Date.now() - 1 * 3600000).toISOString(), mensagem: { type: 'text', mensagem: 'ok' } }];
  const { env, wa } = mk({}, [prop(111, '2026-09-30', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'])], { conv: { _id: 'c2', sessionId: 's1', status: 'open' }, msgs }); const n = await W.pre90Varre(env); T('R11 atendente falou há 1 h → espera (não manda agora)', n === 0 && wa().length === 0); }
fixa('2026-12-22T19:30:00-03:00'); { const { env, wa } = mk({}, [prop(112, '2026-09-30', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'])]); const n = await W.pre90Varre(env); T('R12 depois das 19h não manda', n === 0 && wa().length === 0); }
fixa('2026-12-26T10:00:00-03:00'); { const { env, wa } = mk({}, [prop(113, '2026-09-30', 'AGUARDA DESBLOQ ENTRANTE', ['AGUARDA DESBLOQ ENTRANTE'])]); const n = await W.pre90Varre(env); T('R13 sábado não manda', n === 0 && wa().length === 0); }
fixa('2026-12-22T10:00:00-03:00');
// B785 integrado: descrição pendente, observação aprovada
{ const { env } = mk({}, [prop(120, '2026-09-23', 'PENDENTE', ['APROVADO', 'AGUARDA DESBLOQ ENTRANTE'])]); const r = await W.nassBancoAss731(env, 120); T('B1 observação APROVADO barra o lembrete de assinatura', /APROVADA/.test(r), r); }
{ const { env } = mk({}, [prop(121, '2026-09-23', 'AGUARDA FORM DIG WEB', ['AGUARDA FORM DIG WEB'])]); const r = await W.nassBancoAss731(env, 121); T('B2 sem assinar continua recebendo lembrete', r === '', r); }
{ const { env } = mk({ B785: '0' }, [prop(122, '2026-09-23', 'PENDENTE', ['APROVADO'])]); const r = await W.nassBancoAss731(env, 122); T('B3 chave B785 = 0 → antigo', r === '', r); }
T('C1 a régua roda no relógio junto com o dia da liberação', /try \{ await dia91Vigia\(env\); \} catch \(e\) \{\} try \{ await pre90Varre\(env\); \} catch \(e\) \{\}/.test(SRC));
globalThis.Date = RealDate;
console.log(`B785/B786: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
