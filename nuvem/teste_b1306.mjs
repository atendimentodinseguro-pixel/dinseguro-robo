// Teste SEM ENVIO da B1306 (engenheiro 30/12, falhas 5840 e 5844): PDF do cliente é sempre lido e guardado; a troca usa a conta do extrato de até 7 dias.
// uso: node --no-warnings nuvem/teste_b1306.mjs (W8SRC=outra cópia). Código real, internet de mentira, dados inventados.
process.env.TZ = 'UTC';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
const ST0 = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ST0(f, Math.min(+ms || 0, 3), ...a);   /* as esperas da nuvem passam na hora */
const H = 3600000, BR = (d, h, m = 0) => Date.UTC(2026, 11, d, h + 3, m); let AGORA = BR(28, 10, 1), VOLTA = 0;
const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'), ARQ = os.tmpdir() + '/worker_b1306_' + process.pid + '.mjs';
const T6 = SRC.includes('function le1306(');
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1131 = {').replace('const d = await f2ExtratoBaixa(env, A); R = d.erro ? d : await extratoLe1687(d.b);', 'const d = await globalThis.__baixa(env, A); R = d.erro ? d : JSON.parse(JSON.stringify(d.b));') + '\nexport { ' + (T6 ? 'conta1306, livro968, ' : '') + 'portDeps, f2Poe, aumPoe, zrEnvia, chamaClaude, trata, cltPoe, cltLe, CLT_ET, aumOfereceSem, aumOfereceP, aumLe, cltRelogio };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const F = '5511900001131', CV = 'c'.repeat(24), SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', CPF = '52998224725'; const nc = t => new DR(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
function mundo(o = {}) { AGORA = BR(28, 10, 1) + (++VOLTA) * 60000; globalThis.__nc822 = { t: 0, n: 0 }; const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE IF NOT EXISTS env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map(), S = { rede: 0, zap: [], ag: [], sims: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', ZAP_NUVEM: '1', CLT_ON: '1', CLT_C6_SONDA: '0', AUM_ON: '1', AUM_FACTA: '1', __HORA: 10, __RAPIDO: 1, TESTE_FONES: '5500000000000', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, FILA: { async send() {}, async sendBatch() {} }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  globalThis.fetch = async (url, op) => { S.rede++; const u = String(url), R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}, mm; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: CV, isFechado: false, chatId: F, sessionId: SID, etiquetas: o.et || [], stageId: '', pushName: 'Teste' }] }); if (/\/messages/.test(u)) return R({ messages: o.msgs || [] }); if (/whatsapp\/message/.test(u)) { S.zap.push(String(b.message || '')); return R({ ok: true }); } return R({ ok: 1 }); }
    if ((mm = /\/integrations\/([a-z0-9]+)\/simulate-([a-z]+)/.exec(u))) { S.sims.push(mm[1] + '-' + mm[2]); return R({ data: { execution_id: 'e1', status: 'completed', result: { simulations: [] } } }); }
    if (/\/proposals\?/.test(u)) return o.ncErro ? R({}, 500) : R({ data: o.props || [], meta: {} });
    if (/integrations\/executions/.test(u)) return R({ data: { status: 'completed', result: { simulations: [] } } });
    return R({}); };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, JSON.stringify(v), AGORA + 60 * 864e5);
  return { env, S, poe, kv: () => KVM.size, lin: () => ['kv', 'ag', 'zel', 'zj', 'f2'].reduce((n, t) => n + db.prepare('SELECT COUNT(*) AS n FROM ' + t).get().n, 0), cnt: k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0) }; }
// ---- B1306
const NB = '1234567890', DIA = 24 * H;
const lido = (x = {}) => Object.assign({ ok: 1, inss: 1, nb: NB, disp: 0, consig: 600, base: 0, bloq: 0, ativos: 1, susp: 0, emitT: AGORA - 60000, emit: '2026-12-28 09:00', ctr: [{ contrato: '512000111', banco: '389', ini: '09/2025', fim: '08/2033', total: 96, parcela: 374.9, emprestado: 17000, cetM: 1.94, jurM: 1.94, sit: 'Ativo' }], tab: { emprestimos: [] }, cbcV: 1, meio: 'Conta corrente', pagoEm: '341 - BANCO ITAU', ag: '0203', cc: '123454' }, x);
let BX = 0; const poePdf = (o, x) => { o.msgs = [{ _id: 'm1', autor: 'usuario', createdAt: new DR(AGORA).toISOString(), mensagem: { type: 'document', mimetype: 'application/pdf', fileName: 'e.pdf', url: 'https://arquivos.exemplo/e.pdf' } }]; globalThis.__baixa = async () => { BX++; return x && x.falha ? { erro: 'HTTP 500' } : { b: lido(x) }; }; };
const evPdf = (x = {}) => Object.assign({ type: 'message_received', author: { type: 'usuario' }, chatId: F, sessionId: SID, conversationId: CV, contactName: 'Teste', message: { type: 'document', mensagem: '' } }, x);
// st do aumento: com oferta aberta, PDF sem legenda acabava no fluxo do aumento
const cena = async (o = {}, st = 'oferta', x, e) => { BX = 0; const M = mundo(o); poePdf(o, x); if (st) await W.aumPoe(M.env, { fone: F, fEnvio: F, conv: CV, sid: SID, cpf: CPF, nm: 'Maria', st, libOf: '3.000,00', parcOf: '70,00', banco: 'FACTA', tOf: AGORA - H, origem: 'com' }); const L = []; const f0 = globalThis.fetch; try { await W.trata(M.env, evPdf(e)); } catch (y) { M.e = String(y); } return M; };
const livro = async M => T6 ? W.livro968(M.env, F, 1) : JSON.parse((await M.env.KV.get('extc_' + F)) || '{"L":[]}').L;
{ const M = await cena(); const L = await livro(M); T('PDF no meio da oferta do aumento: lido e guardado', !M.e && L.length === 1 && L[0].nb === NB && M.cnt('b1306_leu') === 1, [M.e, L, BX]); T('não escreve ao cliente nem chama o agente por isso', !M.S.zap.length && !M.S.ag.length, [M.S.zap, M.S.ag]); T('a conta do extrato fica guardada', L[0] && L[0].cta && L[0].cta.banco === '341' && L[0].cta.agencia === '0203' && L[0].cta.conta === '123454', L[0]); }
{ const M = await cena({}, ''); T('sem outro fluxo: a leitura de sempre, uma vez só', BX === 1 && (await livro(M)).length === 1 && M.cnt('b1306_leu') === 0, [BX, M.cnt('b1306_leu')]); }
{ const M = await cena({ env: { B1306: '0' } }); T('B1306 = 0: como antes (não lê)', BX === 0 && !(await livro(M)).length, BX); }
{ const M = await cena({ env: { F2_EXTRATO: '0' } }); T('F2_EXTRATO = 0: não lê', BX === 0); }
{ await cena({}, 'oferta', null, { message: { type: 'text', mensagem: 'ok' } }); T('texto não busca PDF por aqui', BX === 0, BX); }
{ await cena({}, 'oferta', null, { author: { type: 'atendente' } }); T('arquivo nosso não é lido', BX === 0, BX); }
{ const M = await cena({}, 'oferta', { falha: 1 }); T('arquivo que não baixou: não quebra nem guarda', !M.e && !(await livro(M)).length && M.cnt('b1306_leu') === 0, M.e); }
if (T6) { const P = (x = {}) => Object.assign({ fone: F, fEnvio: F, conv: 'd'.repeat(24), sid: SID, cpf: CPF, nome: 'MARIA', nm: 'Maria', st: 'zelok', ficha: { nome: 'MARIA', beneficio: NB } }, x);
  const troca = async (M, p) => { await W.f2Poe(M.env, p); return W.portDeps(M.env).contaCli(F); };
  const o = {}; let M = await cena(o); const t0 = AGORA; o.msgs = []; AGORA = t0 + 42 * H; let c = await troca(M, P()); T('42 h depois: a troca sai com a conta do extrato', c && c.banco === '341' && c.conta === '123454' && c.cli === 1 && M.cnt('b1306_conta') === 1, c);
  c = await troca(M, P({ contaCli: { banco: '104', agencia: '1', conta: '9' } })); T('conta mandada pelo cliente continua na frente', c && c.banco === '104', c);
  c = await troca(M, P({ ficha: { beneficio: '9876543210' } })); T('extrato de outro benefício não dá a conta', !c, c);
  c = await troca(M, P({ ficha: {} })); T('sem saber o benefício não usa', !c, c);
  M.env.B1306 = '0'; c = await troca(M, P()); T('B1306 = 0: conta como antes', !c, c); delete M.env.B1306;
  AGORA = t0 + 7.2 * DIA; c = await troca(M, P()); T('depois de 7 dias não vale', !c, c);
  const o2 = {}; M = await cena(o2, 'oferta', { meio: 'Cartão magnético' }); o2.msgs = []; AGORA += 42 * H; c = await troca(M, P()); T('cartão magnético: sem conta', !c && (await livro(M)).length === 1, c); }
console.log('teste_b1306: ' + ok + ' · ' + er); process.exit(er ? 1 : 0);
