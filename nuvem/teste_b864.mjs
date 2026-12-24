// Teste SEM ENVIO do B864 (plantão do engenheiro 24/12). uso: node --no-warnings nuvem/teste_b864.mjs  (W8SRC=outra cópia). Dados inventados.
// (1) aumento: mensagem do cliente no meio da digitação não apaga a operação gravada
// (2) troca: link barrado pela trava da etiqueta vira "link para mandar à mão" e não é contado como enviado
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, aumTrata, aumDb, aumLe, portJobs, portDeps, f2Db, etqDb, envDb, zrEnvia };\n';
const tmp = '/tmp/worker_b864_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const FONE = '5511900008640', CPF = '11122233344', SID = 'dep-teste-864';
function mundo(o = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE zj (fone TEXT PRIMARY KEY, tCli INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const kv = new Map(), ch = [], env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', SEGREDO_URL: 'seg', AG_URL: '',
    KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); }, async list() { return { keys: [] }; } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, o.env || {});
  const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
  const m = { env, db, kv, ch, envios: [], noEnvio: null, http: o.http || 200 };
  globalThis.fetch = async (u, i) => { u = String(u); ch.push(u);
    if (/\/api\/whatsapp\/message\//.test(u)) { let b = {}; try { b = JSON.parse(i.body); } catch (e) {} m.envios.push(String(b.message || '')); if (m.noEnvio) await m.noEnvio(); return J({}, m.http); }
    if (/chatId\//.test(u)) return J({}, 404);
    return J({}); };
  m.log = k => JSON.parse(kv.get('log:' + k) || '[]').join('\n'); m.cnt = k => { try { return (db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0; } catch (e) { return 0; } };
  return m; }

/* ---------- 1. aumento: a mensagem no meio da digitação ---------- */
const aumPoeCru = (m, A) => m.db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?,?,?,?)').run(FONE, String(A.st), +A.prox || 0, JSON.stringify(A));
const aumCru = m => JSON.parse(m.db.prepare('SELECT v FROM aum WHERE fone = ?').get(FONE).v);
const A0 = () => ({ fone: FONE, fEnvio: FONE, sid: SID, conv: 'a'.repeat(24), cpf: CPF, banco: 'FACTA', nm: 'Fulana', origem: 'sem', st: 'dig', tAce: Date.now() - 3000, prox: Date.now() + 60000, tMod: Date.now() - 3000, libOf: '2.000,00', parcOf: '50,00' });
async function corrida({ env, tx = '1', muda, o } = {}) { const m = mundo({ env }); await W.aumDb(m.env); aumPoeCru(m, A0());
  if (muda) m.noEnvio = async () => { const N = aumCru(m); muda(N); N.tMod = Date.now() + 5; aumPoeCru(m, N); m.noEnvio = null; };   /* a tarefa da digitação grava enquanto a resposta ao cliente está saindo */
  const r = await W.aumTrata(m.env, FONE, tx, o || { sid: SID, conv: 'b'.repeat(24), fEnvio: FONE }); m.r = r; m.A = aumCru(m); return m; }
const comOp = N => Object.assign(N, { opId: '555001', tDig: Date.now(), tEnv: Date.now(), libReal: '2.000,00', parcReal: '50,00', prazo: '96', tabela: 'TABELA TESTE' });
{ let m = await corrida({ muda: comOp });
  T('1.1 a operação gravada no meio continua no registro', m.A.opId === '555001' && m.A.prazo === '96' && m.A.libReal === '2.000,00', m.A);
  T('1.2 a resposta ao cliente saiu uma vez', m.envios.length === 1 && /Já estou terminando/.test(m.envios[0]), m.envios);
  T('1.3 a hora do cliente e a conversa entram no registro novo', +m.A.tCli > Date.now() - 5000 && m.A.conv === 'b'.repeat(24) && +m.A.tNos > 0, m.A);
  T('1.4 continua em digitação e devolve true', m.A.st === 'dig' && m.r === true, [m.A.st, m.r]);
  T('1.5 contador', m.cnt('b864_fresco') === 1, m.cnt('b864_fresco'));
  m = await corrida({ muda: comOp, env: { B864: '0' } });
  T('1.6 B864=0: como antes (a operação some) — prova de que o teste pega o defeito', !m.A.opId && m.cnt('b864_fresco') === 0, m.A);
  m = await corrida({ muda: N => Object.assign(comOp(N), { st: 'link', proposta: '900001', link: 'https://exemplo.test/x', prox: Date.now() + 600000 }) });
  T('1.7 a digitação terminou no meio (link): o registro do link não volta para digitação', m.A.st === 'link' && m.A.proposta === '900001' && m.A.link === 'https://exemplo.test/x', m.A);
  T('1.8 a coluna do estado acompanha', m.db.prepare('SELECT st FROM aum WHERE fone = ?').get(FONE).st === 'link');
  m = await corrida({});
  T('1.9 sem mudança no meio: grava como sempre', m.A.st === 'dig' && !m.A.opId && +m.A.tCli > Date.now() - 5000 && m.envios.length === 1 && m.cnt('b864_fresco') === 0, m.A);
  m = await corrida({ tx: 'ok', muda: comOp });
  T('1.10 cortesia: não manda nada e não perde nada', m.envios.length === 0 && m.A.st === 'dig' && m.r === true, [m.envios, m.A.st]);
  m = await corrida({ muda: N => { comOp(N); N.sid = 'outro-dep'; } , o: { sid: 'dep-novo', conv: 'c'.repeat(24) } });
  T('1.11 dados da conversa desta mensagem valem sobre o registro novo', m.A.sid === 'dep-novo' && m.A.conv === 'c'.repeat(24) && m.A.opId === '555001', m.A);
  m = await corrida({ muda: N => { delete N.opId; N.st = 'agente'; N.prox = 0; } });
  T('1.12 a digitação parou no meio (agente): não volta para digitação', m.A.st === 'agente', m.A.st); }

/* ---------- 2. troca: link barrado pela trava da etiqueta ---------- */
const TXT = '📌 *Parte 1 de 1* · Troca do seu contrato — é só abrir o link e confirmar 👇 https://exemplo.test/troca864';
const job0 = () => ({ cpf: CPF, t0: Date.now() - 3600000, estado: 'link', fone: FONE, foneP: FONE, nome: 'Fulana', textos: [TXT], enviados: 0, ops: [{ banco: 'C6', propostas: ['1', '2'], link: 'https://exemplo.test/troca864' }] });
async function troca({ env, etq, semPedido, http } = {}) { const m = mundo({ env, http }); await W.f2Db(m.env); await W.etqDb(m.env);
  if (!semPedido) m.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?,?,?,?)').run(FONE, 'gente', Date.now(), JSON.stringify({ fone: FONE, fEnvio: FONE, sid: SID, cpf: CPF, st: 'gente' }));
  if (etq) m.db.prepare('INSERT OR REPLACE INTO etq (fone, v) VALUES (?,?)').run(FONE, JSON.stringify(etq));
  m.avisos = []; m.D = W.portDeps(m.env); m.D.avisa = async (t, x) => { m.avisos.push(t + ' | ' + x); return true; }; m.job = job0(); m.volta = async () => { await W.portJobs(m.D, [m.job]); return m; }; return m; }
{ let m = await troca({ etq: ['T'] }); await m.volta();
  T('2.1 trava 00 T: nada sai para o cliente', m.envios.length === 0, m.envios);
  T('2.2 vira link para mandar à mão, sem hora de envio', m.job.estado === 'link_manual' && !m.job.tEnviou && /trava da etiqueta/.test(m.job.trava864 || ''), m.job);
  T('2.3 aviso com o motivo certo', m.avisos.length === 1 && /^Portabilidade: link para mandar à mão \| …3344: o link da troca NÃO saiu para o cliente — trava da etiqueta \(00 T[^)]*\)\. O texto com o link está no job/.test(m.avisos[0]), m.avisos);
  T('2.4 registro diz que NÃO saiu', /PORT LINK …3344: o link NÃO saiu para o cliente — trava da etiqueta \(00 T[^)]*\) → fica para mandar à mão \(B864\)/.test(m.log('port')) && !/enviada\(s\) ao cliente/.test(m.log('port')), m.log('port'));
  T('2.5 o job foi gravado nesse estado', /link_manual/.test((m.db.prepare("SELECT v FROM kv WHERE k = 'portjob:" + CPF + "'").get() || {}).v || ''));
  await m.volta(); await m.volta();
  T('2.6 voltas seguintes: continua à mão, sem envio, sem aviso repetido e sem "enviado"', m.job.estado === 'link_manual' && m.envios.length === 0 && m.avisos.length === 1 && !/enviada\(s\) ao cliente/.test(m.log('port')), [m.job.estado, m.avisos.length, m.log('port')]);
  m = await troca({ etq: ['T'], env: { B864: '0' } }); await m.volta();
  T('2.7 B864=0, 1ª volta: como antes (envio falhou, tenta de novo)', m.job.estado === 'link' && /envio falhou na mensagem 1/.test(m.log('port')), [m.job.estado, m.log('port')]);
  await m.volta();
  T('2.8 B864=0, 2ª volta: o defeito antigo aparece (contado como enviado sem ter saído) — prova de que o teste pega', m.job.estado === 'enviado' && m.envios.length === 0 && /1 mensagem\(ns\) com link enviada/.test(m.log('port')), [m.job.estado, m.envios.length, m.log('port')]);
  m = await troca({}); await m.volta();
  T('2.9 sem trava: o link sai e o job fica enviado', m.job.estado === 'enviado' && m.envios.length === 1 && m.envios[0].includes('https://exemplo.test/troca864') && m.avisos.length === 0 && +m.job.tEnviou > 0, [m.job.estado, m.envios.length, m.avisos]);
  m = await troca({ http: 500 }); await m.volta();
  T('2.10 erro de envio comum: continua tentando (não vira à mão)', m.job.estado === 'link' && /envio falhou na mensagem 1/.test(m.log('port')) && m.avisos.length === 0, [m.job.estado, m.log('port')]);
  m.http = 200; await m.volta();
  T('2.11 e sai na tentativa seguinte, de verdade', m.job.estado === 'enviado' && m.envios.length === 2, [m.job.estado, m.envios.length]);
  m = await troca({ semPedido: 1 }); await m.volta();
  T('2.12 conversa que não é do Zap: aviso antigo, sem mudança', m.job.estado === 'link_manual' && !m.job.trava864 && m.avisos.length === 1 && /a conversa não é do Zap/.test(m.avisos[0]), [m.job, m.avisos]);
  m = await troca({ etq: ['T'] }); m.job.textos = [TXT, TXT.replace('Parte 1 de 1', 'Parte 2 de 2')]; m.job.enviados = 1; await m.volta();
  T('2.13 trava na 2ª mensagem: também vira à mão e guarda quantas já saíram', m.job.estado === 'link_manual' && m.job.enviados === 1 && m.envios.length === 0, m.job);
  /* trava de outro telefone ou antiga não vale para este job */
  m = await troca({ etq: ['T'] }); await W.portJobs(m.D, [Object.assign(job0(), { cpf: '99988877766', fone: '5511900009999', foneP: '5511900009999' })]); const j2 = job0(); m.db.prepare('DELETE FROM etq').run(); m.noEnvio = async () => { throw new Error('rede caiu'); }; await W.portJobs(m.D, [j2]);
  T('2.14 a trava de um cliente não passa para o seguinte (envio que cai sem resposta)', j2.estado === 'link' && !j2.trava864 && /envio falhou na mensagem 1/.test(m.log('port')), [j2, m.log('port')]); }

console.log('teste_b864: ' + ok + ' ok · ' + er + ' erro(s)'); process.exit(er ? 1 : 0);
