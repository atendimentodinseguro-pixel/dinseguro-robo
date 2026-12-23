// Teste do B845 — documento no Quali: a 1ª falha de TELA do robô não vira aviso à Stefany antes da nova tentativa
// (que a nuvem já fazia sozinha em 10 min), e a ordem que está na FILA do robô não conta os 8 min como falha.
// uso: TZ=UTC node --no-warnings nuvem/teste_b845.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: telefones, números de proposta e textos inventados. No fim, planta defeitos no código e confere que o teste pega.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let nMod = 0; const carrega = async src => { const arq = '/tmp/worker_b845_teste_' + (nMod++) + '.mjs'; fs.writeFileSync(arq, src.replace('export default {', 'const WORKER845 = {') + '\nexport { docVarre, docRes, docLe, docPoe };\n'); return await import(arq); };
const MIN = 60000, FONE = '5511900000845', CONV = 'aaaaaaaaaaaaaaaaaaaa0845', NUM = 'QUA0000000845', NUM2 = 'QUA0000000846', NC6 = '900000845';
const TELA = 'a tela aberta não é a do contrato ' + NUM + ' — não mexi (tela: contrato aberto; nºs: NOVO QUA0000000111, NOVO QUA0000000222)';

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async (url) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    // New Corban: a proposta segue PENDENTE (o banco ainda pede o documento)
    if (/newcorban/.test(u)) { const n = (u.match(/search=([A-Z0-9]+)/) || [])[1] || NUM; if (/\/proposals\/\d+/.test(u)) return R({ data: { id: 1, stage: 'in_progress', bank_reference: { proposal_number: n, bank_status: 'PENDENTE', bank_status_description: '88' } } }); return R({ data: [{ id: 1, stage: 'in_progress', bank_reference: { proposal_number: n, bank_status: 'PENDENTE' } }], meta: {} }); }
    return R({ ok: true }); };
  if (o.central !== false) db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('batida_viva', ?, ?)").run(String(AGORA), AGORA + 864e5);
  if (o.viva) for (const [b, min] of Object.entries(o.viva)) db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('doc845_' + b, String(AGORA - min * MIN), AGORA - min * MIN + 3600000);
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v;
  const fila = () => { try { return JSON.parse(kv('doc_pend') || '[]'); } catch (e) { return []; } };
  const poeFila = L => db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), AGORA + 7 * 864e5);
  const logs = () => { let t = ''; for (const [k, v] of KVM) if (/^log:/.test(k)) t += v; return t; };
  return { env, cnt, kv, fila, poeFila, logs };
}
// ordem de anexar que está com o robô há `min` minutos
const ordem = (min, extra = {}) => Object.assign({ id: NUM, t: AGORA - min * MIN, t0: AGORA - min * MIN, n: 0, tAv: 0, canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', banco: 'Quali', num: NUM, tx: 'anexar no Quali o documento na proposta ' + NUM, arqs: [{ u: 'https://s3.zapresponder.com.br/uploads/teste/a.jpg', mime: 'image/jpeg', c: 'zr' }], rb: 1, rbT: 1, oid: NUM + '_o1', ens: 0 }, extra);
const avisou = M => /ANEXAR DOCUMENTO [^\n]*avisei a Stefany/.test(M.logs());

async function roda(W, dizer) { let ok = 0; const ruins = []; const T = (n, c, i) => { if (c) ok++; else { ruins.push(n); if (dizer) console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
  const um = (M, n) => M.fila().find(x => x.num === (n || NUM));

  // ---------- 1. 1ª falha de TELA no Quali: aviso guardado até a nova tentativa ----------
  { const M = mundo(); M.poeFila([ordem(2)]); const m = await W.docRes(M.env, [{ id: NUM + '_o1', r: 'erro', d: TELA }]); const it = um(M);
    T('1ª falha de tela: registrada, SEM aviso à Stefany', m === 1 && it && it.rb === 3 && !(+it.n > 0) && !avisou(M), [m, it]);
    T('…com a marca, a hora da falha e o contador', it && +it.b845 > 0 && +it.tF > 0 && M.cnt('b845_segurou') === 1, it);
    T('…o registro diz que vem nova tentativa (e não "aviso à Stefany")', /NÃO conseguiu anexar[^\n]*nova tentativa em 10 min antes de avisar a Stefany \(B845\)/.test(M.logs()) && !/→ aviso à Stefany/.test(M.logs()), M.logs().slice(-500));
    T('…o agente ainda não é chamado (só na 2ª falha, como antes)', it && !it.agF, it);
    await W.docVarre(M.env); await W.docVarre(M.env); T('…e a marca não se repete nas voltas seguintes', M.cnt('b845_segurou') === 1 && !avisou(M) && !(+um(M).n > 0), um(M)); }
  { const M = mundo({ env: { B845: '0' } }); M.poeFila([ordem(2)]); await W.docRes(M.env, [{ id: NUM + '_o1', r: 'erro', d: TELA }]); const it = um(M);
    T('B845 = 0: como antes — aviso na 1ª falha', it && it.rb === 3 && it.n === 1 && avisou(M) && /→ aviso à Stefany/.test(M.logs()) && !it.b845 && M.cnt('b845_segurou') === 0, [it, M.logs().slice(-300)]); }
  { const M = mundo({ env: { B845_N: '0' } }); M.poeFila([ordem(2)]); await W.docRes(M.env, [{ id: NUM + '_o1', r: 'erro', d: TELA }]); const it = um(M);
    T('B845_N = 0: não segura nenhuma', it && it.n === 1 && avisou(M), it); }

  // ---------- 2. dez minutos depois: a nuvem manda o robô de novo ----------
  { const M = mundo(); M.poeFila([ordem(15, { rb: 3, rbD: TELA, tF: AGORA - 11 * MIN, b845: AGORA - 11 * MIN })]); await W.docVarre(M.env); const it = um(M);
    T('10 min depois: NOVA TENTATIVA do robô, ainda sem aviso', it && it.rb === 1 && it.rbR === 1 && it.oid !== NUM + '_o1' && !(+it.n > 0) && !avisou(M) && /NOVA TENTATIVA do robô \(1ª\)/.test(M.logs()), [it, M.logs().slice(-300)]); }
  { const M = mundo(); M.poeFila([ordem(9, { rb: 3, rbD: TELA, tF: AGORA - 5 * MIN, b845: AGORA - 5 * MIN })]); await W.docVarre(M.env); const it = um(M);
    T('antes dos 10 min: continua guardado, sem aviso e sem ordem nova', it && it.rb === 3 && !(+it.n > 0) && !it.rbR && !avisou(M), it); }

  // ---------- 3. a nova tentativa resolve: ninguém é avisado ----------
  { const M = mundo(); M.poeFila([ordem(3, { rbR: 1, rbD0: TELA.slice(0, 120), b845: AGORA - 14 * MIN, oid: NUM + '_o2' })]); await W.docRes(M.env, [{ id: NUM + '_o2', r: 'ok', d: 'anexado no Quali: Frente e Verso' }]); const it = um(M);
    T('nova tentativa deu certo: anexado, sem aviso, contador b845_poupou', it && it.rb === 2 && !(+it.n > 0) && !avisou(M) && M.cnt('b845_poupou') === 1, [it, M.cnt('b845_poupou')]); }
  { const M = mundo(); M.poeFila([ordem(3, { oid: NUM + '_o2' })]); await W.docRes(M.env, [{ id: NUM + '_o2', r: 'ok', d: 'anexado no Quali: Frente e Verso' }]);
    T('anexo que deu certo de primeira não conta como poupado', M.cnt('b845_poupou') === 0 && um(M).rb === 2, um(M)); }

  // ---------- 4. a nova tentativa falha de novo: aviso e agente, como sempre ----------
  { const M = mundo(); M.poeFila([ordem(3, { rbR: 1, rbD0: TELA.slice(0, 120), b845: AGORA - 14 * MIN, oid: NUM + '_o2' })]); await W.docRes(M.env, [{ id: NUM + '_o2', r: 'erro', d: TELA }]); const it = um(M);
    T('2ª falha: aviso à Stefany sai', it && it.rb === 3 && it.n === 1 && avisou(M) && /→ aviso à Stefany/.test(M.logs()), [it, M.logs().slice(-300)]);
    T('…e o agente é chamado', it && +it.agF > 0 && /robô falhou → AGENTE chamado/.test(M.logs()), it); }
  { const M = mundo({ env: { B845_N: '2' } }); M.poeFila([ordem(3, { rbR: 1, rbD0: TELA.slice(0, 120), b845: AGORA - 14 * MIN, oid: NUM + '_o2' })]); await W.docRes(M.env, [{ id: NUM + '_o2', r: 'erro', d: TELA }]); const it = um(M);
    T('B845_N = 2: segura também a 2ª falha (o agente é chamado, a Stefany ainda não)', it && it.rb === 3 && !(+it.n > 0) && !avisou(M) && +it.agF > 0, it); }

  // ---------- 5. o que NÃO é segurado ----------
  { const M = mundo(); M.poeFila([ordem(2)]); await W.docRes(M.env, [{ id: NUM + '_o1', r: 'erro', d: 'o campo de arquivo de Frente não apareceu' }]); const it = um(M);
    T('outro motivo (não é estado da tela): aviso na 1ª falha, como antes', it && it.n === 1 && avisou(M) && !it.b845, it); }
  { const M = mundo(); M.poeFila([ordem(2, { id: NC6, num: NC6, banco: 'C6', oid: NC6 + '_o1', tx: 'anexar no C6' })]); await W.docRes(M.env, [{ id: NC6 + '_o1', r: 'erro', d: TELA }]); const it = um(M, NC6);
    T('C6: nada muda (aviso na 1ª falha)', it && it.rb === 3 && it.n === 1 && avisou(M) && !it.b845, it); }
  { const M = mundo(); M.poeFila([ordem(60, { rb: 3, rbD: TELA, tF: AGORA - 2 * MIN, n: 1, tAv: AGORA - 40 * MIN, rbR: 0 })]); await W.docVarre(M.env); const it = um(M);
    T('pedido que já teve aviso: segue o caminho de sempre (2º aviso no prazo dele)', it && it.n === 2 && !it.b845 && M.cnt('b845_segurou') === 0, it); }
  { const M = mundo({ env: { DOC_FORTE: '0' } }); M.poeFila([ordem(2)]); await W.docRes(M.env, [{ id: NUM + '_o1', r: 'erro', d: TELA }]); const it = um(M);
    T('sem a nova tentativa automática (DOC_FORTE = 0): não segura', it && it.n === 1 && avisou(M), it); }
  { const M = mundo(); M.poeFila([ordem(2, { arqs: [] })]); await W.docRes(M.env, [{ id: NUM + '_o1', r: 'erro', d: TELA }]); const it = um(M);
    T('sem arquivo guardado (não há o que tentar de novo): não segura', it && it.n === 1 && !it.b845, it); }

  // ---------- 6. ordem na fila do robô: os 8 min não contam como falha ----------
  { const M = mundo({ viva: { Quali: 3 } }); M.poeFila([ordem(9)]); await W.docVarre(M.env); const it = um(M);
    T('9 min sem resposta, a aba do Quali respondeu outra ordem há 3 min: ESPERA, sem falha e sem aviso', it && it.rb === 1 && +it.b845f > 0 && !it.rbD && !avisou(M) && M.cnt('b845_fila') === 1 && /está na fila do robô\) → espero até 20 min/.test(M.logs()), [it, M.logs().slice(-300)]);
    await W.docVarre(M.env); T('…e o registro não se repete', M.cnt('b845_fila') === 1 && um(M).rb === 1, um(M)); }
  { const M = mundo({ viva: { Quali: 9 } }); M.poeFila([ordem(9)]); await W.docVarre(M.env); const it = um(M);
    T('a aba não responde nada há 9 min: falha aos 8 min, como antes', it && it.rb === 3 && /não fez em 8 min/.test(String(it.rbD)) && it.n === 1 && avisou(M) && !it.b845f, it); }
  { const M = mundo(); M.poeFila([ordem(9)]); await W.docVarre(M.env); const it = um(M);
    T('a aba nunca respondeu: falha aos 8 min, como antes', it && it.rb === 3 && it.n === 1 && avisou(M), it); }
  { const M = mundo({ viva: { Quali: 1 } }); M.poeFila([ordem(21)]); await W.docVarre(M.env); const it = um(M);
    T('passou de 20 min: falha mesmo com a aba respondendo', it && it.rb === 3 && /não fez em 8 min/.test(String(it.rbD)) && it.n === 1, it); }
  { const M = mundo({ viva: { C6: 1 } }); M.poeFila([ordem(9)]); await W.docVarre(M.env); const it = um(M);
    T('resposta de OUTRO banco não vale para a ordem do Quali', it && it.rb === 3 && it.n === 1, it); }
  { const M = mundo({ viva: { Quali: 1 } }); M.poeFila([ordem(9, { id: NC6, num: NC6, banco: 'C6', oid: NC6 + '_o1', tx: 'anexar no C6' })]); await W.docVarre(M.env); const it = um(M, NC6);
    T('…nem a do Quali para a ordem do C6', it && it.rb === 3 && /não fez em 8 min \(aba do C6/.test(String(it.rbD)) && !it.b845f, it); }
  { const M = mundo({ viva: { C6: 2 } }); M.poeFila([ordem(9, { id: NC6, num: NC6, banco: 'C6', oid: NC6 + '_o1', tx: 'anexar no C6' })]); await W.docVarre(M.env); const it = um(M, NC6);
    T('C6 com a aba do C6 respondendo: também espera na fila', it && it.rb === 1 && +it.b845f > 0 && M.cnt('b845_fila') === 1, it); }
  { const M = mundo({ viva: { Quali: 3 }, env: { B845: '0' } }); M.poeFila([ordem(9)]); await W.docVarre(M.env); const it = um(M);
    T('B845 = 0: falha aos 8 min mesmo com a aba respondendo', it && it.rb === 3 && it.n === 1 && M.cnt('b845_fila') === 0, it); }
  { const M = mundo({ viva: { Quali: 3 } }); M.poeFila([ordem(5)]); await W.docVarre(M.env); const it = um(M);
    T('dentro dos 8 min nada muda', it && it.rb === 1 && !it.b845f && M.cnt('b845_fila') === 0, it); }

  // ---------- 7. a resposta do robô marca que a aba do banco está viva ----------
  { const M = mundo(); M.poeFila([ordem(2)]); await W.docRes(M.env, [{ id: NUM + '_o1', r: 'ok', d: 'anexado no Quali: Frente e Verso' }]);
    T('resposta de ANEXO marca a aba do Quali viva', String(M.kv('doc845_Quali')) === String(AGORA) && !M.kv('doc845_C6'), M.kv('doc845_Quali')); }
  { const M = mundo(); M.poeFila([ordem(2)]); await W.docRes(M.env, [{ id: NUM + '_o1', r: 'erro', d: TELA }]);
    T('resposta de ERRO também marca (a aba respondeu)', String(M.kv('doc845_Quali')) === String(AGORA)); }
  { const M = mundo(); M.poeFila([ordem(40, { rb: 2, tRb: AGORA - 20 * MIN, rbD: 'anexado no Quali: Frente e Verso', ver: 1, tVer: AGORA - 3 * MIN, void: NUM + '_v1' })]); await W.docRes(M.env, [{ id: NUM + '_v1', r: 'ok', d: 'conferido: status no banco: Em averbação' }]);
    T('resposta de CONFERÊNCIA também marca', String(M.kv('doc845_Quali')) === String(AGORA)); }
  { const M = mundo({ env: { B845: '0' } }); M.poeFila([ordem(2)]); await W.docRes(M.env, [{ id: NUM + '_o1', r: 'ok', d: 'anexado no Quali: Frente e Verso' }]);
    T('B845 = 0: não marca nada', !M.kv('doc845_Quali')); }
  { const M = mundo(); M.poeFila([ordem(2)]); await W.docRes(M.env, [{ id: 'QUA0000000999_outra', r: 'ok', d: 'anexado' }]);
    T('resposta de ordem que não existe não marca', !M.kv('doc845_Quali')); }

  // ---------- 8. o caso de 23/12 inteiro: 2 ordens, a 2ª atrás da 1ª ----------
  { const M = mundo(); M.poeFila([ordem(9), ordem(12, { id: NUM2, num: NUM2, oid: NUM2 + '_o1', rb: 2, tRb: AGORA - 30 * MIN, rbD: 'anexado no Quali: Frente e Verso', ver: 1, tVer: AGORA - 9 * MIN, void: NUM2 + '_v1' })]);
    await W.docRes(M.env, [{ id: NUM2 + '_v1', r: 'erro', d: 'a tela aberta não é a do contrato — não mexi' }]); let it = um(M);
    T('a conferência da outra proposta respondeu agora → a ordem de 9 min espera na fila', it && it.rb === 1 && +it.b845f > 0 && !(+it.n > 0) && !new RegExp('ANEXAR DOCUMENTO Quali ' + NUM + ' ').test(M.logs()), it);
    await W.docRes(M.env, [{ id: NUM + '_o1', r: 'erro', d: TELA }]); it = um(M);
    T('…a resposta chega com falha de tela → guardada para a nova tentativa, ainda sem aviso', it && it.rb === 3 && !(+it.n > 0) && +it.b845 > 0 && !new RegExp('ANEXAR DOCUMENTO Quali ' + NUM + ' ').test(M.logs()), it); }
  return { ok, ruins }; }

const W0 = await carrega(SRC); const R0 = await roda(W0, true);
// ---------- 0. o código mudou e tem chave ----------
let extra = 0, er = R0.ruins.length; const T0 = (n, c) => { if (c) extra++; else { er++; console.log('ERRO:', n); } };
T0('chave B845 no código', SRC.includes("const b845On = env => String((env && env.B845) || '1') !== '0';"));
T0('só o Quali e só estado da tela', SRC.includes("it.banco === 'Quali'") && SRC.includes('const DOC_TELA845 = /a tela aberta n[ãa]o [ée] a do contrato|ainda estava carregando|vers[ãa]o nova do sistema/i;'));
T0('nenhum texto para cliente no B845', !/zrEnvia\([^)]*845|waManda[^;]*845/.test(SRC));
// ---------- 9. defeitos plantados: o teste tem de pegar cada um ----------
const PL = [
  ['segurar também quem já foi avisado', "it.banco === 'Quali' && !(+it.n > 0) && (+it.rbR || 0) <", "it.banco === 'Quali' && (+it.rbR || 0) <"],
  ['segurar em qualquer banco', "it.rb === 3 && it.banco === 'Quali' && !(+it.n > 0)", "it.rb === 3 && !(+it.n > 0)"],
  ['segurar por qualquer motivo', "DOC_TELA845.test(String(it.rbD || '')) && docRoboOn(env, it)", "docRoboOn(env, it)"],
  ['segurar também a 2ª falha', "env.B845_N === undefined ? 1 : +env.B845_N || 0", "env.B845_N === undefined ? 2 : +env.B845_N || 0"],
  ['não segurar nada', "if (forte && doc845Segura(env, it) && ag - (+it.tF || ag) < 25 * 60000) {", "if (false) {"],
  ['chave que não desliga', "const b845On = env => String((env && env.B845) || '1') !== '0';", "const b845On = env => true;"],
  ['fila sem limite de tempo', "ag - (+it.t || 0) < Math.round(2.5 * RB) && (await doc845Viva(env, it.banco, ag, RB))", "(await doc845Viva(env, it.banco, ag, RB))"],
  ['fila sem olhar se a aba respondeu', "ag - (+it.t || 0) < Math.round(2.5 * RB) && (await doc845Viva(env, it.banco, ag, RB))", "ag - (+it.t || 0) < Math.round(2.5 * RB)"],
  ['aba viva para sempre', "ag - (+r.v || 0) >= 0 && ag - (+r.v || 0) < ms", "ag - (+r.v || 0) >= 0"],
  ['aba viva de qualquer banco', "bind('doc845_' + String(banco), ag).first()", "bind('doc845_Quali', ag).first()"],
  ['não marcar a resposta do anexo', "if (!it || it.rb === 2) continue; await doc845Marca(env, it.banco, ag);", "if (!it || it.rb === 2) continue;"],
  ['não marcar a resposta da conferência', "m++; await doc845Marca(env, iv.banco, ag);", "m++;"],
  ['registro dizendo aviso que não saiu', "(doc845Segura(env, it) ? ' → nova tentativa em 10 min antes de avisar a Stefany (B845)' : ' → aviso à Stefany')", "' → aviso à Stefany'"],
  ['contar poupado sem ter segurado', "if (it.b845 && !(+it.n > 0)) { try { await cntMais(env, 'b845_poupou')", "if (!(+it.n > 0)) { try { await cntMais(env, 'b845_poupou')"],
];
let pegos = 0; for (const [nome, de, para] of PL) { if (SRC.split(de).length !== 2) { er++; console.log('ERRO: defeito "' + nome + '" não pôde ser plantado (trecho aparece ' + (SRC.split(de).length - 1) + ' vez(es))'); continue; } const Rm = await roda(await carrega(SRC.replace(de, () => para)), false); if (Rm.ruins.length) pegos++; else { er++; console.log('ERRO: defeito plantado NÃO foi pego:', nome); } }
console.log('teste_b845: ' + (R0.ok + extra) + ' certos · ' + er + ' errados · ' + pegos + ' de ' + PL.length + ' defeitos plantados pegos');
for (let i = 0; i < nMod; i++) { try { fs.unlinkSync('/tmp/worker_b845_teste_' + i + '.mjs'); } catch (e) {} }
process.exit(er ? 1 : 0);
