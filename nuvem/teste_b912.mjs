// Teste SEM ENVIO da B912 (falha 4116): a margem conferida na B747 é a do benefício do pedido. Mundo copiado do teste do B906 (plantão do engenheiro 24/12): a 2ª tentativa da consulta FLASH pela nuvem vai pela MATRÍCULA do benefício
// do pedido, como o robô faz; a 1ª continua pelo CPF. Dados inventados.
// uso: node --no-warnings nuvem/teste_b912.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const fonte = fs.readFileSync(SRC, 'utf8');
const src = fonte.replace('export default {', 'const WORKER8 = {') + '\nexport { f2FlashFalha };\n';
const tmp = os.tmpdir() + '/worker_b912_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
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

// a flash nunca lê; a consulta normal devolve o que cada caso manda; por matrícula → ficha com a margem de fm[matrícula]
const roda = async (cpfNormal, fm, x, extra) => { const w = mundo({ cpf: c => c.methodOperation === 'dataBase' ? cpfNormal : NADA, mat: c => c.methodOperation === 'dataBase' && fm[c.dataConsult] ? { hash: ficha(c.dataConsult, fm[c.dataConsult]), code: 0 } : NADA }, extra);
  const P = P0(M1, Object.assign({ tipo: 'aceite', porque: 'aceitou no critério e horário da flash', flashOk: 0, marg: 567.34, temEmp: 1, empRec: null }, x || {})); let r; try { r = await W.f2FlashFalha(w.env, P); } catch (e) { r = 'erro ' + e.message; }
  const f2 = (await w.lst('log:f2')).join('\n'); const pd = w.M.corpos.filter(c => c.methodOperation === 'dataBase' && c.methodConsult === 'matricula').map(c => c.dataConsult); return { r, f2, pd, n: w.cnt('b912'), marg: P.margOff, tudo: f2 + JSON.stringify(P) + w.falhas().map(y => y.linha).join() }; };
const L = (...a) => ({ hash: lista(...a), code: 0 });
let q = await roda(L(linha(M1, 'CESSADO'), linha(M2, 'ATIVO')), { [M2]: '0,00' });
T('A1 ativo é outro, margem baixa: gente, sem afirmar margem do outro', q.r === 'gente' && q.n === 1 && q.marg === undefined && !q.pd.length && /B912/.test(q.f2) && !/margem R\$ 0,00/.test(q.f2), q);
q = await roda(L(linha(M1, 'CESSADO'), linha(M2, 'ATIVO')), { [M2]: '900,00' });
T('A2 ativo é outro, margem alta: NÃO confirma nem digita', q.r === 'gente' && q.n === 1 && !/confirma margem/.test(q.f2), q);
q = await roda({ hash: ficha(M2, '900,00'), code: 0 }, {});
T('A3 ficha direta de outro benefício: gente', q.r === 'gente' && q.n === 1, q);
q = await roda(L(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')), { [M1]: '567,35', [M2]: '26,00' });
T('B1 dois ativos: lê o do pedido e confirma', q.r === '' && q.n === 0 && q.pd.join() === M1 && /confirma margem R\$ 567,35/.test(q.f2), q);
q = await roda(L(linha(M1, 'ATIVO'), linha(M2, 'ATIVO')), { [M1]: '30,00', [M2]: '900,00' });
T('B2 dois ativos: margem baixa do pedido → B747 de sempre', q.r === 'gente' && q.n === 0 && q.marg === 30, q);
q = await roda({ hash: ficha('00' + M1, '567,35'), code: 0 }, {});
T('B3 ficha direta do mesmo benefício (zeros à esquerda): como antes', q.r === '' && q.n === 0 && /confirma margem/.test(q.f2), q);
q = await roda({ hash: ficha(M1, '567,35', true), code: 0 }, {});
T('B4 ficha sem o rótulo do benefício: como antes', q.r === '' && q.n === 0 && /confirma margem/.test(q.f2), q);
q = await roda(L(linha(M1, 'ATIVO')), {});
T('C1 lista certa mas a ficha não abriu: como antes (sem B912)', q.r === '' && q.n === 0 && /FLASH_FALHA: flash não lida de novo/.test(q.f2), q);
q = await roda(NADA, {});
T('C2 Multicorban sem dados: como antes', q.r === '' && q.n === 0, q);
q = await roda(L(linha(M2, 'ATIVO')), { [M2]: '900,00' }, { nb: '' });
T('D1 pedido sem o número do benefício: como antes', q.r === '' && q.n === 0 && /confirma margem/.test(q.f2), q);
q = await roda(L(linha(M2, 'ATIVO')), { [M2]: '900,00' }, { nb: '', ficha: { beneficio: '00' + M1 } });
T('D2 benefício vem da ficha do pedido', q.r === 'gente' && q.n === 1, q);
q = await roda(L(linha(M2, 'ATIVO')), { [M2]: '900,00' }, {}, { B912: '0' });
T('E1 B912 = 0: como antes', q.r === '' && q.n === 0 && /confirma margem/.test(q.f2), q);
console.log('teste_b912: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
