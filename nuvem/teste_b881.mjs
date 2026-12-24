// Teste da B881 (plantão 24/12, rodada das 06:53): a "reserva" do KV (kvPut1438/kvGet1438) preferia por 6 h a cópia
// na MEMÓRIA de uma instância ao D1 e ao KV — outra instância gravava por cima e a primeira, depois, escrevia a partir
// da cópia velha (o registro log:f2 perdeu 42 min em 24/12: de 06:12 a 06:54).
// uso: TZ=UTC node --no-warnings nuvem/teste_b881.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado DUAS vezes = duas instâncias, cada uma com a sua memória)
// com KV e banco de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 9, 12, 0);   // 06:12 em Brasília
let AGORA = T0; const MIN = 60000, SEG = 1000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER881 = {') + '\nexport { kvGet1438, kvPut1438, kvDel1438, MEM1438, log };\n';
let NI = 0; const instancia = async () => { NI++; const p = '/tmp/worker_b881_teste_' + process.pid + '_' + NI + '.mjs'; fs.writeFileSync(p, SRC); const W = await import(p); try { fs.unlinkSync(p); } catch (e) {} return W; };
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

// mundo: UM KV e UM D1 para todas as instâncias; o KV recusa a gravação quando `recusa` está ligado (429 de rajada)
function mundo(o = {}) { AGORA = o.t || T0;
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const KVM = new Map(); const C = { recusa: false, d1Cai: false, d1NaoGrava: false, puts: [], lidasD1: 0 };
  const env = Object.assign({ FALHAS: '0',
    KV: { async get(k, op) { const v = KVM.has(k) ? KVM.get(k) : null; if (v !== null && (op === 'json' || (op && op.type === 'json'))) { try { return JSON.parse(v); } catch (e) { return null; } } return v; },
      async put(k, v, op) { if (C.recusa) throw new Error('KV PUT failed: 429 Too Many Requests'); KVM.set(k, String(v)); C.puts.push({ k, op }); }, async delete(k) { KVM.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; },
      async first() { if (C.d1Cai) throw new Error('D1 fora'); if (/FROM kv WHERE k = \?1/.test(sql)) C.lidasD1++; return db.prepare(sql).get(...a) ?? null; },
      async run() { if (C.d1Cai) throw new Error('D1 fora'); if (C.d1NaoGrava && /INSERT OR REPLACE INTO kv/.test(sql)) throw new Error('D1 não gravou'); const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; },
      async all() { if (C.d1Cai) throw new Error('D1 fora'); return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, o.env || {});
  const d1 = k => db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k) || null;
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  return { env, KVM, C, d1, cnt, db };
}
const linhas = M => { try { return JSON.parse(M.KVM.get('log:f2') || '[]').map(x => x.replace(/^\S+ /, '')); } catch (e) { return ['?']; } };

// ───────── A: o defeito de 24/12 — a instância A fica com a cópia velha e escreve por cima do que a B gravou
for (const lig of ['0', '1']) { const M = mundo({ env: { B881: lig } }); const A = await instancia(), B = await instancia(); const R = lig === '1' ? 'B881 ligada' : 'B881 = 0';
  await M.env.KV.put('est:x', 'V0');
  M.C.recusa = true; await A.kvPut1438(M.env, 'est:x', 'V1'); M.C.recusa = false;
  T('A00 ' + R + ': gravação recusada → reserva no D1 e na memória da instância', M.d1('est:x') && M.d1('est:x').v === 'V1' && A.MEM1438.has('est:x') && M.KVM.get('est:x') === 'V0', [M.d1('est:x'), M.KVM.get('est:x')]);
  T('A01 ' + R + ': a outra instância lê a reserva do D1', (await B.kvGet1438(M.env, 'est:x')) === 'V1');
  AGORA += 5 * SEG; await B.kvPut1438(M.env, 'est:x', 'V2');
  T('A02 ' + R + ': a outra instância gravou no KV e apagou a reserva', M.KVM.get('est:x') === 'V2' && !M.d1('est:x'));
  T('A03 ' + R + ': 5 s depois a A ainda devolve a sua cópia (o KV pode estar devolvendo valor antigo)', (await A.kvGet1438(M.env, 'est:x')) === 'V1');
  AGORA += 42 * MIN; const v = await A.kvGet1438(M.env, 'est:x');
  if (lig === '0') { T('A04 B881 = 0 (PROVA DO DEFEITO): 42 min depois a A devolve a cópia VELHA', v === 'V1', v); T('A05 B881 = 0: sem contador', M.cnt('b881_velha') === 0); }
  else { T('A04 B881 ligada: 42 min depois a A devolve o que está no KV', v === 'V2', v); T('A05 B881 ligada: a cópia velha saiu da memória e contou 1', !A.MEM1438.has('est:x') && M.cnt('b881_velha') === 1, M.cnt('b881_velha')); T('A06 leitura seguinte: caminho normal, sem contar de novo', (await A.kvGet1438(M.env, 'est:x')) === 'V2' && M.cnt('b881_velha') === 1); } }

// ───────── B: o registro (log) de ponta a ponta — o buraco de 42 min
for (const lig of ['0', '1']) { const M = mundo({ env: { B881: lig } }); const A = await instancia(), B = await instancia(); const R = lig === '1' ? 'B881 ligada' : 'B881 = 0';
  await A.log(M.env, 'f2', '0001 linha 1');
  M.C.recusa = true; await A.log(M.env, 'f2', '0002 linha 2 (rajada: o KV recusou)'); M.C.recusa = false;
  AGORA += 20 * SEG; await B.log(M.env, 'f2', '0003 linha 3 (outra instância)');
  AGORA += 19 * MIN; await B.log(M.env, 'f2', '0004 linha 4 (outra instância) falha das 06:31');
  T('B00 ' + R + ': antes de a A voltar, o KV tem as 4 linhas', linhas(M).length === 4, linhas(M));
  AGORA += 23 * MIN; await A.log(M.env, 'f2', '0005 linha 5 (a A volta 42 min depois)');
  const L = linhas(M);
  if (lig === '0') T('B01 B881 = 0 (PROVA DO DEFEITO): as linhas 3 e 4 somem do registro', L.length === 3 && !L.some(x => /linha 3|linha 4/.test(x)) && /linha 5/.test(L[2]), L);
  else { T('B01 B881 ligada: as 5 linhas estão no registro, na ordem', L.length === 5 && L.every((x, i) => x.includes('linha ' + (i + 1))), L); T('B02 B881 ligada: nada ficou na reserva', !M.d1('log:f2') && !A.MEM1438.has('log:f2')); } }

// ───────── C: rajada na MESMA instância (várias recusas seguidas) não perde linha
{ const M = mundo(); const A = await instancia(), B = await instancia();
  await A.log(M.env, 'f2', '1 linha 1'); M.C.recusa = true; await A.log(M.env, 'f2', '2 linha 2'); await A.log(M.env, 'f2', '3 linha 3'); AGORA += SEG; await A.log(M.env, 'f2', '4 linha 4'); M.C.recusa = false;
  T('C00 rajada recusada: a reserva do D1 tem as 4 linhas', JSON.parse(M.d1('log:f2').v).length === 4, M.d1('log:f2'));
  AGORA += SEG; await A.log(M.env, 'f2', '5 linha 5');
  T('C01 a gravação seguinte da mesma instância leva tudo para o KV', linhas(M).length === 5 && !M.d1('log:f2') && !A.MEM1438.has('log:f2'), linhas(M));
  M.C.recusa = true; await A.log(M.env, 'f2', '6 linha 6'); await B.log(M.env, 'f2', '7 linha 7 (a outra também recusada)'); M.C.recusa = false;
  T('C02 as duas instâncias recusadas: a reserva do D1 junta as linhas das duas', JSON.parse(M.d1('log:f2').v).length === 7, JSON.parse(M.d1('log:f2').v).length);
  AGORA += 2 * SEG; await A.log(M.env, 'f2', '8 linha 8');
  T('C03 a A lê a linha do D1 (mais nova que a sua memória) e não perde a linha da B', linhas(M).length === 8 && linhas(M).some(x => /linha 7/.test(x)), linhas(M)); }
{ const M = mundo({ env: { B881: '0' } }); const A = await instancia(), B = await instancia();
  await A.log(M.env, 'f2', '1 linha 1'); M.C.recusa = true; await A.log(M.env, 'f2', '6 linha 6'); await B.log(M.env, 'f2', '7 linha 7 (a outra também recusada)'); M.C.recusa = false; AGORA += 2 * SEG; await A.log(M.env, 'f2', '8 linha 8');
  T('C04 B881 = 0 (PROVA DO DEFEITO): a A grava da sua memória e a linha da B some', !linhas(M).some(x => /linha 7/.test(x)), linhas(M)); }

// ───────── D: quando a memória continua valendo (como antes)
{ const M = mundo(); const A = await instancia();
  M.C.recusa = true; M.C.d1NaoGrava = true; await A.kvPut1438(M.env, 'k:semd1', 'SO_MEMORIA'); M.C.recusa = false; M.C.d1NaoGrava = false;
  T('D00 o D1 também não gravou: a reserva é só a memória', !M.d1('k:semd1') && A.MEM1438.get('k:semd1').d1 === 0);
  AGORA += 3 * 3600000; T('D01 3 h depois a memória ainda vale (é a única cópia)', (await A.kvGet1438(M.env, 'k:semd1')) === 'SO_MEMORIA' && M.cnt('b881_velha') === 0);
  AGORA += 3 * 3600000 + SEG; T('D02 passadas as 6 h a cópia vence e vale o KV (vazio)', (await A.kvGet1438(M.env, 'k:semd1')) === null); }
{ const M = mundo(); const A = await instancia();
  await M.env.KV.put('k:d1cai', 'KV_ANTIGO'); M.C.recusa = true; await A.kvPut1438(M.env, 'k:d1cai', 'NOVO'); M.C.recusa = false;
  AGORA += 10 * MIN; M.C.d1Cai = true; T('D03 a leitura do D1 falhou: vale a memória', (await A.kvGet1438(M.env, 'k:d1cai')) === 'NOVO'); M.C.d1Cai = false;
  T('D04 o D1 voltou com a linha viva: vale a do D1', (await A.kvGet1438(M.env, 'k:d1cai')) === 'NOVO' && A.MEM1438.has('k:d1cai') && M.cnt('b881_velha') === 0); }
{ const M = mundo(); const A = await instancia(), B = await instancia();
  M.C.recusa = true; await A.kvPut1438(M.env, 'k:lim', 'V1'); AGORA += MIN; await B.kvPut1438(M.env, 'k:lim', 'V2');   // KV recusando tudo (limite do dia): cada instância com a sua cópia
  AGORA += 30 * MIN; T('D05 KV recusando tudo: a A enxerga o que a B gravou na reserva (antes cada uma via a sua)', (await A.kvGet1438(M.env, 'k:lim')) === 'V2' && (await B.kvGet1438(M.env, 'k:lim')) === 'V2'); M.C.recusa = false; }
{ const M = mundo(); const A = await instancia(), B = await instancia();
  M.C.recusa = true; await A.kvPut1438(M.env, 'k:89', 'V1'); M.C.recusa = false; await B.kvGet1438(M.env, 'k:89'); await B.kvPut1438(M.env, 'k:89', 'V2'); T('D05b a outra instância gravou e apagou a reserva', !M.d1('k:89') && M.KVM.get('k:89') === 'V2');
  AGORA += 89 * SEG; T('D06 89 s depois, linha do D1 apagada: ainda vale a memória', (await A.kvGet1438(M.env, 'k:89')) === 'V1' && M.cnt('b881_velha') === 0);
  AGORA += 2 * SEG; T('D07 91 s depois: vale o KV', (await A.kvGet1438(M.env, 'k:89')) === 'V2' && M.cnt('b881_velha') === 1); }

// ───────── E: prazo de validade da reserva
{ const M = mundo(); const A = await instancia(), B = await instancia();
  await M.env.KV.put('k773_x', '0'); M.C.recusa = true; await A.kvPut1438(M.env, 'k773_x', '1', { expirationTtl: 120 }); M.C.recusa = false;
  T('E00 prazo pedido de 120 s: a reserva vence em 120 s (antes 6 h)', M.d1('k773_x').exp === AGORA + 120000 && A.MEM1438.get('k773_x').exp === AGORA + 120000, M.d1('k773_x'));
  AGORA += 119 * SEG; T('E01 dentro do prazo vale a reserva (nas duas instâncias)', (await A.kvGet1438(M.env, 'k773_x')) === '1' && (await B.kvGet1438(M.env, 'k773_x')) === '1');
  AGORA += 2 * SEG; T('E02 vencido o prazo vale o KV', (await A.kvGet1438(M.env, 'k773_x')) === '0' && (await B.kvGet1438(M.env, 'k773_x')) === '0');
  M.C.recusa = true; await A.kvPut1438(M.env, 'k:3dias', 'x', { expirationTtl: 3 * 86400 }); await A.kvPut1438(M.env, 'k:semprazo', 'y'); M.C.recusa = false;
  T('E03 prazo maior que 6 h ou sem prazo: a reserva fica 6 h, como antes', M.d1('k:3dias').exp === AGORA + 6 * 3600000 && M.d1('k:semprazo').exp === AGORA + 6 * 3600000); }
{ const M = mundo({ env: { B881: '0' } }); const A = await instancia();
  M.C.recusa = true; await A.kvPut1438(M.env, 'k773_x', '1', { expirationTtl: 120 }); M.C.recusa = false;
  T('E04 B881 = 0: a reserva fica 6 h mesmo com prazo de 120 s (como antes)', M.d1('k773_x').exp === AGORA + 6 * 3600000 && A.MEM1438.get('k773_x').exp === AGORA + 6 * 3600000); }

// ───────── F: o caminho normal não muda
{ const M = mundo(); const A = await instancia(), B = await instancia();
  await A.kvPut1438(M.env, 'k:normal', JSON.stringify({ a: 1 }), { expirationTtl: 600 });
  T('F00 gravação aceita: vai ao KV com o prazo pedido, sem reserva', M.KVM.get('k:normal') === '{"a":1}' && !M.d1('k:normal') && !A.MEM1438.has('k:normal') && M.C.puts[0].op.expirationTtl === 600);
  const j = await B.kvGet1438(M.env, 'k:normal', 'json'); T('F01 leitura em JSON pela outra instância', j && j.a === 1, j);
  T('F02 chave que não existe devolve vazio', (await A.kvGet1438(M.env, 'k:nada')) === null);
  M.C.recusa = true; await A.kvPut1438(M.env, 'k:normal', JSON.stringify({ a: 2 })); M.C.recusa = false;
  const j2 = await A.kvGet1438(M.env, 'k:normal', { type: 'json' }), j3 = await B.kvGet1438(M.env, 'k:normal', 'json'); T('F03 reserva lida em JSON nas duas instâncias', j2 && j2.a === 2 && j3 && j3.a === 2, [j2, j3]);
  await A.kvPut1438(M.env, 'fila', '[1]'); T('F04 a chave fila continua indo direto para o D1 (fila@d1)', M.d1('fila@d1') && M.d1('fila@d1').v === '[1]' && !M.KVM.has('fila') && (await B.kvGet1438(M.env, 'fila')) === '[1]');
  const n0 = M.C.lidasD1; await A.kvGet1438(M.env, 'k:nada'); T('F05 leitura normal: 1 consulta ao D1, como antes', M.C.lidasD1 - n0 === 1, M.C.lidasD1 - n0);
  M.C.recusa = true; await A.kvPut1438(M.env, 'k:uma', 'v'); M.C.recusa = false; const n1 = M.C.lidasD1; await A.kvGet1438(M.env, 'k:uma'); T('F06 leitura com cópia na memória: 1 consulta ao D1 (não duas)', M.C.lidasD1 - n1 === 1, M.C.lidasD1 - n1);
  AGORA += 10 * MIN; await B.kvGet1438(M.env, 'k:uma'); await B.kvPut1438(M.env, 'k:uma', 'w'); const n2 = M.C.lidasD1; const v = await A.kvGet1438(M.env, 'k:uma'); T('F07 cópia velha jogada fora: 1 consulta ao D1 e o valor do KV', v === 'w' && M.C.lidasD1 - n2 === 1, [v, M.C.lidasD1 - n2]);
  await A.kvDel1438(M.env, 'k:normal'); T('F08 apagar continua tirando da memória e do KV', !A.MEM1438.has('k:normal') && !M.KVM.has('k:normal')); }

console.log(`teste_b881: ${ok} certos · ${er} errados`);
process.exit(er ? 1 : 0);
