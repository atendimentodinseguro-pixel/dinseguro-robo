// Teste SEM ENVIO do B554: follow-up da manhã único (Botmaker e Zap). uso: node --no-warnings nuvem/teste_fupm.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { fupmFase, fupmRoda, zelDia };\n';
const tmp = '/tmp/worker_fupm_teste.mjs'; fs.writeFileSync(tmp, src);
const W = await import(tmp);
let ok = 0, er = 0; const T = (nome, cond, info) => { if (cond) ok++; else { er++; console.log('ERRO:', nome, info === undefined ? '' : JSON.stringify(info).slice(0, 700)); } };
const H = 3600e3; const AG = (() => { const d = new Date(); d.setHours(9, 0, 0, 0); return d.getTime(); })(); // hoje 9h00
const m = (autor, horasAtras, txt) => ({ autor, createdAt: new Date(AG - horasAtras * H).toISOString(), mensagem: { type: 'text', mensagem: txt } });
// fase
T('F01 ninguém falou hoje + link nosso → link (com o link)', (() => { const F = W.fupmFase([m('usuario', 20, 'quero'), m('atendente', 19.9, 'Pronto! assine: https://facta.ly/abc123 ok')], AG); return F.f === 'link' && F.link === 'https://facta.ly/abc123'; })());
T('F02 simulação nossa → sim', W.fupmFase([m('usuario', 20, '123.456.789-09'), m('atendente', 19.9, 'Valor na conta: R$ 2.000,00 · parcela de R$ 50')], AG).f === 'sim');
T('F03 alguém falou hoje → hoje', W.fupmFase([m('usuario', 20, 'oi'), m('atendente', 1, 'Bom dia!')], AG).f === 'hoje');
T('F04 nossa última foi o encerramento → encerrada', W.fupmFase([m('usuario', 20, 'oi'), m('atendente', 19, 'Vou encerrar o atendimento por aqui, tá bom? 😊')], AG).f === 'encerrada');
T('F05 sem margem → encerrada', W.fupmFase([m('usuario', 20, 'cpf'), m('atendente', 19, 'Infelizmente não há margem disponível no seu benefício')], AG).f === 'encerrada');
T('F06 cliente pediu para sair → sair', W.fupmFase([m('atendente', 21, 'Valor na conta R$ 1.000'), m('usuario', 20, 'não quero, pare de mandar')], AG).f === 'sair');
T('F07 conversa sem simulação nem link → outra (vai para o agente)', W.fupmFase([m('usuario', 20, 'oi, quanto eu tenho?'), m('atendente', 19.9, 'Oi! Me manda seu CPF?')], AG).f === 'outra');
// rodada completa (Botmaker), com relógio em 9h00
function mundo(conv) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE bm (id TEXT PRIMARY KEY, fone TEXT, st TEXT, t INTEGER, v TEXT); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER)');
  const ontem = AG - 20 * H; const ins = db.prepare('INSERT INTO ag VALUES (?,?,?,0,0)'); for (const [f, c] of Object.entries(conv)) ins.run(f, ontem, c.conv);
  const M = { envios: [], agente: [] }; const kv = new Map();
  const env = { BM_TOKEN: 'x', ZR_API_KEY: 'z', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return o; } } };
  globalThis.fetch = async (u, init = {}) => { u = String(u); const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (u.includes('api.botmaker.com') && u.includes('/messages?')) { const h = decodeURIComponent((u.match(/chat-id=([^&]+)/) || [])[1] || ''); const c = Object.values(conv).find(x => x.conv === 'bm:' + h); return R({ items: (c ? c.ms : []).map(x => ({ from: x.autor === 'usuario' ? 'user' : 'agent', creationTime: x.createdAt, content: { text: x.mensagem.mensagem } })) }); }
    if (u.includes('api.botmaker.com') && (init.method === 'POST')) { M.envios.push({ u, b: String(init.body || '') }); return R({ id: 'ok' }); }
    if (u.includes('api.botmaker.com')) return R({ items: [], lastUserMessageDatetime: new Date(AG - 20 * H).toISOString() });
    if (u.includes('api.anthropic.com') || u.includes('claude')) { M.agente.push(u); return R({}); }
    return R({}); };
  return { env, M, db, kv };
}
{ const RN = Date.now; Date.now = () => AG;
  try {
    const w = mundo({ '5531900000001': { conv: 'bm:AAAAAAAAAAAAAAAAAAA1', ms: [m('usuario', 20, 'quero'), m('atendente', 19.9, 'assine: https://facta.ly/xyz789')] }, '5531900000002': { conv: 'bm:AAAAAAAAAAAAAAAAAAA2', ms: [m('usuario', 20, 'oi'), m('atendente', 19, 'Vou encerrar o atendimento por aqui, tá bom? 😊')] }, '5531900000003': { conv: 'bm:AAAAAAAAAAAAAAAAAAA3', ms: [m('usuario', 30, 'oi'), m('atendente', 29, 'Valor na conta R$ 900')] } });
    await W.fupmRoda(w.env); const L = JSON.parse(w.db.prepare("SELECT v FROM kv WHERE k = 'fupm:' || ?").get(W.zelDia(AG)).v);
    T('R01 lista com as 3 conversas de ontem (Botmaker)', L.c.length === 3, L.c);
    T('R02 link → follow-up enviado pelo Botmaker com o link', /^enviado \(link\)/.test((L.r['00000001'] || {}).r || '') && w.M.envios.some(e => /xyz789/.test(e.b)), { r: L.r, env: w.M.envios.map(e => e.b.slice(0, 120)) });
    T('R03 encerrada → nada', (L.r['00000002'] || {}).r === 'encerrada', L.r);
    T('R04 cliente falou há 30 h → janela fechada, nada enviado', (L.r['00000003'] || {}).r === 'janela fechada' && !w.M.envios.some(e => /AAA3/.test(e.u)), L.r);
    await W.fupmRoda(w.env); T('R05 2ª volta em menos de 100 s → não faz nada (trava de tempo)', w.M.envios.length === 1, w.M.envios.length);
  } finally { Date.now = RN; } }
console.log('teste_fupm: ' + ok + ' certos · ' + er + ' errados');
