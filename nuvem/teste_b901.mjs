// Teste SEM ENVIO do B901 (plantão do engenheiro 24/12): medição da LISTA de benefícios que o Multicorban devolve no lugar da ficha
// (esqueleto da linha no log:flash, esqueleto da tela de consulta no KV mc901_form). Nada do fluxo muda. Dados inventados.
// uso: node --no-warnings nuvem/teste_b901.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const fonte = fs.readFileSync(SRC, 'utf8'); const TEM = /mcLista901/.test(fonte);
const src = fonte.replace('export default {', 'const WORKER8 = {') + '\nexport { f2FlashNuvem, mcFicha, mcEntra' + (TEM ? ', mcEsq901, mcForm901, mcLista901' : '') + ' };\n';
const tmp = os.tmpdir() + '/worker_b901_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const NOME = 'FULANO DE TAL DA SILVA', CPF = '11144477735', MAT1 = '1234567890', MAT2 = '2345678901';
const linhaL = (mat, sit) => '<tr class="linha-b">\n <td><button type="button" class="btn btn-sm btn-primary consultaMatricula" data-matricula="' + mat + '" data-cpf="' + CPF + '" data-nome="' + NOME + '" title="' + NOME + '" onclick="consultaBeneficio(\'' + mat + '\', \'inss\', \'' + NOME + '\')">Consultar</button></td>\n <td>' + mat + '</td><td>' + NOME + '</td><td>' + CPF + '</td><td>R$ 1.621,00</td><td>32</td><td>05/03/2019</td><td>' + sit + '</td></tr>';
const LISTA = '<div class="card"><h5>INSS</h5><form id="fLista" action="/search/consult" method="post"><input type="hidden" name="_token" value="abc"></form><table class="table"><thead><tr><th>Matrícula</th><th>Nome</th><th>CPF</th><th>Valor do Benefício</th><th>Espécie</th><th>DDB</th><th>Situação</th></tr></thead><tbody>' + linhaL(MAT1, 'ATIVO') + linhaL(MAT2, 'CESSADO') + '</tbody></table><script>function consultaBeneficio(m, o, n) { $.post("/search/consult", { methodConsult: "matricula", dataConsult: m, cliente: "' + NOME + '", ref: 778899 }); }</script>' + ' '.repeat(300) + '</div>';
const FICHA = '<div>' + ['Nome Completo|FULANO DE TAL', 'Número Benefício|1234567890', 'Descrição da Espécie|32 - APOSENTADORIA', 'Margem disponível|R$ 100,00', 'Situação|ATIVO', 'Banco|341 - ITAU', 'Agencia|1234', 'Conta|123456', 'Tipo de Conta|CONTA CORRENTE'].map(x => '<small>' + x.split('|')[0] + '</small><strong>' + x.split('|')[1] + '</strong>').join('') + ' '.repeat(600) + '</div>';
const TOKEN = 'TokInventado0123456789abcdefXYZ';
const TELA = '<html><head><meta name="csrf-token" content="' + TOKEN + '"><script src="/assets/js/app.min.js?v=20261201"></script><script src="https://cdn.exemplo.com/jquery-3.6.0.min.js"></script><script src="/assets/js/search/consulta-inss.js?v=77"></script></head><body><span class="usuario">' + 'OPERADOR DE TESTE' + ' usuario.inventado fulano@exemplo.com</span><form id="formConsulta"><input type="radio" name="methodOperation" value="dataBase" id="offline"><input type="radio" name="methodConsult" value="cpf" id="cpf"><input type="radio" name="methodConsult" value="matricula" id="matricula"><input id="input"><button id="localizar">Localizar</button></form><script>$(document).on("click", ".consultaMatricula", function () { var m = $(this).data("matricula"); $.ajax({ url: "/search/consult", type: "POST", data: { _token: "' + TOKEN + '", methodOperation: $("input[name=methodOperation]:checked").val(), methodConsult: "matricula", dataConsult: m, telefone: 31999990000 } }); });</script></body></html>';
function mundo(resp, extra, opt) { opt = opt || {};
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE IF NOT EXISTS falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const kv = new Map(opt.semSessao ? [] : [['mc_tk', 'tok-inventado'], ['mc_ck', 'cookie-inventado-comprido']]); const M = { n: 0, corpo: '', logins: 0, telas: 0, puts: [] };
  const env = Object.assign({ MC_LOGIN: 'usuario.inventado', MC_SENHA: 'segredoInventado', MC_FLASH: '1', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { M.puts.push(k); kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, extra || {});
  globalThis.fetch = async (u, init = {}) => { u = String(u);
    if (u.endsWith('/search/consult')) { M.n++; M.corpo = String(init.body || ''); const r = typeof resp === 'function' ? resp(M.n) : resp; return new Response(typeof r === 'string' ? r : JSON.stringify(r), { status: 200, headers: { 'content-type': 'application/json' } }); }
    if (u.endsWith('/access/validateLogin')) { M.logins++; return new Response('{"status":true}', { status: 200, headers: { 'content-type': 'application/json', 'set-cookie': 'sessao=valorDaSessaoInventada; path=/' } }); }
    if (u.endsWith('/search/form/inss')) { M.telas++; return new Response(opt.tela === undefined ? TELA : opt.tela, { status: 200, headers: { 'content-type': 'text/html' } }); }
    if (u === 'https://app.multicorban.com/') return new Response('<form><input name="csrf_token" value="csrfInventado"><input name="login"><input name="senha"></form>', { status: 200, headers: { 'content-type': 'text/html', 'set-cookie': 'pre=1; path=/' } });
    return new Response('{"ok":1}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  const lista = async k => { try { return JSON.parse((await env.KV.get(k)) || '[]'); } catch (e) { return []; } };
  const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?1').get(k); return (r && +r.n) || 0; } catch (e) { return 0; } };
  const falhas = () => db.prepare('SELECT cat, linha FROM falhas').all();
  return { env, M, kv, lista, cnt, falhas };
}
const P0 = () => ({ fone: '5531900000001', cpf: CPF, parc: '100,00', lib: '4.000,00', st: 'digitando' });
const SUJO = new RegExp([NOME, 'FULANO', CPF, MAT1, MAT2, '1\\.621', '05/03/2019', 'usuario\\.inventado', 'fulano@', '778899', TOKEN, '31999990000', 'segredoInventado'].join('|'));
const so901 = v => v.filter(l => /lista de benef/.test(l));
for (const liga of [true, false]) { const E = liga ? {} : { B901: '0' }; const q = liga ? 'B901' : 'B901=0';
  { // A: caso real 24/12 — a flash devolve { hash: <lista com Consultar>, code: 0 }
    const w = mundo({ hash: LISTA, code: 0 }, E); const P = P0(); const r = await W.f2FlashNuvem(w.env, P);
    const f2 = await w.lista('log:f2'), fl = await w.lista('log:flash'), ln = so901(fl);
    T('A01 [' + q + '] flash com a lista segue como antes: não lida, vai para o Chrome, 1 consulta só', r === 'chrome' && P.flashOk === 0 && w.M.n === 1 && /dataBaseOnlineFlash/.test(w.M.corpo), { r, ok: P.flashOk, n: w.M.n });
    T('A02 [' + q + '] a linha do log:f2 é a de sempre', f2.length === 1 && /^\d\d:\d\d:\d\d 0001 flash pela nuvem \(\d+ ms\): NÃO lida · http 200 · code 0 · $/.test(f2[0]), f2);
    T('A03 [' + q + '] 1 falha só, a de sempre', w.falhas().length === 1 && w.falhas()[0].cat === 'f2', w.falhas());
    T('A04 [' + q + '] a linha da B897 continua saindo', fl.filter(l => /flash sem ficha/.test(l)).length === 1, fl);
    if (liga) {
      T('A05 1 linha nova: lista de benefícios (flash), 2 linhas com Consultar, colunas', ln.length === 1 && /^\d\d:\d\d:\d\d lista de benefícios \(flash\) · 2 linha\(s\) com Consultar · \d+ letras · colunas Matrícula\|Nome\|CPF\|Valor do Benefício\|Espécie\|DDB\|Situação · linha 1: <tr/.test((ln[0] || '')), ln);
      T('A06 o esqueleto mostra o botão: classe, atributos e a função do clique', /class="btn btn-sm btn-primary consultaMatricula"/.test((ln[0] || '')) && /data-matricula="9{10}"/.test((ln[0] || '')) && /onclick="consultaBeneficio\('9{10}', 'inss', '#t\d+'\)"/.test((ln[0] || '')) && />Consultar</.test((ln[0] || '')), ln);
      T('A07 textos das células viram marcas (#dN, #tN, #data)', /<td>#d10<\/td>/.test((ln[0] || '')) && /<td>#t\d+<\/td>/.test((ln[0] || '')) && /<td>#data<\/td>/.test((ln[0] || '')) && /<td>#d2<\/td>/.test((ln[0] || '')), ln);
      T('A08 o formulário e o script que vieram junto aparecem', /formulários: <form id="fLista" action="\/search\/consult" method="post">/.test((ln[0] || '')) && /script: function consultaBeneficio\(m, o, n\) \{ \$\.post\("\/search\/consult", \{ methodConsult: "matricula", dataConsult: m/.test((ln[0] || '')), ln);
      T('A09 SEM dado de cliente: nome, CPF, matrícula, valor, data e números de verdade não aparecem', !SUJO.test((ln[0] || '')) && !/\d(?<!9)/.test((ln[0] || '').replace(/^\d\d:\d\d:\d\d/, '').replace(/#[dt]\d+/g, '').replace(/\d+ linha\(s\)|\d+ letras|linha 1/g, '').replace(/9/g, '')), ln);
      T('A10 contador da flash', w.cnt('b901_lista_f') === 1 && w.cnt('b901_lista_n') === 0, [w.cnt('b901_lista_f'), w.cnt('b901_lista_n')]);
      T('A11 a linha nova não vira falha (não passa pelo registro de falhas)', w.falhas().length === 1);
      // 2ª flash em menos de 30 min: conta, mas não escreve outra linha
      const P2 = P0(); await W.f2FlashNuvem(w.env, P2); const fl2 = await w.lista('log:flash');
      T('A12 2ª lista em menos de 30 min: conta de novo e NÃO repete a linha', so901(fl2).length === 1 && w.cnt('b901_lista_f') === 2, { n: so901(fl2).length, c: w.cnt('b901_lista_f') });
      // passados os 30 min (marca apagada): escreve de novo
      w.kv.delete('mc901_l_f'); await W.f2FlashNuvem(w.env, P0()); T('A13 depois da marca vencer, escreve de novo', so901(await w.lista('log:flash')).length === 2);
    } else { T('A90 [' + q + '] desligado: nenhuma linha nova, nenhum contador, nenhuma marca', ln.length === 0 && w.cnt('b901_lista_f') === 0 && !w.kv.has('mc901_l_f') && !w.kv.has('mc901_form'), { ln, k: [...w.kv.keys()] }); }
  }
  { // B: consulta normal (dataBase) com a lista → continua devolvendo nada, com as 2 tentativas de sempre; linha "(consulta normal)"
    const w = mundo({ hash: LISTA, code: 0 }, E); const R = await W.mcFicha(w.env, CPF); const fl = await w.lista('log:flash'), ln = so901(fl);
    T('B01 [' + q + '] consulta normal com a lista: devolve nada e consulta 2 vezes, como antes', R === null && w.M.n === 2 && /methodOperation=dataBase&/.test(w.M.corpo), { R, n: w.M.n });
    T('B02 [' + q + '] a sessão é renovada como antes (mc_ck e mc_tk zerados)', w.kv.get('mc_tk') === '' || w.M.logins >= 1, [...w.kv.entries()].map(x => x[0]));
    if (liga) { T('B03 1 linha só (a 2ª tentativa conta e não repete)', ln.length === 1 && /lista de benefícios \(consulta normal\) · 2 linha\(s\)/.test((ln[0] || '')) && !SUJO.test((ln[0] || '')), ln); T('B04 contador da consulta normal = 2', w.cnt('b901_lista_n') === 2 && w.cnt('b901_lista_f') === 0, w.cnt('b901_lista_n')); }
    else T('B90 [' + q + '] desligado: nada', ln.length === 0 && w.cnt('b901_lista_n') === 0, ln);
  }
  { // C: ficha lida → nada de novo
    const w = mundo({ hash: FICHA, code: 200 }, E); const R = await W.mcFicha(w.env, CPF); const fl = await w.lista('log:flash');
    T('C01 [' + q + '] ficha lida como antes', !!R && R['Margem disponível'] === 'R$ 100,00' && w.M.n === 1, R);
    T('C02 [' + q + '] nada no log:flash, nenhum contador', fl.length === 0 && w.cnt('b901_lista_n') === 0, fl);
  }
  { // D: hash grande que não é lista nem ficha (sem Consultar) → nada de novo
    const w = mundo({ hash: '<div><table><tr><td>Sem resultado para a pesquisa</td></tr></table>' + ' '.repeat(600) + '</div>', code: 0 }, E); const R = await W.mcFicha(w.env, CPF, 'dataBaseOnlineFlash', {}); const fl = await w.lista('log:flash');
    T('D01 [' + q + '] sem botão Consultar: nada de novo', R === null && so901(fl).length === 0 && w.cnt('b901_lista_f') === 0 && w.M.n === 1, fl);
  }
  { // E: KV que falha na gravação da medição não derruba a consulta
    const w = mundo({ hash: LISTA, code: 0 }, E); const get0 = w.env.KV.get; w.env.KV.get = async k => { if (/^mc901_l_/.test(k)) throw new Error('KV fora'); return get0(k); };   /* só a LEITURA falha: gravação recusada ficaria na reserva de memória do worker e sujaria os outros casos */
    let R = 'x', erro = ''; try { R = await W.mcFicha(w.env, CPF, 'dataBaseOnlineFlash', {}); } catch (e) { erro = String(e.message); }
    T('E01 [' + q + '] erro na medição não vira erro da consulta', R === null && !erro && w.M.n === 1, { R, erro, n: w.M.n });
  }
  { // F: lista com HTML torto (sem fechar marcas, atributo sem aspas, aspas trocadas) não quebra
    const torto = '<table><tr><td><a href=javascript:void(0) onclick=\'abre("' + MAT1 + '","' + NOME + '")\' data-x=' + MAT1 + '>Consultar</a><td>' + NOME + '<td>' + CPF + '</tr><tr><td>resto' + ' '.repeat(600);
    const w = mundo({ hash: torto, code: 0 }, E); let erro = ''; let R = 'x'; try { R = await W.mcFicha(w.env, CPF, 'dataBaseOnlineFlash', {}); } catch (e) { erro = String(e.message); } const ln = so901(await w.lista('log:flash'));
    T('F01 [' + q + '] HTML torto: a consulta termina igual', R === null && !erro, { R, erro });
    if (liga) T('F02 HTML torto: a linha sai e sem nome nem CPF', ln.length === 1 && !new RegExp(NOME + '|' + CPF).test((ln[0] || '')) && /onclick="abre\('9{10}','#t\d+'\)"/.test((ln[0] || '')), ln);
  }
  { // G: entrada no Multicorban → esqueleto da tela de consulta no KV, 1 vez a cada 6 h
    const w = mundo({ hash: FICHA, code: 200 }, E, { semSessao: 1 }); const c = await W.mcEntra(w.env, {});
    T('G01 [' + q + '] a entrada funciona como antes (cookie e token guardados)', !!c && /sessao=valorDaSessaoInventada/.test(c) && w.kv.get('mc_ck') === c && w.kv.get('mc_tk') === TOKEN, { c, tk: w.kv.get('mc_tk') });
    if (liga) { let F = null; try { F = JSON.parse(w.kv.get('mc901_form')); } catch (e) {}
      T('G02 esqueleto guardado: arquivos de script e trechos', !!F && F.srcs.length === 3 && F.srcs.some(s => /consulta-inss\.js/.test(s)) && F.trechos.length >= 2 && F.tam > 900, F);
      T('G03 os trechos mostram o clique do botão e o pedido', !!F && F.trechos.some(t => /\.consultaMatricula/.test(t) && /methodConsult: "matricula", dataConsult: m/.test(t)), F && F.trechos);
      T('G04 sem token, sem usuário, sem e-mail, sem telefone', !!F && !SUJO.test(JSON.stringify(F)) && !/OPERADOR DE TESTE/.test(JSON.stringify(F)) && /<token>/.test(JSON.stringify(F)), F);
      const t1 = F && F.t; w.kv.delete('mc_ck'); await W.mcEntra(w.env, {}); let F2 = null; try { F2 = JSON.parse(w.kv.get('mc901_form')); } catch (e) {}
      T('G05 2ª entrada em menos de 6 h: não grava de novo', !!F2 && F2.t === t1 && w.M.puts.filter(k => k === 'mc901_form').length === 1, w.M.puts);
      w.kv.set('mc901_form', JSON.stringify(Object.assign({}, F2, { t: Date.now() - 7 * 3600000 }))); await W.mcEntra(w.env, {}); T('G06 depois de 6 h grava de novo', w.M.puts.filter(k => k === 'mc901_form').length === 2, w.M.puts);
    } else T('G90 [' + q + '] desligado: nada guardado', !w.kv.has('mc901_form'), [...w.kv.keys()]);
  }
  { // H: tela de consulta sem nada do que se procura, ou KV fora → a entrada continua igual
    const w = mundo({ hash: FICHA, code: 200 }, E, { semSessao: 1, tela: '<html><meta name="csrf-token" content="' + TOKEN + '"><form><input name="methodOperation"></form></html>' }); const get0 = w.env.KV.get; w.env.KV.get = async k => { if (k === 'mc901_form') throw new Error('KV fora'); return get0(k); };
    let c = '', erro = ''; try { c = await W.mcEntra(w.env, {}); } catch (e) { erro = String(e.message); }
    T('H01 [' + q + '] leitura do KV fora na medição e tela sem nada: a entrada funciona', !!c && !erro && w.kv.get('mc_tk') === TOKEN, { c, erro });
    if (liga) { let F = null; try { F = JSON.parse(w.kv.get('mc901_form')); } catch (e) {} T('H02 tela sem script: guarda vazio, sem quebrar', !F || (Array.isArray(F.srcs) && F.srcs.length === 0), F); }
  }
}
if (TEM) { // I: o esqueleto, direto
  const e1 = W.mcEsq901({}, '<tr><td><input type="hidden" name="matricula" value="' + MAT1 + '"><input type="hidden" name="orgao" value="inss"><input name="n" value="' + NOME + '"><!-- ' + NOME + ' --></td><td> ' + NOME + ' </td></tr>');
  T('I01 valor de campo: número vira #dN, palavra curta minúscula fica, nome vira #tN, comentário some', /name="matricula" value="#d10"/.test(e1) && /name="orgao" value="inss"/.test(e1) && /name="n" value="#t\d+"/.test(e1) && !/FULANO/.test(e1), e1);
  const e2 = W.mcEsq901({}, '<a href="/search/detalhe/' + MAT1 + '?cpf=' + CPF + '" class="x">Consultar</a>');
  T('I02 endereço: os números viram 9', /href="\/search\/detalhe\/9{10}\?cpf=9{11}"/.test(e2), e2);
  const f = W.mcForm901({ MC_LOGIN: 'usuario.inventado', MC_SENHA: 'segredoInventado' }, 'x'.repeat(50) + ' matricula ' + 'k'.repeat(40) + ' usuario.inventado segredoInventado ' + NOME, '');
  T('I03 tela: usuário, senha, nome e sequência comprida mascarados', f.trechos.length >= 1 && !/usuario\.inventado|segredoInventado|FULANO/.test(JSON.stringify(f)) && /<\d+>/.test(JSON.stringify(f)), f);
}
console.log('teste_b901: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
