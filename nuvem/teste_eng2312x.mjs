// DOC_C6OK (23/12, falha 3956): a esteira do C6 já passou do documento → para as tentativas e o aviso. Código real, dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 20, 2, 0);   // quarta 23/12/2026, 17:02 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.W || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_eng2312x_teste.mjs', SRC.replace('export default {', 'const WORKER849 = {') + '\nexport { docVarre, docRes };\n');
const W = await import('/tmp/worker_eng2312x_teste.mjs');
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

// ───────── DOC_C6OK ─────────
const PASSOU = { s: 'AND', a: 'AGUARDA SLDO PORT', f: 'CONCLUÍDA', c: 'cli1' };
const item = (o = {}) => Object.assign({ id: C1, t: AGORA - 864e5, t0: AGORA - 864e5, n: 2, tAv: AGORA - 5 * 3600000, canal: 'Zap', ref: '5511900000849', conv: CONV, banco: 'C6', num: C1, arqs: ARQS, rb: 3, rbR: 5, rbD: 'abri 2 vezes', tF: AGORA - 40 * 60000, agF: 1 }, o);
const PARADA = [prop(C1, { desc: 'ANALISE DOCUMENTAL' })];
async function volta(est, o = {}, it = {}) { const M = mundo({ props: PARADA, esteira: est, env: o }); M.poeFila([item(it)]); await W.docVarre(M.env); return { M, x: M.fila()[0] || {} }; }
let R = await volta({ [C1]: PASSOU }); T('caso real: para de tentar, sem aviso', R.x.rb === 6 && R.x.n === 2 && R.M.cnt('doc_c6ok') === 1 && !R.M.reg().some(l => /NOVA TENTATIVA|avisei a Stefany/.test(l)), [R.x, R.M.reg()]);
T('o arquivo fica guardado', JSON.stringify(R.x.arqs) === JSON.stringify(ARQS));
R = await volta({ [C1]: PASSOU }, { DOC_C6OK: '0' }); T('chave desligada: tenta de novo (como era)', R.x.rb === 1 && R.x.rbR === 6, R.x);
R = await volta({ [C1]: PEDE }); T('o C6 ainda pede: tenta de novo', R.x.rb === 1, R.x);
R = await volta({ [C1]: NAOINI }); T('formalização não concluída: tenta de novo', R.x.rb === 1, R.x);
R = await volta({ [C1]: { s: 'PEN', a: 'ANALISE DOCUMENTAL', f: 'CONCLUÍDA' } }); T('atividade ainda fala em documento: tenta de novo', R.x.rb === 1, R.x);
R = await volta({ [C2]: PASSOU }); T('proposta fora da esteira: tenta de novo', R.x.rb === 1, R.x);
{ const M = mundo({ props: PARADA }); await M.env.KV.put('c6_esteira', JSON.stringify({ t: AGORA - 31 * 60000, p: { [C1]: PASSOU } })); M.poeFila([item()]); await W.docVarre(M.env); T('esteira velha (31 min) não vale', M.fila()[0].rb === 1, M.fila()); }
{ const M = mundo({ props: PARADA, esteira: { [C1]: PASSOU } }); M.poeFila([item({ rb: 1, oid: 'o1', t: AGORA - 60000, tF: undefined })]); await W.docRes(M.env, [{ id: 'o1', r: 'erro', d: 'abri a proposta 2 vezes em 1 h sem terminar' }]); T('resposta de erro do robô: não vira aviso', M.fila()[0].rb === 6 && !M.reg().some(l => /avisei a Stefany/.test(l)), [M.fila(), M.reg()]); }
{ const M = mundo({ props: PARADA, esteira: { [C1]: PEDE } }); M.poeFila([item({ rb: 6, t6: AGORA - 11 * 60000 })]); await W.docVarre(M.env); T('o C6 voltou a pedir: o robô vai de novo', M.fila()[0].rb === 1, M.fila()); }
{ const M = mundo({ props: [prop(Q1, { desc: 'PENDENTE' })], esteira: { [Q1]: PASSOU } }); M.poeFila([item({ id: Q1, num: Q1, banco: 'Quali' })]); await W.docVarre(M.env); T('Quali não muda', M.fila()[0].rb === 1, M.fila()); }
console.log(`ENG2312X: ${ok} certos, ${er} errados`); process.exit(er ? 1 : 0);
