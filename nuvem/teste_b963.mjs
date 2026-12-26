// Teste SEM ENVIO da B963 (dados falsos). uso: node --no-warnings nuvem/teste_b963.mjs [worker]
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arq = process.argv[2] || new URL('./worker.js', import.meta.url).pathname, tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b963-')), 'w.mjs');
fs.writeFileSync(tmp, fs.readFileSync(arq, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { fcReConfere };\n'); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
const ag = Date.now(), fo = '5511900000077', V = '0123456789abcdef01234567', N = '89abcdef0123456701234567';
const m = (autor, text, min) => ({ autor, text, mensagem: { type: 'text', mensagem: text }, createdAt: new Date(ag - min * 60000).toISOString() });
const velha = [m('usuario', '00000000191', 10), m('bot', 'Recebi! Já estou vendo quanto o seu benefício libera. Em instantes te mando o valor certinho.\u2063', 8.9), m('bot', 'No momento não temos opção.', 8.5)];
async function roda(nova, envx, o = {}) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT)');
  const mapa = new Map(), env = Object.assign({ ZR_API_KEY: 'x', KV: { async get(k) { return mapa.get(k) ?? null; }, async put(k, v) { mapa.set(k, v); }, async delete(k) { mapa.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: db.prepare(sql).run(...a).changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envx || {});
  const J = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async u => { const url = String(u); if (url.includes('/chatId/')) return nova ? J({ conversations: [{ _id: N, isFechado: !!o.fechada, departamento: { _id: 'd' } }] }) : J({}, 404); if (url.includes(N + '/messages')) return o.erro ? J({}, 500) : J({ messages: nova }); if (url.includes(V + '/messages')) return J({ messages: velha }); return J({}); };
  db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('fcre_p' + fo, JSON.stringify({ t: ag - 9 * 60000, conv: V, nome: 'Teste' }), ag + 3600000);
  await W.fcReConfere(env); const tudo = JSON.stringify([db.prepare('SELECT * FROM kv').all(), db.prepare('SELECT * FROM falhas').all(), [...mapa]]); return { chamou: /PROMESSA DO VALOR sem resposta/.test(tudo), pulou: /B963: promessa/.test(tudo), noNovo: tudo.includes(N), tudo }; }
const resp = [m('bot', 'Recebi seu CPF! 🙏 A consulta só funciona até as 22h. Amanhã cedo eu faço a sua simulação, combinado?\u2063', 7)];
let r = await roda(resp); T('respondido na conversa nova → não chama', !r.chamou && r.pulou, r);
r = await roda([m('usuario', 'oi', 7)]); T('conversa nova sem resposta → chama', r.chamou && !r.pulou, r); T('… e chama na conversa nova', r.noNovo, r);
r = await roda([m('bot', 'Digite o seu e-mail', 7)]); T('só o bot do Zap falou → chama', r.chamou, r);
r = await roda([m('comentario', 'nota interna', 7)]); T('só nota interna → chama', r.chamou, r);
r = await roda([m('bot', 'Resposta antiga\u2063', 60)]); T('resposta anterior à promessa não conta → chama', r.chamou, r);
r = await roda(resp, {}, { fechada: true }); T('a outra também encerrada → como era', r.chamou, r);
r = await roda(resp, {}, { erro: true }); T('leitura com erro → como era', r.chamou, r);
r = await roda(null); T('sem outra conversa → como era', r.chamou, r);
r = await roda(resp, { B963: '0' }); T('B963 = 0 → como era', r.chamou, r);
console.log('teste_b963: ' + ok + ' certos · ' + er + ' errados');
