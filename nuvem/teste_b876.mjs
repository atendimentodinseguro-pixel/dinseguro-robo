// Teste SEM ENVIO do B876 (varreduras do New Corban leem até o fim; a proposta atualizada por último não fica mais de fora). CPFs e telefones falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b876.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { pre90Varre, dia91Vigia, pgMax876, ncPag876, corte876 };\n';
fs.writeFileSync('/tmp/worker_b876_teste.mjs', src); const W = await import('/tmp/worker_b876_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const D = s => Date.parse(s + 'T00:00:00-03:00');
// ---------- teto de páginas ----------
T('P1 ligado: 6 → 60', W.pgMax876({}, 6) === 60);
T('P2 ligado: 12 → 60', W.pgMax876({}, 12) === 60);
T('P3 B876 = 0 → o teto de antes', W.pgMax876({ B876: '0' }, 6) === 6 && W.pgMax876({ B876: '0' }, 8) === 8);
T('P4 NC_PG_MAX muda o teto', W.pgMax876({ NC_PG_MAX: '90' }, 8) === 90);
T('P5 NC_PG_MAX menor que o de antes não diminui', W.pgMax876({ NC_PG_MAX: '3' }, 8) === 8);
T('P6 NC_PG_MAX absurdo fica em 200', W.pgMax876({ NC_PG_MAX: '99999' }, 8) === 200);
// ---------- mundo: New Corban com páginas (ordem crescente de atualização, como o de verdade) ----------
function mk(envX, pags, opt = {}) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const M = { zap: [], lidas: [], det: 0, n429: opt.n429 || 0, pg429: opt.pg429 || 0, pg500: opt.pg500 || 0 }; const todas = pags.flat();
  const env = Object.assign({ B1199: '0' /* textos de antes; o fluxo novo em teste_b1199 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async (url, o) => { const u = String(url); const R = (j, s = 200, h = {}) => new Response(JSON.stringify(j), { status: s, headers: Object.assign({ 'content-type': 'application/json' }, h) });
    if (/\/proposals\/(\d+)\/observations/.test(u)) { const id = +u.match(/\/proposals\/(\d+)\//)[1]; return R({ data: (todas.find(p => p.id === id) || {}).obs || [] }); }
    if (/\/proposals\/(\d+)(\?|$)/.test(u)) { M.det++; const id = +u.match(/\/proposals\/(\d+)/)[1]; return R({ data: todas.find(p => p.id === id) }); }
    if (/\/proposals\?/.test(u)) { const mc = u.match(/cursor=c(\d+)/); const i = mc ? +mc[1] : 1;
      if (M.pg500 === i) { M.t500 = (M.t500 || 0) + 1; return R({ message: 'erro interno' }, 500); }
      if (M.pg429 === i && M.n429 > 0) { M.n429--; return R({ message: 'Limite de requisições' }, 429, { 'retry-after': '3' }); }
      M.lidas.push(i); return R({ data: pags[i - 1] || [], meta: { next_cursor: i < pags.length ? 'c' + (i + 1) : null } }); }
    if (/\/conversations\/chatId\//.test(u)) return R({});
    if (/\/conversations\/.*\/messages/.test(u)) return R({ messages: [] });
    if (/whatsapp\/message|\/messages$|send/.test(u) && o && o.method === 'POST') { M.zap.push(JSON.parse(o.body || '{}')); return R({ ok: 1 }); }
    return R({}); };
  const wa = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'wa_ord'").get() || {}).v || '[]'); } catch (e) { return []; } };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || '';
  const erros = () => db.prepare("SELECT k, n FROM cnt WHERE k LIKE 'b876%'").all();
  return { db, env, M, wa, kv, erros }; }
const prop = (id, ddb, desc, extra = {}) => Object.assign({ id, stage: 'awaiting_formalization', is_duplicate: false, customer: { name: 'CLIENTE DO TESTE', cpf: '00000000191', phones: [{ area_code: 11, number: '900000' + String(id).slice(-3) }] }, benefit: { benefit_dispatch_date: ddb + 'T00:00:00-03:00' }, proposal: { released_amount: 10000, bank: { name: 'Banco C6' } }, bank_reference: { bank_status: 'PENDENTE', bank_status_description: desc, proposal_number: '9' + id }, obs: [{ source: 'API', text: desc, created_at: '2026-12-10T10:00:00-03:00' }] }, extra);
// N páginas de propostas antigas (canceladas, sem data) e a proposta que interessa na ÚLTIMA página (a atualizada por último)
const mundo = (nPag, alvo) => { const P = []; for (let i = 1; i <= nPag; i++) P.push([prop(1000 + i, '2020-01-01', 'CANCELADA', { stage: 'canceled' })]); P[nPag - 1].push(alvo); return P; };
const RealDate = Date; let AGORA = RealDate.now(); class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } }; globalThis.Date = FakeDate; const fixa = iso => { AGORA = RealDate.parse(iso); delete globalThis.__nc822; };
const realST = globalThis.setTimeout; globalThis.setTimeout = (f, ms) => { AGORA += (+ms || 0); f(); return 0; };   // as esperas (pausa do limite de requisições) não demoram no teste, mas o relógio anda
// ---------- régua dos 5 dias (pré-90) ----------
fixa('2026-12-22T10:00:00-03:00');   // terça; DDB 23/09 → dia 23/12 → D-1
{ const { env, wa, M } = mk({}, mundo(11, prop(201, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE'))); const n = await W.pre90Varre(env);
  T('R1 proposta na 11ª página (atualizada por último) → entra na régua', n === 1 && wa().length === 1 && /manhã é o dia/.test(wa()[0].texto) && wa()[0].fone === '5511900000201', { n, wa: wa(), lidas: M.lidas });
  T('R1b leu as 11 páginas, na ordem', M.lidas.join(',') === '1,2,3,4,5,6,7,8,9,10,11', M.lidas); }
{ const { env, wa, M } = mk({ B876: '0' }, mundo(11, prop(202, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE'))); const n = await W.pre90Varre(env);
  T('R2 B876 = 0 → o de antes: para na 8ª página e a proposta fica de fora (o defeito)', n === 0 && wa().length === 0 && M.lidas.length === 8, { n, lidas: M.lidas }); }
{ const { env, wa, M } = mk({}, mundo(3, prop(203, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE'))); const n = await W.pre90Varre(env);
  T('R3 poucas páginas: igual a antes (3 lidas, 1 mensagem)', n === 1 && M.lidas.length === 3 && wa().length === 1, { n, lidas: M.lidas }); }
{ const { env, wa, M, erros } = mk({}, mundo(11, prop(204, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE')), { pg429: 5, n429: 1 }); const n = await W.pre90Varre(env);
  T('R4 limite de requisições na 5ª página → espera a pausa, tenta de novo e chega ao fim', n === 1 && wa().length === 1 && M.lidas.join(',') === '1,2,3,4,5,6,7,8,9,10,11', { n, lidas: M.lidas });
  T('R4b sem falha contada', !erros().some(x => x.k === 'b876_falhou'), erros()); }
{ const { env, wa, M, kv, erros } = mk({}, mundo(11, prop(205, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE')), { pg429: 5, n429: 9 }); const n = await W.pre90Varre(env);
  T('R5 limite de requisições 3 vezes seguidas → desiste desta volta sem mandar nada pela metade', n === 0 && wa().length === 0, { n, lidas: M.lidas });
  T('R5b e volta em 10 min (não em 30)', Math.abs((+kv('pre90_t')) - (AGORA - 20 * 60000)) < 90000, kv('pre90_t'));
  T('R5c falha contada', erros().some(x => x.k === 'b876_falhou'), erros()); }
{ const { env, wa, kv, M } = mk({}, mundo(11, prop(206, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE')), { pg500: 4 }); const n = await W.pre90Varre(env);
  T('R6 New Corban com erro na 4ª página → não manda nada e volta em 10 min', n === 0 && wa().length === 0 && Math.abs((+kv('pre90_t')) - (AGORA - 20 * 60000)) < 90000, kv('pre90_t'));
  T('R6b erro que não é limite de requisições não é repetido (1 tentativa só)', M.t500 === 1, M.t500); }
{ const { env, wa, kv } = mk({ B876: '0' }, mundo(3, prop(207, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE')), { pg500: 2 }); const n = await W.pre90Varre(env);
  T('R7 B876 = 0 com erro → o de antes (só daqui a 30 min)', n === 0 && Math.abs((+kv('pre90_t')) - AGORA) < 90000, kv('pre90_t')); }
{ const { env, wa, M, db, erros } = mk({ NC_PG_MAX: '9' }, mundo(11, prop(208, '2026-09-23', 'AGUARDA DESBLOQ ENTRANTE'))); const n = await W.pre90Varre(env);
  T('R8 teto de 9 páginas com 11 → corta, mas AVISA (falha contada; nunca em silêncio)', n === 0 && M.lidas.length === 9 && erros().some(x => x.k === 'b876_corte'), { lidas: M.lidas, e: erros() }); }
{ const { env, wa, M } = mk({}, mundo(11, prop(209, '2026-09-23', 'AGUARDA FORM DIG WEB'))); const n = await W.pre90Varre(env);
  T('R9 achou, mas não assinou → continua sem mensagem (regra de antes)', n === 0 && wa().length === 0 && M.lidas.length === 11, { n }); }
// ---------- dia da liberação (mesma leitura) ----------
fixa('2026-12-23T06:05:00-03:00');   // DDB 23/09 → dia 23/12 = hoje, 6h
{ const { env, wa, M, kv } = mk({}, mundo(11, prop(301, '2026-09-23', 'AVERBE JA'))); await W.dia91Vigia(env); const o = JSON.parse(kv('d91_301') || 'null');
  T('L1 proposta na 11ª página → entra no dia da liberação', !!o && o.t === D('2026-12-23'), { o, lidas: M.lidas });
  T('L1b e a mensagem do desbloqueio sai às 6h (fila do WhatsApp Web, janela fechada)', wa().length === 1 && wa()[0].fone === '5511900000301' && /desbloquear o benefício/.test(wa()[0].texto), wa()); }
{ const { env, wa, M, kv } = mk({ B876: '0' }, mundo(11, prop(302, '2026-09-23', 'AVERBE JA'))); await W.dia91Vigia(env);
  T('L2 B876 = 0 → o de antes: não acha e não manda (o defeito)', !kv('d91_302') && wa().length === 0 && M.lidas.length === 8, { lidas: M.lidas }); }
{ const { env, wa, M, kv } = mk({}, mundo(11, prop(303, '2026-09-23', 'AVERBE JA')), { pg429: 10, n429: 2 }); await W.dia91Vigia(env);
  T('L3 limite de requisições 2 vezes na 10ª página → ainda assim chega ao fim e manda', !!kv('d91_303') && wa().length === 1, { lidas: M.lidas }); }
{ const { env, wa, M, kv } = mk({}, mundo(11, prop(304, '2026-09-23', 'AVERBE JA')), { pg500: 9 }); await W.dia91Vigia(env);
  T('L4 erro na 9ª página → não achou nesta volta e a leitura volta em 10 min (não em 1 h)', !kv('d91_304') && Math.abs((+kv('d91scan_t')) - (AGORA - 50 * 60000)) < 90000, kv('d91scan_t')); }
{ const { env, wa, kv } = mk({ B876: '0' }, mundo(3, prop(305, '2026-09-23', 'AVERBE JA')), { pg500: 2 }); await W.dia91Vigia(env);
  T('L5 B876 = 0 com erro → o de antes (só daqui a 1 h)', Math.abs((+kv('d91scan_t')) - AGORA) < 90000, kv('d91scan_t')); }
// ---------- telefone da proposta (B875) + leitura completa, juntos: o caso de 24/12 ----------
fixa('2026-12-24T06:05:00-03:00');   // DDB 24/09 → dia 24/12
{ const alvo = prop(401, '2026-09-24', 'AVERBE JA', { references: { phone_id: 22 }, customer: { name: 'CLIENTE DO TESTE', cpf: '00000000272', phones: [{ id: 11, area_code: 35, number: '999990001' }, { id: 22, area_code: 75, number: '988880002' }] } });
  const { env, wa, kv } = mk({}, mundo(10, alvo)); await W.dia91Vigia(env);
  T('C1 cadastro com 2 telefones, proposta na última página → desbloqueio vai para o telefone DIGITADO NA PROPOSTA', wa().length === 1 && wa()[0].fone === '5575988880002', wa()); }
// ---------- as outras varreduras longas usam o mesmo teto ----------
for (const [nome, re] of [['evolução', /pag < pgMax876\(env, 6\)\); await corte876\(env, 'evolução das propostas'/], ['vídeo', /pag < pgMax876\(env, 6\)\); await corte876\(env, 'vídeo do pós-venda'/], ['falta assinar', /pg < pgMax876\(env, 8\)\); await corte876\(env, 'régua do falta assinar'/], ['radar', /pg < pgMax876\(env, 8\)\); await corte876\(env, 'radar do desbloqueio\/anuência'/], ['B814', /pag < pgMax876\(env, 12\)\); await corte876\(env, 'trocas paradas \(B814\)'/]]) T('S ' + nome + ' lê até o fim', re.test(SRC));
T('S2 nenhuma varredura de 14+ dias com teto fixo', !/updated_since=' \+ encodeURIComponent\(new Date\(ag - (1[4-9]|[2-9]\d|\d{3}) \* 864(e5|00000)\)\.toISOString\(\)\);[^\n]{0,700}while \(cur && pa?g < \d+\)/.test(SRC));
globalThis.Date = RealDate; globalThis.setTimeout = realST;
console.log(`B876: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
