// Teste SEM ENVIO da B1133 (AUMENTO do agente sai pela conversa do pedido) e da B1134 (a conta nova chega ao aumento ainda não digitado).
// uso: node --no-warnings nuvem/teste_b1133.mjs (W8SRC=outra cópia). Código real, com banco, relógio e internet de mentira. Dados inventados.
process.env.TZ = 'UTC';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
const H = 3600000, BR = (d, h, m = 0) => Date.UTC(2026, 11, d, h + 3, m); let AGORA = BR(28, 10, 1), VOLTA = 0;
const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'), ARQ = os.tmpdir() + '/worker_b1133_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1133 = {') + '\nexport { agFaz, ajConta, aumLe, aumPoe, f2Pega, f2Poe, f2Db };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const F = '5511900001131', CV = 'c'.repeat(24), SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', CPF = '52998224725'; const nc = t => new DR(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
function mundo(o = {}) { AGORA = BR(28, 10, 1) + (++VOLTA) * 60000; globalThis.__nc822 = { t: 0, n: 0 }; const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE IF NOT EXISTS env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map(), S = { dig: [], para: [], zap: [], ag: [], sims: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', ZAP_NUVEM: '1', CLT_ON: '1', CLT_C6_SONDA: '0', AUM_ON: '1', AUM_FACTA: '1', __HORA: 10, __RAPIDO: 1, TESTE_FONES: '5500000000000', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, FILA: { async send() {}, async sendBatch() {} }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url), R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}, mm; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: o.aberta || CV, isFechado: false, chatId: F, sessionId: o.sidAb || SID, etiquetas: o.et || [], stageId: '', pushName: 'Teste' }] }); if (/\/messages/.test(u)) return R({ messages: [] }); if (/whatsapp\/message/.test(u)) { S.zap.push(String(b.message || '')); S.para.push(JSON.stringify(b) + u); return R({ ok: true }); } return R({ ok: 1 }); }
    if (/send-margin/.test(u)) { S.dig.push(b); return R({ data: { operation_id: 'op1' } }); }
    if (/integrations\/operations/.test(u)) return R({ data: { status: 'completed', bank_external_id: 'QUA0001', result: { formalization_link: 'https://signer.exemplo/x' } } });
    if ((mm = /\/integrations\/([a-z0-9]+)\/simulate-([a-z]+)/.exec(u))) { S.sims.push(mm[1] + '-' + mm[2]); return R({ data: { execution_id: 'e1', status: 'completed', result: { simulations: o.sims || [] } } }); }
    if (/\/proposals\?/.test(u)) return o.ncErro ? R({}, 500) : R({ data: o.props || [], meta: {} });
    if (/integrations\/executions/.test(u)) return R({ data: { status: 'completed', result: { simulations: o.sims || [] } } });
    return R({}); };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, JSON.stringify(v), AGORA + 60 * 864e5);
  return { env, S, poe, cnt: k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0) }; }
const CNOVA = 'd'.repeat(24), SIDN = '33333333-bbbb-4bbb-8bbb-bbbbbbbbbbbb', SIM = [{ status: 'success', offer_token: 'tk', released_amount: 1838.21, installment: 42, term: 108, table_id: 617, table_name: '000617 Novo Aumento 108x', eligibility: 'enabled_eligible' }];
const NOVA = { banco: '748', agencia: '4321', conta: '777772', tipo_conta: 'CORRENTE' }, VELHA = { banco: '389', agencia: '1', conta: '555557', tipo: 'corrente', completa: 1, corrente: 1 };
const FIC = { nome: 'TESTE DA SILVA', mae: 'MAE TESTE', nascimento: '12/09/1960', beneficio: '1234567890', renda: 1621, ddb: '16/07/2016', cep: '01310100', endereco: 'RUA A', numero: '1', bairro: 'B', cidade: 'SAO PAULO', uf: 'SP', sexo: 'M' };
const aum = (x = {}) => Object.assign({ fone: F, fEnvio: F, sid: SID, conv: CV, nome: 'Teste', nm: 'Teste', cpf: CPF, banco: 'QUALIBANK', parc: 42, parcOf: '42,00', libOf: '1.838,21', esp: '41', idade: 66, ficha: FIC, conta: VELHA, origem: 'ag', st: 'junto', t0: AGORA, tOf: AGORA, tMod: AGORA, prazo: 108 }, x);
const ped = (x = {}) => Object.assign({ st: 'oferta', fone: F, fEnvio: F, sid: SID, conv: CV, nome: 'Teste', cpf: CPF, ficha: FIC, conta: VELHA, tSt: AGORA, oferta: { itens: [{ n: 1, tipo: 'port' }, { n: 2, tipo: 'aumento' }] } }, x);
const monta = async (o = {}) => { const M = mundo(Object.assign({ sims: SIM }, o)); await W.f2Db(M.env); if (o.P !== null) await W.f2Poe(M.env, ped(o.P)); await W.aumPoe(M.env, aum(o.A)); return M; };
const conta = M => { const b = M.S.dig[0]; return b ? (b.bank_account || b.liberation_account || {}).bank_code + '/' + (b.bank_account || b.liberation_account || {}).agency_number : 'nada'; };
// ---- B1134
{ let M = await monta(); let r = await W.ajConta(M.env, await W.f2Pega(M.env, F), F, NOVA, 'AJUSTAR DADOS conta=748 4321 77777-2'); let A = await W.aumLe(M.env, F); T('caso real: ajuste antes da digitação guarda no aumento', r === 1 && A.contaCli && A.contaCli.banco === '748' && A.contaCli.forca === 1 && A.st === 'junto', { r, A });
  await W.agFaz(M.env, F, CV, 'AUMENTO'); T('e a digitação sai com a conta nova', conta(M) === '748/4321', { c: conta(M), h: M.S });
  M = await monta({ env: { B1134: '0' } }); await W.ajConta(M.env, await W.f2Pega(M.env, F), F, NOVA, 'x'); A = await W.aumLe(M.env, F); T('B1134 = 0: não guarda', !A.contaCli, A); await W.agFaz(M.env, F, CV, 'AUMENTO'); T('B1134 = 0: conta velha, como era', /^389\//.test(conta(M)), conta(M));
  M = await monta({ P: { contaCli: Object.assign({ forca: 1 }, NOVA) } }); await W.agFaz(M.env, F, CV, 'AUMENTO'); T('conta só no pedido: o aceite pega', conta(M) === '748/4321', conta(M));
  M = await monta({ P: { cpf: '11144477735', contaCli: Object.assign({ forca: 1 }, NOVA) } }); await W.agFaz(M.env, F, CV, 'AUMENTO'); T('pedido de OUTRO CPF: não usa', /^389\//.test(conta(M)), conta(M));
  M = await monta({ P: { contaCli: Object.assign({}, NOVA) } }); await W.agFaz(M.env, F, CV, 'AUMENTO'); T('conta só escrita, sem escolha: vale a do sistema', /^389\//.test(conta(M)), conta(M));
  M = await monta({ P: { contaCli: Object.assign({ forca: 1 }, NOVA) }, A: { contaCli: { banco: '237', agencia: '1234', conta: '777770', forca: 1 } } }); await W.agFaz(M.env, F, CV, 'AUMENTO'); T('aumento com conta escolhida própria: não troca', conta(M) === '237/1234', conta(M));
  M = await monta({ P: null }); await W.agFaz(M.env, F, CV, 'AUMENTO'); T('sem pedido: como era', /^389\//.test(conta(M)), conta(M));
  M = await monta({ A: { st: 'pago', proposta: 'QUA9' } }); await W.ajConta(M.env, await W.f2Pega(M.env, F), F, NOVA, 'x'); A = await W.aumLe(M.env, F); T('aumento já pago: não mexe', !A.contaCli && A.st === 'pago', A); }
// ---- B1133
{ const caso = async (o = {}) => { const M = await monta(Object.assign({ P: null, aberta: CNOVA, sidAb: SIDN }, o)); await W.agFaz(M.env, F, o.conv || CNOVA, 'AUMENTO'); const A = await W.aumLe(M.env, F); return { conv: A.conv, sid: A.sid, st: A.st, novo: M.S.para.length > 0 && M.S.para.every(x => x.includes(SIDN)), velho: M.S.para.some(x => x.includes(SID)), n: M.S.para.length }; };
  let r = await caso(); T('caso real: link sai pela conversa do pedido', r.conv === CNOVA && r.sid === SIDN && r.novo && r.st === 'link', r);
  r = await caso({ env: { B1133: '0' } }); T('B1133 = 0: conversa antiga, como era', r.conv === CV && r.velho, r);
  r = await caso({ aberta: CV, sidAb: SID, conv: CV }); T('mesma conversa: nada muda', r.conv === CV && r.velho && r.st === 'link', r);
  r = await caso({ aberta: 'e'.repeat(24) }); T('pedido em conversa que não é a aberta: não muda', r.conv === CV, r); }
console.log(`B1133 e B1134: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
