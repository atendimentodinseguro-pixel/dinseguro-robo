// Teste da B1079 — o aceite de AUMENTO só vira Compra quando o cliente tem outra modalidade de crédito; quem só tem aumento não gera conversão.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1079.mjs   (WORKER_SRC=/caminho/worker.js roda contra outro código)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Telefones, CPFs e valores inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 27, 18, 0, 0);
let AGORA = T0; const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER_SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1079_teste.mjs', SRC.replace('export default {', 'const WORKER1079 = {') + '\nexport { capiNovo, capiEnvia, capiAnuncio, capiAceite834, capiAceiteVarre834 };\n');
const W = await import('/tmp/worker_b1079_teste.mjs');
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

// ───── 1. só aumento: nada ─────
{ const M = mundo({ env: { B836: '1' } }); M.clique(1); M.aumento(1, 30 * MIN); const n = await M.roda();
  T('1 cliente que só tem aumento: nenhuma Compra e nenhum Lead', n === 0 && M.S.meta.length === 0, [n, M.S.meta]);
  T('1 o aceite não fica marcado (se aparecer outra modalidade depois, ainda conta)', !M.marca(1), M.marca(1));
  T('1 fica anotado: kv so1079, contador e linha no registro', M.so(1) && M.so(1).p === 'aumento' && M.so(1).ta9 === AGORA - 30 * MIN && M.cnt('b1079_so_aumento') === 1 && /B1079: aceite de aumento de cliente que só tem aumento → sem Compra e sem Lead/.test(M.reg()), [M.so(1), M.cnt('b1079_so_aumento'), M.reg().slice(0, 300)]);
  T('1 a linha do registro não vira falha para o engenheiro', !/PENDENTE|falhou|PAROU|sem resultado|n[ãa]o consegui|n[ãa]o deu|recusou|travou|erro ao/i.test(M.reg()), M.reg().slice(0, 300));
  AGORA += 6 * MIN; const n2 = await M.roda();
  T('1 na volta seguinte: de novo nada, e não anota outra vez', n2 === 0 && M.S.meta.length === 0 && M.cnt('b1079_so_aumento') === 1 && !M.marca(1), [n2, M.S.meta, M.cnt('b1079_so_aumento')]); }

// ───── 2. aumento + simulação de empréstimo novo no pedido ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '1' } }); M.clique(2); M.aumento(2, 30 * MIN); M.pedido(2, { lib: '4.000,00', marg: 120 }); const tA = AGORA - 30 * MIN; const n = await M.roda();
  T('2 tem empréstimo novo no pedido: o aceite do aumento manda a Compra (e o Lead junto, B836)', n === 1 && M.compras().length === 1 && M.leads().length === 1 && M.compras()[0].valor === 1 && M.compras()[0].etapa === 'aceite' && M.compras()[0].clid === 'CLIQUE-2', [n, M.S.meta]);
  T('2 a hora do evento continua sendo a hora do aceite', M.compras()[0].hora === seg(tA), [M.compras()[0].hora, seg(tA)]);
  T('2 marca do aceite como sempre (ok, aumento)', M.marca(2) && M.marca(2).r === 'ok' && M.marca(2).p === 'aumento', M.marca(2));
  T('2 o registro do envio diz qual é a outra modalidade', /B834 aceite de aumento · com outra modalidade: empréstimo novo \(B1079\) · aceite · valor R\$ 1,00/.test(M.reg()), M.reg().slice(0, 400));
  T('2 nada anotado como só aumento', !M.so(2) && M.cnt('b1079_so_aumento') === 0); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(2); M.aumento(2, 30 * MIN); M.pedido(2, { lib: '900,00', marg: 36, libReal: '880,00' }); const n = await M.roda();
  T('2 empréstimo novo pequeno (margem abaixo de R$ 100) também é outra modalidade: segue como estava', n === 1 && M.compras().length === 1, [n, M.S.meta]); }

// ───── 3. aumento + oferta completa com outra coisa ─────
{ AGORA += 10 * MIN; const M = mundo(); for (const k of [3, 4, 5]) { M.clique(k); M.aumento(k, (40 - k) * MIN); }
  M.pedido(3, { semMargem: 1, oferta: { itens: [...PORT, AUMI(2)] } }); M.pedido(4, { semMargem: 1, oferta: { itens: [{ n: 1, tipo: 'refin', valor: 700 }, AUMI(2)] } }); M.pedido(5, { semMargem: 1, oferta: { itens: [{ n: 1, tipo: 'margem', valor: 3000 }, AUMI(2)] } });
  const n = await M.roda(); const reg = M.reg();
  T('3 sem margem, mas com portabilidade, refinanciamento ou empréstimo novo na oferta: 3 Compras', n === 3 && M.compras().length === 3 && M.compras().map(e => e.clid).join() === 'CLIQUE-3,CLIQUE-4,CLIQUE-5', [n, M.S.meta]);
  T('3 o registro diz cada modalidade', /com outra modalidade: portabilidade \(B1079\)/.test(reg) && /com outra modalidade: refinanciamento \(B1079\)/.test(reg) && /com outra modalidade: empréstimo novo \(B1079\)/.test(reg), reg.slice(0, 700)); }

// ───── 4. aumento + troca / refinanciamento / CLT ─────
{ AGORA += 10 * MIN; const M = mundo(); for (const k of [10, 11, 12, 13, 14, 15, 16, 17, 18]) { M.clique(k); M.aumento(k, 60 * MIN - k * MIN); }
  M.troca(10, 5 * MIN);                                              // troca aceita DEPOIS do aumento
  M.troca(11, 5 * MIN, { aceite: '' });                              // prévia da troca com valor, sem aceite
  M.troca(12, 5 * MIN, { aceite: '', ops: [] });                     // troca sem aceite e sem valor: não é modalidade ainda
  M.troca(13, 5 * MIN, { teste: 1 });                                // troca de teste
  M.refin(14, 5 * MIN);                                              // refinanciamento pedido
  M.clt(15, 5 * MIN, { tConta: 0 });                                 // oferta de CLT com valor, sem aceite
  M.troca(16, 5 * MIN, { aceite: '', fone: F12(99), foneP: F12(99) });   // troca do mesmo CPF guardada com outro telefone: acha pelo CPF
  M.aumento(17, 43 * MIN, { cpf: '' }); M.troca(17, 5 * MIN, { aceite: '', previa: { troco: 500 }, ops: [] });   // aumento sem CPF guardado: acha a troca pelo telefone
  M.clt(18, 5 * MIN, { tConta: 0, dig: { v: 0, produto: 'clt' } });   // CLT sem valor de oferta
  const tA10 = AGORA - 50 * MIN; const n = await M.roda(); const cl = M.compras().map(e => e.clid).sort().join();
  T('4 troca aceita, prévia com valor, refinanciamento, CLT, troca achada pelo CPF e pelo telefone: 6 Compras', n === 6 && cl === 'CLIQUE-10,CLIQUE-11,CLIQUE-14,CLIQUE-15,CLIQUE-16,CLIQUE-17', [n, cl]);
  T('4 quem aceitou o aumento e depois a troca: 1 Compra só, na hora do 1º aceite (o do aumento)', M.compras().filter(e => e.clid === 'CLIQUE-10').length === 1 && M.compras().find(e => e.clid === 'CLIQUE-10').hora === seg(tA10) && M.marca(10).p === 'aumento', [M.compras().find(e => e.clid === 'CLIQUE-10'), seg(tA10), M.marca(10)]);
  T('4 troca sem aceite e sem valor, troca de teste e CLT sem valor: continuam só aumento', !M.marca(12) && !M.marca(13) && !M.marca(18) && M.so(12) && M.so(13) && M.so(18) && M.cnt('b1079_so_aumento') === 3, [M.marca(12), M.marca(13), M.marca(18), M.cnt('b1079_so_aumento')]);
  T('4 o registro diz portabilidade, refinanciamento e CLT', /com outra modalidade: portabilidade \(B1079\)/.test(M.reg()) && /com outra modalidade: refinanciamento \(B1079\)/.test(M.reg()) && /com outra modalidade: CLT \(B1079\)/.test(M.reg()), M.reg().slice(0, 900)); }

// ───── 5. de onde nasceu a oferta do aumento ─────
{ AGORA += 10 * MIN; const M = mundo(); for (const k of [20, 21, 22, 23, 24]) M.clique(k);
  M.aumento(20, 50 * MIN, { origem: 'bonus1' }); M.aumento(21, 45 * MIN, { origem: 'com' }); M.aumento(22, 40 * MIN, { origem: 'ag' }); M.aumento(23, 35 * MIN, { origem: '' }); M.aumento(24, 30 * MIN, { origem: 'bonus2' });
  const n = await M.roda(); const cl = M.compras().map(e => e.clid).join();
  T('5 aumento oferecido como bônus da simulação normal ou depois da proposta paga: conta; pedido do agente (ag) ou sem origem, sozinhos: não', n === 3 && cl === 'CLIQUE-20,CLIQUE-21,CLIQUE-24' && M.so(22) && M.so(23), [n, cl, M.so(22), M.so(23)]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(25); M.aumento(25, 30 * MIN, { origem: 'ag' }); M.pedido(25, { semMargem: 1, oferta: { itens: [...PORT] } }); const n = await M.roda();
  T('5 pedido do agente com portabilidade na oferta: conta', n === 1 && M.compras().length === 1, [n, M.S.meta]); }

// ───── 6. pedido antigo, guardado sem o 9, ou com data futura ─────
{ AGORA += 10 * MIN; const M = mundo(); for (const k of [30, 31, 32, 33]) { M.clique(k); M.aumento(k, (60 - k) * MIN); }
  M.pedido(30, { lib: '6.000,00', marg: 200 }, { t: AGORA - 6 * DIA });                       // pedido mexido pela última vez há 6 dias (fora da janela da conferência)
  M.pedido(31, { fone: F12(31), lib: '6.000,00', marg: 200 }, { t: AGORA - 6 * DIA });          // idem, guardado sem o 9
  M.pedido(32, { semMargem: 1, oferta: { itens: [...PORT, AUMI(2)] } }, { t: AGORA + 26 * DIA });   // pedido com a coluna de data no futuro
  M.pedido(33, { semMargem: 1 }, { t: AGORA - 6 * DIA });                                      // pedido antigo sem nada além do aumento
  const n = await M.roda(); const cl = M.compras().map(e => e.clid).join();
  T('6 acha o pedido antigo, o guardado sem o 9 e o de data futura', n === 3 && cl === 'CLIQUE-30,CLIQUE-31,CLIQUE-32' && !M.marca(33) && M.so(33), [n, cl, M.S.erroSql]);
  T('6 a busca direta pelo telefone não deu erro de SQL', !M.S.erroSql && M.S.sql.some(q => /^SELECT fone, v FROM f2 WHERE fone IN \(\?1,\?2/.test(q)), M.S.erroSql); }

// ───── 7. o que NÃO vale como outra modalidade ─────
{ AGORA += 10 * MIN; const M = mundo(); for (const k of [40, 41, 42, 43, 44, 45, 46]) { M.clique(k); M.aumento(k, (90 - k) * MIN); }
  M.pedido(40, { cpf: CPF(999), lib: '8.000,00', marg: 250 });                                  // pedido de OUTRO CPF no mesmo telefone
  M.pedido(41, { semMargem: 1, lib: '0,00' });                                                  // sem margem e sem oferta
  M.pedido(42, { semMargem: 1, oferta: { itens: [AUMI(1)] } });                                 // oferta só com o aumento
  M.pedido(43, { teste: 1, lib: '8.000,00', marg: 250 });                                       // pedido de teste
  M.pedido(44, { lib: '1.300,00', tabela: 'AUMENTO SALARIAL' });                                // o próprio aumento digitado
  M.pedido(45, { lib: '0,00', marg: 300 });                                                     // margem na consulta, mas sem simulação ainda
  M.pedido(46, { semMargem: 1, lib: '8.000,00' });                                              // marcado como sem margem (margem não confirmada)
  const n = await M.roda();
  T('7 outro CPF, sem margem, oferta só de aumento, teste, o próprio aumento, sem simulação, margem não confirmada: nenhuma Compra', n === 0 && M.S.meta.length === 0 && M.cnt('b1079_so_aumento') === 7, [n, M.S.meta, M.cnt('b1079_so_aumento')]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(47); M.aumento(47, 30 * MIN); M.pedido(47, { lib: '2.000,00', tabela: 'REFIN FACTA' }); const n = await M.roda();
  T('7 pedido de tabela de refinanciamento vale', n === 1 && /com outra modalidade: refinanciamento \(B1079\)/.test(M.reg()), [n, M.reg().slice(0, 300)]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(48); M.aumento(48, 30 * MIN, { cpf: '' }); M.pedido(48, { cpf: CPF(999), lib: '8.000,00', marg: 250 }); const n = await M.roda();
  T('7 aumento sem CPF guardado: vale o pedido do telefone', n === 1, [n, M.S.meta]); }

// ───── 8. oferta completa escolhida ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(50); M.clique(51); M.clique(52);
  M.pedido(50, { semMargem: 1, oferta: { itens: [AUMI(1)], quer: [1], tQuer: AGORA - 20 * MIN } });                  // a oferta só tinha o aumento
  M.pedido(51, { semMargem: 1, oferta: { itens: [...PORT, AUMI(2)], quer: [2], tQuer: AGORA - 15 * MIN } });         // escolheu só o aumento, mas a oferta tinha portabilidade
  M.pedido(52, { semMargem: 1, oferta: { itens: [...PORT], quer: [1], tQuer: AGORA - 10 * MIN } });                  // escolheu a portabilidade
  const n = await M.roda(); const cl = M.compras().map(e => e.clid).join(); const reg = M.reg();
  T('8 oferta só com aumento não conta; oferta com outra coisa conta, mesmo escolhendo só o aumento', n === 2 && cl === 'CLIQUE-51,CLIQUE-52' && !M.marca(50) && M.so(50) && M.so(50).p === 'oferta', [n, cl, M.so(50)]);
  T('8 o envio da oferta com outra modalidade fica igual ao de antes (sem observação)', /B834 aceite de oferta escolhida · aceite · valor R\$ 1,00/.test(reg) && !/oferta escolhida · com outra modalidade/.test(reg), reg.slice(0, 500)); }

// ───── 9. só aumento hoje, outra modalidade depois ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(60); M.clique(61); M.aumento(60, 30 * MIN); M.aumento(61, 25 * MIN); const tA60 = AGORA - 30 * MIN, tA61 = AGORA - 25 * MIN;
  T('9 primeira volta: nada', (await M.roda()) === 0 && M.S.meta.length === 0 && M.cnt('b1079_so_aumento') === 2);
  AGORA += 20 * MIN; M.troca(60, 2 * MIN); M.pedido(61, { lib: '5.500,00', marg: 180 });   // 60 aceitou uma troca; 61 passou a ter simulação de empréstimo novo
  const n = await M.roda(); const c60 = M.compras().find(e => e.clid === 'CLIQUE-60'), c61 = M.compras().find(e => e.clid === 'CLIQUE-61');
  T('9 depois que aparece a outra modalidade, o aceite passa a contar: 1 Compra por cliente, na hora do aceite do aumento', n === 2 && M.compras().length === 2 && c60 && c60.hora === seg(tA60) && c61 && c61.hora === seg(tA61) && M.marca(60).r === 'ok' && M.marca(61).r === 'ok', [n, M.S.meta, seg(tA60), seg(tA61)]);
  AGORA += 6 * MIN; T('9 e não repete', (await M.roda()) === 0 && M.compras().length === 2); }

// ───── 10. chave de desligar ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B1079: '0' } }); M.clique(70); M.aumento(70, 30 * MIN); const n = await M.roda();
  T('10 B1079 = 0: volta a contar todo aceite de aumento, como antes', n === 1 && M.compras().length === 1 && M.marca(70).r === 'ok' && !M.so(70) && M.cnt('b1079_so_aumento') === 0 && /B834 aceite de aumento · aceite · valor R\$ 1,00/.test(M.reg()), [n, M.S.meta, M.reg().slice(0, 300)]); }

// ───── 11. as outras modalidades sozinhas não mudam ─────
{ AGORA += 10 * MIN; const M = mundo(); for (const k of [80, 81, 82, 83, 84]) M.clique(k);
  M.novo(80, 50 * MIN); M.troca(81, 40 * MIN); M.refin(82, 30 * MIN); M.clt(83, 20 * MIN); M.clt(84, 10 * MIN, { dig: { v: 900, produto: 'fgts' } });
  const n = await M.roda(); const reg = M.reg();
  T('11 empréstimo novo, troca, refinanciamento, CLT e FGTS: 5 Compras, na ordem dos aceites', n === 5 && M.compras().map(e => e.clid).join() === 'CLIQUE-80,CLIQUE-81,CLIQUE-82,CLIQUE-83,CLIQUE-84', [n, M.S.meta.map(e => e.clid)]);
  T('11 registros iguais aos de antes, sem observação da B1079', /B834 aceite de empréstimo novo · aceite/.test(reg) && /B834 aceite de portabilidade · aceite/.test(reg) && /B834 aceite de refinanciamento · aceite/.test(reg) && /B834 aceite de CLT · aceite/.test(reg) && /B834 aceite de FGTS · aceite/.test(reg) && !/B1079/.test(reg), reg.slice(0, 700)); }

// ───── 12. aceite que já tinha sido tratado antes da B1079 ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(90); M.clique(91, 1 * H); M.aumento(90, 30 * MIN); M.aumento(91, 30 * MIN);
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('ace834:' + F(90), JSON.stringify({ r: 'ok', t: AGORA - 20 * MIN, ta: AGORA - 3 * H, p: 'aumento', ta9: AGORA - 30 * MIN }), AGORA + 9 * DIA);   // já enviado antes, para este mesmo clique
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('ace834:' + F(91), JSON.stringify({ r: 'ok', t: AGORA - 3 * DIA, ta: AGORA - 4 * DIA, p: 'aumento', ta9: AGORA - 3 * DIA }), AGORA + 9 * DIA);   // marca de um clique ANTIGO
  const n = await M.roda();
  T('12 aceite só de aumento já enviado antes (mesmo clique): não manda de novo e não anota como "sem Compra"', n === 0 && M.S.meta.length === 0 && !M.so(90), [n, M.S.meta, M.so(90)]);
  T('12 marca de clique antigo não esconde o aceite novo: anota', !!M.so(91) && M.cnt('b1079_so_aumento') === 1, [M.so(91), M.cnt('b1079_so_aumento')]); }

// ───── 13. muita gente: quem só tem aumento não gasta a cota da volta ─────
{ AGORA += 10 * MIN; const M = mundo(); for (let k = 100; k < 190; k++) { M.clique(k, 24 * H); M.aumento(k, 20 * H - k * MIN); }   // 90 aceites de aumento; os 10 últimos (mais novos) têm pedido antigo com empréstimo novo
  for (let k = 180; k < 190; k++) M.pedido(k, { lib: '7.000,00', marg: 220 }, { t: AGORA - 6 * DIA });
  const n1 = await M.roda();
  T('13 80 só de aumento na frente + 10 com outra modalidade: a 1ª volta manda 6 (o limite), sem gastar a cota com os 80', n1 === 6 && M.compras().length === 6 && M.cnt('b1079_so_aumento') === 80 && !M.S.erroSql, [n1, M.compras().length, M.cnt('b1079_so_aumento'), M.S.erroSql]);
  T('13 a linha de resumo conta os que ficaram de fora', /B834 ACEITES: 10 aceite\(s\) de cliente de anúncio em 2 dia\(s\) · 6 ok · 4 para a próxima volta · 80 só de aumento, de fora \(B1079\)/.test(M.reg()), M.reg().split('\n').filter(l => /ACEITES/.test(l)));
  AGORA += 6 * MIN; const n2 = await M.roda();
  T('13 a 2ª volta manda os 4 que faltavam e não anota os 80 de novo', n2 === 4 && M.compras().length === 10 && M.cnt('b1079_so_aumento') === 80, [n2, M.compras().length, M.cnt('b1079_so_aumento')]);
  T('13 as buscas vão em lotes de até 40 telefones (80 valores por consulta)', M.S.sql.filter(q => /^SELECT fone, v FROM f2 WHERE fone IN/.test(q)).every(q => (q.match(/\?/g) || []).length <= 80), M.S.sql.filter(q => /fone IN/.test(q)).map(q => (q.match(/\?/g) || []).length)); }

// ───── 14. reenvio dos aceites com o Lead (B836) não alcança quem só tem aumento ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '1' } }); M.clique(200); M.clique(201); M.aumento(200, 30 * MIN); M.aumento(201, 25 * MIN); M.pedido(201, { lib: '3.000,00', marg: 130 });
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('capi_aceite_refaz', JSON.stringify({ dias: 2, lead: 1 }), AGORA + DIA);
  const n = await M.roda();
  T('14 reenvio: só o cliente com outra modalidade recebe Compra e Lead', n === 1 && M.compras().length === 1 && M.leads().length === 1 && M.S.meta.every(e => e.clid === 'CLIQUE-201'), [n, M.S.meta]); }

// ───── 15. a busca do pedido falhou: não manda, não anota, tenta de novo na volta seguinte ─────
{ AGORA += 10 * MIN; let quebrado = true; const M = mundo({ quebra: q => quebrado && /^SELECT fone, v FROM f2 WHERE fone IN/.test(q) }); M.clique(210); M.clique(211); M.aumento(210, 30 * MIN); M.aumento(211, 25 * MIN); M.pedido(210, { lib: '6.000,00', marg: 200 }, { t: AGORA - 6 * DIA });
  const n = await M.roda();
  T('15 com a busca fora do ar: nenhuma Compra, nenhuma marca e nenhuma anotação de "só aumento"', n === 0 && M.S.meta.length === 0 && !M.marca(210) && !M.so(210) && !M.so(211) && M.cnt('b1079_so_aumento') === 0, [n, M.S.meta, M.so(210), M.so(211)]);
  quebrado = false; AGORA += 6 * MIN; const n2 = await M.roda();
  T('15 na volta seguinte, com a busca de volta: o que tem outra modalidade sai e o outro é anotado', n2 === 1 && M.compras().length === 1 && M.compras()[0].clid === 'CLIQUE-210' && !M.so(210) && !!M.so(211), [n2, M.S.meta, M.so(211)]); }

// ───── 16. aumento de teste e aceite de antes do clique continuam de fora, sem anotação ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(220); M.clique(221, 1 * H); M.aumento(220, 30 * MIN, { teste: 1 }); M.aumento(221, 2 * H); M.aumento(222, 30 * MIN);
  const n = await M.roda();
  T('16 teste, aceite de antes do clique e cliente que não veio de anúncio: nada, e nada anotado', n === 0 && M.S.meta.length === 0 && !M.so(220) && !M.so(221) && !M.so(222) && M.cnt('b1079_so_aumento') === 0, [n, M.S.meta]); }

console.log(ok + ' certos · ' + er + ' errados');
process.exit(er ? 1 : 0);
