// Teste da B1098 — o aceite de AUMENTO só conta "tem outra modalidade" (B1079) quando a outra proposta ainda vale: não conta se o banco recusou por margem, reprovou ou cancelou, nem se a troca ficou sem banco.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1098.mjs   (WORKER_SRC=/caminho/worker.js roda contra outro código)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Telefones, CPFs, propostas e valores inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 27, 18, 0, 0);
let AGORA = T0; const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER_SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1098_teste_' + process.pid + '.mjs', SRC.replace('export default {', 'const WORKER1098 = {') + '\nexport { capiNovo, capiEnvia, capiAnuncio, capiAceite834, capiAceiteVarre834 };\n');
const W = await import('/tmp/worker_b1098_teste_' + process.pid + '.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const SID686 = '73955cbc-353c-4b8a-85dd-c5b3c6972751';
const F = n => '5511970007' + String(n).padStart(3, '0');            // 13 dígitos (como a tabela anuncio guarda)
const F12 = n => F(n).slice(0, 4) + F(n).slice(5);                    // o mesmo telefone sem o 9
const CPF = n => '00000007' + String(n).padStart(3, '0');
const AD = '120259999999999999';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE anuncio (fone TEXT PRIMARY KEY, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map(); const S = { meta: [], sql: [], quebra: o.quebra || null };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', META_CAPI_TOKEN: 'tk', META_DS_990407517225974: 'DS686', B836: '0' /* o Lead junto da Compra tem teste próprio (teste_b836); aqui liga só onde o teste pede */, KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; S.sql.push(sql); const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { if (S.quebra && S.quebra(sql)) throw new Error('D1 fora do ar (teste)'); try { return { results: db.prepare(sql).all(...a) }; } catch (e) { S.erroSql = String(e.message); return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/graph\.facebook\.com/.test(u)) { if (!/\/events/.test(u)) return R({}); const ev = (b.data || [])[0] || {}; S.meta.push({ nome: ev.event_name, valor: (ev.custom_data || {}).value, etapa: (ev.custom_data || {}).content_name, clid: (ev.user_data || {}).ctwa_clid, hora: ev.event_time }); return R({ events_received: 1 }); }
    if (/zapresponder/.test(u)) return R({ ok: true, conversations: [], contacts: [] });
    return R({ data: [], meta: {} }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:anuncio', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const clique = (n, atras) => db.prepare('INSERT OR REPLACE INTO anuncio (fone, t, v) VALUES (?, ?, ?)').run(F(n), AGORA - (atras == null ? 3 * H : atras), JSON.stringify({ sid: SID686, conv: 'c', source_id: AD, ctwa_clid: 'CLIQUE-' + n, headline: 'x' }));
  // pedido da nuvem (tabela f2) sem aceite: só mostra o que o cliente tem. o.t = coluna t (padrão: 10 min atrás); o.chave = telefone da linha (padrão: 13 dígitos)
  const pedido = (n, x = {}, o2 = {}) => { const P = Object.assign({ fone: F(n), cpf: CPF(n), st: 'sim', lib: '0,00', parc: '0,00', marg: 0 }, x); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(o2.chave || P.fone, P.st, o2.t == null ? AGORA - 10 * MIN : o2.t, JSON.stringify(P)); return P; };
  const novo = (n, atras, x = {}) => pedido(n, Object.assign({ st: 'feito', tipo: 'aceite', tDig: AGORA - atras, lib: '5.000,00', marg: 300 }, x), { t: AGORA - atras + MIN });
  const troca = (n, atras, x = {}) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('portjob:' + CPF(n), JSON.stringify(Object.assign({ cpf: CPF(n), t0: AGORA - atras - 5 * MIN, tExtrato: AGORA - atras, estado: 'link', aceite: 'SIM', fone: F12(n), foneP: F12(n), ops: [{ banco: 'BANCO A', troco: 1800 }, { banco: 'BANCO B', troco: 700 }] }, x)), AGORA + 3 * DIA);
  const refin = (n, atras, x = {}) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('refinjob:' + CPF(n), JSON.stringify(Object.assign({ cpf: CPF(n), estado: 'fila', t: AGORA - atras, fone: F(n), valor: 2400 }, x)), AGORA + 3 * DIA);
  const aumento = (n, atras, x = {}) => { const A = Object.assign({ fone: F(n), cpf: CPF(n), origem: 'sem', st: 'dig', tAce: AGORA - atras, libOf: '1.200,00' }, x); db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?, ?, ?, ?)').run(A.fone, A.st, 0, JSON.stringify(A)); };
  const clt = (n, atras, x = {}) => { const K = Object.assign({ fone: F(n), st: 'dig', tConta: AGORA - atras, tMod: AGORA - atras, dig: { v: 3200, produto: 'clt' } }, x); db.prepare('INSERT OR REPLACE INTO clt (fone, st, t, v) VALUES (?, ?, ?, ?)').run(K.fone, K.st, 0, JSON.stringify(K)); };
  const marca = n => { try { return JSON.parse(kv('ace834:' + F(n)) || 'null'); } catch (e) { return null; } };
  const so = n => { try { return JSON.parse(kv('so1079:' + F(n)) || 'null'); } catch (e) { return null; } };
  const compras = () => S.meta.filter(e => e.nome === 'Purchase'), leads = () => S.meta.filter(e => e.nome !== 'Purchase');
  return { env, S, KVM, kv, cnt, reg, clique, pedido, novo, troca, refin, aumento, clt, marca, so, compras, leads, roda: () => W.capiAceiteVarre834(env) };
}
const seg = t => Math.floor(t / 1000);
const PORT = [{ n: 1, tipo: 'port', valor: 900 }], AUMI = n => ({ n, tipo: 'aumento', valor: 1200 });

db.exec("CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
// linha do tempo de uma proposta: [[há quanto tempo, texto], ...]
const LT = (prop, linhas, o = {}) => { let i = 0; for (const [atras, tx] of linhas) db.prepare('INSERT OR REPLACE INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(prop + ':' + (i++) + ':' + atras + ':' + tx.slice(0, 12), AGORA - atras, '', '', '', prop, o.banco || 'BANCO', o.tipo || 'banco', 'New Corban · observação do banco', tx); };
const MFRUST = (n, num, o = {}) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('mfrust:' + (o.sem9 ? F12(n) : F(n)), JSON.stringify({ t: AGORA - 30 * MIN, id: 1, num, bn: 'BANCO', parc: 78.42, disp: 0 }), AGORA + 30 * DIA);
const FALHA = /PENDENTE|N[ÃA]O lida|n[ãa]o apareceu|n[ãa]o assumiu|falhou|PAROU|precisa do computador|sem resultado|n[ãa]o consegui|n[ãa]o deu|caminho antigo|erro ao|travou|recusou|HTTP [45]\d\d/i;
const MARG = [{ n: 1, tipo: 'margem', valor: 3300 }];
// pedido antigo (fora da janela de 2 dias) de empréstimo novo digitado, com a proposta num
const NOVO = (M, n, num, x = {}) => M.pedido(n, Object.assign({ st: 'fim', tipo: 'aceite', tSim: AGORA - 3 * DIA, tDig: AGORA - 3 * DIA + H, tLink: AGORA - 3 * DIA + H, lib: '3.329,40', libReal: '3.329,40', marg: 78.43, banco: 'BANCO', tabela: '000644 Novo Sem Seguro 96x', proposta: num, oferta: { itens: MARG, quer: [1], tQuer: AGORA - 3 * DIA } }, x), { t: AGORA - 3 * DIA });
const RECUSA = [[3 * DIA - H, 'Proposta Cadastrada'], [40 * MIN, 'Proposta Assinada'], [39 * MIN, 'Aguardando Averbação'], [38 * MIN, 'Margem consignável excedida']];

// ───── 1. o caso real de 27/12: empréstimo novo com margem excedida, troca sem banco, aceite de aumento ─────
{ const M = mundo({ env: { B836: '1' } }); M.clique(1);
  NOVO(M, 1, 'QUA0000000001', { oferta: { itens: [{ n: 1, tipo: 'margem', valor: 3300 }, { n: 2, tipo: 'port', valor: 100 }], quer: [1, 2], tQuer: AGORA - 3 * DIA } });
  LT('QUA0000000001', RECUSA); MFRUST(1, 'QUA0000000001'); M.troca(1, 3 * DIA, { estado: 'erro', erro: 'nenhum banco deu oferta', ops: [] }); M.aumento(1, 25 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('1 nenhuma Compra e nenhum Lead', n === 0 && M.S.meta.length === 0, [n, M.S.meta]);
  T('1 anotado com os dois motivos, no contador novo', !!M.so(1) && /margem recusada pelo banco/.test(M.so(1).m98) && /troca sem banco/.test(M.so(1).m98) && M.so(1).p === 'aumento' && M.cnt('b1098_outra_morta') === 1 && M.cnt('b1079_so_aumento') === 0, [M.so(1), M.cnt('b1098_outra_morta'), M.cnt('b1079_so_aumento')]);
  T('1 a linha do registro diz por quê', /B1098: aceite de aumento de cliente cuja outra proposta não vale mais \((margem recusada pelo banco · troca sem banco|troca sem banco · margem recusada pelo banco)\) → sem Compra e sem Lead/.test(M.reg()), M.reg().slice(0, 500));
  T('1 o resumo da volta conta à parte', /B834 ACEITES: 0 aceite\(s\)[^\n]*· 1 de aumento com a outra proposta sem valer, de fora \(B1098\)/.test(M.reg()) || !/B834 ACEITES/.test(M.reg()), M.reg().slice(0, 500));
  T('1 o aceite não fica marcado e as linhas não viram falha para o engenheiro', !M.marca(1) && !M.reg().split('\n').filter(l => /B1098|B1079/.test(l)).some(l => FALHA.test(l)), M.reg().slice(0, 500));
  AGORA += 6 * MIN; const n2 = await M.roda();
  T('1 na volta seguinte não anota de novo', n2 === 0 && M.S.meta.length === 0 && M.cnt('b1098_outra_morta') === 1 && (M.reg().match(/B1098: aceite/g) || []).length === 1, [n2, M.cnt('b1098_outra_morta')]); }

// ───── 2. o banco seguiu com a proposta depois da margem excedida: vale ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(2); NOVO(M, 2, 'QUA0000000002'); LT('QUA0000000002', RECUSA.concat([[20 * MIN, 'Aguardando Averbação']])); M.aumento(2, 15 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('2 a linha mais nova é de andamento: o empréstimo novo vale e a Compra do aceite sai', n === 1 && M.compras().length === 1 && /com outra modalidade: empréstimo novo \(B1079\)/.test(M.reg()) && M.cnt('b1098_outra_morta') === 0 && !M.so(2), [n, M.S.meta, M.reg().slice(0, 300)]); }

// ───── 3. reprovada ou cancelada ─────
for (const [k, tx] of [[30, 'REP · REPROVADA · CANCELADO'], [31, '123456 - CANCELADO - POLITICA INTERNA'], [32, 'CANCELADA'], [33, 'Reprovado Política Interna 12'], [34, 'Proposta reprovada devido a analise da proposta']]) { AGORA += 10 * MIN; const M = mundo(); M.clique(k); NOVO(M, k, 'P' + k); LT('P' + k, [[2 * DIA, 'Proposta Cadastrada'], [5 * H, 'APROVADA'], [3 * H, tx]]); M.aumento(k, 20 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('3 "' + tx + '": sem Compra, motivo proposta reprovada ou cancelada', n === 0 && M.S.meta.length === 0 && !!M.so(k) && M.so(k).m98 === 'proposta reprovada ou cancelada' && M.cnt('b1098_outra_morta') === 1, [n, M.S.meta, M.so(k)]); }

// ───── 4. só a marca de margem frustrada (B700), sem linha do tempo ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(40); NOVO(M, 40, 'F40'); MFRUST(40, 'F40'); M.aumento(40, 20 * MIN, { origem: 'ag' });
  M.clique(41); NOVO(M, 41, 'F41'); MFRUST(41, 'F41', { sem9: 1 }); M.aumento(41, 18 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('4 marca de margem frustrada da mesma proposta (telefone com e sem o 9): sem Compra', n === 0 && M.S.meta.length === 0 && M.so(40) && M.so(40).m98 === 'margem recusada pelo banco' && M.so(41) && M.so(41).m98 === 'margem recusada pelo banco' && M.cnt('b1098_outra_morta') === 2, [n, M.so(40), M.so(41)]); }

// ───── 5. marca de margem frustrada de OUTRA proposta não derruba esta ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(50); NOVO(M, 50, 'F50'); MFRUST(50, 'OUTRA999'); M.aumento(50, 20 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('5 a marca é de outra proposta: o empréstimo novo vale e a Compra sai', n === 1 && M.compras().length === 1 && !M.so(50), [n, M.S.meta]); }

// ───── 6. textos que NÃO derrubam ─────
{ AGORA += 10 * MIN; const M = mundo(); const TX = ['CONSULTA MARGEM', 'AND · CONSULTA MARGEM · CONCLUÍDO', '123456 - AJUSTE DE MARGEM - Análise documental concluída.', 'AJUSTE DE MARGEM - AUTORIZADO', 'PEN · AJUSTAR MARGEM · CONCLUÍDO', 'A proposta não foi cancelada', '147'];
  TX.forEach((tx, i) => { const k = 60 + i; M.clique(k); NOVO(M, k, 'V' + k); LT('V' + k, [[2 * DIA, 'Proposta Cadastrada'], [3 * H, tx]]); M.aumento(k, (30 - i) * MIN, { origem: 'ag' }); });
  let n = await M.roda(); AGORA += 6 * MIN; n += await M.roda();
  T('6 consulta de margem, ajuste de margem, "não foi cancelada" e código solto: a proposta vale e as 7 Compras saem', n === 7 && M.compras().length === 7 && M.cnt('b1098_outra_morta') === 0, [n, M.compras().length, M.reg().slice(0, 300)]); }

// ───── 7. empréstimo novo morto, mas a troca anda: vale pela troca ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(70); NOVO(M, 70, 'P70', { oferta: { itens: [{ n: 1, tipo: 'margem', valor: 3300 }, { n: 2, tipo: 'port', valor: 900 }], quer: [1, 2], tQuer: AGORA - 3 * DIA } }); LT('P70', RECUSA); M.troca(70, 3 * DIA, { estado: 'enviado' }); M.aumento(70, 20 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('7 a troca foi enviada ao banco: a Compra sai com "portabilidade"', n === 1 && M.compras().length === 1 && /com outra modalidade: portabilidade \(B1079\)/.test(M.reg()) && !M.so(70), [n, M.S.meta, M.reg().slice(0, 300)]); }

// ───── 8. só troca ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(80); M.troca(80, 3 * DIA, { estado: 'erro', erro: 'nenhum banco deu oferta', ops: [] }); M.aumento(80, 20 * MIN, { origem: 'ag' });
  M.clique(81); M.troca(81, 3 * DIA, { estado: 'erro', erro: 'QUALIBANK: Não é permitido portar contrato do próprio banco', ops: [] }); M.aumento(81, 19 * MIN, { origem: 'ag' });
  M.clique(82); M.troca(82, 3 * DIA, { estado: 'erro', erro: 'API: tempo esgotado' }); M.aumento(82, 18 * MIN, { origem: 'ag' });
  M.clique(83); M.troca(83, 3 * DIA, { estado: 'enviado', erro: 'nenhum banco deu oferta' }); M.aumento(83, 17 * MIN, { origem: 'ag' });
  M.clique(84); M.pedido(84, { oferta: { itens: PORT.concat([AUMI(2)]) } }); M.aumento(84, 16 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('8 troca sem banco (2 motivos): sem Compra', M.S.meta.filter(e => ['CLIQUE-80', 'CLIQUE-81'].includes(e.clid)).length === 0 && M.so(80) && M.so(80).m98 === 'troca sem banco' && M.so(81) && M.so(81).m98 === 'troca sem banco', [M.S.meta, M.so(80), M.so(81)]);
  T('8 erro técnico, troca enviada (com texto de erro velho) e troca só ofertada: valem, 3 Compras', n === 3 && M.compras().map(e => e.clid).sort().join() === 'CLIQUE-82,CLIQUE-83,CLIQUE-84', [n, M.compras()]); }

// ───── 9. oferta de troca no pedido, com o pedido de troca do cliente sem banco ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(90); M.pedido(90, { oferta: { itens: PORT.concat([AUMI(2)]) } }); M.troca(90, 3 * DIA, { estado: 'erro', erro: 'nenhum banco deu oferta', ops: [], aceite: '' }); M.aumento(90, 20 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('9 a troca ofertada já foi tentada e ficou sem banco: sem Compra', n === 0 && M.S.meta.length === 0 && M.so(90) && M.so(90).m98 === 'troca sem banco', [n, M.S.meta, M.so(90)]); }

// ───── 10. empréstimo novo só ofertado ou simulado (nada digitado): vale, como na B1079 ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(100); M.pedido(100, { oferta: { itens: MARG.concat([AUMI(2)]) } }); M.aumento(100, 20 * MIN, { origem: 'ag' });
  M.clique(101); M.pedido(101, { lib: '6.000,00', marg: 200 }); M.aumento(101, 19 * MIN);
  const n = await M.roda();
  T('10 sem proposta digitada não há o que conferir: 2 Compras', n === 2 && M.compras().length === 2 && M.cnt('b1098_outra_morta') === 0, [n, M.S.meta]); }

// ───── 11. outro aceite na janela (o aumento veio primeiro) ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(110); M.aumento(110, 60 * MIN); M.troca(110, 30 * MIN, { estado: 'erro', erro: 'nenhum banco deu oferta', ops: [] });
  M.clique(111); M.aumento(111, 60 * MIN); M.troca(111, 30 * MIN);
  const n = await M.roda();
  T('11 aceitou a troca depois e ela ficou sem banco: o aceite de aumento não conta', M.S.meta.filter(e => e.clid === 'CLIQUE-110').length === 0 && M.so(110) && M.so(110).m98 === 'troca sem banco', [M.S.meta, M.so(110)]);
  T('11 aceitou a troca depois e ela anda: conta, como na B1079', n === 1 && M.compras().length === 1 && M.compras()[0].clid === 'CLIQUE-111', [n, M.compras()]); }

// ───── 12. aumento oferecido como bônus ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(120); M.aumento(120, 20 * MIN, { origem: 'bonus1' });
  M.clique(121); NOVO(M, 121, 'P121'); LT('P121', RECUSA); M.aumento(121, 19 * MIN, { origem: 'bonus1' });
  const n = await M.roda();
  T('12 bônus sem registro de outra proposta: conta como antes; bônus de quem teve a proposta recusada: não conta', n === 1 && M.compras().length === 1 && M.compras()[0].clid === 'CLIQUE-120' && M.so(121) && M.so(121).m98 === 'margem recusada pelo banco', [n, M.S.meta, M.so(121)]); }

// ───── 13. refinanciamento ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(130); M.refin(130, 3 * DIA, { estado: 'erro', erro: 'recusado pelo banco: 123 erro: operação não permitida' }); M.aumento(130, 20 * MIN, { origem: 'ag' });
  M.clique(131); M.refin(131, 3 * DIA, { estado: 'enviado' }); M.aumento(131, 19 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('13 refinanciamento que o banco recusou não conta; o enviado conta', n === 1 && M.compras().length === 1 && M.compras()[0].clid === 'CLIQUE-131' && M.so(130) && M.so(130).m98 === 'refinanciamento recusado pelo banco', [n, M.S.meta, M.so(130)]); }

// ───── 14. chave de desligar ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B1098: '0' } }); M.clique(140); NOVO(M, 140, 'P140'); LT('P140', RECUSA); MFRUST(140, 'P140'); M.troca(140, 3 * DIA, { estado: 'erro', erro: 'nenhum banco deu oferta', ops: [] }); M.aumento(140, 20 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('14 com B1098 = 0 volta à B1079: o mesmo caso manda a Compra com a outra modalidade', n === 1 && M.compras().length === 1 && /com outra modalidade: [^()]+ \(B1079\)/.test(M.reg()) && M.cnt('b1098_outra_morta') === 0 && !M.S.sql.some(q => /FROM lt WHERE/.test(q)), [n, M.S.meta, M.reg().slice(0, 300)]); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B1079: '0' } }); M.clique(141); M.aumento(141, 20 * MIN);
  const n = await M.roda();
  T('14 com B1079 = 0 a B1098 também não age (aceite de aumento volta a contar sempre)', n === 1 && M.compras().length === 1 && !M.S.sql.some(q => /FROM lt WHERE/.test(q)), [n, M.S.meta]); }

// ───── 15. a leitura da linha do tempo quebra: espera a próxima volta ─────
{ AGORA += 10 * MIN; let quebrado = true; const M = mundo({ quebra: q => quebrado && /FROM lt WHERE/.test(q) }); M.clique(150); NOVO(M, 150, 'P150'); LT('P150', RECUSA); M.aumento(150, 20 * MIN, { origem: 'ag' });
  M.clique(151); M.novo(151, 15 * MIN); M.clique(152); M.aumento(152, 14 * MIN);
  const n1 = await M.roda();
  T('15 com a leitura quebrada: o aceite de aumento com proposta digitada não sai, não é anotado e não fica marcado', M.S.meta.filter(e => e.clid === 'CLIQUE-150').length === 0 && !M.so(150) && !M.marca(150) && M.cnt('b1098_outra_morta') === 0, [M.S.meta, M.so(150)]);
  T('15 os outros aceites da mesma volta saem normalmente', n1 === 1 && M.compras().length === 1 && M.compras()[0].clid === 'CLIQUE-151', [n1, M.compras()]);
  quebrado = false; AGORA += 6 * MIN; const n2 = await M.roda();
  T('15 na volta seguinte, com a leitura de volta, decide: sem Compra e anotado', n2 === 0 && M.S.meta.filter(e => e.clid === 'CLIQUE-150').length === 0 && M.so(150) && M.so(150).m98 === 'margem recusada pelo banco' && M.cnt('b1098_outra_morta') === 1 && M.so(152) && !M.so(152).m98 && M.cnt('b1079_so_aumento') === 1, [n2, M.so(150), M.so(152), M.cnt('b1079_so_aumento')]); }

// ───── 16. nuvem sem a tabela da linha do tempo ─────
{ AGORA += 10 * MIN; const M = mundo(); const p0 = M.env.DB.prepare; M.env.DB.prepare = sql => /FROM lt WHERE/.test(sql) ? { bind() { return this; }, async all() { throw new Error('D1_ERROR: no such table: lt: SQLITE_ERROR'); } } : p0(sql);
  M.clique(160); NOVO(M, 160, 'P160'); M.aumento(160, 20 * MIN, { origem: 'ag' }); M.clique(161); NOVO(M, 161, 'P161'); MFRUST(161, 'P161'); M.aumento(161, 19 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('16 sem a tabela: não trava; vale a marca de margem frustrada quando existe', n === 1 && M.compras().length === 1 && M.compras()[0].clid === 'CLIQUE-160' && M.so(161) && M.so(161).m98 === 'margem recusada pelo banco', [n, M.S.meta, M.so(161)]); }

// ───── 17. quem só tem aumento segue como na B1079 ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(170); M.aumento(170, 20 * MIN);
  const n = await M.roda();
  T('17 só aumento, sem outra proposta nenhuma: anotação e contador da B1079, sem motivo da B1098', n === 0 && M.S.meta.length === 0 && M.so(170) && !M.so(170).m98 && M.cnt('b1079_so_aumento') === 1 && M.cnt('b1098_outra_morta') === 0 && /B1079: aceite de aumento de cliente que só tem aumento → sem Compra e sem Lead/.test(M.reg()) && !/B1098/.test(M.reg()), [n, M.so(170), M.reg().slice(0, 300)]); }

// ───── 18. aceite que já tinha saído antes desta regra (mesmo clique) ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(180); NOVO(M, 180, 'P180'); LT('P180', RECUSA); M.aumento(180, 2 * H, { origem: 'ag' });
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('ace834:' + F(180), JSON.stringify({ r: 'ok', t: AGORA - 100 * MIN, ta: AGORA - 3 * H, p: 'aumento', ta9: AGORA - 2 * H }), AGORA + 9 * DIA);
  const n = await M.roda();
  T('18 já enviado pela B1079 neste clique: não manda de novo, não anota e não conta', n === 0 && M.S.meta.length === 0 && !M.so(180) && M.cnt('b1098_outra_morta') === 0 && !/B1098: aceite/.test(M.reg()), [n, M.S.meta, M.so(180)]); }

// ───── 19. empate de horário e mensagem de cliente na linha do tempo ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(190); NOVO(M, 190, 'P190'); LT('P190', [[40 * MIN, 'Aguardando Averbação'], [40 * MIN, 'Margem consignável excedida'], [40 * MIN, 'Proposta Assinada']]); M.aumento(190, 20 * MIN, { origem: 'ag' });
  M.clique(191); NOVO(M, 191, 'P191'); LT('P191', [[3 * H, 'Proposta Assinada']]); LT('P191', [[2 * H, 'minha proposta foi cancelada?']], { tipo: 'mensagem' }); M.aumento(191, 19 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('19 três linhas na mesma hora, uma delas de margem excedida: não vale', M.S.meta.filter(e => e.clid === 'CLIQUE-190').length === 0 && M.so(190) && M.so(190).m98 === 'margem recusada pelo banco', [M.S.meta, M.so(190)]);
  T('19 "cancelada" numa mensagem do cliente não derruba a proposta', n === 1 && M.compras().length === 1 && M.compras()[0].clid === 'CLIQUE-191', [n, M.compras()]); }

// ───── 20. evidência de outro CPF no mesmo telefone e oferta só de aumento ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(200); M.pedido(200, { oferta: { itens: [AUMI(1)], quer: [1], tQuer: AGORA - 20 * MIN } }); M.troca(200, 3 * DIA, { estado: 'erro', erro: 'nenhum banco deu oferta', ops: [] });
  M.clique(201); M.pedido(201, { oferta: { itens: [AUMI(1)], quer: [1], tQuer: AGORA - 19 * MIN } }); M.troca(201, 3 * DIA, { estado: 'enviado' });
  const n = await M.roda();
  T('20 oferta só de aumento escolhida: troca sem banco não conta; troca enviada conta', n === 1 && M.compras().length === 1 && M.compras()[0].clid === 'CLIQUE-201' && M.so(200) && M.so(200).m98 === 'troca sem banco' && M.so(200).p === 'oferta', [n, M.S.meta, M.so(200)]); }

// ───── 21. as leituras novas só acontecem quando há aceite de aumento com proposta digitada ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(210); M.novo(210, 20 * MIN); M.clique(211); M.aumento(211, 19 * MIN); M.clique(212); M.pedido(212, { oferta: { itens: MARG } }); M.aumento(212, 18 * MIN);
  const n = await M.roda();
  T('21 sem proposta digitada em jogo, nenhuma leitura da linha do tempo nem da marca de margem', n === 2 && !M.S.sql.some(q => /FROM lt WHERE/.test(q)) && !M.S.sql.some(q => /mfrust/.test(q)), [n, M.S.sql.filter(q => /lt WHERE|mfrust/.test(q))]); }

// ───── 22. o pedido de troca já venceu (3 dias), mas a troca tinha ficado sem banco ─────
{ AGORA += 10 * MIN; const M = mundo(); const velho = (n, x = {}, chave) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('portjob:' + (chave || CPF(n)), JSON.stringify(Object.assign({ cpf: CPF(n), t0: AGORA - 4 * DIA, tExtrato: AGORA - 4 * DIA, estado: 'erro', erro: 'nenhum banco deu oferta', aceite: 'SIM', fone: F12(n), foneP: F12(n), ops: [] }, x)), AGORA - H);
  const OF = { oferta: { itens: PORT.concat([AUMI(2)]) } };
  M.clique(220); M.pedido(220, OF); velho(220); M.aumento(220, 20 * MIN, { origem: 'ag' });
  M.clique(221); M.pedido(221, OF); velho(221, { estado: 'enviado', erro: '' }); M.aumento(221, 19 * MIN, { origem: 'ag' });
  M.clique(222); M.pedido(222, OF); M.aumento(222, 18 * MIN, { origem: 'ag' });
  M.clique(223); M.pedido(223, OF); velho(223, {}, String(+CPF(223))); M.aumento(223, 17 * MIN, { origem: 'ag' });
  M.clique(224); M.pedido(224, OF); velho(224, { teste: 1 }); M.aumento(224, 16 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('22 troca ofertada cujo pedido venceu e tinha ficado sem banco (chave com e sem os zeros do CPF): não conta', M.S.meta.filter(e => ['CLIQUE-220', 'CLIQUE-223'].includes(e.clid)).length === 0 && M.so(220) && M.so(220).m98 === 'troca sem banco' && M.so(223) && M.so(223).m98 === 'troca sem banco', [M.S.meta, M.so(220), M.so(223)]);
  T('22 pedido vencido que tinha sido enviado, troca só ofertada sem pedido, e pedido vencido de teste: contam', n === 3 && M.compras().map(e => e.clid).sort().join() === 'CLIQUE-221,CLIQUE-222,CLIQUE-224', [n, M.compras()]); }

// ───── 23. o caso real, 4 dias depois: o pedido de troca já venceu ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(230);
  NOVO(M, 230, 'QUA0000000230', { oferta: { itens: [{ n: 1, tipo: 'margem', valor: 3300 }, { n: 2, tipo: 'port', valor: 100 }], quer: [1, 2], tQuer: AGORA - 4 * DIA } }); LT('QUA0000000230', RECUSA);
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('portjob:' + CPF(230), JSON.stringify({ cpf: CPF(230), t0: AGORA - 4 * DIA, estado: 'erro', erro: 'nenhum banco deu oferta', aceite: 'SIM', fone: F12(230), foneP: F12(230), ops: [] }), AGORA - H);
  M.aumento(230, 20 * MIN, { origem: 'ag' });
  const n = await M.roda();
  T('23 empréstimo novo com margem excedida e troca sem banco com o pedido vencido: nenhuma Compra, os dois motivos', n === 0 && M.S.meta.length === 0 && !!M.so(230) && /margem recusada pelo banco/.test(M.so(230).m98) && /troca sem banco/.test(M.so(230).m98), [n, M.S.meta, M.so(230)]); }

// ───── 24. a leitura dos pedidos de troca vencidos quebra: espera a próxima volta ─────
{ AGORA += 10 * MIN; let quebrado = true; const M = mundo({ quebra: q => quebrado && /FROM kv WHERE exp <= /.test(q) }); M.clique(240); M.pedido(240, { oferta: { itens: PORT.concat([AUMI(2)]) } }); M.aumento(240, 20 * MIN, { origem: 'ag' });
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('portjob:' + CPF(240), JSON.stringify({ cpf: CPF(240), t0: AGORA - 4 * DIA, estado: 'erro', erro: 'nenhum banco deu oferta', aceite: 'SIM', fone: F12(240), foneP: F12(240), ops: [] }), AGORA - H);
  const n1 = await M.roda();
  T('24 com a leitura quebrada: nada sai, nada é anotado', n1 === 0 && M.S.meta.length === 0 && !M.so(240) && !M.marca(240), [n1, M.S.meta, M.so(240)]);
  quebrado = false; AGORA += 6 * MIN; const n2 = await M.roda();
  T('24 na volta seguinte decide: sem Compra, troca sem banco', n2 === 0 && M.S.meta.length === 0 && M.so(240) && M.so(240).m98 === 'troca sem banco', [n2, M.S.meta, M.so(240)]); }

try { fs.unlinkSync('/tmp/worker_b1098_teste_' + process.pid + '.mjs'); } catch (e) {}
console.log('teste_b1098: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
