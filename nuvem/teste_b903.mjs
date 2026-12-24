// Teste SEM ENVIO do B903 (plantão do engenheiro 24/12): o Multicorban devolve a LISTA de benefícios do CPF → a nuvem escolhe a linha
// como o robô (só ATIVO; o benefício do pedido, ou a única matrícula ativa) e pede a ficha pela matrícula. Dados inventados.
// uso: node --no-warnings nuvem/teste_b903.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const fonte = fs.readFileSync(SRC, 'utf8'); const TEM = /mcSegue903/.test(fonte);
const src = fonte.replace('export default {', 'const WORKER8 = {') + '\nexport { f2FlashNuvem, mcFicha, f2MargMcMenor, b812Confere' + (TEM ? ', mcLinhas903, mcEscolhe903' : '') + ' };\n';
const tmp = os.tmpdir() + '/worker_b903_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const CPF = '11144477735', M1 = '1234567890', M2 = '2345678901', M0 = '0123456789', ORG = 'inss0001';
// linha igual à medida em 24/12 13:12 (B901): botão com consultMatricula(<matrícula>,'<órgão>')
const linha = (mat, sit, ddb, aspas) => '<tr><td><button type="button" class="btn btn-label-primary btn-xs" onclick="consultMatricula(' + (aspas ? "'" + mat + "'" : mat) + ",'" + ORG + '\')">Consultar</button></td><td>' + mat + '</td><td>FULANO DE TAL DA SILVA</td><td>1114447773</td><td class="text-success fw-bold">R$ 1.621,00</td><td>32</td><td class="text-warning">' + (ddb || '05/03/2019') + '</td><td class=" fw-bold text-success">' + sit + '</td></tr>';
const lista = (...ls) => '<div class="card"><table class="table"><thead><tr><th>Matrícula</th><th>Nome</th><th>CPF</th><th>Valor do Benefício</th><th>Espécie</th><th>DDB</th><th>Situação</th></tr></thead><tbody>' + ls.join('') + '</tbody></table><script>function consultMatricula(matricula, orgao){ $(\'input[name=dataConsult]\').val(matricula); $(\'#formConsult\').submit() }</script>' + ' '.repeat(300) + '</div>';
const ficha = (nb, marg) => '<div>' + ['Nome Completo|FULANO DE TAL', 'Número Benefício|' + nb, 'Descrição da Espécie|32 - APOSENTADORIA', 'Margem disponível|R$ ' + (marg || '100,00'), 'Situação|ATIVO', 'Banco|341 - ITAU', 'Agencia|1234', 'Conta|123456', 'Tipo de Conta|CONTA CORRENTE'].map(x => '<small>' + x.split('|')[0] + '</small><strong>' + x.split('|')[1] + '</strong>').join('') + ' '.repeat(600) + '</div>';
function mundo(opt, extra) { opt = opt || {};
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE IF NOT EXISTS falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const kv = new Map([['mc_tk', 'tok-inventado'], ['mc_ck', 'cookie-inventado-comprido']]); const M = { n: 0, corpos: [], logins: 0 };
  const env = Object.assign({ MC_LOGIN: 'usuario.inventado', MC_SENHA: 'segredoInventado', MC_FLASH: '1', B901: '0', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, extra || {});
  globalThis.fetch = async (u, init = {}) => { u = String(u);
    if (u.endsWith('/search/consult')) { M.n++; const q = new URLSearchParams(String(init.body || '')); const c = Object.fromEntries(q.entries()); M.corpos.push(c); let r;
      if (c.methodConsult === 'matricula') { if (opt.fichaErro) throw new Error('rede caiu'); r = opt.ficha ? opt.ficha(c) : { hash: ficha(c.dataConsult), code: 0 }; } else r = { hash: opt.lista, code: 0 };
      return new Response(typeof r === 'string' ? r : JSON.stringify(r), { status: 200, headers: { 'content-type': 'application/json' } }); }
    if (u.endsWith('/access/validateLogin')) { M.logins++; return new Response('{"status":true}', { status: 200, headers: { 'content-type': 'application/json', 'set-cookie': 'sessao=valorDaSessaoInventada; path=/' } }); }
    if (u.endsWith('/search/form/inss')) return new Response('<meta name="csrf-token" content="tok-novo"><form><input name="methodOperation"></form>', { status: 200, headers: { 'content-type': 'text/html' } });
    if (u === 'https://app.multicorban.com/') return new Response('<form><input name="csrf_token" value="csrfInventado"></form>', { status: 200, headers: { 'content-type': 'text/html' } });
    return new Response('{"ok":1}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  const lst = async k => { try { return JSON.parse((await env.KV.get(k)) || '[]'); } catch (e) { return []; } };
  const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?1').get(k); return (r && +r.n) || 0; } catch (e) { return 0; } };
  const falhas = () => db.prepare('SELECT cat, linha FROM falhas').all();
  return { env, M, kv, lst, cnt, falhas };
}
const P0 = nb => ({ fone: '5531900000001', cpf: CPF, parc: '100,00', lib: '4.000,00', st: 'digitando', nb: nb || '' });
const nbDe = R => String((R && R['Número Benefício']) || '').replace(/\D/g, '');
{ // A: FLASH — 2 benefícios ativos, o pedido é do 2º → escolhe o do pedido e lê a ficha
  const w = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')) }); const d = { nb: M2 }; const R = await W.mcFicha(w.env, CPF, 'dataBaseOnlineFlash', d); const c2 = w.M.corpos[1] || {};
  T('A01 ficha lida pela lista, do benefício do pedido', !!R && nbDe(R) === M2 && w.M.n === 2, { nb: nbDe(R), n: w.M.n, d });
  T('A02 o 2º pedido é o da tela: matrícula, órgão da linha, mesmo modo (flash), CPF e token', c2.methodOperation === 'dataBaseOnlineFlash' && c2.methodConsult === 'matricula' && c2.dataConsult === M2 && c2.dataOrgao === ORG && c2.CPF === CPF && c2._token === 'tok-inventado' && c2.versaoTela === 'v2', c2);
  T('A03 o 1º pedido continua igual (por CPF)', w.M.corpos[0].methodConsult === 'cpf' && w.M.corpos[0].dataConsult === CPF && w.M.corpos[0].dataOrgao === 'inss', w.M.corpos[0]);
  T('A04 contador da ficha pela lista (flash)', w.cnt('b903_ficha_f') === 1 && w.cnt('b903_duvida_f') === 0 && w.cnt('b903_semficha_f') === 0);
  // pela rotina da flash inteira
  const w2 = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')) }); const P = P0(M1); let erro = ''; try { await W.f2FlashNuvem(w2.env, P); } catch (e) { erro = String(e.message); } const f2 = await w2.lst('log:f2');
  T('A05 f2FlashNuvem: a flash é dada como LIDA e usa o benefício do pedido', P.flashOk === 1 && (w2.M.corpos[1] || {}).dataConsult === M1 && f2.some(l => /flash pela nuvem \(\d+ ms\): lida, \d+ rótulos/.test(l)), { ok: P.flashOk, f2, erro });
  T('A06 f2FlashNuvem: nenhuma linha de "flash sem ficha" e nenhuma falha de flash', (await w2.lst('log:flash')).length === 0 && !w2.falhas().some(x => /NÃO lida/.test(x.linha)), { fl: await w2.lst('log:flash'), f: w2.falhas() });
  const w3 = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')) }); const P3 = Object.assign(P0(''), { ficha: { beneficio: M2 } }); try { await W.f2FlashNuvem(w3.env, P3); } catch (e) {}
  T('A07 o benefício vem da ficha do pedido quando existe', (w3.M.corpos[1] || {}).dataConsult === M2 && P3.flashOk === 1, w3.M.corpos[1]);
}
{ // B: FLASH — 2 matrículas ativas e o pedido sem benefício → não escolhe: tudo como antes, 1 consulta só
  const w = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')) }, { B901: '1' }); const P = P0(''); const r = await W.f2FlashNuvem(w.env, P); const f2 = await w.lst('log:f2'), fl = await w.lst('log:flash');
  T('B01 sem escolha segura: não lida, vai para o Chrome, 1 consulta', r === 'chrome' && P.flashOk === 0 && w.M.n === 1, { r, n: w.M.n });
  T('B02 a linha do log:f2 diz o porquê', f2.length === 1 && /flash pela nuvem \(\d+ ms\): NÃO lida · http 200 · code 0 · lista de 2 linha\(s\) sem escolha segura \(2 ativa\(s\)\)$/.test(f2[0]), f2);
  T('B03 as medições (B897 e B901) continuam saindo', fl.some(l => /flash sem ficha/.test(l)) && fl.some(l => /lista de benefícios \(flash\)/.test(l)), fl);
  T('B04 contador da dúvida', w.cnt('b903_duvida_f') === 1 && w.cnt('b903_ficha_f') === 0);
}
{ // C: consulta normal — 1 ativo + 1 cessado, sem benefício informado → a única matrícula ativa
  const w = mundo({ lista: lista(linha(M2, 'CESSADO'), linha(M1, 'ATIVO')) }); const R = await W.mcFicha(w.env, CPF);
  T('C01 ficha da única matrícula ativa', !!R && nbDe(R) === M1 && w.M.n === 2 && w.M.corpos[1].methodOperation === 'dataBase' && w.M.corpos[1].dataConsult === M1, { nb: nbDe(R), n: w.M.n });
  T('C02 a sessão continua guardada (sem entrada nova)', w.kv.get('mc_ck') === 'cookie-inventado-comprido' && w.kv.get('mc_tk') === 'tok-inventado' && w.M.logins === 0, [...w.kv.entries()]);
  T('C03 contador (consulta normal)', w.cnt('b903_ficha_n') === 1);
}
{ // D: mesma matrícula em 2 linhas ativas → vale uma só, a de DDB mais nova; pede a ficha 1 vez
  const w = mundo({ lista: lista(linha(M1, 'ATIVO', '01/02/2015'), linha(M1, 'ATIVO', '10/11/2021')) }); const R = await W.mcFicha(w.env, CPF);
  T('D01 matrícula repetida conta como uma', !!R && nbDe(R) === M1 && w.M.n === 2, { n: w.M.n });
  if (TEM) { const e = W.mcEscolhe903(W.mcLinhas903(lista(linha(M1, 'ATIVO', '01/02/2015'), linha(M1, 'ATIVO', '10/11/2021'))), ''); T('D02 escolhe a linha de DDB mais nova', !!e && e.ddb === '20211110', e); }
}
{ // E: a ficha que volta é de OUTRO benefício → não aceita; não repete; sessão fica
  const w = mundo({ lista: lista(linha(M1, 'ATIVO')), ficha: () => ({ hash: ficha(M2), code: 0 }) }); const d = {}; const R = await W.mcFicha(w.env, CPF, 'dataBase', d);
  T('E01 ficha de outro benefício não é aceita', R === null && w.M.n === 2 && /outro benefício/.test(String(d.msg)), { R, n: w.M.n, d });
  T('E02 sem entrada nova e contador de sem ficha', w.M.logins === 0 && w.kv.get('mc_ck') === 'cookie-inventado-comprido' && w.cnt('b903_semficha_n') === 1 && w.cnt('b903_ficha_n') === 0);
  const w2 = mundo({ lista: lista(linha(M1, 'ATIVO')), ficha: () => ({ hash: 'Erro ao consultar', code: 500 }) }); const d2 = {}; const R2 = await W.mcFicha(w2.env, CPF, 'dataBaseOnlineFlash', d2);
  T('E03 ficha que não vem (erro do site) → nada lido, com o motivo', R2 === null && w2.M.n === 2 && /lista→ficha: http 200 · code 500/.test(String(d2.msg)), d2);
  const w3 = mundo({ lista: lista(linha(M1, 'ATIVO')), fichaErro: 1 }); let erro = ''; let R3 = 'x'; const d3 = {}; try { R3 = await W.mcFicha(w3.env, CPF, 'dataBaseOnlineFlash', d3); } catch (e) { erro = String(e.message); }
  T('E04 rede que cai no 2º pedido não derruba a consulta', R3 === null && !erro && /lista→ficha/.test(String(d3.erro)), { R3, erro, d3 });
}
{ // F: o benefício do pedido não está na lista, ou está CESSADO/INATIVO → não pede ficha nenhuma
  const w = mundo({ lista: lista(linha(M1, 'ATIVO')) }); const R = await W.mcFicha(w.env, CPF, 'dataBaseOnlineFlash', { nb: M2 }); T('F01 benefício do pedido fora da lista: nada, 1 consulta', R === null && w.M.n === 1 && w.cnt('b903_duvida_f') === 1, { n: w.M.n });
  const w2 = mundo({ lista: lista(linha(M1, 'CESSADO'), linha(M2, 'ATIVO')) }); const R2 = await W.mcFicha(w2.env, CPF, 'dataBaseOnlineFlash', { nb: M1 }); T('F02 benefício do pedido cessado: nada (não troca pelo outro)', R2 === null && w2.M.n === 1, { n: w2.M.n });
  const w3 = mundo({ lista: lista(linha(M1, 'INATIVO'), linha(M2, 'CESSADO')) }); const R3 = await W.mcFicha(w3.env, CPF); T('F03 nenhuma linha ativa (INATIVO não é ATIVO): nada', R3 === null && w3.M.n === 1, { n: w3.M.n });
  const w4 = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')) }); const R4 = await W.mcFicha(w4.env, CPF); T('F04 consulta normal com 2 matrículas ativas e sem benefício: nada, 1 consulta, sessão fica', R4 === null && w4.M.n === 1 && w4.M.logins === 0 && w4.cnt('b903_duvida_n') === 1, { n: w4.M.n, l: w4.M.logins });
}
{ // G: desligado → exatamente como antes
  const w = mundo({ lista: lista(linha(M1, 'ATIVO')) }, { B903: '0' }); const R = await W.mcFicha(w.env, CPF); T('G01 desligado, consulta normal: nada lido, 2 consultas por CPF e sessão renovada', R === null && w.M.n === 2 && w.M.corpos.every(c => c.methodConsult === 'cpf') && w.kv.get('mc_tk') === '', { n: w.M.n, tk: w.kv.get('mc_tk') });
  const w2 = mundo({ lista: lista(linha(M1, 'ATIVO')) }, { B903: '0' }); const P = P0(M1); const r = await W.f2FlashNuvem(w2.env, P); const f2 = await w2.lst('log:f2');
  T('G02 desligado, flash: não lida, 1 consulta, linha de sempre', r === 'chrome' && P.flashOk === 0 && w2.M.n === 1 && /NÃO lida · http 200 · code 0 · $/.test(f2[0] || ''), { r, n: w2.M.n, f2 });
  T('G03 desligado: nenhum contador novo', w.cnt('b903_ficha_n') + w.cnt('b903_duvida_n') + w2.cnt('b903_duvida_f') + w2.cnt('b903_ficha_f') === 0);
}
{ // H: CPF de um benefício só (a ficha vem direto) → nada muda
  const w = mundo({ lista: ficha(M1) }); const R = await W.mcFicha(w.env, CPF); T('H01 ficha direta: 1 consulta, lida como antes', !!R && nbDe(R) === M1 && w.M.n === 1 && w.cnt('b903_ficha_n') === 0, { n: w.M.n });
  const w2 = mundo({ lista: '<div><table><tr><td>Sem resultado</td></tr></table>' + ' '.repeat(600) + '</div>' }); const R2 = await W.mcFicha(w2.env, CPF); T('H02 resposta que não é ficha nem lista: como antes (2 consultas, sessão renovada)', R2 === null && w2.M.n === 2 && w2.kv.get('mc_tk') === '', { n: w2.M.n });
}
{ // I: matrícula com zero à esquerda (entre aspas no botão) e número do benefício com pontuação na ficha
  const w = mundo({ lista: lista(linha(M0, 'ATIVO', '', 1)), ficha: c => ({ hash: ficha('012.345.678-9'), code: 0 }) }); const R = await W.mcFicha(w.env, CPF);
  T('I01 zero à esquerda: manda a matrícula como está na tela e aceita a ficha', !!R && w.M.corpos[1].dataConsult === M0, { c: w.M.corpos[1], R: !!R });
}
{ // J: quem pede a tabela de empréstimos (troca) recebe a página da FICHA, não a da lista
  const w = mundo({ lista: lista(linha(M1, 'ATIVO')) }); const d = { querHash: 1 }; await W.mcFicha(w.env, CPF, 'dataBase', d); T('J01 querHash: devolve a página da ficha', /Número Benefício/.test(String(d.hash)) && !/consultMatricula/.test(String(d.hash)), String(d.hash).slice(0, 80));
}
{ // L: quem confere a margem do Multicorban passa o benefício do pedido → na lista, só a linha dele
  const fm = c => ({ hash: ficha(c.dataConsult, c.dataConsult === M2 ? '80,00' : '900,00'), code: 0 });
  const w = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')), ficha: fm }, { MC_MARGEM: '1' }); const v = await W.f2MargMcMenor(w.env, CPF, { margem: 500, beneficio: M2 }, 1);
  T('L01 margem menor: lê a ficha do benefício do pedido (R$ 80 < R$ 500)', v === 80 && (w.M.corpos[1] || {}).dataConsult === M2, { v, c: w.M.corpos[1] });
  const w2 = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')), ficha: fm }, { MC_MARGEM: '1' }); const v2 = await W.f2MargMcMenor(w2.env, CPF, { margem: 500, beneficio: '9876543210' }, 1);
  T('L02 margem menor: benefício do pedido fora da lista → nada (não usa a margem de outro benefício)', v2 === null && w2.M.n === 1, { v2, n: w2.M.n });
  const w3 = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')), ficha: c => ({ hash: ficha(c.dataConsult, '100,00'), code: 0 }) }, { MC_MARGEM: '1' }); const P = Object.assign(P0(M1), { marg: '100,00' }); const r3 = await W.b812Confere(w3.env, P);
  T('L03 conferência antes de digitar: usa a linha do benefício do pedido e confirma a margem', r3 === '' && P.b812ok === 1 && (w3.M.corpos[1] || {}).dataConsult === M1, { r3, ok: P.b812ok, c: w3.M.corpos[1] });
  const w4 = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')) }, { MC_MARGEM: '1', B903: '0' }); const P4 = Object.assign(P0(M1), { marg: '100,00' }); const r4 = await W.b812Confere(w4.env, P4);
  T('L90 desligado: "o Multicorban não respondeu", como antes', r4 === '' && !P4.b812ok && (await w4.lst('log:f2')).some(l => /B812: o Multicorban não respondeu antes de digitar/.test(l)), await w4.lst('log:f2'));
}
if (TEM) { // K: leitura das linhas
  const L = W.mcLinhas903(lista(linha(M1, 'ATIVO', '05/03/2019'), linha(M2, 'CESSADO'), '<tr><td>linha sem botão</td></tr>'));
  T('K01 lê só as linhas com o botão: matrícula, órgão, situação e DDB', L.length === 2 && L[0].mat === M1 && L[0].orgao === ORG && L[0].ativo === true && L[0].ddb === '20190305' && L[1].ativo === false, L);
  T('K02 escolha: benefício pedido; sem benefício e 1 ativa; 2 ativas = nada', W.mcEscolhe903(L, M1).mat === M1 && W.mcEscolhe903(L, '').mat === M1 && W.mcEscolhe903(L, M2) === null && W.mcEscolhe903(W.mcLinhas903(lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO'))), '') === null && W.mcEscolhe903([], '') === null);
  T('K03 página sem lista ou vazia: nenhuma linha', W.mcLinhas903('').length === 0 && W.mcLinhas903(ficha(M1)).length === 0 && W.mcLinhas903(null).length === 0);
}
console.log('teste_b903: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
