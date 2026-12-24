// Teste do B844 — assinou, o C6 aprovou e o benefício está bloqueado: a nuvem vê no detalhe do Autorizador e trata como
// DESBLOQUEIO; a lista da evolução deixa de cortar as propostas de hoje; proposta que aparece na esteira do C6 já em fase
// de ação dispara a conferência na hora.
// uso: TZ=UTC node --no-warnings nuvem/teste_b844.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 20, 0, 0);   // quarta 23/12/2026, 17:00 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b844_teste.mjs', SRC.replace('export default {', 'const WORKER844 = {') + '\nexport { evoUm, ltC6, evoC6Desb844, c6Acao844, evoLista844, evoT844, evoFase, evoFase757 };\n');
const W = await import('/tmp/worker_b844_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000, H = 3600000, DIA = 86400000;
const BNF = 'AND · AG DESBLOQ BNF · CONCLUÍDO', BNF2 = 'AND · AGUARDA DESBLOQ BNF · CONCLUÍDO', ENTR = 'AND · AGUARDA DESBLOQ ENTR · CONCLUÍDO', FORM = 'PEN · AGUARDA FORM DIG WEB · NÃO INICIADO', MARG = 'AND · CONSULTA MARGEM · CONCLUÍDO';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const NUM = id => '9800' + String(10000 + id);
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 }; AGORA = T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map(); const fila = [];
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };   /* cada bind devolve um comando novo, como no banco de verdade (a linha do tempo grava várias linhas de uma vez) */
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch(L) { L.forEach(x => fila.push(x.body)); }, async send(b) { fila.push(b); } } }, o.env || {});
  const S = { envios: [], banco: o.banco || 'Banco C6', obs: o.obs || [{ t: T0 - 6 * H, tx: 'Proposta assinada' }], ddb: o.ddb || '2020-05-10', status: o.status || '' };
  const detalhe = id => ({ id, stage: 'in_progress', customer: { name: 'Cliente Teste ' + id, cpf: '000000008' + String(id).padStart(2, '0'), phones: [{ area_code: '11', number: '9' + String(70000000 + id) }] }, benefit: { benefit_dispatch_date: S.ddb }, proposal: { bank: { name: S.banco }, product: { name: 'Novo' }, released_amount: 8504.4 }, dates: {}, bank_reference: { proposal_number: NUM(id), bank_status: 'ANDAMENTO', bank_status_description: S.status, status_date: '' } });
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET');
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) { if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({}, 404); if (m === 'POST') { let b = {}; try { b = JSON.parse(op.body || '{}'); } catch (e) {} S.envios.push(String(b.message || b.text || '')); return R({ ok: true }); } return R({}); }
    if (/\/proposals\/(\d+)\/observations/.test(u)) return R({ data: S.obs.map(x => ({ text: x.tx, source: 'API', created_at: new DataReal(x.t).toISOString() })) });
    let mm; if ((mm = u.match(/\/proposals\/(\d+)$/))) return R({ data: detalhe(+mm[1]) });
    if ((mm = u.match(/\/proposals\?search=(\d+)&search_type=bank_proposal_id/))) { const id = +String(mm[1]).slice(-4); return R({ data: [detalhe(id)] }); }
    return R({ data: [], meta: {} }); };
  const linha = k => db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || null; const poe = (k, v) => { const s = typeof v === 'string' ? v : JSON.stringify(v); db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, s, AGORA + 30 * DIA); KVM.set(k, s); };
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const evos = () => reg().filter(l => /EVOLUÇÃO .*→ agente chamado/.test(l));
  const fase = id => { const r = linha('evo_' + id); return r ? String(r.v).split('|')[0] : ''; };
  const lt = prop => db.prepare('SELECT t, de, tx FROM lt WHERE prop = ? ORDER BY t').all(prop);
  const poeLt = (prop, tx, t, de) => db.prepare('INSERT OR REPLACE INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run('c6|' + prop + '|' + t, t, '', '', '', prop, 'C6', 'banco', de || 'C6 Autorizador (proposta apareceu na esteira)', tx);
  return { env, S, linha, poe, reg, evos, fase, lt, poeLt, fila };
}

// ───────── A. o reconhecimento ─────────
const dC6 = (ddb) => ({ proposal: { bank: { name: 'Banco C6' } }, benefit: { benefit_dispatch_date: ddb || '2020-05-10' } });
const fz = (tx, o = {}) => { const f = W.evoC6Desb844(o.env || {}, { t: T0 - H, tx }, o.d || dC6(), o.R || [{ t: T0 - H, tx }], T0); return f ? f[0] : null; };
T('"AG DESBLOQ BNF" do C6 = desbloqueio', fz(BNF) === 'desbloqueio'); T('"AGUARDA DESBLOQ BNF" do C6 = desbloqueio', fz(BNF2) === 'desbloqueio');
T('"AGUARDA DESBLOQ ENTR" (benefício novo) NÃO é desbloqueio do cliente', fz(ENTR) === null);
T('texto com BNF e ENTR juntos (entrante) não é desbloqueio do cliente', fz('AND · AG DESBLOQ BNF ENTR · CONCLUÍDO') === null);
T('nome do cliente com "entr" no fim não atrapalha', fz(BNF2 + ' · FULANO ENTRINGER') === 'desbloqueio');
T('benefício com menos de 91 dias: não é desbloqueio do cliente', fz(BNF, { d: dC6(new DataReal(T0 - 40 * DIA).toISOString().slice(0, 10)) }) === null);
T('outro banco não entra', fz(BNF, { d: { proposal: { bank: { name: 'FACTA' } }, benefit: { benefit_dispatch_date: '2020-05-10' } } }) === null);
T('consulta de margem não é desbloqueio', fz(MARG) === null);
T('o banco já disse que é TBM (troca de banco do benefício): não é desbloqueio do cliente', fz(BNF2, { R: [{ t: T0 - H, tx: BNF2 }, { t: T0 - 5 * H, tx: 'Tipo de bloqueio: 2 - Bloqueado por TBM desde 03/12/2026. Elegível: Não' }] }) === null);
T('o banco falou em transferência de benefício ou concessão: também não', fz(BNF2, { R: [{ t: T0 - H, tx: BNF2 }, { t: T0 - 2 * DIA, tx: 'Benefício bloqueado por transferência de benefício' }] }) === null && fz(BNF2, { R: [{ t: T0 - H, tx: BNF2 }, { t: T0 - 2 * DIA, tx: 'Bloqueado durante o processo de concessão' }] }) === null);
T('retorno de TBM com mais de 6 dias não conta mais', fz(BNF2, { R: [{ t: T0 - H, tx: BNF2 }, { t: T0 - 7 * DIA, tx: 'Bloqueado por TBM' }] }) === 'desbloqueio');
T('a tarefa do agente manda conferir o TIPO do bloqueio antes de mandar', /conferir o TIPO do bloqueio antes de mandar/.test((W.evoC6Desb844({}, { t: T0 - H, tx: BNF }, dC6(), [], T0) || [])[2] || '') && /TBM/.test((W.evoC6Desb844({}, { t: T0 - H, tx: BNF }, dC6(), [], T0) || [])[2] || ''));
T('o reconhecimento geral (evoFase757) não mudou: o radar segue igual', W.evoFase757({}, BNF2, dC6()) === null); T('B844 = 0 desliga', fz(BNF, { env: { B844: '0' } }) === null);
T('o que já era reconhecido continua igual (evoFase não mudou)', W.evoFase(BNF) === null && (W.evoFase('AND · AVERBE JA · CONCLUÍDO') || [])[0] === 'desbloqueio' && (W.evoFase('AND · AG SALDO + ANUENCIA · CONCLUÍDO') || [])[0] === 'anuencia');
T('fase que pede ação: desbloqueio do C6 entra, formalização não', W.c6Acao844({}, BNF) === true && W.c6Acao844({}, FORM) === false && W.c6Acao844({ B844: '0' }, BNF) === false && W.c6Acao844({ B844: '0' }, 'AND · AGUARDA ANUENCIA · CONCLUÍDO') === true);

// ───────── B. a evolução de uma proposta (o caso do dia) ─────────
let M = mundo(); M.poeLt(NUM(77), BNF, T0 - 20 * MIN); let r = await W.evoUm(M.env, 77);
T('caso do dia: New Corban só em ANDAMENTO + C6 "AG DESBLOQ BNF" → fase desbloqueio', M.fase(77) === 'desbloqueio', { f: M.fase(77), r, reg: M.reg().slice(-2) });
T('e o agente é chamado (1 vez) para conferir o bloqueio e mandar o desbloqueio padrão', M.evos().length === 1 && /desbloqueio/.test(M.evos()[0]), M.reg().slice(-3));
AGORA += 5 * MIN; globalThis.__nc822 = { t: 0, n: 0 }; await W.evoUm(M.env, 77);
T('na volta seguinte não chama de novo', M.evos().length === 1, M.evos());
M = mundo({ env: { B844: '0' } }); M.poeLt(NUM(77), BNF, T0 - 20 * MIN); await W.evoUm(M.env, 77);
T('B844 = 0 (como era): a nuvem não vê fase nenhuma e ninguém é chamado', M.fase(77) !== 'desbloqueio' && M.evos().length === 0, { f: M.fase(77), e: M.evos() });
M = mundo({ ddb: new DataReal(T0 - 30 * DIA).toISOString().slice(0, 10) }); M.poeLt(NUM(77), BNF, T0 - 20 * MIN); await W.evoUm(M.env, 77);
T('benefício novo (30 dias): não pede desbloqueio ao cliente', M.fase(77) !== 'desbloqueio' && M.evos().length === 0, { f: M.fase(77), e: M.evos() });
M = mundo(); M.poeLt(NUM(77), BNF, T0 - 30 * H); await W.evoUm(M.env, 77);
T('retorno antigo (30 h) de proposta que a nuvem nunca tinha visto: não chama o agente (guarda de 24 h que já existia)', M.evos().length === 0, M.evos());
M = mundo(); M.poeLt(NUM(77), MARG, T0 - 5 * MIN, 'C6 Autorizador (antes: ' + BNF + ')'); M.poeLt(NUM(77), BNF, T0 - 6 * H); await W.evoUm(M.env, 77);
T('o C6 já saiu do desbloqueio (consulta de margem é o mais novo): não pede', M.fase(77) !== 'desbloqueio' && M.evos().length === 0, { f: M.fase(77), e: M.evos() });
M = mundo({ obs: [{ t: T0 - 5 * H, tx: 'Proposta assinada' }, { t: T0 - 4 * H, tx: 'Tipo de bloqueio: 2 - Bloqueado por TBM desde 03/12/2026' }] }); M.poeLt(NUM(77), BNF2, T0 - 20 * MIN); await W.evoUm(M.env, 77);
T('caso real de TBM: o C6 diz DESBLOQ BNF mas o banco já avisou TBM → a nuvem NÃO abre desbloqueio por esse status (B892: a fase é "tbm" e o agente recebe a tarefa do TBM, 1 vez)', M.fase(77) === 'tbm' && M.evos().length === 1 && /: tbm \(/.test(M.evos()[0]), { f: M.fase(77), e: M.evos() });
M = mundo({ env: { B892: '0' }, obs: [{ t: T0 - 5 * H, tx: 'Proposta assinada' }, { t: T0 - 4 * H, tx: 'Tipo de bloqueio: 2 - Bloqueado por TBM desde 03/12/2026' }] }); M.poeLt(NUM(77), BNF2, T0 - 20 * MIN); await W.evoUm(M.env, 77);
T('o mesmo caso com B892 = 0 (como a B844 saiu): não abre desbloqueio e ninguém é chamado', M.fase(77) !== 'desbloqueio' && M.fase(77) !== 'tbm' && M.evos().length === 0, { f: M.fase(77), e: M.evos() });
M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: 'Proposta Aprovada com Benefício Bloqueado ou Inelegível para Empréstimo.' }] }); await W.evoUm(M.env, 77);
T('o que já funcionava continua: "Benefício Bloqueado" nas observações → desbloqueio', M.fase(77) === 'desbloqueio' && M.evos().length === 1, { f: M.fase(77), e: M.evos() });

// ───────── C. a lista da evolução ─────────
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const lista = n => Array.from({ length: n }, (_, i) => ({ id: i + 1, dates: { updated_at: iso(T0 - (n - i) * 10 * MIN), created_at: iso(T0 - (n - i) * 10 * MIN - H) } }));   // id maior = mais nova
const mem = () => { const K = {}; return { K, kq: async k => (k in K ? String(K[k]) : ''), kp: async (k, v) => { K[k] = v; } }; };
let Z = mem(); let C = await W.evoLista844({}, lista(180), T0, Z.kq, Z.kp);
T('até 200 em andamento: lista igual a antes (todas, na ordem do New Corban)', C.length === 180 && C[0] === 1 && C[179] === 180 && !('evo_resto_pos' in Z.K));
Z = mem(); C = await W.evoLista844({}, lista(260), T0, Z.kq, Z.kp);
T('260 em andamento: a lista tem 200', C.length === 200, C.length);
T('as 150 mais novas estão todas (da 260 à 111)', C.slice(0, 150).every((id, i) => id === 260 - i), C.slice(0, 4));
T('e mais 50 das outras, em rodízio (da 110 à 61)', JSON.stringify(C.slice(150)) === JSON.stringify(Array.from({ length: 50 }, (_, i) => 110 - i)), C.slice(150, 154));
C = await W.evoLista844({}, lista(260), T0 + 10 * MIN, Z.kq, Z.kp);
T('na lista seguinte: as mesmas 150 novas e as PRÓXIMAS 50 do rodízio (60 à 11)', C[0] === 260 && C[149] === 111 && C[150] === 60 && C[199] === 11, [C[0], C[149], C[150], C[199]]);
C = await W.evoLista844({}, lista(260), T0 + 20 * MIN, Z.kq, Z.kp);
T('depois as 10 que faltam (10 à 1) e o rodízio volta ao começo', C.length === 160 && C[150] === 10 && C[159] === 1 && Z.K.evo_resto_pos === 0, { n: C.length, p: Z.K.evo_resto_pos });
Z = mem(); C = await W.evoLista844({ B844: '0' }, lista(260), T0, Z.kq, Z.kp);
T('B844 = 0 (como era): as 200 de atualização mais antiga, e as 60 mais novas FORA', C.length === 200 && C[0] === 1 && C[199] === 200 && !C.includes(260), [C[0], C[199]]);
Z = mem(); C = await W.evoLista844({ EVO_NOVAS: '200' }, lista(260), T0, Z.kq, Z.kp);
T('EVO_NOVAS = 200: só as 200 mais novas, sem rodízio', C.length === 200 && C[0] === 260 && C[199] === 61, [C[0], C[199]]);
T('proposta sem data vai para o fim', W.evoT844({}) === 0 && W.evoT844({ dates: { created_at: '2026-12-23 10:00:00' } }) === Date.UTC(2026, 11, 23, 13, 0, 0));
T('a evolução usa a lista nova', /C = await evoLista844\(env, C, ag, kq, kp\);/.test(SRC.slice(SRC.indexOf('async function f2Evolucao(env)'), SRC.indexOf('async function f2Evolucao(env)') + 4000)));

// ───────── D. a esteira do C6: proposta que APARECE já em fase de ação ─────────
const E0 = { t: T0 - 5 * MIN, tl: T0 - 5 * MIN, p: { [NUM(1)]: { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'NÃO INICIADO', d: '23/12/2026', c: '', n: 'CLIENTE UM' } } };
const leitura = extra => Object.assign({ [NUM(1)]: { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'NÃO INICIADO', d: '23/12/2026', c: '', n: 'CLIENTE UM' } }, extra);
const nova = (a, s, f) => ({ s: s || 'AND', a, f: f || 'CONCLUÍDO', d: '23/12/2026', c: '', n: 'CLIENTE NOVO' });
M = mundo(); M.poe('c6_esteira', E0); M.poe('lt_c6_semente', '1'); await W.ltC6(M.env, leitura({ [NUM(2)]: nova('AG DESBLOQ BNF'), [NUM(3)]: nova('AGUARDA FORM DIG WEB', 'PEN', 'NÃO INICIADO'), [NUM(4)]: nova('AGUARDA ANUENCIA') }));
T('apareceu já em "AG DESBLOQ BNF": dispara a conferência na hora', M.fila.some(b => b.t === 'evoc6' && b.num === NUM(2)), M.fila);
T('e entra na linha do tempo com a hora da leitura (não meio-dia)', M.lt(NUM(2)).length === 1 && M.lt(NUM(2))[0].t === T0 && /apareceu na esteira/.test(M.lt(NUM(2))[0].de), M.lt(NUM(2)));
T('apareceu aguardando assinatura: não dispara nada e fica com a data da proposta (meio-dia)', !M.fila.some(b => b.num === NUM(3)) && M.lt(NUM(3))[0].t === Date.UTC(2026, 11, 23, 15, 0, 0), { f: M.fila, l: M.lt(NUM(3)) });
T('apareceu já em anuência: também dispara na hora', M.fila.some(b => b.t === 'evoc6' && b.num === NUM(4)) && M.lt(NUM(4))[0].t === T0, M.fila);
M = mundo(); M.poe('c6_esteira', E0); M.poe('lt_c6_semente', '1'); await W.ltC6(M.env, { [NUM(1)]: { s: 'AND', a: 'AGUARDA DESBLOQ BNF', f: 'CONCLUÍDO', d: '23/12/2026', c: '', n: 'CLIENTE UM' } });
T('mudou de "aguardando assinatura" para "AGUARDA DESBLOQ BNF": dispara (antes não disparava)', M.fila.some(b => b.t === 'evoc6' && b.num === NUM(1)) && /antes: PEN/.test(M.lt(NUM(1))[0].de), { f: M.fila, l: M.lt(NUM(1)) });
M = mundo({ env: { B844: '0' } }); M.poe('c6_esteira', E0); M.poe('lt_c6_semente', '1'); await W.ltC6(M.env, leitura({ [NUM(2)]: nova('AG DESBLOQ BNF'), [NUM(4)]: nova('AGUARDA ANUENCIA') })); await W.ltC6(M.env, { [NUM(1)]: { s: 'AND', a: 'AGUARDA DESBLOQ BNF', f: 'CONCLUÍDO', d: '23/12/2026', c: '', n: 'CLIENTE UM' } });
T('B844 = 0 (como era): quem aparece não dispara, e a mudança para DESBLOQ BNF também não', M.fila.length === 0 && M.lt(NUM(2))[0].t === Date.UTC(2026, 11, 23, 15, 0, 0), { f: M.fila, l: M.lt(NUM(2)) });
M = mundo(); M.poe('c6_esteira', E0); await W.ltC6(M.env, leitura({ [NUM(2)]: nova('AG DESBLOQ BNF') }));
T('1ª leitura da linha do tempo (semente): não dispara nada', M.fila.length === 0, M.fila);

console.log('B844: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
