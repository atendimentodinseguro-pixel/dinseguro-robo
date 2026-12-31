// Teste SEM ENVIO da B1449 (engenheiro 31/12, falha 6591). uso: node --no-warnings nuvem/teste_b1449.mjs (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2Sim, agFaz, ordensTx950 };\n';
const troca = (a, b, nome) => { const n = src.length; src = src.replace(a, b); if (src.length === n) throw new Error('não achei ' + nome); };
troca('async function mcFicha(env, cpf, modo, diag) {', 'async function mcFicha(env, cpf, modo, diag) { if (globalThis.__MC !== undefined) return globalThis.__MC; ', 'a mcFicha');
troca('async function aumOfereceP(env, P, base, origem, mg, com, mo863) { try {', 'async function aumOfereceP(env, P, base, origem, mg, com, mo863) { if (globalThis.__AUMP) return globalThis.__AUMP(P, base, origem, mg, com); try {', 'a aumOfereceP');
const tmp = '/tmp/worker_b1449_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const G = { agente: [], enviadas: [], notas: [] };   // internet de mentira
globalThis.fetch = async (url, o) => { const u = String(url); const b = String((o && o.body) || '');
  if (/api\.anthropic\.com\/v1\/claude_code\/routines/.test(u)) { G.agente.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
  if (/whatsapp\/message/.test(u)) { G.enviadas.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
  if (/\/comment$/.test(u)) { G.notas.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
  if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
  return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
function mundo(envX) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', ZAP_NUVEM: '1', F2_TODOS: '1', MC_LOGIN: 'x', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste867/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]'); } catch (e) { return []; } };
  const mem = fone => { const r = db.prepare('SELECT v, exp FROM kv WHERE k = ?').get('mem867_' + fone); return r ? Object.assign(JSON.parse(r.v), { exp: r.exp }) : null; };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const fila = () => { try { return JSON.parse(KVM.get('fila') || '{}'); } catch (e) { return {}; } };
  return { env, db, KVM, reg, mem, cnt, fila }; }
const limpa = () => { G.agente = []; G.enviadas = []; G.notas = []; globalThis.__MC = undefined; globalThis.__AUMP = undefined; };
const CPF = '11144477735';   // inventado, só com o dígito verificador certo
const SID = '50e4da12-0000-0000-0000-000000000867', CONV = '0123456789abcdef01238670', CONV2 = '0123456789abcdef01238671';
// ficha do FullConsig de mentira: margem zerada e NENHUM contrato (a regra de quem nunca fez empréstimo daria R$ 567,35)
const ficha = x => Object.assign({ nome: 'FULANO DE TESTE DA SILVA', especie: '41', idade: 69, margem: 0, ddb: '14/10/2012', valorBeneficio: '1621.00', contratos: [], beneficios: 1, situacao: 'ATIVO', cadastro: { nome: 'FULANO DE TESTE DA SILVA', nascimento: '01/01/1957', beneficio: '1234567890' }, conta: null }, x || {});
const xDe = (fone, o) => { const d = []; const x = Object.assign({ cpf: CPF, fone, fEnvio: fone, sid: SID, conv: CONV, nome: 'Fulano', nm: 'Fulano', ag: Date.now(), E: {}, manda: async () => true, teste: 0, fonte: 'informado', L: async s => { d.push(String(s)); } }, o || {}); x.diario = d; return x; };
const MC3 = { 'Margem disponível': 'R$ 0,00', __ctMc: 3, a: 1, b: 2, c: 3, d: 4, e: 5 };   // Multicorban: 3 contratos, margem zero
const temB867 = fs.readFileSync(SRC, 'utf8').includes('B867');


const st0 = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => st0(f, Math.min(+ms || 0, 5), ...a);   // as esperas da simulação não precisam ser reais
const semSim = w => !w.db.prepare('SELECT fone FROM f2').get(), K = 'mc1449_' + CPF; const D = 864e5;
const roda = async (fone, w, mc, fx, xo) => { limpa(); globalThis.__MC = mc; fone = '55119000' + (14491 + nF++); const x = xDe(fone, xo); let r; try { r = await W.f2Sim(w.env, x, ficha(fx)); } catch (e) { r = 'erro ' + e.message; } return { r, x, n: G.agente.length, nota: G.notas.join(' '), sim: x.diario.some(l => /B747/.test(l)) }; };
const ZERO = Object.assign({}, MC3, { __ctMc: 0 }), CHEIO = Object.assign({}, MC3, { __ctMc: 0, 'Margem disponível': 'R$ 567,35' });
let nF = 0; const F = 0;   // um telefone por chamada (o agente não é chamado 2 vezes seguidas para o mesmo)
{ const w = mundo(); const a = await roda(F, w, MC3); T('A01 com contrato hoje: igual à B867 e guarda', a.r === true && a.n === 1 && !/B1449/.test(a.nota) && JSON.parse(w.KVM.get(K) || '{}').n === 3, a);
  for (const [nm, mc] of [['sem resposta', null], ['zerado sem contrato', ZERO]]) { const b = await roda(F, w, mc); T('A02 ' + nm + ' depois: agente chamado, sem oferta, a nota diz o dia', b.r === true && b.n === 1 && G.enviadas.length === 0 && semSim(w) && /B867/.test(b.nota) && /lido em \d\d\/\d\d; hoje ele não mostrou, B1449/.test(b.nota), b); }
  T('A03 contador', w.cnt('b1449_mem') === 2, w.cnt('b1449_mem'));
  const c = await roda(F, w, CHEIO); T('A04 Multicorban com margem hoje: vale o de hoje', !/B867/.test(c.nota) && w.cnt('b1449_mem') === 2 && !c.sim, c);
  const d = await roda(F, w, null, { contratos: [{ banco: 'X', parcela: 100 }], margem: 200 }); T('A05 FullConsig com contratos: não mexe', w.cnt('b1449_mem') === 2 && !d.sim, d);
  const e = await roda(F, w, null, { extrLido: 1, margem: 567.35 }); T('A06 extrato lido: não mexe', w.cnt('b1449_mem') === 2 && !e.sim, e);
  const g = await roda(F, w, null, null, { cpf: '52998224725' }); T('A07 outro CPF: não mexe', w.cnt('b1449_mem') === 2 && !g.sim, g); }
for (const [nm, mc] of [['sem resposta', null], ['zerado', ZERO]]) { const w = mundo(); const b = await roda(F, w, mc); T('B01 sem memória, ' + nm + ': como antes', !b.sim && !/B867/.test(b.nota) && w.cnt('b1449_mem') === 0 && !w.KVM.get(K), b); }
{ const w = mundo({ B1449: '0' }); await roda(F, w, MC3); T('B02 B1449 = 0 não guarda', !w.KVM.get(K)); w.KVM.set(K, JSON.stringify({ t: Date.now(), n: 3, v: 0 })); const b = await roda(F, w, null); T('B03 B1449 = 0 não usa', !b.sim && w.cnt('b1449_mem') === 0, b); }
{ const w = mundo(); w.KVM.set(K, JSON.stringify({ t: Date.now() - 31 * D, n: 3, v: 0 })); const b = await roda(F, w, null); T('B04 mais de 30 dias: não usa', !b.sim && w.cnt('b1449_mem') === 0, b); }
{ const w = mundo(); w.KVM.set(K, '{quebrado'); const b = await roda(F, w, null); T('B05 memória quebrada: como antes', !b.sim && !/^erro/.test(String(b.r)), b); }
{ const w = mundo(); await roda(F, w, Object.assign({}, MC3, { 'Margem disponível': 'R$ 120,00' })); T('B06 contrato com margem livre: não guarda', !w.KVM.get(K)); }
{ const w = mundo(); w.KVM.set(K, JSON.stringify({ t: Date.now(), n: 2, v: -30.5 })); const b = await roda(F, w, null); T('B07 margem negativa guardada: sem oferta', b.r === true && b.n === 1 && semSim(w), b); }
{ const O = W.ordensTx950('🧑‍💻 AGENTE NUVEM\n⛔ NUVEM: não digitar e não mandar link antes de conferir a margem pela flash ou pelo extrato de empréstimo de hoje.'); T('C01 a nota do caso segura a digitação dos 30 min', O.some(o => o.acao === 'dig' && !o.alvo && !o.cond), O); }
console.log('teste_b1449: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
