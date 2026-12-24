// Teste SEM ENVIO da B912 (plantão do engenheiro 24/12, rodada das 16:53). uso: node --no-warnings nuvem/teste_b912.mjs  (W8SRC=outra cópia). Dados inventados.
// O zelador não fecha conversa que tem pendência NOSSA anotada (nota de gente/agente com PENDENTE, "STEFANY:" ou "PROMESSA EM ABERTO"),
// escrita depois da última mensagem do cliente e da nossa, há menos de 12 h. Mesma regra da ZJ_PEND (B488), que só valia na janela de 24 h.
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zelUm };\n';
const n1 = src.length; src = src.replace('const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;', 'const ag = Date.now(), hh = 15; if (hh < 8 || hh >= 21) return 0;'); if (src.length === n1) throw new Error('não achei o começo da zelUm');   // o teste roda a qualquer hora: para o zelador são sempre 15h
const tmp = '/tmp/worker_b912_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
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
async function roda({ msgs, env, S0 } = {}) { G.ped = []; G.msgs = msgs; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: [I01], createdAt: new Date(Date.now() - 16 * MIN).toISOString(), pushName: 'Teste' };
  const w = mundo(env, S0); await W.zelUm(w.env, { fone: F, sid: 'sid1', v: JSON.stringify(S0 || {}) });
  return Object.assign(w, { tentouFechar: G.ped.some(u => /conversa\/encerrar/.test(u)), linha: /NÃO fechei: pendência nossa anotada/.test(w.reg('zel')) }); }
const N1 = '🧑‍💻 AGENTE NUVEM 16:52 — CONVERSA REABERTA PARA CUMPRIR PROMESSA. Pedi a consulta do CPF. PROMESSA EM ABERTO: responder ainda hoje, até as 21h.';
const N2 = '🧑‍💻 AGENTE NUVEM 16:54 — PASSAGEM: a consulta ainda não trouxe resultado. STEFANY: PENDENTE — a cliente espera resposta HOJE. NÃO fechar antes da resposta.';
{ const M1 = [nota('PEDIDO À NUVEM: CONSULTAR CPF 11144477735', 15), nota(N1, 14), nota(N2, 11)]; let w = await roda({ msgs: M1 });
  T('A01 caso real: conversa reaberta só com notas de pendência, contato com 01 I → NÃO fecha', !w.tentouFechar, G.ped);
  T('A02 … registro no log:zel com a hora da nota', /5912 NÃO fechei: pendência nossa anotada na conversa \(nota das \d\d:\d\d\) → fica aberta; a nota vale 12 h \(B912\)/.test(w.reg('zel')), w.reg('zel'));
  T('A03 … contador b912_pend e marca da nota no estado do zelador', w.cnt('b912_pend') === 1 && +(w.S() || {}).p912 > 0, w.S());
  T('A04 … não mexeu em card nem escreveu nota', !G.ped.some(u => /crm\/cards|\/comment/.test(u)), G.ped);
  const S1 = w.S(); w = await roda({ msgs: M1, S0: S1 });
  T('A05 volta seguinte com a MESMA nota: continua aberta e não repete a linha nem o contador', !w.tentouFechar && !w.linha && w.cnt('b912_pend') === 0, { z: w.reg('zel'), c: w.cnt('b912_pend') });
  w = await roda({ msgs: M1.concat([nota(N2 + ' Reforço: continua sem resposta.', 2)]), S0: S1 }); T('A05b nota de pendência NOVA: continua aberta e registra de novo (1 linha por nota)', !w.tentouFechar && w.linha && w.cnt('b912_pend') === 1, w.reg('zel'));
  w = await roda({ msgs: [nota(N1, 14), nota(N2, 11)], env: { B912: '0' } }); T('A06 B912 = 0: fecha como era', w.tentouFechar && !w.linha, G.ped);
  w = await roda({ msgs: [nota('🧑‍💻 AGENTE NUVEM 16:30 — SEM ENVIO: cliente já recebeu o sem margem; nada a fazer.', 14)] }); T('A07 nota sem pendência: fecha como sempre', w.tentouFechar && !w.linha, G.ped);
  w = await roda({ msgs: [nota(N1, 13 * 60), nota(N2, 12 * 60 + 5)] }); T('A08 nota de pendência com mais de 12 h: fecha como sempre', w.tentouFechar && !w.linha, G.ped);
  w = await roda({ msgs: [nota('☁️ NUVEM 16:40 — documento PENDENTE no banco; STEFANY: ver o resumo', 12)] }); T('A09 nota da própria NUVEM não conta: fecha', w.tentouFechar && !w.linha, G.ped);
  w = await roda({ msgs: [nota('🧑‍💻 AGENTE NUVEM — proposta PENDENTE FORMALIZAÇÃO no banco, cliente avisado.', 12)] }); T('A10 "PENDENTE FORMALIZAÇÃO" é situação do banco, não pendência nossa: fecha', w.tentouFechar && !w.linha, G.ped);
  w = await roda({ msgs: [nota(N1, 14)] }); T('A11 só "PROMESSA EM ABERTO": não fecha', !w.tentouFechar && w.linha, w.reg('zel'));
  w = await roda({ msgs: [nota('🧑‍💻 AGENTE NUVEM — PENDENTE, PRECISA DO COMPUTADOR. STEFANY: anexar hoje o documento.', 20)] }); T('A12 "PENDENTE" + "STEFANY:" (formato da B488): não fecha', !w.tentouFechar && w.linha, w.reg('zel'));
  w = await roda({ msgs: [nota(N2, 90), m('atendente', 'Olhei tudo com calma: hoje não há margem disponível e nenhuma outra opção coube. Fico à disposição 🙏', 70)] }); T('A13 a nota é ANTERIOR à nossa resposta ao cliente (pendência já respondida): fecha como sempre', w.tentouFechar && !w.linha, { p: G.ped, z: w.reg('zel') });
  w = await roda({ msgs: [m('atendente', 'Hoje a sua margem está toda usada.', 100), nota(N2, 80)] }); T('A14 nossa mensagem ANTES e a nota de pendência DEPOIS: não fecha', !w.tentouFechar && w.linha, { p: G.ped, z: w.reg('zel') }); }
console.log('teste_b912: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
