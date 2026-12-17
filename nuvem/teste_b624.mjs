// Teste SEM ENVIO do B624 (oferta completa que parou no meio → a rotina manda o resto; evento da Meta depois do envio). uso: node --no-warnings nuvem/teste_b624.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2SimEnvia, ofertaRestoFila, f2Pega };\n';
fs.writeFileSync('/tmp/worker_b624_teste.mjs', src); const W = await import('/tmp/worker_b624_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
let F = '5515990000001';
function mk(envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)');
  const env = Object.assign({ ZR_API_KEY: 'k', OFERTA_RESTO: '1', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const ordem = []; globalThis.fetch = async (url, o) => { const u = String(url); if (/whatsapp\/message/.test(u)) { ordem.push('zap:' + JSON.parse(o.body).message.slice(0, 40)); return new Response('{}', { status: 200 }); } if (/graph\.facebook/.test(u)) { ordem.push('meta'); return new Response('{"events_received":1}', { status: 200 }); } return new Response('{}', { status: 200 }); };
  return { db, env, ordem }; }
const itens = () => [{ tipo: 'port', valor: 300, parcela: 308.19, prazo: 108, origem: 'do Mercantil', contrato: '1', n: 1 }, { tipo: 'port', valor: 100, parcela: 86.72, prazo: 108, origem: 'do Mercantil', contrato: '2', n: 2 }];
const P0 = () => ({ fone: F, fEnvio: F, sid: 'dep6', conv: 'c1', nome: 'Angela', nm: 'Angela', cpf: '00000000191', semMargem: 1, marg: 0, lib: '0,00', oferta: { itens: itens() } });
const enviadas = o => o.filter(x => x.startsWith('zap:'));
// 1) corte depois da 1ª mensagem
{ const { db, env, ordem } = mk(); let k = 0; const x = { manda: async () => { k++; if (k >= 2) return false; await fetch('https://x/api/whatsapp/message/dep6', { method: 'POST', body: JSON.stringify({ message: 'msg ' + k }) }); return true; }, L: async () => {} };
  const r = await W.f2SimEnvia(env, P0(), x); let P = await W.f2Pega(env, F);
  T('envio pela metade conta como enviado (como antes)', r !== false, r); T('grava o progresso: 1 de 3, pendente', P.oferta.ofPend === 1 && P.oferta.ofEnv === 1 && P.oferta.ofTot === 3, P.oferta);
  ordem.length = 0; T('com menos de 45 s a rotina espera', (await W.ofertaRestoFila(env)) === 0 && !enviadas(ordem).length, ordem);
  P.tSim = Date.now() - 60000; db.prepare('UPDATE f2 SET v = ? WHERE fone = ?').run(JSON.stringify(P), F);
  const n = await W.ofertaRestoFila(env); P = await W.f2Pega(env, F);
  T('manda as 2 que faltavam (opção 2 + resumo)', n === 1 && enviadas(ordem).length === 2 && /2️⃣ Troca/.test(enviadas(ordem)[0]) && /Resumindo/.test(enviadas(ordem)[1]), ordem); T('não fica mais pendente', !P.oferta.ofPend && P.oferta.ofEnv === 3, P.oferta);
  ordem.length = 0; await env.DB.prepare('DELETE FROM kv WHERE k LIKE ?1').bind('ofr:%').run(); T('não repete', (await W.ofertaRestoFila(env)) === 0 && !enviadas(ordem).length, ordem); }
// 2) cliente escreveu depois → não manda o resto
F = '5515990000002';
{ const { db, env, ordem } = mk(); let k = 0; const x = { manda: async () => (++k < 2), L: async () => {} }; await W.f2SimEnvia(env, P0(), x); let P = await W.f2Pega(env, F); P.tSim = Date.now() - 120000; db.prepare('UPDATE f2 SET v = ? WHERE fone = ?').run(JSON.stringify(P), F); db.prepare('INSERT INTO zj (fone, tCli) VALUES (?, ?)').run(F, Date.now() - 30000);
  ordem.length = 0; await W.ofertaRestoFila(env); P = await W.f2Pega(env, F); T('cliente escreveu depois → não manda e limpa', !enviadas(ordem).length && !P.oferta.ofPend, [ordem, P.oferta]); }
// 3) tudo saiu → nada pendente; Meta depois do Zap
F = '5515990000003';
{ const { env, ordem } = mk({ META_CAPI_TOKEN: 'tk' }); const x = { manda: async t => { await fetch('https://x/api/whatsapp/message/dep6', { method: 'POST', body: JSON.stringify({ message: t }) }); return true; }, L: async () => {} };
  await W.f2SimEnvia(env, P0(), x); const P = await W.f2Pega(env, F); T('tudo enviado → sem pendência', !P.oferta.ofPend && P.oferta.ofEnv === 3, P.oferta); const im = ordem.indexOf('meta'); T('evento da Meta (se sair) vem depois das mensagens', im === -1 || im > ordem.lastIndexOf(enviadas(ordem).slice(-1)[0]), ordem); }
// 4) OFERTA_RESTO = 0 → como antes
F = '5515990000004';
{ const { db, env, ordem } = mk({ OFERTA_RESTO: '0' }); let k = 0; const x = { manda: async () => (++k < 2), L: async () => {} }; await W.f2SimEnvia(env, P0(), x); let P = await W.f2Pega(env, F); T('chave 0: não grava progresso', P.oferta.ofPend === undefined && P.oferta.ofEnv === undefined, P.oferta); P.tSim = Date.now() - 60000; P.oferta.ofPend = 1; db.prepare('UPDATE f2 SET v = ? WHERE fone = ?').run(JSON.stringify(P), F); ordem.length = 0; T('chave 0: rotina parada', (await W.ofertaRestoFila(env)) === 0 && !enviadas(ordem).length); }
// 6) padrão (sem a chave) = só anota
{ F = '5515990000006'; const { db, env, ordem } = mk(); env.OFERTA_RESTO = 'anota'; let k = 0; const x = { manda: async () => (++k < 2), L: async () => {} }; await W.f2SimEnvia(env, P0(), x); let P = await W.f2Pega(env, F); T('padrão grava o progresso', P.oferta.ofPend === 1, P.oferta); P.tSim = Date.now() - 60000; db.prepare('UPDATE f2 SET v = ? WHERE fone = ?').run(JSON.stringify(P), F); ordem.length = 0; await W.ofertaRestoFila(env); P = await W.f2Pega(env, F); const lf = JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'log:f2'").get() || {}).v || '[]'); T('padrão: só anota, não manda', !enviadas(ordem).length && !P.oferta.ofPend && lf.some(l => /SÓ ANOTA/.test(l)), [ordem, lf]); }
// 5) passou de 30 min → desiste
F = '5515990000005';
{ const { db, env, ordem } = mk(); let k = 0; const x = { manda: async () => (++k < 2), L: async () => {} }; await W.f2SimEnvia(env, P0(), x); let P = await W.f2Pega(env, F); P.tSim = Date.now() - 31 * 60000; db.prepare('UPDATE f2 SET v = ? WHERE fone = ?').run(JSON.stringify(P), F); ordem.length = 0; await W.ofertaRestoFila(env); P = await W.f2Pega(env, F); T('mais de 30 min → não manda', !enviadas(ordem).length && !P.oferta.ofPend, ordem); }
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
T('rotina registrada no relógio e na fila', /ofertaRestoFila: e => ofertaRestoFila\(e\)/.test(s) && /jobQ\(env, 'ofertaRestoFila'\)/.test(s));
console.log('B624:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
