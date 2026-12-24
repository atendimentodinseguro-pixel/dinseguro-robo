// Teste SEM ENVIO do B906 (plantão do engenheiro 24/12): a 2ª tentativa da consulta FLASH pela nuvem vai pela MATRÍCULA do benefício
// do pedido, como o robô faz; a 1ª continua pelo CPF. Dados inventados.
// uso: node --no-warnings nuvem/teste_b906.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const fonte = fs.readFileSync(SRC, 'utf8');
const src = fonte.replace('export default {', 'const WORKER8 = {') + '\nexport { f2FlashNuvem, mcFicha };\n';
const tmp = os.tmpdir() + '/worker_b906_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const CPF = '11144477735', M1 = '1234567890', M2 = '2345678901', M0 = '0012345678', ORG = 'inss0001';
const NADA = { mensagem: 'Não foram encontrado dados para essa solicitação.', code: 1 };   // resposta medida em 24/12 (log:flash da B897)
const linha = (mat, sit) => '<tr><td><button type="button" class="btn btn-label-primary btn-xs" onclick="consultMatricula(' + mat + ",'" + ORG + '\')">Consultar</button></td><td>' + mat + '</td><td>FULANO DE TAL DA SILVA</td><td>1114447773</td><td class="text-success fw-bold">R$ 1.621,00</td><td>32</td><td class="text-warning">05/03/2019</td><td class=" fw-bold text-success">' + sit + '</td></tr>';
const lista = (...ls) => '<div class="card"><table class="table"><thead><tr><th>Matrícula</th><th>Nome</th><th>CPF</th><th>Valor do Benefício</th><th>Espécie</th><th>DDB</th><th>Situação</th></tr></thead><tbody>' + ls.join('') + '</tbody></table>' + ' '.repeat(300) + '</div>';
const ficha = (nb, marg, semNb) => '<div>' + ['Nome Completo|FULANO DE TAL'].concat(semNb ? [] : ['Número Benefício|' + nb]).concat(['Descrição da Espécie|32 - APOSENTADORIA', 'Margem disponível|R$ ' + (marg || '100,00'), 'Situação|ATIVO', 'Banco|341 - ITAU', 'Agencia|1234', 'Conta|123456', 'Tipo de Conta|CONTA CORRENTE', 'Data do extrato|24/12/2026']).map(x => '<small>' + x.split('|')[0] + '</small><strong>' + x.split('|')[1] + '</strong>').join('') + ' '.repeat(600) + '</div>';
// opt.cpf(c) = o que o Multicorban responde à consulta pelo CPF; opt.mat(c) = à consulta pela matrícula
function mundo(opt, extra) { opt = opt || {};
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE IF NOT EXISTS f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE IF NOT EXISTS falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const kv = new Map([['mc_tk', 'tok-inventado'], ['mc_ck', 'cookie-inventado-comprido']]); const M = { n: 0, corpos: [], logins: 0 };
  const env = Object.assign({ MC_LOGIN: 'usuario.inventado', MC_SENHA: 'segredoInventado', MC_FLASH: '1', B901: '0', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, extra || {});
  globalThis.fetch = async (u, init = {}) => { u = String(u);
    if (u.endsWith('/search/consult')) { M.n++; const q = new URLSearchParams(String(init.body || '')); const c = Object.fromEntries(q.entries()); M.corpos.push(c);
      const r = c.methodConsult === 'matricula' ? (opt.mat ? opt.mat(c) : { hash: ficha(c.dataConsult), code: 0 }) : (opt.cpf ? opt.cpf(c) : NADA);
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
const P0 = (nb, x) => Object.assign({ fone: '5531900000001', cpf: CPF, parc: '100,00', lib: '4.000,00', st: 'digitando', nb: nb || '' }, x || {});
const nbDe = R => String((R && R['Número Benefício']) || '').replace(/\D/g, '');
const flashLinhas = f2 => f2.filter(l => /flash pela nuvem/.test(l));

{ // A: 1ª tentativa — continua pelo CPF, igual a antes
  const w = mundo(); const P = P0(M1); const r = await W.f2FlashNuvem(w.env, P); const f2 = await w.lst('log:f2'); const c = w.M.corpos[0] || {};
  T('A01 1ª tentativa: a consulta vai pelo CPF (como antes), 1 consulta só', w.M.n === 1 && c.methodConsult === 'cpf' && c.dataConsult === CPF && c.methodOperation === 'dataBaseOnlineFlash', { n: w.M.n, c });
  T('A02 o Multicorban respondeu "não foram encontrados dados": flash não lida, segue o caminho de sempre', r === 'chrome' && P.flashOk === 0 && +P.flashT > 0, { r, ok: P.flashOk });
  T('A03 a linha da falha agora DIZ o que o Multicorban respondeu, sem "pela matrícula"', flashLinhas(f2).length === 1 && /NÃO lida · http 200 · code 1 · Não foram encontrado dados para essa solicitação\.$/.test(flashLinhas(f2)[0]), f2);
  T('A04 conta como tentativa pelo CPF que não leu', w.cnt('b906_cpf_nao') === 1 && w.cnt('b906_mat_ok') + w.cnt('b906_mat_nao') + w.cnt('b906_cpf_ok') === 0, { n: w.cnt('b906_cpf_nao') }); }

{ // B: 2ª tentativa (FLASH_FALHA marca flash2) — pela MATRÍCULA do benefício do pedido
  const w = mundo(); const P = P0(M1, { flash2: 1 }); const r = await W.f2FlashNuvem(w.env, P); const f2 = await w.lst('log:f2'); const c = w.M.corpos[0] || {};
  T('B01 2ª tentativa: a consulta vai pela matrícula do pedido, com o CPF de apoio, na operação da flash', w.M.n === 1 && c.methodConsult === 'matricula' && c.dataConsult === M1 && c.CPF === CPF && c.methodOperation === 'dataBaseOnlineFlash' && c.dataOrgao === 'inss' && c.versaoTela === 'v2' && c._token === 'tok-inventado', { n: w.M.n, c });
  T('B02 a flash é LIDA e a nuvem segue a regra da flash (digita com a conta da flash)', P.flashOk === 1 && r === 'digita' && P.contaFlash === 1 && (P.conta || {}).conta === '123456' && P.margFlash === 100, { r, ok: P.flashOk, conta: P.conta, m: P.margFlash });
  T('B03 o registro diz "lida … · pela matrícula" e não nasce falha nem linha de "flash sem ficha"', flashLinhas(f2).length === 1 && /flash pela nuvem \(\d+ ms\): lida, \d+ rótulos · pela matrícula$/.test(flashLinhas(f2)[0]) && (await w.lst('log:flash')).length === 0 && !w.falhas().some(x => /NÃO lida/.test(x.linha)), { f2, fl: await w.lst('log:flash'), f: w.falhas() });
  T('B04 conta como tentativa pela matrícula que leu', w.cnt('b906_mat_ok') === 1 && w.cnt('b906_mat_nao') + w.cnt('b906_cpf_ok') + w.cnt('b906_cpf_nao') === 0, { ok: w.cnt('b906_mat_ok') });
  // benefício guardado na ficha do pedido (e não em nb)
  const w2 = mundo(); const P2 = P0('', { flash2: 1, ficha: { beneficio: M2 } }); await W.f2FlashNuvem(w2.env, P2);
  T('B05 o benefício vem da ficha do pedido quando é lá que ele está', (w2.M.corpos[0] || {}).methodConsult === 'matricula' && (w2.M.corpos[0] || {}).dataConsult === M2 && P2.flashOk === 1, w2.M.corpos[0]);
  // zeros à esquerda
  const w3 = mundo({ mat: c => ({ hash: ficha('00' + c.dataConsult), code: 0 }) }); const P3 = P0(M0, { flash2: 1 }); await W.f2FlashNuvem(w3.env, P3);
  T('B06 benefício com zeros à esquerda: vai sem os zeros (como o botão da tela) e a ficha com zeros confere', (w3.M.corpos[0] || {}).dataConsult === '12345678' && P3.flashOk === 1, { c: w3.M.corpos[0], ok: P3.flashOk });
  // margem da flash menor que a parcela continua indo para a regra de sempre
  const w4 = mundo({ mat: c => ({ hash: ficha(c.dataConsult, '10,00'), code: 0 }) }, { F2_AJUSTE: '0' }); const P4 = P0(M1, { flash2: 1 }); let r4 = ''; try { r4 = await W.f2FlashNuvem(w4.env, P4); } catch (e) { r4 = 'erro ' + e.message; }
  T('B07 flash lida pela matrícula com margem MENOR que a parcela: não digita (regra de sempre da flash)', P4.flashOk === 1 && P4.margFlash === 10 && r4 !== 'digita', { r4, m: P4.margFlash }); }

{ // C: 2ª tentativa pela matrícula que também não lê
  const w = mundo({ mat: () => NADA }); const P = P0(M1, { flash2: 1 }); const r = await W.f2FlashNuvem(w.env, P); const f2 = await w.lst('log:f2'), fl = await w.lst('log:flash');
  T('C01 a matrícula também veio sem dados: UMA consulta só (consulta paga não repete, nem volta ao CPF)', w.M.n === 1 && (w.M.corpos[0] || {}).methodConsult === 'matricula' && r === 'chrome' && P.flashOk === 0, { n: w.M.n, r });
  T('C02 a falha diz o motivo e que foi pela matrícula', flashLinhas(f2).length === 1 && /NÃO lida · http 200 · code 1 · Não foram encontrado dados para essa solicitação\. · pela matrícula$/.test(flashLinhas(f2)[0]) && w.falhas().some(x => /NÃO lida/.test(x.linha)), { f2, f: w.falhas() });
  T('C03 a medição do log:flash marca "(pela matrícula)" e conta', fl.length === 1 && /flash sem ficha \(pela matrícula\) · http 200 · code 1 · campos mensagem,code/.test(fl[0]) && w.cnt('b906_mat_nao') === 1 && w.cnt('b897_flash') === 1, { fl, n: w.cnt('b906_mat_nao') });
  // ficha de OUTRO benefício não vale
  const w2 = mundo({ mat: () => ({ hash: ficha(M2), code: 0 }) }); const P2 = P0(M1, { flash2: 1 }); const r2 = await W.f2FlashNuvem(w2.env, P2); const f22 = await w2.lst('log:f2');
  T('C04 a ficha veio de OUTRO benefício: não é aceita, nada de conta nem margem dela no pedido', r2 === 'chrome' && P2.flashOk === 0 && !P2.contaFlash && P2.margFlash === undefined && w2.M.n === 1 && /a ficha veio de outro benefício · pela matrícula$/.test(flashLinhas(f22)[0] || ''), { r2, f22, P2 });
  // ficha sem o rótulo do benefício: pedida pela matrícula, vale
  const w3 = mundo({ mat: c => ({ hash: ficha(c.dataConsult, '100,00', true), code: 0 }) }); const P3 = P0(M1, { flash2: 1 }); await W.f2FlashNuvem(w3.env, P3);
  T('C05 ficha completa sem o rótulo "Número Benefício": foi pedida pela matrícula → vale', P3.flashOk === 1 && w3.M.n === 1, { ok: P3.flashOk });
  // usuário sem crédito continua avisando como antes
  const w4 = mundo({ mat: () => ({ mensagem: 'Verifique o crédito do seu usuário', code: 1 }) }); const P4 = P0(M1, { flash2: 1 }); const r4 = await W.f2FlashNuvem(w4.env, P4);
  T('C06 "Verifique o crédito do seu usuário" pela matrícula: mesmo aviso de sem crédito de antes', r4 === 'chrome' && !!w4.kv.get('mc_semcred') && (await w4.lst('log:erro')).some(l => /MULTICORBAN SEM CRÉDITO/.test(l)), { r4, e: await w4.lst('log:erro') }); }

{ // D: o que NÃO muda
  const w = mundo({ cpf: () => ({ hash: ficha(M1), code: 0 }) }); const P = P0(M1); const r = await W.f2FlashNuvem(w.env, P); const f2 = await w.lst('log:f2');
  T('D01 1ª tentativa pelo CPF que lê a ficha direto: como antes, sem "pela matrícula", conta b906_cpf_ok', P.flashOk === 1 && r === 'digita' && w.M.n === 1 && (w.M.corpos[0] || {}).methodConsult === 'cpf' && /lida, \d+ rótulos$/.test(flashLinhas(f2)[0] || '') && w.cnt('b906_cpf_ok') === 1, { r, f2 });
  const w2 = mundo(); const P2 = P0('', { flash2: 1 }); await W.f2FlashNuvem(w2.env, P2);
  T('D02 2ª tentativa SEM o número do benefício no pedido: vai pelo CPF, como antes', w2.M.n === 1 && (w2.M.corpos[0] || {}).methodConsult === 'cpf' && w2.cnt('b906_cpf_nao') === 1, w2.M.corpos[0]);
  const w3 = mundo({ cpf: () => ({ hash: lista(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')), code: 0 }) }); const P3 = P0(M2); await W.f2FlashNuvem(w3.env, P3);
  T('D03 1ª tentativa com LISTA de benefícios: a B903 continua seguindo para a ficha do benefício do pedido', P3.flashOk === 1 && w3.M.n === 2 && (w3.M.corpos[0] || {}).methodConsult === 'cpf' && (w3.M.corpos[1] || {}).methodConsult === 'matricula' && (w3.M.corpos[1] || {}).dataConsult === M2 && (w3.M.corpos[1] || {}).dataOrgao === ORG, w3.M.corpos);
  const w4 = mundo(); const R4 = await W.mcFicha(w4.env, CPF, undefined, { mat906: M1, nb: M1 });
  T('D04 consulta NORMAL (não paga) nunca vai pela matrícula, mesmo que alguém mande a matrícula', (w4.M.corpos[0] || {}).methodConsult === 'cpf' && (w4.M.corpos[0] || {}).methodOperation === 'dataBase' && w4.M.corpos.every(c => c.methodConsult === 'cpf') && !R4, w4.M.corpos.map(c => c.methodConsult));
  const w5 = mundo(); const P5 = P0('12345', { flash2: 1 }); await W.f2FlashNuvem(w5.env, P5);
  T('D05 número de benefício curto demais (lixo) não vira matrícula', (w5.M.corpos[0] || {}).methodConsult === 'cpf', w5.M.corpos[0]); }

{ // E: chave desligada — tudo como era
  const w = mundo({}, { B906: '0' }); const P = P0(M1, { flash2: 1 }); const r = await W.f2FlashNuvem(w.env, P); const f2 = await w.lst('log:f2'), fl = await w.lst('log:flash');
  T('E01 B906 = 0 → a 2ª tentativa volta a ir pelo CPF', w.M.n === 1 && (w.M.corpos[0] || {}).methodConsult === 'cpf' && (w.M.corpos[0] || {}).dataConsult === CPF && r === 'chrome', w.M.corpos[0]);
  T('E02 B906 = 0 → a linha da falha volta ao texto antigo (sem a mensagem do Multicorban) e nada é contado', /NÃO lida · http 200 · code 1 · $/.test(flashLinhas(f2)[0] || '') && w.cnt('b906_cpf_nao') + w.cnt('b906_mat_nao') === 0 && /flash sem ficha · http 200/.test(fl[0] || ''), { f2, fl }); }

{ // F: a função da ficha sozinha
  const w = mundo(); const d = { mat906: M1, nb: M1 }; const R = await W.mcFicha(w.env, CPF, 'dataBaseOnlineFlash', d);
  T('F01 mcFicha na flash com a matrícula: 1 consulta, ficha do benefício pedido', !!R && nbDe(R) === M1 && w.M.n === 1 && (w.M.corpos[0] || {}).methodConsult === 'matricula', { nb: nbDe(R), n: w.M.n });
  const w0 = mundo({ mat: c => ({ hash: ficha('00' + c.dataConsult), code: 0 }) }); const R0 = await W.mcFicha(w0.env, CPF, 'dataBaseOnlineFlash', { mat906: '00.123.456-78' });
  T('F03 mcFicha limpa a matrícula que recebe (pontuação e zeros à esquerda) antes de mandar', !!R0 && (w0.M.corpos[0] || {}).dataConsult === '12345678' && w0.M.n === 1, w0.M.corpos[0]);
  const w2 = mundo(); const R2 = await W.mcFicha(w2.env, CPF, 'dataBaseOnlineFlash', { nb: M1 });
  T('F02 mcFicha na flash SEM a matrícula: pelo CPF, como antes', !R2 && w2.M.n === 1 && (w2.M.corpos[0] || {}).methodConsult === 'cpf', w2.M.corpos[0]); }

console.log('teste_b906: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
