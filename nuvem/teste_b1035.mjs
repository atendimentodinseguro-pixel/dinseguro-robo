// Teste da B1035 (engenheiro 27/12, falha 4589). Dados inventados; mundo copiado do teste_b924. uso: TZ=UTC node --no-warnings nuvem/teste_b1035.mjs (WORKER=outra cópia)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 30, 0);   // 11:30 em Brasília
let AGORA = T0; const SEG = 1000, MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_b1035_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER923 = {') + '\nexport { aumTrata, aumPoe, aumLe, MARCA };\n');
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
  let r = null; try { r = await W.aumTrata(M.env, FONE, tx, { conv: CONV }); } catch (e) { r = String(e); } const L = M.f2().join('\n'); return { r, ace: /cliente ACEITOU/.test(L), nao: /cliente não quis/.test(L), ag: M.S.ag.length, c: M.cnt('b1035_outra'), st: ((await W.aumLe(M.env, FONE)) || {}).st, L }; }
const barra = x => x.r === true && !x.ace && !x.nao && x.st === 'oferta' && x.c === 1 && x.ag === 1, nega = x => x.nao && x.st === 'nao' && !x.c, aceita = x => x.ace && !x.c; let x;
const REAL = [['bot', OFER], ['atendente', JUNTO], ['usuario', '16 mil'], ['atendente', OPC]];
x = await caso(REAL, '2'); T('A01 caso real: "2" da escolha não é recusa do aumento', barra(x), x);
x = await caso(REAL, '1'); T('A02 "1" da escolha não digita o aumento', barra(x), x);
x = await caso(REAL, 'opção 2'); T('A03 "opção 2" não recusa', !x.nao && !x.ace, x);
x = await caso([['atendente', 'Qual eu preparo?\n1 - R$ 5.000\n2 - R$ 4.000']], '2'); T('A04 opções com traço', barra(x), x);
x = await caso([['atendente', 'Você já tirou o extrato no Meu INSS?']], 'Não'); T('A05 "não" a outra pergunta do agente', barra(x), x);
x = await caso([], '2'); T('B01 "2" sem outra pergunta: recusa, como antes', nega(x), x);
x = await caso([['bot', OFER]], 'Não'); T('B02 "não" à oferta: recusa', nega(x), x);
x = await caso([['atendente', JUNTO]], 'Não'); T('B03 "não" à pergunta que fala do aumento: recusa, como antes', nega(x), x);
x = await caso([['atendente', OPC], ['bot', OFER]], '2'); T('B04 a oferta do aumento veio por último: recusa', nega(x), x);
x = await caso([['atendente', 'Quer o aumento?\n1 - Sim\n2 - Não']], '2'); T('B05 opções do próprio aumento: recusa', nega(x), x);
x = await caso([['atendente', 'Fica R$ 2.635,21 em 108x, 1ª parcela em 2 meses. Quer garantir?']], '1'); T('B06 números soltos no texto não são opções: aceite', aceita(x), x);
x = await caso(REAL, 'Sim'); T('B07 "Sim": segue a regra da B924, como antes', !x.c, x);
x = await caso(REAL, '2', { quebra: 1 }); T('C01 não leu a conversa: como antes', nega(x), x);
x = await caso(REAL, '2', { env: { B1035: '0' } }); T('C02 B1035 = 0: como antes', nega(x), x);
console.log('teste_b1035: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
