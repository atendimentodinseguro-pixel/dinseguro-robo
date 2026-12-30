// Teste do B1350 — CPF com ponto antes dos dois últimos números também vale para a conferência 'o CPF já veio e nada saiu' (B623).
// uso: TZ=UTC node --no-warnings nuvem/teste_b1350.mjs · código REAL da nuvem, banco e internet de mentira, dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1350_teste.mjs', SRC.replace('export default {', 'const WORKER1350 = {') + '\nexport { bot5Marca, bot5Varre };\n');
const W = await import('/tmp/worker_b1350_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const F = '5515990000001', CHAT = '551590000001', MIN = 60000;
const CPF1 = '11144477735', CPF2 = '52998224725';   // CPFs de exemplo (inventados, só com dígito verificador certo)

function mundo(envX) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const KVM = new Map();   // cada cenário com o seu KV (o registro log:* fica aqui)
  const env = Object.assign({ ZR_API_KEY: 'k', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const S = { msgs: [], enviadas: [], pedidos: [] };
  globalThis.fetch = async (url, o) => { const u = String(url); S.pedidos.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: S.msgs }), { status: 200 });
    if (/whatsapp\/message/.test(u)) { S.enviadas.push(JSON.parse(o.body)); return new Response('{}', { status: 200 }); }
    return new Response('{}', { status: 200 }); };
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]'); } catch (e) { return []; } };
  const n623 = () => reg('f2').filter(l => /B623: o CPF já veio/.test(l)).length;
  const n840 = () => reg('f2').filter(l => / B840: /.test(l)).length;
  const linha = () => db.prepare('SELECT * FROM bot5 WHERE fone = ?').get(F) || null;
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const marca = () => { const r = db.prepare("SELECT v, exp FROM kv WHERE k = ?").get('b623n_' + F); return r ? Object.assign(JSON.parse(r.v), { exp: r.exp }) : null; };
  const falhas = () => db.prepare('SELECT linha FROM falhas').all().map(x => x.linha);
  // 1 volta da varredura: a marca do cliente fica com 4 min (como se a última mensagem/consulta fosse de 4 min atrás)
  const volta = async () => { db.prepare('UPDATE bot5 SET t = ? WHERE fone = ?').run(Date.now() - 4 * MIN, F); return W.bot5Varre(env); };
  const entra = async () => W.bot5Marca(env, F, { conversationId: 'c1', sessionId: 'dep6', chatId: CHAT });   // mensagem de verdade do cliente
  return { env, db, S, reg, n623, n840, linha, cnt, marca, falhas, volta, entra };
}
const ag = Date.now(), iso = m => new Date(ag - m * MIN).toISOString();
const m = (id, autor, min, t) => ({ _id: id, autor, createdAt: iso(min), mensagem: { type: 'text', mensagem: t } });
// conversa do caso real: CPF → bot do Zap pede extrato → "Recebi!" da nuvem → cliente "Ok" → bot encerra o fluxo. A resposta saiu em OUTRA conversa.
const conversa = (cpf, idCpf) => [m('a1', 'bot', 12, 'Para continuarmos preciso que você me informe o seu CPF.'), m(idCpf || 'a2', 'usuario', 11, cpf || CPF1), m('a3', 'bot', 11, 'Por favor, entre no aplicativo Meu INSS e tire seu extrato de empréstimo agora.'), m('a4', 'bot', 11, 'Recebi! 😊 Já estou vendo quanto o seu benefício libera. Em instantes te mando o valor certinho.\u2063'), m('a5', 'usuario', 10, 'Ok'), m('a6', 'bot', 10, 'Escolha uma opção válida!'), m('a7', 'usuario', 9, '2'), m('a8', 'bot', 9, 'Seguimos à disposição para futuras negociações.')];

const PT = '111.444.777.35', PEDE = x => /me manda o seu CPF|me envie por favor/.test(String(x.message || ''));
async function roda(msgs, env) { const M = mundo(env); M.S.msgs = msgs; await M.entra(); await M.volta(); return { n: M.n623(), c: M.cnt('b1350_cpf'), pede: M.S.enviadas.filter(PEDE).length, bot5: M.reg('bot5') }; }
let r = await roda(conversa(PT), { B1350: '0' }); T('0. B1350 = 0: o CPF com ponto não é visto (o defeito)', r.n === 0, r);
r = await roda(conversa(PT)); T('1. CPF com ponto no fim → consulta de novo', r.n === 1 && r.c === 1 && r.pede === 0, r);
r = await roda(conversa()); T('2. CPF só com números: como antes, sem contar', r.n === 1 && r.c === 0, r);
r = await roda(conversa('111.444.777-35')); T('3. CPF com traço: como antes, sem contar', r.n === 1 && r.c === 0, r);
r = await roda(conversa('111.444.777.36')); T('4. número com ponto que não fecha a conta do CPF não vale', r.n === 0 && r.c === 0, r);
const so = c => [m('a1', 'bot', 12, 'Escolha uma opção'), m('a2', 'usuario', 11, c), m('a3', 'bot', 11, 'Escolha uma opção válida!')];
r = await roda(so(PT)); T('5. a última mensagem é o CPF com ponto → não pede o CPF', r.pede === 0 && r.bot5.some(l => /pulado p5/.test(l)), r);
r = await roda(so('111.444.777-35')); T('6. igual ao CPF com traço', r.pede === 0 && r.bot5.some(l => /pulado p5/.test(l)), r);
const ex = conversa(PT).concat([m('b1', 'usuario', 8, 'https://exemplo.invalid/extrato.pdf'), m('b2', 'bot', 8, 'As suas informações serão analisadas pelo nosso sistema')]);
r = await roda(ex); T('7. o caso real: CPF com ponto e depois o extrato → consulta', r.n === 1, r);
console.log('teste_b1350: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
