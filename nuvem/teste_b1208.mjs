// B1208: o PEDIDO AUMENTO lido com atraso não digita em dobro. SEM ENVIO; dados inventados. uso: node --no-warnings nuvem/teste_b1208.mjs (WORKER=/pasta/worker.js)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
process.env.TZ = 'America/Sao_Paulo';
 
const T0 = Date.UTC(2026, 11, 25, 12, 54, 0);   // 09:54 em Brasília
let AGORA = T0; const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const ST = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ST(f, 0, ...a);   // esperas não atrasam o teste
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_p2912b_a_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER926 = {') + '\nexport { agFaz, aumLe, aumConfere, cancel773, ETQ_K773 };\nexport const cancel926x = typeof cancel926 === "function" ? cancel926 : null;\n');
const W = await import(ARQ); try { fs.unlinkSync(ARQ); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const TEM = !!W.cancel926x;   // a cópia de antes do conserto não tem a função: os casos "novos" têm de ACUSAR nela
const CPF = '01234567890', FONE = '5511970000926', CONV = 'aaaaaaaaaaaaaaaaaaaa0926', NB = '1234567890', SID = '11111111-2222-3333-4444-555555555555';
const K = W.ETQ_K773, OUTRA = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
const SIM_OK = () => ({ simulations: [{ status: 'success', offer_token: 'tok925', table_id: 55, table_name: 'SMART 1 SB', released_amount: 1900.5, installment: 42, term: 108, eligibility: 'enabled_eligible' }] });
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], notas: [], sims: [], digs: [], pedidos: [], corpos: [], etq: o.etq === undefined ? [K] : o.etq, etqCt: o.etqCt || [], zapFora: !!o.zapFora, semConv: !!o.semConv, lidas: 0, op: o.op || null };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {} if (m !== 'GET') S.corpos.push(String((op && op.body) || ''));
    if (/zapresponder/.test(u)) {
      if (m === 'GET' && /\/conversations\/chatId\//.test(u)) { S.lidas++; if (S.zapFora) return R({ erro: 'fora' }, 500); if (S.semConv) return R({}, 404); return R({ conversation: { _id: CONV, isFechado: false, departamento_responsavel_atendimento: SID, etiquetas: S.etq.map(x => ({ _id: x })), contato: { _id: 'cccccccccccccccccccccccc', etiquetas: S.etqCt.map(x => ({ _id: x })) } } }); }
      if (m === 'GET' && /\/messages/.test(u)) return o.semLer ? R({}, 500) : R({ messages: (o.ms || []).map((x, i) => ({ _id: 'm' + i, autor: x.a || 'comentario', createdAt: new DataReal(T0 - x.min * MIN).toISOString(), isRemoved: false, mensagem: { mensagem: x.x, type: 'text' } })).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)) });
      if (/\/conversation\/[^/]+\/comment/.test(u)) { S.notas.push(String(b.text || '')); return R({ ok: true }); }
      if (m === 'POST') { if (b.message !== undefined || b.number !== undefined) S.envios.push({ para: String(b.number || b.chatId || ''), texto: String(b.message || '') }); return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) { let mm; if ((mm = u.match(/\/integrations\/([a-z0-9]+)\/simulate-margin/))) { S.sims.push({ banco: mm[1], corpo: b }); return R({ data: { execution_id: 'e' + S.sims.length } }); }
      if ((mm = u.match(/\/integrations\/([a-z0-9]+)\/send-margin/))) { S.digs.push({ banco: mm[1], corpo: b }); return R({ data: { operation_id: 'op' + S.digs.length } }); }
      if (/\/integrations\/operations\//.test(u)) return R({ data: S.op ? S.op() : { status: 'running' } });
      if (/\/integrations\/executions\//.test(u)) return R({ data: { status: 'completed', result: SIM_OK() } });
      return R({ data: /\/proposals\?/.test(u) ? (o.props || []) : [], meta: {} }); }
    return R({});
  };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k) || null;
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:f2', 'log:aum', 'log:erro', 'log:sombra', 'log:fire']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} try { const r = linha(k); if (r) t += JSON.parse(r.v).join('\n') + '\n'; } catch (e) {} } return t; };
  const aum = () => { try { const r = db.prepare('SELECT st, t, v FROM aum WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { _st: r.st, _t: r.t }) : null; } catch (e) { return null; } };
  const poeAum = (A = {}) => { const X = Object.assign({ fone: FONE, fEnvio: FONE, sid: SID, conv: CONV, nm: 'Cliente', nome: 'Cliente Teste', cpf: CPF, st: 'oferta', banco: 'FACTA', esp: '21', idade: 64, parc: 42, libOf: '1.900,50', parcOf: '42,00', tOf: AGORA - 2 * MIN, origem: 'ag', ficha: { nome: 'CLIENTE TESTE', nascimento: '10/05/1962', beneficio: NB, ddb: '01/02/2015', renda: 1621, cep: '01001000', endereco: 'PRACA DA SE', numero: '1', bairro: 'SE', cidade: 'SAO PAULO', uf: 'SP' }, conta: { banco: '104', agencia: '0001', conta: '123456', dv: '1', tipo: 'corrente' } }, A); db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, X.st, X.prox || 0, JSON.stringify(X)); return X; };
  const todos = () => S.corpos.join('\n') + '\n' + S.notas.join('\n');
  return { env, S, KVM, linha, cnt, reg, aum, poeAum, todos };
}
const cache = async (M, v) => { await M.env.KV.put('k773_' + FONE, v); db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('k773_' + FONE, v, AGORA + 2 * MIN); };
const digitou = M => M.S.sims.length > 0 || M.S.digs.length > 0;
const PED = '🧑‍💻 AGENTE NUVEM 08:30 — SÓ O AUMENTO\n⛔ NUVEM: não digitar a troca, nenhuma delas\n⛔ NUVEM: não mandar link da renovação\nPEDIDO À NUVEM: AUMENTO', PARE = '🧑‍💻 AGENTE NUVEM 08:34 — DIGITANDO PELO CONECTOR SÓ O AUMENTO\n⛔ NUVEM: não digitar o aumento, já estou fazendo\n⛔ NUVEM: não digitar a troca, nenhuma delas';
const prop = (o = {}) => ({ id: 1, stage: o.stage || 'awaiting_formalization', customer: { cpf: o.cpf || CPF }, benefit: { registration_number: o.nb || NB }, proposal: { bank: { name: o.bk || 'FACTA' }, product: { id: 12, name: o.pr || 'Aumento Salarial' }, table_name: 'x' }, bank_reference: { proposal_number: '99', bank_status: 'PENDENTE FORMALIZACAO' }, dates: { created_at: o.em || '2026-12-25 09:50:00' } });
async function ped(o, A) { const M = mundo(Object.assign({ etq: [] }, o)); M.poeAum(Object.assign({ st: 'combo' }, A || {})); await W.agFaz(M.env, FONE, CONV, 'AUMENTO'); return M; }
let M = await ped({ ms: [{ min: 8, x: PED }, { min: 3, x: PARE }] }); T('A1 caso real: nota mais nova manda não digitar → não digita', !digitou(M) && M.cnt('b1208_dobro') === 1 && !M.S.envios.length && M.aum().st === 'combo', M.reg().slice(-400));
M = await ped({ ms: [{ min: 8, x: PED }, { min: 3, x: PARE }], env: { B1208: '0' } }); T('A2 desligada: digita (o defeito)', digitou(M));
M = await ped({ ms: [{ min: 8, x: PARE }, { min: 3, x: PED }] }); T('A3 pedido mais novo que a ordem → digita', digitou(M), M.reg().slice(-300));
M = await ped({ ms: [{ min: 3, x: PED }] }); T('A4 ordem só da troca → digita', digitou(M));
M = await ped({ ms: [{ min: 8, x: PED }, { min: 3, x: '🧑‍💻 AGENTE NUVEM — ⛔ NUVEM: não digitar a troca' }] }); T('A5 nota nova só da troca → digita', digitou(M));
M = await ped({ ms: [{ min: 8, x: PED }, { min: 3, x: '⛔ NUVEM: não digitar nada, a cliente desistiu' }] }); T('A6 "não digitar nada" → não digita', !digitou(M));
M = await ped({ ms: [{ min: 8, x: PED }, { min: 3, x: '☁️ NUVEM 08:33 — ⛔ NUVEM: não digitar o aumento' }] }); T('A7 nota da própria nuvem não conta', digitou(M));
M = await ped({ ms: [{ min: 3, x: PED }], props: [prop()] }); T('A8 aumento vivo no mesmo banco → não digita e diz o número', !digitou(M) && /nº 99/.test(M.reg()), M.reg().slice(-300));
M = await ped({ ms: [{ min: 3, x: PED }], props: [prop({ stage: 'canceled' })] }); T('A9 aumento cancelado → digita', digitou(M));
M = await ped({ ms: [{ min: 3, x: PED }], props: [prop({ bk: 'Quali Banking' })] }); T('A10 aumento em outro banco → digita', digitou(M));
M = await ped({ ms: [{ min: 3, x: PED }], props: [prop({ nb: '9999999999' })] }); T('A11 aumento de outro benefício → digita', digitou(M));
M = await ped({ ms: [{ min: 3, x: PED }], props: [prop({ em: '2026-12-20 09:50:00' })] }); T('A12 aumento de 5 dias atrás → digita, como antes', digitou(M));
M = await ped({ semLer: 1 }); T('A13 conversa sem leitura → digita, como antes', digitou(M));
console.log('teste_b1208: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0); 
