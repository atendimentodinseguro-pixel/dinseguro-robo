// Teste da B923 (plantão do engenheiro 25/12, rodada das 08:53; falha 4133 e notas do agente no mesmo caso):
// (1) alarme falso da B829 quando o agente manda desconsiderar o link de uma proposta que NÃO CABE na margem do extrato lido pela nuvem;
// (2) pedido TROCA de contrato que não está na consulta do FullConsig: o registro e o chamado do agente dizem isso, sem as recusas de OUTRO contrato.
// uso: TZ=UTC node --no-warnings nuvem/teste_b923.mjs   (W8SRC=arquivo para testar outra cópia do worker). Mundo de mentira do teste_b880. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 30, 0);   // 11:30 em Brasília
let AGORA = T0; const MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
import os from 'node:os'; const TMP = os.tmpdir() + '/worker_b923_teste_' + process.pid + '.mjs';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync(TMP, SRC.replace('export default {', 'const WORKER829 = {') + '\nexport { agRelogio, desac829, b829Fp, portDigitaJob0, portSemOferta, portCtNum, portCtK };\n');
const W = await import(TMP);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const FONE = '5511970009230', CONV = 'aaaaaaaaaaaaaaaaaaaa9230';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");

const msg = (autor, minAtras, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(AGORA - minAtras * MIN).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
const NOTA = (h, tx, ped) => '🧑‍💻 AGENTE NUVEM ' + h + ' — ' + tx + (ped ? '\nPEDIDO À NUVEM: ' + ped : '');
function mundo(o = {}) { AGORA = o.t || T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste829/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { ms: [], ag: [], zap: [], notas: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: CONV, isFechado: false, pushName: 'Cliente Teste' }] }); if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: S.ms }); if (m === 'POST') { if (/comment/.test(u)) S.notas.push(String(b.text || '')); else if (b.message !== undefined) S.zap.push(String(b.message || '')); return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) return R({ data: [], meta: {} });
    return R({}); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:fire', 'log:f2', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const marca = () => { try { return JSON.parse(kv('b829_' + FONE) || 'null'); } catch (e) { return null; } };
  const chamado = (minAtras) => { try { db.exec('CREATE TABLE IF NOT EXISTS ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER DEFAULT 0, livre INTEGER DEFAULT 0)'); } catch (e) {} db.prepare('INSERT OR REPLACE INTO ag (fone, t, conv, visto, livre) VALUES (?, ?, ?, COALESCE((SELECT visto FROM ag WHERE fone = ?), 0), ?)').run(FONE, AGORA - minAtras * MIN, CONV, FONE, AGORA); };
  const encerrou = () => !!kv('enc:' + FONE);
  const falhas = () => { try { return db.prepare("SELECT COUNT(*) AS n FROM falhas WHERE linha LIKE '%B829%'").get().n; } catch (e) { return -1; } };
  return { env, S, KVM, kv, cnt, reg, marca, chamado, encerrou, falhas };
}
const passa = async (M, min) => { AGORA += (min || 1) * MIN; return W.agRelogio(M.env); };
const B829ag = M => M.S.ag.filter(t => /B829 — RETOME A VENDA|B829: não encerro/.test(t));


const BASE = !/B923/.test(SRC);   // cópia de antes da mudança: o teste tem de ACUSAR
const P0 = (o = {}) => Object.assign({ st: 'vig', fone: FONE, fEnvio: FONE, sid: 'sessao-inventada', conv: CONV, nome: 'Fulano', nm: 'Fulano', teste: 0, cpf: '11144477735', banco: 'FACTA', parc: '1.375,02', lib: '61.084,85', marg: 1375.03, nb: '1234560001', proposta: '990000111', link: 'https://exemplo.invalido/abc', tSt: T0 - 12 * MIN, tSim: T0 - 25 * MIN }, o);
const E0 = (o = {}) => Object.assign({ ok: 1, nb: '1234560001', sit: 'ATIVO', bloq: 0, consig: 1389.43, usada: 1389.40, disp: 0.03, ctr: [], cbcV: 1 }, o);
const roda2 = async (ms, o = {}) => { const M = mundo(o.env ? { env: o.env } : undefined); M.chamado(3); M.S.ms = ms;
  if (o.P !== null) db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, (o.P || P0()).st, AGORA, JSON.stringify(o.P || P0()));
  if (o.E !== null) M.KVM.set('extr_' + FONE.slice(-13), JSON.stringify({ id: (AGORA - 3 * MIN) + ':arquivo-inventado', r: o.E || E0() }));
  await W.agRelogio(M.env); const r1 = { M, m: M.marca(), n: B829ag(M).length, f: M.falhas(), reg: M.reg(), c: M.cnt('b923_extrato') };
  if (o.de_novo) { AGORA += 2 * MIN; await W.agRelogio(M.env); r1.reg2 = M.reg(); r1.n2 = B829ag(M).length; r1.c2 = M.cnt('b923_extrato'); r1.m2 = M.marca(); }
  return r1; };
const limpo = r => !r.m && r.n === 0 && r.f <= 0; const grave = r => !!r.m && r.m.g === 2 && r.n === 1;
const REAL = 'Obrigado pelo extrato, Fulano! Conferi e preciso corrigir o que eu te falei, me desculpa 🙏\n\nA parcela de *R$ 1.375* do seu contrato do *Banco Inventado* já ocupa quase todo o seu limite. Por isso o empréstimo novo de R$ 61.084,85 não vai sair: pode desconsiderar aquele link.\n\nO caminho agora é tentar a *troca do contrato do Banco Inventado*: outro banco quita lá, e a gente vê se sobra um valor pra você. Posso consultar? Nada é fechado sem você confirmar 😊';
const CONVERSA = f => [msg('usuario', 6, 'segue o extrato'), msg('atendente', 2, f)];
let r;
// ───── 1. o caso real (falha 4133) pela rota inteira: o relógio do agente lê a conversa ─────
r = await roda2(CONVERSA(REAL), { de_novo: 1 });
if (BASE) { T('BASE: o código de antes acusa o caso real', grave(r), r.m); }
else {
  T('1.01 caso real: não acusa, não chama o agente de volta', limpo(r), { m: r.m, n: r.n });
  T('1.02 caso real: 1 linha no registro dizendo por quê', (r.reg.match(/NÃO é desaconselhar — o extrato lido pela nuvem mostra margem de R\$ 0,03, menor que a parcela de R\$ 1\.375,02 da proposta/g) || []).length === 1, r.reg.slice(0, 400));
  T('1.03 caso real: nenhuma linha "o agente falhou na venda"', !/B829: o agente falhou/.test(r.reg));
  T('1.04 contador b923_extrato = 1', r.c === 1, r.c);
  T('1.05 volta seguinte: não repete a linha nem o contador, continua sem acusar', (r.reg2.match(/NÃO é desaconselhar/g) || []).length === 1 && r.c2 === 1 && r.n2 === 0 && !r.m2, { c2: r.c2, n2: r.n2 });
  r = await roda2(CONVERSA(REAL), { env: { B923_FP: '0' } }); T('1.06 B923_FP = 0: acusa como antes', grave(r) && /pode desconsiderar aquele link/.test(r.m.fr), r.m);
  r = await roda2(CONVERSA('Fulano, vi no seu extrato que a margem já está toda usada, então aquela proposta não sai. Por favor não abra esse link. Posso ver a troca do seu contrato?')); T('1.07 "não abra esse link" com o extrato sem margem: não acusa', limpo(r), r.m);
  // ───── 2. o que TEM de continuar acusando ─────
  r = await roda2(CONVERSA(REAL), { E: null }); T('2.01 sem extrato lido pela nuvem: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { E: E0({ disp: 1375.02 }) }); T('2.02 extrato com margem igual à parcela: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { E: E0({ disp: 1400 }) }); T('2.03 extrato com margem maior que a parcela: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { E: E0({ nb: '7777770001' }) }); T('2.04 extrato de OUTRO benefício: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { E: E0({ ok: 0 }) }); T('2.05 extrato não lido (ok = 0): acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { E: E0({ velho: 1 }) }); T('2.06 extrato antigo: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { E: E0({ disp: null }) }); T('2.07 extrato sem a margem disponível: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { P: P0({ proposta: '', link: '' }) }); T('2.08 pedido sem proposta nem link: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { P: P0({ parc: '', parcReal: '' }) }); T('2.09 pedido sem parcela: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { P: null }); T('2.10 sem pedido da nuvem neste telefone: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL + ' Sinceramente, é melhor deixar como está.')); T('2.11 outra fala contra a venda na mesma mensagem: acusa por ela', grave(r) && !/desconsiderar/.test(r.m.fr), r.m);
  r = await roda2(CONVERSA('Fulano, se quiser bloquear pode bloquear. E pode desconsiderar aquele link.')); T('2.12 convite a bloquear junto: acusa', grave(r) && /bloquear/.test(r.m.fr), r.m);
  r = await roda2(CONVERSA('Não vale a pena, é só não assinar.')); T('2.13 "é só não assinar" não é coberto pela guarda: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { P: P0({ parc: 1375.02, parcReal: null }) }); T('2.14 parcela guardada como NÚMERO é lida como número (não acusa)', limpo(r), r.m);
  r = await roda2(CONVERSA(REAL), { P: P0({ parc: '34,26', parcReal: '34,26' }), E: E0({ disp: 40 }) }); T('2.15 margem do extrato maior que a parcela pequena: acusa', grave(r), r.m);
  r = await roda2(CONVERSA(REAL), { P: P0({ parc: 34.26, parcReal: 34.26 }), E: E0({ disp: 40 }) }); T('2.16 parcela NÚMERO 34.26 com margem 40 no extrato: acusa (34.26 não vira 3426)', grave(r), r.m);
}

// ───── 3. troca de contrato que não está na consulta do FullConsig ─────
const FICHA = () => ({ nome: 'FULANO INVENTADO', nascimento: '10/05/1960', beneficio: '1234560001', especie: '41', renda: 3969.79, valorBeneficio: 3969.79, margem: 0.03, beneficios: 1, conta: { completa: true, corrente: true, banco: '001', agencia: '1234', conta: '123456', dv: '7' }, contratos: [{ banco: '329', bancoNome: 'BANCO PEQUENO INVENTADO', contrato: '700000554', parcela: 14.4, pagas: 3, total: 84, restantes: 81, taxa: 1.8, quitacao: 610.5, valor: 620 }] });
const Dfalso = (o = {}) => { const L = []; return Object.assign({ L, ligado: true, agora: () => AGORA, ficha: async () => (o.fichaErro ? (() => { throw new Error('fora do ar'); })() : FICHA()), kvLe: async () => null, log: async l => { L.push(String(l)); }, c6: true, facta: true, digita: false }, o.D || {}); };
const JOB = (so, o = {}) => Object.assign({ cpf: '11144477735', fone: FONE, foneP: FONE, nome: 'Fulano', estado: 'digitando', aceite: 'pedido TROCA do agente', so }, o);
{ let D = Dfalso(), j = await W.portDigitaJob0(D, JOB(['0112000560']));
  if (BASE) { T('BASE: o código de antes devolve "nenhum banco deu oferta" com as recusas do OUTRO contrato', j.estado === 'erro' && j.erro === 'nenhum banco deu oferta' && !j.foraFicha && (j.recusas || []).length > 0 && (j.recusas || []).every(x => String(x.contrato) === '700000554'), { e: j.erro, r: j.recusas }); }
  else {
    T('3.01 contrato pedido fora da consulta: marcado no job', j.estado === 'erro' && JSON.stringify(j.foraFicha) === '["0112000560"]' && j.nFicha === 1, { e: j.estado, f: j.foraFicha, n: j.nFicha });
    T('3.02 o erro diz a verdade e continua casando com "sem oferta" (o agente é chamado pelo mesmo caminho)', /fora da consulta do FullConsig/.test(j.erro) && /0112000560/.test(j.erro) && /nenhum banco deu oferta|não tiveram oferta|sem oferta/.test(j.erro), j.erro);
    T('3.03 linha B923 no registro da troca', D.L.filter(l => /B923 contrato\(s\) pedido\(s\) 0112000560 fora da consulta do FullConsig \(ela traz 1 contrato\(s\)\)/.test(l)).length === 1, D.L);
    T('3.04 as recusas guardadas são só do OUTRO contrato (prova de que nenhum banco viu o pedido)', (j.recusas || []).length > 0 && (j.recusas || []).every(x => String(x.contrato) === '700000554'), j.recusas);
    D = Dfalso({ D: { b923: false } }); j = await W.portDigitaJob0(D, JOB(['0112000560'])); T('3.05 B923 = 0: como antes', j.erro === 'nenhum banco deu oferta' && !j.foraFicha && !D.L.some(l => /B923/.test(l)), j.erro);
    D = Dfalso(); j = await W.portDigitaJob0(D, JOB(['700000554'])); T('3.06 contrato que ESTÁ na consulta: nada muda', !j.foraFicha && !/B923/.test(String(j.erro || '')) && !D.L.some(l => /B923/.test(l)), { e: j.erro, f: j.foraFicha });
    D = Dfalso(); j = await W.portDigitaJob0(D, JOB(['0700000554'])); T('3.07 mesmo contrato escrito com zero à esquerda: não é "fora da consulta"', !j.foraFicha && !D.L.some(l => /B923/.test(l)), { e: j.erro, f: j.foraFicha });
    D = Dfalso(); j = await W.portDigitaJob0(D, JOB(['700000554', '0112000560'])); T('3.08 um dentro e um fora: só o de fora é marcado; o erro geral fica o de sempre', JSON.stringify(j.foraFicha) === '["0112000560"]' && !/fora da consulta/.test(String(j.erro || '')), { e: j.erro, f: j.foraFicha });
    D = Dfalso(); j = await W.portDigitaJob0(D, JOB(null)); T('3.09 troca sem contrato escolhido: nada muda', !j.foraFicha && j.erro === 'nenhum banco deu oferta', j.erro);
    D = Dfalso({ fichaErro: 1 }); j = await W.portDigitaJob0(D, JOB(['0112000560'])); T('3.10 consulta do FullConsig falhou: NÃO afirma que o contrato está fora', !j.foraFicha && /FullConsig: /.test(String(j.erro || '')), j.erro);
    D = Dfalso({ D: { cipBloq: async () => new Set([W.portCtNum('700000554')]) } }); j = await W.portDigitaJob0(D, JOB(['700000554'])); T('3.11 contrato tirado por CIP em andamento (B597): não é "fora da consulta"', !j.foraFicha && !D.L.some(l => /B923/.test(l)), { e: j.erro, f: j.foraFicha, a: j.avisos });
    D = Dfalso(); j = await W.portDigitaJob0(D, JOB(['0112000560'], { foraFicha: ['x'], nFicha: 9 })); T('3.12 marca antiga é refeita a cada simulação', JSON.stringify(j.foraFicha) === '["0112000560"]' && j.nFicha === 1, j.foraFicha);
    D = Dfalso(); j = await W.portDigitaJob0(D, JOB(['700000554'], { foraFicha: ['0112000560'], nFicha: 1 })); T('3.13 marca antiga sai quando o contrato pedido está na consulta', !j.foraFicha && j.nFicha === undefined, j.foraFicha);
  } }
// o chamado do agente (B550)
const semOf = async (job, env) => { const M = mundo(env ? { env } : undefined); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'vig', AGORA, JSON.stringify(P0())); M.S.ms = [msg('usuario', 3, 'Sim, vamos lá')]; await W.portSemOferta(M.env, job); return { M, ag: M.S.ag.join('\n§\n'), reg: M.reg() }; };
const REC = [{ banco: 'QUALIBANK', contrato: '700000554', motivo: 'saldo até R$ 5.999,99 pede 12 parcelas pagas; o contrato tem 3', regra: 1 }, { banco: 'FACTA', contrato: '700000554', motivo: 'parcela abaixo do mínimo do banco (R$ 50)', regra: 1 }];
{ const jf = JOB(['0112000560'], { estado: 'erro', erro: 'sem oferta: …', recusas: REC, foraFicha: ['0112000560'], nFicha: 1 });
  let x = await semOf(jf);
  if (BASE) { T('BASE: o chamado de antes leva as recusas do OUTRO contrato', /TROCA PROMETIDA NÃO SAIU/.test(x.ag) && /parcela abaixo do mínimo/.test(x.ag), x.ag.slice(0, 500)); }
  else {
    const t = (x.M.S.ag.find(s => /TROCA NÃO SAIU — CONTRATO FORA DA CONSULTA/.test(s)) || '');
    T('4.01 chamado diz que o contrato não está na consulta', /o contrato 0112000560 do pedido de troca NÃO aparece na consulta do FullConsig deste cliente \(ela traz 1 contrato\(s\)\)/.test(x.ag), x.ag.slice(0, 600));
    T('4.02 chamado NÃO leva recusa de outro contrato', !/parcela abaixo do mínimo|12 parcelas pagas|TROCA PROMETIDA NÃO SAIU/.test(x.ag), x.ag.slice(0, 600));
    T('4.03 chamado diz que repetir não muda e que é pendência da Stefany', /Repetir o pedido TROCA não muda/.test(x.ag) && /pendência para a Stefany/.test(x.ag), x.ag.slice(0, 600));
    const m923 = (x.ag.match(/TROCA NÃO SAIU — CONTRATO FORA DA CONSULTA[^§]*?Stefany\./) || [''])[0]; T('4.04 o motivo cabe no corte de 400 letras do agente e termina na última frase', m923.length > 100 && m923.length <= 398 && /pendência para a Stefany\.(?!\s*x)/.test(x.ag), m923.length);
    console.log('   (motivo do chamado: ' + m923.length + ' letras)');
    x = await semOf(jf, { B923: '0' }); T('4.05 B923 = 0: chamado de antes', /TROCA PROMETIDA NÃO SAIU/.test(x.ag) && /parcela abaixo do mínimo/.test(x.ag) && !/FORA DA CONSULTA/.test(x.ag), x.ag.slice(0, 400));
    x = await semOf(JOB(['700000554', '0112000560'], { estado: 'erro', erro: 'nenhum banco deu oferta', recusas: REC.concat([{ banco: 'C6', contrato: '999', motivo: 'motivo de contrato que o cliente nem pediu' }]), foraFicha: ['0112000560'], nFicha: 2 }));
    T('4.06 um dentro e um fora: chamado de sempre, com a recusa do contrato pedido e o aviso do que está fora', /TROCA PROMETIDA NÃO SAIU/.test(x.ag) && /parcela abaixo do mínimo/.test(x.ag) && /contrato 0112000560: fora da consulta do FullConsig \(a nuvem não simulou\)/.test(x.ag) && !/nem pediu/.test(x.ag), x.ag.slice(0, 700));
    x = await semOf(JOB(['700000554'], { estado: 'erro', erro: 'nenhum banco deu oferta', recusas: REC }));
    T('4.07 troca comum sem oferta: chamado igual ao de antes', /TROCA PROMETIDA NÃO SAIU: o cliente aceitou a troca \(portabilidade\) e nenhum banco deu oferta — QUALIBANK: saldo até/.test(x.ag) && !/FullConsig/.test(x.ag), x.ag.slice(0, 500));
    x = await semOf(JOB(null, { estado: 'erro', erro: 'nenhum banco deu oferta', recusas: REC }));
    T('4.08 troca sem contrato escolhido: chamado igual ao de antes', /TROCA PROMETIDA NÃO SAIU/.test(x.ag) && /parcela abaixo do mínimo/.test(x.ag) && !/FullConsig/.test(x.ag), x.ag.slice(0, 500));
  } }
try { fs.unlinkSync(TMP); } catch (e) {}
console.log(`teste_b923${BASE ? ' (cópia de ANTES)' : ''}: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
