// Teste da B924 (engenheiro 25/12, final 6771). Dados inventados.
// B924: "Sim" a outra pergunta do agente não é aceite do aumento.
// uso: TZ=UTC node --no-warnings nuvem/teste_b924.mjs   (mundo de mentira copiado do teste_b883)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 30, 0);   // 11:30 em Brasília
let AGORA = T0; const SEG = 1000, MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_b924_teste_' + process.pid + '.mjs';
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


const OUTRA = 'Maria, deu certo a troca do *Pine* 👇\n\n💰 Na sua conta: *cerca de R$ 4.000,00*\n\nPosso preparar a sua proposta? É só responder *SIM* 🤝';
const OFER = 'E tem um bônus: com o aumento do salário dá para garantir mais cerca de R$ 2.635,21. Responde *SIM* 🤝' + W.MARCA;
async function caso(ms, tx, o = {}) { const M = mundo({ env: o.env }); M.env.AUM = '1'; const A = Object.assign(A0(), { origem: 'bonus', tOf: AGORA, prox: 0 }, o.A || {}); await W.aumPoe(M.env, A);
  for (const [autor, t] of ms) { AGORA += 60 * SEG; M.S.ms[CONV].push(msg(autor, t)); } AGORA += 60 * SEG; M.S.ms[CONV].push(msg('usuario', tx));
  if (o.quebra) { const f0 = globalThis.fetch; globalThis.fetch = async (u, op) => /\/messages/.test(String(u)) ? new Response('{}', { status: 500 }) : f0(u, op); }
  let r = null; try { r = await W.aumTrata(M.env, FONE, tx, { conv: CONV }); } catch (e) { r = String(e); } const L = M.f2().join('\n'); return { r, ace: /cliente ACEITOU/.test(L), b: /B924:/.test(L), ag: M.S.ag, c: M.cnt('b924_outra'), st: ((await W.aumLe(M.env, FONE)) || {}).st, L }; }
const barra = x => x.r === true && !x.ace && x.b && x.st === 'oferta' && x.c === 1 && x.ag.some(t => /NÃO tomou como aceite do aumento/.test(t)); const aceita = x => x.ace && !x.b;
let x;
x = await caso([['bot', OFER], ['usuario', 'É muita desvantagem'], ['atendente', OUTRA]], 'Sim'); T('A01 caso real: não digita o aumento e chama o agente', barra(x), x);
x = await caso([['atendente', OUTRA], ['usuario', 'Ok']], 'Sim'); T('A02 "Ok" no meio: continua barrado', barra(x), x);
x = await caso([['atendente', OUTRA]], '1'); T('A03 número também', barra(x), x);
x = await caso([['atendente', OUTRA], ['bot', 'Só um minutinho que já te respondo 🙏' + W.MARCA]], 'Quero'); T('A04 aviso da nuvem sem pergunta não atrapalha', barra(x), x);
x = await caso([['atendente', OUTRA]], 'Sim', { A: { origem: 'sem' } }); T('A05 cliente sem margem, pergunta sobre troca: barrado', barra(x), x);
x = await caso([], 'Sim'); T('B01 sem outra pergunta: aceite', aceita(x), x);
x = await caso([['atendente', 'Fica em 108 vezes de R$ 60,21. Quer garantir? Responde SIM']], 'Sim'); T('B02 agente falou da parcela do aumento: aceite', aceita(x), x);
x = await caso([['atendente', 'O bônus é opcional, Maria.'], ['atendente', 'Posso seguir? 😊']], 'Sim'); T('B03 bônus na mesma leva de mensagens: aceite', aceita(x), x);
x = await caso([['atendente', OUTRA], ['bot', OFER]], 'Sim'); T('B04 a nuvem perguntou do aumento por último: aceite', aceita(x), x);
x = await caso([['atendente', 'Posso garantir pra você?']], 'Sim', { A: { origem: 'sem' } }); T('B05 sem margem, pergunta sem outro assunto: aceite', aceita(x), x);
x = await caso([['bot', 'Olá! Você já tem o extrato?']], 'Sim'); T('B06 menu do bot: como antes', aceita(x), x);
x = await caso([['atendente', OUTRA]], 'Sim', { quebra: 1 }); T('B07 não leu a conversa: como antes', aceita(x), x);
x = await caso([['atendente', OUTRA]], 'Sim', { env: { B924: '0' } }); T('C01 B924 = 0: como antes', aceita(x), x);
x = await caso([['atendente', OUTRA]], 'Sim', { A: { conv: 'bm:abc' } }); T('C02 conversa entra pelo webhook', barra(x), x);
console.log('teste_b924: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
