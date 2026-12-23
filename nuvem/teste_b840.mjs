// Teste do B840 — a B623 (varredura do bot: "o CPF já veio e nada saiu → consulto de novo") não consulta mais o mesmo CPF sem parar
// quando a resposta da nuvem saiu em OUTRA conversa do cliente e a conversa olhada pela varredura continua sem resposta.
// uso: TZ=UTC node --no-warnings nuvem/teste_b840.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b840_teste.mjs', SRC.replace('export default {', 'const WORKER840 = {') + '\nexport { bot5Marca, bot5Varre };\n');
const W = await import('/tmp/worker_b840_teste.mjs');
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

// ---------- 0. o defeito existe com a chave desligada: cada volta consulta de novo ----------
{ const M = mundo({ B840: '0' }); M.S.msgs = conversa(); await M.entra(); for (let i = 0; i < 6; i++) await M.volta();
  T('0. B840 = 0 → como antes: 6 voltas, 6 novas consultas (o laço)', M.n623() === 6, { n: M.n623(), l: M.linha() });
  T('0. B840 = 0 → nenhuma linha B840 nem marca', M.n840() === 0 && !M.marca() && M.cnt('b840_basta') === 0, { m: M.marca() }); }

// ---------- 1. com a chave (padrão): no máximo 2 novas consultas pelo mesmo CPF ----------
{ const M = mundo(); M.S.msgs = conversa(); await M.entra();
  await M.volta(); T('1. 1ª volta: consulta de novo (a B623 continua valendo)', M.n623() === 1 && M.marca() && M.marca().n === 1 && M.marca().id === 'a2', { n: M.n623(), m: M.marca() });
  T('1. a marca da contagem dura 4 h (mais que as 3 h em que o CPF vale para a B623)', M.marca().exp > Date.now() + 3.9 * 3600000 && M.marca().exp < Date.now() + 4.1 * 3600000, M.marca());
  T('1. a consulta entregue pela varredura marca o cliente de novo (é isso que fazia o laço)', M.linha() && M.linha().feito === 0, M.linha());
  await M.volta(); T('1. 2ª volta: consulta de novo', M.n623() === 2 && M.marca().n === 2, { n: M.n623(), m: M.marca() });
  await M.volta(); T('1. 3ª volta: NÃO consulta mais', M.n623() === 2, { n: M.n623() });
  T('1. 3ª volta: 1 linha B840 no registro, contador 1, cliente fora da varredura', M.n840() === 1 && M.cnt('b840_basta') === 1 && M.linha().feito === 2, { n: M.n840(), c: M.cnt('b840_basta'), l: M.linha() });
  for (let i = 0; i < 5; i++) { await M.entra(); await M.volta(); }   // o cliente escreve de novo 5 vezes (sem CPF novo)
  T('1. cliente escreve de novo sem CPF novo: continua sem consultar e sem repetir a linha', M.n623() === 2 && M.n840() === 1 && M.cnt('b840_basta') === 1, { n: M.n623(), b: M.n840(), c: M.cnt('b840_basta') });
  T('1. nada foi mandado ao cliente pela trava (nem pedido de CPF)', !M.S.enviadas.some(x => /me manda o seu CPF|me envie por favor o seu \*CPF\*/.test(String(x.message || ''))), M.S.enviadas.map(x => String(x.message).slice(0, 60)));
  T('1. a linha B840 não vira falha', !M.falhas().some(l => /B840/.test(l)), M.falhas());
  T('1. motivo do pulo no registro da varredura', M.reg('bot5').some(l => /pulado p6 B840/.test(l)), M.reg('bot5').slice(-3));
  T('1. a marca dura 4 h', M.marca().exp > Date.now() + 3.9 * 3600000 && M.marca().exp < Date.now() + 4.1 * 3600000, M.marca()); }

// ---------- 2. CPF novo (outra mensagem do cliente) volta a valer ----------
{ const M = mundo(); M.S.msgs = conversa(); await M.entra(); for (let i = 0; i < 4; i++) await M.volta();
  T('2. antes: travado em 2', M.n623() === 2 && M.n840() === 1, { n: M.n623() });
  M.S.msgs = conversa().concat([m('b1', 'usuario', 5, CPF2), m('b2', 'bot', 5, 'Escolha uma opção válida!'), m('b3', 'usuario', 4.5, 'oi'), m('b4', 'bot', 4.5, 'Escolha uma opção válida!')]); await M.entra();
  await M.volta(); T('2. CPF novo → consulta de novo (contagem recomeça)', M.n623() === 3 && M.marca().id === 'b1' && M.marca().n === 1, { n: M.n623(), m: M.marca() });
  await M.volta(); await M.volta(); await M.volta(); T('2. e trava de novo em 2 pelo CPF novo', M.n623() === 4 && M.n840() === 2, { n: M.n623(), b: M.n840() }); }

// ---------- 3. a resposta apareceu na conversa → como sempre (p6), sem contar ----------
{ const M = mundo(); M.S.msgs = conversa().concat([m('c1', 'bot', 8, 'Olá! Infelizmente não há margem disponível…\u2063'), m('c2', 'usuario', 7, 'ok entendi'), m('c3', 'bot', 7, 'Escolha uma das opções')]); await M.entra(); await M.volta();
  T('3. resposta na conversa → não consulta, não marca', M.n623() === 0 && !M.marca() && M.linha().feito === 2, { n: M.n623(), m: M.marca(), l: M.linha() }); }

// ---------- 4. B840_N muda o limite ----------
{ const M = mundo({ B840_N: '1' }); M.S.msgs = conversa(); await M.entra(); for (let i = 0; i < 4; i++) await M.volta();
  T('4. B840_N = 1 → 1 nova consulta só', M.n623() === 1 && M.n840() === 1, { n: M.n623() }); }
{ const M = mundo({ B840_N: '4' }); M.S.msgs = conversa(); await M.entra(); for (let i = 0; i < 7; i++) await M.volta();
  T('4. B840_N = 4 → 4 novas consultas', M.n623() === 4 && M.n840() === 1, { n: M.n623() }); }

// ---------- 5. mensagem sem identificador: vale a hora da mensagem ----------
{ const M = mundo(); M.S.msgs = conversa().map(x => { const y = Object.assign({}, x); delete y._id; return y; }); await M.entra(); for (let i = 0; i < 5; i++) await M.volta();
  T('5. sem _id → conta pela hora da mensagem do CPF', M.n623() === 2 && M.n840() === 1 && /^\d{12,}$/.test(String(M.marca().id)), { n: M.n623(), m: M.marca() }); }

// ---------- 6. marca vencida (4 h) não segura ----------
{ const M = mundo(); M.S.msgs = conversa(); await M.entra(); for (let i = 0; i < 3; i++) await M.volta();
  M.db.prepare("UPDATE kv SET exp = ? WHERE k = ?").run(Date.now() - 1000, 'b623n_' + F); await M.entra(); await M.volta();
  T('6. marca vencida → a contagem recomeça', M.n623() === 3 && M.marca().n === 1, { n: M.n623(), m: M.marca() }); }

// ---------- 7. BOT623 = 0 (a B623 inteira desligada) não é afetado ----------
{ const M = mundo({ BOT623: '0' }); M.S.msgs = conversa(); await M.entra(); await M.volta(); await M.volta();
  T('7. BOT623 = 0 → nem B623 nem B840', M.n623() === 0 && M.n840() === 0 && !M.marca(), { n: M.n623() }); }

console.log('B840:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
