// Teste SEM ENVIO da B967 (engenheiro da nuvem 26/12, falhas 4284 a 4287). uso: node --no-warnings nuvem/teste_b967.mjs  (W8SRC=outra cópia). Dados inventados.
// Toque da simulação com pendência nossa, 429 antes de digitar, nascimento no pedido do refin e recado que é só passo futuro. Roda o código REAL com banco e internet de mentira.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zelUm, f2Poe, recado952, REC952, roboRefinLe, pend967, ncTem1559 };\n';
const n1 = src.length; src = src.replace('const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;', 'const ag = Date.now(), hh = 15; if (hh < 8 || hh >= 21) return 0;'); src = src.replace('async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = horaBR();', 'async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = 15;'); if (src.length === n1) throw new Error('não achei o começo da zelUm');   // o teste roda a qualquer hora: para o zelador são sempre 15h
const tmp = '/tmp/worker_b967_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000; const G = { msgs: [], conv: null, ped: [] };
const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, o) => { const u = String(url); G.ped.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, '').slice(0, 90));
  if (/\/messages/.test(u) && !(o && o.method === 'POST')) return J({ messages: G.msgs });
  if (/conversations\/chatId\//.test(u)) return G.conv ? J({ conversation: G.conv }) : J({}, 404);
  return J({}); };
const F = '5511900005912', CV = 'c'.repeat(24), I01 = '6a43bfc737dcd38f1bb54e56';   // I01 = etiqueta 01 I (sem margem)
function mundo(envX, S0) { const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h)); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE etq (fone TEXT PRIMARY KEY, v TEXT, t INTEGER)');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'y', ZAP_NUVEM: '1', AG_URL: '', ZEL: '1', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  db.prepare('INSERT INTO zel (fone, sid, t, chk, v) VALUES (?,?,?,?,?)').run(F, 'sid1', Date.now() - 20 * MIN, 0, JSON.stringify(S0 || {}));
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?,?,?,?,?,?)').run(F, F, Date.now() - 15 * MIN, '', Date.now(), '{}');   // janela de 24 h aberta (o cliente escreveu em outra conversa)
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]').join('\n'); } catch (e) { return ''; } };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const S = () => { try { return JSON.parse(db.prepare('SELECT v FROM zel WHERE fone = ?').get(F).v); } catch (e) { return null; } };
  return { env, db, KVM, reg, cnt, S }; }
const m = (autor, txt, min) => ({ _id: autor.slice(0, 2) + min, autor, createdAt: new Date(Date.now() - min * MIN).toISOString(), mensagem: { type: 'text', mensagem: txt } });
const nota = (txt, min) => m('comentario', txt, min);
const poe = (w, e) => w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?,?,?)').run('enc:' + F, JSON.stringify({ t: Date.now() - e.min * MIN, mot: e.mot }), Date.now() + 7 * 86400000);
const enviou = () => G.ped.some(u => /^POST /.test(u) && !/comment/.test(u));
async function roda({ msgs, env, S0, enc, kv, aum, f2 } = {}) { G.ped = []; G.msgs = msgs; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: [], stageId: '6b0b477be2fe0358135f1ea3', createdAt: new Date(Date.now() - 16 * MIN).toISOString(), pushName: 'Teste' };
  const w = mundo(env, S0); if (enc) poe(w, enc); if (kv) w.KVM.set('ext964_' + F, String(Date.now() - kv * MIN)); if (aum) { w.db.exec('CREATE TABLE IF NOT EXISTS aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); w.db.prepare('INSERT INTO aum (fone, st, t, v) VALUES (?,?,?,?)').run(F, 'of', Date.now(), '{"st":"of"}'); } if (f2) await W.f2Poe(w.env, Object.assign({ fone: F, sid: 'sid1', conv: CV, fEnvio: F }, f2)); await W.zelUm(w.env, { fone: F, sid: 'sid1', v: JSON.stringify(S0 || {}) });
  return Object.assign(w, { enviou: enviou(), seg: /pedido do extrato → agente chamado/.test(w.reg('zel')), tentouFechar: G.ped.some(u => /conversa\/encerrar/.test(u)), linha: /NÃO fechei: pendência nossa anotada/.test(w.reg('zel')) }); }
// 1. toque da simulação
const SIM = m('bot', 'Novo Crédito Disponível: R$ 4.000,00 em 108x de R$ 90,00. Quer seguir?', 300), BASE = [SIM, m('usuario', 'Pode fazer', 200), m('atendente', 'Combinado, o link vai mais tarde', 190), m('usuario', 'Ok', 189)];
const PN = 'AGENTE NUVEM — SEM ENVIO.\nSTEFANY: PENDENTE — cancelar no C6 só a proposta errada.';
const seg = w => !w.enviou && w.cnt('b967_toque') === 1 && /pendência nossa anotada/.test(w.reg('zel')), era = w => w.enviou && !w.cnt('b967_toque');
let w = await roda({ msgs: BASE }); T('sem nota: toque como sempre', era(w), { p: G.ped, z: w.reg('zel') });
w = await roda({ msgs: [...BASE, nota(PN, 180)] }); T('pendência nossa depois da última fala: toque NÃO sai', seg(w), { p: G.ped, z: w.reg('zel') }); T('o toque não fica marcado como enviado', !w.S().s1 && !w.S().prox, w.S());
w = await roda({ msgs: [...BASE, nota('Próximo: valor saiu → mostrar. PROMESSA EM ABERTO: o valor. NÃO fechar.', 180)] }); T('promessa em aberto: NÃO sai', seg(w), w.reg('zel'));
w = await roda({ msgs: [...BASE, nota('AGENTE NUVEM — STEFANY: RESOLVIDO (não depende mais dela).', 180)] }); T('RESOLVIDO não segura', era(w), w.reg('zel'));
w = await roda({ msgs: [SIM, nota(PN, 250), ...BASE.slice(1)] }); T('nota ANTES da última fala não segura', era(w), w.reg('zel'));
w = await roda({ msgs: [...BASE, nota('☁️ NUVEM 10:00 — STEFANY: PENDENTE x', 180)] }); T('nota da própria nuvem não segura', era(w), w.reg('zel'));
w = await roda({ msgs: [...BASE, nota(PN, 180)], env: { B967: '0' } }); T('B967 = 0: como era', era(w), w.reg('zel'));
T('a nota vale 12 h com a B971 desligada (com ela, 36 h)', W.pend967({ B971: '0' }, [nota(PN, 11 * 60)], Date.now()) > 0 && W.pend967({ B971: '0' }, [nota(PN, 13 * 60)], Date.now()) === 0);
T('follow-up da manhã usa a mesma conferência', /F\.f === 'sim' && pend967\(env, ms, ag\)\) \{ F\.f = 'outra'/.test(src));
// 2. nascimento no pedido
const q = W.roboRefinLe('simular no C6, sem gravar, a renovação do contrato 90100000001 (nascimento 02/03/1970, parcela R$ 350,25, 108x)'); T('lê contrato, parcela e nascimento', q && q.nasc === '02/03/1970' && q.contrato === '90100000001' && q.parcela === 350.25, q);
T('sem nascimento no pedido: vazio', W.roboRefinLe('simular no C6 a renovação do contrato 90100000001').nasc === '');
{ const i = src.indexOf('const n = String(f.nascimento || f0.nascimento || (String('), l = src.slice(i, src.indexOf(';', i) + 1); const f = (fi, q, env) => new Function('f', 'f0', 'q', 'env', l + ' return n && n[0];')(fi, {}, q, env); T('ficha sem data: usa a do pedido; ficha com data manda; B967 = 0 não usa', f({}, { nasc: '02/03/1970' }, {}) === '02/03/1970' && f({ nascimento: '01/01/1960' }, { nasc: '02/03/1970' }, {}) === '01/01/1960' && !f({}, { nasc: '02/03/1970' }, { B967: '0' })); }
// 3. limite do New Corban antes de digitar
{ const a = src.indexOf('  const le967 = '), b = src.indexOf('if (n59) return para(', a); const AF = Object.getPrototypeOf(async function () {}).constructor;
  const go = async (seq, env) => { const esp = []; let n = 0, c = 0; globalThis.__ra967 = 7; const r = await new AF('env', 'P', 'ncTem1559', 'b967On', 'cntMais', 'setTimeout', src.slice(a, b) + ' return n59;')(env, { cpf: '1' }, async () => seq[Math.min(n++, seq.length - 1)], e => e.B967 !== '0', async () => { c++; }, (f, ms) => { esp.push(ms); f(); }); return { r, n, c, esp }; };
  let g = await go(['erro 429', ''], {}); T('429 e depois livre: espera o tempo informado e segue', g.r === '' && g.n === 2 && g.c === 1 && g.esp[0] === 8000, g);
  g = await go(['erro 429'], {}); T('429 sempre: 3 leituras e para', g.r === 'erro 429' && g.n === 3, g);
  g = await go(['erro 429', 'proposta 1 paid'], {}); T('proposta aberta continua travando', g.r === 'proposta 1 paid', g);
  g = await go(['erro 500'], {}); T('outro erro: não espera', g.n === 1, g); g = await go(['erro 429'], { B967: '0' }); T('B967 = 0: para na 1ª', g.n === 1, g);
  const f0 = globalThis.fetch; globalThis.fetch = async () => new Response('{}', { status: 429, headers: { 'retry-after': '12' } }); T('a leitura guarda o tempo informado', (await W.ncTem1559({ NC_TOKEN: 'y' }, '11144477735')) === 'erro 429' && globalThis.__ra967 === 12); globalThis.fetch = f0; }
// 4. recado ao engenheiro
{ const v = mundo(); const n = async (tx, env) => { W.REC952.clear(); v.db.exec('DELETE FROM kv'); return W.recado952(Object.assign({}, v.env, env || {}), F, [nota(tx, 5)], Date.now()); };
  const FUT = 'AGENTE NUVEM\nPróximo: extrato diz LIBERADO → ENGENHEIRO: pedir nova consulta no C6 da proposta. Diz BLOQUEADO → explicar.';
  T('passo futuro não é recado', (await n(FUT)) === 0); T('B967 = 0: como era', (await n(FUT, { B967: '0' })) === 1); T('recado de verdade continua', (await n('AGENTE NUVEM\nPróximo: esperar o valor.\nENGENHEIRO: o robô não pega pedido desde cedo.')) === 1); T('recado de verdade com seta fora do Próximo continua', (await n('AGENTE NUVEM\nconsulta falhou → ENGENHEIRO: ver a rota da consulta.')) === 1); }
console.log('teste_b967: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
