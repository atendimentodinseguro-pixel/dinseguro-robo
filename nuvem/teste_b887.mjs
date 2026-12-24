// Teste do B887 — 'Nome (CPF …): conferir no C6…' é pedido de CONFERIR, não de anexar. Código real, dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b887.mjs
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b887_teste.mjs', SRC.replace('export default {', 'const WORKER887 = {') + '\nexport { docArqs, docAviso, docVarre, docLe, docPoe, agFaz, docExtras816, c6Dica816, docTx816, docNum, docPag816 };\n');
const W = await import('/tmp/worker_b887_teste.mjs');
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


const PED = 'Cliente Teste da Silva (CPF 00000000191): conferir no C6 Autorizador a proposta 980000041, se o RG anexado em 23/12 às 10:13 entrou, se falta clicar em Aprova e dizer o que falta';
const est = { 980000041: { f: 'PENDENTE DOCUMENTOS', a: 'DOCUMENTOS PENDENTES', s: 'PEN' } };
const roda = async (tx, env = {}, comEsteira = true) => { const M = mundo({ pags: { [CONV]: paginas([arq(30, 'f10')]) }, env }); if (comEsteira) M.esteira(est); const r = await W.agFaz(M.env, FONE, CONV, 'ROBO: ' + tx); return { M, r, nota: M.S.notas.join(' ') }; };
{ const x = await roda(PED, { B887: '0' }); T('ANTES (B887 = 0): o pedido de conferir entrava na fila de anexar', x.M.fila().length === 1, x.M.fila()); }
{ const x = await roda(PED); T('não entra na fila de anexar', x.M.fila().length === 0, x.M.fila()); T('a nuvem responde com a esteira', x.r === 1 && /980000041: .*DOCUMENTOS PENDENTES/.test(x.nota), x.nota.slice(0, 500)); T('não diz que o robô vai colocar o documento', !/vai colocar AGORA/.test(x.nota)); }
{ const x = await roda(PED, {}, false); T('esteira sem leitura: também não vira anexar', x.M.fila().length === 0, x.M.fila()); }
{ const x = await roda('conferir no C6 a proposta 980000041 se o RG anexado entrou'); T('sem o nome: como antes', x.M.fila().length === 0 && x.r === 1); }
{ const x = await roda('anexar no C6 o documento na proposta 980000041'); T('anexar continua entrando na fila', x.M.fila().length === 1, x.M.fila()); }
{ const x = await roda('Cliente Teste (CPF 00000000191): anexar no C6 o documento na proposta 980000041'); T('nome + anexar continua entrando', x.M.fila().length === 1, x.M.fila()); }
{ const x = await roda('Cliente Teste: conferir e anexar no C6 o documento na proposta 980000041'); T('nome + conferir e anexar continua entrando', x.M.fila().length === 1, x.M.fila()); }
{ const x = await roda(PED, { B816: '0' }); T('B816 = 0 desliga tudo, como antes', x.M.fila().length === 1); }
console.log('B887: ' + ok + ' ok, ' + er + ' erro(s)'); process.exit(er ? 1 : 0);
