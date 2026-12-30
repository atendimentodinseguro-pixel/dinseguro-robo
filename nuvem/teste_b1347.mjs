// Teste SEM ENVIO da B1347 (falhas 6061 e 6062), da B1348 (6074) e da B1349 (6072), engenheiro 30/12. Dados inventados; mundo de mentira do teste_b980.
// uso: node --no-warnings nuvem/teste_b1347.mjs  (W8SRC=outra cópia)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zelUm, bot5Varre, zrCampos741, trataMiolo, f2Poe, f2Pega };\n';
const n1 = src.length; src = src.replace('const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;', 'const ag = Date.now(), hh = 15; if (hh < 8 || hh >= 21) return 0;'); src = src.replace('async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = horaBR();', 'async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = 15;'); if (src.length === n1) throw new Error('não achei o começo da zelUm');   // o teste roda a qualquer hora: para o zelador são sempre 15h
const tmp = '/tmp/worker_b1347_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000; const G = { env: [], msgs: [], conv: null, ped: [] };
G.ag = [];
const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, o) => { const u = String(url); if (/api\.anthropic\.com/.test(u)) { G.ag.push(String((o && o.body) || '')); return J({ ok: true }); } if (/whatsapp\/message/.test(u)) G.env.push(String((o && o.body) || '')); G.ped.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, '').slice(0, 90));
  { const g = u.match(/conversations\/([0-9a-f]{24})\/messages/); if (g && G.por && G.por[g[1]] && !(o && o.method === 'POST')) return J({ messages: G.por[g[1]] }); }
  if (/\/messages/.test(u) && !(o && o.method === 'POST')) return J({ messages: G.msgs });
  if (/conversations\/chatId\//.test(u) && G.lista) return J({ conversation: G.lista[0], conversations: G.lista });
  if (/v2\/contacts\/[0-9a-f]{24}/.test(u)) { if (o && o.method === 'PUT') { G.put.push([u.slice(-24), JSON.parse(o.body)]); return J({ ok: 1 }); } return J({ contact: { _id: u.slice(-24), additionalFields: {} } }); }
  if (/conversations\/chatId\//.test(u)) return G.conv ? J({ conversation: G.conv }) : J({}, 404);
  return J({}); };
const F = '5511900005912', CV = 'c'.repeat(24), I01 = '6a43bfc737dcd38f1bb54e56';   // I01 = etiqueta 01 I (sem margem)
function mundo(envX, S0) { const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h)); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER); CREATE TABLE etq (fone TEXT PRIMARY KEY, v TEXT, t INTEGER)');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'y', ZAP_NUVEM: '1', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste980/fire', AG_TOKEN: 't'.repeat(24), ZEL: '1', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  db.prepare('INSERT INTO zel (fone, sid, t, chk, v) VALUES (?,?,?,?,?)').run(F, 'sid1', Date.now() - 20 * MIN, 0, JSON.stringify(S0 || {}));
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?,?,?,?,?,?)').run(F, F, Date.now() - 15 * MIN, '', Date.now(), '{}');   // janela de 24 h aberta (o cliente escreveu em outra conversa)
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]').join('\n'); } catch (e) { return ''; } };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const S = () => { try { return JSON.parse(db.prepare('SELECT v FROM zel WHERE fone = ?').get(F).v); } catch (e) { return null; } };
  return { env, db, KVM, reg, cnt, S }; }
const m = (autor, txt, min) => ({ _id: autor.slice(0, 2) + min, autor, createdAt: new Date(Date.now() - min * MIN).toISOString(), mensagem: { type: 'text', mensagem: txt } });
const nota = (txt, min) => m('comentario', txt, min);
const D01 = '6b08ec6a6cadf2616f61e8eb', D08 = '6b229052a75ba3090c070eed', K00 = '6b2abb8192d0e3594e56d506', H = 60;
const st0 = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => st0(f, Math.min(+ms || 0, 5), ...a);
const OUT = 'd'.repeat(24), CID = 'e'.repeat(24), MK = '\u2063', cv = (id, x) => Object.assign({ _id: id, chatId: F, sessionId: 'sid1', etiquetas: [], status: 'open', createdAt: new Date(Date.now() - 6 * H * MIN).toISOString() }, x);
// B1347: toque do zelador com duas conversas abertas; a do cliente é a CV, a mensagem sai na OUT
async function toque(o = {}) { G.ped = []; G.env = []; G.ag = []; G.put = []; const c = cv(CV, { stageId: '6b0b477be2fe0358135f1ea3' }); G.conv = null; G.lista = [c].concat(o.so ? [] : [cv(OUT, { isFechado: !!o.fechada })]);
  G.por = { [CV]: [m('usuario', 'quero ver', 5 * H), m('bot', 'Fiz uma simulação para você: valor na conta R$ 5.000,00 em 108x de R$ 114,00. Responda SIM' + MK, 5 * H - 1)], [OUT]: [m('usuario', 'oi', 9 * H), ...(o.nao ? [] : [m(o.autor || 'bot', 'Ficou alguma dúvida sobre a simulação?' + (o.semMarca ? '' : MK), 0)])] };
  const w = mundo(o.env); const lg = []; await W.zelUm(w.env, { fone: F, sid: 'sid1', v: '{}' }); const nota1 = G.env.length; return { env: nota1, falso: w.cnt('zel_sumiu'), outra: w.cnt('b1347_outra'), z: w.reg('zel'), e: w.reg('erro') }; }
let r; if (/outraConv1347/.test(src)) {   // a B1347 está na reserva (o ZEL_OUTRACONV não está no ar): só confere quando ela estiver no worker.js
r = await toque(); T('toque saiu na outra conversa: sem falha', r.env > 0 && r.falso === 0 && r.outra === 1, r);
r = await toque({ env: { B1347: '0' } }); T('B1347 = 0: o defeito aparece', r.env > 0 && r.falso === 1 && r.outra === 0, r);
r = await toque({ nao: 1 }); T('não saiu em nenhuma: a falha continua', r.falso === 1, r);
r = await toque({ so: 1 }); T('uma conversa só e não saiu: falha', r.falso === 1, r);
r = await toque({ fechada: 1 }); T('outra conversa fechada: não vale', r.falso === 1, r);
r = await toque({ semMarca: 1 }); T('mensagem do menu do Zap, sem a marca da nuvem: não vale', r.falso === 1, r);
}
// B1348
async function cad(contatoNaConversa, env, naGaveta) { G.put = []; G.por = null; G.msgs = []; G.conv = null; G.lista = [cv(CV, contatoNaConversa ? { contato: { _id: CID } } : {})]; const w = mundo(env); if (naGaveta) w.db.prepare('INSERT INTO kv VALUES (?,?,?)').run('zrcid_' + F, CID, Date.now() + 1e9); return { r: await W.zrCampos741(w.env, F, { objecao: 'quer esperar' }), put: G.put, n: w.cnt('b1348_cid') }; }
r = await cad(1); T('contato na conversa: grava como antes', /^gravou/.test(r.r) && r.n === 0, r);
r = await cad(0, {}, 1); T('conversa sem o contato: acha pelo id guardado e grava', /^gravou/.test(r.r) && r.put[0][0] === CID && r.n === 1, r);
r = await cad(0, { B1348: '0' }, 1); T('B1348 = 0: sem contato', r.r === 'sem contato' && !r.put.length, r);
r = await cad(0, {}, 0); T('contato não existe: continua sem contato', r.r === 'sem contato' && !r.put.length, r);
// B1349: 'tx' chega na conversa nova; a oferta velha tem a opção 1 escolhida e o convite das outras aberto
async function volta(tx, antes, env) { G.put = []; G.env = []; G.ag = []; G.conv = null; G.lista = [cv(OUT, { status: 'waiting' })]; G.por = { [OUT]: [...antes, m('usuario', tx, 0)] }; const w = mundo(env);
  await W.f2Poe(w.env, { fone: F, fEnvio: F, sid: 'sid0', conv: CV, cpf: '52998224725', st: 'ofer', nm: 'Jose', nome: 'JOSE TESTE', lib: '0,00', parc: '0,00', oferta: { itens: [{ n: 1, tipo: 'port', valor: 1300, contrato: 'A' }, { n: 2, tipo: 'aum', valor: 3473 }, { n: 3, tipo: 'cartao', valor: 100 }], quer: [1], tQuer: Date.now() - 4 * H * MIN, upsellT: Date.now() - 2 * H * MIN } });
  await W.trataMiolo(w.env, { type: 'message_received', author: { type: 'usuario' }, chatId: F, sessionId: 'sid1', conversationId: OUT, contactName: 'Jose', message: { type: 'text', mensagem: tx } }); const P = await W.f2Pega(w.env, F); return { quer: P.oferta.quer, inc: G.env.filter(x => /incluir o restante|incluindo/.test(x)).length, n: w.cnt('b1349_menu'), z: w.reg('f2'), e: w.reg('erro') }; }
const MENU = m('bot', 'Você já fez empréstimo consignado no seu benefício pelo INSS antes?\n\nClique em um dos botões abaixo', 1), NOSSA = m('bot', 'Temos mais opções: 2 ou 3. Quer incluir?' + MK, 1);
r = await volta('3', [MENU]); T('3 no menu do bot: não inclui nada', r.quer.join() === '1' && r.inc === 0 && r.n === 1, r);
r = await volta('3', [MENU], { B1349: '0' }); T('B1349 = 0: o defeito aparece', r.quer.join() === '1,3' && r.inc === 1, r);
r = await volta('3', [NOSSA]); T('3 respondendo à nossa oferta: inclui como antes', r.quer.join() === '1,3' && r.n === 0, r);
r = await volta('quero tudo', [MENU]); T('texto "quero tudo" vale como antes', r.quer.join() === '1,2,3' && r.n === 0, r);
console.log('teste_b1347: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
