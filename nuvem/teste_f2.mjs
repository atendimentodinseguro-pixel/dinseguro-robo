// Teste SEM ENVIO da F2+F3: tudo de fora (Zap, New Corban, FullConsig, KV, D1) é de mentira.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.argv[2] || new URL('./worker.js', import.meta.url).pathname, CORE = process.argv[3] || new URL('../dinseguro-core.js', import.meta.url).pathname;   // uso: node --no-warnings nuvem/teste_f2.mjs
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2Calc, f2Le, f2Texto, f2TextoLink, f2Sim, f2Resposta, f2Relogio, f2Pega, f2Poe, f2Flash, f2ContaOk, f2Escolhe, trata, f1Tri, horaBR, f2Dia9 };\nexport const nuvemPadrao = { fetch: (...a) => WORKER8.fetch(...a) };\n';
{ const h1 = 'const f2HoraDe = t => (new Date(t - 3 * 3600000)).getUTCHours();'; if (!src.includes(h1)) throw new Error('f2HoraDe mudou'); src = src.replace(h1, 'const f2HoraDe = t => globalThis.__hBR == null ? (new Date(t - 3 * 3600000)).getUTCHours() : (((Math.floor((globalThis.__hBR * 60 + new Date().getUTCMinutes() + (t - Date.now()) / 60000) / 60)) % 24) + 24) % 24;'); }
{ const h0 = 'const horaBR = () => (new Date().getUTCHours() + 21) % 24;'; if (!src.includes(h0)) throw new Error('horaBR mudou'); src = src.replace(h0, 'const horaBR = () => globalThis.__hBR ?? ((new Date().getUTCHours() + 21) % 24);'); }
fs.writeFileSync('/tmp/w_test.mjs', src);
const rT = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => rT(f, Math.min(ms || 0, 3), ...a);   // sem esperar de verdade
const W = await import('/tmp/w_test.mjs');
let ok = 0, ruim = 0; const T = (nome, cond, det) => { if (cond) ok++; else { ruim++; console.log('  ✗ FALHOU:', nome, det === undefined ? '' : JSON.stringify(det).slice(0, 400)); } };

// ---------- A. contas e triagem ----------
const base = (o = {}) => Object.assign({ nome: 'JOSE TESTE DA SILVA', mae: 'MARIA TESTE', nascimento: '10/05/1960', idade: 66, beneficio: '1234567890', especie: '41', situacao: 'ATIVO', representante: 'Não', ddb: '01/02/2015', valorBeneficio: 1621, margem: 567.35, contratos: [], beneficios: 1 }, o);
{ const c = W.f2Calc(base()); T('Marchezoni: FACTA', c.ok && c.banco === 'FACTA', c); T('parcela 567,34', c.parc === 567.34, c.parc); T('liberado pelo coeficiente', c.lib === Math.floor(567.34 / 0.02252 * 0.99 * 100) / 100, c.lib); console.log('  simulação do exemplo do plano: R$', c.lib, 'em 108x de R$', c.parc, '(real do banco: 25.258,89)'); }
T('invalidez → Chrome', !W.f2Calc(base({ especie: '32' })).ok);
T('71 anos → Chrome', !W.f2Calc(base({ idade: 71 })).ok);
T('2 benefícios → Chrome', !W.f2Calc(base({ beneficios: 2 })).ok);
T('DDB recente → Chrome', !W.f2Calc(base({ ddb: '01/11/2026' })).ok);
T('suspenso → Chrome', !W.f2Calc(base({ situacao: 'SUSPENSO' })).ok);
T('LOAS → não', !W.f2Calc(base({ especie: '87' })).ok);
T('salário mínimo: margem 0 sem empréstimo vale 567,35', W.f2Calc(base({ margem: 0 })).parc === 567.34);
T('margem 300 com empréstimo', W.f2Calc(base({ margem: 300, contratos: [{}] })).parc === 299.99);
T('conta ok', W.f2ContaOk({ completa: true, corrente: true, conta: '123456' })); T('conta poupança → não', !W.f2ContaOk({ completa: true, corrente: false, conta: '123456' })); T('conta com X → não', !W.f2ContaOk({ completa: true, corrente: true, conta: '12345X' })); T('sem conta → não', !W.f2ContaOk({}));

// ---------- B. leitura da resposta ----------
const AC = ['1', '1.', '01', 'sim', 'Sim', 'SIM!', 'quero', 'aceito', 'ok', 'Ok pode', 'tá bom', 'pode ser', 'fechado', 'opção 1', 'quero a opção 1', 'a primeira', 'primeira opção', 'opção um', 'pode mandar o link', 'quero contratar', 'vou querer', '👍', 'Sim quero', 'beleza', 'pode fazer'];
for (const t of AC) T('aceite: ' + t, W.f2Le(t) === 'aceite', W.f2Le(t));
const NA = { '2': 'carência', 'opção 2': 'carência', 'a segunda': 'carência', 'com carência': 'carência', '3': 'outro valor', 'não': '', 'não quero': '', 'agora não': 'não deseja', 'quanto fica a parcela?': 'outra', 'quero 10 mil': 'outra', 'sim mas quero outro valor': 'outra', 'vou pensar': 'outra', 'depois eu vejo': 'outra', 'obrigado': 'outra', 'qual o banco': 'outra', 'sim?': 'outra', 'não quero a primeira': '', '10000': 'outra', 'muito caro': 'outra' };
for (const [t, e] of Object.entries(NA)) { const r = W.f2Le(t); T('não é aceite: ' + t, r !== 'aceite' && r !== 'ignora' && r.includes(e), r); }
T('anúncio é ignorado', W.f2Le('Olá! Tenho interesse e queria mais informações') === 'ignora' && W.f2Le('clique aqui') === 'ignora');

// ---------- C. texto igual ao do robô ----------
{ const core = fs.readFileSync(CORE, 'utf8').split('\n'); const pega = re => core.find(l => re.test(l));
  const robo = new Function('nomeCli', 'seg82', [pega(/const sauda1304 = /), pega(/const calma1304 = /), pega(/const cab1304 = /), 'const brl = n => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });'].join('\n') + '\n' + (() => { const i = core.findIndex(l => /function opcao2_761\(o\)/.test(l)); const j = core.findIndex(l => /function textoSim755\(o\)/.test(l)); const k = core.findIndex((l, n) => n > j && /Me responde só com o número, tá bom\? 🤝' \+ calma1304\(o\); }\s*$/.test(l) && /Separei \*duas opções\*/.test(l)); return core.slice(i, i + 6).join('\n') + '\n' + core.slice(j, k + 1).join('\n'); })() + '\nreturn textoSim755;')(o => o.nm, () => '');
  for (const [nm, idade, lib, parc] of [['Jose', 66, '24.940,79', '567,34'], ['', 45, '13.187,83', '299,99'], ['Maria', 60, '6.100,00', '138,77']]) { const a = W.f2Texto({ nm, idade, lib, parc }); const b = robo({ nm, idade, liberado: lib, parcela: parc, prazo: 108, banco: 'FACTA', resumo: '' }); T('simulação igual à do robô (' + (nm || 'sem nome') + ')', a === b, { a: a.slice(0, 120), b: b.slice(0, 120) }); }
  const cs = fs.readFileSync(CORE, 'utf8'); const ws = fs.readFileSync(SRC, 'utf8');
  for (const trecho of ["'! 🙏\\n\\nJá estou fazendo a sua proposta. Em poucos minutos te mando o link para você assinar.'", "!* Seu crédito de *", "foi aprovado para cair na sua conta", ".\\n\\nAgora é só finalizar pelo link: permita a câmera e faça a selfie de segurança 📸\\n\\n", "\\n\\nDepois de concluir, o dinheiro cai em até 60 minutos 🙏'", " proposta está pronta!*\\n\\nToque no link para conferir com calma o valor e as parcelas. Se estiver tudo certo, é só seguir as etapas e fazer a selfie no final 📸\\n\\n", "\\n\\n🔒 Nada é concluído sem a sua confirmação. Se travar em alguma parte, me fala que eu te ajudo 🙏'",
    "/(^|\\b)(a\\s+)?primeira(\\s+op[çc][ãa]o)?\\b|op[çc][ãa]o\\s+(um|1)\\b|^um[.!]?$|quero\\s+a\\s+(1|um)\\b|vou\\s+querer\\b(?!.*segunda)|quero\\s+contratar|pode\\s+mandar\\s+o\\s+link|manda\\s+o\\s+link|como\\s+fa[çc]o\\s+(pra|para)\\s+contratar|^aceito\\b/.test(u0) && !/n[ãa]o/.test(u0)) ult = '1';",
    "/^\\s*(1|1️⃣|(quero\\s+)?(a\\s+)?op[çc][ãa]o\\s*1|sim,? quero contratar)\\s*[.!]?\\s*$/i.test(ult) || (/^\\s*(sim|quero|aceito|pode (fazer|digitar|mandar|seguir)|vamos|bora|quero sim|sim quero|ok,? pode|ok+|okay|t[áa] bom|tudo bem|beleza|blz|certo|fechado|pode ser|perfeito|[oó]timo|gostei|top|👍)(?![A-Za-zÀ-ÿ])[^?\\d]{0,25}$/iu.test(ult) && !/n[ãa]o|depois|pensar|caro|alto|menos|mais|outro|qual|quanto/i.test(ult))",
    "/agora\\s+n[ãa]o|n[ãa]o\\s+tenho\\s+interesse|n[ãa]o,?\\s+obrigad|n[ãa]o\\s+preciso|desisti|n[ãa]o\\s+vou\\s+querer|n[ãa]o\\s+quero\\s+(mais|empr[ée]stimo|n[ãa]o)/.test(u0)) ult = 'não desejo';",
    "/recebi seu WhatsApp,? desejo mais informa|^Ol[áa]!? (tenho interesse|gostaria de saber mais)|^clique aqui[.!]?$/i", "const FEM_N = /^(ELIDE|NEIDE|", "/(EIDE|ILDE|IANE|ETE|ENE|ICE|ELLE|ELY|ELI|ILENE|IANA|ISE|NIQUE|LINE|INE|ELE|OLE|ILE|ELLY)$/.test(pn0)", "/\\(\\+?\\s*\\d+\\s*d\\s*Car\\)|car[êe]ncia|\\b\\d{2,3}\\s*DIAS\\b/i", '{"11": "SP", "12": "SP"', "'380': 'PicPay' }"])
    T('trecho copiado igual do robô: ' + trecho.slice(0, 38), cs.includes(trecho) && ws.includes(trecho), { noRobo: cs.includes(trecho), naNuvem: ws.includes(trecho) }); }

// ---------- D. ponta a ponta com tudo de mentira ----------
const HTML = (o = {}) => `<div> x Nome JOSE TESTE DA SILVA Nome da Mãe MARIA TESTE Nascimento 10/05/1960 · ${o.idade || 66} Anos</div> <div>Benefício Situação 1234567890 ${o.esp || 41} - APOSENTADORIA POR IDADE Não Não Não ATIVO</div> <div>DDB 01/02/2015 Valor Benefício R$ 1.621,00 Valor Base de Cálculo R$ 1.621,00 Margem Disponível R$ ${o.margem || '567,35'} Margem Comprometida R$ 0,00</div> ${o.contrato ? '<div> 237 - BRADESCO SA 123456789 01/01/2024 02/2024 01/2031 R$ 10.000,00 1,80% R$ 250,00 30/84 - 54 Restantes R$ 8.000,00 </div>' : ''}
<form><input type="text" name="banco_origem_pagamento_ab1" value="${o.banco === undefined ? '237 - BRADESCO' : o.banco}"><input name="agencia_ab1" value="1234"><input name="numero_conta_ab1" value="${o.conta === undefined ? '0012345-6' : o.conta}"><select name="tipo_conta_ab1"><option value="">x</option><option value="${o.tipo || 'Conta Corrente'}" selected>${o.tipo || 'Conta Corrente'}</option></select>
<input name="cep_ab1" value="30140-000"><input name="endereco_ab1" value="RUA TESTE"><input name="numero_ab1" value="100"><input name="bairro_ab1" value="CENTRO"><input name="cidade_ab1" value="BELO HORIZONTE"><input name="uf_ab1" value="MG"><input name="genero_ab1" value="M"></form>`;
function mundo(opt = {}) { const kv = new Map(); const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); db.exec('CREATE TABLE IF NOT EXISTS monara (fone TEXT PRIMARY KEY, t INTEGER, r TEXT)'); const M = { fotos: [], msgs: [], nc: [], etiquetas: [], cards: [], notasApi: 0, encerrou: 0, opLidas: 0, html: HTML(opt.html), propostas: opt.propostas || [] };
  const env = Object.assign({ MONARA_ZAP: '0', ZR_API_KEY: 'k', NC_TOKEN: 't', FC_LOGIN: 'l', FC_SENHA: 's', SEGREDO_URL: 'seg',
    KV: { async get(k, o) { const v = kv.has(k) ? kv.get(k) : null; return v != null && (o === 'json' || (o && o.type === 'json')) ? JSON.parse(v) : v; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, opt.env || {});
  kv.set('fc_ck', 'sessao=abcdefghij');
  const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async (u, init = {}) => { u = String(u); const m = (init.method || 'GET').toUpperCase(); const body = init.body && /^[\[{]/.test(String(init.body)) ? JSON.parse(init.body) : init.body;
    if (u.includes('fullconsig')) return J({ consulta: M.html });
    if (u.includes('/api/whatsapp/message/')) { if (opt.zapFora) return J({ e: 1 }, 500); if (body.type === 'image') { M.fotos.push({ url: body.url, leg: body.caption, para: body.number, antes: M.msgs.filter(x => x.autor !== 'usuario').length }); return J({ ok: 1 }); } M.msgs.push({ autor: 'atendente', createdAt: new Date().toISOString(), mensagem: { type: 'text', mensagem: body.message }, para: body.number }); return J({ ok: 1 }); }
    if (/\/api\/v2\/conversations\/chatId\//.test(u)) return J({ conversation: { _id: 'a'.repeat(24) } });
    if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return J({ messages: M.msgs });
    if (u.includes('/api/vincular_etiquetas')) { M.etiquetas.push(...body.labels_to_add); return J({}); }
    if (u.includes('/api/v2/crm/cards')) { M.cards.push(body.stageId || body.targetStageId); return J({}); }
    if (/\/conversation\/[^/]+\/comment/.test(u)) { M.notasApi++; return J({}, 401); }
    if (u.includes('/api/conversa/encerrar')) { M.encerrou++; return J({}); }
    if (u.includes('/customers?')) return J({ data: [] });
    if (u.includes('/proposals?')) return J({ data: M.propostas });
    if (u.includes('/integrations/facta/simulate-margin')) { M.nc.push({ t: 'simula', body }); return J({ data: { execution_id: 'ex1' } }); }
    if (u.includes('/integrations/executions/ex1')) return J({ data: { status: 'completed', result: { simulations: opt.semOferta ? [{ status: 'error', rejection_reason: 'CPF não elegível' }] : [
      { status: 'success', eligibility: 'enabled_eligible', offer_token: 'tk-normal', released_amount: 25258.89, installment: 567.34, rate: 1.85, term: 108, table_id: 72427, table_name: 'INSS NOVO SMART 1,85%' },
      { status: 'success', eligibility: 'enabled_eligible', offer_token: 'tk-car', released_amount: 26000, installment: 567.34, rate: 1.85, term: 108, table_id: 1, table_name: 'INSS NOVO (+90d Car) 1,85%' },
      { status: 'success', eligibility: 'enabled_eligible', offer_token: 'tk-flex', released_amount: 27000, installment: 567.34, rate: 1.85, term: 108, table_id: 2, table_name: 'INSS FLEX 1,85%' },
      { status: 'success', eligibility: 'enabled_eligible', offer_token: 'tk-taxa', released_amount: 28000, installment: 567.34, rate: 1.66, term: 108, table_id: 3, table_name: 'INSS NOVO 1,66%' },
      { status: 'success', eligibility: 'available_not_enabled', offer_token: 'tk-bloq', released_amount: 29000, installment: 567.34, rate: 1.85, term: 108, table_id: 4, table_name: 'INSS NOVO TOP' }] } } });
    if (u.includes('/integrations/facta/send-margin')) { M.nc.push({ t: 'digita', body }); return J({ data: { operation_id: 'op1' } }); }
    if (u.includes('/integrations/operations/op1')) { M.opLidas++; if (M.opLidas <= (opt.opPendente ?? 1)) return J({ data: { status: 'processing', retry_after_seconds: 3 } }); if (opt.opFalha) return J({ data: { status: 'failed', error: { message: 'Reprovado política interna' } } }); return J({ data: { status: 'completed', bank_external_id: '124987086', proposal_id: 55, result: { flag: 'ok', formalization_link: 'https://facta.ly/abc123' } } }); }
    throw new Error('fetch não previsto no teste: ' + m + ' ' + u); };
  const fila = () => JSON.parse(kv.get('fila') || '{"ordens":[],"gente":[]}');
  const linha = async f => db.prepare('SELECT fone, st, t, v FROM f2 WHERE fone = ?').get(f);
  const volta = (f, min) => { const r = db.prepare('SELECT v FROM f2 WHERE fone = ?').get(f); const P = JSON.parse(r.v); P.tSim -= min * 60000; db.prepare('UPDATE f2 SET t = t - ?, v = ? WHERE fone = ?').run(min * 60000, JSON.stringify(P), f); for (const x of M.msgs) x.createdAt = new Date(Date.parse(x.createdAt) - min * 60000).toISOString(); };
  return { env, M, kv, db, fila, linha, volta }; }
const FT = '5531997640836', FC = '5511988887777';   // número de teste · número de cliente (de mentira)
const ev = (fone, txt, tipo = 'text') => ({ type: 'message_received', author: { type: 'usuario' }, chatId: fone, sessionId: 'sid1', conversationId: 'a'.repeat(24), contactName: 'Jose Teste', message: { type: tipo, mensagem: txt } });
const cli = (m, fone, txt, tipo) => { m.M.msgs.push({ autor: 'usuario', createdAt: new Date().toISOString(), mensagem: { type: tipo || 'text', mensagem: txt } }); return W.trata(m.env, ev(fone, txt, tipo)); };
const nossas = m => m.M.msgs.filter(x => x.autor !== 'usuario').map(x => x.mensagem.mensagem);
const H = h => { globalThis.__hBR = h; }; const hBR = 10; H(10);   // 10h = dentro do horário da flash; os cenários trocam a hora quando precisa
const aceitos = m => m.fila().aceitos || [];

{ console.log('S1 — número de teste: CPF → simulação → "1" → digitação → link');
  const m = mundo({ env: { F3_DIGITA: 'teste' } }); await cli(m, FT, '529.982.247-25'); let r = await m.linha(FT); const n = nossas(m); if (!r) console.log('DEBUG', JSON.stringify([...m.kv.entries()].filter(([k]) => /^log:/.test(k))).slice(0, 1500));
  T('S1 simulação saiu', n.some(t => /Novo Crédito Disponível/.test(t) && /24\.940,79/.test(t) && /108x de \*R\$ 567,34/.test(t)), n.map(t => t.slice(0, 50)));
  T('S1 estado sim', r && r.st === 'sim', r && r.st); T('S1 etiqueta 01 A', m.M.etiquetas.includes('6a43c01103ff79b4de767ef9')); T('S1 card Simulação', m.M.cards.includes('6b0b477be2fe0358135f1ea3'), m.M.cards);
  T('S1 nota na fila do Chrome', (m.fila().notas || []).some(x => /simulação R\$ 24\.940,79/.test(x.texto))); T('S1 não foi para a fila de pedidos do Chrome', !m.fila().ordens.length, m.fila().ordens); T('S1 nada no New Corban ainda', !m.M.nc.length);
  await cli(m, FT, '1'); r = await m.linha(FT);
  T('S1 "Perfeito" saiu', nossas(m).some(t => /^Perfeito, Jose! 🙏/.test(t)), nossas(m).slice(-1)); T('S1 estado dig', r.st === 'dig', r.st);
  const dg = m.M.nc.find(x => x.t === 'digita'); const sm = m.M.nc.find(x => x.t === 'simula');
  T('S1 simulou a parcela da simulação', sm && sm.body.installment_amount === 567.34 && sm.body.term === 108 && sm.body.client.tax_id === '52998224725' && sm.body.client.enrollment === '1234567890' && sm.body.client.birth_date === '1960-05-10', sm && sm.body);
  T('S1 escolheu a tabela certa (1,85%, sem carência, sem Flex, liberada)', dg && dg.body.offer_token === 'tk-normal', dg && dg.body.offer_token);
  T('S1 corpo da digitação igual ao do robô', dg && dg.body.product_id === 1 && dg.body.covenant_id === 7000 && dg.body.seller_id === 24549 && dg.body.bank_username === '94271_STEFANY' && dg.body.covenant_group === 'inss' && dg.body.simulation_basis === 'by_installment_amount' && dg.body.payment.method === 'bank_account', dg && dg.body);
  T('S1 conta do FullConsig', dg && JSON.stringify(dg.body.liberation_account) === JSON.stringify({ account_type: 'CC', bank_code: '237', agency_number: '1234', account_number: '12345', account_digit: '6' }), dg && dg.body.liberation_account);
  T('S1 cliente/benefício/endereço/telefone', dg && dg.body.client.gender === 'M' && dg.body.client.name === 'JOSE TESTE DA SILVA' && dg.body.client.mother_name === 'MARIA TESTE' && dg.body.client.income_amount === 1621 && dg.body.benefit.registration_number === '1234567890' && dg.body.benefit.benefit_species === 41 && dg.body.benefit.benefit_dispatch_date === '2015-02-01' && dg.body.address.zip_code === '30140000' && dg.body.address.state === 'MG' && dg.body.phone.area_code === '31' && dg.body.phone.number === '997640836', dg && dg.body);
  await W.f2Relogio(m.env); r = await m.linha(FT); T('S1 digitação recém-enviada: a 1ª volta do relógio insiste até o banco terminar e já manda o link', r.st === 'feito' && m.M.opLidas >= 2, { st: r.st, lidas: m.M.opLidas });
  const lk = nossas(m).find(t => /facta\.ly/.test(t)) || '';
  T('S1 link "Boa notícia" com o valor real e o banco da conta', /^✅ \*Boa notícia, Jose!\* Seu crédito de \*R\$ 25\.258,89\* foi aprovado para cair na sua conta do banco \*Bradesco\*\./.test(lk) && lk.includes('https://facta.ly/abc123'), lk.slice(0, 160));
  T('S1 estado feito e dados do cliente apagados', r.st === 'feito' && !JSON.parse(r.v).ficha && !JSON.parse(r.v).conta, r.st); T('S1 card Link enviado', m.M.cards.includes('6b0b477be2fe0358135f1ea4'));
  T('S1 nota LINK ENVIADO', (m.fila().notas || []).some(x => /LINK ENVIADO FACTA R\$ 25\.258,89 nº 124987086/.test(x.texto)), (m.fila().notas || []).map(x => x.texto.slice(0, 60)));
  await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S1 relógio de novo não repete nada', m.M.nc.filter(x => x.t === 'digita').length === 1 && nossas(m).filter(t => /facta\.ly/.test(t)).length === 1);
  await cli(m, FT, 'obrigado'); T('S1 depois do link, "obrigado" não refaz nada', m.M.nc.filter(x => x.t === 'digita').length === 1); }

{ console.log('S2 — 30 min sem resposta → digita → link "proposta pronta"');
  const m = mundo({ env: { F3_DIGITA: 'teste' }, opPendente: 0 }); await cli(m, FT, '52998224725'); await W.f2Relogio(m.env); T('S2 antes dos 30 min nada', !m.M.nc.length);
  H(10); m.volta(FT, 31); await Promise.all([W.f2Relogio(m.env), W.f2Relogio(m.env)]); let r = await m.linha(FT);
  if (hBR >= 8 && hBR < 21) { T('S2 digitou 1 vez só (2 relógios juntos)', m.M.nc.filter(x => x.t === 'digita').length === 1, m.M.nc.length); await W.f2Relogio(m.env); await W.f2Relogio(m.env); r = await m.linha(FT); const lk = nossas(m).filter(t => /facta\.ly/.test(t));
    T('S2 link "proposta pronta", 1 vez', lk.length === 1 && /^🎉 \*Jose, sua proposta está pronta!\*/.test(lk[0]), lk.map(t => t.slice(0, 60))); T('S2 feito', r.st === 'feito', r.st); }
  else T('S2 fora das 8h–21h: espera', r.st === 'sim' && !m.M.nc.length, r.st); }

{ console.log('S3 — respostas que não são aceite → gente, sem digitar');
  for (const [t, tipo] of [['2', 'text'], ['3', 'text'], ['quero 10 mil', 'text'], ['', 'audio']]) { const m = mundo({ env: { F3_DIGITA: 'teste' } }); await cli(m, FT, '52998224725'); await cli(m, FT, t, tipo); const r = await m.linha(FT);
    T('S3 "' + (t || 'áudio') + '" → gente', r.st === 'gente' && !m.M.nc.length && m.fila().gente.length === 1 && /NUVEM: /.test(m.fila().gente[0].motivo), { st: r.st, g: m.fila().gente });
    m.volta(FT, 40); await W.f2Relogio(m.env); T('S3 "' + (t || 'áudio') + '" → relógio não digita depois', !m.M.nc.length); } }

{ console.log('S4 — digitação desligada (padrão): aceite → "Perfeito" + gente');
  const m = mundo(); await cli(m, FT, '52998224725'); await cli(m, FT, 'sim'); const r = await m.linha(FT);
  T('S4 não digitou', !m.M.nc.length); T('S4 gente com o motivo', r.st === 'gente' && /número de TESTE sem o OK/.test(m.fila().gente[0].motivo) && !aceitos(m).length, m.fila().gente); T('S4 Perfeito saiu', nossas(m).some(t => /^Perfeito/.test(t))); }

{ console.log('S5 — cliente comum com a F2 desligada (padrão) → Chrome, como hoje');
  const m = mundo(); await cli(m, FC, '52998224725'); T('S5 pedido na fila do Chrome', m.fila().ordens.length === 1 && m.fila().ordens[0].cpf === '52998224725', m.fila()); T('S5 nenhuma simulação da nuvem', !nossas(m).some(t => /Novo Crédito/.test(t))); T('S5 nada no D1', !(await m.linha(FC))); }

{ console.log('S6 — cliente comum, F2_TODOS = 1: a nuvem vende o dia inteiro (Stefany 02/12 16:57)');
  H(10); let m = mundo({ env: { F2_TODOS: '1', F3_DIGITA: '1' } }); await cli(m, FC, '52998224725'); let r = await m.linha(FC);
  T('S6 10h: a nuvem manda a simulação', r && r.st === 'sim' && nossas(m).some(t => /Novo Crédito/.test(t)) && !m.fila().ordens.length, { st: r && r.st, f: m.fila() });
  await cli(m, FC, '1'); r = await m.linha(FC); const a = aceitos(m)[0] || {};
  T('S6 10h aceitou (flash) → Chrome marcado "aceitou" com os valores, nuvem não digita', r.st === 'chrome' && !m.M.nc.length && a.marca === 'aceitou' && a.cpf === '52998224725' && a.banco === 'FACTA' && a.liberado === '24.940,79' && a.parcela === '567,34' && a.prazo === 108 && a.fone === FC && a.conv && a.sid && /flash/.test(a.porque), a);
  T('S6 "Perfeito" saiu e não foi para a fila comum (sem 2ª simulação) nem para gente', nossas(m).some(t => /^Perfeito/.test(t)) && !m.fila().ordens.length && !m.fila().gente.length, m.fila()); T('S6 a ficha fica guardada enquanto o Chrome não resolve', !!JSON.parse(r.v).ficha && !!JSON.parse(r.v).conta);
  T('S6 nota "passado ao Chrome"', (m.fila().notas || []).some(x => /ACEITOU a simulação de R\$ 24\.940,79.*passado ao Chrome já marcado/.test(x.texto)));
  H(19); m = mundo({ env: { F2_TODOS: '1', F3_DIGITA: '1' } }); await cli(m, FC, '52998224725'); await cli(m, FC, '1'); T('S6 19h aceitou (fora da flash, com conta) → a nuvem digita', m.M.nc.filter(x => x.t === 'digita').length === 1 && !aceitos(m).length && (await m.linha(FC)).st === 'dig');
  H(10); m = mundo({ env: { F2_TODOS: '1', F3_DIGITA: '1' }, opPendente: 0 }); await cli(m, FC, '52998224725'); m.volta(FC, 31); await W.f2Relogio(m.env); T('S6 10h, 30 min sem resposta, com conta → a nuvem digita (digitação automática não é flash)', m.M.nc.filter(x => x.t === 'digita').length === 1 && !aceitos(m).length, (await m.linha(FC)).st);
  H(10); m = mundo({ env: { F2_TODOS: '1', F3_DIGITA: '1' }, html: { margem: '150,00', contrato: 1 } }); await cli(m, FC, '52998224725'); await cli(m, FC, 'sim'); T('S6 10h aceitou, margem abaixo de R$ 200 com empréstimo (fora do critério da flash) → a nuvem digita', m.M.nc.filter(x => x.t === 'digita').length === 1 && !aceitos(m).length);
  H(19); m = mundo({ env: { F2_TODOS: '1' } }); await cli(m, FC, '52998224725'); await cli(m, FC, '1'); T('S6 digitação da nuvem desligada (cliente comum) → Chrome marcado, sem digitar', !m.M.nc.length && aceitos(m).length === 1 && /desligada/.test(aceitos(m)[0].porque), aceitos(m));
  H(23); m = mundo({ env: { F2_TODOS: '1', F3_DIGITA: '1' } }); await cli(m, FC, '52998224725'); T('S6 23h: simula (resposta a quem escreveu)', (await m.linha(FC)).st === 'sim'); m.volta(FC, 31); await W.f2Relogio(m.env); T('S6 23h, 30 min sem resposta → espera as 8h (nada proativo à noite)', (await m.linha(FC)).st === 'sim' && !m.M.nc.length && !aceitos(m).length);
  H(8); await W.f2Relogio(m.env); T('S6 8h do dia seguinte → digita', m.M.nc.filter(x => x.t === 'digita').length === 1); H(10); }

{ console.log('S7 — sem conta corrente completa no FullConsig: a nuvem simula; aceite ou 30 min → Chrome marcado');
  for (const h of [{ banco: '' }, { tipo: 'Conta Poupança' }, { conta: '' }, { conta: '1234-X' }]) { H(19); const m = mundo({ html: h, env: { F2_TODOS: '1', F3_DIGITA: '1' } }); await cli(m, FC, '52998224725'); const r0 = await m.linha(FC); await cli(m, FC, '1'); const a = aceitos(m)[0] || {};
    T('S7 ' + JSON.stringify(h) + ' aceitou → Chrome marcado', r0 && r0.st === 'sim' && !m.M.nc.length && a.marca === 'aceitou' && /sem conta/.test(a.porque) && (await m.linha(FC)).st === 'chrome', { r0: r0 && r0.st, a }); }
  H(10); let m = mundo({ html: { banco: '' }, env: { F2_TODOS: '1', F3_DIGITA: '1' } }); await cli(m, FC, '52998224725'); m.volta(FC, 31); await W.f2Relogio(m.env); T('S7 sem conta, 30 min sem resposta → Chrome marcado "30min"', !m.M.nc.length && (aceitos(m)[0] || {}).marca === '30min', aceitos(m));
  m = mundo({ html: { banco: '' } }); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); T('S7 número de teste sem o OK → gente (nem nuvem nem Chrome fazem proposta)', !m.M.nc.length && !aceitos(m).length && (await m.linha(FT)).st === 'gente');
  m = mundo({ html: { banco: '' }, env: { F3_DIGITA: 'teste' } }); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); T('S7 número de teste com o OK (F3_DIGITA = teste), sem conta → Chrome marcado', aceitos(m).length === 1 && !m.M.nc.length); }

{ console.log('S14 — tempo de espera do Chrome (Stefany 02/12 18:01): não resolveu → a nuvem digita com o que tem no FullConsig');
  const prop = { customer: { cpf: '52998224725' }, stage: 'awaiting_formalization', dates: { created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') }, bank_reference: { proposal_number: '777' } };
  const passa = async (opt, msg = '1', min = 11) => { H(10); const m = mundo(Object.assign({ env: { F2_TODOS: '1', F3_DIGITA: '1' }, opPendente: 0 }, opt)); await cli(m, FC, '52998224725'); if (msg) await cli(m, FC, msg); else { m.volta(FC, 31); await W.f2Relogio(m.env); } if (min) m.db.prepare("UPDATE f2 SET t = t - ?, v = json_set(v, '$.tRep', json_extract(v, '$.tRep') - ?) WHERE st = 'chrome'").run(min * 60000, min * 60000); return m; };
  let m = await passa({}, '1', 5); await W.f2Relogio(m.env); T('S14 antes dos 10 min: espera, nada digitado', (await m.linha(FC)).st === 'chrome' && !m.M.nc.length && aceitos(m).length === 1);
  m = await passa(); m.M.propostas.push(prop); await W.f2Relogio(m.env); let r = await m.linha(FC); T('S14 o Chrome fez (tem proposta no New Corban) → repassado, a nuvem não digita e apaga a ficha', r.st === 'repassado' && !m.M.nc.length && !JSON.parse(r.v).ficha && !m.fila().gente.length, r.st);
  m = await passa(); await W.f2Relogio(m.env); r = await m.linha(FC); T('S14 aceitou na flash, Chrome não resolveu em 10 min → a nuvem digita com a conta do FullConsig e tira da fila do Chrome (e o link sai na mesma volta)', r.st === 'feito' && m.M.nc.filter(x => x.t === 'digita').length === 1 && !aceitos(m).length && m.M.nc.find(x => x.t === 'digita').body.liberation_account.bank_code === '237', r.st);
  await W.f2Relogio(m.env); T('S14 depois sai o link "Boa notícia"', nossas(m).filter(t => /^✅ \*Boa notícia/.test(t) && /facta\.ly/.test(t)).length === 1 && (await m.linha(FC)).st === 'feito');
  await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S14 não digita 2 vezes', m.M.nc.filter(x => x.t === 'digita').length === 1);
  const contaDe = async h => { const x = await passa({ html: h }); await W.f2Relogio(x.env); const d = x.M.nc.find(q => q.t === 'digita'); return { x, c: d && d.body.liberation_account }; };
  let k = await contaDe({ banco: '' }); T('S14 REGRA DA CONTA — sem banco nenhum → aleatória: Caixa 104, agência 0001, 111113-1, poupança', JSON.stringify(k.c) === JSON.stringify({ account_type: 'CP', bank_code: '104', agency_number: '0001', account_number: '111113', account_digit: '1' }) && !aceitos(k.x).length, k.c);
  T('S14 link da conta aleatória não fala o nome do banco', nossas(k.x).some(t => /foi aprovado para cair na sua conta\.\n/.test(t)), nossas(k.x).slice(-1));
  k = await contaDe({ conta: '' }); T('S14 REGRA DA CONTA — cartão magnético (banco e agência, sem conta) → a conta é a agência, dígito = último da agência, corrente', JSON.stringify(k.c) === JSON.stringify({ account_type: 'CC', bank_code: '237', agency_number: '1234', account_number: '1234', account_digit: '4' }), k.c);
  T('S14 cartão magnético: o link fala o banco do cliente', nossas(k.x).some(t => /do banco \*Bradesco\*/.test(t)), nossas(k.x).slice(-1));
  k = await contaDe({ tipo: 'Conta Poupança' }); T('S14 REGRA DA CONTA — poupança completa no FullConsig → usa a conta dele como poupança', JSON.stringify(k.c) === JSON.stringify({ account_type: 'CP', bank_code: '237', agency_number: '1234', account_number: '12345', account_digit: '6' }), k.c);
  k = await contaDe({ banco: '999 - V8 DIGITAL' }); T('S14 REGRA DA CONTA — banco 999 V8 DIGITAL não vale → aleatória', k.c && k.c.bank_code === '104' && k.c.agency_number === '0001', k.c);
  k = await contaDe({ conta: '1234-X' }); T('S14 REGRA DA CONTA — conta com dígito X → usa com o X', k.c && k.c.account_number === '1234' && k.c.account_digit === 'X' && k.c.bank_code === '237', k.c);
  m = await passa({ env: { F2_TODOS: '1' } }); await W.f2Relogio(m.env); T('S14 digitação da nuvem desligada: Chrome não resolveu → gente', (await m.linha(FC)).st === 'gente' && !m.M.nc.length && /desligada/.test(m.fila().gente[0].motivo));
  m = await passa({ html: { banco: '' } }, '', 11); H(23); await W.f2Relogio(m.env); T('S14 pedido de 30 min, à noite → espera as 8h', (await m.linha(FC)).st === 'chrome'); H(10);
  m = await passa({ env: { F2_TODOS: '1', F3_DIGITA: '1', F2_ESPERA_MIN: '20' } }, '1', 11); await W.f2Relogio(m.env); T('S14 F2_ESPERA_MIN = 20: aos 11 min ainda espera', (await m.linha(FC)).st === 'chrome' && !m.M.nc.length);
  const ctx = { waitUntil() {} }; m = await passa({}, '1', 0); const a = aceitos(m)[0]; const rr = await W.nuvemPadrao.fetch(new Request('https://x/fila_ok/seg?t=' + encodeURIComponent('a' + a.t + a.fone), { method: 'POST' }), m.env, ctx); T('S14 o robô confirma (fila_ok) e o pedido sai da fila', rr.status === 200 && !aceitos(m).length, aceitos(m)); }

{ console.log('S16 — link na hora: o relógio insiste só em digitação nova e não trava se o banco demorar');
  H(10); let m = mundo({ env: { F3_DIGITA: 'teste' }, opPendente: 99 }); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); await W.f2Relogio(m.env); T('S16 banco não terminou em 45 s → continua esperando (sem link, sem gente)', (await m.linha(FT)).st === 'dig' && m.M.opLidas === 9 && !m.fila().gente.length && !nossas(m).some(t => /facta\.ly/.test(t)), m.M.opLidas);
  m.db.prepare("UPDATE f2 SET v = json_set(v, '$.tDig', json_extract(v, '$.tDig') - 120000)").run(); const antes = m.M.opLidas; await W.f2Relogio(m.env); T('S16 digitação com mais de 90 s: confere 1 vez por volta', m.M.opLidas === antes + 1, m.M.opLidas - antes);
  m = mundo({ env: { F3_DIGITA: 'teste' }, opPendente: 3 }); await cli(m, FT, '52998224725'); m.volta(FT, 31); await W.f2Relogio(m.env); const r = await m.linha(FT); T('S16 30 min: digita e manda o link "proposta pronta" na mesma volta', r.st === 'feito' && nossas(m).filter(t => /^🎉/.test(t) && /facta\.ly/.test(t)).length === 1, r.st); }

{ console.log('S18 — FATIA 4: toques do link pela nuvem (40 min, dia seguinte 9h e 15h) e follow-up da simulação');
  const velho = (m, f, min) => { const x = min * 60000; m.db.prepare("UPDATE f2 SET t = t - ?1, v = json_set(v, '$.tSim', json_extract(v, '$.tSim') - ?1, '$.tLink', json_extract(v, '$.tLink') - ?1, '$.cliT', json_extract(v, '$.cliT') - ?1) WHERE fone = ?2").run(x, f); for (const q of m.M.msgs) q.createdAt = new Date(Date.parse(q.createdAt) - x).toISOString(); };
  const prop = st => ({ customer: { cpf: '52998224725' }, stage: st, dates: { created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') }, bank_reference: { proposal_number: '124987086' } });
  const comLink = async (st = 'awaiting_formalization') => { H(10); const m = mundo({ env: { F3_DIGITA: 'teste' }, opPendente: 0 }); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); await W.f2Relogio(m.env); m.M.propostas.push(prop(st)); return m; };
  const toques = m => nossas(m).filter(t => /conseguiu abrir o link|separadinha|consegue concluir hoje|automaticamente cancelada|Ficou com mais alguma dúvida/i.test(t)); const P = async m => JSON.parse((await m.linha(FT)).v);
  let m = await comLink(); T('S18 nota do link traz a programação dos toques', (m.fila().notas || []).some(x => /LINK ENVIADO.*PROGRAMADO se não assinar nem responder: \d\d:\d\d \(40 min\) · \d\d:\d\d \(\/132\) · amanhã 09:00 · amanhã 15:00 \(toques com o link, pela nuvem\)/.test(x.texto)), (m.fila().notas || []).map(x => x.texto.slice(-150)));
  await W.f2Relogio(m.env); velho(m, FT, 30); await W.f2Relogio(m.env); T('S18 antes dos 40 min: nenhum toque', !toques(m).length);
  velho(m, FT, 11); await W.f2Relogio(m.env); let tq = toques(m); T('S18 41 min: toque "conseguiu abrir o link" com o link, 1 vez', tq.length === 1 && /^Bom dia, Jose! 😊 Conseguiu abrir o link da sua proposta\? Se travou em alguma parte, me fala que eu te ajudo 🙏\n\nhttps:\/\/facta\.ly\/abc123/.test(tq[0]) && (await m.linha(FT)).st === 'feito', tq);
  await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S18 não repete o toque de 40 min', toques(m).length === 1); T('S18 nota do toque', (m.fila().notas || []).some(x => /toque do link \(40 min\) enviado\. Próximo: 2 h do link \(\/132\)/.test(x.texto)));
  velho(m, FT, 40 * 60); m.db.prepare("UPDATE f2 SET v = json_set(v, '$.cliT', ?) WHERE fone = ?").run(Date.now() - 2 * 3600000, FT); await W.f2Relogio(m.env); tq = toques(m); T('S18 dia seguinte 09:10: toque "Bom dia… separadinha"', tq.length === 2 && /^Bom dia, Jose! 😊 A sua proposta continua separadinha aqui\. Falta só abrir o link e confirmar pelo celular, leva uns 2 minutinhos:\n\nhttps:\/\/facta\.ly\/abc123\n\nSe travar em alguma parte, me chama que eu te ajudo agora 🙏/.test(tq[1]), tq.slice(-1));
  await W.f2Relogio(m.env); T('S18 nunca 2 mensagens nossas em 1 h: o das 15h espera', toques(m).length === 2); velho(m, FT, 61); await W.f2Relogio(m.env); await W.f2Relogio(m.env); tq = toques(m); T('S18 dia seguinte 15:10: toque "consegue concluir hoje?" e acaba', tq.length === 3 && /^Jose, consegue concluir hoje\? 😊 Se quiser, faço com você agora, passo a passo, aqui pelo WhatsApp:\n\nhttps:\/\/facta\.ly\/abc123/.test(tq[2]) && (await m.linha(FT)).st === 'fim', { n: tq.length, st: (await m.linha(FT)).st });
  await W.f2Relogio(m.env); T('S18 depois dos 3 toques não sai mais nada', toques(m).length === 3);
  m = await comLink(); velho(m, FT, 41); H(23); await W.f2Relogio(m.env); T('S18 à noite não sai toque', !toques(m).length && (await m.linha(FT)).st === 'feito'); H(10);
  m = await comLink(); velho(m, FT, 41); m.M.msgs.push({ autor: 'usuario', createdAt: new Date().toISOString(), mensagem: { type: 'text', mensagem: 'vou ver depois' } }); await W.f2Relogio(m.env); T('S18 cliente respondeu depois do link (visto na conversa) → sem toque', !toques(m).length && (await P(m)).fimToque === 'cliente respondeu', await P(m));
  m = await comLink(); await cli(m, FT, 'Oi'); velho(m, FT, 41); await W.f2Relogio(m.env); T('S18 cliente escreveu para a nuvem depois do link → sem toque', !toques(m).length && (await m.linha(FT)).st === 'fim');
  m = await comLink('in_progress'); velho(m, FT, 41); await W.f2Relogio(m.env); T('S18 já assinou (New Corban saiu de "esperando assinatura") → sem toque', !toques(m).length && /in_progress/.test((await P(m)).fimToque), (await P(m)).fimToque);
  m = await comLink(); velho(m, FT, 41); m.M.msgs.push({ autor: 'atendente', createdAt: new Date().toISOString(), mensagem: { type: 'text', mensagem: 'Oi, sou a Stefany, posso te ajudar?' } }); await W.f2Relogio(m.env); T('S18 atendente escreveu depois do link → a nuvem não manda toque', !toques(m).length && /atendente/.test((await P(m)).fimToque));
  m = await comLink(); velho(m, FT, 40 * 60); m.db.prepare("UPDATE f2 SET v = json_set(v, '$.cliT', ?) WHERE fone = ?").run(Date.now() - 2 * 3600000, FT); m.M.msgs.push({ autor: 'atendente', createdAt: new Date().toISOString(), mensagem: { type: 'text', mensagem: 'Bom dia! A sua proposta continua separadinha aqui: https://facta.ly/abc123' } }); await W.f2Relogio(m.env); T('S18 o robô do Chrome já mandou o toque das 9h → a nuvem não repete', !toques(m).some(t => t.includes('\u2063')) && (await P(m)).tq.d9Por === 'robô', await P(m));
  m = await comLink(); velho(m, FT, 40 * 60); await W.f2Relogio(m.env); T('S18 janela de 24 h fechada → sem toque', !toques(m).length && /janela de 24 h/.test((await P(m)).fimToque), (await P(m)).fimToque);
  m = await comLink(); m.db.prepare("UPDATE f2 SET t = ?1, v = json_set(json_remove(v, '$.tLink', '$.tq', '$.cliT'), '$.tSt', ?1) WHERE fone = ?2").run(Date.now() - 45 * 60000, FT); for (const q of m.M.msgs) q.createdAt = new Date(Date.parse(q.createdAt) - 45 * 60000).toISOString(); await W.f2Relogio(m.env); T('S18 pedido com link feito antes da fatia 4 (sem a hora do link) também recebe o toque de 40 min', toques(m).length === 1 && (await m.linha(FT)).st === 'feito', { n: toques(m).length, st: (await m.linha(FT)).st });
  H(10); m = mundo({ html: { margem: '100,00', contrato: 1 }, env: { F3_DIGITA: 'teste' } }); await cli(m, FT, '52998224725'); m.volta(FT, 31); await W.f2Relogio(m.env); T('S18 abaixo de R$ 5 mil: 30 min não digita', (await m.linha(FT)).st === 'sem30' && !m.M.nc.length);
  await W.f2Relogio(m.env); const fu = () => nossas(m).filter(t => /conseguiu ver a simulação que te mandei/.test(t)); T('S18 antes de 1 h: sem follow-up da simulação', !fu().length); velho(m, FT, 30); await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S18 1 h: follow-up da simulação, 1 vez', fu().length === 1 && /^Jose, conseguiu ver a simulação que te mandei\? 😊 Se quiser, eu já deixo a sua proposta prontinha\. Posso fazer\?/.test(fu()[0]), fu());
  await cli(m, FT, 'sim'); T('S18 respondeu "sim" ao follow-up → digita', m.M.nc.filter(x => x.t === 'digita').length === 1); }

{ console.log('S19 — conta que o cliente escreveu no chat (contaDoTexto1227 do robô) entra na frente da conta dos sistemas');
  const conta = async (opt, msg) => { H(19); const m = mundo(Object.assign({ env: { F2_TODOS: '1', F3_DIGITA: '1' }, opPendente: 0 }, opt)); await cli(m, FC, '52998224725'); await cli(m, FC, msg); const d = m.M.nc.find(q => q.t === 'digita'); return { m, c: d && d.body.liberation_account }; };
  let k = await conta({}, 'sim, minha conta é Caixa agência 4151 conta 12345-6 poupança'); T('S19 aceitou e mandou a conta na mesma mensagem → digita com a conta do cliente (não a do FullConsig)', JSON.stringify(k.c) === JSON.stringify({ account_type: 'CP', bank_code: '104', agency_number: '4151', account_number: '12345', account_digit: '6' }), k.c);
  k = await conta({ html: { banco: '' } }, '1 Bradesco agencia 0456 conta corrente 99887-1'); T('S19 sem conta no FullConsig + conta do cliente (fora da flash) → a nuvem digita direto com a conta dele', JSON.stringify(k.c) === JSON.stringify({ account_type: 'CC', bank_code: '237', agency_number: '0456', account_number: '99887', account_digit: '1' }) && !aceitos(k.m).length, { c: k.c, a: aceitos(k.m) });
  T('S19 o link fala o banco do cliente', nossas(k.m).some(t => /^Perfeito/.test(t)));
  k = await conta({}, 'minha conta é Itaú agência 1234 conta 55667-8'); T('S19 mandou só a conta, sem dizer que aceita → gente, sem digitar, com a conta anotada no motivo', !k.c && (await k.m.linha(FC)).st === 'gente' && /informou a conta do banco 341/.test(k.m.fila().gente[0].motivo), k.m.fila().gente);
  k = await conta({}, 'não quero, minha conta é Caixa agência 4151 conta 12345-6'); T('S19 "não quero" + conta → não é aceite', !k.c && (await k.m.linha(FC)).st === 'gente');
  k = await conta({}, 'sim, conta 123'); T('S19 conta incompleta não vale e a frase não é aceite pela regra do robô → gente', !k.c && (await k.m.linha(FC)).st === 'gente'); k = await conta({}, 'sim'); T('S19 sem conta do cliente continua usando a do FullConsig', k.c && k.c.bank_code === '237' && k.c.account_number === '12345', k.c); }

{ console.log('S15 — o agente recebe o motivo quando o cliente escreve depois de um pedido parado');
  H(10); const m = mundo(); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); await cli(m, FT, 'Oi'); const g = m.fila().gente[0] || {};
  T('S15 chamado leva o motivo da nuvem', /escreveu depois do pedido — a NUVEM parou este pedido: aceitou a simulação de R\$ 24\.940,79/.test(g.motivo || ''), g); }

{ console.log('R — ROBÔ 15.71: trechos de verdade do dinseguro-core.js rodando com o pedido que a nuvem põe na fila');
  const core = fs.readFileSync(CORE, 'utf8').split('\n'); const ix = (re, de = 0) => core.findIndex((l, n) => n >= de && re.test(l));
  const iZ = ix(/window\.dinsZrOrdem = async \(/), jZ = ix(/return \{ ok, fonte, juntos: /, iZ), iA = ix(/window\.dinsAutoCpf = \(h, cpf/), jA = ix(/GM_setValue\('auto_ordens', O\); return true; \};/, iA), iL = ix(/for \(const a of \(\(FL && FL\.aceitos\) \|\| \[\]\)\)/), jL = ix(/15\.58 \(PLANO-NUVEM item 1/, iL);
  T('R achei os trechos no robô', iZ > 0 && jZ >= iZ && iA > 0 && jA >= iA && iL > 0 && jL > iL, { iZ, jZ, iA, jA, iL, jL });
  const monta = () => new Function('const GM = {}; const GM_getValue = (k, d) => (k in GM ? JSON.parse(JSON.stringify(GM[k])) : d); const GM_setValue = (k, v) => { GM[k] = JSON.parse(JSON.stringify(v)); }; const window = { dinsZrPonte: () => ({ ok: 1 }), dinsJaAssinou: () => false }; const diario = () => {}; const hhmm = () => "hh:mm"; const cpfDigitoOk = () => true; const cpfConv1559 = async () => ""; const jaAssinou1559 = async () => null; const gente = []; const gente1303 = (o, ac, det) => gente.push({ ac, det }); const zrCliEscreveu1256 = () => {};\n' + core.slice(iZ, jZ + 1).join('\n') + '\n' + core.slice(iA, jA + 1).join('\n') + '\n' + core.find(l => /const elegivel1287 = /.test(l)) + '\nconst laco = async (FL, ok85) => {\n' + core.slice(iL, jL).join('\n') + '\n};\nreturn { window, GM, elegivel1287, laco, gente };')();
  const devolveSim = o => (o.tipo === 'cpf' && !o.aceite && !o.simGravar && !o.digitaDireto1063);   // a condição do ncDigitaOrdem que devolve só a SIMULAÇÃO
  T('R a condição "devolve simulada" continua igual no robô', fs.readFileSync(CORE, 'utf8').includes("if (o.tipo === 'cpf' && !o.aceite && !o.simGravar && !o.digitaDireto1063) return { simulada: 1, dados };"));
  H(10); const m = mundo({ env: { F2_TODOS: '1', F3_DIGITA: '1' } }); await cli(m, FC, '52998224725'); await cli(m, FC, '1'); const item = aceitos(m)[0];   // o pedido de verdade que a nuvem pôs na fila
  let R = monta(); const ok85 = []; await R.laco(m.fila(), ok85); const hZ = 'ZR' + ('000000000000000000' + FC).slice(-18); let o = (R.GM.auto_ordens || {})[hZ] || {};
  T('R pedido criado já ACEITO, com os valores da simulação da nuvem', o.estado === 'nova' && o.tipo === 'cpf' && o.cpf === '52998224725' && o.aceite === true && o.aceitouSim === 1 && o.simGravar === 1 && o.banco === 'FACTA' && o.liberado === '24.940,79' && o.parcela === '567,34' && o.prazo === 108 && o.zr1251 === 1 && o.fone === FC && o.tSimEnv === item.tSim, o);
  T('R sem juntos1265 (não manda simulação + link)', !('juntos1265' in o)); T('R a consulta rápida NÃO roda de novo (sem 2ª simulação)', R.elegivel1287(o) === false); T('R a digitação NÃO devolve "simulada"', devolveSim(o) === false); T('R igual ao pedido do robô depois do aceite (12.87): vai à consulta completa no Multicorban', o.rapida1287 === 'ok' && !o.ficha);
  T('R confirmação bate com a da nuvem', ok85.length === 1 && ok85[0] === 'a' + item.t + item.fone && !R.gente.length, ok85);
  const rr = await W.nuvemPadrao.fetch(new Request('https://x/fila_ok/seg?t=' + encodeURIComponent(ok85.join(',')), { method: 'POST' }), m.env, { waitUntil() {} }); T('R depois da confirmação a nuvem tira o pedido da fila', rr.status === 200 && !aceitos(m).length);
  R = monta(); await R.laco({ aceitos: [Object.assign({}, item, { marca: '30min' })] }, []); o = R.GM.auto_ordens[hZ]; T('R marca "30min": só simGravar (link "proposta pronta"), sem simulação de novo', o.simGravar === 1 && !o.aceite && !o.aceitouSim && R.elegivel1287(o) === false && devolveSim(o) === false, o);
  R = monta(); R.GM.auto_ordens = { [hZ]: { hash: hZ, cpf: '52998224725', estado: 'feito', link: 'https://x', proposta: '1' } }; const k2 = []; await R.laco({ aceitos: [item] }, k2); T('R já tinha proposta/link → não cria outro; vai para gente e confirma', R.GM.auto_ordens[hZ].estado === 'feito' && R.gente.length === 1 && /JÁ ACEITO/.test(R.gente[0].det) && k2.length === 1, R.gente);
  R = monta(); await R.laco({ aceitos: [{ t: 1, fone: FC, cpf: '123', liberado: '1', parcela: '1' }, null] }, []); T('R item quebrado não cria pedido', !R.GM.auto_ordens);
  R = monta(); await R.window.dinsZrOrdem(hZ, FC, 's', 'c', 'Jose', '52998224725', '', null, 0); o = R.GM.auto_ordens[hZ]; T('R pedido comum (sem marca) continua igual: sem aceite, consulta rápida normal', !o.aceite && !o.simGravar && !o.liberado && R.elegivel1287(Object.assign({ chk1270: 1 }, o)) === true, o);
  R = monta(); await R.window.dinsZrOrdem(hZ, FC, 's', 'c', 'Jose', '52998224725', 'New Corban', null, 1); T('R pedido comum com juntos continua com juntos1265', R.GM.auto_ordens[hZ].juntos1265 === 1); }

{ console.log('S8 — outros casos fora do corte → Chrome');
  for (const h of [{ idade: 72 }, { esp: 32 }]) { const m = mundo({ html: h }); await cli(m, FT, '52998224725'); T('S8 ' + JSON.stringify(h), m.fila().ordens.length === 1 && !(await m.linha(FT)), m.fila()); } }

{ console.log('S9 — abaixo de R$ 5 mil: 30 min não digita; aceite depois digita');
  const m = mundo({ html: { margem: '100,00', contrato: 1 }, env: { F3_DIGITA: 'teste' } }); await cli(m, FT, '52998224725'); let r = await m.linha(FT); T('S9 simulou', r && r.st === 'sim', m.fila());
  m.volta(FT, 31); await W.f2Relogio(m.env); r = await m.linha(FT); if (hBR >= 8 && hBR < 21) T('S9 30 min → não digita (7.67)', r.st === 'sem30' && !m.M.nc.length, r.st);
  await cli(m, FT, 'quero'); T('S9 aceitou depois → digita', m.M.nc.filter(x => x.t === 'digita').length === 1, (await m.linha(FT)).st); }

{ console.log('S10 — cliente respondeu e a nuvem não viu (só aparece na conversa) → 30 min não digita (7.73)');
  const m = mundo({ env: { F3_DIGITA: 'teste' } }); await cli(m, FT, '52998224725'); m.volta(FT, 31); m.M.msgs.push({ autor: 'usuario', createdAt: new Date().toISOString(), mensagem: { type: 'text', mensagem: 'me liga' } }); await W.f2Relogio(m.env); const r = await m.linha(FT);
  if (hBR >= 8 && hBR < 21) T('S10 → gente, sem digitar', r.st === 'gente' && !m.M.nc.length, r.st); }

{ console.log('S11 — falhas: já tem proposta · banco sem oferta · banco recusou · Zap fora no link · operação presa');
  let m = mundo({ env: { F3_DIGITA: 'teste' } }); await cli(m, FT, '52998224725'); m.M.propostas.push({ customer: { cpf: '52998224725' }, stage: 'awaiting_formalization', dates: { created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') }, bank_reference: { proposal_number: '999' } }); await cli(m, FT, '1');
  T('S11 proposta já existe → não digita, gente', !m.M.nc.length && (await m.linha(FT)).st === 'gente' && /proposta 999/.test(m.fila().gente[0].motivo), m.fila().gente);
  m = mundo({ env: { F3_DIGITA: 'teste' }, semOferta: 1 }); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); T('S11 sem oferta → gente, sem digitar', !m.M.nc.some(x => x.t === 'digita') && /sem oferta pela API: CPF não elegível/.test(m.fila().gente[0].motivo), m.fila().gente);
  m = mundo({ env: { F3_DIGITA: 'teste' }, opFalha: 1, opPendente: 0 }); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); await W.f2Relogio(m.env); T('S11 banco recusou → gente, sem link', (await m.linha(FT)).st === 'gente' && /não gravou \(API FACTA\): Reprovado/.test(m.fila().gente[0].motivo) && !nossas(m).some(t => /facta\.ly/.test(t)), m.fila().gente);
  m = mundo({ env: { F3_DIGITA: 'teste' }, opPendente: 99 }); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); m.db.prepare("UPDATE f2 SET v = json_set(v, '$.tDig', json_extract(v, '$.tDig') - 660000)").run(); await W.f2Relogio(m.env); T('S11 operação 10 min sem terminar → gente', (await m.linha(FT)).st === 'gente' && /não terminou em 10 min/.test(m.fila().gente[0].motivo), m.fila().gente);
  m = mundo({ env: { F3_DIGITA: 'teste' } }); await cli(m, FT, '52998224725'); m.db.prepare("UPDATE f2 SET st = 'digitando', t = t - 400000").run(); await W.f2Relogio(m.env); T('S11 reserva presa 5 min → gente', (await m.linha(FT)).st === 'gente' && /ficou presa/.test(m.fila().gente[0].motivo), m.fila().gente); }

{ console.log('S13 — simulação gravada mas que não saiu na conversa → 30 min não digita');
  const m = mundo({ env: { F3_DIGITA: 'teste' } }); await cli(m, FT, '52998224725'); m.M.msgs = m.M.msgs.filter(x => !/Novo Crédito/.test(x.mensagem.mensagem)); m.volta(FT, 31); await W.f2Relogio(m.env); const r = await m.linha(FT);
  if (hBR >= 8 && hBR < 21) T('S13 → gente, sem digitar', r.st === 'gente' && !m.M.nc.length && /não aparece na conversa/.test(m.fila().gente[0].motivo), r.st); }

{ console.log('S12 — o resto da nuvem continua igual (F1)');
  const m = mundo({ html: { esp: 87, margem: '0,00' } }); await cli(m, FT, '52998224725'); T('S12 LOAS sem margem → linha + n30 e encerra', nossas(m).some(t => /sem margem disponível/.test(t)) && m.M.encerrou === 1 && !(await m.linha(FT)), nossas(m).map(t => t.slice(0, 40)));
  const m2 = mundo(); await cli(m2, FT, 'oi'); T('S12 "oi" → boas-vindas', nossas(m2).some(t => /Aqui é da \*Dinseguro\*/.test(t)), nossas(m2)); }

{ console.log('S21 — régua nova do link (Stefany 02/12 19:17): /132 em 2 h · 2b (30 min) · número sem follow-up · link à noite');
  const velho = (m, f, min) => { const x = min * 60000; m.db.prepare("UPDATE f2 SET t = t - ?1, v = json_set(v, '$.tSim', json_extract(v, '$.tSim') - ?1, '$.tLink', json_extract(v, '$.tLink') - ?1, '$.cliT', json_extract(v, '$.cliT') - ?1) WHERE fone = ?2").run(x, f); for (const q of m.M.msgs) q.createdAt = new Date(Date.parse(q.createdAt) - x).toISOString(); };
  const prop = { customer: { cpf: '52998224725' }, stage: 'awaiting_formalization', dates: { created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') }, bank_reference: { proposal_number: '124987086' } };
  const tq = m => nossas(m).filter(t => /conseguiu abrir o link|separadinha|consegue concluir hoje|automaticamente cancelada|Ficou com mais alguma dúvida/i.test(t)); const PP = async (m, f) => JSON.parse((await m.linha(f)).v);
  H(14); let m = mundo({ env: { F3_DIGITA: 'teste' }, opPendente: 0 }); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); await W.f2Relogio(m.env); m.M.propostas.push(prop);
  velho(m, FT, 41); await W.f2Relogio(m.env); T('S21 à tarde o toque de 40 min começa pelo nome (sem "Bom dia")', tq(m).length === 1 && /^Jose, conseguiu abrir o link da sua proposta\?/.test(tq(m)[0]), tq(m));
  velho(m, FT, 60); await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S21 antes de 2 h do link: sem /132', tq(m).length === 1);
  velho(m, FT, 20); await W.f2Relogio(m.env); await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S21 2 h do link: /132 igual à resposta rápida, 1 vez', tq(m).length === 2 && /^⚠️ Sua proposta será automaticamente cancelada em alguns minutos se não for aceita com a sua foto pelo link:[\s\S]*1️⃣ - ✅ Aceitar[\s\S]*3️⃣ - ❌ Cancelar a proposta\./.test(tq(m)[1]) && (await m.linha(FT)).st === 'feito', tq(m).map(x => x.slice(0, 50)));
  T('S21 nota do /132', (m.fila().notas || []).some(x => /toque do link \(2 h — \/132\) enviado\. Próximo: amanhã 09:00/.test(x.texto)));
  H(20); m = mundo({ env: { F3_DIGITA: 'teste' }, opPendente: 0 }); await cli(m, FT, '52998224725'); await cli(m, FT, '1'); await W.f2Relogio(m.env); m.M.propostas.push(prop); velho(m, FT, 41); H(20); await W.f2Relogio(m.env); T('S21 link às 20h: 40 min sai (20:40)', tq(m).length === 1, tq(m)); velho(m, FT, 80); H(22); await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S21 link às 20h: o /132 cairia às 22h → não sai (fica o das 9h)', tq(m).length === 1 && (await PP(m, FT)).tq.t132 === -1, (await PP(m, FT)).tq);
  H(10); m = mundo({ env: { F3_DIGITA: 'teste' }, opPendente: 0 }); await cli(m, FT, '52998224725'); m.volta(FT, 31); await W.f2Relogio(m.env); await W.f2Relogio(m.env); m.M.propostas.push(prop); T('S21 2b: 30 min sem resposta → link "proposta pronta"', (await m.linha(FT)).st === 'feito' && (await PP(m, FT)).tipo === '30min', (await m.linha(FT)).st);
  T('S21 2b: nota com a programação sem os 40 min', (m.fila().notas || []).some(x => /PROGRAMADO se não assinar nem responder: 2 h depois \(\/132\) · amanhã 08:00/.test(x.texto)));
  velho(m, FT, 41); await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S21 2b: sem o lembrete de 40 min', !tq(m).length, tq(m));
  velho(m, FT, 80); await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S21 2b: 2 h → /132', tq(m).length === 1 && /automaticamente cancelada/.test(tq(m)[0]), tq(m));
  velho(m, FT, 38 * 60); m.db.prepare("UPDATE f2 SET v = json_set(v, '$.cliT', ?) WHERE fone = ?").run(Date.now() - 2 * 3600000, FT); await W.f2Relogio(m.env); await W.f2Relogio(m.env); T('S21 2b: dia seguinte → "Ficou com mais alguma dúvida?" e acaba', tq(m).length === 2 && /^Bom dia, Jose! 😊 Ficou com mais alguma dúvida\? Podemos ajudar em algo mais\?/.test(tq(m)[1]) && (await m.linha(FT)).st === 'fim', { t: tq(m).map(x => x.slice(0, 40)), st: (await m.linha(FT)).st });
  const FR = '5531977776666'; H(19); m = mundo({ env: { F3_DIGITA: '1', F2_TODOS: '1' }, opPendente: 0 }); await cli(m, FR, '52998224725'); await cli(m, FR, '1'); await W.f2Relogio(m.env); m.M.propostas.push(prop); let l = await m.linha(FR);
  if (l && l.st === 'feito') { velho(m, FR, 41); await W.f2Relogio(m.env); T('S21 cliente em número SEM follow-up (ex.: Atendimento/remarketing) → nenhum toque', !tq(m).length && /sem follow-up/.test((await PP(m, FR)).fimToque), (await PP(m, FR)).fimToque);
    m = mundo({ env: { F3_DIGITA: '1', F2_TODOS: '1', FU_DEPS: 'aba62f5d-8fea-44f5-830a-131a49665d5b,sid1' }, opPendente: 0 }); await cli(m, FR, '52998224725'); await cli(m, FR, '1'); await W.f2Relogio(m.env); m.M.propostas.push(prop); velho(m, FR, 41); await W.f2Relogio(m.env); T('S21 número posto na lista FU_DEPS → recebe o toque', tq(m).length === 1, tq(m)); }
  else T('S21 (preparo) cliente comum chegou ao link', false, l && l.st);
  T('S21 link da madrugada: o toque das 9h é na manhã do mesmo dia', (() => { const t = Date.UTC(2026, 11, 3, 4, 30); return W.f2Dia9(t) === Date.UTC(2026, 11, 3, 12, 0) && W.f2Dia9(Date.UTC(2026, 11, 3, 18, 0)) === Date.UTC(2026, 11, 4, 12, 0); })()); H(10); }

{ console.log('S20 — apresentação da Monara no Zap: cliente novo, uma vez só, antes da 1ª mensagem');
  const FR = '5531988887777';   /* número que NÃO é de teste */
  let m = mundo({ env: { MONARA_ZAP: '1' } }); await cli(m, FR, 'oi'); T('S20 cliente novo → 1 foto, antes das boas-vindas, com a legenda do robô', m.M.fotos.length === 1 && m.M.fotos[0].antes === 0 && /monara-apresentacao\.jpg$/.test(m.M.fotos[0].url) && m.M.fotos[0].leg === undefined && /^Prazer, sou a Monara Souza/.test(nossas(m)[0]) && /Aqui é da \*Dinseguro\*/.test(nossas(m)[1]), nossas(m));
  { const core = fs.readFileSync(CORE, 'utf8'); const lg = (core.match(/const MONARA_LEG = '([^']+)'/) || [])[1]; const ur = (core.match(/const MONARA_URL = '([^']+)'/) || [])[1]; T('S20 foto e frase iguais às do robô', nossas(m)[0].startsWith(lg) && m.M.fotos[0].url === ur, { a: nossas(m)[0], b: lg }); T('S20 a frase sai uma vez só', nossas(m).filter(t => t.startsWith(lg)).length === 1, nossas(m)); }
  await cli(m, FR, 'bom dia'); await cli(m, FR, '52998224725'); T('S20 escreveu de novo → não repete', m.M.fotos.length === 1, m.M.fotos.length);
  m.kv.delete('est:' + FR); await cli(m, FR, 'oi'); T('S20 voltou dias depois (estado vencido) → não repete (está no D1)', m.M.fotos.length === 1, m.M.fotos.length);
  m = mundo({ env: { MONARA_ZAP: '1' } }); m.kv.set('cpf_f_' + FR.slice(-11), '52998224725'); await cli(m, FR, 'oi'); T('S20 telefone com CPF guardado (já era cliente) → não recebe', m.M.fotos.length === 0, m.M.fotos);
  m = mundo({ env: { MONARA_ZAP: '1' } }); m.kv.set('est:' + FR, JSON.stringify({ conv: 'x', acolheu: Date.now() - 86400000 })); await cli(m, FR, 'oi'); T('S20 já estava em atendimento → não recebe', m.M.fotos.length === 0, m.M.fotos);
  m = mundo({ env: { MONARA_ZAP: '0' } }); await cli(m, FR, 'oi'); T('S20 chave MONARA_ZAP = 0 → ninguém recebe (nem a frase)', m.M.fotos.length === 0 && nossas(m).length >= 1 && !nossas(m).some(t => /Monara Souza/.test(t)), nossas(m));
  m = mundo({ env: { MONARA_ZAP: '' } }); await cli(m, FR, 'oi'); T('S20 sem a chave → cliente de verdade não recebe', m.M.fotos.length === 0, m.M.fotos);
  m = mundo({ env: { MONARA_ZAP: '' } }); await cli(m, FT, 'oi'); T('S20 sem a chave → número de teste recebe', m.M.fotos.length === 1 && m.M.fotos[0].antes === 0, m.M.fotos);
  m = mundo({ env: { MONARA_ZAP: '1' } }); await cli(m, FR, '52998224725'); T('S20 cliente novo que já chega com o CPF → foto antes do "consultando"', m.M.fotos.length === 1 && m.M.fotos[0].antes === 0, m.M.fotos); }

console.log('\nRESULTADO:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
