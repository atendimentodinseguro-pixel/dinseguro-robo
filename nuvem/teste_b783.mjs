// Teste SEM ENVIO do B783 (primeiro contato no bot do Zap: cliente + bot só, status fora de 'bot' → a nuvem espera; 3 min) e do B784 (INSS sem benefício + carteira assinada sem margem → fluxo CLT, não 07).
// uso: TZ=UTC node --no-warnings nuvem/teste_b783.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { primeiro627 };\n';
fs.writeFileSync('/tmp/worker_b783_teste.mjs', src); const W = await import('/tmp/worker_b783_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const ag = Date.now(), iso = m => new Date(ag - m * 60000).toISOString(), MARCA = '\u2063';
const cli = (m, t) => ({ autor: 'usuario', createdAt: iso(m), mensagem: { type: 'text', mensagem: t || 'Olá! Posso ter mais informações sobre isso?' } });
const bot = (m, t, ty) => ({ autor: 'bot', createdAt: iso(m), mensagem: { type: ty || 'text', mensagem: t || '' } });
function mk(envX, msgs, st) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const env = Object.assign({ ZR_API_KEY: 'k', B653: '0', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async (url, o) => { const u = String(url); if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: msgs }), { status: 200 }); if (/\/conversations\/chatId\//.test(u)) return new Response(JSON.stringify({ conversation: { _id: (u.includes('cv8') ? 'cv8' : globalThis.__cv || 'cv'), status: st } }), { status: 200 }); return new Response('{}', { status: 200 }); };
  return { db, env }; }
const ev = (f) => ({ type: 'message_received', author: { type: 'usuario' }, chatId: f, sessionId: 'dep6', conversationId: 'cv', message: { type: 'text', mensagem: 'x' } });
const F = '5500000000001';
// caso de 22/12 18:20: vídeo + apresentação + menu no MESMO segundo (a ordem pode vir trocada), status de fila
const jorge = [cli(0.1), bot(0.1, '*Escolha uma das opções abaixo:*'), bot(0.1, '', 'file'), bot(0.1, 'Eu sou da *Dinseguro* e estou aqui para te ajudar 💛🖤')];
for (const st of ['waiting', 'pending', 'em_fila', 'queued', 'qualquer']) { const { env, db } = mk({}, jorge, st); T('J1 só cliente + bot, status ' + st + ' → espera', (await W.primeiro627(env, ev(F), F, 'cv')) === true); T('J1b anotou a espera (b627w) com ' + st, !!db.prepare("SELECT v FROM kv WHERE k = 'b627w:" + F + "'").get()); }
{ const { env, db } = mk({}, jorge, 'waiting'); await W.primeiro627(env, ev(F), F, 'cv'); T('J2 contador b783_so_bot', (db.prepare("SELECT n FROM cnt WHERE k = 'b783_so_bot'").get() || {}).n === 1); }
{ const { env } = mk({ B783: '0' }, jorge, 'waiting'); T('J3 chave B783 = 0 → volta ao antigo (não espera neste caso)', (await W.primeiro627(env, ev(F), F, 'cv')) === false); }
{ const { env } = mk({}, jorge, 'open'); T('J4 conversa com atendente (open) → não espera (regra 17/12)', (await W.primeiro627(env, ev(F), F, 'cv')) === false); }
{ const { env } = mk({}, [...jorge, { autor: 'atendente', createdAt: iso(0.05), mensagem: { type: 'text', mensagem: 'Oi!' } }], 'waiting'); T('J5 atendente já falou → não espera', (await W.primeiro627(env, ev(F), F, 'cv')) === false); }
{ const { env } = mk({}, [...jorge, bot(0.05, 'Oi! Recebi sua mensagem 😊 Já te respondo, tá bom?' + MARCA)], 'waiting'); T('J6 a nuvem já falou (marca) → não espera', (await W.primeiro627(env, ev(F), F, 'cv')) === false); }
{ const { env } = mk({}, [cli(20), bot(20, '*Escolha uma das opções abaixo:*'), cli(0.1, 'oi')], 'waiting'); T('J7 bot falou há 20 min → não espera', (await W.primeiro627(env, ev(F), F, 'cv')) === false); }
{ globalThis.__cv = 'cv8'; const { env } = mk({}, jorge, 'bot'); T('J8 status bot continua esperando', (await W.primeiro627(env, ev(F), F, 'cv8')) === true); }
// B803: cliente já mandou CPF ou arquivo no fluxo do bot → não segura
{ globalThis.__cv = 'cv'; const cpfF = [cli(2, 'oi'), bot(2, '*Escolha uma das opções abaixo:*'), cli(1.5, '03145353063'), bot(1.5, '📄 Por favor, entre no aplicativo Meu INSS e tire seu extrato'), cli(0.2, 'Tem valor')];
  globalThis.__cv = 'cv90a'; const { env } = mk({}, cpfF, 'online'); T('V1 B803: CPF já veio no fluxo do bot → não segura (a nuvem atende)', (await W.primeiro627(env, ev(F), F, 'cv90a')) === false);
  const arqF = [cli(2, 'oi'), bot(2, '*Escolha uma das opções abaixo:*'), { autor: 'usuario', createdAt: iso(0.5), mensagem: { type: 'document', mensagem: '' } }];
  globalThis.__cv = 'cv90b'; const r2 = mk({}, arqF, 'online'); T('V2 B803: cliente mandou arquivo (extrato) → não segura', (await W.primeiro627(r2.env, ev(F), F, 'cv90b')) === false);
  globalThis.__cv = 'cv90c'; const r3 = mk({ B803: '0' }, cpfF, 'online'); T('V3 B803 = 0 → antigo (segura)', (await W.primeiro627(r3.env, ev(F), F, 'cv90c')) === true); }
T('V4 B803: liberação dos 3 min entra quando o cliente falou por último sem resposta', /\(!dep\.length && !\(w627 && String\(env\.B803 \|\| '1'\) !== '0'\)\)/.test(SRC));
// 3 minutos
T('T1 tempo padrão 3 min com B783 ligada', /\+env\.BOT5_MIN \|\| \(String\(env\.B783 \|\| '1'\) !== '0' \? 3 : 5\)/.test(SRC));
T('T2 BOT5_MIN continua mandando', /Math\.max\(2, Math\.min\(30, \+env\.BOT5_MIN \|\|/.test(SRC));
// B784
const fn = SRC.slice(SRC.indexOf('async function cltSemMargem'), SRC.indexOf('async function cltC6'));
const re = fn.match(/const emp784 = (.*?);   \/\*/)[1];
const emp = (motivo, env = {}) => new Function('env', 'motivo', 'return ' + re)(env, motivo);
T('B1 caso 22/12 18:11 "sem margem" → CLT', emp('sem margem') === true);
T('B2 margem abaixo da mínima → CLT', emp('margem de R$ 12.00 (abaixo da parcela mínima de R$ 50)') === true);
T('B3 tem margem mas reprovado → CLT', emp('tem margem (R$ 300.00), mas reprovado: FACTA') === true);
T('B4 sem carteira assinada → 07', emp('CPF sem carteira assinada na Dataprev') === false);
T('B5 sem vínculo → 07', emp('sem vínculo empregatício ativo (FACTA)') === false);
T('B6 matrícula não encontrada → 07', emp('Presença: matrícula não encontrada ou inativa, e a FACTA não achou emprego') === false);
T('B7 chave B784 = 0 → 07 como antes', emp('sem margem', { B784: '0' }) === false);
T('B8 o 07 só sai quando NÃO tem emprego', /if \(C\.inss && !emp784 && String\(env\.INSS_CLT_07/.test(fn));
T('B9 com emprego segue o caminho do CLT (oferta do FGTS)', fn.indexOf('emp784 && C.inss') < fn.indexOf('CLT_TX.sem()'));
console.log(`B783/B784: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
