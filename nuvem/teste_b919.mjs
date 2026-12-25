// Teste SEM ENVIO do B919 (plantão do engenheiro 24/12, rodada das 20:53):
// o cliente aceita ("1"), a digitação sai para o banco e ele escreve de novo ("Ok") enquanto a proposta é feita.
// Com o estado da conversa sem a marca da consulta (perdido, ou vencido depois de 12 h), a nuvem recomeçava do zero e a
// simulação nova gravava por cima do pedido em digitação: o link não saía e a escolha do cliente sumia.
// uso: node --no-warnings nuvem/teste_b919.mjs   (W8SRC=arquivo para testar outra cópia do worker)
// Roda o código REAL da nuvem com o mundo de mentira do teste_f2 (Zap, New Corban, FullConsig, KV e D1 de mentira).
// Sem cliente real: nomes, telefones, CPFs e números inventados.
process.env.TZ = 'America/Sao_Paulo';
import fs from 'node:fs'; import path from 'node:path';
const AQUI = path.dirname(new URL(import.meta.url).pathname);
const SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), CORE = path.join(AQUI, '..', 'dinseguro-core.js');
const TMP = '/tmp/b919_' + process.pid; fs.mkdirSync(TMP, { recursive: true });

// ---- cabeçalho do teste_f2 (carrega o worker, mundo de mentira e ajudantes), sem os cenários dele ----
const f2 = fs.readFileSync(path.join(AQUI, 'teste_f2.mjs'), 'utf8');
const corta = (ini, fim, incluiLinha) => { const i = f2.indexOf(ini); if (i < 0) throw new Error('cabeçalho do teste_f2 mudou: não achei ' + ini.slice(0, 30)); const j0 = f2.indexOf(fim, i); if (j0 < 0) throw new Error('cabeçalho do teste_f2 mudou: não achei ' + fim.slice(0, 30)); const j = incluiLinha ? f2.indexOf('\n', j0) : j0; return f2.slice(i, j); };
let cab = corta('process.env.TZ', '\nlet ok = 0, ruim = 0;', false) + '\n' + corta('\nconst HTML = (o = {}) =>', '\nconst bate = ', false) + '\n';
const troca = (de, para) => { if (!cab.includes(de)) throw new Error('cabeçalho do teste_f2 mudou: ' + de.slice(0, 50)); cab = cab.split(de).join(para); };
troca("process.argv[2] || new URL('./worker.js', import.meta.url).pathname", JSON.stringify(SRC));
troca("process.argv[3] || new URL('../dinseguro-core.js', import.meta.url).pathname", JSON.stringify(CORE));
troca("'/tmp/w_test.mjs'", JSON.stringify(TMP + '/w.mjs'));
troca("'\\nexport { ", "'\\nexport { agPedido, f2Segue, f2Troca, ");
cab = 'const __rT = globalThis.setTimeout;\n' + cab + '\nexport { W, mundo, cli, nossas, FT, FC, ev, __rT };\n';
fs.writeFileSync(TMP + '/cab.mjs', cab);
const { W, mundo, cli, nossas, FT, __rT } = await import(TMP + '/cab.mjs');
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
globalThis.__hBR = 10;   // 10h de Brasília, como nos cenários do teste_f2

let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };
const src = fs.readFileSync(SRC, 'utf8');

const nos = m => nossas(m).map(x => String(x || ''));
const CPF = '52998224725', CPF2 = '11144477735';
const dig = m => m.M.nc.filter(x => x.t === 'digita'); const sim = m => m.M.nc.filter(x => x.t === 'simula');
const g = m => (m.fila().gente || []).map(x => String(x.motivo));
const PP = async (m, f) => JSON.parse((await m.linha(f || FT)).v);
const lf2 = m => JSON.parse(m.kv.get('log:f2') || '[]').map(String);
const cnt = (m, k) => { try { const r = m.db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return +((r && r.n) || 0); } catch (e) { return -1; } };
const perdeE = m => m.kv.delete('est:' + FT);   // o estado da conversa some (ou venceu): sem a marca das boas-vindas e da consulta
const E = m => JSON.parse(m.kv.get('est:' + FT) || '{}');
const poeSt = async (m, st, mexe) => { const P = await PP(m); P.st = st; if (mexe) mexe(P); m.db.prepare('UPDATE f2 SET st = ?, t = ?, v = ? WHERE fone = ?').run(st, +P.tSt || Date.now(), JSON.stringify(P), FT); };
// até a proposta em digitação: CPF → simulação → "1" → digitação enviada (pedido em 'dig', operação op1 ainda rodando no banco)
// cada mundo tem o seu D1 de mentira: a tabela dos contadores é criada aqui (a nuvem só cria uma vez por instância)
const mk = env => { const m = mundo({ env: Object.assign({ F3_DIGITA: 'teste' }, env || {}) }); m.db.exec('CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))'); return m; };
async function ateDig(env) { const m = mk(env); await cli(m, FT, CPF); await cli(m, FT, '1'); return m; }

/* ---------- 0. o código mudou e a chave existe ---------- */
T('0.1 chave B919 e ajudante b919Viva', src.includes("const b919On = env => String((env && env.B919) || '1') !== '0';") && src.includes("function b919Viva(P, ag) {"));
T('0.2 a guarda do atendimento fica ANTES das boas-vindas', (() => { const a = src.indexOf("const s919 = b919Viva(P2, ag);"), b = src.indexOf("if (!(E.acolheu && ag - E.acolheu < 12 * 3600000)) {\n  const v866 = "); return a > 0 && b > a && b - a < 1500; })());
T('0.3 a guarda de f2Sim fica no começo, antes de montar o pedido novo', (() => { const a = src.indexOf("async function f2Sim(env, x, f) {"), b = src.indexOf("b919Viva(P919, Date.now())"), c = src.indexOf("const P = { st: 'sim', fone: String(x.fone)"); return a > 0 && b > a && c > b; })());
T('0.4 a guarda de f2Sim não vale para o pedido do agente e só vale para o mesmo CPF', src.includes("if (b919On(env) && !x.agenteCpf) { let P919 = null;") && src.includes("so2(P919.cpf).padStart(11, '0') === so2(x.cpf).padStart(11, '0')"));
{ const mm = src.match(/function b919Viva\(P, ag\) \{[^\n]*\}/); const viva = mm ? new Function('return ' + mm[0])() : () => -1; const ag = 1800000000000;
  T('0.5 b919Viva: simulação esperando resposta não conta', viva({ st: 'sim', tSt: ag }, ag) === 0 && viva({ st: 'feito', tSt: ag }, ag) === 0 && viva(null, ag) === 0);
  T('0.6 b919Viva: digitando / dig / link de agora contam', viva({ st: 'digitando', tSt: ag - 5000 }, ag) === 5 && viva({ st: 'dig', tSt: ag - 30000, tDig: ag - 30000 }, ag) === 30 && viva({ st: 'link', tSt: ag - 1000 }, ag) === 1);
  T('0.7 b919Viva: 10 min ou mais não conta (pedido travado segue o caminho de antes)', viva({ st: 'dig', tSt: ag - 10 * 60000, tDig: ag - 10 * 60000 }, ag) === 0 && viva({ st: 'digitando', tSt: ag - 9 * 60000 - 59000 }, ag) > 0);
  T('0.8 b919Viva: sem hora no pedido ou hora no futuro não conta', viva({ st: 'dig' }, ag) === 0 && viva({ st: 'dig', tSt: ag + 5 * 60000 }, ag) === 0); }

/* ---------- 1. o caso de 24/12: aceitou, digitação saiu, escreveu "Ok" e o estado da conversa estava sem a marca ---------- */
{ const m = await ateDig(); const r0 = await m.linha(FT), P0 = JSON.parse(r0.v); const n0 = nos(m).length, s0 = sim(m).length;
  T('1A.0 antes do "Ok": pedido em dig, com a operação do banco gravada, 1 digitação', r0.st === 'dig' && P0.opId === 'op1' && dig(m).length === 1, { st: r0.st, op: P0.opId });
  perdeE(m); await cli(m, FT, 'Ok');
  const r = await m.linha(FT), P = JSON.parse(r.v);
  T('1A.1 o pedido continua em dig, com a MESMA operação (nada gravou por cima)', r.st === 'dig' && P.opId === 'op1' && +P.tDig === +P0.tDig, { st: r.st, op: P.opId });
  T('1A.2 nenhuma simulação nova no banco, nenhuma digitação nova', sim(m).length === s0 && dig(m).length === 1, { s: sim(m).length, d: dig(m).length });
  T('1A.3 nenhuma mensagem nova ao cliente (sem boas-vindas, sem oferta de novo)', nos(m).length === n0, nos(m).slice(n0));
  T('1A.4 "Ok" é cortesia: o agente não é chamado', !g(m).some(x => /escreveu depois do pedido/.test(x)), g(m));
  T('1A.5 registro no log:f2 e contador b919_segurou', lf2(m).some(x => /B919: o cliente escreveu com a proposta dele sendo feita \(dig há \d+ s\)/.test(x)) && cnt(m, 'b919_segurou') === 1, { c: cnt(m, 'b919_segurou') });
  T('1A.6 a marca da consulta volta para o estado da conversa', +E(m).ordem > 0 && E(m).cpf === '***' + CPF.slice(-5), E(m));
  await W.f2Relogio(m.env); await W.f2Relogio(m.env);
  const r2 = await m.linha(FT), P2 = JSON.parse(r2.v);
  T('1A.7 o relógio confere a digitação e o LINK sai pelo pedido em andamento', r2.st === 'feito' && !!P2.link && nos(m).some(x => x.includes(P2.link)), { st: r2.st, link: P2.link });
  T('1A.8 continua 1 digitação só', dig(m).length === 1, dig(m).length);
  await cli(m, FT, 'obrigado'); const r3 = await m.linha(FT);
  T('1A.9 mensagem seguinte (link já enviado): o pedido continua em feito, sem consulta nova', r3.st === 'feito' && sim(m).length === s0 && dig(m).length === 1, { st: r3.st }); }
{ // 1B: a chave desligada volta ao que era — e mostra o defeito
  const m = await ateDig({ B919: '0' }); const s0 = sim(m).length; perdeE(m); await cli(m, FT, 'Ok'); const r = await m.linha(FT), P = JSON.parse(r.v);
  T('1B.1 B919 = 0: como antes, a simulação nova grava por cima (o pedido sai de dig e perde a operação)', r.st !== 'dig' && !P.opId, { st: r.st, op: P.opId });
  T('1B.2 B919 = 0: sem registro nem contador', !lf2(m).some(x => /B919/.test(x)) && cnt(m, 'b919_segurou') === 0 && cnt(m, 'b919_sim') === 0); }
{ // 1C: com o estado da conversa inteiro nada muda (já era seguro): não passa pela guarda
  const m = await ateDig(); const n0 = nos(m).length; await cli(m, FT, 'Ok'); const r = await m.linha(FT), P = JSON.parse(r.v);
  T('1C.1 estado inteiro: pedido em dig com a operação, sem mensagem nova, sem passar pela B919', r.st === 'dig' && P.opId === 'op1' && nos(m).length === n0 && cnt(m, 'b919_segurou') === 0 && !lf2(m).some(x => /B919/.test(x)), { st: r.st, c: cnt(m, 'b919_segurou') }); }

/* ---------- 2. mensagem que NÃO é cortesia: vai ao agente, sem recomeçar ---------- */
{ const m = await ateDig(); const n0 = nos(m).length, s0 = sim(m).length; perdeE(m); await cli(m, FT, 'quando o dinheiro cai na minha conta?');
  const r = await m.linha(FT), P = JSON.parse(r.v);
  T('2A.1 pedido intacto (dig, operação op1), sem simulação nova', r.st === 'dig' && P.opId === 'op1' && sim(m).length === s0, { st: r.st, op: P.opId });
  T('2A.2 o agente é chamado como "escreveu depois do pedido", com a situação do pedido', g(m).some(x => /escreveu depois do pedido/.test(x) && /pedido da nuvem/.test(x)), g(m));
  T('2A.3 nada de boas-vindas nem oferta de novo', !nos(m).slice(n0).some(x => /Aqui é da \*Dinseguro\*|Valor na conta|Novo Crédito/.test(x)), nos(m).slice(n0)); }

/* ---------- 3. os outros dois estados da proposta sendo feita ---------- */
{ const m = await ateDig(); await poeSt(m, 'digitando', P => { delete P.opId; delete P.tDig; P.tSt = Date.now() - 4000; }); const s0 = sim(m).length, n0 = nos(m).length; perdeE(m); await cli(m, FT, 'Ok'); const r = await m.linha(FT);
  T('3A.1 digitando (banco ainda não devolveu a operação): não recomeça', r.st === 'digitando' && sim(m).length === s0 && nos(m).length === n0 && cnt(m, 'b919_segurou') === 1, { st: r.st, n: nos(m).slice(n0) }); }
{ const m = await ateDig(); await poeSt(m, 'link', P => { P.proposta = '124000001'; P.link = 'https://banco.exemplo/l/abc'; P.tSt = Date.now() - 2000; }); const s0 = sim(m).length, n0 = nos(m).length; perdeE(m); await cli(m, FT, 'Ok'); const r = await m.linha(FT), P = JSON.parse(r.v);
  T('3B.1 link (proposta gravada, link saindo): não recomeça', r.st === 'link' && P.proposta === '124000001' && sim(m).length === s0 && nos(m).length === n0, { st: r.st }); }
{ // 3C: pedido travado há mais de 10 min → caminho de antes (a guarda não segura para sempre)
  const m = await ateDig(); await poeSt(m, 'dig', P => { P.tSt = Date.now() - 11 * 60000; P.tDig = P.tSt; P.tEnv = P.tSt - 2000; }); perdeE(m); await cli(m, FT, 'Ok');
  T('3C.1 dig há 11 min: a B919 não entra (sem registro, sem contador)', !lf2(m).some(x => /B919/.test(x)) && cnt(m, 'b919_segurou') === 0 && cnt(m, 'b919_sim') === 0); }

/* ---------- 4. rede de baixo (f2Sim): o cliente manda o CPF de novo com a proposta sendo feita ---------- */
{ const m = await ateDig(); const s0 = sim(m).length; perdeE(m); await cli(m, FT, CPF); const r = await m.linha(FT), P = JSON.parse(r.v);
  T('4A.1 mesmo CPF de novo com o estado perdido: o pedido continua em dig com a operação', r.st === 'dig' && P.opId === 'op1', { st: r.st, op: P.opId });
  T('4A.2 nenhuma simulação nova no banco e nenhuma oferta nova', sim(m).length === s0 && nos(m).filter(x => /Valor na conta/.test(x)).length === 1, { s: sim(m).length });
  T('4A.3 registro e contador b919_sim', lf2(m).some(x => /B919: consulta nova com a proposta deste cliente sendo feita \(dig há \d+ s\) → NÃO simulo por cima/.test(x)) && cnt(m, 'b919_sim') === 1, { c: cnt(m, 'b919_sim'), l: lf2(m).slice(-3) });
  T('4A.4 a marca da consulta fica no estado da conversa', +E(m).ordem > 0 && E(m).cpf === '***' + CPF.slice(-5), E(m));
  await W.f2Relogio(m.env); await W.f2Relogio(m.env); const r2 = await m.linha(FT), P2 = JSON.parse(r2.v);
  T('4A.5 o link sai pelo pedido em andamento', r2.st === 'feito' && !!P2.link && dig(m).length === 1, { st: r2.st }); }
{ const m = await ateDig({ B919: '0' }); perdeE(m); await cli(m, FT, CPF); const r = await m.linha(FT), P = JSON.parse(r.v);
  T('4B.1 B919 = 0: como antes, o CPF de novo grava por cima', r.st !== 'dig' && !P.opId, { st: r.st, op: P.opId }); }
{ // 4C: OUTRO CPF pelo mesmo telefone (marido e esposa) → a rede de baixo não segura: comportamento de antes
  const m = await ateDig(); perdeE(m); await cli(m, FT, CPF2);
  T('4C.1 outro CPF: a B919 de f2Sim não entra', cnt(m, 'b919_sim') === 0 && !lf2(m).some(x => /B919: consulta nova/.test(x)), lf2(m).slice(-3)); }

/* ---------- 5. o que não podia mudar ---------- */
{ const roda = async env => { const m = mk(env); await cli(m, FT, 'oi'); await cli(m, FT, CPF); await cli(m, FT, '1'); await W.f2Relogio(m.env); await W.f2Relogio(m.env); return m; };   // um mundo por vez: o mundo novo troca o fetch de mentira
  const a = await roda(); const na = nos(a).slice(); const b = await roda({ B919: '0' }); const nb = nos(b).slice();
  const ra = await a.linha(FT), rb = await b.linha(FT);
  T('5A.1 fluxo normal (oi → CPF → 1 → link) igual com a chave ligada e desligada', ra.st === 'feito' && rb.st === 'feito' && na.length >= 3 && JSON.stringify(na) === JSON.stringify(nb) && dig(a).length === 1 && dig(b).length === 1, { a: ra.st, b: rb.st, na: na.length, nb: nb.length });
  T('5A.2 fluxo normal não conta na B919', cnt(a, 'b919_segurou') === 0 && cnt(a, 'b919_sim') === 0 && !lf2(a).some(x => /B919/.test(x))); }
{ const m = mk(); await cli(m, FT, CPF); perdeE(m); await cli(m, FT, '1'); const r = await m.linha(FT), P = JSON.parse(r.v);
  T('5B.1 simulação esperando resposta + estado perdido + "1": o aceite digita como sempre', r.st === 'dig' && P.opId === 'op1' && dig(m).length === 1 && cnt(m, 'b919_segurou') === 0, { st: r.st }); }
{ const m = mk(); await cli(m, FT, 'oi'); 
  T('5C.1 cliente sem pedido: boas-vindas como sempre', nos(m).some(x => /Aqui é da \*Dinseguro\*/.test(x)) && cnt(m, 'b919_segurou') === 0, nos(m)); }

console.log('teste_b919: ' + ok + ' certos, ' + er + ' errados');
process.exit(er ? 1 : 0);
