// Teste do B848 — a nuvem vê a assinatura do C6 pela ESTEIRA do Autorizador quando o New Corban continua mostrando
// "aguardando assinatura": o pedido passa para "assinou", os toques param e as travas "já foi assinada" funcionam.
// uso: TZ=UTC node --no-warnings nuvem/teste_b848.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 22, 44, 0);   // quarta 23/12/2026, 19:44 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b848_teste.mjs', SRC.replace('export default {', 'const WORKER848 = {') + '\nexport { f2Assinou, f2AssReal, f2AssEst848, f2AssFonte848, f2Vigia, f2Toque, f2Ajusta, c6AssTx };\n');
const W = await import('/tmp/worker_b848_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const CPF = '01234567890', FONE = '5511970000848', N1 = '980000011', N2 = '980000012', NF = '55000848', CONV = '6b2b00000000000000000848';
const MIN = 60000, H = 3600000;
const ASS = 'AND · AG DESBLOQ BNF · CONCLUÍDO · CLIENTE', DOC = 'PEN · AGUARDA FORM DIG WEB · AGUARDANDO ENVIO DOC. · CLIENTE', NAO = 'PEN · AGUARDA FORM DIG WEB · NÃO INICIADO · CLIENTE', SELF = 'PEN · AGUARDA FORM DIG WEB · AGUARDA SELFIE · CLIENTE', INT = 'INT ·  · CONCLUÍDO · CLIENTE', REP = 'REP · REPROVADA ·  · CLIENTE', MARG = 'PEN · AJUSTAR MARGEM · CONCLUÍDO · CLIENTE';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const prop = (num, o = {}) => ({ id: +num - 970000000, stage: o.stage || 'awaiting_formalization', customer: { cpf: CPF, name: 'CLIENTE DO TESTE' }, proposal: { bank: { name: o.banco || 'Banco C6' }, product: { name: 'Novo' } }, bank_reference: { proposal_number: num, bank_status: o.st || 'PENDENTE FORMALIZACAO', bank_status_description: o.desc || '' }, dates: { created_at: '2026-12-23 10:30:00', cancellation_date: o.canc || null }, payment: { bank_code: 341, branch: '0475', account: '35123', account_digit: '0' }, updated_at: '2026-12-23 10:31:00' });
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of ['kv', 'cnt', 'f2', 'lt']) db.exec('DELETE FROM ' + t);
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { pedidos: [], zr: [], envios: [], listas: 0, props: o.props || [prop(N1)] };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u);
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(String(url))) { if (m !== 'GET') { const b = String((op && op.body) || ''); S.zr.push(u + ' ' + b); if (!/\/comment|vincular_etiquetas|\/crm|card|label/i.test(u)) S.envios.push(u + ' ' + b); return R({ ok: true }); } if (/\/messages/.test(u)) return R({ messages: [] }); return R({}); }
    if (/\/proposals\?search=/.test(u)) { S.listas++; if (o.falhaLista && S.listas >= o.falhaLista) return R({ message: 'Limite de requisições em janela curta atingido.' }, 429); return R({ data: S.props }); }
    let mm; if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) return R({ data: [] }); if ((mm = u.match(/\/proposals\/(\d+)$/))) { const x = S.props.find(p => String(p.id) === mm[1]); return x ? R({ data: x }) : R({}, 404); }
    return R({ data: [] }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 86400000);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const lt = (p, tx, t, de) => db.prepare('INSERT INTO lt VALUES (?,?,?,?,?,?,?,?,?,?)').run('c6|' + p + '|' + Math.random(), t || AGORA - H, CPF, '', '', p, 'C6', 'banco', de || 'C6 Autorizador (proposta apareceu na esteira)', tx);
  for (const [p, tx, t, de] of (o.lt || [])) lt(p, tx, t, de);
  poe('batida_viva', String(AGORA));
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const f2 = () => db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(FONE) || null;
  const poeF2 = P => db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, P.st, AGORA, JSON.stringify(P));
  const notas = () => S.zr.filter(b => /\/comment/.test(b));
  return { env, S, kv, poe, cnt, lt, reg, f2, poeF2, notas }; }
const PN = (o = {}) => Object.assign({ fone: FONE, fEnvio: FONE, cpf: CPF, nm: 'Cliente', nome: 'CLIENTE DO TESTE', st: 'vig', banco: 'C6', lib: '8.504,40', parc: '203,21', prazo: '108', proposta: N1, propNc: String(+N1 - 970000000), tLink: T0 - 5 * H, link: 'https://exemplo.invalid/l', tipo: 'aceite', conv: CONV, sid: 'sid848', tq: {} }, o);

// ───────── A. a leitura da assinatura (f2Assinou) ─────────
let M = mundo({ lt: [[N1, ASS]] }); let P = PN(); let r = await W.f2Assinou(M.env, P);
T('A01 New Corban "aguardando assinatura" + esteira do C6 assinada → vale como assinada', r === 'in_progress' && P.__e848 === 1, { r });
T('A02 a marca de onde veio não é gravada no pedido', !('__e848' in JSON.parse(JSON.stringify(P))));
M = mundo({ lt: [[N1, DOC]] }); r = await W.f2Assinou(M.env, PN()); T('A03 "aguardando envio de documento" na esteira = assinada', r === 'in_progress', r);
M = mundo({ lt: [[N1, INT]] }); r = await W.f2Assinou(M.env, PN()); T('A04 situação INT (integrada) = assinada', r === 'in_progress', r);
M = mundo({ lt: [[N1, MARG]] }); r = await W.f2Assinou(M.env, PN()); T('A05 formalização concluída esperando ajuste de margem = assinada', r === 'in_progress', r);
M = mundo({ lt: [[N1, NAO]] }); P = PN(); r = await W.f2Assinou(M.env, P); T('A06 esteira "não iniciado" → continua sem assinar', r === '' && !P.__e848, r);
M = mundo({ lt: [[N1, SELF]] }); r = await W.f2Assinou(M.env, PN()); T('A07 "aguarda selfie" (começou e não terminou) → sem assinar', r === '', r);
M = mundo({ lt: [[N1, REP]] }); r = await W.f2Assinou(M.env, PN()); T('A08 reprovada na esteira → não conta como assinada', r === '', r);
M = mundo({}); r = await W.f2Assinou(M.env, PN()); T('A09 proposta que não apareceu na esteira → sem assinar (como era)', r === '', r);
M = mundo({ lt: [[N1, ASS, T0 - 3 * H], [N1, NAO, T0 - 6 * H]] }); r = await W.f2Assinou(M.env, PN()); T('A10 vale a leitura MAIS NOVA da esteira (assinou depois)', r === 'in_progress', r);
M = mundo({ lt: [[N1, NAO, T0 - 1 * H], [N1, ASS, T0 - 6 * H]] }); r = await W.f2Assinou(M.env, PN()); T('A11 vale a leitura mais nova (a mais nova diz "não iniciado")', r === '', r);
M = mundo({ lt: [[N2, ASS]] }); r = await W.f2Assinou(M.env, PN()); T('A12 assinatura de OUTRA proposta não conta para esta', r === '', r);
M = mundo({ lt: [[N1, ASS]], env: { B848: '0' } }); r = await W.f2Assinou(M.env, PN()); T('A13 B848 = 0 → como era (não vê)', r === '', r);
M = mundo({ lt: [[N1, ASS]], props: [prop(N1, { canc: '2026-12-23 12:00:00' })] }); r = await W.f2Assinou(M.env, PN()); T('A14 proposta com data de cancelamento no New Corban: a esteira velha não a "assina"', r === '', r);
M = mundo({ lt: [[N1, ASS]], props: [prop(N1, { desc: 'PROPOSTA REPROVADA' })] }); r = await W.f2Assinou(M.env, PN()); T('A15 reprovada no New Corban: idem', r === '', r);
M = mundo({ lt: [[N1, NAO]], props: [prop(N1, { stage: 'in_progress' })] }); r = await W.f2Assinou(M.env, PN()); T('A16 New Corban já marca assinada → como sempre', r === 'in_progress', r);
M = mundo({ lt: [[N1, ASS]], props: [prop(N1, { stage: 'canceled' })] }); r = await W.f2Assinou(M.env, PN()); T('A17 cancelada no New Corban → cancelada (a esteira não muda isso)', r === 'canceled', r);
M = mundo({ lt: [[N1, ASS]], props: [prop(N1, { stage: 'paid' })] }); r = await W.f2Assinou(M.env, PN()); T('A18 paga → paga', r === 'paid', r);
M = mundo({ lt: [[N1, ASS]], falhaLista: 1 }); r = await W.f2Assinou(M.env, PN()); T('A19 New Corban sem resposta → "erro", como era (a passagem para assinou não acontece às cegas)', r === 'erro', r);
M = mundo({ lt: [[N1, ASS]], props: [prop(N2)] }); r = await W.f2Assinou(M.env, PN()); T('A20 proposta que o New Corban não lista → "erro", como era', r === 'erro', r);
M = mundo({ lt: [[N1, ASS, T0 - H, 'Observação do banco']] }); r = await W.f2Assinou(M.env, PN()); T('A21 só vale linha da esteira do Autorizador (outra origem não)', r === '', r);
M = mundo({ lt: [[N1, ASS]] }); r = await W.f2Assinou(M.env, { cpf: CPF, proposta: N1 }); T('A22 serve também para o aumento (chamada só com CPF e proposta)', r === 'in_progress', r);

// ───────── B. o pedido passa para "assinou" (o caso de 23/12: 3 pedidos do C6 assinados que a nuvem tratava como sem assinar) ─────────
M = mundo({ lt: [[N1, ASS]] }); P = PN(); M.poeF2(P); r = await W.f2Vigia(M.env, P, { chk: 0 });
T('B01 a vigia passa o pedido para "assinou"', M.f2().st === 'ass' && JSON.parse(M.f2().v).assSt === 'in_progress', M.f2());
T('B02 nenhuma mensagem vai ao cliente', M.S.envios.length === 0, M.S.envios);
T('B03 etiqueta 01 D pedida ao Zap', M.S.zr.some(b => /vincular_etiquetas/.test(b)), M.S.zr.map(b => b.slice(0, 60)));
T('B04 a nota diz que a assinatura foi vista na esteira do C6', M.notas().some(b => /está ASSINADA na esteira do C6 \(o New Corban ainda mostra/.test(b) && /A nuvem não mandou mensagem ao cliente/.test(b)), M.notas());
T('B05 o diário diz de onde veio e conta', M.reg().some(l => /ASSINOU \(in_progress, vista na esteira do C6 — B848\)/.test(l)) && M.cnt('b848_esteira') === 1, M.reg());
M = mundo({ lt: [[N1, NAO]] }); P = PN(); M.poeF2(P); r = await W.f2Vigia(M.env, P, { chk: 0 });
T('B06 sem assinatura na esteira: continua vigiando (não passa para assinou)', M.f2().st === 'vig' && !M.reg().some(l => /ASSINOU/.test(l)), M.f2());
M = mundo({ lt: [[N1, ASS]], env: { B848: '0' } }); P = PN(); M.poeF2(P); r = await W.f2Vigia(M.env, P, { chk: 0 });
T('B07 B848 = 0 (como era): o pedido assinado continua como "aguardando assinatura" — o defeito', M.f2().st === 'vig' && !M.reg().some(l => /ASSINOU/.test(l)), M.f2());
M = mundo({ props: [prop(N1, { stage: 'in_progress' })] }); P = PN(); M.poeF2(P); r = await W.f2Vigia(M.env, P, { chk: 0 });
T('B08 assinatura vista pelo New Corban: a nota e o diário continuam os de sempre', M.f2().st === 'ass' && M.notas().some(b => /saiu de \\"esperando assinatura\\" no New Corban|saiu de "esperando assinatura" no New Corban/.test(b)) && M.reg().some(l => /ASSINOU \(in_progress\) ·/.test(l)) && M.cnt('b848_esteira') === 0, { n: M.notas(), reg: M.reg() });
// o lembrete do horário combinado não sai para quem já assinou
M = mundo({ lt: [[N1, ASS]] }); P = PN({ comb: { t: T0 - MIN } }); M.poeF2(P); r = await W.f2Vigia(M.env, P, { chk: 0 });
T('B09 lembrete do horário combinado NÃO sai para quem já assinou no C6', M.S.envios.length === 0 && M.f2().st === 'ass', M.S.envios);
M = mundo({ lt: [[N1, ASS]], env: { B848: '0' } }); P = PN({ comb: { t: T0 - MIN } }); M.poeF2(P); r = await W.f2Vigia(M.env, P, { chk: 0 });
T('B10 B848 = 0 (como era): o lembrete saía para quem já tinha assinado', M.S.envios.length === 1 && /Conforme combinamos/.test(M.S.envios[0]), M.S.envios);

// ───────── C. a trava "já foi assinada" (outro valor, segundo banco, carência, redigitar, link de 2ª proposta) ─────────
M = mundo({ lt: [[N1, ASS]] }); r = await W.f2AssReal(M.env, PN(), [N1]);
T('C01 New Corban sem marca + esteira assinada → a trava vê', !!r && r.num === N1 && r.est === 1 && /ESTEIRA do C6/.test(r.desc), r);
M = mundo({ lt: [[N1, NAO]] }); r = await W.f2AssReal(M.env, PN(), [N1]); T('C02 sem assinatura em lugar nenhum → livre', r === null, r);
M = mundo({ lt: [[N1, ASS]], props: [prop(N1, { stage: 'in_progress', st: 'AGUARDA AVERBACAO' })] }); r = await W.f2AssReal(M.env, PN(), [N1]);
T('C03 New Corban já marca → vale o New Corban (como era)', !!r && r.num === N1 && !r.est && /in_progress/.test(r.desc), r);
M = mundo({ lt: [[N1, ASS]], falhaLista: 1 }); r = await W.f2AssReal(M.env, PN(), [N1]);
T('C04 New Corban sem resposta + esteira assinada → a trava vê (antes passava como "não assinada")', !!r && r.est === 1, r);
M = mundo({ lt: [[N1, ASS]], env: { B848: '0' } }); r = await W.f2AssReal(M.env, PN(), [N1]); T('C05 B848 = 0 → como era (não vê)', r === null, r);
M = mundo({ lt: [[N2, ASS]] }); r = await W.f2AssReal(M.env, PN(), [N1, N2]); T('C06 várias propostas: devolve a que está assinada', !!r && r.num === N2, r);
M = mundo({ lt: [[N1, ASS]], env: { F2_ASSREAL: '0' } }); r = await W.f2AssReal(M.env, PN(), [N1]); T('C07 a chave antiga F2_ASSREAL = 0 continua desligando tudo', r === null, r);
T('C08 o texto da fonte: esteira ou New Corban', W.f2AssFonte848({ est: 1, desc: 'x' }) === 'esteira do C6' && W.f2AssFonte848({ desc: 'in_progress · AVERBADA' }) === 'New Corban: in_progress · AVERBADA' && W.f2AssFonte848(null) === 'New Corban: ');
T('C09 as travas de outro valor, carência e segundo banco usam essa leitura', (SRC.match(/const ja = await f2AssReal\(env, P, \[P\.proposta\]\); if \(ja\)/g) || []).length >= 4 && /const ja = an\.length \? await f2AssReal\(env, P, an\) : null;/.test(SRC));
// redigitar por dado corrigido com a B847 desligada: a trava continua valendo pela esteira
M = mundo({ lt: [[N1, ASS]], env: { B847: '0' } }); P = PN({ ficha: { nome: 'CLIENTE DO TESTE', numero: '10' } }); M.poeF2(P); r = await W.f2Ajusta(M.env, P, { cep: '01001000', numero: '55' }, 'cliente mandou o CEP').catch(e => 'erro: ' + e.message);
T('C10 dado corrigido em proposta assinada na esteira: não redigita mesmo com a B847 desligada', /JÁ FOI ASSINADA \(esteira do C6\)/.test(String(r)) && !M.reg().some(l => /redigitando/.test(l)), { r, reg: M.reg() });

// ───────── D. peças ─────────
M = mundo({ lt: [[N1, ASS], [N2, NAO]] });
T('D01 leitura da esteira: assinada → devolve; não assinada, lista vazia ou chave desligada → nada', (await W.f2AssEst848(M.env, [N1])).num === N1 && (await W.f2AssEst848(M.env, [N2])) === null && (await W.f2AssEst848(M.env, [])) === null && (await W.f2AssEst848({ B848: '0', DB: M.env.DB }, [N1])) === null);
T('D02 o que a esteira chama de assinada (regra da B578, sem mudança)', W.c6AssTx(ASS) && W.c6AssTx(DOC) && W.c6AssTx(INT) && !W.c6AssTx(NAO) && !W.c6AssTx(SELF) && !W.c6AssTx(REP) && !W.c6AssTx('CAN · CANCELADA ·  · X') && !W.c6AssTx(''));

console.log(`B848: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
