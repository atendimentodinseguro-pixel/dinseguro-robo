// Teste do B832 — funil da portabilidade no CRM do Zap: a nuvem escolhe a coluna de cada cliente e move o card.
// uso: TZ=UTC node --no-warnings nuvem/teste_b832.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, h + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 23, 15, 0); const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b832_teste.mjs', SRC.replace('export default {', 'const WORKER832 = {') + '\nexport { pfLinha, pfFase, pfCliente, pfRoda, pfMove, nvCard, rptUtil, PF_ST, PF_NOME, PF_URG, PF_ATIVAS, PF_IDS, F2_ST_SIM, F2_ST_ASS, F1_ST_SEM };\n');
const W = await import('/tmp/worker_b832_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

// ───── 1. uma linha do banco → a fase ─────
const LIN = [['AG SALDO', 'cip'], ['AGUARDA SLDO PORT', 'cip'], ['AGUARDA RETORNO CIP', 'cip'], ['Aguardando Retorno da CIP', 'cip'], ['AG SALDO + ANUENCIA', 'anu'], ['Aguardando Retorno da CIP - Pendente Anuência', 'anu'], ['Anuência da Portabilidade - Aguardando Confirmação - Data limite 19/12/2026', 'anu'], ['Anuência da Portabilidade - Prazo da anuência expirado', 'venc'], ['Consulta de Autorização de Portabilidade: situação 2 - Confirmada pelo beneficiário. Tratamento: Aprovada.', 'cip'], ['AGUARDA DESBLOQ BNF', 'dbq'], ['266 - BENEFÍCIO BLOQUEADO', 'dbq'], ['situação do benefício → Bloqueado pelo beneficiário', 'dbq'], ['IN100: situação do benefício sem situação → Desbloqueado. Margem livre', 'analise'], ['DOCUMENTOS PENDENTES', 'doc'], ['Documentos não encontrados', 'doc'], ['ANALISE DOCUMENTAL', 'analise'], ['VALIDANDO DOCUMENTOS', 'analise'], ['AJUSTAR REFIN', 'ajuste'], ['Saldo do Contrato de Compra 0001 divergente: - Saldo no Autorizador: 1.000,00', 'ajuste'], ['Saldo devedor retornado: 3.000,00', 'averb'], ['EM AVERBACAO', 'averb'], ['CONTRATO PAGO', 'averb'], ['REPRESA ENVIO CIP', 'envio'], ['AGUARDA CADASTRO CIP', 'envio'], ['AGUARDA REFIN', 'analise'], ['ANALISE CREDITO', 'analise'], ['CADASTRO DE PROPOSTA', 'analise'], ['258', 'analise'], ['AGUARDA FINALIZACAO PORTABILIDADE', 'analise'], ['', '']];
for (const [tx, k] of LIN) T('1 "' + tx.slice(0, 44) + '" → ' + (k || 'nada'), W.pfLinha(tx) === k, W.pfLinha(tx));

// ───── 2. uma troca → a coluna ─────
const cipT = BR(2026, 12, 22, 12, 0);   // pedido do saldo numa terça, 22/12
const R0 = (o = {}) => Object.assign({ id: 100, refin: 101, fone: '5511970008320', nm: 'Fulano', c6: 1, num: '980000001', cria: BR(2026, 12, 21, 9, 0), ass: BR(2026, 12, 21, 9, 0), d0: BR(2026, 12, 21, 10, 0), st: { 100: 'CADASTRO DE PROPOSTA', 101: 'ANALISE CREDITO' }, stT: AGORA - 10 * MIN }, o);
T('2 assinou, banco analisando', W.pfFase(R0(), AGORA, []) === 'analise');
T('2 refin pedindo documento', W.pfFase(R0({ st: { 100: 'AGUARDA REFIN', 101: 'DOCUMENTOS PENDENTES' } }), AGORA, []) === 'doc');
T('2 benefício bloqueado antes do saldo', W.pfFase(R0({ st: { 100: 'AGUARDA REFIN', 101: 'AGUARDA DESBLOQ BNF' } }), AGORA, []) === 'dbq');
T('2 esperando o envio à CIP', W.pfFase(R0({ st: { 100: 'REPRESA ENVIO CIP', 101: 'AGUARDA FINALIZACAO PORTABILIDADE' }, cipEsp: AGORA - H }), AGORA, []) === 'envio');
T('2 pedido do saldo feito hoje (dia do envio)', W.pfFase(R0({ st: { 100: 'AG SALDO', 101: 'AGUARDA SLDO PORT' }, cip: BR(2026, 12, 23, 11, 0) }), AGORA, []) === 'envio');
const Rc = R0({ st: { 100: 'AG SALDO', 101: 'AGUARDA SLDO PORT' }, cip: cipT });
T('2 a conta de dias úteis é a mesma da régua (1º dia útil = quarta 23/12 às 10h)', W.rptUtil(cipT, 1) === BR(2026, 12, 23, 10, 0), new DataReal(W.rptUtil(cipT, 1)).toISOString());
T('2 quarta 23/12 15h → 1º dia útil', W.pfFase(Rc, BR(2026, 12, 23, 15, 0), []) === 'd1');
T('2 quinta 24/12 → 2º dia útil', W.pfFase(Rc, BR(2026, 12, 24, 11, 0), []) === 'd2', W.pfFase(Rc, BR(2026, 12, 24, 11, 0), []));
T('2 sexta 25/12 (Natal) e fim de semana NÃO contam: continua no 2º dia', ['25', '26', '27'].every(d => W.pfFase(Rc, BR(2026, 12, +d, 15, 0), []) === 'd2'), ['25', '26', '27'].map(d => W.pfFase(Rc, BR(2026, 12, +d, 15, 0), [])));
T('2 segunda 28/12 → 3º · terça → 4º · quarta 30/12 → 5º (último)', W.pfFase(Rc, BR(2026, 12, 28, 11, 0), []) === 'd3' && W.pfFase(Rc, BR(2026, 12, 29, 11, 0), []) === 'd4' && W.pfFase(Rc, BR(2026, 12, 30, 11, 0), []) === 'd5', [28, 29, 30].map(d => W.pfFase(Rc, BR(2026, 12, d, 11, 0), [])));
T('2 depois do 5º dia útil → prazo vencido', W.pfFase(Rc, BR(2026, 12, 31, 11, 0), []) === 'venc' && W.pfFase(Rc, BR(2027, 1, 5, 11, 0), []) === 'venc');
T('2 pedido do saldo + anuência pendente → falta anuência (ação do cliente vem antes do dia)', W.pfFase(R0({ st: { 100: 'AG SALDO + ANUENCIA', 101: 'AGUARDA SLDO PORT' }, cip: cipT }), AGORA, []) === 'anu');
T('2 saldo voltou diferente → ajustar refin', W.pfFase(R0({ st: { 100: 'AJUSTAR REFIN', 101: 'AGUARDA SLDO PORT' }, cip: cipT }), AGORA, []) === 'ajuste');
T('2 saldo pago e refin bloqueado → falta desbloqueio (o cliente age)', W.pfFase(R0({ st: { 100: 'CONTRATO PAGO', 101: 'AGUARDA DESBLOQ BNF' }, cip: cipT }), AGORA, []) === 'dbq');
T('2 saldo de volta na portabilidade e o refin ainda "esperando o saldo": vale a portabilidade', W.pfFase(R0({ st: { 100: 'CONTRATO PAGO', 101: 'AGUARDA SLDO PORT' }, cip: cipT }), AGORA, []) === 'averb');
T('2 saldo pago, refin averbando', W.pfFase(R0({ st: { 100: 'CONTRATO PAGO', 101: 'EM AVERBACAO' }, cip: cipT }), AGORA, []) === 'averb');
T('2 troco pago', W.pfFase(R0({ pago: AGORA, fim: 'portabilidade paga' }), AGORA, []) === 'pago');
T('2 retenção', W.pfFase(R0({ fim: 'proposta 100 REPROVADA · retenção → follow-up ao cliente + agente (B776)' }), AGORA, []) === 'ret');
T('2 reprovada / cancelada', W.pfFase(R0({ fim: 'proposta 100 REPROVADA' }), AGORA, []) === 'canc' && W.pfFase(R0({ fim: 'proposta 100 CANCELADO' }), AGORA, []) === 'canc' && W.pfFase(R0({ fim: 'portabilidade recusada: outra portabilidade em andamento' }), AGORA, []) === 'canc');
T('2 cliente falou de oferta do banco antigo → risco', W.pfFase(R0({ fim: 'cliente falou de oferta/desistência' }), AGORA, []) === 'risco');
T('2 não assinou / régua por engano / sem conversa / não mexer → fora do funil', ['não assinou: a régua começou por engano (refin PENDENTE)', 'refin do C6 ainda PENDENTE (AGUARDA FORM DIG WEB)', 'sem conversa', 'não mexer'].every(f => W.pfFase(R0({ fim: f }), AGORA, []) === '') && W.pfFase(R0({ na815: AGORA }), AGORA, []) === '');
T('2 a régua terminou no Dia 5 e nada mais se sabe → prazo vencido (o card não some)', W.pfFase(R0({ fim: 'régua completa (Dia 5)', st: { 100: 'AG SALDO', 101: 'AGUARDA SLDO PORT' }, cip: BR(2026, 12, 10, 12, 0) }), AGORA, []) === 'venc');
T('2 a régua terminou, mas a linha do tempo diz que o saldo voltou → averbando', W.pfFase(R0({ fim: 'régua completa (Dia 5)', st: { 100: 'AG SALDO', 101: 'AGUARDA SLDO PORT' }, cip: BR(2026, 12, 10, 12, 0) }), AGORA, [{ de: 'New Corban · observação do banco', tx: 'Saldo devedor retornado: 3.000,00' }, { de: 'New Corban · status do banco', tx: 'AG SALDO' }]) === 'averb');
// linha do tempo: vale a linha decisiva MAIS NOVA
const LT1 = [{ de: 'New Corban · status do banco', tx: 'AG SALDO' }, { de: 'New Corban · observação do banco', tx: 'Consulta de Autorização de Portabilidade processada com sucesso.' }, { de: 'C6 Autorizador (antes: X)', tx: 'AND · AG SALDO + ANUENCIA · CONCLUÍDO · NOME' }];
T('2 linha do tempo: a anuência antiga não vale depois do AG SALDO mais novo', W.pfFase(R0({ st: { 100: 'AG SALDO', 101: 'AGUARDA SLDO PORT' }, cip: cipT }), BR(2026, 12, 23, 15, 0), LT1) === 'd1');
T('2 linha do tempo: anuência vencida aparece mesmo com o status do banco em código', W.pfFase(R0({ c6: 0, st: { 100: '258', 101: '52' } }), AGORA, [{ de: 'New Corban · observação do banco', tx: 'Anuência da Portabilidade - Prazo da anuência expirado' }, { de: 'New Corban · status do banco', tx: '258' }]) === 'venc');
T('2 linha do tempo: anuência pendente em banco de código → falta anuência', W.pfFase(R0({ c6: 0, st: { 100: '258', 101: '52' } }), AGORA, [{ de: 'New Corban · status do banco', tx: '258' }, { de: 'New Corban · observação do banco', tx: 'Aguardando Retorno da CIP - Pendente Anuência' }]) === 'anu');
T('2 linha do tempo: status novo de análise depois do ajuste → volta a "banco analisando"', W.pfFase(R0({ st: { 100: 'ANALISE CREDITO', 101: 'ANALISE CREDITO' } }), AGORA, [{ de: 'New Corban · status do banco', tx: 'ANALISE CREDITO' }, { de: 'New Corban · status do banco', tx: 'AJUSTAR REFIN' }]) === 'analise');
T('2 banco que não mostra o pedido do saldo: conta do Dia 0, como a régua', W.pfFase(R0({ c6: 0, st: { 100: '88', 101: '88' }, d0: BR(2026, 12, 21, 10, 0) }), BR(2026, 12, 23, 15, 0), []) === 'd2', W.pfFase(R0({ c6: 0, st: { 100: '88', 101: '88' }, d0: BR(2026, 12, 21, 10, 0) }), BR(2026, 12, 23, 15, 0), []));

// ───── 3. cliente com várias trocas → a mais urgente ─────
T('3 dia 4 + dia 1 → dia 4', W.pfCliente(['d1', 'd4']) === 'd4');
T('3 dia 5 + falta desbloqueio → falta desbloqueio', W.pfCliente(['d5', 'dbq']) === 'dbq');
T('3 risco ganha de tudo', W.pfCliente(['d5', 'dbq', 'risco', 'anu']) === 'risco');
T('3 uma paga e outra em andamento → fica na que está em andamento', W.pfCliente(['pago', 'd2']) === 'd2');
T('3 só desfechos: pago > segurou > cancelada', W.pfCliente(['canc', 'pago', 'ret']) === 'pago' && W.pfCliente(['canc', 'ret']) === 'ret' && W.pfCliente(['canc']) === 'canc');
T('3 nada → nada', W.pfCliente([]) === '' && W.pfCliente(['', '']) === '');

// ───── mundo de mentira para a volta do funil ─────
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const fone = i => '55119' + String(70008320 + i);
function mundo(o = {}) { AGORA = o.t || BR(2026, 12, 23, 15, 0); globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { cards: {}, moves: [], cria: [], falha: o.falha || false, pedidos: [] };   // cards: fone → { id, st }
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {} S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    if (/zapresponder/.test(u)) { let mm;
      if ((mm = u.match(/\/conversations\/chatId\/(\d+)/))) { const f = Object.keys(S.cards).find(k => k.slice(-8) === mm[1].slice(-8)); if (!f || S.cards[f].semConv) return R({}, 404); const c = S.cards[f]; return R({ conversations: [{ _id: 'bbbbbbbbbbbbbbbbbbbb' + f.slice(-4), isFechado: !!c.fechada, cardId: c.id || undefined, stageId: c.st || undefined }] }); }
      if ((mm = u.match(/\/crm\/cards\/([0-9a-f]{24})\/move_stage/))) { if (S.falha) return R({ error: 'x' }, 500); const f = Object.keys(S.cards).find(k => S.cards[k].id === mm[1]); S.moves.push({ f: f && f.slice(-4), para: b.targetStageId }); if (f) S.cards[f].st = b.targetStageId; return R({ ok: true }); }
      if (/\/crm\/cards$/.test(u) && m === 'POST') { S.cria.push({ st: b.stageId, titulo: b.title, conv: (b.conversations || [])[0] }); const f = Object.keys(S.cards).find(k => 'bbbbbbbbbbbbbbbbbbbb' + k.slice(-4) === (b.conversations || [])[0]); if (f) { S.cards[f].id = 'cccccccccccccccccccc' + f.slice(-4); S.cards[f].st = b.stageId; } return R({ ok: true }); }
      return R({ ok: true }); }
    return R({ data: [], meta: {} }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:pf', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const regua = (i, id, o2 = {}) => { const f = fone(i); poe('rpt:' + id, R0(Object.assign({ id, refin: id + 1, fone: f, nm: 'Cliente' + i, num: '98' + id, st: { [id]: 'AG SALDO', [id + 1]: 'AGUARDA SLDO PORT' }, cip: cipT, stT: AGORA - 10 * MIN }, o2))); if (!S.cards[f]) S.cards[f] = { id: 'cccccccccccccccccccc' + f.slice(-4), st: W.F2_ST_ASS }; };
  const linha = (num, minAtras, de, tx) => db.prepare('INSERT INTO lt (k, t, prop, de, tx) VALUES (?, ?, ?, ?, ?)').run('l' + Math.random(), AGORA - minAtras * MIN, String(num), de, tx);
  const est = i => { try { return JSON.parse(kv('pf:' + fone(i)) || 'null'); } catch (e) { return null; } };
  return { env, S, KVM, kv, poe, cnt, reg, regua, linha, est };
}
const volta = async (M, min) => { AGORA += (min || 11) * MIN; return W.pfRoda(M.env); };

// ───── 4. modo "só vendo" (padrão): registra, não move ─────
{ const M = mundo(); M.regua(1, 1000); M.regua(2, 2000, { st: { 2000: 'AGUARDA REFIN', 2001: 'AGUARDA DESBLOQ BNF' }, cip: 0 }); await W.pfRoda(M.env);
  T('4 sem ligar, nenhum card é movido', M.S.moves.length === 0 && M.S.cria.length === 0 && !M.S.pedidos.some(p => /crm/.test(p)), M.S.pedidos);
  T('4 mas a fase de cada cliente fica registrada', M.est(1) && M.est(1).v === 'd1' && !M.est(1).s && M.est(2).v === 'dbq', [M.est(1), M.est(2)]);
  T('4 e o resumo vai para o registro', /FUNIL DA PORT \(só vendo\): 2 clientes · 1 Falta desbloqueio · 1 CIP - 1º dia útil · 2 mudança\(s\) de fase vista\(s\)/.test(M.reg()), M.reg());
  const n0 = M.S.pedidos.length; await W.pfRoda(M.env); T('4 a volta só roda de 10 em 10 min', M.S.pedidos.length === n0 && (await volta(M, 5)) === 0); }

// ───── 5. ligado: move o card para a coluna certa ─────
{ const M = mundo(); M.poe('pf_modo', 'liga'); M.regua(1, 1000); M.regua(2, 2000, { st: { 2000: 'AGUARDA REFIN', 2001: 'AGUARDA DESBLOQ BNF' }, cip: 0 }); M.regua(3, 3000, { st: { 3000: 'AJUSTAR REFIN', 3001: 'AGUARDA SLDO PORT' } }); M.regua(4, 4000, { na815: AGORA, st: { 4000: 'AGUARDA REFIN', 4001: 'AGUARDA FORM DIG WEB' }, cip: 0 });
  const n = await W.pfRoda(M.env);
  T('5 três clientes no funil, três cards movidos; quem não assinou fica de fora', n === 3 && M.S.moves.length === 3 && M.S.cards[fone(1)].st === W.PF_ST.d1 && M.S.cards[fone(2)].st === W.PF_ST.dbq && M.S.cards[fone(3)].st === W.PF_ST.ajuste && M.S.cards[fone(4)].st === W.F2_ST_ASS, [n, M.S.moves, M.S.cards]);
  T('5 registro, contador e memória da coluna', /FUNIL DA PORT: card → "CIP - 1º dia útil"/.test(M.reg()) && M.cnt('pf_moveu') === 3 && M.est(1).s === 'd1', [M.reg().slice(0, 300), M.cnt('pf_moveu')]);
  await volta(M); T('5 sem mudança de fase, a volta seguinte não mexe em nada', M.S.moves.length === 3);
  AGORA = BR(2026, 12, 24, 11, 0); await W.pfRoda(M.env);
  T('5 no dia útil seguinte o card anda para o 2º dia', M.S.cards[fone(1)].st === W.PF_ST.d2 && /card → "CIP - 2º dia útil" \(estava em "CIP - 1º dia útil"\)/.test(M.reg()), [M.S.cards[fone(1)], M.reg().slice(-300)]);
  M.regua(1, 1000, { st: { 1000: 'CONTRATO PAGO', 1001: 'EM AVERBACAO' } }); await volta(M);
  T('5 saldo pago → "Saldo pago - refin averbando"', M.S.cards[fone(1)].st === W.PF_ST.averb, M.S.cards[fone(1)]);
  M.regua(1, 1000, { pago: AGORA, fim: 'portabilidade paga', stT: AGORA }); await volta(M);
  T('5 troco pago → "Troco pago"', M.S.cards[fone(1)].st === W.PF_ST.pago, M.S.cards[fone(1)]); }
{ const M = mundo(); M.poe('pf_modo', 'liga'); M.regua(1, 1000, { st: { 1000: 'AG SALDO', 1001: 'AGUARDA SLDO PORT' }, d0: BR(2026, 12, 16, 10, 0), cip: BR(2026, 12, 17, 12, 0) }); M.regua(1, 1100, { st: { 1100: 'AG SALDO', 1101: 'AGUARDA SLDO PORT' }, cip: cipT }); await W.pfRoda(M.env);
  T('5 duas trocas (4º dia e 1º dia): o card fica no 4º dia', M.S.cards[fone(1)].st === W.PF_ST.d4 && /2 trocas, vale a mais urgente/.test(M.reg()), [M.S.cards[fone(1)], M.reg()]); }
{ const M = mundo(); M.poe('pf_modo', 'liga'); M.regua(1, 1000, { num: '981000' }); M.linha('981000', 30, 'New Corban · observação do banco', 'Saldo devedor retornado: 3.000,00'); M.linha('981000', 600, 'New Corban · status do banco', 'AG SALDO'); await W.pfRoda(M.env);
  T('5 a linha do tempo mais nova vale sobre o status guardado pela régua', M.S.cards[fone(1)].st === W.PF_ST.averb, M.S.cards[fone(1)]); }
{ const M = mundo(); M.poe('pf_modo', 'liga'); M.regua(1, 1000); M.S.cards[fone(1)] = { id: '', st: '' }; await W.pfRoda(M.env);
  T('5 conversa sem card: cria o card já na coluna certa, ligado à conversa', M.S.cria.length === 1 && M.S.cria[0].st === W.PF_ST.d1 && M.S.cria[0].titulo === 'Cliente1' && /^b{20}/.test(M.S.cria[0].conv), M.S.cria); }
{ const M = mundo(); M.poe('pf_modo', 'liga'); for (let i = 1; i <= 12; i++) M.regua(i, 1000 * i); await W.pfRoda(M.env);
  T('5 no máximo 8 cards por volta; o resto vai na seguinte', M.S.moves.length === 8, M.S.moves.length); await volta(M); T('5 volta seguinte: os 4 que faltavam', M.S.moves.length === 12, M.S.moves.length); }
{ const M = mundo(); M.poe('pf_modo', 'liga'); M.poe('pf_max', '1'); for (let i = 1; i <= 3; i++) M.regua(i, 1000 * i); await W.pfRoda(M.env);
  T('5 teto ajustável sem publicar (pf_max = 1)', M.S.moves.length === 1, M.S.moves.length); }
{ const M = mundo({ falha: true }); M.poe('pf_modo', 'liga'); M.regua(1, 1000); await W.pfRoda(M.env);
  T('5 o Zap não aceitou: nada fica marcado como movido e vira falha no registro', (!M.est(1) || !M.est(1).s) && /não consegui mover o card para "CIP - 1º dia útil"/.test(M.reg()), [M.est(1), M.reg()]);
  M.S.falha = false; await volta(M); T('5 na volta seguinte tenta de novo e move', M.S.cards[fone(1)].st === W.PF_ST.d1 && M.est(1).s === 'd1', M.S.cards[fone(1)]); }
{ const M = mundo(); M.poe('pf_modo', 'liga'); M.regua(1, 1000, { fim: 'proposta 1000 REPROVADA', stT: AGORA - 5 * DIA }); M.regua(2, 2000, { fim: 'proposta 2000 REPROVADA', stT: AGORA - H }); await W.pfRoda(M.env);
  T('5 reprovação de 5 dias atrás não mexe em card; a de hoje vai para "Reprovada ou cancelada"', M.S.cards[fone(1)].st === W.F2_ST_ASS && M.S.cards[fone(2)].st === W.PF_ST.canc, M.S.cards); }
{ const M = mundo({ env: { B832: '0' } }); M.poe('pf_modo', 'liga'); M.regua(1, 1000); await W.pfRoda(M.env);
  T('5 B832 = 0: nada roda', M.S.pedidos.length === 0 && !M.est(1)); }

// ───── 6. proteção do card ─────
{ const M = mundo(); M.S.cards[fone(1)] = { id: 'cccccccccccccccccccc8321', st: W.PF_ST.d3 };
  T('6 card numa coluna ativa da portabilidade: a simulação nova NÃO tira ele de lá', (await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1) }, W.F2_ST_SIM, 'x')) === 'card no funil da portabilidade: não mexi' && M.S.moves.length === 0, M.S.moves);
  T('6 nem o "sem margem"', (await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1) }, W.F1_ST_SEM, 'x')) === 'card no funil da portabilidade: não mexi');
  T('6 dentro do funil da portabilidade o card anda', /^movido ok/.test(await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1) }, W.PF_ST.d4, 'x')) && M.S.cards[fone(1)].st === W.PF_ST.d4);
  M.S.cards[fone(1)].st = W.PF_ST.pago; T('6 depois do "Troco pago" o cliente volta ao funil de vendas normalmente', /^movido ok/.test(await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1) }, W.F2_ST_SIM, 'x')) && M.S.cards[fone(1)].st === W.F2_ST_SIM, M.S.cards[fone(1)]); }
{ const M = mundo({ env: { PF_GUARDA: '0' } }); M.S.cards[fone(1)] = { id: 'cccccccccccccccccccc8321', st: W.PF_ST.d3 };
  T('6 PF_GUARDA = 0: sem proteção, como antes', /^movido ok/.test(await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1) }, W.F2_ST_SIM, 'x'))); }

// ───── 7. o código ─────
T('7 17 colunas, cada uma com nome', Object.keys(W.PF_ST).length === 17 && Object.keys(W.PF_ST).every(k => W.PF_NOME[k] && /^[0-9a-f]{24}$/.test(W.PF_ST[k])) && new Set(Object.values(W.PF_ST)).size === 17 && W.PF_URG.length === 17);
T('7 colunas ativas = todas menos os 3 desfechos', W.PF_ATIVAS.length === 14 && !W.PF_ATIVAS.includes(W.PF_ST.pago));
T('7 chaves', SRC.includes("String(env.B832 || '1') === '0'") && SRC.includes("env.PF_GUARDA") && SRC.includes("'pf_modo'") && SRC.includes("'pf_max'"));
console.log(`B832: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
