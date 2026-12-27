// Teste do B834 — Compra no ACEITE de qualquer oferta, em todas as campanhas, e a conferência que reenvia os aceites.
// uso: TZ=UTC node --no-warnings nuvem/teste_b834.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Telefones, CPFs e valores inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);
let AGORA = T0; const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b834_teste.mjs', SRC.replace('export default {', 'const WORKER834 = {') + '\nexport { capiNovo, capiEnvia, capiAnuncio, capiAceite834, capiAceiteVarre834 };\n');
const W = await import('/tmp/worker_b834_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const SID686 = '73955cbc-353c-4b8a-85dd-c5b3c6972751';
const F = n => '55119700083' + String(n).padStart(2, '0');           // 13 dígitos (como a tabela anuncio guarda)
const F12 = n => F(n).slice(0, 4) + F(n).slice(5);                    // o mesmo telefone sem o 9
const CPF = n => '000000008' + String(n).padStart(2, '0');
const AD_LISTA = '120250000000000001', AD_MIN200 = '120250000000000003', AD_FORA = '120259999999999999';
const CAMP = [{ id: 'c1', nome: 'CAMPANHA DA LISTA', ads: [AD_LISTA], novo: 70, port: 40, refin: 100, min: 0 }, { id: 'c3', nome: 'LISTA COM MÍNIMO', ads: [AD_MIN200], novo: 70, port: 40, refin: 100, min: 200 }];
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE anuncio (fone TEXT PRIMARY KEY, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', META_CAPI_TOKEN: 'tk', META_DS_990407517225974: 'DS686', B836: '0' /* o Lead junto da Compra tem teste próprio (teste_b836) */, KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { meta: [], recusa: o.recusa || null };
  globalThis.fetch = async (url, op) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/graph\.facebook\.com/.test(u)) { if (!/\/events/.test(u)) return R({}); const ev = (b.data || [])[0] || {}; const reg = { ds: (u.match(/\/(DS\w+|\d+)\/events/) || [])[1], nome: ev.event_name, valor: (ev.custom_data || {}).value, etapa: (ev.custom_data || {}).content_name, clid: (ev.user_data || {}).ctwa_clid, hora: ev.event_time, moeda: (ev.custom_data || {}).currency, canal: ev.action_source, chaves: Object.keys(ev.custom_data || {}).sort().join(',') };
      if (S.recusa && S.recusa(reg)) { S.meta.push(Object.assign({ recusado: 1 }, reg)); return R({ error: { message: 'Invalid parameter' } }, 400); } S.meta.push(reg); return R({ events_received: 1 }); }
    if (/zapresponder/.test(u)) return R({ ok: true, conversations: [], contacts: [] });
    return R({ data: [], meta: {} }); };
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('meta_camp', JSON.stringify(CAMP), AGORA + 30 * DIA);
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:anuncio', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const clique = (n, ad, atras) => db.prepare('INSERT OR REPLACE INTO anuncio (fone, t, v) VALUES (?, ?, ?)').run(F(n), AGORA - (atras == null ? 3 * H : atras), JSON.stringify({ sid: SID686, conv: 'c', source_id: ad, ctwa_clid: 'CLIQUE-' + n, headline: 'x' }));
  const novo = (n, atras, x = {}) => { const P = Object.assign({ fone: F(n), st: 'feito', tipo: 'aceite', tDig: AGORA - atras, lib: '5.000,00', marg: 300 }, x); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(P.fone, P.st, AGORA - atras + MIN, JSON.stringify(P)); return P; };
  const troca = (n, atras, x = {}) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('portjob:' + CPF(n), JSON.stringify(Object.assign({ cpf: CPF(n), t0: AGORA - atras - 5 * MIN, tExtrato: AGORA - atras, estado: 'link', aceite: 'SIM', fone: F12(n), foneP: F12(n), ops: [{ banco: 'BANCO A', troco: 1800 }, { banco: 'BANCO B', troco: 700 }] }, x)), AGORA + 3 * DIA);
  const refin = (n, atras, x = {}) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('refinjob:' + CPF(n), JSON.stringify(Object.assign({ cpf: CPF(n), estado: 'fila', t: AGORA - atras, fone: F(n), valor: 2400 }, x)), AGORA + 3 * DIA);
  const aumento = (n, atras, x = {}) => { const A = Object.assign({ fone: F(n), st: 'dig', tAce: AGORA - atras, libOf: '1.200,00', origem: 'bonus1' /* B1079: aumento oferecido como bônus da simulação normal = cliente que tem outra modalidade; o aceite de quem SÓ tem aumento tem teste próprio (teste_b1079) */ }, x); db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?, ?, ?, ?)').run(A.fone, A.st, 0, JSON.stringify(A)); };
  const clt = (n, atras, x = {}) => { const K = Object.assign({ fone: F(n), st: 'dig', tConta: AGORA - atras, tMod: AGORA - atras, dig: { v: 3200, produto: 'clt' } }, x); db.prepare('INSERT OR REPLACE INTO clt (fone, st, t, v) VALUES (?, ?, ?, ?)').run(K.fone, K.st, 0, JSON.stringify(K)); };
  const marca = n => { try { return JSON.parse(kv('ace834:' + F(n)) || 'null'); } catch (e) { return null; } };
  return { env, S, KVM, kv, cnt, reg, clique, novo, troca, refin, aumento, clt, marca, roda: () => W.capiAceiteVarre834(env) };
}
const seg = t => Math.floor(t / 1000);

// ───── 1. empréstimo novo aceito em campanha da lista ─────
{ const M = mundo(); M.clique(1, AD_LISTA); const P = M.novo(1, 2 * MIN); const r = await W.capiNovo(M.env, P, 'aceite');
  T('1 campanha da lista: o aceite do empréstimo novo manda a Compra (antes só na assinatura)', /^compra \(aceite\) R\$ 1,00 → ok$/.test(r) && M.S.meta.length === 1 && M.S.meta[0].nome === 'Purchase' && M.S.meta[0].valor === 1 && M.S.meta[0].etapa === 'aceite' && M.S.meta[0].clid === 'CLIQUE-1' && M.S.meta[0].ds === 'DS686', [r, M.S.meta]);
  T('1 o evento continua com os mesmos campos de sempre', M.S.meta[0].chaves === 'content_name,currency,value' && M.S.meta[0].moeda === 'BRL' && M.S.meta[0].canal === 'business_messaging', M.S.meta[0]);
  T('1 não repete para o mesmo clique', /já enviado$/.test(await W.capiNovo(M.env, P, 'aceite')) && M.S.meta.length === 1); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B834: '0' } }); M.clique(1, AD_LISTA); const r = await W.capiNovo(M.env, M.novo(1, 2 * MIN), 'aceite');
  T('1 B834 = 0: como antes (campanha da lista só na assinatura)', /campanha especial \(B651\)/.test(r) && M.S.meta.length === 0, [r, M.S.meta]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(1, AD_LISTA); const r = await W.capiNovo(M.env, M.novo(1, 2 * MIN, { marg: 0, semMargem: 1 }), 'aceite');
  T('1 sem margem de empréstimo novo continua sem Compra por este caminho', /sem margem de empréstimo novo/.test(r) && M.S.meta.length === 0, [r, M.S.meta]); }

// ───── 2. a conferência: troca aceita, telefone guardado sem o 9 ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(2, AD_LISTA); M.troca(2, 2 * H); const tA = AGORA - 2 * H; const n = await M.roda();
  T('2 troca aceita há 2 h por cliente de anúncio: 1 Compra de aceite', n === 1 && M.S.meta.length === 1 && M.S.meta[0].nome === 'Purchase' && M.S.meta[0].valor === 1 && M.S.meta[0].etapa === 'aceite' && M.S.meta[0].clid === 'CLIQUE-2', [n, M.S.meta]);
  T('2 a hora do evento é a hora do ACEITE', M.S.meta[0].hora === seg(tA), [M.S.meta[0].hora, seg(tA)]);
  T('2 marca, contadores e registro', M.marca(2) && M.marca(2).r === 'ok' && M.marca(2).p === 'troca' && M.cnt('capi_compra') === 1 && M.cnt('capi_aceite834') === 1 && M.cnt('b834_atrasado') === 1 && /B834 aceite de portabilidade · aceite · valor R\$ 1,00/.test(M.reg()) && /B834 ACEITES: 1 aceite\(s\) de cliente de anúncio em 2 dia\(s\) · 1 ok/.test(M.reg()), [M.marca(2), M.reg().slice(0, 400)]);
  T('2 antes de 5 min a conferência nem olha', (await M.roda()) === 0 && M.S.meta.length === 1);
  AGORA += 6 * MIN; T('2 na volta seguinte não manda de novo', (await M.roda()) === 0 && M.S.meta.length === 1 && M.cnt('capi_compra') === 1); }

// ───── 3. todos os produtos ─────
{ AGORA += 10 * MIN; const M = mundo(); for (const n of [3, 4, 5, 6, 7, 8]) M.clique(n, AD_FORA);
  M.novo(3, 50 * MIN); M.aumento(4, 40 * MIN); M.refin(5, 31 * MIN); M.clt(6, 20 * MIN); M.clt(7, 10 * MIN, { dig: { v: 900, produto: 'fgts' } }); M.novo(8, 5 * MIN, { tipo: 'agente' });
  const n = await M.roda(); const reg = M.reg();
  T('3 empréstimo novo, aumento, refin, CLT, FGTS e digitação pedida pelo agente: 6 Compras', n === 6 && M.S.meta.length === 6 && M.S.meta.every(e => e.nome === 'Purchase' && e.valor === 1 && e.etapa === 'aceite'), [n, M.S.meta.map(e => e.clid)]);
  T('3 na ordem em que os clientes aceitaram', M.S.meta.map(e => e.clid).join() === 'CLIQUE-3,CLIQUE-4,CLIQUE-5,CLIQUE-6,CLIQUE-7,CLIQUE-8', M.S.meta.map(e => e.clid));
  T('3 o registro diz o produto de cada um', /B834 aceite de empréstimo novo/.test(reg) && /B834 aceite de aumento/.test(reg) && /B834 aceite de refinanciamento/.test(reg) && /B834 aceite de CLT/.test(reg) && /B834 aceite de FGTS/.test(reg), reg.slice(0, 600));
  T('3 aceite de menos de 30 min não conta como atrasado', M.cnt('b834_atrasado') === 3 && M.cnt('capi_aceite834') === 6, [M.cnt('b834_atrasado')]); }

{ AGORA += 10 * MIN; const M = mundo(); M.clique(9, AD_LISTA, 5 * H); M.troca(9, 1 * H); M.aumento(9, 3 * H); M.novo(9, 2 * H); const n = await M.roda();
  T('3 cliente que aceitou três coisas: 1 Compra só, na hora do 1º aceite', n === 1 && M.S.meta.length === 1 && M.S.meta[0].hora === seg(AGORA - 3 * H) && M.marca(9).p === 'aumento', [n, M.S.meta, M.marca(9)]); }

// ───── 4. o que NÃO é aceite, ou não é deste anúncio ─────
{ AGORA += 10 * MIN; const M = mundo(); for (const n of [10, 11, 12, 14, 15, 16, 17]) M.clique(n, AD_FORA);
  M.novo(10, 30 * MIN, { tipo: '30min' });                         // digitado sem resposta do cliente
  M.clique(11, AD_FORA, 1 * H); M.aumento(11, 2 * H);              // aceitou ANTES de clicar no anúncio
  M.troca(12, 30 * MIN, { aceite: '' });                           // prévia sem aceite
  M.aumento(13, 30 * MIN);                                         // não veio de anúncio
  M.clique(14, AD_FORA, 8 * DIA); M.novo(14, 30 * MIN);            // clique com mais de 7 dias
  M.troca(15, 30 * MIN, { refaz: 1, aceite: 'conta trocada' });    // pedido refeito
  M.novo(16, 3 * DIA);                                             // aceite fora da janela de 2 dias
  M.clt(17, 30 * MIN, { tConta: 0, dig: { v: 3000, produto: 'clt' } });   // CLT com oferta, sem aceite
  M.novo(18, 30 * MIN, { teste: 1 }); M.clique(18, AD_FORA);       // pedido de teste
  const n = await M.roda();
  T('4 nada disso manda Compra', n === 0 && M.S.meta.length === 0, [n, M.S.meta, M.reg().slice(0, 300)]);
  T('4 e nada fica marcado como tratado', [10, 11, 12, 13, 14, 15, 16, 17, 18].every(k => !M.marca(k))); }

// ───── 5. mínimo da campanha e "já enviado" ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(20, AD_MIN200); M.clique(21, AD_MIN200); M.clique(22, AD_FORA); M.clique(23, AD_FORA); M.clique(24, AD_LISTA);
  M.aumento(20, 30 * MIN, { libOf: '150,00' });                    // valor conhecido abaixo do mínimo da campanha (200)
  M.troca(21, 25 * MIN, { ops: [] });                              // valor ainda não conhecido: o aceite conta
  M.aumento(22, 20 * MIN, { libOf: '80,00' });                     // abaixo do mínimo padrão (100)
  M.novo(23, 15 * MIN); await M.env.KV.put('capi_compra_' + F(23), String(AGORA - 14 * MIN));   // a Compra do aceite já tinha saído na hora
  M.aumento(24, 10 * MIN, { libOf: '50,00' });                     // campanha com mínimo zero: conta
  const n = await M.roda();
  T('5 mínimo por campanha respeitado; valor desconhecido conta; campanha sem mínimo conta', n === 2 && M.S.meta.map(e => e.clid).join() === 'CLIQUE-21,CLIQUE-24', [n, M.S.meta.map(e => e.clid)]);
  T('5 os recusados ficam marcados com o motivo (não são olhados de novo)', M.marca(20).r === 'abaixo de R$ 200' && M.marca(22).r === 'abaixo de R$ 100' && M.marca(23).r === 'já enviado' && M.marca(21).r === 'ok', [M.marca(20), M.marca(22), M.marca(23)]);
  AGORA += 6 * MIN; T('5 volta seguinte: nada novo', (await M.roda()) === 0 && M.S.meta.length === 2); }

// ───── 6. limite por volta ─────
{ AGORA += 10 * MIN; const M = mundo(); for (let n = 30; n < 39; n++) { M.clique(n, AD_FORA); M.aumento(n, (60 - n) * MIN); }
  const n1 = await M.roda();
  T('6 nove aceites: 6 nesta volta, o resto na próxima', n1 === 6 && M.S.meta.length === 6 && /3 para a próxima volta/.test(M.reg()), [n1, M.S.meta.length, M.reg().slice(-200)]);
  AGORA += 6 * MIN; const n2 = await M.roda(); T('6 volta seguinte manda os 3 que faltavam, sem repetir', n2 === 3 && M.S.meta.length === 9 && new Set(M.S.meta.map(e => e.clid)).size === 9, [n2, M.S.meta.length]); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B834_MAX: '2' } }); for (let n = 30; n < 35; n++) { M.clique(n, AD_FORA); M.aumento(n, 20 * MIN); }
  T('6 B834_MAX muda o limite', (await M.roda()) === 2 && M.S.meta.length === 2); }

{ AGORA += 10 * MIN; const M = mundo(); for (let n = 30; n < 44; n++) { M.clique(n, AD_FORA); M.aumento(n, (120 - n) * MIN); await M.env.KV.put('capi_compra_' + F(n), String(AGORA - 60 * MIN)); }
  await M.roda(); AGORA += 6 * MIN; await M.roda(); T('6 catorze clientes que já tinham a Compra: todos marcados em 2 voltas, nada enviado', M.S.meta.length === 0 && [30, 36, 43].every(k => M.marca(k) && M.marca(k).r === 'já enviado'), [M.S.meta.length, M.marca(30), M.marca(43)]);
  M.clique(44, AD_FORA); M.aumento(44, 2 * MIN); AGORA += 6 * MIN; const n = await M.roda();
  T('6 os já tratados não ocupam a volta: o aceite novo sai na hora', n === 1 && M.S.meta.length === 1 && M.S.meta[0].clid === 'CLIQUE-44', [n, M.S.meta]); }

// ───── 7. erro da Meta ─────
{ AGORA += 10 * MIN; const M = mundo({ recusa: () => true }); M.clique(40, AD_FORA); M.aumento(40, 5 * MIN); await M.roda();
  T('7 a Meta recusou: sem marca, sem "já enviado", fica para a próxima volta', !M.marca(40) && !M.KVM.has('capi_compra_' + F(40)) && M.cnt('capi_compra') === 0, [M.marca(40), M.S.meta]);
  M.S.recusa = null; AGORA += 6 * MIN; T('7 na volta seguinte, com a Meta aceitando, a Compra sai', (await M.roda()) === 1 && M.marca(40).r === 'ok' && M.S.meta.filter(e => !e.recusado).length === 1); }
{ AGORA += 10 * MIN; const M = mundo({ recusa: e => e.hora < seg(AGORA - 30 * MIN) }); M.clique(41, AD_FORA, 30 * H); M.aumento(41, 26 * H); const n = await M.roda(); const bons = M.S.meta.filter(e => !e.recusado);
  T('7 a Meta recusa a hora antiga: vai de novo com a hora de agora', n === 1 && M.S.meta.length === 2 && M.S.meta[0].recusado === 1 && M.S.meta[0].hora === seg(AGORA - 26 * H) && bons.length === 1 && bons[0].hora === seg(AGORA) && M.marca(41).r === 'ok' && /a Meta recusou a hora do aceite/.test(M.reg()), [n, M.S.meta, M.marca(41)]); }

// ───── 8. reenvio à mão (os de ontem e os de dias atrás) ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(50, AD_LISTA, 5 * DIA); M.troca(50, 4 * DIA); M.clique(51, AD_FORA, 30 * H); M.aumento(51, 26 * H);
  const n1 = await M.roda(); T('8 no dia a dia a janela é de 2 dias: só o de ontem', n1 === 1 && M.S.meta.length === 1 && M.S.meta[0].clid === 'CLIQUE-51' && M.S.meta[0].hora === seg(AGORA - 26 * H), [n1, M.S.meta]);
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('capi_aceite_refaz', JSON.stringify({ dias: 5 }), AGORA + DIA);
  AGORA += 1 * MIN; const n2 = await M.roda();
  T('8 pedido de reenvio de 5 dias: roda na hora (sem esperar os 5 min) e pega o de 4 dias atrás', n2 === 1 && M.S.meta.length === 2 && M.S.meta[1].clid === 'CLIQUE-50' && M.S.meta[1].hora === seg(AGORA - 4 * DIA - 1 * MIN), [n2, M.S.meta]);
  let R = {}; try { R = JSON.parse(M.kv('capi_aceite_refaz_res') || '{}'); } catch (e) {}
  T('8 o pedido some quando termina e o resumo fica guardado', M.kv('capi_aceite_refaz') === null && R.ok === 1 && R.falta === 0 && /B834 REENVIO DOS ACEITES \(5 dia\(s\)\) terminou/.test(M.reg()), [M.kv('capi_aceite_refaz'), R]); }
{ AGORA += 10 * MIN; const M = mundo(); for (let n = 52; n < 68; n++) { M.clique(n, AD_FORA, 40 * H); M.aumento(n, 30 * H + n * MIN); }
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('capi_aceite_refaz', JSON.stringify({ dias: 2 }), AGORA + DIA);
  const a = await M.roda(); T('8 reenvio grande: 12 por volta e o pedido continua de pé', a === 12 && M.kv('capi_aceite_refaz') !== null, [a]);
  AGORA += 1 * MIN; const b = await M.roda(); T('8 a volta seguinte termina os 16, sem repetir ninguém', b === 4 && M.S.meta.length === 16 && new Set(M.S.meta.map(e => e.clid)).size === 16 && M.kv('capi_aceite_refaz') === null, [b, M.S.meta.length]); }

// ───── 9. clique novo depois de um aceite já contado ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(70, AD_FORA, 3 * DIA); M.aumento(70, 20 * H); await M.roda(); T('9 1º aceite contado', M.S.meta.length === 1 && M.marca(70).r === 'ok');
  AGORA += 2 * H; db.prepare('UPDATE anuncio SET t = ?, v = ? WHERE fone = ?').run(AGORA - 1 * H, JSON.stringify({ sid: SID686, conv: 'c', source_id: AD_LISTA, ctwa_clid: 'CLIQUE-70-NOVO' }), F(70)); M.KVM.delete('capi_compra_' + F(70));   /* o que o B831 faz no clique novo */
  AGORA += 6 * MIN; T('9 clique novo sem aceite novo: nada (o aceite antigo é de antes do clique)', (await M.roda()) === 0 && M.S.meta.length === 1);
  M.troca(70, 10 * MIN); AGORA += 6 * MIN; const n = await M.roda();
  T('9 aceite novo depois do clique novo: Compra no clique novo', n === 1 && M.S.meta.length === 2 && M.S.meta[1].clid === 'CLIQUE-70-NOVO' && M.marca(70).p === 'troca', [n, M.S.meta, M.marca(70)]); }

// ───── 10. hora do evento ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(80, AD_FORA, 6 * DIA + 20 * H); const r1 = await W.capiAceite834(M.env, F(80), 'aumento', 1000, AGORA - 6 * DIA - 18 * H);
  T('10 aceite com mais de 6,5 dias: vai com a hora de agora (a Meta não aceita mais de 7)', r1 === 'ok' && M.S.meta[0].hora === seg(AGORA), [r1, M.S.meta]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(81, AD_FORA); const r1 = await W.capiAceite834(M.env, F12(81), 'clt', 1000, AGORA + 2 * H);
  T('10 hora no futuro é ignorada; telefone sem o 9 acha o clique', r1 === 'ok' && M.S.meta[0].hora === seg(AGORA) && M.S.meta[0].clid === 'CLIQUE-81', [r1, M.S.meta]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(82, AD_FORA); const a = await W.capiEnvia(M.env, F(82), 'lead', 5000, 0);
  T('10 quem não passa a hora continua indo com a hora de agora (Lead, assinatura, pago: nada muda)', a === 'ok' && M.S.meta[0].hora === seg(AGORA) && M.S.meta[0].nome === 'LeadSubmitted', M.S.meta); }

// ───── 11. chaves ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B834: '0' } }); M.clique(90, AD_FORA); M.aumento(90, 20 * MIN); M.troca(90, 20 * MIN);
  T('11 B834 = 0: a conferência não roda e a função não manda', (await M.roda()) === 0 && (await W.capiAceite834(M.env, F(90), 'aumento', 1000, AGORA)) === 'desligado' && M.S.meta.length === 0 && M.kv('ace834_t') === null); }
{ AGORA += 10 * MIN; const M = mundo({ env: { META_CAPI: '0' } }); M.clique(91, AD_FORA); M.aumento(91, 20 * MIN);
  T('11 envio à Meta desligado (META_CAPI = 0): nada sai e nada é marcado', (await M.roda()) === 0 && M.S.meta.length === 0 && !M.marca(91)); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B834_DIAS: '1', B834_MIN: '20' } }); M.clique(92, AD_FORA, 40 * H); M.aumento(92, 30 * H); M.clique(93, AD_FORA); M.aumento(93, 1 * H);
  T('11 B834_DIAS muda a janela', (await M.roda()) === 1 && M.S.meta[0].clid === 'CLIQUE-93');
  M.clique(94, AD_FORA); M.aumento(94, 1 * MIN); AGORA += 10 * MIN; T('11 B834_MIN muda o intervalo', (await M.roda()) === 0); AGORA += 11 * MIN; T('11 passado o intervalo, roda', (await M.roda()) === 1); }
T('11 chave B834 num lugar só (b834On) e usada nos 3 pontos', (SRC.match(/const b834On = env => String\(env\.B834 \|\| '1'\) !== '0';/g) || []).length === 1 && (SRC.match(/b834On\(env\)/g) || []).length === 3, (SRC.match(/b834On\(env\)/g) || []).length);
T('11 a Compra da assinatura e a do pago não mudaram de texto', SRC.includes("content_name = tipo === 'compra' ? 'aceite' : tipo;") && SRC.includes("campanha especial (B651): a Compra só sai na assinatura"));
T('11 a conferência roda no relógio', SRC.includes("ctx.waitUntil(capiAceiteVarre834(env).catch(() => {}));"));
console.log(`B834: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
