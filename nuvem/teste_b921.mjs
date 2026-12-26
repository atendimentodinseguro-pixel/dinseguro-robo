// Teste SEM ENVIO do B921 (plantão do engenheiro 24/12): a oferta completa (empréstimo novo + troca) já pediu o extrato;
// quando o empréstimo novo segue sozinho com margem do sistema abaixo de R$ 100, a regra da margem baixa (B550) NÃO pede
// o extrato de novo nem começa outra espera de 30 min: o prazo conta do pedido que já foi feito. Dados falsos.
// uso: node --no-warnings nuvem/teste_b921.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const TMP = path.join(os.tmpdir(), 'worker_b921_teste_' + process.pid + '.mjs');
fs.writeFileSync(TMP, SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { f2MbxSegura, f2MbxEspera, f2Resposta, f2Poe, f2Pega, portDeps, agFaz, zrEnvia };\n'); const W = await import(TMP); try { fs.rmSync(TMP); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const RealDate = Date; const base = new RealDate('2026-12-24T15:00:00-03:00').getTime(); let agora = base; globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const MIN = 60000, CPF = '52998224725', CONV = 'a'.repeat(24); let F = '5511900000000', nF = 0;   // um telefone por cenário (a trava de mensagem repetida no dia guarda o telefone na memória do worker)
function mundo(envX) { F = '55119000000' + String(++nF).padStart(2, '0'); const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const posts = [], nc = []; globalThis.fetch = async (u, o) => { u = String(u); const m = (o && o.method) || 'GET'; if (m === 'POST' && /whatsapp\/message/.test(u)) { let b = {}; try { b = JSON.parse(o.body); } catch (e) {} posts.push(b.type === 'video' ? 'VIDEO' : String(b.message || '')); return new Response('{"ok":true}', { status: 200 }); } if (/newcorban|integrations|proposals/.test(u)) { nc.push(m + ' ' + u.replace(/^https?:\/\/[^/]+/, '').slice(0, 60)); return new Response('{"error":"teste"}', { status: 500 }); } return new Response(JSON.stringify({ data: [] }), { status: 200, headers: { 'content-type': 'application/json' } }); };
  const mem = {}; const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AUM_ON: '0', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } }, envX || {});
  const linha = () => { const r = db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(F); return r ? { st: r.st, P: JSON.parse(r.v) } : null; };
  const logs = () => { try { return JSON.parse(mem['log:f2'] || '[]').join('\n'); } catch (e) { return ''; } };
  const cnt = k => { const r = db.prepare('SELECT n FROM cnt WHERE k = ?').get(k); return r ? r.n : 0; };
  return { db, env, posts, nc, linha, logs, cnt }; }
const P0 = x => Object.assign({ st: 'digitando', fone: F, fEnvio: F, sid: 'dep1', conv: CONV, nm: 'Fulana', nome: 'FULANA TESTE', cpf: CPF, banco: 'QUALIBANK', marg: 78.43, lib: '3.329,40', parc: '78,42', prazo: 96, idade: 72, tSt: agora, tSim: agora - 40 * MIN }, x || {});
const pedeExt = p => p.filter(t => t === 'VIDEO' || /extrato/i.test(t));

/* ---------- 0. o código mudou e a chave existe ---------- */
T('0.1 a margem baixa lê a marca do pedido de extrato, com a chave B921', SRC.includes("if (!+P.mbxT && String(env.B921 || '1') !== '0' && +P.extPed921 > 0 && Date.now() - (+P.extPed921) < 6 * 3600000) { P.mbxT = +P.extPed921;"));
const SRC968 = SRC.replace(/, null, qs9\.some\(y => y\.tipo === 'margem'\) \? null : pt9\.map\(y => y\.contrato\)\.filter\(Boolean\)\)/g, ')');   /* a B968 passou a dizer de quais contratos é a troca */
T('0.2 a escolha do cliente na oferta completa marca o pedido de extrato', SRC968.includes("const x921 = await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta — pediu o extrato (portabilidade)'); if (x921 && String(env.B921 || '1') !== '0') P.extPed921 = Date.now();"));
T('0.3 o pedido OFERTA do agente marca gravando só o campo (sem mexer no estado)', SRC968.includes("const x921 = await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta (agente) — pediu o extrato');") && SRC.includes("UPDATE f2 SET v = json_set(v, '$.extPed921', ?2) WHERE fone = ?1"));
T('0.4 a regra B550b (extrato já pedido → não pede de novo) continua igual, logo depois', /B921 = 0 volta ao que era \*\/\n  if \(\+P\.mbxT\) \{ const min0 = Math\.max\(5, \+env\.F2_MBX_MIN \|\| 30\); if \(Date\.now\(\) - \(\+P\.mbxT\) >= min0 \* 60000/.test(SRC));

/* ---------- 1. o caso de 24/12: extrato pedido pela troca há 35 min → digita, sem pedir de novo ---------- */
{ agora = base; const m = mundo(); const marca = agora - 35 * MIN; const P = P0({ extPed921: marca }); await W.f2Poe(m.env, P);
  const r = await W.f2MbxSegura(m.env, P, 'aceite'); const L = m.linha();
  T('1.1 não segura a digitação (o prazo de 30 min já passou desde o pedido da troca)', r === false, r);
  T('1.2 nenhuma mensagem saiu para o cliente (nem texto da margem baixa, nem vídeo, nem pedido padrão)', m.posts.length === 0, m.posts);
  T('1.3 o pedido gravado: prazo contado do pedido da troca, liberado para digitar, continua em digitando', L.st === 'digitando' && L.P.mbxT === marca && L.P.mbxOk === 1 && L.P.mbx921 === 1, { st: L.st, mbxT: L.P.mbxT, ok: L.P.mbxOk });
  T('1.4 o registro diz por quê e o contador subiu', /B921: o extrato já foi pedido a este cliente às 14:25 \(junto da troca\) → não peço de novo/.test(m.logs()) && m.cnt('b921_japediu') === 1, { l: m.logs().slice(-200), c: m.cnt('b921_japediu') });
  T('1.5 chamada de novo no mesmo pedido: continua liberado, sem mensagem', (await W.f2MbxSegura(m.env, L.P, 'aceite')) === false && m.posts.length === 0, m.posts); }

/* ---------- 2. extrato pedido há 5 min → espera CALADA o que falta e digita aos 30 min do pedido ---------- */
{ agora = base; const m = mundo(); const marca = agora - 5 * MIN; const P = P0({ extPed921: marca }); await W.f2Poe(m.env, P);
  const r = await W.f2MbxSegura(m.env, P, 'aceite'); let L = m.linha();
  T('2.1 segura a digitação (ainda faltam 25 min)', r === true && L.st === 'mbx', { r, st: L.st });
  T('2.2 sem mensagem nenhuma ao cliente', m.posts.length === 0, m.posts);
  T('2.3 gravou o prazo contado do pedido da troca e o tipo do aceite', L.P.mbxT === marca && L.P.mbxTipo === 'aceite' && !L.P.mbxOk, L.P);
  T('2.4 registro: B921 + "não peço de novo; esperando"', /B921: o extrato já foi pedido/.test(m.logs()) && /MARGEM BAIXA: extrato já pedido às 14:55 → não peço de novo; esperando \(B550b\)/.test(m.logs()), m.logs().slice(-300));
  agora = base + 10 * MIN; const P2 = await W.f2Pega(m.env, F); const e1 = await W.f2MbxEspera(m.env, P2); L = m.linha();
  T('2.5 aos 15 min do pedido o relógio ainda espera, calado', e1 === 0 && L.st === 'mbx' && m.posts.length === 0, { e1, st: L.st, p: m.posts });
  agora = base + 26 * MIN; const P3 = await W.f2Pega(m.env, F); let e2 = null; try { e2 = await W.f2MbxEspera(m.env, P3); } catch (e) { e2 = 'erro ' + String(e && e.message).slice(0, 80); } L = m.linha();
  T('2.6 aos 31 min do pedido da troca sai da espera e vai digitar com a margem do sistema', e2 === 1 && L.st !== 'mbx' && L.P.mbxOk === 1 && /MARGEM BAIXA: 30 min sem o extrato → digita com a margem do sistema e manda o link \(B550\)/.test(m.logs()), { e2, st: L.st, l: m.logs().slice(-260) });
  T('2.7 em nenhum momento o extrato foi pedido de novo', pedeExt(m.posts).length === 0, m.posts); }

/* ---------- 3. sem a marca: tudo como antes (pede o extrato uma vez e espera 30 min) ---------- */
{ agora = base; const m = mundo(); const P = P0(); await W.f2Poe(m.env, P);
  const r = await W.f2MbxSegura(m.env, P, 'aceite'); const L = m.linha();
  T('3.1 sem pedido anterior: segura e pede o extrato (texto da margem baixa + vídeo + pedido padrão)', r === true && L.st === 'mbx' && m.posts.length === 3 && /margem baixa/.test(m.posts[0]) && m.posts[1] === 'VIDEO' && /Extrato de Empréstimo Consignado/.test(m.posts[2]), { r, st: L.st, p: m.posts.map(t => t.slice(0, 40)) });
  T('3.2 o prazo conta de agora e não há linha do B921', L.P.mbxT === agora && !L.P.mbx921 && !/B921/.test(m.logs()) && m.cnt('b921_japediu') === 0, { t: L.P.mbxT, l: m.logs().slice(-160) }); }

/* ---------- 4. chave desligada: volta ao que era (pede de novo) ---------- */
{ agora = base; const m = mundo({ B921: '0' }); const P = P0({ extPed921: agora - 35 * MIN }); await W.f2Poe(m.env, P);
  const r = await W.f2MbxSegura(m.env, P, 'aceite'); const L = m.linha();
  T('4.1 B921 = 0: pede o extrato de novo e espera 30 min a partir de agora (como antes)', r === true && L.st === 'mbx' && m.posts.length === 3 && L.P.mbxT === agora && !/B921/.test(m.logs()), { r, st: L.st, n: m.posts.length, t: L.P.mbxT }); }

/* ---------- 5. limites ---------- */
{ agora = base; const m = mundo(); const P = P0({ extPed921: agora - 7 * 60 * MIN }); await W.f2Poe(m.env, P);
  const r = await W.f2MbxSegura(m.env, P, 'aceite'); const L = m.linha();
  T('5.1 pedido de extrato de mais de 6 h atrás não conta: pede como antes', r === true && m.posts.length === 3 && L.P.mbxT === agora && !/B921/.test(m.logs()), { r, n: m.posts.length }); }
{ agora = base; const m = mundo(); const P = P0({ extPed921: agora - 35 * MIN, marg: 150 }); await W.f2Poe(m.env, P);
  const r = await W.f2MbxSegura(m.env, P, 'aceite'); const L = m.linha();
  T('5.2 margem de R$ 100 ou mais: a regra da margem baixa nem entra (nada muda)', r === false && !L.P.mbxT && !L.P.mbxOk && m.posts.length === 0 && !/B921/.test(m.logs()), { r, P: L.P.mbxT }); }
{ agora = base; const m = mundo(); const P = P0({ extPed921: agora - 40 * MIN, mbxT: agora - 10 * MIN, mbxTipo: 'aceite', st: 'mbx' }); await W.f2Poe(m.env, P);
  const r = await W.f2MbxSegura(m.env, P, 'aceite'); const L = m.linha();
  T('5.3 a margem baixa já tinha pedido (mbxT): vale o prazo dela, como antes (B550b)', r === true && L.P.mbxT === agora - 10 * MIN && m.posts.length === 0 && !/B921/.test(m.logs()), { r, t: L.P.mbxT - agora }); }
{ agora = base; const m = mundo(); const P = P0({ extPed921: agora - 35 * MIN, extr: { id: 'x', disp: 80, t: agora } }); await W.f2Poe(m.env, P);
  const r = await W.f2MbxSegura(m.env, P, 'aceite');
  T('5.4 extrato já lido: a regra não entra (como antes)', r === false && m.posts.length === 0 && !/B921/.test(m.logs()), r); }
{ agora = base; const m = mundo(); const P = P0({ extPed921: agora - 35 * MIN }); await W.f2Poe(m.env, P);
  const r = await W.f2MbxSegura(m.env, P, 'port');
  T('5.5 troca, refin e aumento continuam fora da regra da margem baixa', r === false && m.posts.length === 0 && !m.linha().P.mbxT, r); }

/* ---------- 6. ponta a ponta: a escolha na oferta completa marca; 31 min depois o empréstimo novo segue sozinho ---------- */
{ agora = base; const m = mundo();
  const itens = [{ n: 1, tipo: 'margem', valor: 3329.4, parcela: 78.42, prazo: 96, banco: 'QUALIBANK' }, { n: 2, tipo: 'port', valor: 100, parcela: 50.1, prazo: 108, origem: 'do Banco Teste', contrato: '9001', banco: 'QUALIBANK' }];
  const P = P0({ st: 'sim', oferta: { itens, t: agora - 2 * MIN } }); await W.f2Poe(m.env, P);
  const io = { manda: async t => { const z = await W.zrEnvia(m.env, P.sid, P.fEnvio, t); return !!(z && z.ok); }, L: async () => {}, folga: 15000 };
  let r = null; try { r = await W.f2Resposta(m.env, P, 'tudo', io); } catch (e) { r = 'erro ' + String(e && e.message).slice(0, 120); } let L = m.linha();
  T('6.1 escolheu tudo: a troca começou e o extrato foi pedido UMA vez (vídeo + pedido padrão)', r === true && pedeExt(m.posts).filter(t => t === 'VIDEO').length === 1 && m.posts.filter(t => /Extrato de Empréstimo Consignado/.test(t)).length === 1, { r, p: m.posts.map(t => t.slice(0, 50)) });
  T('6.2 o pedido gravado tem a hora do pedido de extrato', L && L.P.extPed921 === agora && L.P.oferta && Array.isArray(L.P.oferta.quer), L && { st: L.st, e: L.P.extPed921, q: L.P.oferta.quer });
  const combo = L && L.st === 'ofer';
  T('6.3 empréstimo novo do Quali + troca = combo: o pedido fica esperando a troca (ofer), sem pedir extrato pela margem baixa', combo && !m.posts.some(t => /margem baixa/.test(t)), { st: L && L.st, p: m.posts.map(t => t.slice(0, 40)) });
  const n0 = m.posts.length; agora = base + 31 * MIN;   // a troca esperou os 30 min e não teve oferta → o empréstimo novo segue sozinho
  let s = null; try { s = await W.portDeps(m.env).margemSolo(F); } catch (e) { s = 'erro ' + String(e && e.message).slice(0, 120); } L = m.linha(); const novas = m.posts.slice(n0);
  T('6.4 o empréstimo novo seguiu sozinho', s === 1, s);
  T('6.5 NÃO pediu o extrato de novo (nem texto da margem baixa, nem vídeo, nem pedido padrão)', pedeExt(novas).length === 0, novas.map(t => t.slice(0, 60)));
  T('6.6 não ficou esperando outros 30 min: liberado para digitar com a margem do sistema', L.st !== 'mbx' && L.P.mbxOk === 1 && L.P.mbxT === base && /B921: o extrato já foi pedido a este cliente às 15:00/.test(m.logs()), { st: L.st, ok: L.P.mbxOk, t: L.P.mbxT - base, l: m.logs().slice(-300) }); }

/* ---------- 7. a mesma ponta a ponta com a chave desligada reproduz o defeito (2º pedido de extrato) ---------- */
{ agora = base; const m = mundo({ B921: '0' });
  const itens = [{ n: 1, tipo: 'margem', valor: 3329.4, parcela: 78.42, prazo: 96, banco: 'QUALIBANK' }, { n: 2, tipo: 'port', valor: 100, parcela: 50.1, prazo: 108, origem: 'do Banco Teste', contrato: '9001', banco: 'QUALIBANK' }];
  const P = P0({ st: 'sim', oferta: { itens, t: agora - 2 * MIN } }); await W.f2Poe(m.env, P);
  const io = { manda: async t => { const z = await W.zrEnvia(m.env, P.sid, P.fEnvio, t); return !!(z && z.ok); }, L: async () => {}, folga: 15000 };
  try { await W.f2Resposta(m.env, P, 'tudo', io); } catch (e) {} const n0 = m.posts.length; agora = base + 31 * MIN;
  try { await W.portDeps(m.env).margemSolo(F); } catch (e) {} const L = m.linha(); const novas = m.posts.slice(n0);
  T('7.1 B921 = 0: sem marca no pedido', !L.P.extPed921, L.P.extPed921);
  T('7.2 B921 = 0: a margem baixa pede o extrato de novo e espera mais 30 min (o defeito de 24/12)', L.st === 'mbx' && novas.some(t => /margem baixa/.test(t)) && L.P.mbxT === agora, { st: L.st, p: novas.map(t => t.slice(0, 40)) }); }

/* ---------- 8. pedido OFERTA do agente (combo): marca gravada só no campo; depois o empréstimo novo segue sem pedir de novo ---------- */
{ agora = base; const m = mundo();
  const itens = [{ n: 1, tipo: 'margem', valor: 3329.4, parcela: 78.42, prazo: 96, banco: 'QUALIBANK' }, { n: 2, tipo: 'port', valor: 100, parcela: 50.1, prazo: 108, origem: 'do Banco Teste', contrato: '9001', banco: 'QUALIBANK' }];
  const P = P0({ st: 'sim', oferta: { itens, t: agora - 2 * MIN } }); await W.f2Poe(m.env, P);
  let r = null; try { r = await W.agFaz(m.env, F, CONV, 'OFERTA 1 2'); } catch (e) { r = 'erro ' + String(e && e.message).slice(0, 120); } let L = m.linha();
  T('8.1 OFERTA 1 2 do agente: a troca começou e o extrato foi pedido uma vez', !!r && !/^erro/.test(String(r)) && m.posts.filter(t => /Extrato de Empréstimo Consignado/.test(t)).length === 1 && m.posts.filter(t => t === 'VIDEO').length === 1, { r: JSON.stringify(r).slice(0, 200), p: m.posts.map(t => t.slice(0, 40)) });
  T('8.2 a marca ficou gravada no pedido e o estado não foi mexido por ela', L.P.extPed921 === agora && L.st === 'sim' && Array.isArray(L.P.oferta.quer), { st: L.st, e: L.P.extPed921, q: L.P.oferta && L.P.oferta.quer });
  const n0 = m.posts.length; agora = base + 31 * MIN; let s = null; try { s = await W.portDeps(m.env).margemSolo(F); } catch (e) { s = 'erro ' + String(e && e.message).slice(0, 120); } L = m.linha(); const novas = m.posts.slice(n0);
  T('8.3 31 min depois o empréstimo novo segue sozinho sem pedir o extrato de novo', s === 1 && pedeExt(novas).length === 0 && L.st !== 'mbx' && L.P.mbxOk === 1, { s, st: L.st, p: novas.map(t => t.slice(0, 50)) }); }

console.log('B921: ' + ok + ' certos, ' + er + ' errados');
process.exit(er ? 1 : 0);
