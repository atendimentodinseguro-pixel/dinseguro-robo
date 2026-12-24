// Teste do B916 — a nota da proposta cancelada não manda mais "REFAZER" num banco que já foi tentado no mesmo pedido.
// Caso real de 24/12 19:41: FACTA recusou depois da assinatura, a nuvem refez no C6, o C6 reprovou o CPF e a nota dizia
// "REFAZER em FACTA". Só texto para o agente (nota, chamado e registro); nada muda no que a nuvem refaz sozinha.
// uso: TZ=UTC node --no-warnings nuvem/teste_b916.mjs   (antes da publicação o arquivo se chama pronto_b916_teste.mjs)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Duas costuras só na CÓPIA de teste, em código que a B916 não muda: a ficha do FullConsig (f2Reficha) e a digitação (f2Digita).
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const MIN = 60000, H = 3600000, DIA = 86400000;
const T0 = Date.UTC(2026, 11, 24, 22, 41, 0);   // quinta 24/12/2026, 19:41 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const ESPERA = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ESPERA(f, 0, ...a);
let SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
for (const [c, s] of [['async function f2Reficha(env, P) { ', 'if (globalThis.__reficha916) return globalThis.__reficha916(env, P); '], ['async function f2Digita(env, P, tipo) { ', 'if (globalThis.__digita916) return globalThis.__digita916(env, P, tipo); ']]) { if (SRC.split(c).length !== 2) throw new Error('costura do teste mudou: ' + c); SRC = SRC.replace(c, c + s); }
fs.writeFileSync('/tmp/worker_b916_teste.mjs', SRC.replace('export default {', 'const WORKER916 = {') + '\nexport { WORKER916, f2Cancelada, f2Prox };\n');
const W = await import('/tmp/worker_b916_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1400)); } };

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE notaq (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, conv TEXT, fone TEXT, tx TEXT, ent INTEGER DEFAULT 0)");
const FONE = '5518990000077', CONV = 'bbbbbbbbbbbbbbbbbbbb0916', SID = '0a0a0a0a-0b0b-0c0c-0d0d-0e0e0e0e0916', CPF = '00000000191';
// o pedido como estava no caso real às 19:41: refeito no C6 depois da recusa da FACTA; o C6 gravou e reprovou
const pedido = (o = {}) => Object.assign({ st: 'slink', fone: FONE, fEnvio: FONE, sid: SID, conv: CONV, nome: 'Maria', nm: 'Maria', cpf: CPF, banco: 'C6', parc: '308,23', lib: '11.625,18', libReal: '11.003,86', marg: 308.24, esp: '32', idade: 74, inval: 1, prazo: 72, car: 1, tent: ['FACTA', 'C6'], canc1: { proposta: '777000111', banco: 'FACTA', motivo: '29 - CANCELADO - POLITICA INTERNA' }, nRefeito: 1, posRec: 1, cliT: T0 - 7 * H, respT: T0 - 7 * H, tSt: T0 - MIN, proposta: '980000608', propNc: 901, nb: '1234567890' }, o);

function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 }; AGORA = o.agora || T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', F2_REFAZ: '1', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste916/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { ag: [], zap: [], dig: [], reficha: 0, motivo: o.motivo === undefined ? 'REPROVADA' : o.motivo, outras: o.outras || [] };
  globalThis.__reficha916 = async (e, P) => { S.reficha++; P.ficha = { nome: 'MARIA TESTE', beneficio: P.nb || '1' }; P.conta = { completa: 1, corrente: 1 }; P.fichaOk = 1; return ''; };
  globalThis.__digita916 = async (e, P, tipo) => { S.dig.push({ tipo, banco: P.banco, tent: P.tent }); return true; };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: CONV, isFechado: false, chatId: FONE, sessionId: SID, pushName: 'Maria' }] }); if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: [] }); if (m === 'POST' && /comment/.test(u)) return R({ error: 'unauthorized' }, 401); if (m === 'POST') { S.zap.push(String(b.message || b.text || '')); return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) { if (/\/proposals\/\d+$/.test(u)) return R({ data: { id: 901, bank_reference: { proposal_number: '980000608', bank_status: 'REPROVADA', bank_status_description: S.motivo } } }); if (/\/proposals\?search=/.test(u)) return R({ data: S.outras, meta: {} }); return R({ data: [], meta: {} }); }
    return R({}); };
  const P = o.pedido || pedido(); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(String(P.fone), String(P.st), +P.tSt || AGORA, JSON.stringify(P));
  const f2 = () => { const r = db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { st: r.st }) : null; };
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const notas = () => db.prepare('SELECT tx FROM notaq ORDER BY id').all().map(x => String(x.tx));
  return { env, S, P, f2, reg, notas };
}
const roda = async o => { const w = mundo(o); const r = await W.f2Cancelada(w.env, JSON.parse(JSON.stringify(w.P)), o && o.mot0); const nota = w.notas().join(' ¶ '); const ag = w.S.ag.join(' ¶ '); const lin = w.reg().filter(l => /CANCELADA/.test(l)).join(' ¶ '); return { w, r, nota, ag, lin }; };

// ───────── 1. o caso real: FACTA já tinha recusado, o C6 reprovou → não mandar refazer na FACTA ─────────
{ const { w, r, nota, ag, lin } = await roda();
  T('1.01 a rotina tratou e não digitou nada (não sobra banco na régua)', r === 1 && w.S.dig.length === 0 && w.S.reficha === 0, { r, dig: w.S.dig });
  T('1.02 a nota NÃO manda mais refazer na FACTA', !/REFAZER em FACTA/.test(nota) && !/REFAZER em/.test(nota), nota);
  T('1.03 a nota diz para NÃO refazer na FACTA e mostra os bancos já tentados', /⛔ NÃO refazer em FACTA \(já foi tentado neste pedido; bancos já tentados: FACTA, C6\)/.test(nota), nota);
  T('1.04 a nota diz o próximo passo (régua do benefício ou retorno ao cliente)', /Pela régua da nuvem não sobra outro banco → ver a régua do benefício \(banco de tela pelo robô, se couber\) ou dar o retorno ao cliente\./.test(nota), nota);
  T('1.05 a nota guarda o porquê de a nuvem não ter refeito', /\(A nuvem não refez sozinha: não há outro banco pela regra\.\)/.test(nota), nota);
  T('1.06 o valor da nota é o da proposta do C6, não o da consulta', /proposta C6 nº 980000608 \(R\$ 11\.003,86\) consta como cancelada/.test(nota) && !/11\.625,18/.test(nota), nota);
  T('1.07 o motivo do banco continua na nota', /motivo no banco: "REPROVADA"/.test(nota), nota);
  T('1.08 o agente é chamado com o mesmo texto', w.S.ag.length === 1 && /NÃO refazer em FACTA/.test(ag) && !/REFAZER em FACTA/.test(ag), ag);
  T('1.09 a linha do registro também não fala em refazer na FACTA', /CANCELADA · sem outro banco na régua \(já tentados: FACTA, C6\) → agente chamado/.test(lin) && !/refazer em FACTA/.test(lin), lin);
  T('1.10 o pedido fica encerrado como proposta cancelada', w.f2() && w.f2().st === 'fim' && w.f2().fimToque === 'proposta canceled no New Corban', w.f2() && [w.f2().st, w.f2().fimToque]);
  T('1.11 nada é dito ao cliente por esta rotina', w.S.zap.length === 0, w.S.zap); }
{ const { nota, ag, lin } = await roda({ env: { B916: '0' } });
  T('1.12 B916 = 0 → o texto de antes, igual', /Não achei outra proposta aprovada ou assinada em data próxima → REFAZER em FACTA\. \(A nuvem não refez sozinha: não há outro banco pela regra\.\)/.test(nota) && /\(R\$ 11\.625,18\)/.test(nota) && /REFAZER em FACTA/.test(ag) && /CANCELADA · refazer em FACTA → agente chamado/.test(lin), { nota, lin }); }

// ───────── 2. o banco sugerido já foi tentado, mas a régua ainda tem outro ─────────
{ const p = pedido({ st: 'feito', banco: 'FACTA', tent: ['C6', 'FACTA'], canc1: { proposta: '980000111', banco: 'C6', motivo: 'REPROVADA' }, esp: '41', idade: 66, inval: 0, car: 0, libReal: '9.000,00', lib: '9.100,00', cliT: T0 - 30 * H, respT: T0 - 30 * H });
  const { w, nota, lin } = await roda({ pedido: p, motivo: '171 - FORA DA POLITICA DE CREDITO' });
  T('2.01 a régua da nuvem para este pedido ainda tem o Qualibank', W.f2Prox(['C6', 'FACTA'], false, false, 66) === 'QUALIBANK');
  T('2.02 janela fechada → a nuvem não refaz; a nota manda refazer no banco que SOBRA, não no C6', w.S.dig.length === 0 && /→ REFAZER em QUALIBANK \(C6 já foi tentado neste pedido\)\. \(A nuvem não refez sozinha: a janela de 24 h do cliente está fechada\.\)/.test(nota) && !/REFAZER em C6/.test(nota), nota);
  T('2.03 a linha do registro acompanha', /CANCELADA · refazer em QUALIBANK \(C6 já foi tentado neste pedido\) → agente chamado/.test(lin) || /CANCELADA · refazer em QUALIBANK \(C6 já foi tentado neste p/.test(lin), lin);
  const { nota: n0 } = await roda({ pedido: p, motivo: '171 - FORA DA POLITICA DE CREDITO', env: { B916: '0' } });
  T('2.04 B916 = 0 → como antes: mandava refazer no C6, que já tinha recusado', /→ REFAZER em C6\. \(A nuvem não refez sozinha: a janela de 24 h/.test(n0), n0);
  const { w: w2 } = await roda({ pedido: Object.assign({}, p, { cliT: T0 - 20 * MIN }), motivo: '171 - FORA DA POLITICA DE CREDITO' });
  T('2.05 com a janela aberta a nuvem refaz sozinha no Qualibank, como antes (a B916 não muda isso)', w2.S.dig.length === 1 && w2.S.dig[0].banco === 'QUALIBANK' && w2.S.dig[0].tipo === 'refeito' && w2.S.ag.length === 0, w2.S.dig); }

// ───────── 3. o que fica igual ao de antes (com a chave ligada e desligada) ─────────
const igual = async (nome, o, quer) => { const a = await roda(o); const b = await roda(Object.assign({}, o, { env: Object.assign({}, (o && o.env) || {}, { B916: '0' }) })); T(nome, a.nota === b.nota && a.lin === b.lin && a.ag === b.ag && a.w.S.dig.length === b.w.S.dig.length && (quer ? quer(a) : true), { com: a.nota, sem: b.nota, lin: a.lin }); };
await igual('3.01 1ª recusa da FACTA (C6 ainda não tentado), janela fechada → "REFAZER em C6", igual', { pedido: pedido({ st: 'feito', banco: 'FACTA', tent: ['FACTA'], canc1: undefined, nRefeito: 0, libReal: undefined, cliT: T0 - 30 * H, respT: T0 - 30 * H }), motivo: '171 - FORA DA POLITICA DE CREDITO' }, a => /→ REFAZER em C6\. \(A nuvem não refez sozinha: a janela de 24 h/.test(a.nota));
await igual('3.02 1ª recusa da FACTA sem lista de tentados no pedido → "REFAZER em C6", igual', { pedido: pedido({ st: 'feito', banco: 'FACTA', tent: undefined, canc1: undefined, nRefeito: 0, libReal: undefined, cliT: T0 - 30 * H, respT: T0 - 30 * H }), motivo: 'CANCELADO - POLITICA INTERNA' }, a => /→ REFAZER em C6\./.test(a.nota));
await igual('3.03 C6 cancelou e a FACTA ainda não foi tentada (invalidez 60+) → "REFAZER em FACTA", igual', { pedido: pedido({ tent: ['C6'], canc1: undefined, nRefeito: 0, libReal: undefined, cliT: T0 - 30 * H, respT: T0 - 30 * H }) }, a => /→ REFAZER em FACTA\./.test(a.nota));
await igual('3.04 invalidez com menos de 60 anos no C6 (B895) → o texto da B895, igual', { pedido: pedido({ idade: 47, tent: ['C6'], canc1: undefined, nRefeito: 0, libReal: undefined }) }, a => /REFAZER em outro banco da régua pela idade \(invalidez com menos de 60 anos NÃO vai para a FACTA\)/.test(a.nota));
await igual('3.05 Não Perturbe → o texto do Qualibank, igual', { pedido: pedido({ esp: '41', idade: 66, inval: 0, tent: ['FACTA', 'C6'], libReal: undefined, cliT: T0 - 30 * H, respT: T0 - 30 * H }), motivo: 'Cliente cadastrado no Não Perturbe' }, a => /QUALIBANK \(Não Perturbe/.test(a.nota));
await igual('3.06 cliente com outra proposta viva → "TEM outra proposta", igual', { pedido: pedido({ libReal: undefined }), outras: [{ id: 955, stage: 'in_progress', customer: { cpf: CPF }, proposal: { product: { name: 'Margem Livre' }, bank: { name: 'FACTA' } }, dates: { created_at: new DataReal(T0 - 2 * DIA).toISOString().slice(0, 19).replace('T', ' ') }, bank_reference: { proposal_number: '777000999', bank_status: 'ANDAMENTO' } }] }, a => /O cliente TEM outra proposta em data próxima/.test(a.nota) && !/NÃO refazer em/.test(a.nota) && /CANCELADA · tem outra proposta → agente chamado/.test(a.lin));
await igual('3.07 SEGUNDO BANCO com o C6 recusando → o texto do Qualibank de sempre, igual', { pedido: pedido({ seg2: 1, esp: '41', idade: 66, inval: 0, tent: ['FACTA', 'C6'], libReal: undefined, cliT: T0 - 30 * H, respT: T0 - 30 * H }) }, a => /REFAZER em QUALIBANK \(o link da FACTA não abria/.test(a.nota));
{ const a = await roda({ pedido: pedido({ libReal: undefined }) }); T('3.08 sem valor de proposta no pedido → a nota mostra o da consulta, como antes', /\(R\$ 11\.625,18\) consta como cancelada/.test(a.nota) && /NÃO refazer em FACTA/.test(a.nota), a.nota); }
{ const a = await roda({ pedido: pedido({ tent: ['FACTA', 'C6', 'FACTA', '', null] }) }); T('3.09 lista de tentados repetida ou com vazio → cada banco 1 vez na nota', /bancos já tentados: FACTA, C6\)/.test(a.nota), a.nota); }
{ const a = await roda({ pedido: pedido({ tent: ['FACTA'] }) }); T('3.10 a lista de tentados do pedido ainda não tem o banco de agora → ele conta assim mesmo (não devolve o cliente ao C6 que acabou de reprovar)', /NÃO refazer em FACTA \(já foi tentado neste pedido; bancos já tentados: FACTA, C6\)/.test(a.nota) && !/REFAZER em C6/.test(a.nota), a.nota); }

// ───────── 4. no código ─────────
{ const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
  T('4.01 chave B916 (ligada por padrão)', /const on916 = String\(env\.B916 \|\| '1'\) !== '0'/.test(src));
  T('4.02 só entra quando o banco sugerido é C6 ou FACTA e já está nos tentados', /\/\^\(C6\|FACTA\)\$\/\.test\(refaz\) && ja916\.includes\(refaz\)/.test(src)); }

console.log('teste_b916: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
