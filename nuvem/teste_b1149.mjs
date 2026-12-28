// Teste SEM ENVIO da B1149 (aumento já digitado fica fora da oferta completa) e da B1150 (recado RESOLVIDO não vira falha). uso: node --no-warnings nuvem/teste_b1149.mjs (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'UTC';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
const H = 3600000, BR = (d, h, m = 0) => Date.UTC(2026, 11, d, h + 3, m); let AGORA = BR(28, 10, 1), VOLTA = 0;
const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'), ARQ = os.tmpdir() + '/worker_b1149_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1131 = {') + '\nexport { trata, cltPoe, cltLe, CLT_ET, aumOfereceSem, aumOfereceP, aumJuntoItem, recado952, aumLe, cltRelogio };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const F = '5511900001131', CV = 'c'.repeat(24), SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', CPF = '52998224725'; const nc = t => new DR(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
function mundo(o = {}) { AGORA = BR(28, 10, 1) + (++VOLTA) * 60000; globalThis.__nc822 = { t: 0, n: 0 }; const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE IF NOT EXISTS env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map(), S = { zap: [], ag: [], sims: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', ZAP_NUVEM: '1', CLT_ON: '1', CLT_C6_SONDA: '0', AUM_ON: '1', AUM_FACTA: '1', __HORA: 10, __RAPIDO: 1, TESTE_FONES: '5500000000000', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, FILA: { async send() {}, async sendBatch() {} }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url), R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}, mm; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: CV, isFechado: false, chatId: F, sessionId: SID, etiquetas: o.et || [], stageId: '', pushName: 'Teste' }] }); if (/\/messages/.test(u)) return R({ messages: [] }); if (/whatsapp\/message/.test(u)) { S.zap.push(String(b.message || '')); return R({ ok: true }); } return R({ ok: 1 }); }
    if ((mm = /\/integrations\/([a-z0-9]+)\/simulate-([a-z]+)/.exec(u))) { S.sims.push(mm[1] + '-' + mm[2]); return R({ data: { execution_id: 'e1', status: 'completed', result: { simulations: [] } } }); }
    if (/\/proposals\?/.test(u)) return o.ncErro ? R({}, 500) : R({ data: o.props || [], meta: {} });
    if (/integrations\/executions/.test(u)) return R({ data: { status: 'completed', result: { simulations: [] } } });
    return R({}); };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, JSON.stringify(v), AGORA + 60 * 864e5);
  return { env, S, poe, cnt: k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0) }; }
// ---- B1131
const LK = 'https://facta.ly/teste1131', prop = (x = {}) => Object.assign({ id: 501, stage: 'awaiting_formalization', customer: { cpf: CPF }, proposal: { product: { id: 12, name: 'Aumento Salarial' }, bank: { id: 935, name: 'FACTA' }, table_name: 'AUMENTO - Smart 1', released_amount: 1856.52, installment_amount: 42, term: 108 }, bank_reference: { proposal_number: '125000498', formalization_link: LK, bank_status: 'PENDENTE FORMALIZACAO' }, dates: { created_at: nc(BR(17, 8, 37)) } }, x);
{ const caso = async (o = {}) => { const M = mundo(o), P = { fone: F, oferta: { itens: [{ n: 1, tipo: 'port', valor: 300, parcela: 269.2, prazo: 108 }] } }, x = { fone: F, fEnvio: F, sid: SID, conv: CV, nome: 'Teste', cpf: o.cpf || CPF }; const r = await W.aumJuntoItem(M.env, x, { nome: 'TESTE DA SILVA', valorBeneficio: 1621, margem: 0, idade: 66, especie: '41', ddb: '16/07/2016', nascimento: '12/09/1960', beneficio: '1234567890' }, P); return { r, m: x.mot861, sims: M.S.sims.length, itens: P.oferta.itens.length, zap: M.S.zap.length, n: M.cnt('b1149_viva') }; };
  let r = await caso({ props: [prop()] }); T('caso real: aumento sem assinar → fora da oferta, troca fica', r.r === false && !r.sims && r.n === 1 && r.itens === 1 && !r.zap && r.m.q === 'andamento' && r.m.m.includes('125000498'), r);
  r = await caso({ props: [prop({ stage: 'in_progress' })] }); T('aumento assinado → fora', !r.sims && r.n === 1, r);
  r = await caso({ props: [] }); T('sem proposta: simula como antes', r.sims > 0 && !r.n, r);
  r = await caso({ props: [prop({ stage: 'canceled' })] }); T('cancelada: simula', r.sims > 0 && !r.n, r);
  r = await caso({ props: [prop({ customer: { cpf: '11144477735' } })] }); T('outro CPF: simula', r.sims > 0 && !r.n, r);
  r = await caso({ ncErro: 1 }); T('New Corban fora: não segura', !r.n, r);
  r = await caso({ props: [prop()], env: { B1149: '0' } }); T('B1149 = 0: como antes', r.sims > 0 && !r.n, r); }
{ let q = 0; const rec = async (tx, env0) => { const M = mundo({ env: env0 }); return await W.recado952(M.env, '55119000' + String(10000 + (++q)), [{ autor: 'comentario', createdAt: new Date(AGORA - 60000).toISOString(), mensagem: tx, message: tx, texto: tx, content: tx, text: tx }], AGORA); };
  const a = '🧑‍💻 AGENTE NUVEM 11:25 — X.\nENGENHEIRO: ';
  T('recado comum vale', (await rec(a + 'ver na tela do Quali qual das três foi assinada')) === 1);
  T('RESOLVIDO não vira falha', (await rec(a + 'RESOLVIDO — não precisa mais olhar as três na tela do Quali.')) === 0);
  T('RESOLVIDO, mas falta algo: vale', (await rec(a + 'RESOLVIDO o link, mas falta conferir a conta')) === 1);
  T('B1150 = 0: como antes', (await rec(a + 'RESOLVIDO — não precisa mais olhar as três', { B1150: '0' })) === 1); }
console.log(`B1149 e B1150: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
