// Teste do B816 — documento de quem assinou: a nuvem lê a conversa inteira, relê sozinha o pedido parado em "não achei",
// não confunde CPF com proposta, manda o documento para todas as propostas e responde "conferir no C6" com a esteira.
// uso: TZ=UTC node --no-warnings nuvem/teste_b816.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: CPFs, telefones, números de proposta e arquivos inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b816_teste.mjs', SRC.replace('export default {', 'const WORKER816 = {') + '\nexport { docArqs, docAviso, docVarre, docLe, docPoe, agFaz, docExtras816, c6Dica816, docTx816, docNum, docPag816 };\n');
const W = await import('/tmp/worker_b816_teste.mjs');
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

// ---------- 1. arquivos escolhidos pelo agente, mandados ontem e fora da 1ª página ----------
{ const frente = arq(20 * 60, 'f1'), verso = arq(20 * 60 - 2, 'b1'), cortada = arq(20 * 60 - 1, 'c1');
  const conversa = paginas([frente, verso, cortada, ...notas(1, 300, 12)]);   // 25 notas depois das fotos → as fotos caem na 3ª página
  const it = { canal: 'Zap', ref: FONE, conv: CONV, escolha: [frente._id, verso._id] };
  { const M = mundo({ pags: { [CONV]: conversa }, env: { B816: '0' } }); const A = await W.docArqs(M.env, it);
    T('ANTES (B816 desligado): "não achei foto nem PDF" com as fotos na conversa', !!(A && A.erro && /n[ãa]o achei/.test(A.erro)), A); T('antes: leu 1 página só', M.paginasLidas(CONV) === 1, M.S.pedidos); }
  { const M = mundo({ pags: { [CONV]: conversa } }); const A = await W.docArqs(M.env, it);
    T('escolhidos de ontem, 3ª página: achou os 2', !!(A && A.arqs && A.arqs.length === 2), A);
    T('na ordem que o agente escolheu (frente, verso) e sem a foto cortada', A && A.arqs && /fotof1\.jpg$/.test(A.arqs[0].u) && /fotob1\.jpg$/.test(A.arqs[1].u), A);
    T('marcou que foram escolhidos', A && A.escolhidos === 1); T('parou de ler quando achou os dois (3 páginas)', M.paginasLidas(CONV) === 3, M.paginasLidas(CONV)); } }

// ---------- 2. pedido do agente sem escolher arquivo: documento de 3 h atrás na 2ª página ----------
{ const f = arq(180, 'a2'), v = arq(179, 'b2'); const conversa = paginas([f, v, ...notas(1, 170, 12)]);
  const M = mundo({ pags: { [CONV]: conversa } }); const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: CONV });
  T('sem escolha: achou frente e verso na 2ª página', !!(A && A.arqs && A.arqs.length === 2), A);
  const M0 = mundo({ pags: { [CONV]: conversa }, env: { B816: '0' } }); const A0 = await W.docArqs(M0.env, { canal: 'Zap', ref: FONE, conv: CONV }); T('antes: não achava', !!(A0 && A0.erro), A0); }

// ---------- 3. automático (banco pediu): foto de 30 h atrás na 4ª página; não lê além da janela ----------
{ const f = arq(30 * 60, 'a3'), v = arq(30 * 60 - 1, 'b3'); const conversa = paginas([f, v, ...notas(1, 1795, 60), ...notas(3000, 9000, 100)]);   // 30 notas recentes + 61 antigas
  const M = mundo({ pags: { [CONV]: conversa } }); const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: CONV, auto: 1 }, 48, 0);
  T('automático: achou a foto de 30 h atrás', !!(A && A.arqs && A.arqs.length === 2), A);
  T('automático: não passou de 6 páginas (1ª + 5)', M.paginasLidas(CONV) <= 6, M.paginasLidas(CONV));
  const M2 = mundo({ pags: { [CONV]: paginas([arq(70 * 60, 'e3'), ...notas(1, 4000, 100)]) } }); const A2 = await W.docArqs(M2.env, { canal: 'Zap', ref: FONE, conv: CONV, auto: 1 }, 48, 0);
  T('automático: foto de 70 h atrás fica de fora (janela de 48 h)', !!(A2 && A2.erro), A2); }

// ---------- 4. faltou um dos escolhidos: não anexa outro no lugar ----------
{ const frente = arq(60, 'f4'), outra = arq(58, 'e4'); const some = idDe(59, 'dead4');
  const M = mundo({ pags: { [CONV]: paginas([frente, outra, ...notas(1, 50, 10)]) } }); const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: CONV, escolha: [frente._id, some] });
  T('faltou 1 dos 2 escolhidos → erro claro', !!(A && A.erro && /agente escolheu achei 1/.test(A.erro)), A); T('e não devolve arquivo nenhum', !(A && A.arqs));
  const A1 = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: CONV, escolha: [outra._id] }); T('1 escolhido (frente e verso na mesma foto) → vai só ele', !!(A1 && A1.arqs && A1.arqs.length === 1 && /fotoe4\.jpg$/.test(A1.arqs[0].u)), A1); }

// ---------- 5. o arquivo escolhido está numa conversa ANTERIOR do contato ----------
{ const f = arq(50 * 60, 'f5'), v = arq(50 * 60 - 1, 'b5');
  const M = mundo({ pags: { [CONV]: paginas([arq(30, 'c5'), ...notas(1, 60, 10)]), [CONV_ANT]: paginas([f, v, ...notas(50 * 60 - 200, 50 * 60 - 10, 10)]) }, hist: [CONV, CONV_ANT] });
  const A = await W.docArqs(M.env, { canal: 'Zap', ref: FONE, conv: CONV, escolha: [f._id, v._id] });
  T('escolhidos na conversa anterior: achou os 2', !!(A && A.arqs && A.arqs.length === 2 && /fotof5\.jpg$/.test(A.arqs[0].u)), A);
  T('e não trocou pelo print de agora', A && A.arqs && !A.arqs.some(x => /fotoc5/.test(x.u)), A); }

// ---------- 6. pedido parado em "não achei" é relido sozinho ----------
{ const frente = arq(20 * 60, 'f6'), verso = arq(20 * 60 - 2, 'b6'); const conversa = paginas([frente, verso, ...notas(1, 300, 12)]);
  const parado = () => item('QUA0000000816', 'Quali', { rb: 3, rbD: 'não achei foto nem PDF do cliente nas últimas 12 h da conversa', tF: AGORA - 20 * 60000, rbT: 1, escolha: [frente._id, verso._id] });
  { const M = mundo({ pags: { [CONV]: conversa } }); M.poeFila([parado()]); await W.docVarre(M.env); const it = M.fila()[0];
    T('releitura: o pedido virou ORDEM AO ROBÔ', it && it.rb === 1 && Array.isArray(it.arqs) && it.arqs.length === 2 && !!it.oid, it);
    T('releitura: zerou os avisos e tirou o motivo antigo', it && it.n === 0 && !it.rbD, it); T('releitura: contou', M.cnt('b816_resgate') === 1);
    T('releitura: não avisou a Stefany nesta volta', !M.S.pedidos.some(x => /ntfy|avisa/i.test(x)) && it.n === 0, M.S.pedidos.slice(-5)); }
  { const M = mundo({ pags: { [CONV]: conversa }, env: { B816: '0' } }); M.poeFila([parado()]); await W.docVarre(M.env); const it = M.fila()[0]; T('desligado: continua parado em "não achei"', it && it.rb === 3 && !it.arqs, it); }
  { const M = mundo({ pags: { [CONV]: paginas(notas(1, 100, 10)) } }); M.poeFila([parado()]); await W.docVarre(M.env); const it = M.fila()[0];
    T('sem arquivo na conversa: continua parado, com a tentativa contada', it && it.rb === 3 && it.b816n === 1, it);
    await W.docVarre(M.env); T('não relê de novo antes de 10 min', M.fila()[0].b816n === 1, M.fila()[0]); }
  { const M = mundo({ pags: { [CONV]: conversa } }); M.poeFila([Object.assign(parado(), { rbD: 'o robô não fez em 8 min (aba do Quali fechada ou parada)' })]); await W.docVarre(M.env); T('erro de outro tipo não entra na releitura', !M.fila()[0].b816n, M.fila()[0]); } }

// ---------- 7. CPF no pedido não vira número de proposta; "propostas" no plural; todas entram ----------
{ const f = arq(30, 'f7'), v = arq(29, 'b7'); const tx = 'anexar no C6 Autorizador (DOC IDENTIFICACAO, frente e verso) o documento do CLIENTE TESTE (CPF ' + CPF + ') nas propostas 980000001 980000002 — arquivos ' + f._id + ' ' + v._id;
  T('texto limpo: sem CPF e no singular', !/00000000191/.test(W.docTx816({}, tx)) && /nas proposta 980000001/.test(W.docTx816({}, tx)), W.docTx816({}, tx));
  T('desligado: texto igual', W.docTx816({ B816: '0' }, tx) === tx);
  { const M = mundo({ pags: { [CONV]: paginas([f, v, txt('atendente', 5, 'ok')]) } }); const r = await W.docAviso(M.env, { canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', tx }); const L = M.fila();
    T('entrou a 1ª proposta', L.some(x => x.num === '980000001' && x.rb === 1 && x.arqs && x.arqs.length === 2), L.map(x => [x.num, x.rb])); T('entrou a 2ª proposta com o mesmo documento', L.some(x => x.num === '980000002' && x.rb === 1 && x.arqs && x.arqs.length === 2), L.map(x => [x.num, x.rb]));
    T('nenhum pedido com o CPF no lugar da proposta', !L.some(x => x.num === CPF || x.id === CPF), L.map(x => x.num)); T('devolveu "ordem ao robô"', r === 'rb' || r === 'rep', r); T('contou as propostas a mais', M.cnt('b816_extras') === 1, M.cnt('b816_extras')); }
  { const M = mundo({ pags: { [CONV]: paginas([f, v, txt('atendente', 5, 'ok')]) }, env: { B816: '0' } }); await W.docAviso(M.env, { canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', tx }); const L = M.fila();
    T('ANTES: o CPF virava o número da proposta', L.length === 1 && L[0].num === CPF, L.map(x => x.num)); } }

// ---------- 8. Quali: "na proposta A e também nas B e C" ----------
{ const f = arq(30, 'f8'); const tx = 'anexar no Quali o documento na proposta QUA0000000001 e também nas QUA0000000002 e QUA0000000003 — arquivos ' + f._id;
  const M = mundo({ pags: { [CONV]: paginas([f, txt('atendente', 5, 'ok')]) } }); await W.docAviso(M.env, { canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', tx }); const L = M.fila();
  T('Quali: as 3 propostas entraram', ['QUA0000000001', 'QUA0000000002', 'QUA0000000003'].every(n => L.some(x => x.num === n && x.rb === 1 && x.arqs && x.arqs.length === 1)), L.map(x => [x.num, x.rb]));
  T('Quali: cada uma com a sua ordem', new Set(L.map(x => x.oid)).size === 3, L.map(x => x.oid)); }

// ---------- 9. C6: o documento vai para as propostas do mesmo cliente que a esteira mostra pedindo documento ----------
{ const f = arq(30, 'f9'), v = arq(29, 'b9'); const pede = 'AGUARDANDO ENVIO DOC.';
  const est = { '980000010': { s: 'AND', a: 'AGUARDA REFIN', f: pede, c: CPF, n: 'CLIENTE TESTE' }, '980000011': { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: pede, c: CPF, n: 'CLIENTE TESTE' }, '980000012': { s: 'AND', a: 'AGUARDA REFIN', f: pede, c: CPF, n: 'CLIENTE TESTE' }, '980000013': { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: pede, c: CPF, n: 'CLIENTE TESTE' }, '980000015': { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'NÃO INICIADO', c: CPF, n: 'CLIENTE TESTE' }, '980000099': { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: pede, c: '00000000272', n: 'OUTRO CLIENTE' } };
  const tx = 'anexar no C6 o documento na proposta 980000013 e também nas 980000012 — arquivos ' + f._id + ' ' + v._id;
  const M = mundo({ pags: { [CONV]: paginas([f, v, txt('atendente', 5, 'ok')]) } }); M.esteira(est); await W.docAviso(M.env, { canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', tx }); const L = M.fila(); const ns = L.map(x => x.num).sort();
  T('C6: entrou a pedida e a outra do cliente que pede documento', ns.includes('980000013') && ns.includes('980000011'), ns);
  T('C6: portabilidade em AGUARDA REFIN fica de fora, mesmo citada (anda junto com o refin)', !ns.includes('980000012') && !ns.includes('980000010'), ns);
  T('C6: proposta que o cliente nem abriu fica de fora', !ns.includes('980000015'), ns); T('C6: proposta de OUTRO cliente nunca entra', !ns.includes('980000099'), ns);
  T('C6: as duas com os 2 arquivos e ordem ao robô', L.every(x => x.rb === 1 && x.arqs && x.arqs.length === 2), L.map(x => [x.num, x.rb, (x.arqs || []).length]));
  const M2 = mundo({ pags: { [CONV]: paginas([f, v, txt('atendente', 5, 'ok')]) } }); M2.KVM.set('c6_esteira', JSON.stringify({ t: AGORA - 3 * 3600000, tl: AGORA - 3 * 3600000, p: est })); await W.docAviso(M2.env, { canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', tx }); const n2 = M2.fila().map(x => x.num).sort();
  T('C6 com a esteira velha (3 h): vale só o que o agente citou', n2.join() === '980000012,980000013', n2); }

// ---------- 10. "conferir" não é pedido de anexar ----------
{ const M = mundo({ pags: { [CONV]: paginas([arq(30, 'f10')]) } }); const r = await W.docAviso(M.env, { canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', tx: 'conferir no C6 Autorizador as propostas 980000021 e 980000022 e dizer se o RG anexado em 21/12 entrou e o que falta' });
  T('"conferir… RG anexado" não entra na fila de anexar', r === false && M.fila().length === 0, [r, M.fila().length]);
  const M0 = mundo({ pags: { [CONV]: paginas([arq(30, 'f10')]) }, env: { B816: '0' } }); await W.docAviso(M0.env, { canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', tx: 'conferir no C6 Autorizador as propostas 980000021 e 980000022 e dizer se o RG anexado em 21/12 entrou e o que falta' }); T('ANTES: entrava', M0.fila().length === 1, M0.fila().length); }

// ---------- 11. "ROBO: conferir no C6 <números>": resposta na hora com a esteira ----------
{ const est = { '980000031': { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'AGUARDANDO ENVIO DOC.', c: CPF, n: 'CLIENTE TESTE' }, '980000032': { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'AGUARDA SELFIE', c: CPF, n: 'CLIENTE TESTE' }, '980000033': { s: 'AND', a: 'ANALISE CREDITO', f: 'CONCLUÍDO', c: CPF, n: 'CLIENTE TESTE' } };
  const M = mundo({ pags: { [CONV]: paginas([txt('usuario', 3, 'oi')]) } }); M.esteira(est);
  const r = await W.agFaz(M.env, FONE, CONV, 'ROBO: conferir no C6 Autorizador as propostas 980000031, 980000032, 980000033 e 980000039');
  const nota = M.S.notas.join(' ');
  T('conferir no C6: a nuvem tratou o pedido', r === 1, r); T('conferir no C6: a nota traz o estado de cada proposta', /980000031: PEN · AGUARDA FORM DIG WEB · AGUARDANDO ENVIO DOC\. → falta o DOCUMENTO/.test(nota) && /980000032:[^|]*falta a SELFIE/.test(nota) && /980000033:[^|]*formalização concluída/.test(nota), nota.slice(0, 600));
  T('conferir no C6: proposta fora da esteira é dita', /980000039: não aparece na esteira/.test(nota), nota.slice(0, 600)); T('conferir no C6: não entrou nada na fila de anexar', M.fila().length === 0); T('conferir no C6: contou', M.cnt('b816_confere') === 1);
  T('dica: documento e selfie', W.c6Dica816({ s: 'PEN', a: 'DOCUMENTOS PENDENTES', f: 'PENDENTE DOC E SELFIE' }) === ' → falta o DOCUMENTO e a SELFIE'); T('dica: não abriu o link', / não abriu o link/.test(W.c6Dica816({ s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'NÃO INICIADO' }))); T('dica: cancelada', W.c6Dica816({ s: 'CAN', a: 'CANCELADA', f: 'CANCELADO' }) === ' → cancelada'); }

// ---------- B888: nome do cliente antes do "conferir" ----------
{ const NOME = 'CLIENTE TESTE (CPF 52998224725): '; const conf = NOME + 'conferir no C6 Autorizador a proposta 980000041, se o RG anexado em 23/12 entrou e dizer o que falta';
  const pede = async (tx, env) => { const M = mundo({ pags: { [CONV]: paginas([arq(30, 'fa'), arq(29, 'ba')]) }, env: env || {} }); const r = await W.docAviso(M.env, { canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', tx }); return [r, M.fila().length]; };
  let x = await pede(conf); T('B888: nome + conferir não vira ordem de anexar', x[0] === false && x[1] === 0, x);
  x = await pede(conf, { B888: '0' }); T('B888 = 0: volta ao defeito (entrava na fila)', x[1] === 1, x);
  x = await pede('anexar no C6 a proposta 980000041: conferir se é frente e verso'); T('B888: anexar no começo continua anexando', x[1] === 1, x);
  x = await pede(NOME + 'anexar no C6 o documento na proposta 980000041'); T('B888: nome + anexar continua anexando', x[1] === 1, x);
  x = await pede(NOME + 'conferir e anexar no C6 o documento na proposta 980000041'); T('B888: nome + conferir e anexar continua anexando', x[1] === 1, x);
  const M = mundo({ pags: { [CONV]: paginas([arq(30, 'fb')]) } }); M.esteira({ '980000041': { s: 'PEN', a: 'DOCUMENTOS PENDENTES', f: 'PENDENTE DOCUMENTOS', c: CPF, n: 'CLIENTE TESTE' } });
  const r = await W.agFaz(M.env, FONE, CONV, 'ROBO: ' + conf); T('B888: a nuvem responde com a esteira', r === 1 && /980000041:[^|]*falta o DOCUMENTO/.test(M.S.notas.join(' ')) && M.fila().length === 0, M.S.notas); }

console.log('B816+B888: ' + ok + ' ok, ' + er + ' erro(s)'); process.exit(er ? 1 : 0);
