// Teste SEM ENVIO da B1020 (engenheiro 27/12, falha 4552): a parada da B812 guarda a consulta e a OFERTA AUMENTO do agente funciona. uso: node --no-warnings nuvem/teste_b1020.mjs (W8SRC=outra cópia). Dados inventados; mundo de mentira igual ao teste_b867.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2Sim, agFaz };\n';
const troca = (a, b, nome) => { const n = src.length; src = src.replace(a, b); if (src.length === n) throw new Error('não achei ' + nome); };
troca('async function mcFicha(env, cpf, modo, diag) {', 'async function mcFicha(env, cpf, modo, diag) { if (globalThis.__MC !== undefined) return globalThis.__MC; ', 'a mcFicha');
troca('async function aumOfereceP(env, P, base, origem, mg, com, mo863) { try {', 'async function aumOfereceP(env, P, base, origem, mg, com, mo863) { if (globalThis.__AUMP) return globalThis.__AUMP(P, base, origem, mg, com); try {', 'a aumOfereceP');
const tmp = '/tmp/worker_b1020_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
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

const F812 = { margem: 431.04 }; const recusou = w => w.reg('f2').some(l => /não tenho este cliente na memória/.test(l));
const oferta = () => { const rec = []; globalThis.__AUMP = async (P, base, origem, mg, com) => { rec.push({ P, com }); return true; }; return rec; };
{ limpa(); const F = '5511900010201'; const w = mundo(); globalThis.__MC = MC3; const x = xDe(F); const r = await W.f2Sim(w.env, x, ficha(F812)); const M = w.mem(F);
  T('A01 continua sendo a parada da B812: agente 1 vez, nada ao cliente, nenhum pedido aberto', r === true && G.agente.length === 1 && /B812/.test(G.agente[0]) && G.enviadas.length === 0 && !w.db.prepare('SELECT fone FROM f2').get(), G.agente);
  T('A02 a consulta fica guardada por 24 h, sem a marca de sem margem', !!M && M.cpf === CPF && M.b1020 === 1 && !M.semMargem && !!M.ficha && M.exp - Date.now() > 23.9 * 3600000 && M.exp - Date.now() <= 24 * 3600000 && w.cnt('b1020_mem') === 1, M);
  const rec = oferta(); await W.agFaz(w.env, F, CONV2, 'OFERTA AUMENTO');
  T('A03 OFERTA AUMENTO usa a consulta guardada, na conversa de agora', rec.length === 1 && rec[0].P.cpf === CPF && rec[0].P.conv === CONV2 && !recusou(w), w.reg('f2'));
  T('A04 a oferta não diz que a margem está toda usada (com = true)', rec.length === 1 && rec[0].com === true, rec);
  T('A05 o registro diz B1020', w.reg('f2').some(l => /B1020: margem não confirmada, B812/.test(l)), w.reg('f2'));
  await w.env.KV.put('est:' + F, JSON.stringify({ ordem: Date.now() - 5 * 60000, cpf: '***' + CPF.slice(-5) })); await W.agFaz(w.env, F, CONV2, 'CONSULTAR CPF ' + CPF); const l = w.reg('f2').filter(q => /agente pediu "CONSULTAR CPF/.test(q)).pop() || '';
  T('A06 CONSULTAR CPF repetido: a recusa diz margem não confirmada, não sem margem', /MARGEM NÃO FOI CONFIRMADA/.test(l) && !/SEM MARGEM/.test(l), l); }
{ limpa(); const F = '5511900010202'; const w = mundo({ B1020: '0' }); globalThis.__MC = MC3; await W.f2Sim(w.env, xDe(F), ficha(F812)); const rec = oferta(); await W.agFaz(w.env, F, CONV, 'OFERTA AUMENTO');
  T('B01 B1020 = 0 → como antes (não guarda e recusa)', !w.mem(F) && rec.length === 0 && recusou(w) && G.agente.length === 1, w.reg('f2')); }
{ limpa(); const F = '5511900010203'; const w = mundo(); globalThis.__MC = MC3; await W.f2Sim(w.env, xDe(F, { sid: 'bm:ABCDEFGHIJKLMNOPQRST' }), ficha(F812)); T('B02 conversa do Botmaker: não guarda', !w.mem(F), w.mem(F)); }
{ limpa(); const F = '5511900010204'; const w = mundo(); globalThis.__MC = MC3; await W.f2Sim(w.env, xDe(F), ficha()); const M = w.mem(F); const rec = oferta(); await W.agFaz(w.env, F, CONV, 'OFERTA AUMENTO');
  T('B03 sem margem de verdade (B867) continua igual', !!M && M.semMargem === 1 && !M.b1020 && rec.length === 1 && rec[0].com === false && w.cnt('b1020_mem') === 0, M); }
{ limpa(); const F = '5511900010205'; const w = mundo(); globalThis.__MC = MC3; await W.f2Sim(w.env, xDe(F), ficha(Object.assign({}, F812, { especie: '32', idade: 50 }))); const rec = oferta(); await W.agFaz(w.env, F, CONV, 'OFERTA AUMENTO');
  T('B04 fora da régua do aumento segue recusado, com o motivo certo', rec.length === 0 && !recusou(w) && w.reg('f2').some(l => /fora da régua do aumento/.test(l)), w.reg('f2')); }
console.log('teste_b1020: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
