// Teste do B849 — o documento vai para TODAS as propostas abertas do cliente (Quali sempre; C6 as que a esteira mostra
// pedindo documento), de um banco para o outro, sem repetir ordem de proposta já anexada.
// uso: TZ=UTC node --no-warnings nuvem/teste_b849.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: CPFs, telefones, números de proposta e arquivos inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 20, 2, 0);   // quarta 23/12/2026, 17:02 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b849_teste.mjs', SRC.replace('export default {', 'const WORKER849 = {') + '\nexport { docAviso, docLe, docTodas849, docExtras816 };\n');
const W = await import('/tmp/worker_b849_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const CPF = '00000000191', CPF2 = '00000000272', CONV = 'aaaaaaaaaaaaaaaaaaaa0849';
const Q1 = 'QUA0000000101', Q2 = 'QUA0000000102', Q3 = 'QUA0000000103', Q4 = 'QUA0000000104', Q5 = 'QUA0000000105', Q6 = 'QUA0000000106', Q7 = 'QUA0000000107', Q8 = 'QUA0000000108';
const C1 = '980000101', C2 = '980000102', C3 = '980000103', F1 = '55000849';
const B = 'https://s3.zapresponder.com.br/uploads/teste/chats/5511900000849/';
const ARQS = [{ u: B + 'frente.jpg', mime: 'image/jpeg', c: 'zr' }, { u: B + 'verso.jpg', mime: 'image/jpeg', c: 'zr' }];
const prop = (num, o = {}) => ({ id: 1000 + (+String(num).replace(/\D/g, '').slice(-4)), stage: o.stage || 'in_progress', customer: { cpf: o.cpf || CPF, name: 'CLIENTE DO TESTE' }, proposal: { bank: { name: o.banco || (/^QUA/.test(num) ? 'Qualibank' : 'Banco C6') }, product: { name: o.prod || 'Novo' } }, bank_reference: { proposal_number: num, bank_status: o.st || 'ANDAMENTO', bank_status_description: o.desc || '' }, dates: { created_at: o.criada || '2026-12-23 10:30:00', cancellation_date: o.canc || null } });
// o cliente do caso: empréstimo novo + 4 trocas no Quali (uma ainda sem assinar), 1 cancelada, 1 paga, 1 de outro CPF
const CASO = () => [prop(Q1), prop(Q2, { prod: 'Portabilidade' }), prop(Q3, { prod: 'Portabilidade', stage: 'awaiting_formalization' }), prop(Q4, { prod: 'Refin' }), prop(Q5, { stage: 'canceled' }), prop(Q6, { stage: 'paid' }), prop(Q7, { cpf: CPF2 }), prop(Q8, { desc: 'PROPOSTA REPROVADA PELO BANCO' }), prop(C1), prop(C2), prop(C3, { stage: 'awaiting_formalization' }), prop(F1, { banco: 'FACTA' })];

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', DOC_ROBO_C6: '1', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { pedidos: [], props: o.props || CASO(), baixas: 0, porNum: 0, porCpf: 0 };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (u.startsWith(B)) { S.baixas++; const b = new Uint8Array(4000); const nome = u.split('/').pop(); for (let i = 0; i < b.length; i++) b[i] = (nome.charCodeAt(i % nome.length) + i) % 251; return new Response(b, { status: 200 }); }
    if (/zapresponder/.test(u)) return R(m === 'POST' ? { ok: true } : {});
    let mm; if ((mm = u.match(/\/proposals\?search=([^&]+)&search_type=bank_proposal_id/))) { S.porNum++; if (o.ncFora) return R({ message: 'erro' }, 500); const n = decodeURIComponent(mm[1]).toUpperCase(); return R({ data: S.props.filter(p => p.bank_reference.proposal_number.toUpperCase() === n) }); }
    if ((mm = u.match(/\/proposals\?search=(\d+)&search_type=cpf/))) { S.porCpf++; if (o.ncFora || o.cpfFora) return R({ message: 'erro' }, 500); return R({ data: S.props.filter(p => String(p.customer.cpf).replace(/^0+/, '') === mm[1] || o.misturado) }); }
    return R({ data: [], meta: {} }); };
  db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('batida_viva', ?, ?)").run(String(AGORA), AGORA + 864e5);
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const fila = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'doc_pend'").get() || {}).v || '[]'); } catch (e) { return []; } };
  const poeFila = L => db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), AGORA + 7 * 864e5);
  const esteira = p => KVM.set('c6_esteira', JSON.stringify({ t: AGORA - 5 * 60000, tl: AGORA - 5 * 60000, p }));
  if (o.esteira) esteira(o.esteira);
  const reg = () => { try { return JSON.parse(KVM.get('log:aviso') || '[]'); } catch (e) { return []; } };
  const ordens = () => fila().filter(x => x.rb === 1).map(x => x.num).sort();
  return { env, S, cnt, fila, poeFila, esteira, reg, ordens }; }
const PEDE = { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'AGUARDANDO ENVIO DOC.', c: 'cli1' }, NAOPEDE = { s: 'AND', a: 'AG DESBLOQ BNF', f: 'CONCLUÍDO', c: 'cli1' }, NAOINI = { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'NÃO INICIADO', c: 'cli1' };
const pedido = (num, o = {}) => Object.assign({ canal: 'Zap', ref: '5511900000849', conv: CONV, nome: 'Cliente', arqs: ARQS, tx: 'anexar no ' + (/^QUA/.test(num) ? 'Quali' : 'C6 Autorizador (DOC IDENTIFICACAO, frente e verso, e clicar em Aprova)') + ' o documento na proposta ' + num }, o);

// ───────── A. o caso do dia: pediram o documento do empréstimo novo do Quali; o cliente tem mais 3 trocas abertas ─────────
let M = mundo({ esteira: { [C1]: PEDE, [C2]: NAOPEDE, [C3]: NAOINI } }); let r = await W.docAviso(M.env, pedido(Q1));
T('A01 a ordem do pedido sai como sempre', r === 'rb' && M.fila().some(x => x.id === Q1 && x.rb === 1 && x.arqs.length === 2), { r, f: M.fila().map(x => [x.id, x.rb]) });
T('A02 o documento vai também para TODAS as outras abertas do Quali (assinadas ou não)', [Q2, Q3, Q4].every(n => M.fila().some(x => x.id === n && x.banco === 'Quali' && x.rb === 1 && x.arqs.length === 2)), M.fila().map(x => [x.id, x.banco, x.rb]));
T('A03 e para a do C6 que a esteira mostra pedindo documento (de um banco para o outro)', M.fila().some(x => x.id === C1 && x.banco === 'C6' && x.rb === 1), M.fila().map(x => [x.id, x.banco, x.rb]));
T('A04 NÃO vai para: cancelada, paga, reprovada, de outro CPF, C6 que não está pedindo, C6 sem assinar e FACTA', [Q5, Q6, Q7, Q8, C2, C3, F1].every(n => !M.fila().some(x => x.id === n)), M.fila().map(x => x.id));
T('A05 ao todo: 5 ordens com o robô (1 do pedido + 4)', M.ordens().join() === [C1, Q1, Q2, Q3, Q4].sort().join(), M.ordens());
T('A06 as outras levam os mesmos arquivos e a mesma conversa', M.fila().filter(x => x.id !== Q1).every(x => x.conv === CONV && JSON.stringify(x.arqs) === JSON.stringify(ARQS)), M.fila());
T('A07 fica no diário quais receberam e conta', M.reg().some(l => l.includes('B849') && l.includes('documento Quali ' + Q1) && [Q2, Q3, Q4].every(n => l.includes('Quali ' + n)) && l.includes('C6 ' + C1)) && M.cnt('b849_extras') === 4, M.reg());
T('A08 duas leituras do New Corban por pedido (a proposta e o CPF), não uma por proposta', M.S.porNum <= 3 && M.S.porCpf === 1, { n: M.S.porNum, c: M.S.porCpf });
// o mesmo pedido de novo não duplica nada
r = await W.docAviso(M.env, pedido(Q1)); T('A09 pedido repetido com a ordem ainda no robô: não cria nada de novo', M.fila().length === 5 && M.cnt('b849_extras') === 4, { r, n: M.fila().length });

// ───────── B. a chave e os limites ─────────
M = mundo({ env: { B849: '0' }, esteira: { [C1]: PEDE } }); r = await W.docAviso(M.env, pedido(Q1));
T('B01 B849 = 0 (como era): só a proposta do pedido — o caso de 23/12, em que as trocas ficaram sem documento', M.ordens().join() === Q1 && M.S.porCpf === 0, M.ordens());
M = mundo({ env: { B849_MAX: '2' } }); r = await W.docAviso(M.env, pedido(Q1));
T('B02 B849_MAX limita quantas a mais por pedido', M.ordens().length === 3 && M.cnt('b849_extras') === 2, M.ordens());
M = mundo({}); r = await W.docAviso(M.env, pedido(Q1, { arqs: undefined }));   // sem arquivo: a conversa de mentira não tem foto
T('B03 pedido SEM arquivo não espalha nada (não vira um aviso por proposta)', M.fila().length === 1 && M.fila()[0].rb === 3 && M.S.porCpf === 0, M.fila().map(x => [x.id, x.rb]));
M = mundo({ ncFora: 1 }); r = await W.docAviso(M.env, pedido(Q1));
T('B04 New Corban fora do ar: a ordem do pedido sai, as outras ficam para a próxima', r === 'rb' && M.ordens().join() === Q1, M.ordens());
M = mundo({ cpfFora: 1 }); r = await W.docAviso(M.env, pedido(Q1));
T('B05 leitura do CPF falhou: idem', r === 'rb' && M.ordens().join() === Q1, M.ordens());
M = mundo({ props: CASO().filter(p => p.bank_reference.proposal_number !== Q1) }); r = await W.docAviso(M.env, pedido(Q1));
T('B06 proposta do pedido que o New Corban não conhece: só ela', M.ordens().join() === Q1 && M.S.porCpf === 0, M.ordens());
M = mundo({ misturado: 1 }); r = await W.docAviso(M.env, pedido(Q1));
T('B07 a lista do New Corban veio com proposta de outro CPF: ela não entra', !M.fila().some(x => x.id === Q7), M.fila().map(x => x.id));
M = mundo({ props: CASO().map(p => p.bank_reference.proposal_number === Q2 ? prop(Q2, { criada: '2026-10-01 10:00:00' }) : p) }); r = await W.docAviso(M.env, pedido(Q1));
T('B08 proposta com mais de 60 dias não entra', !M.fila().some(x => x.id === Q2) && M.fila().some(x => x.id === Q4), M.fila().map(x => x.id));

// ───────── C. não repetir o que já foi feito ─────────
M = mundo({}); M.poeFila([{ id: Q2, t: AGORA - 3600000, t0: AGORA - 3600000, n: 0, banco: 'Quali', num: Q2, conv: CONV, rb: 2, tRb: AGORA - 3500000, arqs: ARQS }, { id: Q4, t: AGORA - 3600000, t0: AGORA - 3600000, n: 0, banco: 'Quali', num: Q4, conv: CONV, rb: 5, rbD: 'recusado', arqs: ARQS }]);
r = await W.docAviso(M.env, pedido(Q1));
T('C01 proposta em que o robô JÁ ANEXOU não recebe ordem de novo', M.fila().find(x => x.id === Q2).rb === 2, M.fila().map(x => [x.id, x.rb]));
T('C02 proposta em que o banco RECUSOU o documento recebe o novo', M.fila().find(x => x.id === Q4).rb === 1, M.fila().map(x => [x.id, x.rb]));
T('C03 as demais abertas recebem', M.fila().some(x => x.id === Q3 && x.rb === 1), M.fila().map(x => [x.id, x.rb]));

// ───────── D. do C6 para o Quali, e junto com a regra das citadas (B816) ─────────
M = mundo({ esteira: { [C1]: PEDE, [C2]: PEDE } }); r = await W.docAviso(M.env, pedido(C1));
T('D01 pedido do C6: vai para a outra do C6 que pede (B816) e para todas as abertas do Quali (B849)', [C1, C2, Q1, Q2, Q3, Q4].every(n => M.fila().some(x => x.id === n && x.rb === 1)), M.fila().map(x => [x.id, x.rb]));
T('D02 sem ordem em dobro para a mesma proposta', new Set(M.fila().map(x => x.id)).size === M.fila().length && M.fila().length === 6, M.fila().map(x => x.id));
M = mundo({}); r = await W.docAviso(M.env, pedido(Q1, { tx: 'anexar no Quali o documento nas propostas ' + Q1 + ' e ' + Q2 }));
T('D03 proposta citada no pedido (B816) e também aberta (B849): uma ordem só', M.fila().filter(x => x.id === Q2).length === 1 && M.fila().some(x => x.id === Q3), M.fila().map(x => x.id));
M = mundo({ esteira: {} }); r = await W.docAviso(M.env, pedido(Q1));
T('D04 esteira do C6 sem a proposta (ou velha): C6 fica de fora, Quali entra', !M.fila().some(x => x.banco === 'C6') && M.fila().some(x => x.id === Q2), M.fila().map(x => x.id));

// ───────── E. a peça ─────────
M = mundo({ esteira: { [C1]: PEDE } });
let L = await W.docTodas849(M.env, { banco: 'Quali', num: Q1 });
T('E01 lista das abertas do cliente: 3 do Quali + 1 do C6 pedindo, sem a própria', L.map(x => x.num).sort().join() === [C1, Q2, Q3, Q4].sort().join() && L.every(x => x.num !== Q1), L);
L = await W.docTodas849(M.env, { banco: 'Quali', num: Q1.toLowerCase() }); T('E02 número em minúsculas acha igual', L.length === 4, L);
L = await W.docTodas849({ B849: '0', NC_TOKEN: 'n' }, { banco: 'Quali', num: Q1 }); T('E03 chave desligada → vazio', L.length === 0);
L = await W.docTodas849(M.env, { banco: 'Quali', num: '' }); T('E04 sem número → vazio', L.length === 0);

console.log(`B849: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
