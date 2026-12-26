// Teste SEM ENVIO da B1003 (engenheiro 26/12, falhas 4503, 4505 e 4506). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1003.mjs [worker]
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arq = process.argv[2] || new URL('./worker.js', import.meta.url).pathname, tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1003-')), 'w.mjs');
let src = fs.readFileSync(arq, 'utf8').replace('export default {', 'const WORKER8 = {'); const k0 = 'async function trata(env, ev'; if (src.split(k0).length !== 2) throw new Error('trata não achada');
src = src.replace(k0, 'async function trata(env, ev9) { globalThis.TRATA.push(ev9); }\nasync function trataReal(env, ev') + '\nexport { agFaz, fcReConfere, nvConv };\n';
fs.writeFileSync(tmp, src); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 700)); } };
const fo = '5511900001003', V = '0123456789abcdef01234567', D = '73955cbc-353c-4b8a-85dd-c5b3c6972751', D2 = '47fe4c71-6af4-4a20-a106-30ae3bce38c4', CPF = '11144477735';
function mundo(R, envx) { globalThis.TRATA = []; const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT)');
  const mapa = new Map(), env = Object.assign({ ZR_API_KEY: 'x', KV: { async get(k) { return mapa.get(k) ?? null; }, async put(k, v) { mapa.set(k, v); }, async delete(k) { mapa.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envx || {});
  const J = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async u => { const url = String(u); const r = url.includes('/chatId/') ? R.fone : url.endsWith('/conversations/' + V) ? R.id : url.includes(V + '/messages') ? R.msgs : { }; return r === undefined ? J({}, 500) : J(r); };
  const reg = () => JSON.stringify([[...mapa], db.prepare('SELECT * FROM kv').all(), db.prepare('SELECT * FROM falhas').all()]); return { env, db, reg }; }
async function consulta(R, envx, zel) { const w = mundo(R, envx); if (zel) w.db.prepare('INSERT INTO zel VALUES (?,?,?,0,?)').run(fo, D2, Date.now(), '{}'); await W.agFaz(w.env, fo, V, 'CONSULTAR CPF ' + CPF); const e = globalThis.TRATA[0]; return { e, sid: e && e.sessionId, conv: e && e.conversationId, naoFez: /não achei a conversa/.test(w.reg()) }; }
const c = x => Object.assign({ _id: V, isFechado: false }, x);
let r = await consulta({ fone: { conversation: c({ departamento_responsavel_atendimento: D }) } }); T('conversa só com departamento_responsavel_atendimento → consulta', r.sid === D && r.conv === V && !r.naoFez, r);
r = await consulta({ fone: { conversation: c({ departamento_responsavel_atendimento: { _id: D } }) } }); T('… como objeto → consulta', r.sid === D, r);
r = await consulta({ fone: { conversation: c({ departamento: { _id: D } }) } }); T('departamento como objeto vira texto', r.sid === D, r);
r = await consulta({ id: { conversation: c({ departamento: D }) } }); T('busca pelo telefone com erro → lê pelo id do pedido', r.sid === D && r.conv === V, r);
r = await consulta({}, {}, true); T('tudo com erro → usa o departamento guardado', r.sid === D2 && r.conv === V, r);
r = await consulta({}); T('sem nenhum departamento → devolve como antes', !r.e && r.naoFez, r);
r = await consulta({ fone: { conversation: c({ sessionId: D }) } }); T('caso comum igual', r.sid === D, r);
r = await consulta({ fone: { conversation: c({ departamento_responsavel_atendimento: D }) } }, { B1003: '0' }); T('B1003 = 0 → como era', !r.e && r.naoFez, r);
{ const w = mundo({ fone: { conversation: c({ departamento_responsavel_atendimento: D }) } }); const x = await W.nvConv(w.env, fo); T('nvConv entrega o sid', x && x.sid === D, x); }
async function prom(min, R, envx) { const w = mundo(R, envx), ag = Date.now(); w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('fcre_p' + fo, JSON.stringify({ t: ag - min * 60000, conv: V, nome: 'T' }), ag + 3600000); await W.fcReConfere(w.env); return { ficou: !!w.db.prepare('SELECT 1 FROM kv WHERE k = ?').get('fcre_p' + fo), chamou: /PROMESSA DO VALOR sem resposta/.test(w.reg()) }; }
r = await prom(9, {}); T('promessa: leitura com erro → volta depois', r.ficou && !r.chamou, r);
r = await prom(61, {}); T('promessa: mais de 1 h com erro → para', !r.ficou, r);
r = await prom(9, {}, { B1003: '0' }); T('promessa, B1003 = 0 → como era', !r.ficou, r);
r = await prom(9, { msgs: { messages: [] } }); T('promessa: leitura boa sem resposta → chama', r.chamou && !r.ficou, r);
console.log('teste_b1003: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
