// Teste SEM ENVIO da B911 (plantão do engenheiro 24/12, rodada das 16:53). uso: node --no-warnings nuvem/teste_b911.mjs  (W8SRC=outra cópia). Dados inventados.
// (1) CONSULTAR CPF do agente: passou na porta (B668, 30 min) → não morre mais na trava do "mesmo CPF de novo" (12 h) do atendimento
// (2) fechamento automático do sem margem: mensagem que promete retorno na mesma mensagem não fecha a conversa nem põe 00 T
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const bruto = fs.readFileSync(SRC, 'utf8');
let src = bruto.replace('export default {', 'const WORKER8 = {') + '\nexport { trata, agFechaDesf, f2Db };\n';
const n1 = src.length; src = src.replace('async function f1Roda(env, x) { const t0 = Date.now();', 'async function f1Roda(env, x) { if (globalThis.__F1) return globalThis.__F1(env, x); const t0 = Date.now();'); if (src.length === n1) throw new Error('não achei o começo da f1Roda');
const tmp = '/tmp/worker_b911_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000;
const G = { msgs: [], enviadas: [], pedidos: [] };
const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, o) => { const u = String(url); G.pedidos.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
  if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return J({ messages: G.msgs });
  if (/whatsapp\/message/.test(u)) { G.enviadas.push(String((o && o.body) || '')); return J({}); }
  return J({}); };
function mundo(envX) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT); CREATE TABLE zv (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'y', F1_FONE: '1', ZAP_NUVEM: '1', AG_URL: '', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]').join('\n'); } catch (e) { return ''; } };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  return { env, db, KVM, reg, cnt }; }
const limpa = () => { G.msgs = []; G.enviadas = []; G.pedidos = []; globalThis.__F1 = undefined; };
const CPF = '11144477735', CPF2 = '52998224725';   // inventados, só com o dígito verificador certo
const SID = '50e4da12-0000-0000-0000-000000000911', CONV = '0123456789abcdef01239110', CONV2 = '0123456789abcdef01239111';
const ev = (fone, txt, x) => Object.assign({ type: 'message_received', author: { type: 'usuario' }, chatId: fone, sessionId: SID, conversationId: CONV2, contactName: 'Teste', message: { mensagem: txt } }, x || {});

// ---------- (1) CONSULTAR CPF do agente × trava do "mesmo CPF de novo" ----------
async function consulta({ fone, env, min = 32, cpfEst = CPF, cpfMsg = CPF, x = { agenteCpf: 1 } }) { limpa(); const w = mundo(env); const rec = [];
  await w.env.KV.put('est:' + fone, JSON.stringify({ conv: CONV, sid: SID, ordem: Date.now() - min * MIN, cpf: '***' + cpfEst.slice(-5), avisou: Date.now() - (min - 5) * MIN }));
  globalThis.__F1 = async (e, q) => { rec.push({ cpf: q.cpf, fonte: q.fonte, agenteCpf: q.agenteCpf, fcRe: q.fcRe }); return true; };
  await W.trata(w.env, ev(fone, cpfMsg, x)); return { w, rec }; }
{ const { w, rec } = await consulta({ fone: '5511900009111' });
  T('A01 pedido do agente, mesmo CPF consultado há 32 min → a consulta RODA', rec.length === 1 && rec[0].cpf === CPF && rec[0].fonte === 'informado' && rec[0].agenteCpf === 1, rec);
  T('A02 registro B911 com os minutos', /9111 B911: CONSULTAR CPF do agente — este CPF foi consultado há 32 min/.test(w.reg('f2')), w.reg('f2'));
  T('A03 contador b911_passou', w.cnt('b911_passou') === 1); }
{ const { w, rec } = await consulta({ fone: '5511900009112', x: {} });
  T('A04 CLIENTE repete o mesmo CPF em 12 h → não consulta de novo (como sempre)', rec.length === 0, rec);
  T('A05 … e sem registro nem contador da B911', !/B911/.test(w.reg('f2')) && w.cnt('b911_passou') === 0, w.reg('f2')); }
{ const { w, rec } = await consulta({ fone: '5511900009113', env: { B911: '0' } });
  T('A06 B911 = 0: o pedido do agente volta a morrer na trava (como era)', rec.length === 0 && !/B911/.test(w.reg('f2')) && w.cnt('b911_passou') === 0, { rec, l: w.reg('f2') }); }
{ const { w, rec } = await consulta({ fone: '5511900009114', cpfEst: CPF2 });
  T('A07 pedido do agente com OUTRO CPF → consulta, sem a linha da B911 (nada mudou)', rec.length === 1 && rec[0].cpf === CPF && !/B911/.test(w.reg('f2')) && w.cnt('b911_passou') === 0, { rec, l: w.reg('f2') }); }
{ const { w, rec } = await consulta({ fone: '5511900009115', min: 13 * 60 });
  T('A08 pedido do agente com o mesmo CPF de 13 h atrás → consulta, sem a linha da B911', rec.length === 1 && !/B911/.test(w.reg('f2')), { rec, l: w.reg('f2') }); }
{ const { w, rec } = await consulta({ fone: '5511900009116', x: { fcRe: 1 } });
  T('A09 volta do relógio (fcRe) continua passando, sem a linha da B911', rec.length === 1 && !/B911/.test(w.reg('f2')), { rec, l: w.reg('f2') }); }
{ const { w, rec } = await consulta({ fone: '5511900009117', min: 3 });
  T('A10 pedido do agente 3 min depois (se a porta deixar passar) → consulta; mínimo de 1 min no registro', rec.length === 1 && /consultado há 3 min/.test(w.reg('f2')), { rec, l: w.reg('f2') }); }
{ const { w, rec } = await consulta({ fone: '5511900009118', x: { agenteCpf: 1, roboCpf: 1 } });
  T('A12 CPF avisado pelo ROBÔ do Chrome (roboCpf) com o mesmo CPF em 12 h → continua na trava (sem laço de consulta)', rec.length === 0 && !/B911/.test(w.reg('f2')) && w.cnt('b911_passou') === 0, { rec, l: w.reg('f2') }); }
{ const { w, rec } = await consulta({ fone: '5511900009119', cpfEst: CPF2, x: { agenteCpf: 1, roboCpf: 1 } });
  T('A13 CPF avisado pelo robô com OUTRO CPF → consulta, como sempre', rec.length === 1 && !/B911/.test(w.reg('f2')), { rec, l: w.reg('f2') }); }
T('A11 a porta do pedido (B668, 30 min) continua no código', /CPF_CHROME_ESPERA \|\| '1'\) !== '0' \? 30 \* 60000 : 12 \* 3600000/.test(bruto));

// ---------- (2) fechamento automático × promessa na mesma mensagem ----------
const FONE = '5511900005911', CV = 'b'.repeat(24);
const REAL = 'Fulana, olhei o seu extrato com calma: hoje a sua margem para empréstimo novo está toda usada. Ainda estou conferindo se existe outra opção pra você, e te respondo por aqui ainda hoje, com sim ou com não 🙏';
async function fecha({ tx, env, job, autor = 'atendente' } = {}) { limpa(); const w = mundo(env); await W.f2Db(w.env); G.msgs = [{ _id: '1', autor, type: 'text', mensagem: tx, message: tx, text: tx, content: tx, createdAt: new Date(Date.now() - 5 * MIN).toISOString() }];
  w.db.prepare('INSERT INTO ag VALUES (?,?,?)').run(FONE, Date.now() - 5 * MIN, CV);
  if (job) { w.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?,?,?,?)').run(FONE, 'gente', Date.now(), JSON.stringify({ fone: FONE, cpf: CPF, st: 'gente' })); w.db.prepare('INSERT OR REPLACE INTO kv VALUES (?,?,?)').run('portjob:' + CPF, JSON.stringify({ estado: job, t0: Date.now() - 3600000 }), Date.now() + 1e9); }
  await W.agFechaDesf(w.env, Date.now()); return Object.assign(w, { fechou: () => G.pedidos.some(u => /conversa\/encerrar/.test(u)), etq: () => G.pedidos.some(u => /vincular_etiquetas/.test(u)) }); }
{ let w = await fecha({ tx: REAL });
  T('B01 caso real: margem usada + "ainda estou conferindo… te respondo ainda hoje" → NÃO fecha', !w.fechou(), G.pedidos);
  T('B02 … sem etiqueta 01 I', !w.etq(), G.pedidos);
  T('B03 … registro B911 com o trecho da promessa', /5911 B911: a mensagem fala em margem usada, mas promete retorno na mesma mensagem \("Ainda estou conferindo"\)/.test(w.reg('f2')), w.reg('f2'));
  T('B04 … contador b911_promessa e marca de 1 h na conversa', w.cnt('b911_promessa') === 1 && !!w.KVM.get('agdesf_' + CV));
  T('B05 … não virou linha do registro de fechamento', !/SEM MARGEM no Zap sem fechar/.test(w.reg('fire')), w.reg('fire'));
  w = await fecha({ tx: REAL, env: { B911_PROM: '0' } }); T('B06 B911_PROM = 0: fecha como era', w.fechou() && w.etq() && w.cnt('b911_promessa') === 0);
  w = await fecha({ tx: 'Olhei aqui: a sua margem está toda usada, não tem margem para um novo empréstimo no momento 🙏' }); T('B07 sem margem sem promessa: fecha como sempre', w.fechou() && w.etq() && !/B911/.test(w.reg('f2')), w.reg('f2'));
  w = await fecha({ tx: 'A sua margem está toda usada hoje. Assim que liberar margem eu te aviso, tá bom? 🙏' }); T('B08 "assim que liberar eu te aviso" NÃO é promessa do dia: fecha', w.fechou());
  w = await fecha({ tx: 'A sua margem disponível hoje está toda usada. Se surgir uma oportunidade eu te chamo por aqui.' }); T('B09 "se surgir oportunidade eu te chamo": fecha', w.fechou());
  for (const [n, tx] of [['B10', 'Sua margem está toda usada. Ainda vou verificar a troca do seu contrato e já falo com você.'], ['B11', 'Hoje não tem margem para empréstimo novo, mas te respondo ainda hoje sobre a outra opção.'], ['B12', 'A margem está toda usada. Vou olhar a portabilidade e te dou um retorno até as 18h.'], ['B13', 'Não há margem agora. Volto a falar com você amanhã cedo com a resposta do banco.'], ['B14', 'A margem está comprometida; ainda estamos analisando o aumento, te retorno daqui a pouco.'], ['B15', 'Sua margem está zerada, mas ainda tô vendo outra possibilidade pra você']]) { w = await fecha({ tx }); T(n + ' promessa na mesma mensagem não fecha: ' + tx.slice(0, 50), !w.fechou() && !w.etq() && /B911: a mensagem fala/.test(w.reg('f2')), { p: G.pedidos, l: w.reg('f2') }); }
  w = await fecha({ tx: 'Não encontrei benefício do INSS ativo no seu CPF. Ainda estou conferindo com o outro sistema e te respondo ainda hoje.' }); T('B16 sem benefício + promessa: não fecha e o registro diz benefício', !w.fechou() && /B911: a mensagem fala em benefício não encontrado/.test(w.reg('f2')), w.reg('f2'));
  w = await fecha({ tx: 'Não encontrei benefício do INSS ativo no seu CPF' }); T('B17 sem benefício sem promessa: fecha como sempre', w.fechou());
  w = await fecha({ tx: 'Seu extrato mostra a margem toda usada, então o empréstimo novo não dá. A troca eu continuo vendo pra você', job: 'extrato' }); T('B18 B863 continua: troca viva não fecha, pelo registro da B863', !w.fechou() && /B863: /.test(w.reg('f2')) && !/B911/.test(w.reg('f2')), w.reg('f2'));
  w = await fecha({ tx: REAL, job: 'extrato' }); T('B19 promessa + troca viva: não fecha (uma linha só, a da B911)', !w.fechou() && /B911: /.test(w.reg('f2')) && !/B863: /.test(w.reg('f2')), w.reg('f2'));
  w = await fecha({ tx: 'Ainda estou conferindo as opções pra você, te respondo ainda hoje' }); T('B20 promessa SEM falar de margem: a rotina nem olha (como sempre)', !w.fechou() && !/B911/.test(w.reg('f2')), w.reg('f2'));
  w = await fecha({ tx: REAL, autor: 'usuario' }); T('B21 última mensagem é do cliente: nada', !w.fechou() && !/B911/.test(w.reg('f2'))); }
// os textos padrão da própria nuvem que dão desfecho de sem margem não podem casar a promessa (senão conversa encerrada pela nuvem ficaria aberta)
{ const mR = /const pr911 = [^?]+\? tx\.match\((\/(?:[^/\\\n]|\\.)+\/i)\)/.exec(bruto); T('C01 achei a expressão da promessa no código', !!mR);
  const PROM = mR ? eval(mR[1]) : /$^/; const mD = /const DESF_RE = (\/(?:[^/\\\n]|\\.)+\/i);/.exec(bruto); const DESF = mD ? eval(mD[1]) : /$^/; T('C02 achei a DESF_RE', !!mD);
  let n = 0; const casa = []; for (const m of bruto.matchAll(/'((?:[^'\\\n]|\\.){40,2000})'|`((?:[^`\\]|\\.){40,3000})`/g)) { const t = m[1] || m[2]; if (DESF.test(t) && !/B911/.test(t)) { n++; if (PROM.test(t)) casa.push(t.slice(0, 200)); } }
  T('C03 há textos padrão com desfecho de sem margem no código (' + n + ')', n >= 10, n); T('C04 nenhum deles casa a promessa', casa.length === 0, casa);
  T('C05 a expressão casa o caso real', PROM.test(REAL) && DESF.test(REAL)); }
console.log('teste_b911: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
