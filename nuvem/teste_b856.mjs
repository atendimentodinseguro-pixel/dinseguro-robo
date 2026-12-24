// Teste SEM ENVIO do B856 (plantão do engenheiro 23/12):
// (1) a escolha do cliente (opção 2 com carência) não se perde quando a digitação é cortada e o relógio retoma;
// (2) pedido "ROBO:" do agente com mais de 200 caracteres deixa de ser ignorado em silêncio.
// uso: node --no-warnings nuvem/teste_b856.mjs   (W8SRC=arquivo para testar outra cópia do worker)
// Roda o código REAL da nuvem com o mundo de mentira do teste_f2 (Zap, New Corban, FullConsig, KV e D1 de mentira).
// Sem cliente real: nomes, telefones, CPFs e números inventados.
process.env.TZ = 'America/Sao_Paulo';
import fs from 'node:fs'; import path from 'node:path';
const AQUI = path.dirname(new URL(import.meta.url).pathname);
const SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), CORE = path.join(AQUI, '..', 'dinseguro-core.js');
const TMP = '/tmp/b856_' + process.pid; fs.mkdirSync(TMP, { recursive: true });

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
const CPF = '52998224725';
const dig = m => m.M.nc.filter(x => x.t === 'digita'); const sim = m => m.M.nc.filter(x => x.t === 'simula');
const g = m => (m.fila().gente || []).map(x => String(x.motivo));
const PP = async (m, f) => JSON.parse((await m.linha(f || FT)).v);
const esperaReal = ms => new Promise(r => __rT(r, ms));
// "tarefa cortada": o pedido de simulação ao banco nunca volta e o que vinha depois dele não roda (é o que acontece quando o Cloudflare corta a tarefa)
async function cortada(fn) { const f0 = globalThis.fetch; let n = 0; globalThis.fetch = (u, i) => { if (/\/integrations\/(facta|c6|qualibank)\/simulate-margin/.test(String(u))) { n++; return new Promise(() => {}); } return f0(u, i); }; const p = Promise.resolve().then(fn); p.catch(() => {}); const r = await Promise.race([p.then(() => 'terminou'), esperaReal(1200).then(() => 'cortada')]); globalThis.fetch = f0; return { n, r }; }
const velha = (m, ms) => m.db.prepare('UPDATE f2 SET t = ? WHERE fone = ?').run(Date.now() - ms, FT);

/* ---------- 0. o código mudou e as chaves existem ---------- */
T('0.1 f2Segue grava o pedido em "digitando" antes de tudo, com a chave B856', /async function f2Segue\(env, P, tipo\) \{ if \(P && P\.st === 'digitando' && String\(env\.B856 \|\| '1'\) !== '0'\) \{ try \{ await f2Poe\(env, P\); \} catch \(e856\) \{\} \}/.test(src));
T('0.2 a leitura do pedido recebe o env no relógio do agente', src.includes('c: agPedido(f2TxtMsg(m), env) ||') && !src.includes('agPedido(f2TxtMsg(m)) ||'));
T('0.3 chave B856_ROBO na leitura do pedido', src.includes("String(env.B856_ROBO || '1') !== '0'"));
T('0.4 a regra antiga (até 200 caracteres) continua igual', src.includes('const AG_RE = /^[ \\t]*(?:☁️?[ \\t]*)?PEDIDO[ \\t]+[ÀA][ \\t]+NUVEM[ \\t]*:[ \\t]*([^\\n]{2,200})$/gim;'));

/* ---------- 1. escolha com carência + digitação cortada ---------- */
{ // 1A: o caso de 23/12 — respondeu "2", a tarefa foi cortada na simulação do banco, o relógio retomou
  const m = mundo({ env: { F3_DIGITA: 'teste', F2_OP2: '1' } }); await cli(m, FT, CPF); await cli(m, FT, 'quero 12 mil');
  const P0 = await PP(m); const s0 = sim(m).length;
  T('1A.0 antes do "2": simulação mandada com as 2 opções, sem carência marcada', (await m.linha(FT)).st === 'sim' && !P0.car && /Opção 2️⃣/.test(nossas(m).slice(-1)[0] || ''), { st: (await m.linha(FT)).st, car: P0.car });
  const c = await cortada(() => cli(m, FT, '2'));
  let r = await m.linha(FT), P = JSON.parse(r.v);
  T('1A.1 a tarefa foi cortada na simulação do banco, antes de digitar', c.r === 'cortada' && c.n >= 1 && dig(m).length === 0, c);
  T('1A.2 o pedido GRAVADO já tem a escolha: digitando, carência = 1, hora do aceite nova, sem marca de envio ao banco', r.st === 'digitando' && P.car === 1 && +P.cliT > +P0.cliT - 1 && +P.cliT >= +P.tSt - 5 && !P.tEnv, { st: r.st, car: P.car, tEnv: P.tEnv });
  T('1A.3 a hora da linha não mudou com a gravação (a espera do relógio continua contando do aceite)', +r.t === +P.tSt, { t: r.t, tSt: P.tSt });
  velha(m, 60000); await W.f2Relogio(m.env); T('1A.4 parada há 1 min → o relógio ainda espera (igual a antes)', (await m.linha(FT)).st === 'digitando' && dig(m).length === 0);
  velha(m, 100000); await W.f2Relogio(m.env); r = await m.linha(FT); P = JSON.parse(r.v);
  T('1A.5 o relógio retomou e digitou a OPÇÃO 2: tabela COM carência', dig(m).length === 1 && dig(m)[0].body.offer_token === 'tk-car' && P.car === 1 && +P.retoma === 1, { n: dig(m).length, tok: dig(m)[0] && dig(m)[0].body.offer_token, car: P.car, st: r.st });
  T('1A.6 as simulações da retomada pedem a mesma parcela da opção escolhida (nunca acima da margem)', sim(m).slice(s0).length >= 1 && sim(m).slice(s0).every(x => +x.body.installment_amount <= 567.34 + 0.005), sim(m).slice(s0).map(x => x.body.installment_amount));
  T('1A.7 ninguém foi chamado e o "já estou fazendo a sua proposta" saiu 1 vez só', !g(m).length && nossas(m).filter(t => /Já estou fazendo a sua proposta/.test(t)).length === 1, { g: g(m), n: nossas(m).filter(t => /Já estou fazendo a sua proposta/.test(t)).length });
  const logs = JSON.parse(m.kv.get('log:f2') || '[]').join('\n');
  T('1A.8 o registro da retomada diz que a carência foi mantida', /foi cortada antes de chegar ao banco → o relógio retomou \(1ª vez\) · opção COM CARÊNCIA mantida/.test(logs), logs.slice(-300));
}
{ // 1B: com a chave desligada volta o defeito (prova de que o teste enxerga o problema)
  const m = mundo({ env: { F3_DIGITA: 'teste', F2_OP2: '1', B856: '0' } }); await cli(m, FT, CPF); await cli(m, FT, 'quero 12 mil');
  const c = await cortada(() => cli(m, FT, '2')); let r = await m.linha(FT), P = JSON.parse(r.v);
  T('1B.1 B856 = 0: cortada do mesmo jeito e o pedido gravado NÃO tem a escolha (como era)', c.r === 'cortada' && r.st === 'digitando' && !P.car, { r: c.r, st: r.st, car: P.car });
  velha(m, 100000); await W.f2Relogio(m.env); P = await PP(m);
  T('1B.2 B856 = 0: o relógio retoma e digita SEM carência (o defeito de 23/12)', dig(m).length === 1 && dig(m)[0].body.offer_token === 'tk-normal' && !P.car, { tok: dig(m)[0] && dig(m)[0].body.offer_token, car: P.car });
}
{ // 1C: quem respondeu "1" e foi cortado continua igual: retoma e digita a opção 1
  const m = mundo({ env: { F3_DIGITA: 'teste', F2_OP2: '1' } }); await cli(m, FT, CPF); await cli(m, FT, 'quero 12 mil');
  const c = await cortada(() => cli(m, FT, '1')); let r = await m.linha(FT), P = JSON.parse(r.v);
  T('1C.1 "1" cortado: digitando, sem carência', c.r === 'cortada' && r.st === 'digitando' && !P.car && !P.tEnv, { st: r.st, car: P.car });
  velha(m, 100000); await W.f2Relogio(m.env); P = await PP(m);
  T('1C.2 "1" retomado: tabela sem carência', dig(m).length === 1 && dig(m)[0].body.offer_token === 'tk-normal' && !P.car, { tok: dig(m)[0] && dig(m)[0].body.offer_token });
  const logs = JSON.parse(m.kv.get('log:f2') || '[]').join('\n'); T('1C.3 registro da retomada sem a marca da carência', /o relógio retomou \(1ª vez\)(?! · opção COM CARÊNCIA)/.test(logs) && !/COM CARÊNCIA mantida/.test(logs));
}
{ // 1D: sem corte nada muda — "2" digita com carência, "1" sem (cenário S60 do teste_f2)
  let m = mundo({ env: { F3_DIGITA: 'teste', F2_OP2: '1' } }); await cli(m, FT, CPF); await cli(m, FT, 'quero 12 mil'); await cli(m, FT, '2'); let P = await PP(m);
  T('1D.1 "2" sem corte: 1 digitação, com carência', dig(m).length === 1 && dig(m)[0].body.offer_token === 'tk-car' && P.car === 1 && !P.retoma, { n: dig(m).length, tok: dig(m)[0] && dig(m)[0].body.offer_token });
  m = mundo({ env: { F3_DIGITA: 'teste', F2_OP2: '1' } }); await cli(m, FT, CPF); await cli(m, FT, 'quero 12 mil'); await cli(m, FT, '1'); P = await PP(m);
  T('1D.2 "1" sem corte: 1 digitação, sem carência', dig(m).length === 1 && dig(m)[0].body.offer_token === 'tk-normal' && !P.car);
  await W.f2Relogio(m.env); T('1D.3 o relógio depois não digita de novo', dig(m).length === 1);
}
{ // 1E: já tinha enviado ao banco (marca tEnv) → o relógio NÃO refaz, como antes
  const m = mundo({ env: { F3_DIGITA: 'teste', F2_OP2: '1' } }); await cli(m, FT, CPF); await cli(m, FT, 'quero 12 mil'); await cortada(() => cli(m, FT, '2'));
  m.db.prepare("UPDATE f2 SET t = ?, v = json_set(v, '$.tEnv', ?) WHERE fone = ?").run(Date.now() - 100000, Date.now() - 100000, FT); await W.f2Relogio(m.env);
  T('1E.1 com a marca de envio ao banco o relógio não digita de novo', dig(m).length === 0 && (await m.linha(FT)).st === 'digitando');
}
{ // 1F: f2Segue direto — o que foi decidido na memória vai para o banco de dados; fora de "digitando" nada é gravado; falha na gravação não derruba a digitação
  const prep = async env => { const m = mundo({ env: Object.assign({ F3_DIGITA: 'teste', F2_OP2: '1' }, env || {}) }); await cli(m, FT, CPF); await cli(m, FT, 'quero 12 mil'); return m; };
  let m = await prep(); let P = await W.f2Pega(m.env, FT); const st0 = P.st;
  T('1F.0 troca para digitando', await W.f2Troca(m.env, P, st0, 'digitando'));
  P.b2Quer = 'so2'; P.marcaTeste = 'x1'; delete P.parou; let c = await cortada(() => W.f2Segue(m.env, P, 'aceite')); let G = await PP(m);
  T('1F.1 escolha de "só o 2º benefício" e demais campos da memória ficam gravados antes do corte', c.r === 'cortada' && G.b2Quer === 'so2' && G.marcaTeste === 'x1' && (await m.linha(FT)).st === 'digitando', { r: c.r, b2: G.b2Quer });
  m = await prep(); P = await W.f2Pega(m.env, FT); P.marcaTeste = 'x2'; c = await cortada(() => W.f2Segue(m.env, P, 'aceite')); G = await PP(m);
  T('1F.2 pedido que NÃO está em "digitando": f2Segue não grava nada a mais', G.marcaTeste === undefined && (await m.linha(FT)).st === st0, { mt: G.marcaTeste, st: (await m.linha(FT)).st });
  m = await prep({ B856: '0' }); P = await W.f2Pega(m.env, FT); await W.f2Troca(m.env, P, P.st, 'digitando'); P.marcaTeste = 'x3'; c = await cortada(() => W.f2Segue(m.env, P, 'aceite')); G = await PP(m);
  T('1F.3 B856 = 0: nada é gravado antes do corte (como era)', c.r === 'cortada' && G.marcaTeste === undefined);
  m = await prep(); P = await W.f2Pega(m.env, FT); await W.f2Troca(m.env, P, P.st, 'digitando'); P.car = 1;
  { const p0 = m.env.DB.prepare.bind(m.env.DB); let falhou = 0; m.env.DB.prepare = sql => { if (!falhou && /INSERT OR REPLACE INTO f2/.test(sql)) { falhou = 1; throw new Error('D1 fora (de mentira)'); } return p0(sql); };
    let erro = ''; try { await W.f2Segue(m.env, P, 'aceite'); } catch (e) { erro = String((e && e.message) || e); } m.env.DB.prepare = p0;
    T('1F.4 a gravação falhou 1 vez → a digitação segue normal (com carência) e nada estoura', falhou === 1 && !erro && dig(m).length === 1 && dig(m)[0].body.offer_token === 'tk-car', { falhou, erro, n: dig(m).length }); }
}

/* ---------- 2. pedido ROBO do agente com mais de 200 caracteres ---------- */
const LONGO = 'ROBO: FULANA DE TAL (CPF 00000000191): a proposta C6 980000001, NÃO assinada, saiu sem carência por engano; tratar a antiga no C6 conferindo antes que segue NÃO INICIADO, e refazer no C6 com carência (+90d Car), cerca de R$ 1.150 em 108x de aprox. R$ 27,52, 1ª parcela maio/2027';
const NOTA = p => '🧑‍💻 AGENTE NUVEM 20:55 — a nuvem devolveu o COM CARÊNCIA.\n⛔ NUVEM: não mandar enquanto a antiga estiver aberta.\nPEDIDO À NUVEM: ' + p;
{ const E = {};   // env sem chave = ligado
  T('2.0 o pedido do caso real tem mais de 200 caracteres', LONGO.length > 200 && LONGO.length < 300, LONGO.length);
  T('2.1 ROBO longo: agora é lido inteiro', W.agPedido(NOTA(LONGO), E) === LONGO, W.agPedido(NOTA(LONGO), E).slice(0, 60));
  T('2.2 B856_ROBO = 0: ignorado, como era', W.agPedido(NOTA(LONGO), { B856_ROBO: '0' }) === '');
  T('2.3 sem env (outros usos): ignorado, como era', W.agPedido(NOTA(LONGO)) === '');
  T('2.4 pedido curto: igual a antes, com e sem env', W.agPedido(NOTA('ROBO: cancelar a proposta antiga'), E) === 'ROBO: cancelar a proposta antiga' && W.agPedido(NOTA('SIMULAR VALOR 1150')) === 'SIMULAR VALOR 1150' && W.agPedido(NOTA('DIGITAR'), E) === 'DIGITAR');
  T('2.5 linha longa que NÃO é ROBO continua sem valer (DIGITAR, SIMULAR, texto solto)', W.agPedido(NOTA('DIGITAR ' + 'x'.repeat(220)), E) === '' && W.agPedido(NOTA('SIMULAR VALOR 1150 ' + 'y'.repeat(220)), E) === '' && W.agPedido(NOTA('nenhum pedido agora, ' + 'z '.repeat(120) + 'ROBO: algo'), E) === '');
  T('2.6 ROBO no meio de uma frase (não é a linha do pedido) não vale', W.agPedido('Expliquei ao cliente que → PEDIDO À NUVEM: ' + LONGO, E) === '');
  T('2.7 exatamente 200 caracteres: regra antiga; 201: regra nova', W.agPedido(NOTA(LONGO.slice(0, 200)), E) === LONGO.slice(0, 200).trim() && W.agPedido(NOTA(LONGO.slice(0, 200))) === LONGO.slice(0, 200).trim() && W.agPedido(NOTA(LONGO.slice(0, 201)), E) === LONGO.slice(0, 201).trim() && W.agPedido(NOTA(LONGO.slice(0, 201))) === '');
  T('2.8 mais de 900 caracteres: não vale', W.agPedido(NOTA('ROBO: ' + 'a'.repeat(905)), E) === '');
  T('2.9 nota com duas linhas de pedido: vale a ÚLTIMA (longa depois da curta, e curta depois da longa)', W.agPedido(NOTA('SIMULAR VALOR 5000') + '\nPEDIDO À NUVEM: ' + LONGO, E) === LONGO && W.agPedido(NOTA(LONGO) + '\nPEDIDO À NUVEM: SIMULAR VALOR 5000', E) === 'SIMULAR VALOR 5000');
  T('2.10 ☁️ na frente, minúsculas e fim de linha do Windows', W.agPedido('nota\r\n☁️ PEDIDO À NUVEM: ' + LONGO + '\r\nfim', E) === LONGO && W.agPedido('nota\n  pedido a nuvem: ' + LONGO.replace('ROBO', 'robo'), E) === LONGO.replace('ROBO', 'robo'));
  T('2.11 "ROBOTICA…" longo não é ROBO', W.agPedido(NOTA('ROBOTICA ' + 'k'.repeat(230)), E) === '');
}
{ // 2B: no relógio do agente — proposta gravada sem link (estado slink) + pedido ROBO longo → sai da vigia do link e vai para quem tem tela
  const AG = { F3_DIGITA: 'teste', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_01TESTEabc/fire', AG_TOKEN: 'sk-ant-oat01-token-de-mentira-0123456789' };
  const cena = async env => { const m = mundo({ env: Object.assign({}, AG, env || {}), semLink: 1 }); await cli(m, FT, CPF); await cli(m, FT, '1'); for (let i = 0; i < 4 && (await m.linha(FT)).st !== 'slink'; i++) await W.f2Relogio(m.env); m.db.exec('CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))'); return m; };
  const nota = (m, t) => m.M.msgs.push({ autor: 'comentario', createdAt: new Date().toISOString(), mensagem: { type: 'text', mensagem: t } });
  const chama = m => m.db.prepare('INSERT OR REPLACE INTO ag (fone, t, conv, visto) VALUES (?, ?, ?, ?)').run(FT, Date.now() - 60000, 'a'.repeat(24), Date.now() - 90000);
  let m = await cena(); let r = await m.linha(FT);
  T('2B.0 cenário: proposta gravada, link ainda não veio (slink)', r.st === 'slink' && dig(m).length === 1, { st: r.st, n: dig(m).length });
  chama(m); nota(m, NOTA(LONGO)); await W.agRelogio(m.env); r = await m.linha(FT);
  T('2B.1 pedido ROBO longo: a nuvem para de vigiar o link (estado rob) e o motivo vai para a fila de quem tem tela', r.st === 'rob' && g(m).some(x => /PEDIDO DO AGENTE DA NUVEM, PRECISA DE TELA: FULANA DE TAL/.test(x) && /refazer no C6 com carência/.test(x)), { st: r.st, g: g(m).map(x => x.slice(0, 90)) });
  { const cn = m.db.prepare("SELECT SUM(n) AS n FROM cnt WHERE k = 'b856_longo'").get(); T('2B.2 contador b856_longo', +(cn && cn.n) === 1, cn); }
  m = await cena({ B856_ROBO: '0' }); chama(m); nota(m, NOTA(LONGO)); await W.agRelogio(m.env); r = await m.linha(FT);
  T('2B.3 B856_ROBO = 0: o pedido longo é ignorado e a nuvem segue vigiando o link (o defeito de 23/12)', r.st === 'slink' && !g(m).some(x => /PRECISA DE TELA: FULANA/.test(x)), { st: r.st });
  m = await cena(); chama(m); nota(m, NOTA('ROBO: tratar a proposta antiga no C6 e refazer com carência')); await W.agRelogio(m.env); r = await m.linha(FT);
  T('2B.4 pedido ROBO curto: igual a antes (estado rob, fila de tela) e não conta como longo', r.st === 'rob' && g(m).some(x => /PRECISA DE TELA: tratar a proposta antiga/.test(x)) && !(() => { try { const cn = m.db.prepare("SELECT SUM(n) AS n FROM cnt WHERE k = 'b856_longo'").get(); return +(cn && cn.n) > 0; } catch (e) { return false; } })(), { st: r.st });
}

console.log('teste_b856: ' + ok + ' certos, ' + er + ' errados');
process.exit(er ? 1 : 0);
