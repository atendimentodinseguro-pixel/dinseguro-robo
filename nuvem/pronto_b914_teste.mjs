// Teste SEM ENVIO do B914 — PRONTA, NÃO PUBLICADA (espera o sim da Stefany). Vira teste_b914.mjs na publicação. Dados inventados.
// Plantão do engenheiro 24/12, rodada das 17:53; falhas 4116-4119: a nuvem ofereceu empréstimo novo pela margem do FullConsig, o cliente
// ACEITOU e a margem não existia. A conferência com o Multicorban antes da oferta pede a ficha do benefício do pedido; o Multicorban
// devolveu a LISTA e o benefício do FullConsig não era linha ATIVA → 'sem escolha segura' → sem ficha → a oferta saía sem conferência.
// (1) lista em dúvida com UMA só matrícula ativa (outra): a nuvem lê a ficha dela; margem < R$ 25 com contrato(s) e o FullConsig daria
//     oferta → mesmo caminho da B812 (agente pede o extrato; nada ao cliente);  (2) a mesma leitura antes de digitar.
// A medição da lista em dúvida é da B913 (já no ar). Roda o código REAL da nuvem com banco de mentira (node:sqlite) e internet de mentira.
// uso: W8SRC=<cópia do worker com a B914 aplicada> node --no-warnings nuvem/pronto_b914_teste.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const fonte = fs.readFileSync(SRC, 'utf8'); const TEM = /async function mc914\(/.test(fonte);
let src = fonte.replace('export default {', 'const WORKER8 = {') + '\nexport { f2Sim, mcFicha, b812Confere' + (TEM ? ', b914Msg, b914Le' : '') + ' };\n';
{ const a = "  if (RM && mcLiga('MC_MARGEM') && !f.extrLido) { const bruto = "; const n = src.split(a).length - 1; if (n !== 1) throw new Error('âncora do teste: ' + n);
  src = src.replace(a, "  if (globalThis.__PARA914) { globalThis.__PARA914(RM, typeof d914 === 'undefined' ? null : d914, f); return 'parou'; }\n" + a); }   // os casos que NÃO barram param logo depois do trecho novo
const tmp = os.tmpdir() + '/worker_b914_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const CPF = '11144477735', M1 = '1234567890', M2 = '2345678901', M3 = '3456789012', ORG = 'inss0001';   // inventados
const linha = (mat, sit, ddb) => '<tr><td><button type="button" class="btn btn-label-primary btn-xs" onclick="consultMatricula(' + mat + ",'" + ORG + '\')">Consultar</button></td><td>' + mat + '</td><td>FULANO DE TAL DA SILVA</td><td>1114447773</td><td class="text-success fw-bold">R$ 1.621,00</td><td>32</td><td class="text-warning">' + (ddb || '05/03/2019') + '</td><td class=" fw-bold text-success">' + sit + '</td></tr>';
const lista = (...ls) => '<div class="card"><table class="table"><thead><tr><th>Matrícula</th><th>Nome</th><th>CPF</th><th>Valor do Benefício</th><th>Espécie</th><th>DDB</th><th>Situação</th></tr></thead><tbody>' + ls.join('') + '</tbody></table><script>function consultMatricula(matricula, orgao){ $(\'input[name=dataConsult]\').val(matricula); $(\'#formConsult\').submit() }</script>' + ' '.repeat(300) + '</div>';
const COLS = ['Empréstimo', 'CBC/Banco', 'Comp. 1ª Parcela', 'Comp. Última Parcela', 'Data Inclusão', 'Parcelas', 'Valor Parcela', 'Valor Emprestado', 'Taxa', 'Saldo Quitação'];
const tabela = n => n ? '<table><thead><tr>' + COLS.map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' + Array.from({ length: n }, (_, i) => '<tr><td>90000' + i + '</td><td>336 - BANCO INVENTADO</td><td>01/2025</td><td>12/2031</td><td>10/01/2025</td><td>70/84</td><td>R$ 100,00</td><td>R$ 4.000,00</td><td>1,80</td><td>R$ 3.500,00</td></tr>').join('') + '</tbody></table>' : '';
const fichaMc = (nb, marg, nCt) => '<div>' + ['Nome Completo|FULANO DE TAL', 'Número Benefício|' + nb, 'Descrição da Espécie|32 - APOSENTADORIA', 'Margem disponível|R$ ' + (marg || '100,00'), 'Situação|ATIVO', 'Banco|341 - ITAU', 'Agencia|1234', 'Conta|123456', 'Tipo de Conta|CONTA CORRENTE'].map(x => '<small>' + x.split('|')[0] + '</small><strong>' + x.split('|')[1] + '</strong>').join('') + tabela(nCt || 0) + ' '.repeat(600) + '</div>';
const G = { agente: [], enviadas: [], notas: [], mc: [] };
function mundo(opt, envX) { opt = opt || {};
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map([['mc_tk', 'tok-inventado'], ['mc_ck', 'cookie-inventado-comprido']]);
  G.agente = []; G.enviadas = []; G.notas = []; G.mc = []; globalThis.__PARA914 = undefined;
  globalThis.fetch = async (url, o) => { const u = String(url); const b = String((o && o.body) || '');
    if (u.endsWith('/search/consult')) { const c = Object.fromEntries(new URLSearchParams(b).entries()); G.mc.push(c); let r;
      if (c.methodConsult === 'matricula') { if (opt.fichaErro) throw new Error('rede caiu'); r = opt.ficha ? opt.ficha(c) : { hash: fichaMc(c.dataConsult), code: 0 }; } else r = opt.direta ? { hash: opt.direta, code: 0 } : { hash: opt.lista, code: 0 };
      return new Response(JSON.stringify(r), { status: 200, headers: { 'content-type': 'application/json' } }); }
    if (u.endsWith('/access/validateLogin')) return new Response('{"status":true}', { status: 200, headers: { 'content-type': 'application/json', 'set-cookie': 'sessao=valorDaSessaoInventada; path=/' } });
    if (u.endsWith('/search/form/inss')) return new Response('<meta name="csrf-token" content="tok-novo"><form><input name="methodOperation"></form>', { status: 200, headers: { 'content-type': 'text/html' } });
    if (u === 'https://app.multicorban.com/') return new Response('<form><input name="csrf_token" value="csrfInventado"></form>', { status: 200, headers: { 'content-type': 'text/html' } });
    if (/api\.anthropic\.com\/v1\/claude_code\/routines/.test(u)) { G.agente.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
    if (/whatsapp\/message/.test(u)) { G.enviadas.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
    if (/\/comment$/.test(u)) { G.notas.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
    if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
    return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  const env = Object.assign({ ZR_API_KEY: 'k', ZAP_NUVEM: '1', F2_TODOS: '1', MC_LOGIN: 'usuario.inventado', MC_SENHA: 'segredoInventado', B901: '0', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste914/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]'); } catch (e) { return []; } };
  const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && +r.n) || 0; } catch (e) { return 0; } };
  return { env, db, KVM, reg, cnt }; }
const nbDe = R => String((R && R['Número Benefício']) || '').replace(/\D/g, '');
const L2 = lista(linha(M2, 'CESSADO', '11/08/2012'), linha(M1, 'ATIVO', '05/03/2019'));   // o benefício do FullConsig (M2) NÃO é linha ativa; a única ativa é a M1
const fichaDe = (marg, nCt) => c => ({ hash: fichaMc(c.dataConsult, marg, nCt), code: 0 });

// ---------- A: a leitura da outra matrícula (mcFicha de verdade) ----------
{ const w = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }); const d = { nb: M2, so914: 1 }; const R = await W.mcFicha(w.env, CPF, undefined, d); const c2 = G.mc[1] || {};
  T('A01 a resposta continua "sem ficha" (quem não conhece a B914 não muda)', R === null, R);
  T('A02 a ficha da única matrícula ativa vem à parte, com margem e contratos', !!d.R914 && nbDe(d.R914) === M1 && d.mat914 === M1 && +d.R914.__ctMc === 2 && /0,01/.test(String(d.R914['Margem disponível'])), { nb: nbDe(d.R914), mat: d.mat914, ct: d.R914 && d.R914.__ctMc });
  T('A03 o 2º pedido é o da tela: matrícula ativa, órgão da linha, consulta NORMAL', G.mc.length === 2 && c2.methodOperation === 'dataBase' && c2.methodConsult === 'matricula' && c2.dataConsult === M1 && c2.dataOrgao === ORG && c2.CPF === CPF && c2._token === 'tok-inventado', c2);
  T('A04 contadores: a dúvida continua contada e a leitura nova também', w.cnt('b903_duvida_n') === 1 && w.cnt('b914_outra') === 1 && w.cnt('b903_ficha_n') === 0, { d: w.cnt('b903_duvida_n'), o: w.cnt('b914_outra') });
  const fl = w.reg('flash');
  T('A05 medição: 1 linha com o final de cada matrícula, a situação e o ano da DDB', fl.length === 1 && /^\d\d:\d\d:\d\d lista em dúvida \(consulta normal\) · pedido final 8901 · 2 linha\(s\), 1 matrícula\(s\) ativa\(s\): 8901 CESSADO 2012 · 7890 ATIVO 2019$/.test(fl[0]), fl);
  T('A06 a linha da medição não leva nome, CPF nem matrícula inteira', !/FULANO|1114447773|1234567890|2345678901/.test(fl.join(' ')), fl); }
{ const w = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }); const d = { nb: M2 }; const R = await W.mcFicha(w.env, CPF, undefined, d);
  T('A07 quem não pede (sem so914) não gera consulta a mais', R === null && G.mc.length === 1 && !d.R914, { n: G.mc.length }); }
{ const w = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }); const d = { nb: M2, so914: 1 }; const R = await W.mcFicha(w.env, CPF, 'dataBaseOnlineFlash', d);
  T('A08 na FLASH (consulta paga) nunca há pedido a mais', R === null && G.mc.length === 1 && !d.R914 && w.cnt('b914_outra') === 0, { n: G.mc.length });
  T('A09 mas a medição da dúvida sai também na flash', w.reg('flash').some(l => /lista em dúvida \(flash\) · pedido final 8901/.test(l)), w.reg('flash')); }
{ const w = mundo({ lista: lista(linha(M2, 'CESSADO'), linha(M1, 'ATIVO'), linha(M3, 'ATIVO')), ficha: fichaDe('0,01', 2) }); const d = { nb: M2, so914: 1 }; const R = await W.mcFicha(w.env, CPF, undefined, d);
  T('A10 DUAS matrículas ativas (nenhuma a do pedido) → não lê nenhuma', R === null && G.mc.length === 1 && !d.R914, { n: G.mc.length });
  T('A11 a medição diz 2 ativas', w.reg('flash').some(l => /3 linha\(s\), 2 matrícula\(s\) ativa\(s\)/.test(l)), w.reg('flash')); }
{ const w = mundo({ lista: lista(linha(M2, 'CESSADO'), linha(M1, 'ATIVO'), linha(M1, 'ATIVO', '01/01/2021')), ficha: fichaDe('0,01', 2) }); const d = { nb: M2, so914: 1 }; await W.mcFicha(w.env, CPF, undefined, d);
  T('A12 mesma matrícula ativa em 2 linhas conta como UMA (regra 5.02)', !!d.R914 && d.mat914 === M1 && G.mc.length === 2, { n: G.mc.length }); }
{ const w = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }, { B914: '0' }); const d = { nb: M2, so914: 1 }; const R = await W.mcFicha(w.env, CPF, undefined, d);
  T('A13 B914 = 0: nenhuma consulta a mais', R === null && G.mc.length === 1 && !d.R914, { n: G.mc.length });
  T('A14 B914 = 0 não desliga a medição (que é da B913)', w.reg('flash').length === 1, w.reg('flash'));
  const w2 = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }, { B913: '0' }); const d2 = { nb: M2, so914: 1 }; await W.mcFicha(w2.env, CPF, undefined, d2);
  T('A15 B913 = 0 (medição desligada): sem linha de medição, a leitura da B914 continua', w2.reg('flash').length === 0 && !!d2.R914, w2.reg('flash')); }
{ const w = mundo({ lista: L2, ficha: () => ({ hash: fichaMc(M3, '0,01', 2), code: 0 }) }); const d = { nb: M2, so914: 1 }; const R = await W.mcFicha(w.env, CPF, undefined, d);
  T('A16 a ficha veio de OUTRO benefício → não vale', R === null && !d.R914 && w.cnt('b914_outra') === 0, d.R914);
  const w2 = mundo({ lista: L2, fichaErro: 1 }); const d2 = { nb: M2, so914: 1 }; let erro = ''; let R2 = 1; try { R2 = await W.mcFicha(w2.env, CPF, undefined, d2); } catch (e) { erro = String(e.message); }
  T('A17 rede caiu no pedido da ficha → sem ficha, sem erro para quem chamou', R2 === null && !erro && !d2.R914, { erro }); }
{ const w = mundo({ lista: lista(linha(M2, 'ATIVO'), linha(M1, 'ATIVO')), ficha: fichaDe('300,00', 1) }); const d = { nb: M2, so914: 1 }; const R = await W.mcFicha(w.env, CPF, undefined, d);
  T('A18 benefício do pedido ATIVO na lista → tudo como na B903 (ficha dele, sem leitura à parte, sem medição)', !!R && nbDe(R) === M2 && !d.R914 && G.mc.length === 2 && w.reg('flash').length === 0 && w.cnt('b903_ficha_n') === 1, { nb: nbDe(R), n: G.mc.length });
  const w2 = mundo({ lista: lista(linha(M2, 'CESSADO'), linha(M1, 'ATIVO')), ficha: fichaDe('300,00', 1) }); const d2 = { nb: '', so914: 1 }; const R2 = await W.mcFicha(w2.env, CPF, undefined, d2);
  T('A19 pedido SEM benefício e 1 ativa → a B903 já escolhe a única ativa (como antes)', !!R2 && nbDe(R2) === M1 && !d2.R914 && w2.cnt('b914_outra') === 0, { nb: nbDe(R2) }); }

// ---------- B: na CONSULTA (f2Sim) ----------
const fichaFc = x => Object.assign({ nome: 'FULANO DE TESTE DA SILVA', especie: '42', idade: 51, margem: 717.51, ddb: '11/08/2012', valorBeneficio: '2050.00', beneficio: M2, contratos: [{ contrato: '900001', banco: '336', parcela: 100 }], beneficios: 1, situacao: 'ATIVO', cadastro: { nome: 'FULANO DE TESTE DA SILVA', nascimento: '01/01/1975', beneficio: M2 }, conta: null }, x || {});
const SID = '50e4da12-0000-0000-0000-000000000914', CONV = '0123456789abcdef01239140';
const xDe = (fone, o) => { const d = []; const x = Object.assign({ cpf: CPF, fone, fEnvio: fone, sid: SID, conv: CONV, nome: 'Fulano', nm: 'Fulano', ag: Date.now(), E: {}, manda: async () => true, teste: 0, fonte: 'informado', L: async s => { d.push(String(s)); } }, o || {}); x.diario = d; return x; };
const roda = async (w, x, f, para) => { let visto = null; if (para) globalThis.__PARA914 = (RM, d, f9) => { visto = { RM, d, f: f9 }; }; let r, erro = ''; try { r = await W.f2Sim(w.env, x, f); } catch (e) { erro = String(e && e.message); } return { r, erro, visto }; };
{ // B1: o caso real de R$ 31 mil — FullConsig com margem e contrato; no Multicorban o benefício dele não é ativo e a única ativa tem margem zerada com contratos
  const F = '5511900009141'; const w = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }); const x = xDe(F); const { r, erro } = await roda(w, x, fichaFc());
  const tx = String(G.agente[0] || ''); const nota = (() => { try { return String(JSON.parse(G.notas[0] || '{}').text || ''); } catch (e) { return ''; } })();
  T('B01 a nuvem assume o caso e NÃO simula empréstimo novo', r === true && !erro, { r, erro });
  T('B02 o agente é chamado 1 vez', G.agente.length === 1, G.agente.length);
  T('B03 o chamado diz o que cada sistema mostra e manda pedir o extrato', /CASO DE DECIS[ÃA]O — MARGEM N[ÃA]O CONFIRMADA \(B914, mesma regra da B812\): o FullConsig mostra margem de R\$ 717,51 no benef[íi]cio final 8901, mas na lista do Multicorban esse benef[íi]cio N[ÃA]O aparece como ATIVO; o [úu]nico benef[íi]cio ATIVO l[áa] [ée] o final 7890, com margem de R\$ 0,01 e 2 contrato\(s\)/.test(tx + ' ' + nota), (tx + ' || ' + nota).slice(0, 900));
  T('B04 a nota da conversa sai 1 vez e manda pedir o extrato, sem oferecer nem digitar', G.notas.length === 1 && /N[ÃA]O ofereça nem digite EMPR[ÉE]STIMO NOVO\. Peça o EXTRATO DE EMPR[ÉE]STIMO/.test(nota), nota);
  T('B05 chamado e nota não têm linha de pedido que a nuvem leria como ordem', !/PEDIDO\s+[ÀA]\s+NUVEM\s*:/i.test(tx + nota));
  T('B06 nada foi enviado ao cliente', G.enviadas.length === 0, G.enviadas);
  T('B07 nenhum pedido de simulação gravado', !w.db.prepare('SELECT fone FROM f2').get());
  T('B08 registro e contador', w.reg('f2').some(l => /9141 B914: o benefício do FullConsig \(margem R\$ 717,51\) não é linha ATIVA no Multicorban; a única ativa lá tem margem R\$ 0,01 \(2 contrato\(s\)\) → sem simulação de empréstimo novo, agente pede o extrato/.test(l)) && w.cnt('b914_agente') === 1, w.reg('f2'));
  T('B09 a conversa fica marcada como consultada', x.E.ordem === x.ag && x.E.cpf === '***' + CPF.slice(-5), x.E);
  T('B10 foram 2 pedidos ao Multicorban, os dois da consulta normal (nenhuma flash)', G.mc.length === 2 && G.mc.every(c => c.methodOperation === 'dataBase'), G.mc.map(c => c.methodOperation)); }
{ // B2: o caso real de R$ 25 mil — FullConsig sem contratos e margem zerada (a regra de quem nunca fez empréstimo daria R$ 567,35)
  const F = '5511900009142'; const w = mundo({ lista: L2, ficha: fichaDe('0,00', 3) }); const x = xDe(F); const { r } = await roda(w, x, fichaFc({ especie: '21', idade: 62, margem: 0, contratos: [], valorBeneficio: '1621.00' }));
  const tx = String(G.agente[0] || '') + ' ' + String(G.notas[0] || '');
  T('B11 margem SUPOSTA (FullConsig sem contratos) também é barrada', r === true && G.agente.length === 1 && w.cnt('b914_agente') === 1 && G.enviadas.length === 0, { r, ag: G.agente.length });
  T('B12 o chamado diz que a margem era suposta', /margem de R\$ 567,35 \(SUPOSTA: FullConsig sem contratos\) no benef[íi]cio final 8901/.test(tx) && /com margem de R\$ 0,00 e 3 contrato\(s\)/.test(tx), tx.slice(0, 600)); }
const naoBarra = async (nome, opt, envX, fx, xo) => { const F = '5511900009149'; const w = mundo(opt, envX); const x = xDe(F, xo); const { r, visto, erro } = await roda(w, x, fichaFc(fx), 1);
  T(nome + ' → NÃO barra: segue como antes', r === 'parou' && !!visto && w.cnt('b914_agente') === 0 && G.agente.length === 0 && G.notas.length === 0 && !w.reg('f2').some(l => /B914/.test(l)), { r, erro, ag: G.agente.length, f2: w.reg('f2') }); return { w, visto }; };
{ await naoBarra('B13 a única ativa tem margem (R$ 300,00)', { lista: L2, ficha: fichaDe('300,00', 2) });
  await naoBarra('B14 a única ativa está zerada e SEM contrato (erro conhecido do Multicorban)', { lista: L2, ficha: fichaDe('0,00', 0) });
  await naoBarra('B15 extrato já lido', { lista: L2, ficha: fichaDe('0,01', 2) }, null, { extrLido: 1 });
  const hoje = new Date(Date.now() - 20 * 864e5); const dd = String(hoje.getDate()).padStart(2, '0') + '/' + String(hoje.getMonth() + 1).padStart(2, '0') + '/' + hoje.getFullYear();
  await naoBarra('B16 benefício com menos de 90 dias (o Multicorban ainda não o conhece)', { lista: L2, ficha: fichaDe('0,01', 2) }, null, { ddb: dd, ddb90ok: 1 });
  await naoBarra('B17 o FullConsig não daria oferta (LOAS)', { lista: L2, ficha: fichaDe('0,01', 2) }, null, { especie: '87' });
  await naoBarra('B18 o FullConsig não daria oferta (sem margem, com contrato)', { lista: L2, ficha: fichaDe('0,01', 2) }, null, { margem: 10 });
  const k = await naoBarra('B19 B914 = 0', { lista: L2, ficha: fichaDe('0,01', 2) }, { B914: '0' });
  T('B20 B914 = 0: nem a consulta a mais é feita', G.mc.length === 1 && k.w.cnt('b914_outra') === 0, G.mc.length);
  const k2 = await naoBarra('B21 duas matrículas ativas (nenhuma a do pedido)', { lista: lista(linha(M2, 'CESSADO'), linha(M1, 'ATIVO'), linha(M3, 'ATIVO')), ficha: fichaDe('0,01', 2) });
  T('B22 nesse caso a conferência continua sem ficha, como antes', k2.visto && k2.visto.RM === null && G.mc.length === 1, G.mc.length);
  const k3 = await naoBarra('B23 benefício do pedido ATIVO na lista, com margem', { lista: lista(linha(M2, 'ATIVO'), linha(M1, 'ATIVO')), ficha: fichaDe('717,51', 1) });
  T('B24 e a ficha usada é a do benefício do pedido (B903, sem mudança)', k3.visto && nbDe(k3.visto.RM) === M2, k3.visto && nbDe(k3.visto.RM));
  const k4 = await naoBarra('B25 Multicorban devolve a ficha direto (CPF de 1 benefício)', { direta: fichaMc(M2, '717,51', 1) });
  T('B26 1 pedido só, ficha direta', k4.visto && nbDe(k4.visto.RM) === M2 && G.mc.length === 1, G.mc.length); }

// ---------- C: antes de DIGITAR (b812Confere) ----------
const P0 = o => Object.assign({ fone: '5531900009143', cpf: CPF, parc: '717,50', lib: '31.854,91', marg: 717.51, temEmp: 1, st: 'digitando', nb: M2, banco: 'FACTA' }, o || {});
{ const w = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }); const P = P0(); const m = await W.b812Confere(w.env, P);
  T('C01 a única matrícula ativa não cobre a parcela → NÃO digita, devolve o motivo', /^MARGEM N[ÃA]O CONFIRMADA \(B914, mesma regra da B812\)/.test(m) && /n[ãa]o cabe a parcela de R\$ 717,50/.test(m) && /final 8901/.test(m) && /final 7890/.test(m), m);
  T('C02 registro e contador', w.reg('f2').some(l => /B914: o benefício do pedido não é linha ATIVA no Multicorban; a única ativa lá tem margem R\$ 0,01 \(2 contrato\(s\)\) < parcela R\$ 717,50 → NÃO digitei/.test(l)) && w.cnt('b914_dig') === 1 && !P.b812ok, w.reg('f2'));
  T('C03 a linha "não respondeu → segue" não sai nesse caso', !w.reg('f2').some(l => /não respondeu antes de digitar/.test(l)), w.reg('f2')); }
{ const w = mundo({ lista: L2, ficha: fichaDe('800,00', 2) }); const m = await W.b812Confere(w.env, P0());
  T('C04 a única ativa cobre a parcela → segue como antes', m === '' && w.cnt('b914_dig') === 0 && w.reg('f2').some(l => /B812: o Multicorban não respondeu antes de digitar → segue/.test(l)), { m, f2: w.reg('f2') });
  const w2 = mundo({ lista: L2, ficha: fichaDe('0,00', 0) }); const m2 = await W.b812Confere(w2.env, P0());
  T('C05 zerada e SEM contrato (erro conhecido) → segue como antes', m2 === '' && w2.cnt('b914_dig') === 0, m2);
  const w3 = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }, { B914_DIG: '0' }); const m3 = await W.b812Confere(w3.env, P0());
  T('C06 B914_DIG = 0 → segue como antes', m3 === '' && w3.cnt('b914_dig') === 0 && w3.reg('f2').some(l => /não respondeu antes de digitar → segue/.test(l)), m3);
  const w4 = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }, { B914: '0' }); const m4 = await W.b812Confere(w4.env, P0());
  T('C07 B914 = 0 → segue como antes, 1 pedido só', m4 === '' && G.mc.length === 1, { m4, n: G.mc.length });
  const w5 = mundo({ lista: L2, ficha: fichaDe('0,00', 3) }); const m5 = await W.b812Confere(w5.env, P0({ parc: '567,34', marg: 567.35, temEmp: 0 }));
  T('C08 margem suposta de R$ 567,35 → barrada, e o motivo diz SUPOSTA', /B914/.test(m5) && /\(SUPOSTA: FullConsig sem contratos\)/.test(m5), m5); }
{ const w = mundo({ lista: lista(linha(M2, 'ATIVO'), linha(M1, 'ATIVO')), ficha: fichaDe('800,00', 1) }); const P = P0(); const m = await W.b812Confere(w.env, P);
  T('C09 benefício do pedido ATIVO e com margem → confirma como antes (b812ok)', m === '' && P.b812ok === 1 && w.cnt('b914_dig') === 0, { m, ok: P.b812ok });
  const w2 = mundo({ direta: fichaMc(M2, '10,00', 2) }); const P2 = P0(); const m2 = await W.b812Confere(w2.env, P2);
  T('C10 ficha direta com margem menor que a parcela → B812 de sempre (texto antigo)', /^MARGEM N[ÃA]O CONFIRMADA \(B812\)/.test(m2) && w2.cnt('b812') === 1 && w2.cnt('b914_dig') === 0, m2); }
if (TEM) { const m = W.b914Msg(717.51, false, M2, { v: 0.01, n: 2, mat: '7890' }, { n: 1, parc: 250, ced: 1 }, 0);
  T('D01 o motivo traz a FACTA quando ela tem contrato do CPF', /FACTA \(banco nosso\) tem 1 contrato\(s\) deste CPF, parcela R\$ 250,00 \(cedido\)/.test(m), m);
  T('D02 o motivo não tem linha de pedido nem número inteiro de benefício', !/PEDIDO\s+[ÀA]\s+NUVEM/i.test(m) && !m.includes(M2), m);
  T('D03 leitura da ficha à parte: sem margem legível → nada', W.b914Le({ R914: { a: 1 } }) === null && W.b914Le(null) === null && W.b914Le({ R914: { 'Margem disponível': 'R$ 12,34', __ctMc: 1 }, mat914: M1 }).v === 12.34); }
else T('D00 esta cópia não tem a B914', false);
console.log('b914: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
