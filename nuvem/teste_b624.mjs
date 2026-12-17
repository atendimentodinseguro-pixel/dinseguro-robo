// Teste SEM ENVIO da B624 (valor escolhido no bot do Zap que cabe nas regras = aceite: digita direto, sem simular de novo). uso: node --no-warnings nuvem/teste_b624.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2BotValor };\n';
fs.writeFileSync('/tmp/worker_b624_teste.mjs', src); const W = await import('/tmp/worker_b624_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const MARCA = '\u2063'; const ag = Date.now(), iso = m => new Date(ag - m * 60000).toISOString();
const m = (a, min, t) => ({ autor: a, createdAt: iso(min), mensagem: { type: 'text', mensagem: t } });
const simBot = v => m('bot', 6, '*Segue uma simulação personalizada para você* veja abaixo:\n\nReceba:\n*R$ ' + v + '*\n\nPague em:\n108 x R$ 500,00\n\n*Esta proposta é por tempo limitado*');
async function cena(msgs, P0, envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
  const env = Object.assign({ ZR_API_KEY: 'k', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async (url, o) => { const u = String(url); if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: msgs }), { status: 200 }); return new Response('{}', { status: 200 }); };
  const P = Object.assign({ fone: '5511999990000', fEnvio: '5511999990000', sid: 'dep6', conv: 'aaaaaaaaaaaaaaaaaaaaaaaa', nm: 'Fulano', lib: '25.047,71', parc: '567,34', prazo: '108', banco: 'FACTA', teste: 1, st: 'sim' }, P0 || {});
  db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(P.fone, 'sim', ag, JSON.stringify(P)); const sent = [];
  const x = { conv: P.conv, manda: async (t, rot) => { sent.push(t); return true; }, L: async () => {} };
  const r = await W.f2BotValor(env, P, x); const row = db.prepare('SELECT st, v FROM f2').get(); const lf = (() => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'log:f2'").get() || {}).v || '[]'); } catch (e) { return []; } })(); return { r, P, sent, st: row && row.st, lf }; }
const base = v => [m('usuario', 7, '6'), simBot(v), m('usuario', 6, '2'), m('usuario', 5, '11144477735'), m('bot', 5, 'Antes de transferirmos, digite apenas o seu nome.'), m('bot', 5, 'Recebi! Já estou vendo… Em instantes te mando o valor certinho.' + MARCA)];
{ const c = await cena(base('20.000,00')); T('B624 escolheu R$ 20 mil no bot, a margem dá R$ 25 mil → aceite: não manda simulação, digita direto', c.r === true && c.sent.length === 1 && /Já estou fazendo a sua proposta/.test(c.sent[0]) && !/Valor na conta/.test(c.sent[0]) && +c.P.vPed === 20000 && /^20\.000,00$/.test(c.P.lib) && c.P.car === 0 && c.st !== 'sim', c); }
{ const c = await cena(base('30.000,00')); T('B624 (caso 1377) escolheu R$ 30 mil e a margem dá R$ 25 mil → simulação normal', c.r === false && c.sent.length === 0 && c.st === 'sim', c); }
{ const c = await cena(base('5.000,00')); T('B624 escolheu R$ 5 mil com margem para R$ 25 mil → simulação normal (escada de subir)', c.r === false && c.sent.length === 0, c); }
{ const c = await cena(base('8.000,00'), { lib: '8.200,00', parc: '190,00' }); T('B624 margem não chega a 10 mil e escolheu perto do máximo → aceite', c.r === true && c.sent.length === 1 && +c.P.vPed === 8000, c); }
{ const c = await cena(base('20.000,00').concat([m('usuario', 4, 'Simular outro valor')])); T('B624 "Simular outro valor" depois da escolha → simulação normal', c.r === false && c.sent.length === 0, c); }
{ const c = await cena(base('20.000,00'), { oferta: { itens: [{ tipo: 'margem' }, { tipo: 'port' }] } }); T('B624 oferta completa (troca/refin junto) → simulação normal', c.r === false, c); }
{ const c = await cena([m('usuario', 5, '11144477735'), m('bot', 5, 'digite o seu nome')]); T('B624 sem escolha de valor no bot → simulação normal', c.r === false && c.sent.length === 0, c); }
{ const c = await cena(base('20.000,00'), {}, { F2_BOTVAL: '0' }); T('B624 F2_BOTVAL = 0 desliga', c.r === false && c.sent.length === 0, c); }
{ const c = await cena(base('20.000,00'), { conv: 'bm:ABCDEFGHIJ0123456789' }); T('B624 conversa do Botmaker → não mexe (fica com a regra de lá)', c.r === false, c); }
console.log('B624:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
