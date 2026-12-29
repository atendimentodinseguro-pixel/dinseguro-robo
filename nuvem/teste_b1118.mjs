// Teste SEM ENVIO da B1118 (Stefany 28/12/2026 08:24, 09:03 e 09:09): a oferta sem empréstimo novo leva a etiqueta do que foi oferecido (08 A, 09 A, 05 O), não a 01 A. Dados inventados. uso: node --no-warnings nuvem/teste_b1118.mjs (W8SRC=outra cópia)
// Código real, com banco, relógio e internet de mentira. A parte do zelador usa o mundo de mentira do teste_b1059.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), le = f => fs.readFileSync(path.join(AQUI, f), 'utf8');
const FONTE = fs.readFileSync(SRC, 'utf8');
const ARQ = os.tmpdir() + '/worker_b1118_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, FONTE.replace('export default {', 'const WORKER8 = {') + '\nexport { f2SimEnvia, f2Pega, et1118, semNovo1118, seg1118, etOf1118, naoA1118, zj1118, zjDecide, ZJ_ET, ZJ_ST, oferta1064, padVarre, ET1118, ZEL_ET, ZEL_ST, F2_ET_A, F2_ST_SIM, F2_ST_LINK };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };
const A01 = W.F2_ET_A, E08 = W.ET1118['08A'], E09 = W.ET1118['09A'], E05 = W.ET1118['05O'];
T('ids das etiquetas: 01 A, 08 A, 09 A e 05 O diferentes', new Set([A01, E08, E09, E05]).size === 4 && [A01, E08, E09, E05].every(x => /^[0-9a-f]{24}$/.test(x)), [A01, E08, E09, E05]);

// ── mundo pequeno para o envio da oferta ──
function mk(envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE etq (fone TEXT PRIMARY KEY, v TEXT, t INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const env = Object.assign({ ZR_API_KEY: 'k', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch(L) { for (const x of L) await x.run(); return []; } } }, envX || {});
  const etq = []; globalThis.fetch = async (url, o) => { const u = String(url); if (/vincular_etiquetas/.test(u)) { try { etq.push(JSON.parse(o.body)); } catch (e) { etq.push({}); } } return new Response('{}', { status: 200 }); };
  return { db, env, etq, postas: () => [].concat(...etq.map(b => b.labels_to_add || [])), cnt: k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0) }; }
const X = () => ({ manda: async () => true, L: async () => {} });
const it = { port: n => ({ tipo: 'port', valor: 300, parcela: 308.19, prazo: 108, origem: 'do Mercantil', contrato: String(n), n }), refin: n => ({ tipo: 'refin', valor: 450, parcela: 120, prazo: 108, origem: 'da FACTA', contrato: 'r' + n, n }), aum: () => ({ tipo: 'aumento', valor: 1653.07, parcela: 42, prazo: 108, n: 9 }) };
let NF = 0; const P0 = (itens, o) => { const F = '55159900011' + String(10 + (++NF)); return Object.assign({ fone: F, fEnvio: F, sid: 'dep6', conv: 'c1', nome: 'Angela', nm: 'Angela', cpf: '00000000191', semMargem: 1, marg: 0, lib: '0,00', oferta: { itens } }, o || {}); };
const novo = { semMargem: 0, marg: 320.5, lib: '12.345,67', parc: '320,50', prazo: 108, banco: 'FACTA', esp: 41, idade: 63 };
const roda = async (itens, o, envX) => { const M = mk(envX); const P = P0(itens, o); let r, erro = ''; try { r = await W.f2SimEnvia(M.env, P, X()); } catch (e) { erro = String((e && e.message) || e); } return Object.assign(M, { P, r, erro }); };

// 1) só troca → 08 A, sem a 01 A
{ const M = await roda([it.port(1), it.port(2)]); T('só troca: envio deu certo', M.r !== false && !M.erro, [M.r, M.erro]); T('só troca → 08 A e nada de 01 A', M.postas().length === 1 && M.postas()[0] === E08, M.etq);
  const g = M.db.prepare('SELECT v FROM etq WHERE fone = ?').get(M.P.fone); T('fica anotado que a nuvem pôs a 08 A (a B780 não repete)', !!g && JSON.parse(g.v).includes('08A'), g); T('conta b1118_etq', M.cnt('b1118_etq') === 1, M.cnt('b1118_etq'));
  T('zelador e B667 sabem: oferta sem empréstimo novo', (await W.naoA1118(M.env, M.P.fone)) === true);
  const Pg = await W.f2Pega(M.env, M.P.fone); Pg.tSim = Date.now() - 9 * 86400000; M.db.prepare('UPDATE f2 SET v = ? WHERE fone = ?').run(JSON.stringify(Pg), M.P.fone); T('oferta de mais de 8 dias não segura a 01 A', (await W.naoA1118(M.env, M.P.fone)) === false);
  Pg.tSim = Date.now() - 3600000; M.db.prepare('UPDATE f2 SET v = ? WHERE fone = ?').run(JSON.stringify(Pg), M.P.fone); M.env.B1118 = '0'; T('chave 0: a consulta volta falsa', (await W.naoA1118(M.env, M.P.fone)) === false); }
// 2) troca + aumento (o caso da foto) → 08 A e 05 O
{ const M = await roda([it.port(1), it.port(2), it.port(3), it.aum()]); const p = M.postas(); T('troca + aumento → 08 A e 05 O, sem a 01 A', p.length === 2 && p.includes(E08) && p.includes(E05) && !p.includes(A01), M.etq); }
// 3) só renovação → 09 A
{ const M = await roda([it.refin(1)]); T('só renovação → 09 A', M.postas().join() === E09, M.etq); }
// 4) só aumento → 05 O
{ const M = await roda([it.aum()]); T('só aumento → 05 O', M.postas().join() === E05, M.etq); }
// 5) troca + renovação + aumento → as três
{ const M = await roda([it.port(1), it.refin(2), it.aum()]); const p = M.postas(); T('troca + renovação + aumento → 08 A, 09 A e 05 O', p.length === 3 && [E08, E09, E05].every(e => p.includes(e)), M.etq); }
// 6) COM empréstimo novo → 01 A, como sempre (com ou sem troca junto)
{ const M = await roda([], novo); T('empréstimo novo: envio deu certo', M.r !== false && !M.erro, [M.r, M.erro]); T('empréstimo novo → 01 A', M.postas().join() === A01, M.etq); T('empréstimo novo: zelador e B667 seguem pondo a 01 A', (await W.naoA1118(M.env, M.P.fone)) === false); }
{ const M = await roda([it.port(1), it.aum()], novo); T('empréstimo novo + troca + aumento → 01 A no envio (a 08 A segue vindo pela B780)', M.postas().join() === A01, M.etq); }
// 7) chaves de desligar
{ const M = await roda([it.port(1), it.aum()], null, { B1118: '0' }); T('B1118 = 0 → 01 A, como era', M.postas().join() === A01 && M.cnt('b1118_etq') === 0, M.etq); }
{ const M = await roda([it.port(1)], null, { ETQ_MARCA: '0' }); T('ETQ_MARCA = 0 (etiquetas da nuvem desligadas) → caminho antigo, 01 A', M.postas().join() === A01, M.etq); }
// 8) funções soltas
T('semNovo1118: sem margem com troca', W.semNovo1118({ semMargem: 1, lib: '0,00', oferta: { itens: [it.port(1)] } }) === true);
T('semNovo1118: liberado zero sem a marca de sem margem', W.semNovo1118({ lib: '0,00', oferta: { itens: [it.aum()] } }) === true);
T('semNovo1118: com valor liberado', W.semNovo1118({ lib: '5.000,00', oferta: { itens: [it.port(1)] } }) === false);
T('semNovo1118: sem item nenhum', W.semNovo1118({ semMargem: 1, lib: '0,00', oferta: { itens: [] } }) === false && W.semNovo1118(null) === false);
T('et1118: item só de margem não conta', W.et1118({}, { semMargem: 1, lib: '0,00', oferta: { itens: [{ tipo: 'margem', valor: 1 }] } }).length === 0);
T('etOf1118: reconhece 08 A, 09 A e 05 O', [E08, E09, E05].every(e => W.etOf1118({}, [e])) && !W.etOf1118({}, [A01]) && !W.etOf1118({}, []) && !W.etOf1118({ B1118: '0' }, [E08]));
// 9) B1064 (01 I antiga com oferta nova): vale com a etiqueta da oferta
{ const E = W.ZEL_ET, S = W.ZEL_ST, t0 = Date.now() - 3600000, m = (t, x) => ({ createdAt: new Date(t).toISOString(), mensagem: { type: 'text', mensagem: x } }); const nos = [m(t0, '1️⃣ Troca do seu contrato: *a partir de R$ 100*')];
  T('B1064 com 01 I + 08 A → vale a régua da simulação', W.oferta1064({}, S.sim, [E.i, E08], nos, []) === t0, W.oferta1064({}, S.sim, [E.i, E08], nos, []));
  T('B1064 com 01 I + 05 O → vale', W.oferta1064({}, S.sim, [E.i, E05], nos, []) === t0);
  T('B1064 com 01 I + 01 A → vale, como antes', W.oferta1064({}, S.sim, [E.i, E.a], nos, []) === t0);
  T('B1064 só com a 01 I → não vale, como antes', W.oferta1064({}, S.sim, [E.i], nos, []) === 0);
  T('B1064 com 01 I + 08 A e B1118 = 0 → não vale, como era', W.oferta1064({ B1118: '0' }, S.sim, [E.i, E08], nos, []) === 0);
  T('B1064 com 01 I + 08 A + 00 K → não vale, como antes', W.oferta1064({}, S.sim, [E.i, E08, E.k], nos, []) === 0);
  T('B1064 com 01 I + 08 A e sem margem dito depois da oferta → não vale', W.oferta1064({}, S.sim, [E.i, E08], nos.concat([m(t0 + 60000, 'Não há margem disponível no momento')]), []) === 0); }

// 10) fechamento da janela de 24 h (zj): a decisão segue igual, só a 01 A sai quando a oferta foi sem empréstimo novo
{ const ZS = W.ZJ_ST, ZA = W.ZJ_ET.A, ag = Date.now(), semN = { cpf: '00000000191', tSim: ag - 3600000, semMargem: 1, lib: '0,00', oferta: { itens: [it.port(1), it.aum()] } }, comN = { cpf: '00000000191', tSim: ag - 3600000, semMargem: 0, lib: '8.000,00', oferta: { itens: [] } };
  const dec = (env, st, L, P) => W.zj1118(env, W.zjDecide([], st, L, P, true), P);
  T('zj: a decisão crua ainda devolve a 01 A (base do teste)', W.zjDecide([], ZS.sim, null, semN, true).add.join() === ZA, W.zjDecide([], ZS.sim, null, semN, true));
  let D = dec({}, ZS.sim, null, semN); T('zj: simulação sem empréstimo novo que sumiu → card igual, sem a 01 A', D.stage === ZS.sim && D.add.length === 0, D);
  D = dec({}, ZS.link, ['awaiting_formalization'], semN); T('zj: link sem assinar de oferta sem empréstimo novo → card igual, sem a 01 A', D.stage === ZS.link && D.add.length === 0, D);
  D = dec({}, ZS.sim, null, comN); T('zj: simulação com empréstimo novo → 01 A, como sempre', D.add.join() === ZA, D);
  D = dec({ B1118: '0' }, ZS.sim, null, semN); T('zj: B1118 = 0 → 01 A, como era', D.add.join() === ZA, D);
  D = dec({}, ZS.sim, null, Object.assign({}, semN, { tSim: ag - 9 * 86400000 })); T('zj: oferta de 9 dias atrás → 01 A', D.add.join() === ZA, D);
  D = dec({}, ZS.sim, null, null); T('zj: sem pedido na nuvem → 01 A, como sempre', D.add.join() === ZA, D);
  D = dec({}, ZS.ass, ['in_progress'], semN); T('zj: quem assinou segue com a 01 D', D.add.length === 1 && D.add[0] === W.ZJ_ET.D, D);
  T('seg1118: vale só com oferta recente sem empréstimo novo', W.seg1118({}, semN) === true && W.seg1118({}, comN) === false && W.seg1118({}, null) === false && W.seg1118({ B1118: '0' }, semN) === false); }

// ── B667 (padronização): card em Simulação sem etiqueta de etapa ──
{ const RealDate = Date; let agora = new RealDate('2026-12-18T12:00:00-03:00').getTime(); globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
  const F = '5584987161616', CT = { _id: 'c'.repeat(24), name: 'Joao', additionalFields: [] };
  const pad = async (P, envX) => { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE ag (fone TEXT PRIMARY KEY, conv TEXT, t INTEGER, visto INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, v TEXT, t INTEGER)');
    const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', PAD_CAD: '0', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get() { return null; }, async put() {}, async delete() {} } }, envX || {});
    db.prepare('INSERT INTO ag (fone, conv, t, visto) VALUES (?,?,?,?)').run(F, 'a'.repeat(24), agora - 10 * 60000, 0); if (P) db.prepare('INSERT INTO f2 (fone, st, v, t) VALUES (?,?,?,?)').run(F, 'sim', JSON.stringify(Object.assign({ fone: F, fEnvio: F, tSim: agora - 3600000 }, P)), agora);
    const CONV = { _id: 'a'.repeat(24), stageId: W.F2_ST_SIM, labels: [], contato: CT, departamento_responsavel_atendimento: 'aba62f5d-8fea-44f5-830a-131a49665d5b' }; const postas = [];
    globalThis.fetch = async (u, o) => { u = String(u); const b = (o && o.body) ? String(o.body) : ''; if (/vincular_etiquetas/.test(u)) { try { postas.push(...(JSON.parse(b).labels_to_add || [])); } catch (e) {} } if (/conversations\/chatId\//.test(u)) return new Response(JSON.stringify({ conversation: CONV }), { status: 200 }); if (/\/v2\/contacts\//.test(u)) return new Response(JSON.stringify({ contact: CT }), { status: 200 }); return new Response('{"ok":true}', { status: 200 }); };
    await W.padVarre(env); return postas; };
  let p = await pad(null); T('B667 sem pedido na nuvem: card Simulação sem etiqueta → 01 A, como antes', p.join() === A01, p);
  p = await pad({ semMargem: 1, lib: '0,00', oferta: { itens: [it.port(1), it.aum()] } }); T('B667 com oferta sem empréstimo novo → não põe a 01 A', !p.includes(A01), p);
  p = await pad({ semMargem: 1, lib: '0,00', oferta: { itens: [it.port(1)] } }, { B1118: '0' }); T('B667 com B1118 = 0 → 01 A, como era', p.join() === A01, p);
  p = await pad({ semMargem: 0, lib: '9.000,00', oferta: { itens: [it.port(1)] } }); T('B667 com empréstimo novo → 01 A', p.join() === A01, p);
  p = await pad({ semMargem: 1, lib: '0,00', tSim: agora - 9 * 86400000, oferta: { itens: [it.port(1)] } }); T('B667 com oferta sem empréstimo novo de 9 dias atrás → 01 A', p.join() === A01, p);
  globalThis.Date = RealDate; }

// ── zelador, no mundo de mentira do teste_b1059 (processo à parte) ──
{ const corta = (t, marca) => { const i = t.indexOf(marca); if (i < 0) throw new Error('teste de base mudou: ' + marca); return t.slice(0, i); };
  const troca = (t, a, b) => { if (!t.includes(a)) throw new Error('teste de base mudou: ' + a); return t.split(a).join(b); };
  let a = corta(le('teste_b1059.mjs'), '{ const conv = tx =>'); a = troca(a, 'etiquetas: []', 'etiquetas: o.et || [], stageId: o.st || ""'); a = troca(a, 'export { zelUm,', 'export { ZEL_ET, ZEL_ST, ET1118, F2_ET_A, zelUm,');
  a = troca(a, 'if (/whatsapp\\/message/.test(u)) { S.zap.push(b); return R({}); }', 'if (/vincular_etiquetas/.test(u)) { (S.etq = S.etq || []).push(...(b.labels_to_add || [])); return R({}); } if (/whatsapp\\/message/.test(u)) { S.zap.push(b); return R({}); }');
  const corpo = a + "\nlet ok4 = 0, er4 = 0; const T4 = (n, c, i) => { if (c) ok4++; else { er4++; console.log('ERRO: ' + n + ' ' + (i === undefined ? '' : JSON.stringify(i).slice(0, 700))); } };\n" + `
const E = W.ZEL_ET, A01 = W.F2_ET_A, E08 = W.ET1118['08A'], E05 = W.ET1118['05O'], OF = '*Resumindo, Carlos:* 📋\\n\\n1️⃣ Troca do contrato: *a partir de R$ 100*\\n\\n3️⃣ *TUDO JUNTO (as 2): a partir de R$ 2.294*';
const ms = (x = []) => [m('usuario', BR(27, 6, 25), 'CPF'), m('bot', BR(27, 6, 27), OF), m('usuario', BR(27, 6, 30), 'Obrigado'), m('atendente', BR(27, 6, 31), 'As 2 opções já estão separadas pra você')].concat(x);
const vai = async (o = {}) => { const M = mundo(Object.assign({ t: BR(27, 8, 1), ms: ms(o.x), et: [E.i, E08], st: W.ZEL_ST.sim }, o)); if (o.f2) M.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?,?,?,?)').run(F, 'sim', o.t || BR(27, 8, 1), JSON.stringify(Object.assign({ fone: F, fEnvio: F, sid: 'sid1', conv: CV }, o.f2))); await M.zel(); return M; };
// B1064 com a etiqueta da oferta no lugar da 01 A
let M = await vai(); T4('01 I antiga + 08 A + oferta na conversa: não fecha como sem margem', !M.fechou() && M.cnt('b1064_oferta') === 1, [M.S.ped, M.reg('zel')]);
M = await vai({ et: [E.i, E05] }); T4('01 I antiga + 05 O + oferta na conversa: não fecha como sem margem', !M.fechou() && M.cnt('b1064_oferta') === 1, M.reg('zel'));
M = await vai({ env: { B1118: '0' } }); T4('B1118 = 0: sem a 01 A fecha, como era', M.fechou(), M.reg('zel'));
M = await vai({ et: [E.i] }); T4('só a 01 I: fecha como antes', M.fechou(), M.reg('zel'));
// fechamento da conversa em fase de simulação: a 01 A só entra quando a oferta teve empréstimo novo
const velha = [m('usuario', BR(24, 9, 0), 'CPF'), m('bot', BR(24, 9, 2), OF)], T0 = BR(27, 10, 0), semNovo = { tSim: BR(24, 9, 2), semMargem: 1, lib: '0,00', oferta: { itens: [{ tipo: 'port', valor: 100, n: 1 }, { tipo: 'aumento', valor: 2194, n: 2 }] } }, comNovo = { tSim: BR(24, 9, 2), semMargem: 0, marg: 300, lib: '11.000,00', oferta: { itens: [] } };
M = await vai({ t: T0, ms: velha, et: [], f2: null }); const fechaSemPedido = M.fechou(), poeSemPedido = (M.S.etq || []).includes(A01);
T4('base do teste: conversa de 3 dias em Simulação fecha e ganha a 01 A (como sempre)', fechaSemPedido && poeSemPedido, [M.S.etq, M.reg('zel')]);
M = await vai({ t: T0, ms: velha, et: [E08, E05], f2: semNovo }); T4('oferta sem empréstimo novo: fecha igual, mas SEM pôr a 01 A', M.fechou() && !(M.S.etq || []).includes(A01), [M.S.etq, M.reg('zel')]);
M = await vai({ t: T0, ms: velha, et: [E08, E05], f2: semNovo, env: { B1118: '0', B1204: '0' } }); T4('B1118 = 0: fecha e põe a 01 A, como era', M.fechou() && (M.S.etq || []).includes(A01), [M.S.etq, M.reg('zel')]);
M = await vai({ t: T0, ms: velha, et: [E08], f2: comNovo }); T4('oferta com empréstimo novo: fecha e põe a 01 A', M.fechou() && (M.S.etq || []).includes(A01), [M.S.etq, M.reg('zel')]);
M = await vai({ t: T0, ms: velha, et: [A01, E08], f2: comNovo }); T4('quem já tem a 01 A: não põe de novo', M.fechou() && !(M.S.etq || []).includes(A01), [M.S.etq, M.reg('zel')]);
` + "\nconsole.log('B18R ' + ok4 + ' ' + er4); process.exit(0);\n";
  const arq = path.join(AQUI, '.tmp_b1118_zel_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo);
  try { const r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); const mm = (r.stdout || '').match(/B18R (\d+) (\d+)/); const linhas = (r.stdout || '').split('\n').filter(l => /^ERRO/.test(l)).join('\n'); if (linhas) console.log(linhas); if (!mm) { er++; console.log('ERRO: a parte do zelador não rodou', (r.stderr || '').slice(0, 1500)); } else { ok += +mm[1]; er += +mm[2]; } } finally { fs.unlinkSync(arq); } }

// ── o trecho está no código, uma vez cada ──
const conta = x => FONTE.split(x).length - 1;
T('envio da oferta usa a regra', conta('const q1118 = et1118(env, P);') === 1);
T('zelador: guarda antes de pôr a 01 A', conta("if (etq === ZEL_ET.a && await naoA1118(env, r.fone)) { etq = ''; e1 = 'B1118 sem a 01 A'; }") === 1);
T('B667: guarda antes de pôr a 01 A', conta("quer = (await naoA1118(env, fone)) ? '' : ZEL_ET.a;") === 1);
T('B1064: aceita a etiqueta da oferta', conta('!(et.includes(ZEL_ET.a) || etOf1118(env, et))') === 1);
T('janela de 24 h: a decisão passa pela regra', conta('const D = zj1118(env, zjDecide(et, st, L, P, b1037On(env)), P);') === 1);
T('chave de desligar', conta("String((env && env.B1118) || '1') !== '0'") === 1);
console.log('teste_b1118: ' + ok + ' certos, ' + er + ' errados'); process.exit(er ? 1 : 0);
