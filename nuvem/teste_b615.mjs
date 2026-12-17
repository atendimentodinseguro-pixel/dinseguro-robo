// Teste SEM ENVIO do B615 (cliente parado no bot 5 min → pede CPF) e B616 (sem nome do perfil). uso: node --no-warnings nuvem/teste_b615.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { bot5Marca, bot5Varre, nmPref };\nglobalThis.__trata623 = [];\n';
fs.writeFileSync('/tmp/worker_b615_teste.mjs', src); const W = await import('/tmp/worker_b615_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const F = '5515990000001';
async function cena(msgs, envX, idadeMin) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER)');
  const env = Object.assign({ ZR_API_KEY: 'k', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const env2 = env; const sent = []; globalThis.fetch = async (url, o) => { const u = String(url); if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: msgs }), { status: 200 }); if (/whatsapp\/message/.test(u)) { sent.push(JSON.parse(o.body)); return new Response('{}', { status: 200 }); } return new Response('{}', { status: 200 }); };
  await W.bot5Marca(env2, F, { conversationId: 'c1', sessionId: 'dep6', chatId: '551590000001' });
  db.prepare('UPDATE bot5 SET t = ?').run(Date.now() - idadeMin * 60000);
  if (envX && envX.__f2) db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(F, 'consulta', Date.now(), '{}');
  await W.bot5Varre(env2); const lf = (() => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'log:f2'").get() || {}).v || '[]'); } catch (e) { return []; } })(); return { sent, row: db.prepare('SELECT * FROM bot5').get(), lf, n623: lf.filter(l => /B623/.test(l)).length, nCpf: lf.filter(l => /B615: .*pedi o CPF/.test(l)).length }; }
const ag = Date.now(), iso = m => new Date(ag - m * 60000).toISOString();
const cli = m => ({ autor: 'usuario', createdAt: iso(m), mensagem: { type: 'text', mensagem: 'Olá! Posso ter mais informações?' } });
const bot = (m, t) => ({ autor: 'bot', createdAt: iso(m), mensagem: { type: 'text', mensagem: t || 'Escolha uma das opções abaixo:' } });
{ const r = await cena([cli(6), bot(6), bot(6)], {}, 6); T('só o bot respondeu há 6 min → pede CPF', r.sent.length === 1 && /CPF/.test(r.sent[0].message) && r.sent[0].number === '551590000001' && !/Ol[aá], [A-Z]/.test(r.sent[0].message), r); T('marca feito', r.row.feito === 1, r.row); }
{ const r = await cena([cli(3), bot(3)], {}, 3); T('3 min → ainda não', r.sent.length === 0); }
{ const r = await cena([cli(6), bot(6), { autor: 'atendente', createdAt: iso(5), mensagem: { type: 'text', mensagem: 'Oi!' } }], {}, 6); T('alguém respondeu → não manda', r.sent.length === 0); }
{ const r = await cena([cli(6), bot(6, 'Me informe o seu CPF')], {}, 6); T('bot já pediu CPF → não manda', r.sent.length === 0); }
{ const r = await cena([cli(6), bot(6)], { BOT5: '0' }, 6); T('BOT5=0 desliga', r.sent.length === 0); }
{ const r = await cena([cli(6), bot(6)], { __f2: 1 }, 6); T('pedido da nuvem aberto → não manda', r.sent.length === 0); }
{ const m = (a, min, t) => ({ autor: a, createdAt: iso(min), mensagem: { type: 'text', mensagem: t } }); const r = await cena([m('usuario', 9, '11144477735'), m('bot', 9, 'Antes de transferirmos para um consultor, *digite apenas o seu nome*.'), m('bot', 9, 'Recebi! 😊 Já estou vendo quanto o seu benefício libera. Em instantes te mando o valor certinho.\u2063'), m('usuario', 9, 'Fulano de Tal'), m('bot', 9, '*Digite o seu e-mail* para contato, por gentileza.'), m('usuario', 8, 'cliente@exemplo.com'), m('bot', 8, 'Informe seus dados bancários ou sua chave PIX')], {}, 8);
  T('B623 (caso 1377) CPF já mandado no meio do fluxo do bot → NÃO pede o CPF de novo (consulta de novo)', !r.sent.some(x => /me manda o seu CPF/.test(String(x.message || ''))) && /B623: o CPF já veio/.test(r.lf[r.lf.length - 1] || ''), r); globalThis.__n623 = r.n623; globalThis.__nCpf = r.nCpf; }
{ const m = (a, min, t) => ({ autor: a, createdAt: iso(min), mensagem: { type: 'text', mensagem: t } }); const r = await cena([m('usuario', 9, '11144477735'), m('bot', 8.9, 'Olá! Infelizmente não há margem disponível…\u2063'), m('usuario', 8, 'ok entendi'), m('bot', 8, 'Escolha uma das opções')], {}, 8);
  T('B623 a nuvem já respondeu o CPF (desfecho) → não consulta de novo nem pede CPF', r.sent.length === 0 && r.n623 <= globalThis.__n623 && r.nCpf <= globalThis.__nCpf && !/B623: o CPF j\u00e1 veio/.test(r.lf[r.lf.length - 1] || ""), r); }
{ const m = (a, min, t) => ({ autor: a, createdAt: iso(min), mensagem: { type: 'text', mensagem: t } }); const r = await cena([m('usuario', 9, '11144477735'), m('bot', 9, 'digite apenas o seu nome'), m('usuario', 8, 'Fulano'), m('bot', 8, 'Digite o seu e-mail')], { BOT623: '0' }, 8);
  T('B623 BOT623 = 0 → como antes (segue para o pedido do CPF, sem reconsulta)', r.n623 === globalThis.__n623 && /B615: .*pedi o CPF|REPETIDA/.test(JSON.stringify(r.lf.slice(-1))) , r); }
T('B616: sem nome oficial não usa o do perfil', W.nmPref('', 'Olavo') === '');
T('B616: nome oficial continua', W.nmPref('MARIA DA SILVA', 'Mary') === 'Maria');

{ const nv = (m, t) => ({ autor: 'bot', createdAt: iso(m), mensagem: { type: 'text', mensagem: t + '\u2063' } }); const r = await cena([{ autor: 'atendente', createdAt: iso(9), mensagem: { type: 'text', mensagem: 'Me avisa quando concluir' } }, { autor: 'usuario', createdAt: iso(8), mensagem: { type: 'text', mensagem: 'Ok' } }, nv(6, 'boa notícia! Agora falta só a sua confirmação no Meu INSS'), nv(6, 'Se travar em alguma parte, me manda um print')], {}, 8); T('B647 caso 5930: anuência da nuvem (autor bot com marca) → NÃO pede CPF', r.sent.length === 0 && r.row.feito === 2, r); }
{ const r = await cena([cli(8), { autor: 'bot', createdAt: iso(7), mensagem: { type: 'text', mensagem: 'Recebi sua mensagem\u2063' } }], {}, 8); T('B647: só a nuvem respondeu depois do cliente → NÃO pede CPF', r.sent.length === 0, r); }
{ const r = await cena([cli(6), bot(6), bot(6)], { BOT5_SOBOT: '0', BOT623: '1' }, 6); T('B647 desligado: fluxo puro do bot continua pedindo', r.row.feito === 1, r); }
{ const r = await cena([{ autor: 'atendente', createdAt: iso(9), mensagem: { type: 'text', mensagem: 'Oi' } }, cli(8), bot(7)], {}, 8); T('B647: conversa já atendida antes + só bot depois → NÃO pede CPF', r.sent.length === 0, r); }
console.log('B615/B616:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
