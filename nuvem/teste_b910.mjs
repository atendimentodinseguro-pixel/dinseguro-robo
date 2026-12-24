// Teste da B910 (engenheiro da nuvem 24/12, falha 4112): alarme falso da B829 quando o cliente mandou a página 'finalizado' do banco
// uso: TZ=UTC node --no-warnings nuvem/teste_b910.mjs   (mundo de mentira copiado do teste_eng2312r)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 30, 0);   // 11:30 em Brasília
let AGORA = T0; const MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b910_teste.mjs', SRC.replace('export default {', 'const WORKER829 = {') + '\nexport { agRelogio, agTxt, agTxt0, desac829, B829_TX, B829_TXENC, B829_LEMB, CAD_PADRAO, MARCA, b829Fp, aumEtq };\n');
const W = await import('/tmp/worker_b910_teste.mjs');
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
const REAL = 'Muito bem, Fulana! 👏 Esse endereço que a senhora mandou é da página de *finalizado*, é um ótimo sinal.\n\nJá pedi pra conferir no banco se a sua foto entrou, e te conto por aqui. Por enquanto não precisa abrir o link de novo 😊\n\nSó me diz uma coisa: apareceu *um* empréstimo ou *dois* pra confirmar?';
let r; const L = f => [msg('usuario', 4, 'x'), msg('atendente', 2, f)];
r = await roda(L(REAL)); T('caso real: não acusa, não chama o agente', limpo(r), r.m);
T('caso real: nenhuma linha B829', !/B829: o agente falhou/.test(r.M.reg()));
r = await roda(L(REAL), { B910: '0' }); T('B910 = 0: acusa como antes', grave(r), r.m);
r = await roda(L(REAL), { B880: '0' }); T('B880 = 0 desliga junto', grave(r), r.m);
for (const f of ['Apareceu a tela de "finalizado"? Que bom! Não precisa clicar no link novamente.', 'Essa é a página finalizado do banco. Não precisa abrir o link outra vez.']) { r = await roda(L(f)); T('não acusa: ' + f.slice(0, 50), limpo(r), r.m); }
for (const f of ['Não apareceu a página de finalizado? Não precisa abrir o link de novo.', 'Ainda não chegou na tela de finalizado. Não precisa abrir o link de novo.', 'É a página de finalizado. Não precisa abrir o link.', 'É a página de finalizado. Não abra o link de novo.', 'É a página de finalizado, mas não compensa, melhor deixar como está. Não precisa abrir o link de novo.', 'Fica tranquila, não precisa abrir o link de novo.', 'Atendimento finalizado. Não precisa abrir o link de novo.']) { r = await roda(L(f)); T('continua grave: ' + f.slice(0, 60), grave(r), r.m); }
console.log('teste_b910: ' + ok + ' certos, ' + er + ' errados'); process.exit(er ? 1 : 0);
