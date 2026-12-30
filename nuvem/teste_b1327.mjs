// Teste do B1327 — arquivo que o agente ESCOLHEU vale por 60 dias e é achado na conversa em que foi mandado (portabilidade assinada parada em "Documentos não encontrados").
// uso: TZ=UTC node --no-warnings nuvem/teste_b1327.mjs   (W8SRC=<cópia> testa uma cópia de ensaio)
// Roda o código REAL da nuvem com banco de mentira e internet de mentira. Tudo inventado: CPFs, telefones, números de proposta e arquivos.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1327_teste.mjs', SRC.replace('export default {', 'const WORKER816 = {') + '\nexport { docArqs, docAviso, docVarre, docLe, docPoe, agFaz, docExtras816, c6Dica816, docTx816, docNum, docPag816 };\n');
const W = await import('/tmp/worker_b1327_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };

const FONE = '5511900000816', CPF = '00000000191', CONV = 'aaaaaaaaaaaaaaaaaaaa0816', CONV_ANT = 'bbbbbbbbbbbbbbbbbbbb0816';
// id de mensagem do Zap = 8 dígitos hex da hora (segundos) + 16 quaisquer (é assim de verdade); o teste monta ids com a hora certa
const idDe = (minAtras, fim) => { if (!/^[0-9a-f]+$/.test(String(fim))) throw new Error('sufixo de id tem de ser hexadecimal: ' + fim); return idDeHex(minAtras, fim); };
const idDeHex = (minAtras, fim) => Math.floor((AGORA - minAtras * 60000) / 1000).toString(16).padStart(8, '0') + String(fim).padStart(16, '0');
const B = 'https://s3.zapresponder.com.br/uploads/teste/chats/' + FONE + '/';
const arq = (minAtras, fim, nome) => ({ _id: idDe(minAtras, fim), autor: 'usuario', createdAt: new DataReal(AGORA - minAtras * 60000).toISOString(), mensagem: { url: B + (nome || ('foto' + fim + '.jpg')), mimetype: /pdf$/.test(nome || '') ? 'application/pdf' : 'image/jpeg' } });
const txt = (autor, minAtras, t) => ({ _id: idDe(minAtras, 'c' + Math.floor(minAtras)), autor, createdAt: new DataReal(AGORA - minAtras * 60000).toISOString(), mensagem: { mensagem: t || 'oi' } });
// enche páginas de 10 mensagens (da mais nova para a mais velha), como o Zap devolve
const paginas = msgs => { const L = msgs.slice().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)); const P = []; for (let i = 0; i < L.length; i += 10) P.push(L.slice(i, i + 10)); return P.length ? P : [[]]; };
const notas = (de, ate, passo) => { const L = []; for (let m = de; m <= ate; m += passo) L.push(txt(m % 2 ? 'atendente' : 'sistema', m + 0.5, 'nota ' + m)); return L; };

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', DOC_ROBO_C6: '1', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { pedidos: [], notas: [], pags: o.pags || {}, hist: o.hist || [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (u.startsWith(B) || /s3\.zapresponder/.test(u)) { const b = new Uint8Array(4000); const nome = u.split('/').pop(); for (let i = 0; i < b.length; i++) b[i] = (nome.charCodeAt(i % nome.length) + i) % 251; return new Response(b, { status: 200 }); }
    if (/zapresponder/.test(u)) { let mm;
      if ((mm = u.match(/\/api\/v2\/conversations\/([0-9a-f]{24})\/messages(?:\?cursor=(\d+))?$/))) { const P = S.pags[mm[1]]; if (!P) return R({}, 404); const i = +(mm[2] || 0); return R({ messages: P[i] || [], nextCursor: i + 1 < P.length ? String(i + 1) : null }); }
      if ((mm = u.match(/\/api\/conversation\/([0-9a-f]{24})\/history/))) return R(S.hist.map(id => ({ _id: id })));
      if (m === 'POST') { let b = {}; try { b = JSON.parse(op.body || '{}'); } catch (e) {} S.notas.push(JSON.stringify(b)); return R({ ok: true }); }
      return R({}); }
    if (/newcorban/.test(u)) return R({ data: [], meta: {} });
    return R({}); };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const fila = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'doc_pend'").get() || {}).v || '[]'); } catch (e) { return []; } };
  const poeFila = L => db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), AGORA + 7 * 864e5);
  const esteira = p => KVM.set('c6_esteira', JSON.stringify({ t: AGORA - 5 * 60000, tl: AGORA - 5 * 60000, p }));
  const paginasLidas = conv => S.pedidos.filter(x => x.startsWith('GET /api/v2/conversations/' + conv + '/messages')).length;
  return { env, S, cnt, fila, poeFila, esteira, paginasLidas, KVM };
}
const item = (num, banco, extra = {}) => Object.assign({ id: num, t: AGORA - 30 * 60000, t0: AGORA - 30 * 60000, n: 1, tAv: AGORA - 5 * 60000, canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', banco, num, tx: 'anexar no ' + banco + ' o documento na proposta ' + num }, extra);


const DIA = 1440, conv = (diasAtras, fim) => Math.floor((AGORA - diasAtras * DIA * 60000) / 1000).toString(16).padStart(8, '0') + String(fim).padStart(16, '0');
// ---------- 1. o caso: documento de 11 dias e meio atrás, noutra conversa, na página 17 ----------
{ const f = arq(11.5 * DIA, 'f1'), v = arq(11.5 * DIA - 1, 'b1'), velha = conv(12, 'a1'), meio = conv(4, 'a2'), hoje = conv(1, 'a3');
  const P = () => ({ [hoje]: paginas([arq(40, 'c1'), ...notas(1, 60, 10)]), [meio]: paginas(notas(3 * DIA, 4 * DIA, 60)), [velha]: paginas([f, v, ...notas(6 * DIA, 11.4 * DIA, 48)]) });
  const it = () => ({ canal: 'Zap', ref: FONE, conv: hoje, escolha: [f._id, v._id] });
  { const M = mundo({ pags: P(), hist: [velha, meio, hoje], env: { B1327: '0' } }); const A = await W.docArqs(M.env, it()); T('ANTES: "não achei" ou não achou os escolhidos', !!(A && A.erro), A); }
  { const M = mundo({ pags: P(), hist: [velha, meio, hoje] }); const A = await W.docArqs(M.env, it());
    T('achou frente e verso, na ordem escolhida', !!(A && A.arqs && A.arqs.length === 2 && /fotof1\.jpg$/.test(A.arqs[0].u) && /fotob1\.jpg$/.test(A.arqs[1].u)), A);
    T('não pôs o print de hoje', A && A.arqs && !A.arqs.some(x => /fotoc1/.test(x.u)), A);
    T('foi direto na conversa do documento (não leu a do meio)', M.paginasLidas(meio) === 0, M.paginasLidas(meio)); T('leu além da 8ª página', M.paginasLidas(velha) > 9, M.paginasLidas(velha)); }
  { const M = mundo({ pags: P(), hist: [velha, meio, hoje], env: { DOC_ESC_D: '10' } }); const A = await W.docArqs(M.env, it()); T('DOC_ESC_D = 10: volta ao limite antigo', !!(A && A.erro), A); } }
// ---------- 2. muitas conversas desde então: a certa não fica de fora ----------
{ const f = arq(20 * DIA, 'f2'), v = arq(20 * DIA - 1, 'b2'), certa = conv(20.2, 'b1'), H = [conv(50, 'c1'), conv(40, 'c2'), conv(30, 'c3'), conv(25, 'c4'), certa, conv(9, 'c5'), conv(5, 'c6')], hoje = conv(1, 'c7');
  const pags = { [hoje]: paginas(notas(1, 60, 10)), [certa]: paginas([f, v, ...notas(19.8 * DIA, 19.9 * DIA, 60)]) }; for (const c of H) if (c !== certa) pags[c] = paginas(notas(5 * DIA, 5.1 * DIA, 60));
  const M = mundo({ pags, hist: H.concat(hoje) }); const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: hoje, escolha: [f._id, v._id] });
  T('sete conversas anteriores: achou na certa', !!(A && A.arqs && A.arqs.length === 2), A); T('abriu a certa primeiro', H.filter(c => c !== certa).every(c => M.paginasLidas(c) === 0), H.map(c => M.paginasLidas(c)));
  const M2 = mundo({ pags, hist: H.slice().reverse().concat(hoje) }); const A2 = await W.docArqs(M2.env, { canal: 'Zap', ref: FONE, conv: hoje, escolha: [f._id, v._id] }); T('com a lista ao contrário também', !!(A2 && A2.arqs && A2.arqs.length === 2), A2); }
// ---------- 3. frente numa conversa e verso noutra ----------
{ const c1 = conv(15, 'd1'), c2 = conv(8, 'd2'), hoje = conv(1, 'd3'), f = arq(14 * DIA, 'f3'), v = arq(7 * DIA, 'b3');
  const M = mundo({ pags: { [hoje]: paginas(notas(1, 60, 10)), [c1]: paginas([f, ...notas(13 * DIA, 13.5 * DIA, 60)]), [c2]: paginas([v, ...notas(6 * DIA, 6.5 * DIA, 60)]) }, hist: [c1, c2, hoje] });
  const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: hoje, escolha: [f._id, v._id] }); T('achou um em cada conversa', !!(A && A.arqs && A.arqs.length === 2), A); }
// ---------- 4. o que NÃO muda ----------
{ const f = arq(11.5 * DIA, 'f4'), v = arq(11.5 * DIA - 1, 'b4'), velha = conv(12, 'e1'), hoje = conv(1, 'e2'), pags = { [hoje]: paginas(notas(1, 60, 10)), [velha]: paginas([f, v]) };
  { const M = mundo({ pags, hist: [velha, hoje] }); const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: hoje, auto: 1 }, 48, 0); T('automático (sem escolha): documento de 11 dias continua de fora', !!(A && A.erro), A); }
  { const M = mundo({ pags, hist: [velha, hoje] }); const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: hoje }); T('pedido sem escolher arquivo: continua de fora', !!(A && A.erro), A); }
  { const g = arq(70 * DIA, 'f5'), c = conv(71, 'e3'); const M = mundo({ pags: { [hoje]: paginas(notas(1, 60, 10)), [c]: paginas([g]) }, hist: [c, hoje] }); const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: hoje, escolha: [g._id] }); T('escolhido de 70 dias: fora do limite de 60', !!(A && A.erro), A); }
  { const M = mundo({ pags, hist: [velha, hoje] }); const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: hoje, escolha: [f._id, idDe(11.5 * DIA - 2, 'dead')] }); T('faltou um dos escolhidos → erro, não anexa pela metade', !!(A && A.erro) && !A.arqs, A); } }
// ---------- 5. o pedido parado em "não achei" se resolve sozinho e vira ordem ao robô ----------
{ const f = arq(11.5 * DIA, 'f6'), v = arq(11.5 * DIA - 1, 'b6'), velha = conv(12, 'a6'), hoje = conv(1, 'b7'), pags = { [hoje]: paginas(notas(1, 60, 10)), [velha]: paginas([f, v, ...notas(6 * DIA, 11.4 * DIA, 60)]) };
  const parado = () => item('QUA0000001327', 'Quali', { conv: hoje, rb: 3, rbD: 'não achei foto nem PDF do cliente nas últimas 12 h da conversa', tF: AGORA - 20 * 60000, rbT: 1, b816n: 1, b816t: AGORA - 11 * 60000, escolha: [f._id, v._id] });
  { const M = mundo({ pags, hist: [velha, hoje] }); M.poeFila([parado()]); await W.docVarre(M.env); const it = M.fila()[0]; T('releitura: virou ordem ao robô com os 2 arquivos', it && it.rb === 1 && it.arqs && it.arqs.length === 2 && !!it.oid, it); T('contou', M.cnt('b816_resgate') === 1); }
  { const M = mundo({ pags, hist: [velha, hoje], env: { B1327: '0' } }); M.poeFila([parado()]); await W.docVarre(M.env); const it = M.fila()[0]; T('desligado: continua parado', it && it.rb === 3 && !it.arqs, it); } }
// ---------- 6. o Zap não devolve a lista de conversas anteriores: vale a conversa guardada na proposta (B1327b) ----------
{ const f = arq(11.5 * DIA, 'f7'), v = arq(11.5 * DIA - 1, 'b7'), velha = conv(12, 'a8'), hoje = conv(1, 'b8'), pags = { [hoje]: paginas([arq(40, 'c8'), ...notas(1, 60, 10)]), [velha]: paginas([f, v, ...notas(6 * DIA, 11.4 * DIA, 60)]) };
  const it = () => ({ canal: 'Zap', ref: FONE, conv: hoje, escolha: [f._id, v._id] }), rpt = (k, o) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, JSON.stringify(o), AGORA + DIA * 60000), curto = FONE.slice(0, 4) + FONE.slice(5);
  { const M = mundo({ pags, hist: [] }); const A = await W.docArqs(M.env, it()); T('sem a lista e sem nada guardado: diz que não achou, não anexa outro', !!(A && A.erro) && !A.arqs, A); }
  { const M = mundo({ pags, hist: [] }); rpt('rpt:7001', { id: 7001, num: 'QUA0000001327', fone: FONE, conv: velha }); const A = await W.docArqs(M.env, it()); T('achou pela conversa guardada na régua da portabilidade', !!(A && A.arqs && A.arqs.length === 2 && /fotof7\.jpg$/.test(A.arqs[0].u)), A); }
  { const M = mundo({ pags, hist: [] }); rpt('rpt:7001', { id: 7001, fone: curto, conv: velha }); const A = await W.docArqs(M.env, it()); T('telefone guardado sem o nono dígito: também', !!(A && A.arqs && A.arqs.length === 2), A); }
  { const M = mundo({ pags, hist: [] }); db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'x', AGORA, JSON.stringify({ conv: velha })); const A = await W.docArqs(M.env, it()); T('achou pela conversa do pedido de empréstimo', !!(A && A.arqs && A.arqs.length === 2), A); }
  { const M = mundo({ pags, hist: [] }); rpt('rpt:7002', { id: 7002, fone: '5511911111111', conv: velha }); const A = await W.docArqs(M.env, it()); T('conversa de outro telefone não entra', !!(A && A.erro), A); }
  { const M = mundo({ pags, hist: [], env: { B1327: '0' } }); rpt('rpt:7001', { id: 7001, fone: FONE, conv: velha }); const A = await W.docArqs(M.env, it()); T('B1327 = 0: como antes', !!(A && A.erro), A); } }
console.log(ok + ' ok, ' + er + ' erro'); process.exit(er ? 1 : 0);
