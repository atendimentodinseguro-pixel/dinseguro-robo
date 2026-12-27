// Teste SEM ENVIO do B867 (plantão do engenheiro 24/12, rodada das 01:53). uso: node --no-warnings nuvem/teste_b867.mjs  (W8SRC=outra cópia). Dados inventados.
// Caso real: FullConsig com margem zerada e nenhum contrato, Multicorban com contratos (B747) → a conta vira SEM MARGEM dentro da simulação.
// (1) esse sem margem chama o agente da nuvem NA HORA (antes: fila do robô do Chrome, que não pega conversa do Zap, e agente só 3 min depois, sem os dados)
// (2) a nuvem guarda a consulta por 24 h e o pedido OFERTA AUMENTO do agente usa essa memória (antes: 'não tenho este cliente na memória')
// (3) a recusa do CONSULTAR CPF (B668) diz o caminho certo quando a consulta está guardada
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2Sim, agFaz };\n';
const troca = (a, b, nome) => { const n = src.length; src = src.replace(a, b); if (src.length === n) throw new Error('não achei ' + nome); };
troca('async function mcFicha(env, cpf, modo, diag) {', 'async function mcFicha(env, cpf, modo, diag) { if (globalThis.__MC !== undefined) return globalThis.__MC; ', 'a mcFicha');
troca('async function aumOfereceP(env, P, base, origem, mg, com, mo863) { try {', 'async function aumOfereceP(env, P, base, origem, mg, com, mo863) { if (globalThis.__AUMP) return globalThis.__AUMP(P, base, origem, mg, com); try {', 'a aumOfereceP');
const tmp = '/tmp/worker_b867_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const G = { agente: [], enviadas: [], notas: [] };   // internet de mentira
globalThis.fetch = async (url, o) => { const u = String(url); const b = String((o && o.body) || '');
  if (/api\.anthropic\.com\/v1\/claude_code\/routines/.test(u)) { G.agente.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
  if (/whatsapp\/message/.test(u)) { G.enviadas.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
  if (/\/comment$/.test(u)) { G.notas.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
  if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
  return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
function mundo(envX) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', ZAP_NUVEM: '1', F2_TODOS: '1', MC_LOGIN: 'x', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste867/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]'); } catch (e) { return []; } };
  const mem = fone => { const r = db.prepare('SELECT v, exp FROM kv WHERE k = ?').get('mem867_' + fone); return r ? Object.assign(JSON.parse(r.v), { exp: r.exp }) : null; };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const fila = () => { try { return JSON.parse(KVM.get('fila') || '{}'); } catch (e) { return {}; } };
  return { env, db, KVM, reg, mem, cnt, fila }; }
const limpa = () => { G.agente = []; G.enviadas = []; G.notas = []; globalThis.__MC = undefined; globalThis.__AUMP = undefined; };
const CPF = '11144477735';   // inventado, só com o dígito verificador certo
const SID = '50e4da12-0000-0000-0000-000000000867', CONV = '0123456789abcdef01238670', CONV2 = '0123456789abcdef01238671';
// ficha do FullConsig de mentira: margem zerada e NENHUM contrato (a regra de quem nunca fez empréstimo daria R$ 567,35)
const ficha = x => Object.assign({ nome: 'FULANO DE TESTE DA SILVA', especie: '41', idade: 69, margem: 0, ddb: '14/10/2012', valorBeneficio: '1621.00', contratos: [], beneficios: 1, situacao: 'ATIVO', cadastro: { nome: 'FULANO DE TESTE DA SILVA', nascimento: '01/01/1957', beneficio: '1234567890' }, conta: null }, x || {});
const xDe = (fone, o) => { const d = []; const x = Object.assign({ cpf: CPF, fone, fEnvio: fone, sid: SID, conv: CONV, nome: 'Fulano', nm: 'Fulano', ag: Date.now(), E: {}, manda: async () => true, teste: 0, fonte: 'informado', L: async s => { d.push(String(s)); } }, o || {}); x.diario = d; return x; };
const MC3 = { 'Margem disponível': 'R$ 0,00', __ctMc: 3, a: 1, b: 2, c: 3, d: 4, e: 5 };   // Multicorban: 3 contratos, margem zero
const temB867 = fs.readFileSync(SRC, 'utf8').includes('B867');

// ---------- (1) sem margem pelo Multicorban → agente na hora ----------
{ limpa(); const F = '5511900008671'; const w = mundo(); globalThis.__MC = MC3; const x = xDe(F);
  const r = await W.f2Sim(w.env, x, ficha());
  T('A01 a nuvem assume o caso (não devolve para a fila do robô)', r === true, r);
  T('A02 o agente da nuvem é chamado 1 vez, na hora', G.agente.length === 1, G.agente.length);
  const tx = String(G.agente[0] || ''); const mot = (tx.match(/motivo: NUVEM: ([^\\]*)/) || [])[1] || ''; const nota = (() => { try { return String(JSON.parse(G.notas[0] || '{}').text || ''); } catch (e) { return ''; } })();
  T('A03 o chamado diz o que a nuvem viu nos dois sistemas', /CASO DE DECIS[ÃA]O — SEM MARGEM \(B867\): FullConsig R\$ 0,00 sem contrato × Multicorban R\$ 0,00 com 3 contrato\(s\)/.test(tx) && /A nuvem N[ÃA]O respondeu o cliente; N[ÃA]O vai ao rob[ôo]/.test(tx), tx.slice(0, 900));
  T('A04 a nota da conversa traz os dados da consulta (espécie, idade, benefício, DDB)', /esp[ée]cie 41, 69 anos, benef[íi]cio R\$ 1\.621,00, DDB 14\/10\/2012/.test(nota) && /FullConsig mostra margem de R\$ 0,00 e nenhum contrato; o Multicorban mostra 3 contrato\(s\) e margem de R\$ 0,00/.test(nota), nota);
  T('A05 o chamado traz a conta do aumento e o pedido certo', /Aumento: ENTRA \(QUALIBANK, parcela ~R\$ \d+,\d\d\) → peça OFERTA AUMENTO/.test(tx) && /a nuvem guardou esta consulta por 24 h; o pedido funciona/.test(nota) && /Aumento de sal[áa]rio: ENTRA pela conta \(QUALIBANK, parcela estimada R\$ \d+,\d\d\) → peça OFERTA AUMENTO/.test(nota), { tx: tx.slice(0, 700), nota });
  T('A06 o chamado manda conferir pelo extrato e NÃO repetir CONSULTAR CPF nem ROBO — e cabe INTEIRO no corte de 400 letras', /conferir pelo extrato de empr[ée]stimo de hoje\. N[ÃA]O peça CONSULTAR CPF nem ROBO\. Dados na nota ☁️ NUVEM\./.test(tx) && mot.length > 200, { n: mot.length, tx: tx.slice(0, 700) });
  T('A07 chamado e nota não têm linha de pedido que a nuvem leria como ordem; a nota cabe nas 900 letras', !/PEDIDO\s+[ÀA]\s+NUVEM\s*:/i.test(tx + nota) && nota.length < 900 && /a consulta já foi feita\.$/.test(nota), { n: nota.length, nota });
  T('A08 nada foi enviado ao cliente', G.enviadas.length === 0, G.enviadas);
  T('A09 nada entrou na fila do robô', !((w.fila().ordens || []).length), w.fila());
  const M = w.mem(F);
  T('A10 a consulta fica guardada (CPF, ficha, espécie, idade, marca de sem margem)', !!M && M.cpf === CPF && M.semMargem === 1 && String(M.esp) === '41' && +M.idade === 69 && !!M.ficha && M.conv === CONV && M.sid === SID, M);
  T('A11 a guarda vale 24 h', !!M && M.exp - Date.now() > 23.9 * 3600000 && M.exp - Date.now() <= 24 * 3600000, M && M.exp - Date.now());
  T('A12 registro e contador', w.reg('f2').some(l => /8671 B867: sem margem depois do Multicorban \(FullConsig R\$ 0,00 sem contrato × Multicorban R\$ 0,00 com 3 contrato\(s\)\) → agente da nuvem na hora/.test(l)) && w.cnt('b867_agente') === 1, w.reg('f2'));
  T('A13 a conversa fica marcada como consultada (não repete a consulta sozinha)', x.E.ordem === x.ag && x.E.cpf === '***' + CPF.slice(-5), x.E);
  T('A14 nenhum pedido de simulação foi gravado (tabela f2 vazia)', !w.db.prepare('SELECT fone FROM f2').get());
  T('A15 a nota interna da conversa sai 1 vez, com a marca da nuvem', G.notas.length === 1 && /^☁️ NUVEM \d\d:\d\d — SEM MARGEM para empr[ée]stimo novo \(B867\)/.test(nota), G.notas);
  // (2) o agente pede OFERTA AUMENTO → usa a consulta guardada
  const rec = []; globalThis.__AUMP = async (P, base, origem, mg, com) => { rec.push({ P, base, origem, com }); return true; };
  G.agente = [];
  await W.agFaz(w.env, F, CONV2, 'OFERTA AUMENTO');
  T('B01 OFERTA AUMENTO sem pedido aberto → a oferta é montada com a consulta guardada', rec.length === 1 && rec[0].P && rec[0].P.cpf === CPF && rec[0].P.semMargem === 1 && rec[0].origem === 'pedido do agente (B676)', rec);
  T('B02 a oferta sai como SEM margem (texto de sempre do sem margem), na conversa de agora', rec.length === 1 && rec[0].com === false && rec[0].P.conv === CONV2 && rec[0].P.sid === SID, rec);
  T('B03 registro e contador da memória', w.reg('f2').some(l => /8671 B867: OFERTA AUMENTO pedida sem pedido aberto → uso a consulta guardada/.test(l)) && w.reg('f2').some(l => /B676 OFERTA DO AUMENTO enviada a pedido do agente/.test(l)) && w.cnt('b867_mem') === 1, w.reg('f2'));
  T('B04 a memória NÃO vira pedido de simulação (tabela f2 continua vazia)', !w.db.prepare('SELECT fone FROM f2').get());
  // (3) CONSULTAR CPF do mesmo CPF logo depois → recusa com o caminho certo
  await w.env.KV.put('est:' + F, JSON.stringify({ ordem: Date.now() - 5 * 60000, cpf: '***' + CPF.slice(-5) }));
  await W.agFaz(w.env, F, CONV2, 'CONSULTAR CPF ' + CPF);
  const l3 = w.reg('f2').filter(l => /agente pediu "CONSULTAR CPF/.test(l)).pop() || '';
  T('C01 CONSULTAR CPF com a consulta guardada → recusa diz OFERTA AUMENTO ou extrato, e não ROBO', /a nuvem NÃO fez/.test(l3) && /SEM MARGEM pelo Multicorban/.test(l3) && /peça OFERTA AUMENTO ou o extrato de empr[ée]stimo de hoje/.test(l3) && !/pedir ROBO/.test(l3), l3); }

// ---------- chave de desligar ----------
{ limpa(); const F = '5511900008672'; const w = mundo({ B867: '0' }); globalThis.__MC = MC3; const x = xDe(F);
  const r = await W.f2Sim(w.env, x, ficha());
  T('D01 B867 = 0 → como antes: devolve para a fila do robô (false)', r === false, r);
  T('D02 B867 = 0 → registro antigo "Chrome · sem margem", sem agente e sem memória', w.reg('f2').some(l => /8672 Chrome · sem margem/.test(l)) && G.agente.length === 0 && !w.mem(F) && w.cnt('b867_agente') === 0, { f2: w.reg('f2'), ag: G.agente.length });
  // memória posta à mão + chave desligada → OFERTA AUMENTO recusa como antes
  w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('mem867_' + F, JSON.stringify({ cpf: CPF, mem867: Date.now(), semMargem: 1, fone: F }), Date.now() + 3600000);
  const rec = []; globalThis.__AUMP = async P => { rec.push(P); return true; };
  await W.agFaz(w.env, F, CONV, 'OFERTA AUMENTO');
  T('D03 B867 = 0 → OFERTA AUMENTO sem pedido aberto é recusada como antes', rec.length === 0 && w.reg('f2').some(l => /não tenho este cliente na memória/.test(l)), w.reg('f2'));
  await w.env.KV.put('est:' + F, JSON.stringify({ ordem: Date.now() - 5 * 60000, cpf: '***' + CPF.slice(-5) }));
  await W.agFaz(w.env, F, CONV, 'CONSULTAR CPF ' + CPF);
  T('D04 B867 = 0 → CONSULTAR CPF recusado com o texto de antes', w.reg('f2').some(l => /agente pediu "CONSULTAR CPF/.test(l) && /pedir ROBO dizendo o que falta/.test(l)), w.reg('f2')); }

// ---------- o que NÃO muda ----------
{ limpa(); const F = '5511900008673'; const w = mundo(); const rec = []; globalThis.__AUMP = async P => { rec.push(P); return true; };
  await W.agFaz(w.env, F, CONV, 'OFERTA AUMENTO');
  T('E01 sem consulta guardada → OFERTA AUMENTO recusada como antes', rec.length === 0 && w.reg('f2').some(l => /não tenho este cliente na memória \(sem CPF consultado pela nuvem\)/.test(l)) && w.cnt('b867_mem') === 0, w.reg('f2'));
  // guarda vencida não vale
  w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('mem867_' + F, JSON.stringify({ cpf: CPF, mem867: Date.now() - 25 * 3600000, semMargem: 1, fone: F }), Date.now() - 1000);
  await W.agFaz(w.env, F, CONV, 'OFERTA AUMENTO');
  T('E02 consulta guardada há mais de 24 h não vale', rec.length === 0 && w.cnt('b867_mem') === 0, rec);
  // CONSULTAR CPF sem guarda → texto de antes
  await w.env.KV.put('est:' + F, JSON.stringify({ ordem: Date.now() - 5 * 60000, cpf: '***' + CPF.slice(-5) }));
  await W.agFaz(w.env, F, CONV, 'CONSULTAR CPF ' + CPF);
  T('E03 CONSULTAR CPF sem consulta guardada → recusa de antes (pedir ROBO)', w.reg('f2').some(l => /agente pediu "CONSULTAR CPF/.test(l) && /pedir ROBO dizendo o que falta/.test(l)), w.reg('f2'));
  // consulta guardada de OUTRO CPF do mesmo telefone não muda a recusa
  const CPF2 = '52998224725'; w.db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('mem867_' + F, JSON.stringify({ cpf: CPF, mem867: Date.now(), semMargem: 1, fone: F }), Date.now() + 3600000);
  await w.env.KV.put('est:' + F, JSON.stringify({ ordem: Date.now() - 5 * 60000, cpf: '***' + CPF2.slice(-5) })); const n0 = w.reg('f2').length;
  await W.agFaz(w.env, F, CONV, 'CONSULTAR CPF ' + CPF2);
  T('E04 consulta guardada de OUTRO CPF → a recusa do CONSULTAR CPF é a de antes', w.reg('f2').slice(n0).some(l => /agente pediu "CONSULTAR CPF/.test(l) && /pedir ROBO dizendo o que falta/.test(l)) && !w.reg('f2').slice(n0).some(l => /SEM MARGEM pelo Multicorban/.test(l)), w.reg('f2').slice(n0)); }
{ limpa(); const F = '5511900008674'; const w = mundo(); globalThis.__MC = MC3; const x = xDe(F);
  const r = await W.f2Sim(w.env, x, ficha({ margem: 431.04 }));   // FullConsig COM margem × Multicorban zerado com contratos = caso da B812
  const tx = String(G.agente[0] || '');
  T('F01 margem de verdade no FullConsig × Multicorban menor continua sendo o caso da B812 (não o B867)', r === true && G.agente.length === 1 && /MARGEM N[ÃA]O CONFIRMADA \(B812\)/.test(tx) && !/B867/.test(tx) && !(w.mem(F) || {}).semMargem && w.cnt('b867_agente') === 0, tx.slice(0, 400)); }   // B1020: a B812 também guarda a consulta, sem a marca de sem margem
{ limpa(); const F = '5511900008675'; const w = mundo(); globalThis.__MC = MC3; const x = xDe(F, { sid: 'bm:ABCDEFGHIJKLMNOPQRST' });
  const r = await W.f2Sim(w.env, x, ficha());
  T('F02 conversa do Botmaker: fica como antes (fila do robô)', r === false && G.agente.length === 0 && !w.mem(F), { r, ag: G.agente.length }); }
{ limpa(); const F = '5511900008676'; const w = mundo({ ZAP_NUVEM: '0' }); globalThis.__MC = MC3; const x = xDe(F);
  const r = await W.f2Sim(w.env, x, ficha());
  T('F03 Zap que não é da nuvem: fica como antes (fila do robô)', r === false && G.agente.length === 0 && !w.mem(F), { r, ag: G.agente.length }); }
{ limpa(); const F = '5511900008677'; const w = mundo({ AG_URL: '', AG_TOKEN: '' }); globalThis.__MC = MC3; const x = xDe(F);
  const r = await W.f2Sim(w.env, x, ficha());
  T('F04 sem agente por API: fica como antes (fila do robô)', r === false && !w.mem(F), { r }); }
{ limpa(); const F = '5511900008678'; const w = mundo(); globalThis.__MC = MC3; const x = xDe(F);
  const r = await W.f2Sim(w.env, x, ficha({ especie: '32', idade: 50 }));   // invalidez abaixo de 60 anos: fora do aumento
  const tx = String(G.agente[0] || '');
  const nota = (() => { try { return String(JSON.parse(G.notas[0] || '{}').text || ''); } catch (e) { return ''; } })();
  T('G01 fora da régua do aumento → chamado e nota dizem o motivo e NÃO mandam pedir a oferta; o chamado continua inteiro', r === true && /Aumento: n[ãa]o entra \(invalidez abaixo de 60 anos: n[ãa]o faz aumento\)\. Troca\/renova[çc][ãa]o: conferir pelo extrato de empr[ée]stimo de hoje\. N[ÃA]O peça CONSULTAR CPF nem ROBO\. Dados na nota ☁️ NUVEM\./.test(tx) && !/peça OFERTA AUMENTO/.test(tx + nota) && /Aumento de sal[áa]rio: n[ãa]o entra \(invalidez abaixo de 60 anos/.test(nota), { tx: tx.slice(0, 700), nota }); }
{ limpa(); const F = '5511900008679'; const w = mundo(); globalThis.__MC = { 'Margem disponível': 'R$ 1.234,56', __ctMc: 12, a: 1, b: 2, c: 3, d: 4, e: 5 }; const x = xDe(F);
  const r = await W.f2Sim(w.env, x, ficha({ margem: 20.5, valorBeneficio: '1500.00', especie: '21' }));   // pior caso de tamanho: valores grandes e motivo comprido do aumento (pensão abaixo do mínimo sem base)
  const tx = String(G.agente[0] || '');
  T('G02 pior caso de tamanho: o chamado ainda termina inteiro (não é cortado nas 400 letras)', r === true && /N[ÃA]O peça CONSULTAR CPF nem ROBO\. Dados na nota ☁️ NUVEM\./.test(tx) && /Aumento: n[ãa]o entra \(/.test(tx), tx.slice(0, 700)); }
{ limpa(); const F = '5511900008680'; const w = mundo(); globalThis.__MC = MC3; const x = xDe(F);
  const r = await W.f2Sim(w.env, x, ficha({ situacao: 'CESSADO' }));
  T('F05 outro motivo de não simular (benefício cessado) NÃO entra no B867: segue o caminho de antes', r === false && w.reg('f2').some(l => /8680 Chrome · benef[íi]cio CESSADO/.test(l)) && !w.mem(F) && w.cnt('b867_agente') === 0 && !G.agente.some(t => /B867/.test(t)), { r, f2: w.reg('f2') }); }
{ limpa(); const F = '5511900008681'; const w = mundo(); globalThis.__MC = MC3; const x = xDe(F);
  const r = await W.f2Sim(w.env, x, ficha({ contratos: [{ banco: 'BANCO DE TESTE', parcela: 100, inicio: '01/2024' }] }));
  T('F06 FullConsig COM contratos na lista NÃO entra no B867 (esse é o sem margem de sempre, que a consulta resolve sozinha)', r === false && !w.mem(F) && w.cnt('b867_agente') === 0 && !G.agente.some(t => /B867/.test(t)), { r, f2: w.reg('f2') }); }
T('H01 os pontos de encaixe estão no código', temB867 && /if \(!c\.ok && c\.m === 'sem margem' && b867On\(env\) && f2SemChrome\(env\)/.test(fs.readFileSync(SRC, 'utf8')));
console.log('teste_b867: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
