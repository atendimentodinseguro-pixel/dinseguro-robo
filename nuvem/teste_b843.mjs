// Teste do B843 — a nuvem não cobra o link de uma proposta que o cliente já trocou por outra: antes do lembrete do horário
// combinado e dos toques do link, ela olha (na mesma leitura do New Corban) se o cliente assinou OUTRA proposta depois do link.
// uso: TZ=UTC node --no-warnings nuvem/teste_b843.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nome, telefone, CPF, benefício, links e números de proposta inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
let AGORA = Date.UTC(2026, 11, 23, 20, 29, 0);   // quarta 23/12/2026, 17:29 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b843_teste.mjs', SRC.replace('export default {', 'const WORKER843 = {') + '\nexport { f2Vigia, f2Assinou, f2Outra843, f2Subst843, f2Tipo843, b843On, F2_TLEMB };\n');
const W = await import('/tmp/worker_b843_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000, H = 3600000;
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
const brt = t => t ? new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ') : null;
const FONE = '5511900000843', CPF = '12345678909', CONV = 'b'.repeat(24), ANTIGA = 'QUA9000000001', LINK = 'https://exemplo.invalid/assinar/antiga843';
const TLINK = () => AGORA - 3 * H - 34 * MIN;   // link da antiga mandado às 13:55
// proposta de mentira no New Corban
const prop = (num, o = {}) => ({ id: +num.slice(-4), stage: o.stage || 'in_progress', dates: { created_at: brt(o.criada || AGORA - 60 * MIN), formalization_date: brt(o.assinada === undefined ? AGORA - 35 * MIN : o.assinada), cancellation_date: o.cancelada ? brt(AGORA - 5 * MIN) : null }, bank_reference: { proposal_number: num, bank_status: o.bs || 'ANDAMENTO', bank_status_description: o.desc || '' }, benefit: { registration_number: o.ben || '1234567890' }, proposal: { bank: { name: o.banco || 'Quali Banking' }, product: { name: o.produto || 'Margem Livre' }, table_name: o.tabela || 'Novo 108x', released_amount: o.v || 20000.5 } });
const aAntiga = (o = {}) => prop(ANTIGA, Object.assign({ stage: 'awaiting_formalization', assinada: null, criada: TLINK() - 2 * MIN, bs: 'PENDENTE FORMALIZACAO', v: 33079.38 }, o));
function mundo(o = {}) {
  AGORA = Date.UTC(2026, 11, 23, 20, 29, 0);
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map(); const mk = sql => { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { L: o.lista || [aAntiga()], envios: [], notas: [], nc: 0, ncErro: !!o.ncErro };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); let corpo = {}; try { corpo = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/search_type=cpf/.test(u)) { S.nc++; return S.ncErro ? R({ message: 'erro' }, 500) : R({ data: S.L }); }
    if (m === 'POST' && /\/api\/whatsapp\/message\//.test(u)) { S.envios.push(String(corpo.message || '')); return R({ ok: true }); }
    if (m === 'POST' && /\/conversation\/[0-9a-f]{24}\/comment/.test(u)) { S.notas.push(String(corpo.text || '')); return R({ ok: true }); }
    return R({}); };
  const P = Object.assign({ fone: FONE, fEnvio: FONE, sid: 'dep843', conv: CONV, cpf: CPF, nm: 'Fulano', nome: 'FULANO DO TESTE', st: 'vig', banco: 'QUALIBANK', proposta: ANTIGA, link: LINK, tLink: TLINK(), lib: '33.079,38', libReal: '33.079,38', tipo: '30min', tq: { t40: -1, t132: -1, d9: -1, d15: -1 }, comb: { t: AGORA - 9 * MIN, dito: AGORA - 3 * H - 9 * MIN } }, o.P || {});
  const kvD = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const reg = k => { let L = []; try { L = JSON.parse(KVM.get('log:' + k) || kvD('log:' + k) || '[]'); } catch (e) {} return (Array.isArray(L) ? L : []).map(x => typeof x === 'string' ? x : JSON.stringify(x)); };
  const salvo = () => { const r = db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { __st: r.st }) : null; };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  return { env, S, P, reg, salvo, cnt };
}
const NOVA = 'QUA9000000002', TROCA = 'QUA9000000003';
const lemb = s => s.envios.filter(t => /Conforme combinamos/.test(t));

// ───────── A. como era para ser: sem outra proposta, o lembrete sai ─────────
let M = mundo(); let r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('sem outra proposta: o lembrete do horário combinado sai, com o link', r === 1 && lemb(M.S).length === 1 && M.S.envios[0].includes(LINK), { r, e: M.S.envios });
T('a marca do lembrete fica feita', M.salvo() && M.salvo().comb.feito > 0 && M.salvo().__st === 'vig', M.salvo() && M.salvo().comb);

// ───────── B. o caso do dia: assinou outro empréstimo novo depois do link ─────────
M = mundo({ lista: [aAntiga(), prop(NOVA)] }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('NÃO manda o lembrete da antiga', r === 0 && M.S.envios.length === 0, { r, e: M.S.envios });
let G = M.salvo();
T('a cobrança da antiga é encerrada (substituída)', G && G.__st === 'fim' && /substituída pela nº QUA9000000002/.test(G.fim) && G.subst843 && G.subst843.n === NOVA && G.comb.feito === -1, G && { st: G.__st, fim: G.fim, c: G.comb });
T('a marca de trabalho não vai para o banco de dados', G && !('__o843' in G) && !/__o843/.test(JSON.stringify(G)));
T('nota na conversa: substituída, não pedir assinatura da antiga', M.S.notas.length === 1 && /PROPOSTA SUBSTITUÍDA/.test(M.S.notas[0]) && M.S.notas[0].includes(NOVA) && M.S.notas[0].includes(ANTIGA) && /Não pedir assinatura da antiga/.test(M.S.notas[0]) && /R\$ 20\.000,50/.test(M.S.notas[0]), M.S.notas);
T('registro e contador', M.reg('f2').some(l => /B843: o cliente assinou outra proposta de empréstimo novo/.test(l)) && M.cnt('b843_subst') === 1, M.reg('f2').slice(-2));
T('uma leitura só do New Corban (a que já existia)', M.S.nc === 1, M.S.nc);
// B843 desligada: volta a mandar (o defeito)
M = mundo({ lista: [aAntiga(), prop(NOVA)], env: { B843: '0' } }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('B843 = 0: manda o lembrete como antes', r === 1 && lemb(M.S).length === 1 && M.S.notas.every(n => !/SUBSTITUÍDA/.test(n)), { r, e: M.S.envios.length });

// ───────── C. o que NÃO é substituição ─────────
M = mundo({ lista: [aAntiga(), prop(NOVA, { assinada: TLINK() - 2 * H, criada: TLINK() - 3 * H })] }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('outra proposta assinada ANTES do link: o lembrete sai', r === 1 && lemb(M.S).length === 1, { r, e: M.S.envios.length });
M = mundo({ lista: [aAntiga(), prop(NOVA, { stage: 'awaiting_formalization', assinada: null, bs: 'PENDENTE FORMALIZACAO' })] }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('outra proposta ainda SEM assinatura: o lembrete sai', r === 1 && lemb(M.S).length === 1, { r, e: M.S.envios.length });
M = mundo({ lista: [aAntiga(), prop(NOVA, { cancelada: 1, stage: 'canceled' })] }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('outra proposta CANCELADA: o lembrete sai', r === 1 && lemb(M.S).length === 1, { r, e: M.S.envios.length });
M = mundo({ lista: [aAntiga(), prop(NOVA, { desc: 'PROPOSTA REPROVADA - FORA DA POLITICA' })] }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('outra proposta REPROVADA: o lembrete sai', r === 1 && lemb(M.S).length === 1, { r, e: M.S.envios.length });
M = mundo({ lista: [aAntiga(), prop(NOVA, { ben: '9999999999' })] }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('empréstimo novo de OUTRO benefício: o lembrete sai', r === 1 && lemb(M.S).length === 1, { r, e: M.S.envios.length });
M = mundo({ ncErro: 1 }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('New Corban fora do ar: não manda nada às cegas (como antes)', r === 0 && M.S.envios.length === 0, { r, e: M.S.envios.length });
M = mundo({ lista: [aAntiga({ stage: 'in_progress', assinada: AGORA - 20 * MIN, bs: 'ANDAMENTO' }), prop(NOVA)] }); let erroMudou = ''; try { r = await W.f2Vigia(M.env, M.P, { chk: 0 }); } catch (e) { erroMudou = String(e && e.message); }
T('a própria proposta foi assinada: segue o caminho de sempre (assinou), sem lembrete', lemb(M.S).length === 0 && M.S.notas.every(n => !/SUBSTITUÍDA/.test(n)), { e: M.S.envios, n: M.S.notas, erroMudou });

// ───────── D. assinou OUTRO PRODUTO (troca) depois do link ─────────
M = mundo({ lista: [aAntiga(), prop(TROCA, { produto: 'Port com Refin', tabela: 'PORT + REFIN', v: 6905.97 })] }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
G = M.salvo();
T('troca assinada depois do link: a nuvem NÃO manda o lembrete sozinha', r === 0 && M.S.envios.length === 0, { r, e: M.S.envios });
T('continua vigiando a assinatura (não encerra)', G && G.__st === 'vig' && !G.fim && G.semToque843 && G.semToque843.n === TROCA && G.comb.feito === -1, G && { st: G.__st, s: G.semToque843, c: G.comb });
T('nota ao agente para decidir', M.S.notas.length === 1 && /ATENÇÃO, AGENTE/.test(M.S.notas[0]) && M.S.notas[0].includes(TROCA) && /Se ele pediu essa também, lembrar com as palavras dele/.test(M.S.notas[0]), M.S.notas);
T('contador da pausa', M.cnt('b843_pausa') === 1 && M.cnt('b843_subst') === 0);
AGORA += 20 * MIN; r = await W.f2Vigia(M.env, Object.assign({}, G, { __st: undefined }), { chk: 0 });
T('na volta seguinte: nada de novo (sem 2ª nota, sem mensagem)', r === 0 && M.S.envios.length === 0 && M.S.notas.length === 1, { r, e: M.S.envios.length, n: M.S.notas.length });
// troca + empréstimo novo assinados: vale a substituição
M = mundo({ lista: [aAntiga(), prop(TROCA, { produto: 'Port com Refin', assinada: AGORA - 10 * MIN }), prop(NOVA, { assinada: AGORA - 35 * MIN })] }); r = await W.f2Vigia(M.env, M.P, { chk: 0 });
T('com troca E empréstimo novo assinados: a antiga é substituída pelo empréstimo novo', M.salvo().__st === 'fim' && M.salvo().subst843.n === NOVA && /SUBSTITUÍDA/.test(M.S.notas[0] || ''), { st: M.salvo().__st, n: M.S.notas });

// ───────── E. ajudantes ─────────
T('tipo: Margem Livre = novo', W.f2Tipo843(prop(NOVA)) === 'novo'); T('tipo: Port com Refin = troca', W.f2Tipo843(prop(TROCA, { produto: 'Port com Refin' })) === 'troca'); T('tipo: Refinanciamento = refin', W.f2Tipo843(prop(TROCA, { produto: 'Refinanciamento', tabela: 'REFIN 108x' })) === 'refin'); T('tipo: cartão', W.f2Tipo843(prop(TROCA, { produto: 'Cartão RMC', tabela: 'x' })) === 'cartao');
T('sem link guardado: não conclui nada', W.f2Outra843([aAntiga(), prop(NOVA)], { proposta: ANTIGA }) === null);
T('proposta do pedido fora da lista: não conclui nada', W.f2Outra843([prop(NOVA)], { proposta: ANTIGA, tLink: TLINK() }) === null);
const o1 = W.f2Outra843([aAntiga(), prop(NOVA)], { proposta: ANTIGA, tLink: TLINK() });
T('acha a nova, do mesmo tipo', o1 && o1.num === NOVA && o1.igual === true && o1.tipo === 'novo' && o1.v === 20000.5, o1);
T('assinada 4 min antes do link ainda conta (folga de 5 min)', !!W.f2Outra843([aAntiga(), prop(NOVA, { assinada: TLINK() - 4 * MIN })], { proposta: ANTIGA, tLink: TLINK() }));
T('assinada 6 min antes do link não conta', W.f2Outra843([aAntiga(), prop(NOVA, { assinada: TLINK() - 6 * MIN })], { proposta: ANTIGA, tLink: TLINK() }) === null);
T('pedido de REFIN (aumento) com outro refin assinado: não é substituição automática, é pausa', (() => { const o = W.f2Outra843([aAntiga({ produto: 'Refinanciamento', tabela: 'REFIN' }), prop(NOVA, { produto: 'Refinanciamento', tabela: 'REFIN' })], { proposta: ANTIGA, tLink: TLINK() }); return o && o.igual === false; })());
T('f2Subst843 sem nada guardado: não faz nada', (await W.f2Subst843(mundo().env, { proposta: ANTIGA }, AGORA)) === false);

// ───────── F. os toques do link também passam pela mesma conferência ─────────
const fT = SRC.slice(SRC.indexOf('async function f2Toque(env, P, ctx)'), SRC.indexOf('async function f2Toque(env, P, ctx)') + 30000);
T('o toque do link confere a substituição logo depois de conferir a assinatura e ANTES de montar o texto', /if \(as\) return f2Mudou\(env, P, as\); if \(await f2Subst843\(env, P, ag\)\) return 0;[^\n]*\n\s*const txt = passo === 't40'/.test(fT));
const fV = SRC.slice(SRC.indexOf('async function f2Vigia(env, P, ctx)'), SRC.indexOf('async function f2Vigia(env, P, ctx)') + 3000);
T('o lembrete confere a substituição antes de mandar', fV.indexOf('f2Subst843(env, P, ag)') > 0 && fV.indexOf('f2Subst843(env, P, ag)') < fV.indexOf('F2_TLEMB('));

console.log('B843: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
