// Teste do B847 — conta de proposta JÁ ASSINADA é com a Stefany: a nuvem não redigita, não manda link novo e não pede
// cancelamento; avisa a Stefany na hora e deixa a nota para o agente. A assinatura do C6 é conferida também na esteira.
// uso: TZ=UTC node --no-warnings nuvem/teste_b847.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs, contas e números de proposta inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 20, 49, 0);   // quarta 23/12/2026, 17:49 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b847_teste.mjs', SRC.replace('export default {', 'const WORKER847 = {') + '\nexport { f2Ajusta, trocaConta802, f2C6Hold, contaMao847, c6Ass847, c6Para847, quase847, contaIgual824 };\n');
const W = await import('/tmp/worker_b847_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const CPF = '01234567890', FONE = '5511970000847', N1 = '980000001', N2 = '980000002', NF = '55000123', CONV = '6b2b00000000000000000847';
const ASS = 'AND · AG DESBLOQ BNF · CONCLUÍDO · CLIENTE', DOC = 'PEN · AGUARDA FORM DIG WEB · AGUARDANDO ENVIO DOC. · CLIENTE', NAO = 'PEN · AGUARDA FORM DIG WEB · NÃO INICIADO · CLIENTE';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const pay = (o = {}) => Object.assign({ type: 'CONTA_CORRENTE', bank_code: 341, branch: '0475', account: '35123', account_digit: '0', branch_digit: null }, o);
const prop = (num, o = {}) => ({ id: +num - 970000000, stage: o.stage || 'awaiting_formalization', customer: { cpf: CPF, name: 'CLIENTE DO TESTE' }, proposal: { bank: { name: o.banco || 'Banco C6' } }, bank_reference: { proposal_number: num, bank_status: o.st || 'PENDENTE FORMALIZACAO' }, dates: { created_at: '2026-12-23 10:30:00', cancellation_date: null }, payment: o.semPg ? undefined : pay(o.pg || {}) });
const MESMA = { banco: '341', agencia: '0475', conta: '351230', tipo_conta: 'CORRENTE' };   // a que já está na proposta (conta e dígito juntos)
const OUTRA = { banco: '341', agencia: '9118', conta: '778899', tipo_conta: 'CORRENTE' };   // a certa, que o cliente mandou
const OUTRA2 = { banco: '104', agencia: '0012', conta: '00445566', tipo_conta: 'POUPANCA' };
const SEMDV = { banco: '341', agencia: '0475', conta: '35123', tipo_conta: 'CORRENTE' };    // a mesma, escrita sem o dígito
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of ['kv', 'cnt', 'f2', 'lt']) db.exec('DELETE FROM ' + t);
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ B936: '0' /* aqui se mede cada aviso; a lista única tem o teste_b936 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { pedidos: [], zr: [], listas: 0, props: o.props || [prop(N1)] };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u);
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(String(url))) { if (m !== 'GET') S.zr.push(String((op && op.body) || '')); return R({ ok: true }); }
    if (/\/proposals\?search=/.test(u)) { S.listas++; if (o.falhaLista && S.listas >= o.falhaLista) return R({ message: 'Limite de requisições em janela curta atingido.' }, 429); return R({ data: S.props }); }
    let mm; if ((mm = u.match(/\/proposals\/(\d+)$/))) { const x = S.props.find(p => String(p.id) === mm[1]); return x ? R({ data: x }) : R({}, 404); }
    return R({ data: [] }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 86400000);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const lt = (p, tx) => db.prepare('INSERT INTO lt VALUES (?,?,?,?,?,?,?,?,?,?)').run('c6|' + p + '|' + Math.random(), AGORA - 3600e3, CPF, '', '', p, 'C6', 'banco', 'C6 Autorizador (proposta apareceu na esteira)', tx);
  for (const [p, tx] of (o.lt || [])) lt(p, tx);
  poe('batida_viva', String(AGORA)); poe('doc_central', String(AGORA));
  const J = k => { try { return JSON.parse(kv(k) || 'null'); } catch (e) { return null; } };
  const avisos = () => (J('av_web') || []); const stef = () => avisos().filter(a => /^PENDENTE STEFANY: alterar a conta à mão/.test(a.titulo));
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const gente = () => ((J('fila@d1') || J('fila') || {}).gente || []);
  const notas = () => S.zr.filter(b => /CONTA DE PROPOSTA ASSINADA \(B847\)/.test(b));
  const f2 = () => db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(FONE) || null;
  const poeF2 = P => db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, P.st, AGORA, JSON.stringify(P));
  return { env, S, kv, poe, cnt, lt, avisos, stef, reg, gente, notas, f2, poeF2, J, ordens: () => J('canc_ord') || [] }; }
const PN = (o = {}) => Object.assign({ fone: FONE, fEnvio: FONE, cpf: CPF, nm: 'Cliente', nome: 'CLIENTE DO TESTE', st: 'vig', banco: 'C6', lib: '8.504,40', parc: '203,21', prazo: '108', proposta: N1, propNc: String(+N1 - 970000000), ficha: { nome: 'CLIENTE DO TESTE', numero: '10' }, tipo: 'aceite', conv: CONV, sid: 'sid847' }, o);
const ajusta = async (M, P, d, origem) => { M.poeF2(P); return W.f2Ajusta(M.env, P, d, origem || 'cliente mandou a conta (B503)').catch(e => 'erro: ' + e.message); };
const redigitou = M => M.reg().some(l => /AJUSTE \(.*redigitando no /.test(l));
const mandouCancelar = M => M.reg().some(l => /vai ser cancelada pelo (agente do Chrome|ROBÔ assim que a nova estiver gravada)/.test(l)) || M.gente().some(x => /CANCELAR no Autorizador do C6/.test(String(x.motivo || '')));   /* desde a B853 o cancelamento da NÃO assinada fica com o robô, quando a nova está gravada */   /* o pedido de tela sai junto com essa linha do diário (depois, no teste, a digitação de mentira falha e o pedido de gente toma o lugar dele na fila) */

// ───────── A. o caso do dia: assinou de manhã, o New Corban não marca a assinatura do C6, mandou a conta certa à tarde ─────────
let M = mundo({ lt: [[N1, ASS]] }); let r = await ajusta(M, PN(), { conta: OUTRA });
T('A01 assinada na ESTEIRA do C6 (New Corban ainda "aguardando assinatura"): NÃO redigita', typeof r === 'string' && /JÁ FOI ASSINADA \(esteira do C6\)/.test(r) && /não redigitei/.test(r) && !redigitou(M), { r, reg: M.reg() });
T('A02 e NÃO pede o cancelamento da assinada', !mandouCancelar(M) && M.ordens().length === 0, M.gente());
T('A03 o pedido continua como estava (mesma proposta, mesmo estado)', M.f2().st === 'vig' && JSON.parse(M.f2().v).proposta === N1, M.f2());
T('A04 nada foi digitado no New Corban', !M.S.pedidos.some(p => /^POST /.test(p) && !/^POST \/conversation\//.test(p)), M.S.pedidos.filter(p => /^POST/.test(p)));
T('A05 a Stefany é avisada NA HORA, uma vez', M.stef().length === 1 && M.stef()[0].titulo === 'PENDENTE STEFANY: alterar a conta à mão no C6', M.avisos());
let d = (M.stef()[0] || {}).detalhe || '';
T('A06 o aviso diz o cliente (nome, telefone, Zap), a proposta e que está assinada', /^Cliente · \(11\) 97000-0847 · Zap \(CPF final 7890\)/.test(d) && d.includes('C6 nº ' + N1) && /já está ASSINADA \(esteira do C6\)/.test(d), d);
T('A07 o aviso traz a conta que o cliente mandou e manda conferir na mensagem', /banco 341, agência 9118, conta com o dígito 778899\. Confira na mensagem dele antes de gravar/.test(d), d);
T('A08 o aviso diz que a nuvem não redigitou nem mandou link', /A nuvem NÃO redigitou e NÃO mandou link novo\./.test(d) && d.length < 600, d);
T('A09 o aviso é dos que saem na hora (título com PENDENTE STEFANY) e não cai no resumo da hora', !(M.J('av820_fila') || []).length && M.J('wa_ord').length === 1 && /alterar a conta à mão no C6/.test(M.J('wa_ord')[0].texto), { f: M.J('av820_fila'), w: M.J('wa_ord') });
T('A10 fica a nota para o agente na conversa, com a regra', M.notas().length === 1 && /NÃO redigitou e AVISOU A STEFANY/.test(M.notas()[0]) && /não se redigita, não se cancela e não se manda link novo/.test(M.notas()[0]) && /desbloqueio e anuência/.test(M.notas()[0]), M.S.zr);
T('A11 a nota não leva o número da conta', !/778899/.test(M.notas()[0] || ''), M.notas());
T('A12 a resposta ao agente leva a regra e diz que a Stefany já foi avisada', /REGRA DA STEFANY \(23\/12 19:15\)/.test(r) && /A nuvem JÁ AVISOU a Stefany agora\./.test(r) && /sem assinar de novo/.test(r), r);
T('A13 conta b847_aviso e registra no diário', M.cnt('b847_aviso') === 1 && M.reg().some(l => /B847: a C6 nº 980000001 já está ASSINADA \(esteira do C6\).*NÃO redigitei; Stefany avisada/.test(l)), M.reg());
// de novo a mesma conta → não repete; outra conta → avisa de novo
r = await ajusta(M, PN(), { conta: OUTRA });
T('A14 a mesma conta de novo: não repete o aviso nem a nota', M.stef().length === 1 && M.notas().length === 1 && /JÁ FOI AVISADA desta conta/.test(r) && M.cnt('b847_aviso') === 1, { r, n: M.stef().length });
r = await ajusta(M, PN(), { conta: OUTRA2 });
T('A15 o cliente manda OUTRA conta ainda: novo aviso, com a conta nova (poupança)', M.stef().length === 2 && /banco 104, agência 0012, conta com o dígito 00445566 \(poupança\)/.test(M.stef()[1].detalhe), M.stef());

// ───────── B. a chave e o que não muda ─────────
M = mundo({ lt: [[N1, ASS]], env: { B847: '0', B848: '0' } }); r = await ajusta(M, PN(), { conta: OUTRA });
T('B01 B847 = 0 e B848 = 0 (como era em 23/12 17:49): redigita e manda cancelar a assinada — o defeito', redigitou(M) && mandouCancelar(M) && M.stef().length === 0, { r, reg: M.reg(), g: M.gente() });
M = mundo({ lt: [[N1, ASS]], env: { B847: '0' } }); r = await ajusta(M, PN(), { conta: OUTRA });
T('B01b só a B847 desligada: a trava da assinatura pela esteira (B848) continua — não redigita; só o aviso à Stefany é que não sai', /JÁ FOI ASSINADA \(esteira do C6\)/.test(String(r)) && !redigitou(M) && !mandouCancelar(M) && M.stef().length === 0, { r, reg: M.reg() });
M = mundo({ lt: [[N1, ASS]], env: { B848: '0' } }); r = await ajusta(M, PN(), { conta: OUTRA });
T('B01c só a B848 desligada: a B847 sozinha segura e avisa', /JÁ FOI ASSINADA \(esteira do C6\)/.test(String(r)) && !redigitou(M) && M.stef().length === 1, { r, reg: M.reg() });
M = mundo({ lt: [[N1, NAO]] }); r = await ajusta(M, PN(), { conta: OUTRA });
T('B02 proposta NÃO assinada (esteira "não iniciado"): a regra B503 continua — cancela e refaz com a conta certa', redigitou(M) && mandouCancelar(M) && M.stef().length === 0 && M.notas().length === 0, { r, reg: M.reg() });
M = mundo({}); r = await ajusta(M, PN(), { conta: OUTRA });
T('B03 proposta que ainda não apareceu na esteira: segue a B503 (refaz)', redigitou(M) && M.stef().length === 0, { r, reg: M.reg() });
M = mundo({ lt: [[N1, 'REP · REPROVADA ·  · CLIENTE']] }); r = await ajusta(M, PN(), { conta: OUTRA });
T('B04 proposta reprovada na esteira não conta como assinada', redigitou(M) && M.stef().length === 0, { r });
M = mundo({ lt: [[N1, DOC]] }); r = await ajusta(M, PN(), { conta: OUTRA });
T('B05 "aguardando envio de documento" na esteira = assinada → não redigita e avisa', /esteira do C6/.test(String(r)) && !redigitou(M) && M.stef().length === 1, { r });
M = mundo({ lt: [[N1, ASS]] }); r = await ajusta(M, PN(), { conta: MESMA });
T('B06 assinada e a conta informada é a MESMA da proposta: não avisa ninguém', /JÁ FOI ASSINADA/.test(r) && /é a MESMA que já está na proposta nº 980000001: não há nada para alterar/.test(r) && M.stef().length === 0 && M.notas().length === 0 && M.cnt('b847_igual') === 1 && !redigitou(M), { r });
M = mundo({ lt: [[N1, ASS]] }); r = await ajusta(M, PN(), { cep: '01001000', numero: '55' }, 'cliente mandou o CEP');
T('B07 assinada na esteira e o cliente corrige o CEP: não redigita (e não há conta para a Stefany)', /JÁ FOI ASSINADA \(esteira do C6\)/.test(String(r)) && !redigitou(M) && M.stef().length === 0, { r });
M = mundo({ lt: [[N1, ASS]], falhaLista: 2 }); r = await ajusta(M, PN(), { conta: OUTRA });
T('B08 New Corban no limite na hora de comparar a conta: o aviso sai mesmo assim (houve pedido de troca)', M.stef().length === 1 && !redigitou(M), { r, a: M.avisos() });
// assinatura vista pelo New Corban (já era barrada; agora também avisa a Stefany)
M = mundo({ props: [prop(N1, { stage: 'in_progress', st: 'AGUARDA AVERBACAO' })] }); r = await ajusta(M, PN(), { conta: OUTRA });
T('B09 assinada pelo New Corban: não redigita (já era assim) e agora avisa a Stefany', /JÁ FOI ASSINADA \(New Corban: in_progress/.test(r) && !redigitou(M) && M.stef().length === 1 && /ASSINADA \(New Corban: in_progress/.test(M.stef()[0].detalhe), { r, a: M.avisos() });
M = mundo({ props: [prop(NF, { stage: 'in_progress', st: '56 VALIDANDO DOCUMENTOS', banco: 'FACTA' })] }); r = await ajusta(M, PN({ banco: 'FACTA', proposta: NF, propNc: String(+NF - 970000000) }), { conta: OUTRA });
T('B10 outro banco (FACTA) assinada: mesmo caminho, o aviso diz o banco', M.stef().length === 1 && M.stef()[0].titulo === 'PENDENTE STEFANY: alterar a conta à mão no FACTA' && M.stef()[0].detalhe.includes('FACTA nº ' + NF), M.avisos());
// pedido que a nuvem já sabe que está assinado
M = mundo({}); r = await ajusta(M, PN({ st: 'ass' }), { conta: OUTRA }, 'agente: AJUSTAR DADOS');
T('B11 pedido já assinado + agente pede a conta: não ajusta e a Stefany é avisada', /^a proposta já foi assinada — ajuste só na tela do banco/.test(r) && /REGRA DA STEFANY/.test(r) && M.stef().length === 1 && /pedido já assinado/.test(M.stef()[0].detalhe) && !redigitou(M), { r });
M = mundo({}); r = await ajusta(M, PN({ st: 'pago' }), { conta: OUTRA }, 'agente: AJUSTAR DADOS');
T('B12 pedido já PAGO: não avisa (não há mais conta para alterar)', r === 'a proposta já foi assinada — ajuste só na tela do banco' && M.stef().length === 0, { r });
M = mundo({}); r = await ajusta(M, PN({ st: 'ass' }), { cep: '01001000' }, 'agente: AJUSTAR DADOS');
T('B13 pedido assinado e ajuste de CEP: resposta de sempre, sem aviso', r === 'a proposta já foi assinada — ajuste só na tela do banco' && M.stef().length === 0, { r });
M = mundo({ env: { B847: '0' } }); r = await ajusta(M, PN({ st: 'ass' }), { conta: OUTRA }, 'agente: AJUSTAR DADOS');
T('B14 B847 = 0: pedido assinado responde como antes, sem aviso', r === 'a proposta já foi assinada — ajuste só na tela do banco' && M.stef().length === 0, { r });

// ───────── C. aviso sem pedido de ninguém (cliente com pedido assinado manda uma conta na conversa) ─────────
const passivo = (M, c) => W.contaMao847(M.env, PN({ st: 'ass' }), c, N1, 'pedido já assinado', 'C6', { estrito: 1 });
M = mundo({}); r = await passivo(M, OUTRA);
T('C01 conta DIFERENTE da que está na proposta: avisa a Stefany', M.stef().length === 1 && M.notas().length === 1, { r, a: M.avisos() });
M = mundo({}); r = await passivo(M, MESMA);
T('C02 a mesma conta (cliente só confirmou a conta): não avisa', M.stef().length === 0 && M.notas().length === 0, { r });
M = mundo({}); r = await passivo(M, SEMDV);
T('C03 a mesma conta escrita sem o dígito: não avisa', r === '' && M.stef().length === 0, { r });
M = mundo({ falhaLista: 1 }); r = await passivo(M, OUTRA);
T('C04 New Corban sem resposta (não dá para comparar): não avisa', r === '' && M.stef().length === 0, { r });
M = mundo({ props: [prop(N2)] }); r = await passivo(M, OUTRA);
T('C05 proposta que não aparece no New Corban: não avisa', r === '' && M.stef().length === 0, { r });
M = mundo({ props: [prop(N1, { semPg: 1 })] }); r = await passivo(M, OUTRA);
T('C06 proposta sem os dados da conta na leitura: não avisa', r === '' && M.stef().length === 0, { r });
M = mundo({ env: { B847: '0' } }); r = await passivo(M, OUTRA);
T('C07 B847 = 0: nada', r === '' && M.stef().length === 0, { r });
T('C08 "quase igual" só vale para o mesmo banco e a mesma agência', W.quase847(SEMDV, pay()) && !W.quase847(Object.assign({}, SEMDV, { agencia: '9118' }), pay()) && !W.quase847(Object.assign({}, SEMDV, { banco: '104' }), pay()) && !W.quase847(OUTRA, pay()) && !W.quase847(MESMA, pay()) && !W.quase847(null, pay()) && !W.quase847(SEMDV, null));
T('C09 o gancho da conversa: só pedido assinado, só conta diferente lida, e a conversa segue (não dá "return")', /if \(b847On\(env\) && P2 && P2\.cpf && P2\.proposta && P2\.st === 'ass' && String\(env\.F2_AJCONTA \|\| '1'\) !== '0'\) \{ try \{ const ck847 = contaDoTexto1227\(txt\); if \(ck847\) await contaMao847\(env, P2, ck847, String\(P2\.proposta\), 'pedido já assinado', P2\.banco, \{ estrito: 1 \}\); \} catch \(e\) \{\} \}   \/\* B847[^\n]*\n  if \(P2 && P2\.st === 'val'/.test(SRC));

// ───────── D. troca (portabilidade): proposta da troca assinada ─────────
const P0 = () => ({ fone: FONE, fEnvio: FONE, cpf: CPF, nm: 'Cliente', nome: 'CLIENTE DO TESTE', st: 'gente', ficha: { nome: 'CLIENTE DO TESTE' }, conv: CONV, sid: 'sid847' });
const job = M => M.poe('portjob:' + CPF, { cpf: CPF, estado: 'enviado', fone: FONE, nome: 'Cliente', ops: [{ banco: 'C6', propostas: [N1, N2] }], so: [], t0: AGORA - 600000 });
M = mundo({ props: [prop(N1), prop(N2)], lt: [[N2, ASS]] }); job(M); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'AJUSTAR DADOS conta=…');
T('D01 troca com uma proposta assinada na ESTEIRA: não cancela nem refaz', typeof r === 'string' && /nº 980000002 da troca JÁ FOI ASSINADA \(esteira do C6\)/.test(r) && M.ordens().length === 0 && M.J('portjob:' + CPF).estado === 'enviado', { r, o: M.ordens() });
T('D02 e avisa a Stefany, dizendo todas as propostas da troca', M.stef().length === 1 && M.stef()[0].titulo.endsWith('no C6') && /A troca tem as propostas nº 980000001, 980000002: ver a conta em todas\./.test(M.stef()[0].detalhe), M.avisos());
M = mundo({ props: [prop(N1), prop(N2)], lt: [[N2, ASS]], env: { B847: '0', B848: '0' } }); job(M); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'x');
T('D03 B847 = 0 e B848 = 0 (como era): manda cancelar as duas, inclusive a assinada', r === 1 && M.J('portjob:' + CPF).estado === 'pede_conta' && M.stef().length === 0, { r });
M = mundo({ props: [prop(N1), prop(N2)], lt: [[N2, ASS]], env: { B847: '0' } }); job(M); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'x');
T('D03b só a B847 desligada: a troca assinada na esteira não é cancelada (B848); sem aviso', typeof r === 'string' && /JÁ FOI ASSINADA \(esteira do C6\)/.test(r) && M.ordens().length === 0 && M.J('portjob:' + CPF).estado === 'enviado' && M.stef().length === 0, { r });
M = mundo({ props: [prop(N1), prop(N2, { stage: 'in_progress', st: 'AGUARDA AVERBACAO' })] }); job(M); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'x');
T('D04 assinada pelo New Corban: não cancela (já era assim) e agora avisa a Stefany', typeof r === 'string' && /JÁ FOI ASSINADA \(New Corban/.test(r) && M.ordens().length === 0 && M.stef().length === 1, { r, a: M.avisos() });
M = mundo({ props: [prop(N1), prop(N2)], lt: [[N1, NAO], [N2, NAO]] }); job(M); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'x');
T('D05 nenhuma assinada: a troca com a conta errada segue a B802 (cancela e refaz)', r === 1 && M.J('portjob:' + CPF).estado === 'pede_conta' && M.stef().length === 0, { r });

// ───────── E. o link novo esperando e o cliente assina a antiga (antes: B578 soltava o link novo) ─────────
const PH = (o = {}) => Object.assign({ fone: FONE, fEnvio: FONE, nm: 'Cliente', nome: 'CLIENTE DO TESTE', cpf: CPF, banco: 'C6', st: 'slink', proposta: N2, libReal: '8.504,40', link: 'https://exemplo.invalid/novo', contaCli: OUTRA, conv: CONV, sid: 'sid847', ant: [{ proposta: N1, banco: 'C6', lib: '8.504,40', t: T0 - 3600e3, subst: 1, aj: 'conta' }] }, o);
M = mundo({ lt: [[N1, DOC]], props: [prop(N1), prop(N2)] }); let P = PH(); M.poeF2(P); r = await W.f2C6Hold(M.env, P);
T('E01 antiga assinada com a conta errada: o link da nova NÃO sai', r === 'parou' && !P.c6Solto, { r, P });
T('E02 a Stefany é avisada para alterar a conta da assinada; o aviso diz que o link da nova não foi', M.stef().length === 1 && M.stef()[0].detalhe.includes('C6 nº ' + N1) && /NÃO redigitou de novo e NÃO mandou o link da nº 980000002 \(essa vence sozinha\)/.test(M.stef()[0].detalhe), M.avisos());
T('E03 não sai mais o aviso antigo ("mandou o link da nova")', !(M.J('av820_fila') || []).concat(M.avisos()).some(a => /cliente assinou a proposta com dado errado/.test(String(a.tit || a.titulo))), { a: M.avisos(), f: M.J('av820_fila') });
T('E04 o pedido vai para o agente com a ordem de NÃO cancelar a assinada', P.st === 'gente' && M.gente().some(x => /NÃO cancelar a nº 980000001 \(assinada\) e NÃO mandar link novo/.test(String(x.motivo || ''))) && M.cnt('b847_link_seguro') === 1, { st: P.st, g: M.gente() });
T('E05 a nota diz que o pedido de cancelamento anterior perdeu a validade', M.notas().length === 1 && /NÃO é para cancelar: o pedido de cancelamento anterior perdeu a validade/.test(M.notas()[0]), M.notas());
M = mundo({ lt: [[N1, DOC]], props: [prop(N1), prop(N2)], env: { B847: '0' } }); P = PH(); M.poeF2(P); r = await W.f2C6Hold(M.env, P);
T('E06 B847 = 0: volta a B578 (link solto + aviso antigo)', r === 'solto' && !!P.c6Solto && (M.J('av820_fila') || []).concat(M.avisos()).some(a => /cliente assinou a proposta com dado errado/.test(String(a.tit || a.titulo))) && M.stef().length === 0, { r, a: M.avisos(), f: M.J('av820_fila') });
M = mundo({ lt: [[N1, DOC]], props: [prop(N1), prop(N2)] }); P = PH({ ant: [{ proposta: N1, banco: 'C6', lib: '8.504,40', t: T0 - 3600e3, subst: 1, aj: 'CEP 01001-000' }] }); M.poeF2(P); r = await W.f2C6Hold(M.env, P);
T('E07 dado corrigido que NÃO é conta (CEP): continua a B578 (link solto)', r === 'solto' && M.stef().length === 0, { r });
M = mundo({ lt: [[N1, NAO]], props: [prop(N1), prop(N2)] }); P = PH(); M.poeF2(P); r = await W.f2C6Hold(M.env, P);
T('E08 antiga NÃO assinada: continua esperando o cancelamento (seguro)', r === 'segura' && M.stef().length === 0 && !P.c6Solto, { r });
M = mundo({ props: [prop(N1, { stage: 'in_progress' }), prop(N2)] }); P = PH(); M.poeF2(P); r = await W.f2C6Hold(M.env, P);
T('E09 sem registro na esteira e New Corban já "em andamento": também para e avisa', r === 'parou' && M.stef().length === 1 && /ASSINADA \(New Corban\)/.test(M.stef()[0].detalhe), { r, a: M.avisos() });
M = mundo({ lt: [[N1, DOC]], props: [prop(N1), prop(N2)] }); P = PH({ contaCli: undefined }); M.poeF2(P); r = await W.f2C6Hold(M.env, P);
T('E10 sem a conta guardada: para do mesmo jeito e o aviso aponta a conversa', r === 'parou' && M.stef().length === 1 && /a conta certa está na conversa dele/.test(M.stef()[0].detalhe), { r, a: M.avisos() });
M = mundo({ lt: [[N1, DOC]], props: [prop(N1), prop(N2)] }); P = PH({ ant: [{ proposta: N1, banco: 'C6', lib: '8.504,40', t: T0 - 3600e3, subst: 1 }] }); M.poeF2(P); r = await W.f2C6Hold(M.env, P);
T('E11 troca de VALOR (sem dado corrigido): regra antiga continua (seguro)', r === 'segura' && M.stef().length === 0, { r });

// ───────── F. peças ─────────
M = mundo({ lt: [[N1, ASS], [N2, NAO]] });
T('F01 assinatura pela esteira: devolve o número da assinada; nenhuma → vazio; chave desligada → vazio', (await W.c6Ass847(M.env, [N1])) === N1 && (await W.c6Ass847(M.env, [N2])) === '' && (await W.c6Ass847(M.env, [N2, N1])) === N1 && (await W.c6Ass847(M.env, [])) === '' && (await W.c6Ass847({ B847: '0', DB: M.env.DB }, [N1])) === '');
T('F02 a regra dita ao agente não promete data nem valor ao cliente', !/R\$|dia \d|horas?\b/.test(SRC.match(/const B847_REGRA = '([^']+)'/)[1]), SRC.match(/const B847_REGRA = '([^']+)'/)[1]);

console.log(`B847: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
