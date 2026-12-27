// Teste da B1047, B1048 e B1049 (engenheiro 27/12, falhas 4622, 4643 e 4624). Dados inventados; mundo copiado do teste_b1035. uso: TZ=UTC node --no-warnings nuvem/teste_b1047.mjs (WORKER=outra cópia)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 30, 0);   // 11:30 em Brasília
let AGORA = T0; const SEG = 1000, MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_b1047_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER923 = {') + '\nexport { aumTrata, aumPoe, aumLe, MARCA, f2HoraDita, amanha1047, agSemNada, f2DepoisResposta };\n');
const W = await import(ARQ); try { fs.unlinkSync(ARQ); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1500)); } };
const FONE = '5511970008830', CONV = 'aaaaaaaaaaaaaaaaaaaa8830', FONE2 = '5511970008831', CONV2 = 'aaaaaaaaaaaaaaaaaaaa8831';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
const msg = (autor, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(AGORA).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
function mundo(o = {}) { AGORA = o.t || T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste883/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { ms: {}, ag: [] }; S.ms[CONV] = []; S.ms[CONV2] = [];
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { const c = (/\/conversations\/([0-9a-f]{24})\/messages/.exec(u) || [])[1]; if (c) return R({ messages: S.ms[c] || [] }); if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: /8831/.test(u) ? CONV2 : CONV, isFechado: false, pushName: 'Cliente Teste' }] }); if (m === 'POST') return R({ ok: true }); return R({}, 404); }
    if (/newcorban/.test(u)) return R({ data: [], meta: {} });
    return R({}); };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const fire = () => { try { return JSON.parse(KVM.get('log:fire') || '[]'); } catch (e) { return []; } };
  const f2 = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  // o agente termina o cliente (a rota do agente marca "livre") e deixa a resposta e a nota na conversa
  const agenteFez = (seg, resposta, fone = FONE, conv = CONV) => { AGORA += seg * SEG; S.ms[conv].push(msg('atendente', resposta)); S.ms[conv].push(msg('comentario', '🧑‍💻 AGENTE NUVEM — respondi; esperando o cliente.')); try { db.prepare('UPDATE ag SET livre = ? WHERE fone = ?').run(AGORA, fone); } catch (e) {} };
  const cliente = (seg, tx, conv = CONV) => { AGORA += seg * SEG; S.ms[conv].push(msg('usuario', tx)); return tx; };
  return { env, S, KVM, cnt, fire, f2, agenteFez, cliente };
}
const A0 = (fone = FONE, conv = CONV) => ({ fone, fEnvio: fone, conv, sid: 'sid-teste', nome: 'maria', nm: 'Maria', cpf: '11122233344', banco: 'QUALIBANK', parc: 60.21, libOf: '2.635,21', parcOf: '60,21', st: 'oferta', origem: 'sem' });
const OFERTA = tx => 'A nuvem mandou a oferta do aumento (responder SIM para garantir) e o cliente escreveu: "' + tx.slice(0, 200) + '". Responda curto e, se ele quiser garantir, diga para responder SIM (a nuvem digita e manda o link).';
const LINK = tx => 'O cliente tem o link do aumento sem assinar e escreveu: "' + tx.slice(0, 200) + '". Ajude a abrir o link e confirmar pelo celular (reenvie o link se precisar).';
const PERG = 'Tranquilo, Maria! Te chamo às 10h ou às 11h, qual fica melhor?';
const segurou = M => M.fire().filter(x => /mesmo cliente e mesmo assunto há menos de 2 min/.test(x)).length;
const OFER = 'Dá para garantir agora uma pré-proposta: cerca de R$ 1.838,21. É só responder *SIM* 🤝' + W.MARCA;
const JUNTO = 'Juntando os *R$ 17.229,66* com o aumento de *R$ 1.838,21*, dá cerca de R$ 19.067. Vamos fazer os *dois juntos*?';
const OPC = 'Os 16 mil são a opção 2?\n\n1️⃣ *R$ 17.229,66*, 1ª parcela em fevereiro\n2️⃣ *aprox. R$ 16.282,02*, 1ª parcela só em *maio*\n\nQual eu preparo, a *1* ou a *2*?';
async function caso(ms, tx, o = {}) { const M = mundo({ env: o.env }); M.env.AUM = '1'; await W.aumPoe(M.env, Object.assign(A0(), { origem: 'bonus', tOf: AGORA, prox: 0 }, o.A || {}));
  for (const [autor, t] of ms) { AGORA += 60 * SEG; M.S.ms[CONV].push(msg(autor, t)); } AGORA += 20 * SEG; M.S.ms[CONV].push(msg('usuario', tx));
  if (o.quebra) { const f0 = globalThis.fetch; globalThis.fetch = async (u, op) => /\/messages/.test(String(u)) ? new Response('{}', { status: 500 }) : f0(u, op); }
  let r = null; try { r = await W.aumTrata(M.env, FONE, tx, { conv: CONV }); } catch (e) { r = String(e); } const L = M.f2().join('\n'); return { r, ace: /cliente ACEITOU/.test(L), nao: /cliente não quis/.test(L), ag: M.S.ag.length, c: M.cnt('b1048_menu'), c35: M.cnt('b1035_outra'), st: ((await W.aumLe(M.env, FONE)) || {}).st, L }; }
const barra = x => x.r === true && !x.ace && !x.nao && x.st === 'oferta' && x.c === 1 && x.ag === 1, nega = x => x.nao && x.st === 'nao' && !x.c, aceita = x => x.ace && !x.c; let x;
const MENU = 'Escolha uma opção válida!', EXTR = '📄 Por favor, entre no aplicativo Meu INSS e tire seu extrato de empréstimo agora.';
const REAL = [['bot', OFER], ['usuario', 'Bom dia quando cai na minha. Conta?'], ['bot', MENU], ['bot', EXTR]];
console.log('B1048 — número depois do menu do bot do Zap');
x = await caso(REAL, '2'); T('A01 caso real: "2" do menu não é recusa', barra(x), x);
x = await caso(REAL, '1'); T('A02 "1" do menu não digita', barra(x), x);
x = await caso([['bot', OFER], ['bot', '*Escolha uma das opções abaixo:*']], '2'); T('A03 outro texto do menu', barra(x), x);
x = await caso(REAL, 'Não'); T('A04 "Não" escrito continua recusa', nega(x), x);
x = await caso(REAL, 'Sim'); T('A05 "Sim" escrito continua aceite', aceita(x), x);
x = await caso([['bot', OFER]], '2'); T('A06 sem menu: recusa, como antes', nega(x), x);
x = await caso([['bot', MENU], ['bot', OFER]], '1'); T('A07 a oferta veio depois do menu: aceite', aceita(x), x);
x = await caso([['bot', OFER], ['bot', MENU], ['atendente', 'Quer garantir o aumento? Responde SIM']], '2'); T('A08 o agente perguntou depois do menu: recusa', nega(x), x);
x = await caso(REAL, '2', { quebra: 1 }); T('A09 não leu a conversa: como antes', nega(x), x);
x = await caso(REAL, '2', { env: { B1048: '0' } }); T('A10 B1048 = 0: como antes', nega(x), x);
console.log('B1047 — "amanhã" e a hora em falas separadas');
const BR = (d, h, mi = 0) => Date.UTC(2026, 11, d, h + 3, mi), hbr = t => new DataReal(t - 3 * 3600000).toISOString().slice(0, 16);
async function hora(falas, o = {}) { const M = mundo({ env: Object.assign({ F2_FU: '1' }, o.env || {}) }); const P = { fone: FONE, fEnvio: FONE, conv: CONV, sid: 'sid', st: 'vig', teste: 1, tLink: BR(27, 7), proposta: '1', cpf: '11122233344', banco: 'QUALIBANK' }; const saiu = []; for (const [t, tx] of falas) { AGORA = t; await W.f2DepoisResposta(M.env, P, tx, { manda: async x => saiu.push(x), L: async () => {} }); } return { t: P.comb && P.comb.t ? hbr(P.comb.t) : '', saiu, n: M.cnt('b1047_amanha') }; }
let h = await hora([[BR(27, 8, 37), 'Amanhã,tô cheia de visitas.'], [BR(27, 8, 39), '9h tá bom']]); T('B01 caso real: 9h de amanhã', h.t === '2026-12-28T09:00' && h.n === 1 && h.saiu.length === 2, h);
h = await hora([[BR(27, 11), 'só amanhã'], [BR(27, 11, 5), '9h']]); T('B02 a hora de hoje já passou: amanhã, sem somar 2 dias', h.t === '2026-12-28T09:00' && h.n === 0, h);
h = await hora([[BR(27, 8), 'amanhã eu faço'], [BR(27, 8, 2), 'amanhã às 10h']]); T('B03 repetiu amanhã', h.t === '2026-12-28T10:00' && h.n === 0, h);
h = await hora([[BR(27, 8), 'amanhã eu faço'], [BR(27, 8, 2), 'pode ser hoje às 15h']]); T('B04 mudou para hoje', h.t === '2026-12-27T15:00', h);
h = await hora([[BR(27, 8), 'estou no trabalho agora não posso'], [BR(27, 8, 2), '15h']]); T('B05 sem amanhã: hoje, como antes', h.t === '2026-12-27T15:00' && h.n === 0, h);
h = await hora([[BR(27, 8), 'amanhã eu faço'], [BR(27, 8, 2), 'à noite']]); T('B06 à noite de amanhã', h.t === '2026-12-28T19:00', h);
h = await hora([[BR(27, 23), 'só amanhã'], [BR(28, 0, 10), '9h']]); T('B07 virou o dia: 9h do dia 28', h.t === '2026-12-28T09:00' && h.n === 0, h);
h = await hora([[BR(27, 8, 37), 'Amanhã,tô cheia de visitas.'], [BR(27, 8, 39), '9h tá bom']], { env: { B1047: '0' } }); T('B08 B1047 = 0: como antes', h.t === '2026-12-27T09:00', h);
console.log('B1049 — figurinha');
const FIG = 'https://s3.zapresponder.com.br/uploads/x/chats/1/1.webp', FOTO = 'https://s3.zapresponder.com.br/uploads/x/chats/1/1.jpeg';
async function fig(nossa, dele, env = {}) { const M = mundo({ env }); M.S.ms[CONV].push(msg('atendente', nossa)); AGORA += 3 * MIN; for (const d of [].concat(dele)) { const k = msg('usuario', d); if (/^https/.test(d)) k.mensagem.type = 'file'; M.S.ms[CONV].push(k); } AGORA += 5 * SEG; return W.agSemNada(M.env, CONV, 'mandou arquivo'); }
const DOM = 'Assim que o banco andar, eu te conto. Um bom domingo! 🙏'; let q;
q = await fig(DOM, FIG); T('C01 caso real: figurinha não chama', !!q, q);
q = await fig(DOM, [FIG, 'Obrigado']); T('C02 figurinha + obrigado', !!q, q);
q = await fig(DOM, FOTO); T('C03 foto de verdade chama', q === '', q);
q = await fig(DOM, [FIG, 'e o meu dinheiro']); T('C04 figurinha + fala: chama', q === '', q);
q = await fig('Tudo certo com a selfie, conseguiu fazer?', FIG); T('C05 havia pergunta: chama', q === '', q);
q = await fig('Me manda a foto do RG aberto, frente e verso 🙏', FIG); T('C06 havia pedido de documento: chama', q === '', q);
q = await fig(DOM, FIG, { B1049: '0' }); T('C07 B1049 = 0: chama', q === '', q);
console.log('teste_b1047: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
