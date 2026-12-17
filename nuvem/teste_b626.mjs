// Teste SEM ENVIO do B626 (primeiro atendimento da nuvem espera 5 min sem interação no bot do Zap). uso: node --no-warnings nuvem/teste_b626.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { primeiro626, bot5Marca, bot5Varre, trata };\n';
fs.writeFileSync('/tmp/worker_b626_teste.mjs', src); const W = await import('/tmp/worker_b626_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const ag = Date.now(), iso = m => new Date(ag - m * 60000).toISOString(), MARCA = '\u2063';
const cli = (m, t) => ({ autor: 'usuario', createdAt: iso(m), mensagem: { type: 'text', mensagem: t || 'Olá! Posso ter mais informações?' } });
const bot = (m, t) => ({ autor: 'bot', createdAt: iso(m), mensagem: { type: 'text', mensagem: t || 'Escolha uma das opções abaixo:' } });
const nuvem = (m, t) => ({ autor: 'bot', createdAt: iso(m), mensagem: { type: 'text', mensagem: (t || 'Recebi! Já estou vendo') + MARCA } });
function mk(envX, msgs) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER)');
  const env = Object.assign({ ZR_API_KEY: 'k', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const sent = []; globalThis.fetch = async (url, o) => { const u = String(url); if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: msgs }), { status: 200 }); if (/whatsapp\/message/.test(u)) { sent.push(JSON.parse(o.body)); return new Response('{}', { status: 200 }); } return new Response('{}', { status: 200 }); };
  const lf = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'log:f2'").get() || {}).v || '[]'); } catch (e) { return []; } };
  return { db, env, sent, lf }; }
const ev = (fone, conv, tx) => ({ type: 'message_received', author: { type: 'usuario' }, chatId: fone, sessionId: 'dep6', conversationId: conv, contactName: 'Angela', message: { type: 'text', mensagem: tx }, raw_message: { from: fone, content: tx } });
const fluxo = [cli(3, 'Olá!'), bot(3), cli(2.5, '1'), bot(2.5, 'Qual benefício?'), cli(1, '89649281053'), bot(1, '📄 Por favor, entre no aplicativo Meu INSS e tire seu extrato')];
{ const F = '5515990000011', C = 'c11'; const { env, sent, lf } = mk({ PRIMEIRO_5MIN: '1' }, fluxo);
  T('no fluxo do bot → segura', (await W.primeiro626(env, ev(F, C, '89649281053'), F, C)) === true); T('não mandou nada', !sent.length, sent); T('registra', lf().some(l => /B626: cliente no fluxo/.test(l)), lf());
  T('trata inteiro também não responde', (await W.trata(env, ev(F, C, '89649281053')), !sent.length), sent); }
{ const F = '5515990000012', C = 'c12'; const { env, sent, lf } = mk({}, fluxo); T('padrão (só anota) não segura', (await W.primeiro626(env, ev(F, C, 'x'), F, C)) === false); T('padrão registra SÓ ANOTA', lf().some(l => /B626 SÓ ANOTA/.test(l)), lf()); }
{ const F = '5515990000013', C = 'c13'; const { env } = mk({ PRIMEIRO_5MIN: '1' }, [...fluxo, nuvem(0.5)]); T('a nuvem já falou na conversa → não segura', (await W.primeiro626(env, ev(F, C, 'x'), F, C)) === false); T('e o 2º atendimento já é rápido (marca)', (await W.primeiro626(env, ev(F, C, 'x'), F, C)) === false); }
{ const F = '5515990000014', C = 'c14'; const { env } = mk({ PRIMEIRO_5MIN: '1' }, [cli(20), bot(20)]); T('bot falou há mais de 10 min → não segura', (await W.primeiro626(env, ev(F, C, 'oi'), F, C)) === false); }
{ const F = '5515990000015', C = 'c15'; const { env } = mk({ PRIMEIRO_5MIN: '1' }, [...fluxo, { autor: 'atendente', createdAt: iso(0.5), mensagem: { type: 'text', mensagem: 'Oi!' } }]); T('atendente na conversa → não segura', (await W.primeiro626(env, ev(F, C, 'x'), F, C)) === false); }
{ const F = '5515990000016', C = 'c16'; const { db, env } = mk({ PRIMEIRO_5MIN: '1' }, fluxo); db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(F, 'sim', Date.now(), '{}'); T('pedido vivo na nuvem → não segura', (await W.primeiro626(env, ev(F, C, 'x'), F, C)) === false); }
{ const F = '5515990000017', C = 'c17'; const { env } = mk({ PRIMEIRO_5MIN: '1' }, fluxo); const e = ev(F, C, 'x'); e.fcRe = 1; T('reentrada da rotina (fcRe) não é segurada', (await W.primeiro626(env, e, F, C)) === false); }
{ const F = '5515990000018', C = 'c18'; const { env } = mk({ PRIMEIRO_5MIN: '0' }, fluxo); T('chave 0 desliga', (await W.primeiro626(env, ev(F, C, 'x'), F, C)) === false); }
// depois de 5 min sem interação: a rotina entra (CPF já veio → consulta de novo pelo trata, com fcRe)
{ const F = '5515990000019', C = 'c19'; const fl = [cli(8, 'Olá!'), bot(8), cli(6, '89649281053'), bot(6, '📄 Por favor, entre no aplicativo Meu INSS e tire seu extrato')]; const { db, env, lf } = mk({ PRIMEIRO_5MIN: '1' }, fl);
  await W.primeiro626(env, ev(F, C, '89649281053'), F, C); await W.bot5Marca(env, F, ev(F, C, '89649281053')); db.prepare('UPDATE bot5 SET t = ?').run(Date.now() - 6 * 60000);
  await W.bot5Varre(env); const L = lf(); T('após 5 min a nuvem entra no 1º atendimento', L.some(l => /B626: \d+ min sem interação no bot → a nuvem entra/.test(l)), L); T('e consulta o CPF que já veio (B623)', L.some(l => /B623: o CPF já veio/.test(l)), L);
  T('marca o 1º atendimento (o próximo é na hora)', !!db.prepare("SELECT v FROM kv WHERE k = ?").get('nv1:' + C)); }
{ const F = '5515990000020', C = 'c20'; const fl = [cli(8, 'Olá!'), bot(8), cli(6, '1'), bot(6, 'Qual benefício?')]; const { db, env, sent, lf } = mk({ PRIMEIRO_5MIN: '1' }, fl);
  await W.primeiro626(env, ev(F, C, '1'), F, C); await W.bot5Marca(env, F, ev(F, C, '1')); db.prepare('UPDATE bot5 SET t = ?').run(Date.now() - 6 * 60000); await W.bot5Varre(env); T('sem CPF: após 5 min pede o CPF (B615)', sent.length === 1 && /CPF/.test(sent[0].message), [sent, lf()]); }
console.log('B626:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
