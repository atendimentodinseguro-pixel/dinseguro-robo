// Teste do B940 — cobrança do desbloqueio e da anuência:
//  1. Quali "Anuência da Portabilidade - Benefício bloqueado pelo beneficiário" é fase de DESBLOQUEIO (antes a nuvem pedia a confirmação
//     no Meu INSS sem o pedido existir); 2. a fase guardada errada é corrigida sem chamar o agente de novo; 3. o radar não perde a volta
//     de 15 min quando o New Corban está em pausa por limite de requisições.
// uso: TZ=UTC node --no-warnings nuvem/teste_b940.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPF e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 14, 20, 0);   // quinta 24/12/2026, 11:20 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const ESPERA = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ESPERA(f, 0, ...a);
const CAM = process.env.WORKER || new URL('./worker.js', import.meta.url).pathname; const SRC = fs.readFileSync(CAM, 'utf8'); const ARQ = '/tmp/worker_b940_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER940 = {') + '\nexport { WORKER940, evoUm, anuWaVarre, evoFase, FALHA_RE };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const MIN = 60000, H = 3600000, DIA = 86400000;
// textos do banco (molde real)
const Q_BLOQ = 'Anuência da Portabilidade - Benefício bloqueado pelo beneficiário', Q_AG = 'Anuência da Portabilidade - Aguardando Confirmação - Data limite 29/12/2026', Q_OK = 'Anuência da Portabilidade - Anuência confirmada pelo beneficiário', Q_CIPB = 'Aguardando Retorno da CIP - Benefício Bloqueado', Q_CIPA = 'Aguardando Retorno da CIP - Pendente Anuência', Q_AVB = 'Averbado - Pendente de Anuência - Data limite 28/12/2026 14:27:09', Q_VENC = 'Anuência da Portabilidade - Prazo da anuência expirado';
const IN100 = 'IN100 (Qualibank, consulta de 24/12/2026 09:12): situação do benefício sem situação → Bloqueado pelo beneficiário.', F266 = '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO', NOVO = 'Anuência - Benefício bloqueado durante o processo de concessão', F284 = '284 - ENVIAR PEDIDO DE ANUÊNCIA - PORTABILIDADE';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' '); const NUM = id => 'QUA000' + (3600000 + id); const CONV = 'aaaaaaaaaaaaaaaaaaaa0940', SID = '0a0a0a0a-0b0b-0c0c-0d0d-0e0e0e0e0940';
const msg = (autor, t, tx) => ({ _id: 'm' + t, autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
// ps = [{ id, prod, obs: [[t, tx]], cli }] · o.conv: false | 'aberta' · o.ms: mensagens · o.antes: { id: 'fase|t' } · S.lista = status HTTP da leitura da lista · S.ficha = idem da ficha
function mundo(ps, o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 }; AGORA = o.agora || T0; for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map(); const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', BM_REPETE: '0', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste940/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
  const cli = p => p.cli || 1, fone = c => '55119' + String(70000000 + c); const S = { ps, ag: [], zap: [], ms: o.ms || [], lista: 200, ficha: 200, nLista: 0, nFicha: 0 }; const conv = c => o.conv === 'aberta' ? { _id: CONV, isFechado: false, chatId: fone(c), sessionId: SID, pushName: 'Teste' } : null;
  const item = p => ({ id: p.id, stage: 'in_progress', customer: { id: cli(p), name: 'CLIENTE TESTE ' + cli(p), cpf: '0000000' + String(1000 + cli(p)) }, proposal: { bank: { id: 1, name: p.banco || 'Quali Banking' }, product: { name: p.prod || 'Port com Refin' }, installment_amount: p.parc || 100, released_amount: 1500 }, dates: { created_at: iso(T0 - 2 * DIA), formalization_date: iso(T0 - DIA) }, bank_reference: { proposal_number: NUM(p.id), bank_status: 'AGUARDANDO CIP' } });
  const det = p => { const d = item(p); d.customer.phones = [{ area_code: '11', number: '9' + String(70000000 + cli(p)) }]; d.benefit = { benefit_dispatch_date: '2020-05-10' }; const u = p.obs[0]; d.bank_reference.bank_status_description = p.st === undefined ? '258' : p.st; d.bank_reference.status_date = iso(u ? u[0] : T0); return d; };
  globalThis.fetch = async (url, op) => { const u = String(url), m = String((op && op.method) || 'GET'); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {} const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { const mc = u.match(/\/conversations\/chatId\/(\d+)/); if (mc) { const c = ps.map(cli).find(x => fone(x).slice(-8) === mc[1].slice(-8)); const cv = c ? conv(c) : null; return cv ? R({ conversations: [cv] }) : R({}, 404); } if (/\/messages/.test(u) && m === 'GET') return R({ messages: S.ms }); if (m === 'POST') { if (/whatsapp\/message/.test(u)) { const tx = String(b.message || b.text || b.url || ''); S.zap.push(tx); S.ms.push(msg('atendente', AGORA, tx)); } return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) { let mm; const L4 = { message: 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.' };
      if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) { const p = ps.find(x => x.id === +mm[1]); return p ? R({ data: p.obs.map(x => ({ text: x[1], source: 'API', created_at: new DataReal(x[0]).toISOString() })) }) : R({}, 404); }
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { S.nFicha++; if (S.ficha !== 200) return R(S.ficha === 429 ? L4 : {}, S.ficha); const p = ps.find(x => x.id === +mm[1]); return p ? R({ data: det(p) }) : R({}, 404); }
      if (/\/proposals\?per_page=200/.test(u)) { S.nLista++; if (S.lista !== 200) return R(S.lista === 429 ? L4 : {}, S.lista); return R({ data: ps.map(item), meta: {} }); } return R({ data: [], meta: {} }); }
    return R({}); };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ? AND exp > ?').get(k, AGORA) || null; const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, String(v), AGORA + (ttl || 20 * DIA)); for (const id of Object.keys(o.antes || {})) poe('evo_' + id, o.antes[id]);
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0); const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } }; const fila = () => { try { return JSON.parse((linha('wa_ord') || { v: '[]' }).v); } catch (e) { return []; } }; const saiu = () => fila().map(x => String(x.h).replace(/_\d{4}-\d\d-\d\d$/, '')).join(',');
  const dia = () => new DataReal(AGORA - 3 * H).toISOString().slice(0, 10); const marca = (id, s) => (linha('anuwa_' + id + '_' + dia() + s) || {}).v || ''; const fase = id => (linha('evo_' + id) || {}).v || '';
  return { env, S, linha, poe, cnt, reg, fila, saiu, marca, fase, falhas: () => db.prepare('SELECT linha FROM falhas').all().map(x => x.linha), radar: () => W.anuWaVarre(env), evo: id => W.evoUm(env, id) };
}
const anda = min => { AGORA += min * MIN; globalThis.__nc822 = { t: 0, n: 0 }; }; const liga = env => W.WORKER940.fetch(new Request('https://nuvem.teste/'), env || {}, { waitUntil() {} }); await liga({});
const F = tx => (W.evoFase(tx) || [])[0] || '';

// ---------- 1. a leitura do retorno ----------
T('Quali: "Anuência da Portabilidade - Benefício bloqueado pelo beneficiário" → DESBLOQUEIO', F(Q_BLOQ) === 'desbloqueio', F(Q_BLOQ));
T('os pedidos de anuência de verdade continuam anuência', [Q_AG, Q_CIPA, Q_AVB, 'AGUARDA ANUENCIA', '224 - AGUARDANDO ANUÊNCIA', 'AG SALDO + ANUENCIA'].every(x => F(x) === 'anuencia'), [Q_AG, Q_CIPA, Q_AVB].map(F));
T('anuência já dada continua sem fase', F(Q_OK) === '' && F('Aguardando Retorno da CIP - Anuência Confirmada') === '');
T('os outros retornos de bloqueio continuam desbloqueio', F(Q_CIPB) === 'desbloqueio' && F(F266) === 'desbloqueio');
T('bloqueio na CONCESSÃO (benefício novo) continua não sendo pedido ao cliente', F(NOVO) === 'aprovado', F(NOVO));
T('prazo da anuência vencido: não muda nesta mudança', F(Q_VENC) === 'anuencia');
await liga({ B940: '0' }); T('B940 = 0 → a leitura antiga', F(Q_BLOQ) === 'anuencia', F(Q_BLOQ)); await liga({});

// ---------- 2. a evolução: retorno novo de bloqueio e a fase guardada errada ----------
const OB = (t, ...x) => [[t, Q_BLOQ]].concat(x);
{ const M = mundo([{ id: 77, obs: OB(T0 - 10 * MIN, [T0 - 2 * H, Q_CIPB]) }], { conv: 'aberta', ms: [msg('usuario', T0 - 30 * MIN, 'oi')] }); await M.evo(77);
  T('retorno novo de bloqueio no Quali → o agente é chamado para o DESBLOQUEIO, e o pedido de confirmação NÃO sai', M.S.ag.length === 1 && /mandar o DESBLOQUEIO padr[ãa]o/.test(M.S.ag[0]) && !M.S.zap.some(x => /confirma[çc][ãa]o no Meu INSS/i.test(x)) && /^desbloqueio\|/.test(M.fase(77)), { ag: M.S.ag, z: M.S.zap, f: M.fase(77) }); }
{ const M = mundo([{ id: 77, obs: OB(T0 - 10 * MIN) }], { conv: 'aberta', ms: [msg('usuario', T0 - 30 * MIN, 'oi')], env: { B940: '0' } }); await M.evo(77);
  T('B940 = 0 → o defeito de antes: sai "falta só a sua confirmação no Meu INSS"', M.S.zap.some(x => /confirma[çc][ãa]o no Meu INSS/i.test(x)) && /^anuencia\|/.test(M.fase(77)), { z: M.S.zap, f: M.fase(77) }); }
{ const t = T0 - 26 * H, M = mundo([{ id: 77, obs: OB(t) }], { conv: 'aberta', ms: [msg('usuario', T0 - 30 * MIN, 'oi')], antes: { 77: 'anuencia|' + t } }); await M.evo(77);
  T('fase guardada errada (mesmo retorno): vira desbloqueio sem chamar o agente e sem mensagem', M.fase(77) === 'desbloqueio|' + t && !M.S.ag.length && !M.S.zap.length && !M.fila().length && M.cnt('b940_cura') === 1, { f: M.fase(77), ag: M.S.ag.length, z: M.S.zap });
  T('a correção fica no registro e não abre chamado do engenheiro', M.reg().some(l => /B940 a fase guardada/.test(l) && !W.FALHA_RE.test(l)) && !M.falhas().length, M.reg());
  anda(5); await M.evo(77); T('na volta seguinte não repete', M.cnt('b940_cura') === 1 && !M.S.ag.length); }
{ const t = T0 - 3 * H, M = mundo([{ id: 77, obs: OB(T0 - 5 * MIN, [t, Q_AG]) }], { conv: 'aberta', ms: [msg('usuario', T0 - 30 * MIN, 'oi')], antes: { 77: 'anuencia|' + t } }); await M.evo(77);
  T('o pedido de anuência existia e o banco passou a dizer bloqueado (retorno novo) → chama o agente para o desbloqueio', M.S.ag.length === 1 && /DESBLOQUEIO/.test(M.S.ag[0]) && M.cnt('b940_cura') === 0, { ag: M.S.ag, c: M.cnt('b940_cura') }); }
{ const t = T0 - 3 * H, M = mundo([{ id: 77, obs: [[T0 - 5 * MIN, Q_AG], [t, Q_BLOQ]] }], { conv: 'aberta', ms: [msg('usuario', T0 - 30 * MIN, 'oi')], antes: { 77: 'desbloqueio|' + t } }); await M.evo(77);
  T('desbloqueou e o banco abriu o pedido → a anuência sai na hora, como sempre', M.S.zap.some(x => /confirma[çc][ãa]o no Meu INSS/i.test(x)) && /^anuencia\|/.test(M.fase(77)), { z: M.S.zap, f: M.fase(77) }); }

// ---------- 3. o radar cobra a coisa certa ----------
{ const t = T0 - 3 * H, M = mundo([{ id: 77, obs: OB(t) }], { antes: { 77: 'desbloqueio|' + t } }); await M.radar();
  T('radar: portabilidade do Quali com o benefício bloqueado → cobra o DESBLOQUEIO', M.saiu() === 'DESBWA_77' && /desbloquear o benef[ií]cio/i.test(M.fila()[0].texto), M.fila()); }
{ const t = T0 - 3 * H, M = mundo([{ id: 77, obs: OB(t) }], { antes: { 77: 'anuencia|' + t } }); await M.radar();
  T('radar com a fase guardada ainda errada → não cobra a anuência que não existe', M.fila().length === 0 && /^situação mudou/.test(String(M.marca(77, '_a'))), { f: M.saiu(), m: M.marca(77, '_a') }); }
{ const t = T0 - 3 * H, M = mundo([{ id: 77, obs: OB(t) }], { antes: { 77: 'anuencia|' + t }, env: { B940: '0' } }); await liga(M.env); await M.radar(); T('B940 = 0 → cobrava a anuência', M.saiu() === 'ANUWA_77', M.saiu()); await liga({}); }

// ---------- 4. New Corban em pausa: a volta não se perde ----------
{ const t = T0 - 3 * H, M = mundo([{ id: 77, obs: [[t, 'AGUARDA ANUENCIA']], prod: 'Margem Livre' }], { antes: { 77: 'anuencia|' + t } }); M.S.lista = 429; await M.radar();
  T('lista recusada por limite: nada sai e a volta é contada', M.fila().length === 0 && M.cnt('b940_volta') === 1, M.cnt('b940_volta')); M.S.lista = 200;
  anda(2); await M.radar(); T('2 min depois ainda espera', M.S.nLista === 1 && M.fila().length === 0, M.S.nLista); anda(2); await M.radar(); T('em 4 min já tentou de novo e a cobrança saiu (antes: só 15 min depois)', M.saiu() === 'ANUWA_77', M.saiu());
  anda(4); await M.radar(); T('volta boa: a próxima espera os 15 min de sempre', M.S.nLista === 2, M.S.nLista); anda(12); await M.radar(); T('e vem depois dos 15 min', M.S.nLista === 3, M.S.nLista); }
{ const t = T0 - 3 * H, M = mundo([{ id: 77, obs: [[t, 'AGUARDA ANUENCIA']], prod: 'Margem Livre' }], { antes: { 77: 'anuencia|' + t } }); M.S.lista = 500; await M.radar(); M.S.lista = 200; anda(4); await M.radar(); T('outro erro do New Corban (500) → fica nos 15 min, sem insistir', M.S.nLista === 1 && M.cnt('b940_volta') === 0, M.S.nLista); }
{ const t = T0 - 3 * H, M = mundo([{ id: 77, obs: [[t, 'AGUARDA ANUENCIA']], prod: 'Margem Livre' }], { antes: { 77: 'anuencia|' + t }, env: { B940: '0' } }); M.S.lista = 429; await M.radar(); M.S.lista = 200; anda(4); await M.radar(); T('B940 = 0 → a volta se perdia', M.S.nLista === 1 && M.fila().length === 0, M.S.nLista); }
{ const t = T0 - 3 * H, ps = [1, 2, 3].map(i => ({ id: 80 + i, cli: i, prod: 'Margem Livre', obs: [[t, 'AGUARDA ANUENCIA']] })), M = mundo(ps, { antes: { 81: 'anuencia|' + t, 82: 'anuencia|' + t, 83: 'anuencia|' + t } }); M.S.ficha = 429; await M.radar();
  T('limite no meio da volta: para de bater', M.S.nFicha === 1 && M.fila().length === 0, M.S.nFicha); M.S.ficha = 200; anda(5); await M.radar(); T('5 min depois os outros clientes já são cobrados', M.saiu() === 'ANUWA_82,ANUWA_83', M.saiu()); anda(17); await M.radar(); T('e o que falhou sai na volta seguinte, 1 vez cada', M.saiu() === 'ANUWA_82,ANUWA_83,ANUWA_81', M.saiu()); }

console.log(`B940: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
