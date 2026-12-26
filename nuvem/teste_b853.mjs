// Teste do B853 — cancelamento automático no C6 pelo ROBÔ (17.89), com a assinatura reconferida na hora: a ordem sai quando a
// proposta nova já está gravada; a nuvem só entrega ordem viva; robô cancelou → link novo na hora; robô viu que a proposta não
// está parada na assinatura → ninguém é chamado para cancelar; robô não conseguiu → agente de tela.
// uso: TZ=UTC node --no-warnings nuvem/teste_b853.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs, contas e números de proposta inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 23, 40, 0);   // quarta 23/12/2026, 20:40 de Brasília
let AGORA = T0; const MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b853_teste.mjs', SRC.replace('export default {', 'const WORKER853 = {') + '\nconst nuvem853 = { fetch: (...a) => WORKER853.fetch(...a) };\nexport { nuvem853, f2Ajusta, trocaConta802, f2C6Hold, cancOrd809, cancRes809, cancRobo853, cancVale853, cancPode853, cancFalha853, b853On, CANC_ASS853, agFaz };\n');
const W = await import('/tmp/worker_b853_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1100)); } };
const CPF = '01234567890', FONE = '5511970000853', N1 = '980000001', N2 = '980000002', N3 = '980000003', CONV = '6b2b00000000000000000853', NOME = 'CLIENTE DO TESTE';
const ASS = 'AND · AG DESBLOQ BNF · CONCLUÍDO · CLIENTE', DOC = 'PEN · AGUARDA FORM DIG WEB · AGUARDANDO ENVIO DOC. · CLIENTE', NAO = 'PEN · AGUARDA FORM DIG WEB · NÃO INICIADO · CLIENTE';
const R_ASS = 'a esteira do C6 mostra "PEN · AGUARDA FORM DIG WEB · AGUARDANDO ENVIO DOC." → proposta ASSINADA ou já em andamento: NÃO cancelei';
const R_ASS2 = 'na hora de confirmar a conferência mudou (a esteira do C6 mostra "AND · ANALISE CREDITO · CONCLUÍDO" → proposta ASSINADA ou já em andamento: NÃO cancelei) → NÃO cancelei';
const R_NOME = 'o nome na tela do C6 não é o do cliente da ordem → não cancelei', R_OK = 'cancelada no C6 (motivo 000001)', R_FORA = 'a esteira do C6 já mostra a proposta fora (REP · REPROVADA · CANCELADO) → nada a cancelar';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const pay = (o = {}) => Object.assign({ type: 'CONTA_CORRENTE', bank_code: 341, branch: '0475', account: '35123', account_digit: '0', branch_digit: null }, o);
const prop = (num, o = {}) => ({ id: +num - 970000000, stage: o.stage || 'awaiting_formalization', customer: { cpf: CPF, name: NOME }, proposal: { bank: { name: o.banco || 'Banco C6' } }, bank_reference: { proposal_number: num, bank_status: o.st || 'PENDENTE FORMALIZACAO' }, dates: { created_at: '2026-12-23 10:30:00', cancellation_date: null }, payment: pay(o.pg || {}) });
const OUTRA = { banco: '341', agencia: '9118', conta: '778899', tipo_conta: 'CORRENTE' };
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of ['kv', 'cnt', 'f2', 'lt']) db.exec('DELETE FROM ' + t);
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ B936: '0' /* aqui se mede cada aviso; a lista única tem o teste_b936 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', SEGREDO_URL: 'seg', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { pedidos: [], zr: [], listas: 0, props: o.props || [prop(N1), prop(N2)], semLista: !!o.semLista };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u);
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(String(url))) { if (m !== 'GET') S.zr.push(String((op && op.body) || '')); return R({ ok: true }); }
    if (/\/proposals\?search=/.test(u)) { S.listas++; if (S.semLista) return R({ message: 'Limite de requisições em janela curta atingido.' }, 429); return R({ data: S.props }); }
    let mm; if ((mm = u.match(/\/proposals\/(\d+)$/))) { const x = S.props.find(p => String(p.id) === mm[1]); return x ? R({ data: x }) : R({}, 404); }
    return R({ data: [] }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 86400000);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const lt = (p, tx) => db.prepare('INSERT INTO lt VALUES (?,?,?,?,?,?,?,?,?,?)').run('c6|' + p + '|' + Math.random(), AGORA - 60e3, CPF, '', '', p, 'C6', 'banco', 'C6 Autorizador (proposta apareceu na esteira)', tx);
  for (const [p, tx] of (o.lt || [])) lt(p, tx);
  if (!o.centralParada) poe('batida_viva', String(AGORA)); poe('doc_central', String(AGORA));
  const J = k => { try { return JSON.parse(kv(k) || 'null'); } catch (e) { return null; } };
  const norm = a => ({ titulo: String(a.titulo || a.tit || ''), detalhe: String(a.detalhe || a.det || '') }); const avisosJa = () => (J('av_web') || []).map(norm), avisosHora = () => (J('av820_fila') || []).map(norm); const todosAvisos = () => avisosJa().concat(avisosHora());
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const gente = () => ((J('fila@d1') || J('fila') || {}).gente || []);
  const tela = re => gente().some(x => /PEDIDO DA NUVEM, PRECISA DE TELA/.test(String(x.motivo || '')) && (!re || re.test(String(x.motivo || ''))));
  const f2 = () => db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(FONE) || null;
  const poeF2 = P => db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, P.st, AGORA, JSON.stringify(P));
  const ordens = () => J('canc_ord') || []; const ord = n => ordens().find(x => String(x.num) === String(n));
  const fila = async () => (await W.nuvem853.fetch(new Request('https://x/fila/seg'), env, { waitUntil() {} })).json();
  const robo = async (n, r, d) => W.cancRes809(env, [{ id: 'cq_' + n, r, d }]);
  return { env, S, kv, poe, cnt, lt, avisosJa, avisosHora, todosAvisos, reg, gente, tela, f2, poeF2, J, ordens, ord, fila, robo, KVM }; }
const logTem = (M, re) => M.reg().some(l => re.test(l));

// ───────── A. a ordem ao robô ─────────
let M = mundo(); let r = await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente corrigiu conta' });
T('A01 ordem criada com o telefone e o motivo', r === 1 && M.ordens().length === 1 && M.ord(N1).fone === FONE && M.ord(N1).de === 'cliente corrigiu conta' && M.ord(N1).id === 'cq_' + N1 && M.ord(N1).nome === NOME, M.ordens());
T('A02 o diário diz que o robô confere a esteira na hora', logTem(M, /B853: ordem ao robô para CANCELAR no C6 1 proposta\(s\) NÃO assinada\(s\) \(cliente corrigiu conta\) — o robô confere a assinatura na esteira na hora de executar/), M.reg());
r = await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente corrigiu conta' });
T('A03 a mesma proposta de novo, com a ordem ainda esperando: conta como pedida e não duplica', r === 1 && M.ordens().length === 1, { r, o: M.ordens() });
await M.robo(N1, 'erro', R_NOME); r = await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'x' });
T('A04 ordem que o robô já devolveu não é refeita (6 h)', r === 0 && M.ordens().length === 1, { r });
M = mundo(); r = await W.cancOrd809(M.env, [N1, N2], NOME, FONE, { par: { [N1]: N2, [N2]: N1 }, de: 'troca com a conta errada' });
T('A05 troca: cada ordem leva o número do par', r === 2 && M.ord(N1).par === N2 && M.ord(N2).par === N1, M.ordens());
M = mundo({ env: { B977: '0' } }); r = await W.cancOrd809(M.env, [N1], 'CLIENTE', FONE, { de: 'x' }); T('A06 sem nome completo não há ordem (o robô confere o nome na tela)', r === 0 && M.ordens().length === 0, r);
M = mundo(); r = await W.cancOrd809(M.env, [N1], 'CLIENTE', FONE, { de: 'x' }); T('A06b com a B977 o nome completo vem do New Corban e a ordem sai', r === 1 && M.ord(N1).nome === NOME, M.ordens());
M = mundo({ centralParada: 1 }); r = await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'x' }); T('A07 central do robô parada: não há ordem', r === 0 && M.ordens().length === 0, r);
M = mundo({ env: { B853: '0' } }); r = await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente corrigiu conta', par: { [N1]: N2 } }); const r0 = await W.cancOrd809(M.env, [N1], NOME, FONE);
T('A08 B853 = 0: ordem como era (sem telefone, par nem motivo; repetida não conta)', r === 1 && r0 === 0 && !('fone' in M.ord(N1)) && !('par' in M.ord(N1)) && !('de' in M.ord(N1)) && logTem(M, /B809: ordem ao robô para CANCELAR no C6 1 proposta\(s\) NÃO assinada\(s\) da troca que saiu com a conta errada/), M.ordens());

// ───────── B. a fila só entrega ordem viva ─────────
M = mundo({ lt: [[N1, NAO], [N2, NAO]] }); await W.cancOrd809(M.env, [N1, N2], NOME, FONE, { par: { [N1]: N2, [N2]: N1 }, de: 'troca com a conta errada' }); let F = await M.fila();
T('B01 a fila entrega as ordens com o par', Array.isArray(F.canc) && F.canc.length === 2 && F.canc[0].id === 'cq_' + N1 && F.canc[0].par === N2 && F.canc[1].par === N1 && F.canc[0].nome === NOME, F.canc);
T('B02 a fila não leva o telefone do cliente', !JSON.stringify(F.canc).includes(FONE), F.canc);
M = mundo({ lt: [[N1, DOC]] }); M.poeF2({ fone: FONE, fEnvio: FONE, cpf: CPF, nome: NOME, st: 'slink', conv: CONV }); await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente corrigiu conta' }); F = await M.fila();
T('B03 a esteira (cópia da nuvem) mostra a proposta ASSINADA → a ordem é retirada e não vai ao robô', !F.canc && M.ord(N1).fim > 0 && M.ord(N1).r === 'erro' && M.ord(N1).ass === 1 && /retirada pela nuvem: a esteira do C6 mostra a proposta ASSINADA/.test(M.ord(N1).d), { c: F.canc, o: M.ordens() });
T('B04 retirada por assinatura: ninguém é chamado para cancelar', !M.tela(/CANCELAR/) && M.todosAvisos().every(a => !/Cancelar no C6/.test(a.titulo)) && logTem(M, /B853: a proposta 980000001 do C6 NÃO está parada na assinatura .* NÃO foi cancelada e o cancelamento não foi pedido a mais ninguém/), { g: M.gente(), a: M.todosAvisos(), reg: M.reg() });
T('B05 conta a retirada', M.cnt('b853_retirada') === 1 && M.cnt('b853_assinada') === 1, [M.cnt('b853_retirada'), M.cnt('b853_assinada')]);
r = (await W.cancRobo853(M.env, [N1]))[N1]; T('B06 para o resto da nuvem essa proposta fica como "não é para cancelar"', r === 'ass', r);
M = mundo({ lt: [[N1, NAO], [N2, ASS]] }); await W.cancOrd809(M.env, [N1, N2], NOME, FONE, { par: { [N1]: N2, [N2]: N1 }, de: 'troca com a conta errada' }); F = await M.fila();
T('B07 par: a portabilidade aparece assinada → o refin dela também sai da fila', !F.canc && M.ord(N1).ass === 1 && /o par dela \(nº 980000002\) ASSINADA/.test(M.ord(N1).d) && M.ord(N2).ass === 1, M.ordens());
M = mundo({ lt: [[N1, NAO]] }); M.poeF2({ fone: FONE, fEnvio: FONE, cpf: CPF, nome: NOME, st: 'slink', conv: CONV }); await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente pediu outro valor ou carência' }); AGORA = T0 + 29 * MIN; M.poe('batida_viva', String(AGORA)); F = await M.fila();
T('B08 29 min sem resposta do robô: a ordem continua na fila', F.canc && F.canc.length === 1 && !M.ord(N1).fim, F.canc);
AGORA = T0 + 31 * MIN; F = await M.fila();
T('B09 31 min sem resposta: a ordem é retirada e o agente de tela é chamado com a conferência a fazer', !F.canc && M.ord(N1).r === 'erro' && !M.ord(N1).ass && /o robô não respondeu em 30 min/.test(M.ord(N1).d) && M.tela(/CANCELAR no Autorizador do C6 a proposta nº 980000001 \(cliente pediu outro valor ou carência\): o ROBÔ tentou e não conseguiu/) && M.tela(/ANTES de cancelar, conferir na esteira do C6/) && M.tela(/NÃO INICIADO ou AGUARDA SELFIE/) && M.tela(/qualquer outra situação = NÃO cancelar e avisar a Stefany\. Cancelada a antiga, a nuvem manda o link novo sozinha$/), { o: M.ordens(), g: M.gente() });
F = await M.fila(); T('B10 a volta seguinte da fila não chama o agente de novo', M.cnt('b853_falhou') === 1 && M.cnt('b853_retirada') === 1, [M.cnt('b853_falhou'), M.cnt('b853_retirada')]);
M = mundo({ lt: [[N1, DOC]], env: { B853: '0' } }); await W.cancOrd809(M.env, [N1], NOME, FONE); F = await M.fila();
T('B11 B853 = 0: a fila entrega como antes (sem conferir, sem par)', F.canc && F.canc.length === 1 && !('par' in F.canc[0]) && !M.ord(N1).fim, F.canc);
M = mundo(); F = await M.fila(); T('B12 sem ordem a fila não traz a lista', !('canc' in F), Object.keys(F));

// ───────── C. o que o robô devolve ─────────
M = mundo(); M.poeF2({ fone: FONE, fEnvio: FONE, cpf: CPF, nome: NOME, st: 'slink', conv: CONV }); await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente corrigiu conta' }); await M.robo(N1, 'ok', R_OK);
T('C01 robô cancelou: fica como cancelada e ninguém é chamado', (await W.cancRobo853(M.env, [N1]))[N1] === 'ok' && !M.tela() && M.todosAvisos().length === 0 && M.cnt('b809_cancelou') === 1, { o: M.ordens(), a: M.todosAvisos() });
M = mundo(); M.poeF2({ fone: FONE, fEnvio: FONE, cpf: CPF, nome: NOME, st: 'slink', conv: CONV }); await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente corrigiu conta' }); await M.robo(N1, 'ok', R_FORA);
T('C02 a esteira já mostrava a proposta fora: conta como cancelada (não como assinada)', (await W.cancRobo853(M.env, [N1]))[N1] === 'ok' && !M.ord(N1).ass, M.ordens());
for (const [nome, txt] of [['na escolha', R_ASS], ['colada no Confirmar', R_ASS2]]) { M = mundo(); M.poeF2({ fone: FONE, fEnvio: FONE, cpf: CPF, nome: NOME, st: 'slink', conv: CONV }); await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente corrigiu conta' }); await M.robo(N1, 'erro', txt);
  T('C03 robô conferiu ' + nome + ' e a proposta não está parada na assinatura: NINGUÉM é chamado para cancelar', (await W.cancRobo853(M.env, [N1]))[N1] === 'ass' && M.ord(N1).ass === 1 && !M.tela(/CANCELAR/) && M.todosAvisos().every(a => !/Cancelar no C6/.test(a.titulo)) && M.cnt('b853_assinada') === 1 && M.cnt('b853_falhou') === 0, { o: M.ordens(), g: M.gente(), a: M.todosAvisos() }); }
M = mundo(); M.poeF2({ fone: FONE, fEnvio: FONE, cpf: CPF, nome: NOME, st: 'slink', conv: CONV }); await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente corrigiu conta' }); await M.robo(N1, 'erro', R_NOME);
T('C04 robô não conseguiu (nome diferente na tela): agente de tela na hora, com a conferência a fazer antes', (await W.cancRobo853(M.env, [N1]))[N1] === 'erro' && M.tela(/a proposta nº 980000001 \(cliente corrigiu conta\): o ROBÔ tentou e não conseguiu \(o nome na tela do C6 não é o do cliente/) && M.tela(/ANTES de cancelar, conferir na esteira/) && M.cnt('b853_falhou') === 1 && M.todosAvisos().every(a => !/Cancelar no C6/.test(a.titulo)), { g: M.gente(), a: M.todosAvisos() });
M = mundo(); await W.cancOrd809(M.env, [N1], NOME, FONE, { de: 'cliente corrigiu conta' }); await M.robo(N1, 'erro', R_NOME);
T('C05 robô não conseguiu e a nuvem não acha o pedido do cliente: aviso para cancelar à mão, mandando conferir a esteira', !M.tela() && M.todosAvisos().some(a => a.titulo === 'Cancelar no C6 à mão' && /Conferir na esteira que ela não foi assinada/.test(a.detalhe) && a.detalhe.includes(N1)), M.todosAvisos());
await M.robo(N1, 'ok', R_OK); T('C06 resposta repetida do robô para ordem já fechada não muda nada', (await W.cancRobo853(M.env, [N1]))[N1] === 'erro', M.ordens());
M = mundo({ env: { B853: '0' } }); await W.cancOrd809(M.env, [N1], NOME, FONE); await M.robo(N1, 'erro', R_ASS);
T('C07 B853 = 0: como era — aviso "Cancelar no C6 à mão" mesmo com a esteira mostrando assinada (o defeito)', M.todosAvisos().some(a => a.titulo === 'Cancelar no C6 à mão' && /troca com a conta errada, NÃO assinada/.test(a.detalhe)) && !M.ord(N1).ass, M.todosAvisos());
T('C08 o texto do robô "já mostra a proposta fora" não é lido como assinada', !W.CANC_ASS853.test(R_FORA) && W.CANC_ASS853.test(R_ASS) && W.CANC_ASS853.test(R_ASS2) && !W.CANC_ASS853.test(R_NOME) && !W.CANC_ASS853.test('em 20 min não consegui conferir a proposta (a última leitura da esteira do C6 para esta proposta tem mais de 6 min) → NÃO cancelei'));
M = mundo(); M.poeF2({ fone: FONE, fEnvio: FONE, cpf: CPF, nome: NOME, st: 'slink', conv: CONV }); await W.cancOrd809(M.env, ['980000000001'], NOME, FONE, { de: 'cliente corrigiu ' + 'x'.repeat(80) }); await M.robo('980000000001', 'erro', 'y'.repeat(300));
T('C05b o pedido de tela cabe nos 520 caracteres mesmo com textos longos (a conferência não é cortada)', M.tela(/NÃO cancelar e avisar a Stefany\. Cancelada a antiga, a nuvem manda o link novo sozinha$/), M.gente());
M = mundo(); M.poeF2({ fone: FONE, fEnvio: FONE, cpf: CPF, nome: NOME, st: 'slink', conv: CONV }); { const it = { id: 'cq_' + N1, num: N1, nome: NOME, f4: '0853', fone: FONE, t: T0, de: 'cliente corrigiu conta', fim: T0, r: 'erro', d: R_NOME }; const a = await W.cancFalha853(M.env, it), b = await W.cancFalha853(M.env, it); const c = await W.cancFalha853(M.env, Object.assign({}, it, { t: T0 + 1 }));
  T('C05c a consequência de uma ordem devolvida acontece uma vez só (duas voltas da fila ao mesmo tempo não chamam o agente em dobro)', a === 'tela' && b === 'ja' && c === 'tela' && M.cnt('b853_falhou') === 2, { a, b, c, n: M.cnt('b853_falhou') }); }
// troca: o robô viu a proposta da troca fora da assinatura
const P0 = (o = {}) => Object.assign({ fone: FONE, fEnvio: FONE, cpf: CPF, nm: 'Cliente', nome: NOME, st: 'gente', ficha: { nome: NOME }, conv: CONV, sid: 'sid853' }, o);
const job = M => M.poe('portjob:' + CPF, { cpf: CPF, estado: 'enviado', fone: FONE, nome: 'Cliente', ops: [{ banco: 'C6', propostas: [N1, N2] }], so: [], t0: AGORA - 600000 });
M = mundo({ lt: [[N1, NAO], [N2, NAO]] }); job(M); let P = P0(); M.poeF2(P); r = await W.trocaConta802(M.env, P, FONE, OUTRA, 'AJUSTAR DADOS conta=…');
T('C09 troca com a conta errada, nada assinado: ordens ao robô com o par e o motivo; o agente de tela não é chamado', r === 1 && M.ordens().length === 2 && M.ord(N1).par === N2 && M.ord(N2).par === N1 && M.ord(N1).de === 'troca com a conta errada' && !M.tela(/CANCELAR/) && (M.J('portjob:' + CPF).espCanc802 || []).length === 2, { r, o: M.ordens(), g: M.gente() });
await M.robo(N1, 'erro', R_ASS); let jb = M.J('portjob:' + CPF);
T('C10 o robô viu a proposta da troca ASSINADA: a troca para de esperar cancelamento e não manda o aviso das 2 h', jb.ass853 > 0 && jb.avCanc802 > 0 && (jb.espCanc802 || []).length === 2, jb);
T('C11 e a Stefany é avisada NA HORA para alterar a conta à mão (regra de 23/12 19:15)', M.avisosJa().some(a => a.titulo === 'PENDENTE STEFANY: alterar a conta à mão no C6' && a.detalhe.includes('C6 nº ' + N1) && /esteira do C6, lida pelo robô na hora de cancelar/.test(a.detalhe)) && !M.tela(/CANCELAR/) && M.todosAvisos().every(a => !/Cancelar no C6 à mão|Troca esperando cancelamento/.test(a.titulo)), M.todosAvisos());
M = mundo({ lt: [[N1, NAO], [N2, NAO]] }); job(M); P = P0(); M.poeF2(P); await W.trocaConta802(M.env, P, FONE, OUTRA, 'x'); await M.robo(N1, 'ok', R_OK); await M.robo(N2, 'ok', R_OK);
T('C12 o robô cancelou as duas da troca: ficam como canceladas para a redigitação não esperar o New Corban', JSON.stringify(await W.cancRobo853(M.env, [N1, N2])) === JSON.stringify({ [N1]: 'ok', [N2]: 'ok' }) && /R853\[String\(n\)\] === 'ok'\) return false;/.test(SRC), M.ordens());

// B977 (e): a troca refeita com a conta certa vai para o mesmo benefício, com a mesma margem negativa e fora do C6 se ele já reprovou
{ const JA = { cpf: CPF, estado: 'enviado', fone: FONE, nome: 'Cliente', ops: [{ banco: 'C6', propostas: [N1, N2] }], so: ['1100001'], t0: AGORA - 600000, saldoReal: { 1100001: 9876.54 }, nb: '1234567890', margNeg: 12.5, negExtr: 1, foraC6: 1, dvAg948: 1, erro: 'velho', tEnviou: 5, textos: ['velho'] }; const faz = async (j, o = {}) => { const M = mundo(Object.assign({ lt: [[N1, NAO], [N2, NAO]] }, o)); M.poe('portjob:' + CPF, j); const P = P0(); M.poeF2(P); const r = await W.trocaConta802(M.env, P, FONE, OUTRA, 'AJUSTAR DADOS conta=…'); return { r, j: M.J('portjob:' + CPF) }; };
  let x = await faz(JA); T('C13 a troca refeita leva o contrato, o benefício, a margem negativa e o "fora do C6"', x.r === 1 && x.j.estado === 'pede_conta' && x.j.so[0] === '1100001' && x.j.nb === '1234567890' && x.j.margNeg === 12.5 && x.j.negExtr === 1 && x.j.foraC6 === 1 && x.j.dvAg948 === 1, x.j); T('C14 e o saldo conferido (B979)', (x.j.saldoReal || {})['1100001'] === 9876.54, x.j); T('C15 o que era da troca velha não vai (link, erro, textos)', !x.j.erro && !x.j.tEnviou && !x.j.textos && !x.j.ops, x.j);
  const S = Object.assign({}, JA); for (const k of ['nb', 'margNeg', 'negExtr', 'foraC6', 'dvAg948']) delete S[k]; x = await faz(S); T('C16 o que o pedido anterior não tinha não aparece', x.r === 1 && !('nb' in x.j) && !('margNeg' in x.j) && !('foraC6' in x.j), x.j);
  x = await faz(JA, { env: { B977: '0' } }); T('C17 B977 = 0: como era', x.r === 1 && !x.j.nb && x.j.margNeg === undefined && !x.j.foraC6, x.j); }

// ───────── D. o link novo esperando (f2C6Hold) ─────────
const PH = (o = {}) => Object.assign({ fone: FONE, fEnvio: FONE, nm: 'Cliente', nome: NOME, cpf: CPF, banco: 'C6', st: 'feito', proposta: N2, libReal: '8.504,40', link: 'https://exemplo.invalid/novo', contaCli: OUTRA, conv: CONV, sid: 'sid853', ant: [{ proposta: N1, banco: 'C6', lib: '8.504,40', t: T0 - 600e3, subst: 1, aj: 'conta' }] }, o);
const segura = async (M, P) => { M.poeF2(P); const x = await W.f2C6Hold(M.env, P); M.poeF2(P); return x; };
M = mundo({ lt: [[N1, NAO]] }); P = PH(); r = await segura(M, P);
T('D01 nova gravada e a antiga aberta: a ordem vai para o ROBÔ nessa hora, com o motivo', r === 'segura' && M.ordens().length === 1 && M.ord(N1).de === 'cliente corrigiu conta' && M.ord(N1).fone === FONE && P.c853 > 0 && M.cnt('b853_ordem') === 1, { r, o: M.ordens() });
T('D02 o agente de tela NÃO é chamado e o diário diz quem cancela', !M.tela() && logTem(M, /B853: proposta nova nº 980000002 gravada → pedi ao ROBÔ o cancelamento no C6 da antiga nº 980000001/) && logTem(M, /link SEGURO até o ROBÔ cancelar a antiga/), { g: M.gente(), reg: M.reg() });
AGORA += MIN; r = await segura(M, P);
T('D03 minuto seguinte, robô ainda não respondeu: segura, sem ordem nova e sem chamar o agente', r === 'segura' && M.ordens().length === 1 && !M.tela() && M.cnt('b853_ordem') === 1, { r, o: M.ordens() });
await M.robo(N1, 'ok', R_OK); AGORA += MIN; const l0 = M.S.listas; r = await segura(M, P);
T('D04 robô cancelou: o link novo é liberado NA HORA, com o New Corban ainda mostrando a antiga aberta', r === 'solto' && P.c6Solto > 0 && M.cnt('b853_soltou') === 1 && logTem(M, /C6: o ROBÔ cancelou no Autorizador a proposta antiga nº 980000001 → link novo liberado depois de 2 min \(B853: não espera o New Corban/), { r, reg: M.reg() });
T('D05 e o New Corban nem foi consultado nessa volta', l0 > 0 && M.S.listas === l0, [l0, M.S.listas]);
// robô viu que a antiga não está parada na assinatura
M = mundo({ lt: [[N1, NAO]] }); P = PH(); await segura(M, P); await M.robo(N1, 'erro', R_ASS); AGORA += MIN; r = await segura(M, P);
T('D06 conta errada e o robô viu a antiga ASSINADA: o link novo NÃO sai, para e a Stefany é avisada para alterar à mão', r === 'parou' && !P.c6Solto && M.avisosJa().some(a => a.titulo === 'PENDENTE STEFANY: alterar a conta à mão no C6' && /lida pelo robô na hora de cancelar/.test(a.detalhe)) && !M.tela(/CANCELAR/), { r, a: M.todosAvisos(), g: M.gente() });
M = mundo({ lt: [[N1, NAO]] }); P = PH({ ant: [{ proposta: N1, banco: 'C6', lib: '8.504,40', t: T0 - 600e3, subst: 1, aj: 'CEP 01001-000' }] }); await segura(M, P); await M.robo(N1, 'erro', R_ASS); AGORA += MIN; r = await segura(M, P);
T('D07 outro dado errado (CEP) e a antiga assinada: o link da nova sai (regra B578) e a Stefany é avisada', r === 'solto' && M.todosAvisos().some(a => a.titulo === 'C6: cliente assinou a proposta com dado errado') && !M.tela(/CANCELAR/), { r, a: M.todosAvisos() });
M = mundo({ lt: [[N1, NAO]] }); P = PH({ ant: [{ proposta: N1, banco: 'C6', lib: '8.504,40', t: T0 - 600e3, subst: 1 }], contaCli: undefined }); r = await segura(M, P);
T('D08 outro valor: a ordem leva esse motivo', r === 'segura' && M.ord(N1).de === 'cliente pediu outro valor ou carência', M.ordens());
await M.robo(N1, 'erro', R_ASS); AGORA += MIN; r = await segura(M, P);
T('D09 outro valor e o robô viu a antiga fora da assinatura: para, não manda o link e não pede cancelamento', r === 'parou' && !P.c6Solto && M.gente().some(x => /a proposta ANTIGA nº 980000001 NÃO está mais parada na assinatura \(o robô conferiu a esteira na hora de cancelar e NÃO cancelou\)/.test(String(x.motivo || '')) && /não cancelar a assinada; avisar a Stefany/.test(String(x.motivo || ''))) && !M.tela(/^PEDIDO DA NUVEM, PRECISA DE TELA: CANCELAR/), { r, g: M.gente() });
// robô não conseguiu → agente na hora; a espera continua
M = mundo({ lt: [[N1, NAO]] }); P = PH(); await segura(M, P); await M.robo(N1, 'erro', R_NOME); AGORA += MIN; r = await segura(M, P);
T('D10 robô não conseguiu: o agente de tela já foi chamado e o link continua seguro', r === 'segura' && M.tela(/o ROBÔ tentou e não conseguiu/) && M.ordens().length === 1, { r, g: M.gente() });
// sem robô na hora em que a nova fica pronta → agente de tela na hora
M = mundo({ lt: [[N1, NAO]], centralParada: 1 }); P = PH({ c853p: T0 - 2 * MIN }); r = await segura(M, P);
T('D11 o cancelamento tinha ficado com o robô e a central parou quando a nova ficou pronta: agente de tela chamado na hora (não espera os 15 min)', r === 'segura' && M.ordens().length === 0 && M.tela(/a proposta NOVA nº 980000002 .* está gravada e a ANTIGA nº 980000001 \(NÃO assinada\) continua aberta → cancelar a antiga no Autorizador/) && M.tela(/Antes de cancelar, conferir na esteira do C6 que a antiga está parada na assinatura/) && P.c6Av > 0 && logTem(M, /link SEGURO até o agente do Chrome cancelar/), { r, g: M.gente(), reg: M.reg() });
AGORA += MIN; r = await segura(M, P); T('D11b e não chama de novo a cada minuto', r === 'segura' && M.gente().length === 1, M.gente());
M = mundo({ lt: [[N1, NAO]], centralParada: 1 }); P = PH(); r = await segura(M, P);
T('D11c central parada e o agente já tinha sido chamado na hora do pedido (como antes): não chama de novo agora', r === 'segura' && M.ordens().length === 0 && !M.tela() && !P.c853, { r, g: M.gente() });
M.poe('batida_viva', String(AGORA + MIN)); AGORA += MIN; r = await segura(M, P); T('D11d …e quando a central volta, a ordem vai para o robô', M.ordens().length === 1 && P.c853 > 0, M.ordens());
M = mundo({ lt: [[N1, NAO]], env: { B977: '0' } }); P = PH({ nome: 'CLIENTE', nm: 'Cliente' }); r = await segura(M, P);
T('D12 cadastro sem nome completo: sem ordem ao robô (o agente foi chamado na hora do pedido, como antes)', r === 'segura' && M.ordens().length === 0 && !M.tela(), { r, g: M.gente() });
M = mundo({ lt: [[N1, NAO]] }); P = PH({ nome: 'CLIENTE', nm: 'Cliente' }); r = await segura(M, P); T('D12b com a B977 a ordem sai, com o nome do New Corban', r === 'segura' && M.ordens().length === 1 && M.ord(N1).nome === NOME && !M.tela(), { r, o: M.ordens() });
M = mundo({ lt: [[N1, NAO]], env: { B853: '0' } }); P = PH(); r = await segura(M, P);
T('D13 B853 = 0: como era — sem ordem ao robô, link seguro "até o agente do Chrome cancelar", agente só aos 15 min', r === 'segura' && M.ordens().length === 0 && !M.tela() && !P.c853 && logTem(M, /link SEGURO até o agente do Chrome cancelar/), { r, reg: M.reg() });
AGORA += 16 * MIN; r = await segura(M, P); T('D13b …e aos 15 min o agente de tela é chamado (rede de antes, com o texto de antes)', r === 'segura' && M.tela(/está pronta há 15 min e a ANTIGA nº 980000001 ainda aparece aberta/) && M.tela(/assim que a antiga sair$/), M.gente());
M = mundo({ lt: [[N1, NAO]] }); P = PH(); await segura(M, P); AGORA += 16 * MIN; M.poe('batida_viva', String(AGORA)); r = await segura(M, P);
T('D14 com a ordem no robô sem resposta, a rede dos 15 min continua valendo — e manda conferir a esteira antes', r === 'segura' && M.tela(/está pronta há 15 min/) && M.tela(/Antes de cancelar, conferir na esteira do C6 que a antiga está parada na assinatura \(NÃO INICIADO ou AGUARDA SELFIE\); se não estiver, NÃO cancelar e avisar a Stefany$/), M.gente());
M = mundo({ props: [prop(N1, { stage: 'canceled' }), prop(N2)] }); P = PH(); r = await segura(M, P);
T('D15 a antiga já saiu no New Corban: link solto, sem ordem', r === 'solto' && M.ordens().length === 0, { r });
M = mundo({ props: [prop(N1, { stage: 'in_progress' }), prop(N2)] }); P = PH({ ant: [{ proposta: N1, banco: 'C6', t: T0 - 600e3, subst: 1 }] }); r = await segura(M, P);
T('D16 a antiga aparece ASSINADA no New Corban: para (como antes) e não há ordem de cancelar', r === 'parou' && M.ordens().length === 0, { r, o: M.ordens() });
M = mundo({ lt: [[N1, NAO]] }); P = PH({ c6Esp: T0 - 5 * MIN }); r = await segura(M, P);
T('D17 cliente que já estava com o link seguro antes desta publicação: a ordem ao robô sai na volta seguinte', r === 'segura' && M.ordens().length === 1 && P.c6Esp === T0 - 5 * MIN, { r, o: M.ordens() });
M = mundo({ lt: [[N1, NAO]], semLista: 1 }); P = PH(); r = await segura(M, P);
T('D18 New Corban sem resposta: não manda ordem às cegas e tenta de novo na volta seguinte', r === 'segura' && M.ordens().length === 0 && !P.c853, { r, o: M.ordens() });
M.S.semLista = false; AGORA += MIN; r = await segura(M, P); T('D18b …na volta seguinte, com a leitura, a ordem sai', M.ordens().length === 1 && P.c853 > 0, M.ordens());
M = mundo({ lt: [[N1, NAO]] }); P = PH({ banco: 'FACTA' }); r = await segura(M, P);
T('D19 proposta nova em outro banco: nada muda (link solto, sem ordem — a antiga do C6 vence sozinha)', r === 'solto' && M.ordens().length === 0, { r });
M = mundo({ lt: [[N1, NAO], [N3, NAO]], props: [prop(N1), prop(N2), prop(N3)] }); P = PH({ ant: [{ proposta: N1, banco: 'C6', t: T0 - 900e3, subst: 1, aj: 'conta' }, { proposta: N3, banco: 'C6', t: T0 - 600e3, subst: 1 }] }); r = await segura(M, P);
T('D20 duas antigas abertas: uma ordem para cada', r === 'segura' && M.ordens().length === 2 && M.cnt('b853_ordem') === 2, M.ordens());
await M.robo(N1, 'ok', R_OK); AGORA += MIN; r = await segura(M, P); T('D21 só uma cancelada: o link continua seguro', r === 'segura' && !P.c6Solto, { r });
{ const M2 = mundo({ lt: [[N1, NAO], [N3, NAO]], props: [prop(N1, { stage: 'canceled' }), prop(N2), prop(N3)] }); const P2 = PH({ ant: [{ proposta: N1, banco: 'C6', t: T0 - 900e3, subst: 1, aj: 'conta' }, { proposta: N3, banco: 'C6', t: T0 - 600e3, subst: 1 }, { proposta: '980000009', banco: 'C6', t: T0 - 500e3, subst: 1 }] }); M2.poeF2(P2); const r2 = await W.f2C6Hold(M2.env, P2);
  T('D21b só a antiga que o New Corban ainda mostra esperando assinatura recebe ordem (a já cancelada e a que não aparece, não)', r2 === 'segura' && M2.ordens().length === 1 && M2.ord(N3) && !M2.ord(N1) && !M2.ord('980000009'), { r2, o: M2.ordens() }); }
await M.robo(N3, 'ok', R_OK); AGORA += MIN; r = await segura(M, P); T('D22 as duas canceladas: link liberado', r === 'solto' && P.c6Solto > 0, { r });

// ───────── E. na hora do pedido (conta, outro valor, carência) o agente de tela só é chamado quando não há robô ─────────
const PN = (o = {}) => Object.assign({ fone: FONE, fEnvio: FONE, cpf: CPF, nm: 'Cliente', nome: NOME, st: 'vig', banco: 'C6', lib: '8.504,40', parc: '203,21', prazo: '108', proposta: N1, propNc: String(+N1 - 970000000), ficha: { nome: NOME, numero: '10' }, tipo: 'aceite', conv: CONV, sid: 'sid853' }, o);
const ajusta = async (M, P, d) => { M.poeF2(P); return W.f2Ajusta(M.env, P, d, 'cliente mandou a conta (B503)').catch(e => 'erro: ' + e.message); };
M = mundo({ props: [prop(N1)], lt: [[N1, NAO]] }); r = await ajusta(M, PN(), { conta: OUTRA });
T('E01 cliente corrige a conta de proposta não assinada: a nuvem redigita e NÃO chama o agente de tela para cancelar', logTem(M, /AJUSTE \(.*conta · a C6 nº 980000001 \(sem assinar\) vai ser cancelada pelo ROBÔ assim que a nova estiver gravada \(B853\) → redigitando no C6/) && !logTem(M, /pelo agente do Chrome/), { r, reg: M.reg() });
T('E02 e a ordem ao robô ainda NÃO existe (só sai com a nova gravada)', M.ordens().length === 0, M.ordens());
{ const v = JSON.parse(M.f2().v); T('E02b o pedido guarda que o cancelamento ficou com o robô', v.c853p > 0 && !v.c853, v); }
M = mundo({ props: [prop(N1)], lt: [[N1, NAO]] }); r = await ajusta(M, PN({ c6Solto: T0 - 3600e3, c6Esp: T0 - 4000e3, c6Av: T0 - 3700e3, c853: T0 - 3900e3 }), { conta: OUTRA });
{ const v = JSON.parse(M.f2().v); T('E02c segunda correção de quem já teve um link liberado: a espera recomeça (antes o link seguinte não era segurado)', !v.c6Solto && !v.c6Esp && !v.c6Av && !v.c853 && v.c853p > 0, v); }
M = mundo({ props: [prop(N1)], lt: [[N1, NAO]], env: { B853: '0' } }); r = await ajusta(M, PN({ c6Solto: T0 - 3600e3 }), { conta: OUTRA });
{ const v = JSON.parse(M.f2().v); T('E02d B853 = 0: essas marcas ficam como estavam', v.c6Solto === T0 - 3600e3 && !v.c853p, v); }
M = mundo({ props: [prop(N1)], lt: [[N1, NAO]], centralParada: 1 }); r = await ajusta(M, PN(), { conta: OUTRA });
T('E03 central do robô parada: como antes, o agente de tela é chamado na hora', logTem(M, /vai ser cancelada pelo agente do Chrome → redigitando no C6/) && !JSON.parse(M.f2().v).c853p, M.reg());
M = mundo({ props: [prop(N1)], lt: [[N1, NAO]], env: { B853: '0' } }); r = await ajusta(M, PN(), { conta: OUTRA });
T('E04 B853 = 0: como antes', logTem(M, /vai ser cancelada pelo agente do Chrome → redigitando no C6/), M.reg());
M = mundo({ props: [prop(N1)], lt: [[N1, NAO]], env: { B809: '0' } }); r = await ajusta(M, PN(), { conta: OUTRA });
T('E05 B809 = 0 (robô de cancelamento desligado na nuvem): como antes', logTem(M, /vai ser cancelada pelo agente do Chrome → redigitando no C6/) && !(await W.cancPode853(M.env, PN())), M.reg());
M = mundo({ props: [prop(N1, { banco: 'FACTA' })] }); r = await ajusta(M, PN({ banco: 'FACTA' }), { conta: OUTRA });
T('E06 FACTA não muda: "cancela sozinha"', logTem(M, /\(sem assinar\) cancela sozinha → redigitando no FACTA/), M.reg());
T('E07 dá para mandar ao robô? só com a chave ligada, central viva e nome completo', (await W.cancPode853(mundo().env, PN())) === true && (await W.cancPode853(mundo({ centralParada: 1 }).env, PN())) === false && (await W.cancPode853(mundo({ env: { B977: '0' } }).env, PN({ nome: 'CLIENTE', ficha: { nome: 'CLIENTE' } }))) === false && (await W.cancPode853(mundo().env, PN({ nome: 'CLIENTE', ficha: { nome: 'CLIENTE' } }))) === true && (await W.cancPode853(mundo({ env: { B853: '0' } }).env, PN())) === false && (await W.cancPode853(mundo().env, null)) === false);
// outro valor e carência (comandos do agente): o pedido de tela só sai sem robô
const valor = async (o = {}) => { const M = mundo(Object.assign({ props: [prop(N1)], lt: [[N1, NAO]] }, o)); const P = PN({ st: 'vig', libMax: '20.000,00', parcMax: '480,00', libReal: '8.504,40', parcReal: '203,21', ddb: '2015-01-01', idade: 60 }); M.poeF2(P); const x = await W.agFaz(M.env, FONE, CONV, 'SIMULAR VALOR 12000 CONFERIDO').catch(e => 'erro: ' + e.message); return { M, x }; };
let V = await valor();
T('E08 outro valor com proposta C6 sem assinar: o diário diz que o ROBÔ cancela a antiga quando a nova estiver gravada', logTem(V.M, /outro valor \(R\$ 12\.000,00\) com C6 nº 980000001 sem assinar → a nuvem simula o valor novo; o ROBÔ cancela a antiga assim que a nova estiver gravada/) && !logTem(V.M, /agente do Chrome chamado para CANCELAR/) && V.M.ordens().length === 0, { x: V.x, reg: V.M.reg() });
{ const v = JSON.parse((V.M.f2() || { v: '{}' }).v); T('E08b outro valor: o pedido guarda que o cancelamento ficou com o robô', v.c853p > 0 && !v.c853 && (v.ant || []).some(a => a.proposta === N1), v); }
V = await valor({ centralParada: 1 });
T('E09 outro valor sem robô: o agente de tela é chamado para cancelar, como antes', logTem(V.M, /agente do Chrome chamado para CANCELAR a antiga/) && !JSON.parse((V.M.f2() || { v: '{}' }).v).c853p, { x: V.x, reg: V.M.reg() });
V = await valor({ env: { B853: '0' } });
T('E10 outro valor com B853 = 0: como antes', logTem(V.M, /agente do Chrome chamado para CANCELAR a antiga/), { x: V.x, reg: V.M.reg() });
const carencia = async (o = {}) => { const M = mundo(Object.assign({ props: [prop(N1)], lt: [[N1, NAO]] }, o)); const P = PN({ st: 'vig', libMax: '20.000,00', parcMax: '480,00', libReal: '8.504,40', parcReal: '203,21' }); M.poeF2(P); const x = await W.agFaz(M.env, FONE, CONV, 'COM CARÊNCIA').catch(e => 'erro: ' + e.message); return { M, x, v: JSON.parse((M.f2() || { v: '{}' }).v) }; };
V = await carencia();
T('E11 carência com proposta C6 sem assinar: o agente de tela NÃO é chamado para cancelar; fica com o robô', V.x === 1 && V.v.c853p > 0 && !V.v.c853 && logTem(V.M, /COM CARÊNCIA \(B523\) → a nuvem digita no C6 .*; a C6 nº 980000001 fica até o ROBÔ cancelar, quando a nova estiver gravada \(B853\)/) && V.M.ordens().length === 0, { x: V.x, v: V.v, reg: V.M.reg() });
V = await carencia({ centralParada: 1 });
T('E11b carência sem robô: como antes (até o Chrome cancelar)', !V.v.c853p && logTem(V.M, /; a C6 nº 980000001 fica até o Chrome cancelar/), { v: V.v, reg: V.M.reg() });
V = await carencia({ env: { B853: '0' } });
T('E11c carência com B853 = 0: como antes', !V.v.c853p && logTem(V.M, /; a C6 nº 980000001 fica até o Chrome cancelar/), { v: V.v, reg: V.M.reg() });
T('E11d os três pedidos de tela da hora do pedido só saem sem robô', /if \(bA === 'C6' && !rb853a\) await f2Tela\(/.test(SRC) && /if \(bA === 'C6' && !rb853v\) \{ await f2Tela\(/.test(SRC) && /if \(bC === 'C6' && !rb853c\) await f2Tela\(/.test(SRC));
T('E12 chave', W.b853On({}) === true && W.b853On({ B853: '0' }) === false && W.b853On({ B853: '1' }) === true);

console.log('B853: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
