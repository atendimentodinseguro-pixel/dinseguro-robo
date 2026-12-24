// Teste da B880 (plantão 24/12, falha 3981): alarme falso da B829 quando o agente CONFIRMA a assinatura
// ("deu certo… a sua assinatura já entrou no banco. Não precisa abrir o link de novo") e registro falso "etiqueta 05 D não".
// uso: TZ=UTC node --no-warnings nuvem/teste_b880.mjs   (mundo de mentira copiado do teste_eng2312r)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 30, 0);   // 11:30 em Brasília
let AGORA = T0; const MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b880_teste.mjs', SRC.replace('export default {', 'const WORKER829 = {') + '\nexport { agRelogio, agTxt, agTxt0, desac829, B829_TX, B829_TXENC, B829_LEMB, CAD_PADRAO, MARCA, b829Fp, aumEtq };\n');
const W = await import('/tmp/worker_b880_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const FONE = '5511970008290', CONV = 'aaaaaaaaaaaaaaaaaaaa8290';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");

const msg = (autor, minAtras, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(AGORA - minAtras * MIN).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
const NOTA = (h, tx, ped) => '🧑‍💻 AGENTE NUVEM ' + h + ' — ' + tx + (ped ? '\nPEDIDO À NUVEM: ' + ped : '');
function mundo(o = {}) { AGORA = o.t || T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste829/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { ms: [], ag: [], zap: [], notas: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: CONV, isFechado: false, pushName: 'Cliente Teste' }] }); if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: S.ms }); if (m === 'POST') { if (/comment/.test(u)) S.notas.push(String(b.text || '')); else if (b.message !== undefined) S.zap.push(String(b.message || '')); return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) return R({ data: [], meta: {} });
    return R({}); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:fire', 'log:f2', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const marca = () => { try { return JSON.parse(kv('b829_' + FONE) || 'null'); } catch (e) { return null; } };
  const chamado = (minAtras) => { try { db.exec('CREATE TABLE IF NOT EXISTS ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER DEFAULT 0, livre INTEGER DEFAULT 0)'); } catch (e) {} db.prepare('INSERT OR REPLACE INTO ag (fone, t, conv, visto, livre) VALUES (?, ?, ?, COALESCE((SELECT visto FROM ag WHERE fone = ?), 0), ?)').run(FONE, AGORA - minAtras * MIN, CONV, FONE, AGORA); };
  const encerrou = () => !!kv('enc:' + FONE);
  const falhas = () => { try { return db.prepare("SELECT COUNT(*) AS n FROM falhas WHERE linha LIKE '%B829%'").get().n; } catch (e) { return -1; } };
  return { env, S, KVM, kv, cnt, reg, marca, chamado, encerrou, falhas };
}
const passa = async (M, min) => { AGORA += (min || 1) * MIN; return W.agRelogio(M.env); };
const B829ag = M => M.S.ag.filter(t => /B829 — RETOME A VENDA|B829: não encerro/.test(t));



const roda = async (ms, env) => { const M = mundo(env ? { env } : undefined); M.chamado(3); M.S.ms = ms; await W.agRelogio(M.env); return { M, m: M.marca(), n: B829ag(M).length, f: M.falhas() }; };
const limpo = r => !r.m && r.n === 0 && r.f <= 0; const grave = r => r.m && r.m.g === 2 && r.n === 1;
const REAL = 'Parabéns, Fulano, deu certo! 🎉 Conferi aqui e a sua assinatura já entrou no banco. Não precisa abrir o link de novo. Já te mando aqui os próximos passos 💙';
let r;
// ───── 1. o caso real (falha 3981) pela rota inteira: relógio do agente lê a conversa ─────
r = await roda([msg('usuario', 4, 'Foi concluido'), msg('atendente', 2, REAL)]); T('caso real: não acusa, não chama o agente', limpo(r), r.m);
T('caso real: nenhuma linha B829 no registro', !/B829: o agente falhou/.test(r.M.reg()), r.M.reg().slice(0, 300));
r = await roda([msg('usuario', 4, 'Foi concluido'), msg('atendente', 2, REAL)], { B880: '0' }); T('B880 = 0: acusa como antes', grave(r), r.m);
T('B880 = 0: a frase acusada é a do link', r.m && /nao precisa abrir o link/.test(r.m.fr), r.m);
r = await roda([msg('usuario', 4, 'Foi concluido'), msg('atendente', 2, REAL)], { B829_FP: '0' }); T('B829_FP = 0 desliga a guarda inteira', grave(r), r.m);
// ───── 2. outras formas de dizer que já assinou ─────
for (const f of ['A proposta já está assinada ✅ Não precisa clicar no link novamente.', 'Sua assinatura foi confirmada, não precisa abrir o link outra vez.', 'O contrato foi assinado. Não precisa abrir esse link de novo.', 'Deu certo, Fulana! Não precisa abrir o link de novo 💙', 'Conferi: a assinatura consta no banco. Não precisa abrir o link de novo.', 'Sua pré-proposta está assinada. Não precisa abrir o link novamente.', 'Já está assinado, não precisa abrir o link de novo.']) { r = await roda([msg('usuario', 4, 'x'), msg('atendente', 2, f)]); T('não acusa: ' + f.slice(0, 60), limpo(r), r.m); }
// ───── 3. o que TEM de continuar grave ─────
for (const f of ['Deu certo! Não precisa abrir o link.', 'Não deu certo a câmera? Então não precisa abrir o link de novo, deixa assim.', 'A sua assinatura ainda não entrou no banco. Não precisa abrir o link de novo.', 'A proposta não foi assinada, mas não precisa abrir o link de novo.', 'Deu certo! Não abra o link de novo.', 'Parabéns pelo benefício! Não precisa abrir o link de novo.', 'Fica tranquila, não precisa abrir o link de novo.', 'A assinatura não consta aqui. Não precisa abrir o link de novo.', 'Deu certo, a assinatura já entrou. Se quiser bloquear, pode bloquear.', 'Deu certo! Mas pensando bem não compensa, melhor deixar como está.', 'Você ainda não assinou. Não precisa abrir o link de novo.', 'O contrato não está assinado. Não precisa abrir o link de novo.', 'Deu certo a selfie, mas a assinatura ainda não entrou. Não precisa abrir o link de novo.', 'Falta só a assinatura. Não precisa abrir o link de novo.']) { r = await roda([msg('usuario', 4, 'x'), msg('atendente', 2, f)]); T('continua grave: ' + f.slice(0, 60), grave(r), r.m); }
// ───── 4. a guarda sozinha: tira SÓ a frase do link, o resto do texto continua lido ─────
const d = (t, env) => W.desac829(W.b829Fp(env || {}, t, 0), 0);
T('guarda: caso real limpo', !d(REAL), d(REAL));
T('guarda: nota do agente não passa por aqui', !!W.desac829(W.b829Fp({}, 'sem contorno. deu certo.', 1), 1));
T('guarda: o resto do texto continua lá', /deu certo! te aviso em breve\./.test(W.b829Fp({}, 'Deu certo! Não precisa abrir o link de novo. Deu certo! Te aviso em breve.', 0)) && !/link/.test(W.b829Fp({}, 'Deu certo! Não precisa abrir o link de novo.', 0)));
// ───── 5. registro da etiqueta do aumento ─────
const A = { fone: '5511970008800', fEnvio: '5511970008800', sid: 'sessao-inventada', conv: CONV, nm: 'Fulano' };
let M = mundo(); T('etiqueta posta → "ok"', (await W.aumEtq(M.env, A, ['e1'])) === 'ok');
M = mundo({ env: { B880: '0' } }); T('B880 = 0 → "não" de antes', (await W.aumEtq(M.env, A, ['e1'])) === 'não');
M = mundo(); const f0 = globalThis.fetch; globalThis.fetch = async (u, op) => /vincular_etiquetas/.test(String(u)) ? new Response('label nao existe', { status: 404 }) : f0(u, op);
r = await W.aumEtq(M.env, A, ['e1']); T('Zap recusou → "não (404 …)"', /^não \(404 /.test(r), r);
globalThis.fetch = async () => { throw new Error('rede caiu'); }; r = await W.aumEtq(M.env, A, ['e1']); T('rede caiu → "não (erro …)"', /^não \(erro /.test(r), r);
M = mundo(); T('Botmaker: sem etiqueta, como antes', (await W.aumEtq(M.env, Object.assign({}, A, { sid: 'bm:abc' }), ['e1'])) === 'bm: sem etiqueta');
console.log(`teste_b880: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
