// Teste SEM ENVIO do B913 (plantão do engenheiro 24/12, rodada das 17:53; falhas 4116-4119) — SÓ MEDIÇÃO. Dados inventados.
// Lista de benefícios do Multicorban em dúvida (a B903 não escolheu linha) → 1 linha no log:flash com o final de cada matrícula, a situação
// escrita na linha e o ano da DDB, e o final do benefício do pedido. Nenhum comportamento muda (o conserto é a B914, à espera do sim).
// uso: node --no-warnings nuvem/teste_b913.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const fonte = fs.readFileSync(SRC, 'utf8'); const TEM = /async function mc913\(/.test(fonte);
let src = fonte.replace('export default {', 'const WORKER8 = {') + '\nexport { mcFicha, f2FlashNuvem, b812Confere };\n';
const tmp = os.tmpdir() + '/worker_b913_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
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
  G.agente = []; G.enviadas = []; G.notas = []; G.mc = []; globalThis.__PARA913 = undefined;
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
  const env = Object.assign({ ZR_API_KEY: 'k', ZAP_NUVEM: '1', F2_TODOS: '1', MC_LOGIN: 'usuario.inventado', MC_SENHA: 'segredoInventado', B901: '0', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste913/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]'); } catch (e) { return []; } };
  const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && +r.n) || 0; } catch (e) { return 0; } };
  return { env, db, KVM, reg, cnt }; }
const nbDe = R => String((R && R['Número Benefício']) || '').replace(/\D/g, '');
const L2 = lista(linha(M2, 'CESSADO', '11/08/2012'), linha(M1, 'ATIVO', '05/03/2019'));   // o benefício do FullConsig (M2) NÃO é linha ativa; a única ativa é a M1
const fichaDe = (marg, nCt) => c => ({ hash: fichaMc(c.dataConsult, marg, nCt), code: 0 });

// ---------- a medição ----------
{ const w = mundo({ lista: L2, ficha: fichaDe('0,01', 2) }); const d = { nb: M2 }; const R = await W.mcFicha(w.env, CPF, undefined, d); const fl = w.reg('flash');
  T('M01 nada muda: a resposta continua "sem ficha", com 1 pedido só ao Multicorban', R === null && G.mc.length === 1 && w.cnt('b903_duvida_n') === 1 && d.lista === 2 && d.escolheu === 0 && /lista de 2 linha\(s\) sem escolha segura \(1 ativa\(s\)\)/.test(String(d.msg)), { n: G.mc.length, d });
  T('M02 1 linha com o final de cada matrícula, a situação e o ano da DDB', fl.length === 1 && /^\d\d:\d\d:\d\d lista em dúvida \(consulta normal\) · pedido final 8901 · 2 linha\(s\), 1 matrícula\(s\) ativa\(s\): 8901 CESSADO 2012 · 7890 ATIVO 2019$/.test(fl[0]), fl);
  T('M03 a linha não leva nome, CPF nem matrícula inteira', !/FULANO|1114447773|1234567890|2345678901/.test(fl.join(' ')), fl);
  T('M04 contador', w.cnt('b913_lista') === 1, w.cnt('b913_lista')); }
{ const w = mundo({ lista: L2 }); const d = { nb: M2 }; const R = await W.mcFicha(w.env, CPF, 'dataBaseOnlineFlash', d);
  T('M05 na flash: mesma medição, dizendo que é flash, e nenhum pedido a mais', R === null && G.mc.length === 1 && w.reg('flash').some(l => /lista em dúvida \(flash\) · pedido final 8901/.test(l)), { n: G.mc.length, fl: w.reg('flash') }); }
{ const w = mundo({ lista: lista(linha(M2, 'CESSADO'), linha(M1, 'ATIVO'), linha(M3, 'ATIVO')) }); await W.mcFicha(w.env, CPF, undefined, { nb: M2 });
  T('M06 duas matrículas ativas → a linha diz 2', w.reg('flash').some(l => /3 linha\(s\), 2 matrícula\(s\) ativa\(s\): 8901 CESSADO 2019 · 7890 ATIVO 2019 · 9012 ATIVO 2019$/.test(l)), w.reg('flash'));
  const w2 = mundo({ lista: lista(linha(M1, 'ATIVO'), linha(M3, 'ATIVO')) }); const R2 = await W.mcFicha(w2.env, CPF, undefined, {});
  T('M07 pedido sem benefício e 2 ativas → "(sem benefício)"', R2 === null && w2.reg('flash').some(l => /pedido final \(sem benefício\) · 2 linha\(s\), 2 matrícula\(s\) ativa\(s\)/.test(l)), w2.reg('flash')); }
{ const w = mundo({ lista: lista(linha(M2, 'Ativo', '11/08/2012'), linha(M1, 'ATIVO'), linha(M3, 'SUSPENSO PELO INSS')) }); await W.mcFicha(w.env, CPF, undefined, { nb: M2 });
  T('M08 a situação sai como está ESCRITA na linha (é o que falta ver: "Ativo" em minúsculas não conta como ativo hoje)', w.reg('flash').some(l => /1 matrícula\(s\) ativa\(s\): 8901 Ativo 2012 · 7890 ATIVO 2019 · 9012 SUSPENSO PELO INSS 2019$/.test(l)), w.reg('flash')); }
{ const w = mundo({ lista: lista(...Array.from({ length: 11 }, (_, i) => linha(String(3000000000 + i), 'CESSADO'))) }); await W.mcFicha(w.env, CPF, undefined, { nb: M2 }); const l = w.reg('flash')[0] || '';
  T('M09 lista comprida: no máximo 8 linhas descritas', /11 linha\(s\), 0 matrícula\(s\) ativa\(s\)/.test(l) && l.split(' · ').length === 2 + 8 && l.length < 400, l); }
{ const w = mundo({ lista: L2 }, { B913: '0' }); const R = await W.mcFicha(w.env, CPF, undefined, { nb: M2 });
  T('M10 B913 = 0: nenhuma linha, nenhum contador', R === null && w.reg('flash').length === 0 && w.cnt('b913_lista') === 0 && w.cnt('b903_duvida_n') === 1, w.reg('flash')); }
{ const w = mundo({ lista: lista(linha(M2, 'ATIVO'), linha(M1, 'ATIVO')), ficha: fichaDe('300,00', 1) }); const R = await W.mcFicha(w.env, CPF, undefined, { nb: M2 });
  T('M11 lista com escolha segura (B903) → ficha lida e NENHUMA medição', !!R && nbDe(R) === M2 && G.mc.length === 2 && w.reg('flash').length === 0 && w.cnt('b913_lista') === 0, { nb: nbDe(R), fl: w.reg('flash') });
  const w2 = mundo({ direta: fichaMc(M2, '300,00', 1) }); const R2 = await W.mcFicha(w2.env, CPF, undefined, { nb: M2 });
  T('M12 ficha direta (CPF de 1 benefício) → nenhuma medição', !!R2 && w2.reg('flash').length === 0, w2.reg('flash')); }
{ const w = mundo({ lista: L2 }, { MC_FLASH: '1' }); const P = { fone: '5531900009133', cpf: CPF, parc: '100,00', lib: '4.000,00', st: 'digitando', nb: M2 }; let r; try { r = await W.f2FlashNuvem(w.env, P); } catch (e) { r = 'erro ' + e.message; } const f2 = w.reg('f2'), fl = w.reg('flash');
  T('M13 flash inteira: a linha do log:f2 continua igual e a flash continua NÃO lida', P.flashOk === 0 && f2.some(l => /flash pela nuvem \(\d+ ms\): NÃO lida · http 200 · code 0 · lista de 2 linha\(s\) sem escolha segura \(1 ativa\(s\)\)$/.test(l)), { r, f2 });
  T('M14 e o log:flash fica com a linha de sempre (B897) e a nova', fl.some(l => /flash sem ficha/.test(l)) && fl.some(l => /lista em dúvida \(flash\)/.test(l)), fl); }
{ const w = mundo({ lista: L2 }); const P = { fone: '5531900009133', cpf: CPF, parc: '717,50', lib: '31.854,91', marg: 717.51, temEmp: 1, st: 'digitando', nb: M2, banco: 'FACTA' }; const m = await W.b812Confere(w.env, P);
  T('M15 antes de digitar: segue como antes ("não respondeu → segue"), com a medição gravada', m === '' && w.reg('f2').some(l => /B812: o Multicorban não respondeu antes de digitar → segue/.test(l)) && w.reg('flash').length === 1 && G.mc.length === 1, { m, f2: w.reg('f2') }); }
if (!TEM) T('M00 esta cópia não tem a B913', false);
console.log('teste_b913: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
