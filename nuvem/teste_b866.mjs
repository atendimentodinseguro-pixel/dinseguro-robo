// Teste SEM ENVIO do B866 (plantão do engenheiro 24/12, rodada das 00:53). uso: node --no-warnings nuvem/teste_b866.mjs  (W8SRC=outra cópia). Dados inventados.
// (1) consulta pelo CPF GUARDADO cortada aos 30 s: a mensagem fica guardada e o relógio refaz (antes só o CPF digitado tinha garantia)
// (2) LOAS sem margem: o telefone só é marcado (B510) depois que o desfecho saiu
// (3) varredura do bot (B615): não pede o CPF a telefone marcado como LOAS sem margem
// (4) registro da assinatura: 'etiqueta 01 D ok' quando a API respondeu ok
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { trata, fcReConfere, f1Roda, bot5Marca, bot5Varre, f2Assina };\n';
const n1 = src.length; src = src.replace('async function f1Roda(env, x) { const t0 = Date.now();', 'async function f1Roda(env, x) { if (globalThis.__F1) return globalThis.__F1(env, x); const t0 = Date.now();'); if (src.length === n1) throw new Error('não achei o começo da f1Roda');
src = src.replace(/async function fcFicha\(cpf, post\) \{/, 'async function fcFicha(cpf, post) { if (globalThis.__FC !== undefined) return globalThis.__FC; ');
const tmp = '/tmp/worker_b866_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const dorme = ms => new Promise(r => setTimeout(r, ms)); const MIN = 60000;
const G = { msgs: [], enviadas: [], pedidos: [], etq: 200 };   // internet de mentira (uma só; os cenários que olham para ela rodam um de cada vez)
globalThis.fetch = async (url, o) => { const u = String(url); G.pedidos.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
  if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: G.msgs }), { status: 200, headers: { 'content-type': 'application/json' } });
  if (/whatsapp\/message/.test(u)) { let b = String((o && o.body) || ''); G.enviadas.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
  if (/vincular_etiquetas/.test(u)) return new Response(G.etq === 200 ? '{}' : 'erro de teste', { status: G.etq, headers: { 'content-type': 'application/json' } });
  return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
function mundo(envX) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', F1_FONE: '1', ZAP_NUVEM: '1', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]'); } catch (e) { return []; } };
  const guarda = () => { const r = db.prepare("SELECT k, v FROM kv WHERE k LIKE 'fcre\\_%' ESCAPE '\\' AND k NOT LIKE 'fcre\\_p%' ESCAPE '\\'").get(); return r ? Object.assign(JSON.parse(r.v), { k: r.k }) : null; };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  return { env, db, KVM, reg, guarda, cnt }; }
const limpa = () => { G.msgs = []; G.enviadas = []; G.pedidos = []; G.etq = 200; globalThis.__F1 = undefined; globalThis.__FC = undefined; };
const boasVindas = () => G.enviadas.filter(b => /j[áa] estou vendo aqui/.test(b)).length;
const CPF = '11144477735';   // inventado, só com o dígito verificador certo
const SID = '50e4da12-0000-0000-0000-000000000866', CONV = '0123456789abcdef01238660';
const ev = (fone, txt, x) => Object.assign({ type: 'message_received', author: { type: 'usuario' }, chatId: fone, sessionId: SID, conversationId: CONV, contactName: 'Teste', message: { type: 'text', mensagem: txt }, raw_message: { from: fone, content: txt } }, x || {});
const iso = (ag, min) => new Date(ag - min * MIN).toISOString();
const m = (autor, t, quando) => ({ _id: 'm' + Math.random().toString(36).slice(2, 8), autor, createdAt: quando, mensagem: { type: 'text', mensagem: t } });

// ---------- (1) CPF guardado: garantia da consulta ----------
{ limpa(); const F = '5511900008661'; const w = mundo(); await w.env.KV.put('cpf_f_' + F.slice(-11), CPF); const rec = [];
  globalThis.__F1 = async (env, x) => { rec.push({ fonte: x.fonte, cpf: x.cpf, fcRe: x.fcRe, g: w.guarda() }); return true; };
  await W.trata(w.env, ev(F, 'Clique Aqui'));
  T('A01 cliente que volta com o CPF guardado: a consulta roda pela nuvem', rec.length === 1 && rec[0].fonte === 'New Corban' && rec[0].cpf === CPF, rec);
  T('A02 a mensagem fica guardada ANTES da consulta (garantia do corte de 30 s), com a marca g866', !!(rec[0] && rec[0].g && rec[0].g.n === 1 && rec[0].g.ev && rec[0].g.ev.g866 === 1 && rec[0].g.ev.conversationId === CONV && rec[0].g.ev.message.mensagem === 'Clique Aqui'), rec[0]);
  T('A03 a consulta terminou → a guarda some', !w.guarda(), w.guarda());
  T('A04 as boas-vindas saíram 1 vez', boasVindas() === 1, G.enviadas);
  T('A05 contador b866_guarda', w.cnt('b866_guarda') === 1 && w.cnt('b866_volta') === 0); }
{ limpa(); const F = '5511900008662'; const w = mundo(); await w.env.KV.put('cpf_f_' + F.slice(-11), CPF); const rec = [];
  globalThis.__F1 = (env, x) => { rec.push({ fonte: x.fonte, cpf: x.cpf, fcRe: x.fcRe, g: w.guarda() }); return new Promise(() => {}); };   // a consulta é CORTADA: nunca termina
  await Promise.race([W.trata(w.env, ev(F, 'Clique Aqui')), dorme(8500)]);
  const g1 = w.guarda(); T('A06 consulta cortada no meio → a guarda continua lá', rec.length === 1 && !!g1 && g1.n === 1 && g1.k === 'fcre_' + F, { rec, g1 });
  T('A07 cortada → o estado da conversa não foi gravado (como no ar)', !w.KVM.get('est:' + F), w.KVM.get('est:' + F));
  // 2 min depois o relógio olha a conversa: só o bot do Zap e as boas-vindas da nuvem → refaz
  const ag = Date.now(); g1.t = ag - 2 * MIN; w.db.prepare('UPDATE kv SET v = ? WHERE k = ?').run(JSON.stringify({ t: g1.t, n: g1.n, ev: g1.ev }), g1.k);
  G.msgs = [m('usuario', 'Clique Aqui', iso(ag, 2.4)), m('bot', 'Olá! Bem-vindo de volta 😊 Fico feliz que você voltou a falar com a gente.', iso(ag, 2.2)), m('bot', 'Boa noite! Tudo bem? 😊 Aqui é da *Dinseguro*.\n\nRecebi sua mensagem e já estou vendo aqui pra você, só um instante 🙏\u2063', iso(ag, 2.1))];
  globalThis.__F1 = async (env, x) => { rec.push({ fonte: x.fonte, cpf: x.cpf, fcRe: x.fcRe, g: w.guarda() }); return true; };
  await W.fcReConfere(w.env);
  T('A08 o relógio refaz a consulta com o MESMO CPF guardado (volta 1)', rec.length === 2 && rec[1].fonte === 'New Corban' && rec[1].cpf === CPF && rec[1].fcRe === 1, rec);
  T('A09 a volta também fica guardada (n = 2) até terminar', !!(rec[1] && rec[1].g && rec[1].g.n === 2), rec[1]);
  T('A10 na volta as boas-vindas NÃO saem de novo', boasVindas() === 1, G.enviadas);
  T('A11 a volta fica no registro', w.reg('f2').some(l => /B866: a consulta pelo CPF guardado foi cortada/.test(l)), w.reg('f2'));
  T('A12 terminou → a guarda some e o estado fica gravado', !w.guarda() && /"acolheu"/.test(String(w.KVM.get('est:' + F) || '')), { g: w.guarda(), e: w.KVM.get('est:' + F) });
  T('A13 contadores', w.cnt('b866_guarda') === 1 && w.cnt('b866_volta') === 1, [w.cnt('b866_guarda'), w.cnt('b866_volta')]); }
{ limpa(); const F = '5511900008663'; const w = mundo(); await w.env.KV.put('cpf_f_' + F.slice(-11), CPF); const rec = [];
  globalThis.__F1 = (env, x) => { rec.push({ fcRe: x.fcRe }); return new Promise(() => {}); };
  await Promise.race([W.trata(w.env, ev(F, 'Clique Aqui')), dorme(8500)]); const g1 = w.guarda();
  // a resposta de verdade JÁ saiu na conversa (com a marca da nuvem) → o relógio não consulta de novo
  const ag = Date.now(); w.db.prepare('UPDATE kv SET v = ? WHERE k = ?').run(JSON.stringify({ t: ag - 2 * MIN, n: 1, ev: g1 && g1.ev }), 'fcre_' + F);
  G.msgs = [m('usuario', 'Clique Aqui', iso(ag, 2.4)), m('bot', 'Obrigado por mandar 🙏 Já consultei aqui com calma. No momento o seu benefício está sem margem disponível.\u2063', iso(ag, 1.5))];
  globalThis.__F1 = async (env, x) => { rec.push({ fcRe: x.fcRe }); return true; };
  await W.fcReConfere(w.env);
  T('A14 a resposta já está na conversa → o relógio NÃO consulta de novo', rec.length === 1 && !w.guarda(), { rec, g: w.guarda() }); }
{ limpa(); const F = '5511900008664'; const w = mundo({ B866: '0' }); await w.env.KV.put('cpf_f_' + F.slice(-11), CPF); const rec = [];
  globalThis.__F1 = async (env, x) => { rec.push({ fonte: x.fonte, g: w.guarda() }); return true; };
  await W.trata(w.env, ev(F, 'Clique Aqui'));
  T('A15 B866 = 0: CPF guardado fica sem guarda, como antes', rec.length === 1 && rec[0].fonte === 'New Corban' && !rec[0].g && w.cnt('b866_guarda') === 0, rec); }
{ limpa(); const F = '5511900008665'; const w = mundo(); const rec = [];
  globalThis.__F1 = async (env, x) => { rec.push({ fonte: x.fonte, cpf: x.cpf, g: w.guarda() }); return true; };
  await W.trata(w.env, ev(F, CPF));
  T('A16 CPF DIGITADO continua com a guarda de sempre (B598), sem a marca g866', rec.length === 1 && rec[0].fonte === 'informado' && !!rec[0].g && rec[0].g.n === 1 && !rec[0].g.ev.g866 && !w.guarda() && w.cnt('b866_guarda') === 0, rec); }
{ limpa(); const F = '5511900008666'; const w = mundo(); await w.env.KV.put('cpf_f_' + F.slice(-11), CPF); const rec = [];
  globalThis.__F1 = async (env, x) => { rec.push({ fonte: x.fonte, fcRe: x.fcRe, g: w.guarda() }); return true; };
  await W.trata(w.env, ev(F, 'Clique Aqui', { fcRe: 2, g866: 1 }));
  T('A17 2ª volta do relógio: consulta, mas não guarda mais (no máximo 2 voltas)', rec.length === 1 && rec[0].fcRe === 2 && !rec[0].g && boasVindas() === 0, { rec, env: G.enviadas }); }
{ limpa(); const F = '5511900008668'; const w = mundo(); await w.env.KV.put('cpf_f_' + F.slice(-11), CPF); const rec = []; const ag = Date.now();
  // volta SEM a marca da guarda do CPF guardado e com o 'Bem-vindo de volta' do bot do Zap na conversa → segue a regra de sempre (conversa que era do Chrome → agente), não consulta
  G.msgs = [m('usuario', 'Clique Aqui', iso(ag, 2.4)), m('bot', 'Olá! Bem-vindo de volta 😊 Fico feliz que você voltou a falar com a gente.', iso(ag, 2.2))];
  globalThis.__F1 = async (env, x) => { rec.push({ fonte: x.fonte, fcRe: x.fcRe }); return true; };
  await W.trata(w.env, ev(F, 'Clique Aqui', { fcRe: 1 }));
  T('A19 volta sem a marca g866: a regra da conversa do Chrome continua igual (não consulta)', rec.length === 0, rec);
  limpa(); G.msgs = [m('usuario', 'Clique Aqui', iso(ag, 2.4)), m('bot', 'Olá! Bem-vindo de volta 😊 Fico feliz que você voltou a falar com a gente.', iso(ag, 2.2))]; const w2 = mundo({ B866: '0' }); await w2.env.KV.put('cpf_f_' + F.slice(-11), CPF); const rec2 = [];
  globalThis.__F1 = async (env, x) => { rec2.push({ fonte: x.fonte, fcRe: x.fcRe }); return true; };
  await W.trata(w2.env, ev(F, 'Clique Aqui', { fcRe: 1, g866: 1 }));
  T('A20 B866 = 0: a marca g866 não vale nada', rec2.length === 0, rec2); }
{ limpa(); const F = '5511900008667'; const w = mundo(); await w.env.KV.put('cpf_f_' + F.slice(-11), CPF); const rec = [];
  globalThis.__F1 = async (env, x) => { rec.push({ fonte: x.fonte, g: w.guarda() }); return true; };
  await W.trata(w.env, ev(F, 'Clique Aqui', { sessionId: 'bm:ABCDEFGHIJ1234567890', conversationId: 'bm:ABCDEFGHIJ1234567890' })).catch(() => {});
  T('A18 Botmaker fica de fora (sem guarda nova)', !rec.some(r => r.fonte === 'New Corban' && r.g) && w.cnt('b866_guarda') === 0, rec); }

// ---------- (3) varredura do bot: não pede CPF a LOAS já encerrado ----------
async function varre(F, marcado, envX) { limpa(); const w = mundo(envX); const ag = Date.now();
  await W.bot5Marca(w.env, F, { conversationId: 'c866', sessionId: 'dep6', chatId: F });
  if (marcado) await w.env.KV.put('loas_' + F, String(ag - 16 * MIN));
  G.msgs = [m('bot', 'Você possui margem de empréstimo disponível ou está sem margem para um novo empréstimo?', iso(ag, 6)), m('usuario', '2', iso(ag, 5)), m('bot', 'Olá! 👋\nInfelizmente, no momento *não há margem disponível* para liberar seu empréstimo. 😔', iso(ag, 5))];
  w.db.prepare('UPDATE bot5 SET t = ? WHERE fone = ?').run(ag - 4 * MIN, F); await W.bot5Varre(w.env);
  return { w, pediu: G.enviadas.filter(b => /CPF/.test(b)).length, feito: (w.db.prepare('SELECT feito FROM bot5 WHERE fone = ?').get(F) || {}).feito }; }
{ const r = await varre('5511900008671', true); T('C01 telefone marcado como LOAS sem margem → a varredura NÃO pede o CPF', r.pediu === 0 && r.feito === 2, { p: r.pediu, f: r.feito, e: G.enviadas });
  T('C02 fica no registro e no contador', r.w.reg('bot5').some(l => /pulado p9 LOAS/.test(l)) && r.w.cnt('b866_loas') === 1, r.w.reg('bot5')); }
{ const r = await varre('5511900008672', false); T('C03 telefone sem a marca → pede o CPF como sempre', r.pediu === 1 && r.feito === 1 && r.w.cnt('b866_loas') === 0, { p: r.pediu, f: r.feito }); }
{ const r = await varre('5511900008673', true, { B866: '0' }); T('C04 B866 = 0: volta a pedir', r.pediu === 1 && r.feito === 1, { p: r.pediu, f: r.feito }); }
{ const r = await varre('5511900008674', true, { LOAS_TRAVA: '0' }); T('C05 LOAS_TRAVA = 0 (trava do B510 desligada): pede', r.pediu === 1, { p: r.pediu }); }

// ---------- (4) registro da assinatura ----------
async function assina(F, http, envX) { limpa(); G.etq = http; const w = mundo(envX); const P = { st: 'feito', fone: F, fEnvio: F, sid: SID, conv: CONV, nome: 'Teste', cpf: CPF, banco: 'FACTA', proposta: '120000866', lib: '1.000,00' };
  w.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(F, 'feito', Date.now(), JSON.stringify(P)); let r = null; try { r = await W.f2Assina(w.env, P, 'in_progress'); } catch (e) { r = 'EXC ' + e.message; }
  return { r, l: w.reg('f2').filter(x => /ASSINOU \(/.test(x)) }; }
{ const a = await assina('5511900008681', 200); T('D01 a API respondeu ok → o registro diz "etiqueta 01 D ok"', a.l.length === 1 && /etiqueta 01 D ok ·/.test(a.l[0]), a); }
{ const a = await assina('5511900008682', 500); T('D02 a API recusou → o registro diz "não" com o motivo (não "undefined")', a.l.length === 1 && /etiqueta 01 D não \(500/.test(a.l[0]) && !/undefined/.test(a.l[0]), a); }
{ const a = await assina('5511900008683', 200, { B866: '0' }); T('D03 B866 = 0: texto de antes', a.l.length === 1 && /etiqueta 01 D não \(undefined\)/.test(a.l[0]), a); }

// ---------- (2) LOAS sem margem: a marca só depois do envio (cenários em paralelo: cada um espera os 6 s de verdade) ----------
const LOAS = { nome: 'TESTE LOAS DA SILVA', especie: '87', margem: 0, ddb: '01/01/2015', idade: '70', situacao: 'ATIVO', contratos: [], beneficio: '1234567890' };
async function loas(F, modo, envX, antes) { const w = mundo(envX); const Ls = [], env9 = []; if (antes) await antes(w);
  const x = { cpf: CPF, fone: F, fEnvio: F, sid: SID, conv: '', nome: 'Teste', fonte: 'informado', fcRe: modo.fcRe || 0, ag: Date.now(), E: {}, L: async s => { Ls.push(String(s)); },
    manda: (t, o) => { env9.push(String(o)); if (modo.corta && /\(1\/2\)/.test(String(o))) return new Promise(() => {}); return Promise.resolve(modo.falha ? false : true); } };
  let r = 'cortada'; try { r = await Promise.race([W.f1Roda(w.env, x), dorme(modo.corta ? 11000 : 60000).then(() => 'cortada')]); } catch (e) { r = 'EXC ' + e.message; }
  return { w, r, Ls, env9, marca: w.KVM.get('loas_' + F) || '' }; }
limpa(); globalThis.__FC = LOAS;
const [b1, b2, b3, b5] = await Promise.all([loas('5511900008691', {}), loas('5511900008692', { corta: 1 }), loas('5511900008693', { corta: 1 }, { B866: '0' }), loas('5511900008695', { falha: 1 })]);
T('B01 LOAS sem margem, desfecho enviado → telefone marcado (B510)', b1.r === true && !!b1.marca && b1.env9.some(o => /loas_sem \(1\/2\)/.test(o)) && b1.env9.some(o => /loas_sem \(2\/2\)/.test(o)), { r: b1.r, m: b1.marca, e: b1.env9, L: b1.Ls });
T('B02 passada CORTADA antes do envio → telefone NÃO fica marcado', b2.r === 'cortada' && !b2.marca && b2.Ls.some(s => /loas_sem/.test(s)), { r: b2.r, m: b2.marca, L: b2.Ls });
T('B03 B866 = 0: cortada antes do envio → marcado mesmo assim (como antes)', b3.r === 'cortada' && !!b3.marca, { r: b3.r, m: b3.marca });
T('B05 o envio falhou → não marca', b5.r === false && !b5.marca, { r: b5.r, m: b5.marca, e: b5.env9 });
// a volta do relógio depois da passada cortada: consulta de novo e MANDA o desfecho (antes era recusada por "já teve o desfecho")
const [b4, b6, b7] = await Promise.all([
  loas('5511900008692', { fcRe: 1 }, undefined, async w => { for (const [k, v] of b2.w.KVM) await w.env.KV.put(k, v); }),
  loas('5511900008691', { fcRe: 0 }, undefined, async w => { for (const [k, v] of b1.w.KVM) await w.env.KV.put(k, v); }),
  loas('5511900008693', { fcRe: 1 }, { B866: '0' }, async w => { for (const [k, v] of b3.w.KVM) await w.env.KV.put(k, v); })]);
T('B04 volta do relógio depois do corte → consulta e manda o desfecho; aí marca', b4.r === true && b4.env9.some(o => /loas_sem \(1\/2\)/.test(o)) && !!b4.marca && !b4.Ls.some(s => /LOAS já encerrado/.test(s)), { r: b4.r, e: b4.env9, L: b4.Ls });
T('B06 telefone que JÁ recebeu o desfecho manda outro CPF → não consulta (B510 continua valendo)', b6.r === true && b6.Ls.some(s => /LOAS já encerrado/.test(s)) && !b6.env9.length, { r: b6.r, L: b6.Ls, e: b6.env9 });
T('B07 B866 = 0: a volta depois do corte é recusada (o defeito de antes)', b7.Ls.some(s => /LOAS já encerrado/.test(s)) && !b7.env9.length, { L: b7.Ls, e: b7.env9 });
console.log('teste_b866: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
