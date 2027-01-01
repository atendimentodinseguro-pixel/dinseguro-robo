// Teste SEM ENVIO da B1502 (engenheiro 01/01, falhas 6810 e 6811): banco fora o dia todo e as 6 voltas da B884 acabam. Mesmo mundo do teste_b884, dados inventados. uso: node --no-warnings nuvem/teste_b1502.mjs (W8SRC=outra cópia)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const hora = (h, m = 0) => Date.UTC(2026, 11, 23, h + 3, m, 0);   // hora de Brasília → instante
let AGORA = hora(11, 30); const MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
let SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const troca = (a, b) => { if (SRC.split(a).length !== 2) throw new Error('não achei 1 vez: ' + a.slice(0, 50)); SRC = SRC.replace(a, b); };
troca('const dorme2 = ms => new Promise(r => setTimeout(r, ms));', 'const dorme2 = ms => new Promise(r => setTimeout(r, 0));');
troca("async function fcFicha(cpf, post) { const c = String(cpf || '').replace(/\\D/g, '').padStart(11, '0');", "async function fcFicha(cpf, post) { if (globalThis.__FICHA884) return globalThis.__FICHA884(cpf); const c = String(cpf || '').replace(/\\D/g, '').padStart(11, '0');");
const ARQ = '/tmp/worker_b1502_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER884 = {') + '\nexport { aumDepoisFila, aumOfereceSem, aumDepoisPoe };\n');
const W = await import(ARQ); try { fs.unlinkSync(ARQ); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1500)); } };
const FONE = '5511970008840', CONV = 'aaaaaaaaaaaaaaaaaaaa8840', CPF = '11122233344';
const FICHA = () => ({ nome: 'MARIA TESTE DA SILVA', cpf: CPF, valorBeneficio: 2500, margem: 0, idade: 66, especie: '32', ddb: '10/03/2015', nascimento: '12/08/1960', beneficio: '1234567890', mae: 'ANA TESTE', conta: { banco: '104', agencia: '1234', conta: '123456', tipo: 'CONTA CORRENTE', completa: 1, corrente: 1 } });
const XS = () => ({ fone: FONE, fEnvio: FONE, sid: 'sid-teste', conv: CONV, nome: 'maria', cpf: CPF, teste: 0 });
const MOT_ERRO = 'erro do banco na simulação do aumento (FACTA: simulação recusada: running)', MOT_TROCA = 'a troca não teve oferta no banco';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { AGORA = o.t || hora(11, 30); globalThis.__nc822 = { t: 0, n: 0 }; globalThis.__FICHA884 = () => (o.ficha || FICHA());
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste884/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { banco: o.banco || 'ok', sim: 0, zap: [], notas: [], ag: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/newcorban/.test(u)) {
      if (/\/integrations\/[a-z0-9]+\/simulate-margin/.test(u)) { S.sim++; return R({ data: { execution_id: 'ex' + S.sim } }); }
      if (/\/integrations\/executions\//.test(u)) { if (S.banco === 'running') return R({ data: { status: 'running' } }); if (S.banco === 'recusa') return R({ data: { status: 'completed', result: { simulations: [{ status: 'rejected', rejection_reason: 'Cliente fora da política de crédito do banco' }] } } }); return R({ data: { status: 'completed', result: { simulations: [{ status: 'success', offer_token: 'tok884', released_amount: 2040, installment: 43.14, term: 108, table_name: 'Inss Novo Smart 1 - (De 1.500,00 a 5.000,00)', table_id: 55, eligibility: 'enabled_eligible' }] } } }); }
      return R({ data: [], meta: {} }); }
    if (/zapresponder/.test(u)) { if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: CONV, isFechado: false, pushName: 'Cliente Teste', etiquetas: [] }] }); if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: [] }); if (m === 'POST') { if (/comment/.test(u)) S.notas.push(String(b.text || '')); else if (b.message !== undefined) S.zap.push(String(b.message || '')); return R({ ok: true }); } return R({}, 404); }
    return R({}); };
  const fila = () => { const r = db.prepare("SELECT v, exp FROM kv WHERE k = ?").get('aumdep:' + FONE); if (!r) return null; try { return Object.assign(JSON.parse(r.v), { exp: Number(r.exp) }); } catch (e) { return { ruim: r.v }; } };
  const poe = (motivo, extra) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('aumdep:' + FONE, JSON.stringify(Object.assign({ t: AGORA, motivo, x: XS() }, extra || {})), AGORA + 2 * 864e5);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const f2 = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const aum = () => { try { const r = db.prepare('SELECT st, v FROM aum WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { st: r.st }) : null; } catch (e) { return null; } };
  const falhas = () => { try { return db.prepare('SELECT linha FROM falhas').all().map(x => x.linha); } catch (e) { return []; } };
  return { env, S, KVM, fila, poe, cnt, f2, aum, falhas };
}
const roda = async (M, min = 0) => { AGORA += min * MIN; return W.aumDepoisFila(M.env); };
const VOLTA = (esp, n) => '8840 AUMENTO DEPOIS: banco sem resposta na simulação (FACTA: simulação recusada: running) → fica na fila: nova tentativa em ' + esp + ' min (' + n + ' de 6) (B884)';
const SAIU = '8840 AUMENTO DEPOIS: não entra no aumento ou o banco não deu oferta';
const tem = (M, linha) => M.f2().some(x => x.slice(9) === linha);

const MT = h => hora(h), lin = (M, re) => M.f2().some(x => re.test(x));
// caso real: entrou às 17h, a 7ª tentativa é às 20:36
let M = mundo({ banco: 'running', t: hora(20, 36) }); M.poe(MOT_ERRO, { n: 6, de: AGORA - MIN, t: hora(17) }); let r = await roda(M), F = M.fila();
T('01 7ª tentativa à noite: continua na fila, para as 9h de amanhã', r === 1 && !!F && F.n === 7 && Math.abs(F.de - hora(33)) < MIN, { F, f2: M.f2() });
T('02 sem mensagem ao cliente, sem agente, contador e linha certos', !M.S.zap.length && !M.S.ag.length && M.cnt('b1502_volta') === 1 && lin(M, /7 de 10\) \(B1502\)/) && !tem(M, SAIU), M.f2());
AGORA = hora(32, 30); let s0 = M.S.sim; r = await roda(M); T('03 às 8h30 ainda não tenta', r === 0 && M.S.sim === s0, r);
AGORA = hora(33, 1); M.S.banco = 'ok'; r = await roda(M); T('04 às 9h01, banco de volta: a oferta sai 1 vez e ele sai da fila', M.S.zap.length === 1 && /2\.040,00/.test(M.S.zap[0]) && !M.fila(), M.S.zap);
M = mundo({ banco: 'running', t: hora(12) }); M.poe(MOT_ERRO, { n: 6, de: AGORA - MIN, t: hora(8, 30) }); await roda(M); F = M.fila();
T('05 de dia: nova tentativa em 2 h', !!F && Math.abs(F.de - hora(14)) < MIN, F);
M = mundo({ banco: 'running', t: hora(12) }); M.poe(MOT_ERRO, { n: 10, de: AGORA - MIN, t: hora(8, 30) }); await roda(M);
T('06 depois da 10ª volta: sai com a linha de sempre', !M.fila() && tem(M, SAIU), M.f2());
M = mundo({ banco: 'running', t: hora(20, 36) }); M.poe(MOT_ERRO, { n: 6, de: AGORA - MIN, t: hora(9) }); await roda(M);
T('07 a próxima passaria de 23 h da entrada: sai', !M.fila() && tem(M, SAIU), M.fila());
M = mundo({ banco: 'recusa', t: hora(12) }); M.poe(MOT_ERRO, { n: 6, de: AGORA - MIN, t: hora(8, 30) }); await roda(M);
T('08 banco RECUSOU: sai', !M.fila() && tem(M, SAIU), M.f2());
M = mundo({ banco: 'running', t: hora(12) }); M.poe(MOT_TROCA, { n: 6, de: AGORA - MIN, t: hora(8, 30) }); await roda(M);
T('09 troca que não saiu: o agente é chamado, como antes', !M.fila() && M.S.ag.length === 1, { f: M.fila(), a: M.S.ag.length });
M = mundo({ banco: 'running', t: hora(12), env: { B1502: '0' } }); M.poe(MOT_ERRO, { n: 6, de: AGORA - MIN, t: hora(8, 30) }); await roda(M);
T('10 B1502 = 0: o defeito aparece (sai na 7ª)', !M.fila() && tem(M, SAIU), M.fila());
M = mundo({ banco: 'running', t: hora(12), env: { B884: '0' } }); M.poe(MOT_ERRO, { n: 6, de: AGORA - MIN, t: hora(8, 30) }); await roda(M);
T('11 B884 = 0 desliga também as voltas a mais', !M.fila(), M.fila());
console.log('teste_b1502: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
