// Teste do B830 — documento do Quali: a conferência do robô que passa do prazo de 10 min não se perde mais.
// A resposta atrasada vale, a mesma ordem é repetida e o "em análise" é conferido de novo mesmo depois do 1º aviso.
// uso: TZ=UTC node --no-warnings nuvem/teste_b830.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: telefones, números de proposta e textos inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b830_teste.mjs', SRC.replace('export default {', 'const WORKER830 = {') + '\nexport { docVarre, docRes, docLe, docPoe };\n');
const W = await import('/tmp/worker_b830_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const MIN = 60000, FONE = '5511900000829', CONV = 'aaaaaaaaaaaaaaaaaaaa0829', NUM = 'QUA0000000829', VOID = NUM + '_vteste1';

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { pedidos: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    // New Corban: a proposta do Quali segue "PENDENTE" (é o que ele mostra mesmo com o documento aceito)
    if (/newcorban/.test(u)) { if (/\/proposals\/\d+/.test(u)) return R({ data: { id: 1, stage: 'in_progress', bank_reference: { proposal_number: NUM, bank_status: 'PENDENTE', bank_status_description: '88' } } }); return R({ data: [{ id: 1, stage: 'in_progress', bank_reference: { proposal_number: NUM, bank_status: 'PENDENTE' } }], meta: {} }); }
    return R({ ok: true }); };
  if (o.central !== false) db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('batida_viva', ?, ?)").run(String(AGORA - (o.centralMin || 0) * MIN), AGORA + 864e5);
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const fila = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'doc_pend'").get() || {}).v || '[]'); } catch (e) { return []; } };
  const poeFila = L => db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), AGORA + 7 * 864e5);
  const logs = () => { let t = ''; for (const [k, v] of KVM) if (/^log:/.test(k)) t += v; return t; };
  return { env, S, cnt, fila, poeFila, logs };
}
// documento que o robô anexou no Quali há `rbMin` minutos
const item = (extra = {}) => Object.assign({ id: NUM, t: AGORA - 60 * MIN, t0: AGORA - 60 * MIN, n: 0, tAv: 0, canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', banco: 'Quali', num: NUM, tx: 'anexar no Quali o documento na proposta ' + NUM, arqs: [{ u: 'https://s3.zapresponder.com.br/uploads/teste/a.jpg', mime: 'image/jpeg', c: 'zr' }], rb: 2, tRb: AGORA - 40 * MIN, rbD: 'anexado no Quali: Frente e Verso', oid: NUM + '_teste' }, extra);
const um = M => M.fila().find(x => x.num === NUM);

// ---------- 0. o código mudou e tem chave ----------
T('chave B830 no código', SRC.includes("const b830On = env => String((env && env.B830) || '1') !== '0';"));
T('a resposta atrasada não é mais jogada fora sem olhar', SRC.includes('if (iv.ver !== 1 && !tarde830) continue;') && !SRC.includes('if (iv) { if (iv.ver !== 1) continue;'));

// ---------- 1. a conferência passa do prazo: fica marcada ----------
{ const M = mundo(); M.poeFila([item({ ver: 1, tVer: AGORA - 11 * MIN, void: VOID })]); await W.docVarre(M.env); const it = um(M);
  T('passou de 10 min: conferência marcada como "não voltou" (verTo)', it && it.ver === 3 && it.verTo === 1 && it.void === VOID, it); }
{ const M = mundo({ env: { B830: '0' } }); M.poeFila([item({ ver: 1, tVer: AGORA - 11 * MIN, void: VOID })]); await W.docVarre(M.env); const it = um(M);
  T('B830 = 0: como antes, sem a marca', it && it.ver === 3 && !it.verTo, it); }
{ const M = mundo(); M.poeFila([item({ ver: 1, tVer: AGORA - 5 * MIN, void: VOID })]); await W.docVarre(M.env); const it = um(M);
  T('dentro dos 10 min: continua esperando, sem aviso', it && it.ver === 1 && !it.verTo && !(+it.n > 0), it); }

// ---------- 2. a resposta chega atrasada e vale ----------
{ const M = mundo(); M.poeFila([item({ ver: 3, verTo: 1, tVer: AGORA - 95 * MIN, void: VOID, n: 2, tAv: AGORA - 10 * MIN })]);
  const m = await W.docRes(M.env, [{ id: VOID, r: 'ok', d: 'conferido: Frente e Verso preenchidos · status no banco: Em averbação' }]);
  T('resposta atrasada SEM recusa: caso encerrado, sem novo aviso', m === 1 && !um(M), [m, um(M)]);
  T('contador e registro da resposta atrasada', M.cnt('b830_tarde') === 1 && /chegou depois do prazo \(95 min\)/.test(M.logs()) && /sem recusa/.test(M.logs()), M.logs().slice(-400)); }
{ const M = mundo({ env: { B830: '0' } }); const antes = item({ ver: 3, verTo: 1, tVer: AGORA - 95 * MIN, void: VOID, n: 2, tAv: AGORA - 10 * MIN }); M.poeFila([antes]);
  const m = await W.docRes(M.env, [{ id: VOID, r: 'ok', d: 'conferido: status no banco: Em averbação' }]);
  T('B830 = 0: resposta atrasada continua ignorada (como antes)', m === 0 && JSON.stringify(um(M)) === JSON.stringify(antes), [m, um(M)]); }
{ const M = mundo(); const antes = item({ ver: 3, tVer: AGORA - 95 * MIN, void: VOID, n: 2, tAv: AGORA - 10 * MIN }); M.poeFila([antes]);
  const m = await W.docRes(M.env, [{ id: VOID, r: 'ok', d: 'conferido: status no banco: Em averbação' }]);
  T('conferência que NÃO foi perdida por prazo (sem a marca): resposta ignorada, como antes', m === 0 && JSON.stringify(um(M)) === JSON.stringify(antes) && M.cnt('b830_tarde') === 0, [m, um(M)]); }
{ const M = mundo(); const antes = item({ rb: 5, ver: 3, verTo: 1, tVer: AGORA - 95 * MIN, void: VOID, n: 1, tAv: AGORA - 10 * MIN }); M.poeFila([antes]);
  const m = await W.docRes(M.env, [{ id: VOID, r: 'ok', d: 'conferido: status no banco: Em averbação' }]);
  T('o pedido já mudou de fase (não está mais "anexado"): resposta atrasada ignorada', m === 0 && JSON.stringify(um(M)) === JSON.stringify(antes), [m, um(M)]); }
{ const M = mundo(); M.poeFila([item({ ver: 3, verTo: 1, tVer: AGORA - 50 * MIN, void: VOID, n: 1, tAv: AGORA - 10 * MIN })]);
  await W.docRes(M.env, [{ id: VOID, r: 'ok', d: 'conferido: status no banco: Pendente - baixa qualidade de imagem' }]); const it = um(M);
  T('resposta atrasada COM recusa do banco: mesmo tratamento da resposta no prazo (não aceito → 1 aviso e agente chamado)', (!it || (it.rb === 5 && it.rec === 1)) && /NÃO FOI ACEITO \(Pendente - baixa qualidade de imagem\)/.test(M.logs()) && /pediu o Claude/.test(M.logs()) && M.cnt('b830_tarde') === 1, [it, M.logs().slice(-300)]); }
{ const M = mundo(); M.poeFila([item({ ver: 1, tVer: AGORA - 3 * MIN, void: VOID })]);
  await W.docRes(M.env, [{ id: VOID, r: 'ok', d: 'conferido: status no banco: Pendente - baixa qualidade de imagem' }]); const it = um(M);
  T('…igual ao que a resposta NO PRAZO já fazia', (!it || (it.rb === 5 && it.rec === 1)) && /NÃO FOI ACEITO/.test(M.logs()) && /pediu o Claude/.test(M.logs()) && M.cnt('b830_tarde') === 0, [it, M.logs().slice(-300)]); }
{ const M = mundo(); M.poeFila([item({ ver: 3, verTo: 1, tVer: AGORA - 50 * MIN, void: VOID, n: 1, tAv: AGORA - 10 * MIN })]);
  await W.docRes(M.env, [{ id: VOID, r: 'erro', d: 'a tela aberta não é a do contrato — não mexi' }]); let it = um(M);
  T('resposta atrasada de ERRO do robô: conferência encerrada como antes e sem a marca', it && it.ver === 3 && !it.verTo && it.rb === 2, it);
  await W.docVarre(M.env); it = um(M); T('…e a ordem não é repetida depois de erro', it && it.ver === 3 && !it.nVerTo && M.cnt('b830_denovo') === 0, it); }

// ---------- 3. "o banco ainda está analisando" depois do 1º aviso: confere de novo ----------
{ const M = mundo(); M.poeFila([item({ ver: 3, verTo: 1, tVer: AGORA - 50 * MIN, void: VOID, n: 1, tAv: AGORA - 10 * MIN })]);
  await W.docRes(M.env, [{ id: VOID, r: 'ok', d: 'conferido: status no banco: Aguardando análise documental' }]); let it = um(M);
  T('em análise: espera 15 min (sem ordem aberta)', it && !it.ver && !it.void && it.nVer === 1 && it.tRb === AGORA && it.n === 1, it);
  await W.docVarre(M.env); it = um(M); T('antes dos 15 min: nada novo', it && !it.ver && !it.void, it);
  M.poeFila([Object.assign(it, { tRb: AGORA - 16 * MIN })]); await W.docVarre(M.env); it = um(M);
  T('depois de 15 min: ordem nova de CONFERIR mesmo já tendo aviso dado', it && it.ver === 1 && /^QUA0000000829_v/.test(String(it.void)) && it.void !== VOID && it.tVer === AGORA && it.n === 1, it); }
{ const M = mundo({ env: { B830: '0' } }); M.poeFila([item({ verTo: 1, nVer: 1, n: 1, tAv: AGORA - 10 * MIN, tRb: AGORA - 16 * MIN })]); await W.docVarre(M.env); const it = um(M);
  T('B830 = 0: depois do 1º aviso não confere de novo (como antes)', it && !it.ver && !it.void, it); }

// ---------- 4. a mesma ordem vai de novo enquanto a resposta não vem ----------
const perdida = (x = {}) => item(Object.assign({ ver: 3, verTo: 1, tVer: AGORA - 31 * MIN, void: VOID, n: 1, tAv: AGORA - 5 * MIN }, x));
{ const M = mundo(); M.poeFila([perdida()]); await W.docVarre(M.env); const it = um(M);
  T('30 min sem resposta: a MESMA ordem volta para o robô (mesmo identificador)', it && it.ver === 1 && it.void === VOID && it.tVer === AGORA && it.nVerTo === 1 && it.rb === 2 && it.n === 1, it);
  T('contador e registro da repetição', M.cnt('b830_denovo') === 1 && /mesma ordem de CONFERIR vai de novo \(1ª vez, B830\)/.test(M.logs()), M.logs().slice(-300)); }
{ const M = mundo(); M.poeFila([perdida({ tVer: AGORA - 20 * MIN })]); await W.docVarre(M.env); const it = um(M); T('antes de 30 min: não repete', it && it.ver === 3 && !it.nVerTo, it); }
{ const M = mundo({ centralMin: 10 }); M.poeFila([perdida()]); await W.docVarre(M.env); const it = um(M); T('central do robô parada: não repete (espera a central)', it && it.ver === 3 && !it.nVerTo, it); }
{ const M = mundo(); M.poeFila([perdida({ nVerTo: 6 })]); await W.docVarre(M.env); const it = um(M); T('depois de 6 repetições: para de repetir', it && it.ver === 3 && it.nVerTo === 6, it); }
{ const M = mundo({ env: { B830_N: '0' } }); M.poeFila([perdida()]); await W.docVarre(M.env); const it = um(M); T('B830_N = 0: não repete (a resposta atrasada continua valendo)', it && it.ver === 3 && !it.nVerTo, it); }
{ const M = mundo({ env: { B830: '0' } }); M.poeFila([perdida()]); await W.docVarre(M.env); const it = um(M); T('B830 = 0: não repete', it && it.ver === 3 && !it.nVerTo, it); }
{ const M = mundo(); M.poeFila([perdida({ verTo: 0 })]); await W.docVarre(M.env); const it = um(M); T('item antigo, sem a marca: não repete sozinho', it && it.ver === 3 && !it.nVerTo, it); }
{ const M = mundo(); M.poeFila([perdida({ ver: 2 })]); await W.docVarre(M.env); const it = um(M); T('conferência já concluída: não repete', it && it.ver === 2 && !it.nVerTo, it); }

// ---------- 5. durante a repetição os avisos esperam os 10 min; depois seguem como antes ----------
{ const M = mundo(); M.poeFila([item({ ver: 1, verTo: 1, nVerTo: 1, tVer: AGORA - 5 * MIN, void: VOID, n: 2, tAv: AGORA - 4 * 60 * MIN })]); await W.docVarre(M.env); const it = um(M);
  T('ordem repetida ainda no prazo: espera, sem aviso novo', it && it.ver === 1 && it.n === 2, it); }
{ const M = mundo(); M.poeFila([item({ ver: 1, verTo: 1, nVerTo: 1, tVer: AGORA - 11 * MIN, void: VOID, n: 2, tAv: AGORA - 4 * 60 * MIN })]); await W.docVarre(M.env); const it = um(M);
  T('ordem repetida passou do prazo: volta a "não voltou" e o aviso segue no ritmo de antes', it && it.ver === 3 && it.verTo === 1 && it.n === 3, it); }

// ---------- 6. o caminho de sempre não mudou ----------
{ const M = mundo(); M.poeFila([item({ ver: 1, tVer: AGORA - 3 * MIN, void: VOID })]);
  const m = await W.docRes(M.env, [{ id: VOID, r: 'ok', d: 'conferido: status no banco: Em averbação' }]);
  T('resposta NO PRAZO sem recusa: encerra como antes, sem contar como atrasada', m === 1 && !um(M) && M.cnt('b830_tarde') === 0, [m, um(M)]); }
{ const M = mundo(); M.poeFila([item({ tRb: AGORA - 16 * MIN })]); await W.docVarre(M.env); const it = um(M);
  T('1ª conferência: sai 15 min depois de anexado, como antes', it && it.ver === 1 && /_v/.test(String(it.void)) && !it.verTo && !(+it.n > 0), it); }
{ const M = mundo(); M.poeFila([item({ banco: 'C6', num: '980000829', id: '980000829', ver: 3, verTo: 1, tVer: AGORA - 31 * MIN, void: 'x', n: 1, tAv: AGORA - 5 * MIN })]); await W.docVarre(M.env); const it = M.fila()[0];
  T('C6: nada muda (a conferência pelo robô é só do Quali)', it && it.ver === 3 && !it.nVerTo && M.cnt('b830_denovo') === 0, it); }

console.log('teste_b830: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
