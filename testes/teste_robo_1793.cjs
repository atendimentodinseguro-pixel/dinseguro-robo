/* 17.93: documento do C6 — "abri a proposta … 2 vezes em 1 h sem terminar" em ordem que tinha acabado de chegar.
   A trava do 17.64 contava cada PASSO do laço (trocar a pesquisa para Nr. Proposta, pesquisar) como abertura da proposta.
   Agora o passo que só pesquisou (resultado 'espera') não conta. Roda os trechos reais do dinseguro-core.js com um
   Tampermonkey de mentira e um relógio de mentira. Dados falsos.
   Uso: node testes/teste_robo_1793.cjs [arquivo]  — o arquivo opcional serve para testar o teste com defeito plantado. */
const fs = require('fs'); const core = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8');
const corta = (a, b, de) => { const i = core.indexOf(a, de || 0), f = core.indexOf(b, i); if (i < 0 || f < 0) throw new Error('trecho não achado: ' + a); return core.slice(i, f + b.length); };
let bad = 0, bons = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (c) bons++; else bad++; };

let BLOCO = '', GUARDA = '', USO = '';
try { BLOCO = corta('/* 1793-INI */', '/* 1793-FIM */'); } catch (e) {}
try { const iG = core.indexOf("if (!+GM_getValue('v1764_off', 0) && !it.ens) { const T64 = GM_getValue('c6doc_tent64', {}) || {};"); const i0 = core.lastIndexOf('let p93 = 0;', iG); GUARDA = core.slice(i0 >= 0 && iG - i0 < 20 ? i0 : iG, core.indexOf('/* 17.64: laço da mesma proposta */', iG)); } catch (e) {}
try { USO = corta('/* 1793-USO-INI */', '/* 1793-USO-FIM */'); } catch (e) {}
T('os trechos existem no robô (função, trava do 17.64 e o uso)', !!BLOCO && !!GUARDA && !!USO, { BLOCO: BLOCO.length, GUARDA: GUARDA.length, USO: USO.length });
if (!BLOCO || !GUARDA) { console.log('\n17.93: ' + bons + ' certos · ' + (bad + 1) + ' errados'); process.exit(1); }
const tira = new Function(BLOCO + '; return tiraPasso1793;')();

// ───── o laço de mentira: um passo = a trava do 17.64 + o resultado da rotina do documento ─────
const mundo = (gm0) => { const gm = Object.assign({ v1797_off: 1 }, gm0 || {});   /* desde a 17.97 a conta é feita no clique que abre; aqui se prova o caminho antigo, que a chave traz de volta */ const S = { relogio: 1700000000000, fins: [], gm };
  const G = (k, d) => (k in gm ? JSON.parse(JSON.stringify(gm[k])) : d), P = (k, v) => { gm[k] = JSON.parse(JSON.stringify(v)); };
  const passoF = new Function('GM_getValue', 'GM_setValue', 'fim', 'it', 'res', 'Date', 'tiraPasso1793',
    (GUARDA.startsWith('let p93') ? '' : 'let p93 = 0; ') + GUARDA + "\n if (res.r === 'espera') { " + USO + " return 'espera'; } return 'seguiu';");
  S.passo = (it, r, seg) => { S.relogio += (seg == null ? 20 : seg) * 1000; const v = passoF(G, P, x => S.fins.push(x), it, { r }, { now: () => S.relogio }, tira); return v === undefined ? 'barrado' : v; };
  S.tent = num => (gm.c6doc_tent64 || {})[String(num)] || []; return S; };
const it = { id: 'o1', num: '980000001' }, it2 = { id: 'o2', num: '980000002' };

// ───── 1. o caso visto: esteira recém-carregada, 3 passos até abrir ─────
{ const M = mundo(); const a = M.passo(it, 'espera'), b = M.passo(it, 'espera'), c = M.passo(it, 'abriu');
  T('esteira recém-carregada: troca a pesquisa, pesquisa e o 3º passo ABRE (antes era barrado)', a === 'espera' && b === 'espera' && c === 'seguiu' && M.fins.length === 0, { a, b, c, fins: M.fins });
  T('depois disso a conta mostra 1 abertura (a de verdade)', M.tent(it.num).length === 1, M.tent(it.num)); }
{ const M = mundo(); const a = M.passo(it, 'espera'), b = M.passo(it, 'abriu');
  T('pesquisa já em Nr. Proposta: 2 passos, abre, 1 abertura contada', a === 'espera' && b === 'seguiu' && M.tent(it.num).length === 1, M.tent(it.num)); }
{ const M = mundo(); const r = []; for (let k = 0; k < 8; k++) r.push(M.passo(it, 'espera'));
  T('8 esperas seguidas não são barradas pela trava das aberturas (quem limita é o 17.50)', r.every(x => x === 'espera') && M.fins.length === 0 && M.tent(it.num).length === 0, { r, t: M.tent(it.num) }); }

// ───── 2. a trava do 17.64 continua valendo para abertura de verdade ─────
{ const M = mundo(); const a = M.passo(it, 'abriu', 60), b = M.passo(it, 'abriu', 600), c = M.passo(it, 'abriu', 600);
  T('2 aberturas de verdade em 1 h: a 3ª é barrada com o motivo de sempre', a === 'seguiu' && b === 'seguiu' && c === 'barrado' && M.fins.length === 1 && M.fins[0].r === 'erro' && /2 vezes em 1 h sem terminar/.test(M.fins[0].d) && M.fins[0].d.includes(it.num), { a, b, c, fins: M.fins });
  T('ao barrar, a conta da proposta zera (como antes)', M.tent(it.num).length === 0, M.tent(it.num)); }
{ const M = mundo(); M.passo(it, 'abriu', 60); M.passo(it, 'espera', 300); M.passo(it, 'espera', 20); const b = M.passo(it, 'abriu', 20), c = M.passo(it, 'espera', 600);
  T('esperas no meio não apagam abertura de verdade: abriu, pesquisou, abriu → o passo seguinte é barrado', b === 'seguiu' && c === 'barrado' && M.fins.length === 1, { b, c, fins: M.fins }); }
{ const M = mundo(); M.passo(it, 'abriu', 60); M.passo(it, 'abriu', 600); const c = M.passo(it, 'abriu', 3601);
  T('abertura com mais de 1 h sai da conta', c === 'seguiu' && M.fins.length === 0, { c, t: M.tent(it.num) }); }
{ const M = mundo(); M.passo(it, 'abriu', 60); M.passo(it, 'erro', 600); const c = M.passo(it, 'abriu', 600);
  T('passo que terminou em erro (não é espera) continua contando', c === 'barrado', { c }); }
{ const M = mundo(); M.passo(it, 'abriu', 60); const t1 = M.tent(it.num).slice(); M.passo(it2, 'espera'); M.passo(it2, 'espera'); const c = M.passo(it2, 'abriu');
  T('a espera de uma proposta não mexe na conta de outra', c === 'seguiu' && JSON.stringify(M.tent(it.num)) === JSON.stringify(t1) && M.tent(it2.num).length === 1, { a: M.tent(it.num), b: M.tent(it2.num) }); }
{ const M = mundo(); M.passo(it, 'abriu', 60); const t1 = M.tent(it.num)[0]; M.passo(it, 'espera', 300);
  T('a espera tira só o carimbo do próprio passo (o da abertura anterior fica)', M.tent(it.num).length === 1 && M.tent(it.num)[0] === t1, M.tent(it.num)); }

// ───── 3. chaves de desligar e ensaio ─────
{ const M = mundo({ v1793_off: 1 }); const a = M.passo(it, 'espera'), b = M.passo(it, 'espera'), c = M.passo(it, 'abriu');
  T('GM v1793_off = 1: volta ao de antes (3º passo barrado)', a === 'espera' && b === 'espera' && c === 'barrado' && M.fins.length === 1, { a, b, c }); }
{ const M = mundo({ v1764_off: 1 }); const r = [M.passo(it, 'espera'), M.passo(it, 'espera'), M.passo(it, 'abriu'), M.passo(it, 'abriu'), M.passo(it, 'abriu')];
  T('GM v1764_off = 1 (trava desligada): nada é contado nem barrado, e a 17.93 não grava nada', r.join() === 'espera,espera,seguiu,seguiu,seguiu' && !('c6doc_tent64' in M.gm), { r, gm: M.gm }); }
{ const M = mundo(); const e = { id: 'e1', num: '980000009', ens: 1 }; const r = [M.passo(e, 'espera'), M.passo(e, 'espera'), M.passo(e, 'ensaio')];
  T('ordem de ensaio: fora da conta, como antes', r.join() === 'espera,espera,seguiu' && !('c6doc_tent64' in M.gm), { r, gm: M.gm }); }

// ───── 4. a função pequena ─────
{ const A = { '1': [10, 20], '2': [30] }; const c = JSON.stringify(A); const o = tira(A, '1', 20);
  T('tira o carimbo pedido e não muda o objeto recebido', JSON.stringify(o) === '{"1":[10],"2":[30]}' && JSON.stringify(A) === c, o);
  T('sem carimbo, carimbo zero ou carimbo que não está na lista: nada muda', JSON.stringify(tira(A, '1', 0)) === c && JSON.stringify(tira(A, '1')) === c && JSON.stringify(tira(A, '1', 99)) === c && JSON.stringify(tira(A, '7', 20)) === c);
  T('lista que fica vazia sai do objeto', JSON.stringify(tira(A, '2', 30)) === '{"1":[10,20]}');
  T('carimbo repetido: sai um só (o último)', JSON.stringify(tira({ '1': [20, 20] }, '1', 20)) === '{"1":[20]}');
  T('número de proposta como número e objeto nulo ou torto não quebram', JSON.stringify(tira({ '5': [1] }, 5, 1)) === '{}' && JSON.stringify(tira(null, '1', 5)) === '{}' && JSON.stringify(tira({ '1': 'x' }, '1', 5)) === '{"1":"x"}'); }

// ───── 5. encaixe no robô ─────
const iRes = core.indexOf("const res = await c6Doc27(it, it.ens ? { ensaio: 1 } : {}); if (res.r === 'espera') { /* 1793-USO-INI */");
T('o uso fica dentro do ramo da espera, logo depois da rotina do documento e antes do limite das 8 esperas', iRes > 0 && core.indexOf("/* 1793-USO-FIM */", iRes) < core.indexOf("if (!+GM_getValue('v1750_off', 0)) { let E50 = null;", iRes) && core.indexOf("if (!+GM_getValue('v1750_off', 0)) { let E50 = null;", iRes) - iRes < 1200);
T('o carimbo do passo é guardado na própria trava do 17.64 (uma vez)', (core.match(/L64\.push\(p93 = Date\.now\(\)\)/g) || []).length === 1 && !core.includes('L64.push(Date.now());') && (core.match(/let p93 = 0;/g) || []).length === 1);
T('a função é usada uma vez e fica antes da rotina que a usa', (core.match(/tiraPasso1793\(GM_getValue/g) || []).length === 1 && core.indexOf('/* 1793-FIM */') < core.indexOf('const c6Doc27 = async') && core.indexOf('/* 1793-INI */') > core.indexOf("if (location.host === 'c6.c6consig.com.br' && window.top === window)"));
T('o limite das 8 esperas seguidas (17.50) continua no lugar', core.includes("if (E50.n >= 8) { sessionStorage.removeItem('dins_doc27_esp'); fim({ r: 'erro', d: 'a proposta ' + it.num + ' não apareceu na esteira do C6 depois de 8 tentativas ("));
T('versão', /const VERSAO(_17_93)? = '17\.93';/.test(core) && core.includes("const VERSAO_17_92 = '17.92';") && /GM v1793_off = 1 desliga/.test(core) && (core.match(/globalThis\.__ver1790 = VERSAO;/g) || []).length === 1);

console.log('\n17.93: ' + bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0);
