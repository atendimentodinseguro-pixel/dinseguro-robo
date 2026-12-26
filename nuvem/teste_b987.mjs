// Teste SEM ENVIO da B987 (engenheiro da nuvem 26/12, falhas 4405, 4406, 4409, 4410, 4415 e 4420). uso: node --no-warnings nuvem/teste_b987.mjs  (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zelUm, bot5Varre, bot5Marca, f2PosResposta, aumToque978 };\n';
const n1 = src.length; src = src.replace('const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;', 'const ag = Date.now(), hh = 15; if (hh < 8 || hh >= 21) return 0;'); src = src.replace('async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = horaBR();', 'async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = 15;'); if (src.length === n1) throw new Error('não achei o começo da zelUm');   // o teste roda a qualquer hora: para o zelador são sempre 15h
const tmp = '/tmp/worker_b987_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000; const G = { env: [], msgs: [], conv: null, ped: [] };
G.ag = [];
const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, o) => { const u = String(url); if (/api\.anthropic\.com/.test(u)) { G.ag.push(String((o && o.body) || '')); return J({ ok: true }); } if (/whatsapp\/message/.test(u)) G.env.push(String((o && o.body) || '')); G.ped.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, '').slice(0, 90));
  if (/\/messages/.test(u) && !(o && o.method === 'POST')) return J({ messages: (G.por && G.por[(u.match(/conversations\/([0-9a-f]{24})/) || [])[1]]) || G.msgs });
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
const P01 = '6b2291ad93d6bfe672068e82', P08 = '6b2291ae5145606040e8938e', P09 = '6b2291aea75ba3090c079ad3';
async function varre(et, txt, env) { G.env = []; G.ag = []; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: et, status: 'bot', createdAt: new Date().toISOString() }; G.msgs = [m('usuario', txt, 5), m('bot', 'Olá! Bem-vindo de volta 😊', 4)];
  const w = mundo(env); await W.bot5Marca(w.env, F, { conversationId: CV, sessionId: 'sid1', chatId: F }); w.db.prepare('UPDATE bot5 SET t = ?').run(Date.now() - 4 * MIN); await W.bot5Varre(w.env); return { cpf: G.env.filter(b => /CPF/.test(b)).length, ag: G.ag.length, c: w.cnt('b987_cpf'), c9: w.cnt('b980_cpf') + w.cnt('b980_tchau') }; }
let r; for (const e of [P01, P08, P09]) { r = await varre([e], 'Tá faltando a foto'); T('proposta digitada: não pede CPF, chama o agente', r.cpf === 0 && r.ag === 1 && r.c === 1 && r.c9 === 0, r); }
r = await varre([D01, P08], 'oi'); T('01 D segue na B980', r.cpf === 0 && r.ag === 1 && r.c === 0 && r.c9 === 1, r);
r = await varre([], 'oi'); T('cliente novo: pede', r.cpf === 1 && r.ag === 0, r);
r = await varre([P08], 'oi', { B987: '0' }); T('desligada: pede', r.cpf === 1 && r.ag === 0, r);
// pós-pagamento
const NUM = 'QUA0009911906'; async function pos(txt, notas, envx) { const w = mundo(envx), g = [], mm = []; G.conv = { _id: CV, chatId: F, sessionId: 'sid1' }; G.msgs = notas || []; const P = { fone: F, fEnvio: F, conv: CV, sid: 'sid1', st: 'pago', banco: 'QUALIBANK', proposta: NUM, nm: 'Teste', tSim: Date.now() - 3 * 24 * H * MIN, pos: { t22: Date.now() - 24 * H * MIN } }; const ok = await W.f2PosResposta(w.env, P, txt, { manda: async x => { mm.push(x); return true; }, aviso: async () => {}, gente: async x => { g.push(x); }, L: async () => {}, cortesia: false }); return { ok, st: P.st, fim: P.fimToque, w40: (P.pos || {}).w40, g, mm: mm.length, t: w.cnt('b987_tela'), c: w.cnt('b987_comprovado') }; }
r = await pos('Nao apareceu aquele ovo pra tirar a foto'); T('oval da foto não é "não caiu"', r.ok && r.st === 'pago' && r.t === 1 && r.g.length === 1 && /tela ou link/.test(r.g[0]), r);
for (const x of ['Não caiu', 'não apareceu o dinheiro na conta', 'o valor não apareceu na tela do banco', '3']) { r = await pos(x); T('segue "não caiu": ' + x, r.st === 'fim' && /não recebeu/.test(r.fim) && r.t === 0, r); }
r = await pos('já caiu sim'); T('recebeu: /W40 como era', r.w40 > 0 && r.mm === 1, r);
r = await pos('Nao apareceu aquele ovo pra tirar a foto', [], { B987: '0' }); T('desligada: como era', r.st === 'fim' && r.t === 0, r);
const NA = x => nota('🧑‍💻 AGENTE NUVEM 11:13 — nota\n' + x, 120);
for (const x of ['Não perguntei se a ' + NUM + ' caiu: o recebimento está comprovado desde 24/12.', 'ENGENHEIRO: marcar como confirmado o recebimento da ' + NUM, 'O pagamento da ' + NUM + ' já está comprovado: não perguntar se caiu.']) { r = await pos('bom dia', [NA(x)]); T('nota comprova: termina e chama', r.st === 'fim' && r.c === 1 && r.g.length === 1 && r.mm === 0, r); }
for (const x of ['O recebimento da ' + NUM + ' ainda não foi confirmado.', 'Pagamento confirmado no New Corban: ' + NUM, 'O recebimento da QUA0001111111 está comprovado.']) { r = await pos('bom dia', [NA(x)]); T('nota que não comprova: segue perguntando', r.st === 'pago' && r.c === 0, r); }
// toque do aumento: nota em outra conversa
const V2 = 'd'.repeat(24), LK = 'https://signer.x/abc'; async function aum(nt, envx) { G.conv = { _id: V2, chatId: F, sessionId: 'sid1' }; G.por = { [CV]: [m('usuario', 'vou ver', 300)], [V2]: nt ? [nota(nt, 20)] : [m('usuario', 'oi', 30)] }; const w = mundo(envx); const z = await W.aumToque978(w.env, { fone: F, conv: CV, proposta: NUM, link: LK, tLink: Date.now() - 6 * H * MIN }); G.por = null; return z; }
const NT = '🧑‍💻 AGENTE NUVEM 11:31\n⛔ NUVEM: vale SÓ a FACTA 125000000. Não mandar os links das ' + NUM + ' e QUA0003600000 (vencem sozinhas).';
T('nota na conversa nova segura o link antigo', !!(await aum(NT))); T('sem nota: sai', !(await aum(''))); T('nota de outra proposta: sai', !(await aum(NT.split(NUM).join('QUA0002222222')))); T('desligada: só a conversa do link', !(await aum(NT, { B987: '0' })));
// zelador
const dd = (h, dias = 0) => { const d = new Date(Date.now() + dias * 864e5); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + ' às ' + h + 'h'; };
async function zel(nt, envx, k) { G.ped = []; G.env = []; G.ag = []; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: [I01], createdAt: new Date(Date.now() - 20 * H * MIN).toISOString(), pushName: 'Teste' }; G.msgs = [m('usuario', 'combinado', 15 * H), m('atendente', 'Fechado! Te chamo no horário 💛', 14 * H + 30), ...(nt ? [nota(nt, 14 * H)] : [])]; const w = mundo(envx); if (k) w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?,?,?)').run('ret959:' + F.slice(-8), JSON.stringify({ t: k, st: 'espera' }), Date.now() + 9e8); await W.zelUm(w.env, { fone: F, sid: 'sid1', v: '{}' }); return { fechou: G.ped.some(u => /conversa\/encerrar/.test(u)), c: w.cnt('b987_ret'), z: w.reg('zel') }; }
const NR = q => '🧑‍💻 AGENTE NUVEM 21:49 — RETORNO COMBINADO: ' + q + ', por mensagem aqui, com o link. NÃO fechar.';
r = await zel(''); T('sem retorno: fecha', r.fechou, r); r = await zel(NR(dd(10, 1))); T('retorno de amanhã na nota: não fecha', !r.fechou && r.c === 1, r); r = await zel('', {}, Date.now() + 2 * H * MIN); T('retorno guardado: não fecha', !r.fechou && r.c === 1, r);
r = await zel('', {}, Date.now() - 4 * H * MIN); T('passou 4 h da hora: fecha', r.fechou, r); r = await zel(NR(dd(10, 1)), { B987: '0' }); T('desligada: fecha', r.fechou, r);
console.log('teste_b987: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
