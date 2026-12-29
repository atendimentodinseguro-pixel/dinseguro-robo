// Teste do B818 — régua da portabilidade: leitura do status que falha não é mais engolida (nada vai ao cliente com status velho),
// orçamento de leituras por volta, C6 reprovada na esteira do banco segura a régua, e a fila do WhatsApp Web não anula textos diferentes.
// uso: TZ=UTC node --no-warnings nuvem/teste_b818.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: CPFs, telefones e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b818_teste.mjs', SRC.replace('export default {', 'const WORKER818 = {') + '\nexport { rptRoda, h818, rep818 };\n');
const W = await import('/tmp/worker_b818_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };

const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', FONE = '5511900000818', CPF = '00000000191';
const LIMITE = 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.';
// ---------- mundo de mentira ----------
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };   // B822: cada cenário começa sem pausa de leitura do New Corban
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ B1217: '0' /* os textos novos da portabilidade (vídeo depois da anuência) estão no teste_b1217; aqui se confere o caminho de antes */, B936: '0' /* aqui se mede cada aviso; a lista única tem o teste_b936 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], conv: o.conv === undefined ? { _id: 'conv818', isFechado: false, departamento: { _id: SID, nome: 'Atendimento' } } : o.conv, msgs: o.msgs || [], props: o.props || [], falha: o.falha || {}, obs: o.obs || {}, vazio: o.vazio || {} };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return R({ messages: S.msgs });
      if (/\/api\/whatsapp\/message\//.test(u) && m === 'POST') { const b = JSON.parse(op.body || '{}'); S.envios.push({ sid: decodeURIComponent(u.split('/').pop()), numero: b.number, texto: String(b.message || '') }); return R({ ok: true }); }
      return R({});
    }
    if (/newcorban/.test(u)) {
      let mm; if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) return R({ data: (S.obs[mm[1]] || []).map(text => ({ text })) });
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { if (S.falha[mm[1]]) return S.falha[mm[1]] === 429 ? R({ message: LIMITE }, 429) : R({}, S.falha[mm[1]]); if (S.vazio[mm[1]]) return R({}); const p = S.props.find(x => +x.id === +mm[1]); return p ? R({ data: p }) : R({}, 404); }
      return R({ data: [], meta: {} });
    }
    return R({});
  };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || ''; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 30 * 864e5);
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]').join('\n'); } catch (e) { return String(KVM.get('log:f2') || ''); } };   // o registro (log) da nuvem fica no KV, uma linha por item
  const falhas = () => { try { return db.prepare('SELECT linha FROM falhas').all().map(x => x.linha); } catch (e) { return []; } };
  const leu = id => S.pedidos.filter(p => new RegExp('/proposals/' + id + '$').test(p)).length;
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  poe('batida_viva', String(AGORA));   // computador ligado: os avisos à Stefany caem na fila do WhatsApp Web (itens AVN_), dá para contar
  return { db, env, S, kv, poe, cnt, reg, falhas, leu, fila };
}
const msg = (autor, min, tx) => ({ autor, createdAt: new DataReal(AGORA - min * 60000).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const prop = (id, desc, extra = {}) => Object.assign({ id, stage: extra.stage === undefined ? 'in_progress' : extra.stage, customer: { cpf: CPF, name: 'CLIENTE TESTE DA SILVA', phones: [{ area_code: '11', number: '900000818' }] }, proposal: { product: { id: 10 }, bank: { id: 626, name: 'Banco C6' }, released_amount: 0 }, bank_reference: { bank_status: extra.st || 'ANDAMENTO', bank_status_description: desc, proposal_number: '9' + id }, contracts: [{ origin_bank_code: 149, origin_bank_name: 'Facta' }], dates: { created_at: '2026-12-20 00:30:00' } });
const regua = (o = {}) => Object.assign({ id: 1001, refin: 1002, troco: 3021.27, fone: FONE, nm: 'Cliente', bco: 'Facta', conv: 'conv818', sid: SID, h: '', cria: AGORA - 3 * 3600000, prox: AGORA - 60000, passo: 0, st: { 1001: 'AG SALDO', 1002: 'AGUARDA SLDO PORT' }, ass: AGORA - 3 * 3600000, ret: 0, num: '980000001', c6: 1, stT: 0, par815: 1 }, o);
const vivos = [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA SLDO PORT')];
const aberta = [msg('usuario', 60, 'bom dia')], fechada = [msg('usuario', 30 * 60, 'oi')];
const RET = ['Proposta Retida pela Núclea. Motivo: 001 - Retenção do Cliente', 'API', 'AG SALDO'];
const FALHA_RE = /PENDENTE|N[ÃA]O lida|n[ãa]o apareceu|n[ãa]o assumiu|falhou|PAROU|precisa do computador|sem resultado|n[ãa]o consegui|n[ãa]o deu|caminho antigo|erro ao|travou|recusou|HTTP [45]\d\d/i;

// ---------- 0. funções pequenas ----------
T('marca do texto: textos diferentes → marcas diferentes', W.h818('Dia 0 da régua') !== W.h818('Oi! o banco não liberou'));
T('marca do texto: mesmo texto → mesma marca, curta e sem símbolo', W.h818('abc') === W.h818('abc') && /^[0-9a-z]{1,8}$/.test(W.h818('Oi, Cliente! 😊 çã')));
T('esteira reprovada: REP · REPROVADA', W.rep818({ s: 'REP', a: 'REPROVADA', f: 'CANCELADO' }) === true && W.rep818({ s: 'REP', a: '' }) === true && W.rep818({ s: 'x', a: 'Reprovada' }) === true);
T('esteira viva ou sem dado: não é reprovada', W.rep818({ s: 'AND', a: 'AG SALDO', f: 'CONCLUÍDO' }) === false && W.rep818({ s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'CANCELADO' }) === false && W.rep818(null) === false && W.rep818(undefined) === false);

// ---------- 1. o New Corban não respondeu (limite) → nada vai ao cliente ----------
{ let M = mundo({ msgs: aberta, props: vivos, falha: { 1001: 429 } }); M.poe('rpt:1001', regua());
  await W.rptRoda(M.env); let R = JSON.parse(M.kv('rpt:1001'));
  T('limite do New Corban na portabilidade: nada sai pelo Zap', M.S.envios.length === 0, M.S.envios);
  T('nem vai para a fila do WhatsApp Web', M.fila().length === 0, M.fila());
  T('a régua não marca o aviso como enviado e não para', !R.d0 && !R.fim, R);
  T('lê de novo em 3 min e conta a falha', R.stT === 0 && R.stF === 1 && R.prox === AGORA + 3 * 60000 && M.cnt('b818_semstatus') === 1, R);
  T('não tenta o refin depois que a 1ª leitura falhou', M.leu(1001) === 1 && M.leu(1002) === 0, M.S.pedidos);
  T('o registro explica (e a 1ª falha não chama o engenheiro)', /leitura do status no New Corban veio sem resposta \(429 Limite de requisições/.test(M.reg()) && M.falhas().length === 0 && !FALHA_RE.test(M.reg()), { reg: M.reg(), f: M.falhas() });
  // 10ª falha seguida → engenheiro
  M = mundo({ msgs: aberta, props: vivos, falha: { 1001: 429 } }); M.poe('rpt:1001', regua({ stF: 9 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('10ª falha seguida: fica registrado para o engenheiro', R.stF === 10 && M.falhas().some(l => /não consegui ler o status no New Corban 10 vezes seguidas/.test(l)) && M.S.envios.length === 0, { R, f: M.falhas() });
  // da 2ª à 9ª: calada
  M = mundo({ msgs: aberta, props: vivos, falha: { 1001: 429 } }); M.poe('rpt:1001', regua({ stF: 4 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('da 2ª à 9ª falha: espera calada (sem linha nova no registro)', R.stF === 5 && !/B818/.test(M.reg()) && M.S.envios.length === 0, { R, reg: M.reg() });
  // falha no refin
  M = mundo({ msgs: aberta, props: vivos, falha: { 1002: 429 } }); M.poe('rpt:1001', regua());
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('limite na leitura do REFIN: também segura (o refin pode estar reprovado)', M.S.envios.length === 0 && M.fila().length === 0 && R.stF === 1 && !R.d0, R);
  // erro 500
  M = mundo({ msgs: aberta, props: vivos, falha: { 1001: 500 } }); M.poe('rpt:1001', regua());
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('erro 500 do New Corban: segura e a 1ª falha não vira chamado do engenheiro', M.S.envios.length === 0 && R.stF === 1 && M.falhas().length === 0 && /veio sem resposta \(500\)/.test(M.reg()), { R, reg: M.reg(), f: M.falhas() });
  // resposta vazia
  M = mundo({ msgs: aberta, props: vivos, vazio: { 1001: 1 } }); M.poe('rpt:1001', regua());
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('resposta vazia do New Corban: segura', M.S.envios.length === 0 && R.stF === 1 && /resposta vazia/.test(M.reg()), { R, reg: M.reg() });
  // portabilidade apagada (404)
  M = mundo({ msgs: aberta, props: [] }); M.poe('rpt:1001', regua());
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('portabilidade não achada (404): segura', M.S.envios.length === 0 && R.stF === 1 && /\(404/.test(M.reg()), { R, reg: M.reg() });
  // só o refin apagado (404): segue como antes
  M = mundo({ msgs: aberta, props: [vivos[0]] }); M.poe('rpt:1001', regua({ stF: 3 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('só o refin apagado (404): a régua segue como antes', M.S.envios.length === 1 && R.d0 === AGORA && !R.stF, { e: M.S.envios, R });
}

// ---------- 2. leitura boa: tudo como antes ----------
{ let M = mundo({ msgs: aberta, props: vivos }); M.poe('rpt:1001', regua({ stF: 2 }));
  await W.rptRoda(M.env); let R = JSON.parse(M.kv('rpt:1001'));
  T('New Corban respondeu e a troca está viva: o aviso sai pelo Zap', M.S.envios.length === 1 && M.S.envios[0].numero === FONE && R.d0 === AGORA, { e: M.S.envios, R });
  T('e a contagem de falhas zera', !R.stF && R.stT === AGORA, R);
  // status lido há 1 min: não lê de novo e segue
  M = mundo({ msgs: aberta, props: vivos, falha: { 1001: 429 } }); M.poe('rpt:1001', regua({ stT: AGORA - 60000 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('status lido há 1 min: não consulta o New Corban e manda normalmente', M.leu(1001) === 0 && M.S.envios.length === 1 && R.d0 === AGORA, { p: M.S.pedidos, R });
}

// ---------- 3. o caso de 23/12: régua reaberta de troca RETIDA ----------
{ const reaberta = o => regua(Object.assign({ fimAnt817: 'proposta 1001 REPROVADA ', rep817: AGORA - 60000, stT: 0, prox: AGORA - 1000 }, o || {}));
  const retidos = [prop(1001, 'REPROVADA', { st: 'REPROVADA', stage: null }), prop(1002, 'REPROVADA', { st: 'REPROVADA', stage: null })];
  // 3a. o New Corban no limite (o que aconteceu às 10:17): nada pode sair
  let M = mundo({ msgs: fechada, props: retidos, obs: { 1001: RET }, falha: { 1001: 429, 1002: 429 } }); M.poe('rpt:1001', reaberta());
  await W.rptRoda(M.env); let R = JSON.parse(M.kv('rpt:1001'));
  T('23/12 — New Corban no limite: NÃO manda "Dia 0" pelo WhatsApp Web', M.fila().length === 0 && M.S.envios.length === 0 && !R.d0, { f: M.fila(), R });
  T('23/12 — e não sai aviso nenhum para a Stefany', !M.fila().some(x => /^AVN_/.test(x.h)), M.fila());
  // 3b. mesma régua, B818 desligado: o defeito de volta
  M = mundo({ msgs: fechada, props: retidos, obs: { 1001: RET }, falha: { 1001: 429, 1002: 429 }, env: { B818: '0' } }); M.poe('rpt:1001', reaberta());
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('B818 = 0 → o defeito antigo: "Dia 0" vai ao cliente com a troca reprovada', M.fila().some(x => x.h === 'RPT_1001_0_2026-12-23') && R.d0 === AGORA, { f: M.fila(), R });
  // 3c. New Corban respondendo: retenção → follow-up aprovado (B776) pelo WhatsApp Web + régua fechada
  M = mundo({ msgs: fechada, props: retidos, obs: { 1001: RET } }); M.poe('rpt:1001', reaberta());
  M.poe('wa_ord', [{ h: 'RPT_1001_0_2026-12-23', fone: FONE, nome: 'Cliente', texto: 'Cliente, sua proposta está andando ✅', t: AGORA - 40 * 60000 }]);   // o "Dia 0" que saiu errado mais cedo, mesmo dia e passo
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001')); const F = M.fila().filter(x => /^RPT_1001_/.test(x.h));
  T('23/12 — New Corban respondeu REPROVADA por retenção: a régua fecha pelo B776', /retenção/.test(R.fim || '') && /B776/.test(R.fim || ''), R);
  T('a pergunta pós-retenção ENTRA na fila do WhatsApp Web mesmo com outro texto do mesmo dia e passo já lá', F.length === 2 && /fez uma \*retenção\*/.test(F[1].texto) && F[1].h !== F[0].h && /^RPT_1001_0_2026-12-23_[0-9a-z]+$/.test(F[1].h), F);
  T('não repete "Dia 0" nem manda passo de régua viva', !F.slice(1).some(x => /proposta está andando|Dia \d de 5/.test(x.texto)), F);
  // 3d. mesmo texto duas vezes no mesmo dia e passo: continua sem duplicar
  const antes = M.fila().length; M.poe('rpt:1001', reaberta()); db.prepare("DELETE FROM kv WHERE k LIKE 'f776_%' OR k LIKE 'rpt777_%'").run();
  await W.rptRoda(M.env);
  T('mesmo texto no mesmo dia e passo: a fila não duplica', M.fila().length === antes || M.fila().filter(x => /fez uma \*retenção\*/.test(x.texto)).length === 1, M.fila().map(x => x.h));
}

// ---------- 4. orçamento de leituras por volta ----------
{ const M = mundo({ msgs: aberta, props: [1, 3, 5, 7, 9].flatMap(i => [prop(2000 + i, 'AG SALDO'), prop(2001 + i, 'AGUARDA SLDO PORT')]), env: { RPT_ST_LOTE: '3' } });
  for (const i of [1, 3, 5, 7, 9]) M.poe('rpt:' + (2000 + i), regua({ id: 2000 + i, refin: 2001 + i, fone: '55119000008' + (20 + i), num: '98000' + (2000 + i), st: { [2000 + i]: 'AG SALDO', [2001 + i]: 'AGUARDA SLDO PORT' } }));
  const todas = () => [1, 3, 5, 7, 9].map(i => JSON.parse(M.kv('rpt:' + (2000 + i))));
  await W.rptRoda(M.env); let L = todas();
  T('orçamento 3: na 1ª volta só 3 réguas leem o New Corban', [1, 3, 5, 7, 9].filter(i => M.leu(2000 + i) === 1).length === 3, M.S.pedidos.filter(p => /proposals\/\d+$/.test(p)));
  T('as 2 que ficaram de fora não mandam nada e não mudam', L.filter(R => !R.d0 && R.stT === 0 && !R.stF).length === 2 && M.S.envios.length === 3, { L, e: M.S.envios.length });
  await W.rptRoda(M.env); L = todas();
  T('na volta seguinte as 2 restantes leem e mandam', L.every(R => R.d0 === AGORA) && M.S.envios.length === 5 && [1, 3, 5, 7, 9].every(i => M.leu(2000 + i) === 1), { L, e: M.S.envios.length });
  // limite atingido fecha o orçamento da volta
  const M2 = mundo({ msgs: aberta, props: [prop(3001, 'AG SALDO'), prop(3002, 'AGUARDA SLDO PORT')], falha: { 1001: 429 } });
  M2.poe('rpt:1001', regua()); M2.poe('rpt:3001', regua({ id: 3001, refin: 3002, fone: '5511900000831', num: '980003001', st: { 3001: 'AG SALDO', 3002: 'AGUARDA SLDO PORT' } }));
  await W.rptRoda(M2.env); const B = JSON.parse(M2.kv('rpt:3001'));
  T('limite do New Corban numa régua: as outras nem tentam ler nessa volta', M2.leu(3001) === 0 && !B.d0 && B.stT === 0 && M2.S.envios.length === 0, { p: M2.S.pedidos, B });
}

// ---------- 5. C6 reprovada na esteira do banco ----------
{ const velha = o => regua(Object.assign({ d0: AGORA - 3 * 86400000, lido: AGORA - 3 * 86400000, ass: AGORA - 3 * 86400000, cria: AGORA - 3 * 86400000 }, o || {}));
  const esteira = x => ({ t: AGORA, p: { '980000001': x } });
  // 5a. New Corban (lido agora, sem erro) diz AG SALDO; esteira diz REPROVADA
  let M = mundo({ msgs: fechada, props: vivos }); M.poe('c6_esteira', esteira({ s: 'REP', a: 'REPROVADA', f: 'CANCELADO' })); M.poe('rpt:1001', velha());
  await W.rptRoda(M.env); let R = JSON.parse(M.kv('rpt:1001'));
  T('esteira REPROVADA: nada vai ao cliente', M.S.envios.length === 0 && !M.fila().some(x => /^RPT_/.test(x.h)), { e: M.S.envios, f: M.fila() });
  T('esteira REPROVADA: não sai o aviso "parada antes da CIP" para a Stefany', !M.fila().some(x => /^AVN_/.test(x.h)) && !R.cipAl && !R.cipEsp, { f: M.fila(), R });
  T('relê o New Corban em 10 min e conta', R.e818 === 1 && R.stT === 0 && R.prox === AGORA + 10 * 60000 && M.cnt('b818_esteira') === 1 && !R.fim, R);
  T('o registro diz o que a esteira e o New Corban mostram (sem chamar o engenheiro na 1ª vez)', /C6 980000001 está REPROVADA na esteira do banco \(REP · REPROVADA\) e o New Corban ainda diz "AG SALDO"/.test(M.reg()) && M.falhas().length === 0, { reg: M.reg(), f: M.falhas() });
  // 5b. 30 min sem bater → engenheiro
  M = mundo({ msgs: fechada, props: vivos }); M.poe('c6_esteira', esteira({ s: 'REP', a: 'REPROVADA', f: '' })); M.poe('rpt:1001', velha({ e818: 3 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('30 min sem bater: registra para o engenheiro e continua sem mandar', R.e818 === 4 && M.falhas().some(l => /não consegui confirmar a reprovação/.test(l)) && M.S.envios.length === 0 && !M.fila().some(x => /^(RPT|AVN)_/.test(x.h)), { R, f: M.falhas(), q: M.fila() });
  // 5c. o New Corban passa a dizer REPROVADA (retenção) → B776
  M = mundo({ msgs: fechada, props: [prop(1001, 'REPROVADA', { st: 'REPROVADA', stage: null }), vivos[1]], obs: { 1001: RET } }); M.poe('c6_esteira', esteira({ s: 'REP', a: 'REPROVADA', f: 'CANCELADO' })); M.poe('rpt:1001', velha({ e818: 2 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('quando o New Corban confirma a reprovação, vale o fluxo da reprovada (B776)', /retenção/.test(R.fim || '') && M.fila().some(x => /^RPT_1001_/.test(x.h) && /fez uma \*retenção\*/.test(x.texto)), { R, f: M.fila() });
  // 5d. esteira viva: a régua anda e zera a contagem
  M = mundo({ msgs: fechada, props: vivos }); M.poe('c6_esteira', esteira({ s: 'AND', a: 'AG SALDO', f: 'CONCLUÍDO' })); M.poe('rpt:1001', velha({ e818: 2 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('esteira viva: a régua segue (conta os dias pelo pedido do saldo) e zera a contagem', !R.e818 && !!R.cip && !R.fim, R);
  // 5e. status lido há 1 min e a esteira reprovada: também segura
  M = mundo({ msgs: fechada, props: vivos }); M.poe('c6_esteira', esteira({ s: 'REP', a: 'REPROVADA', f: 'CANCELADO' })); M.poe('rpt:1001', velha({ stT: AGORA - 60000 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('status recém-lido e a esteira reprovada: segura e força a releitura', R.e818 === 1 && R.stT === 0 && M.leu(1001) === 0 && M.S.envios.length === 0 && !M.fila().some(x => /^(RPT|AVN)_/.test(x.h)), { R, q: M.fila() });
  // 5f. B818 = 0: o aviso errado volta
  M = mundo({ msgs: fechada, props: vivos, env: { B818: '0', B820: '0' } }); M.poe('c6_esteira', esteira({ s: 'REP', a: 'REPROVADA', f: 'CANCELADO' })); M.poe('rpt:1001', velha());
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('B818 = 0 → como antes: "parada antes da CIP" sai para a Stefany com a proposta reprovada na esteira', !!R.cipAl && M.fila().some(x => /^AVN_/.test(x.h) && /parada antes da CIP/.test(x.texto)), { R, q: M.fila().map(x => x.h + ' ' + String(x.texto).slice(0, 80)) });
  // 5f2. B818 = 0 com o B820 ligado: o mesmo aviso não vai mais na hora, entra no resumo da hora
  M = mundo({ msgs: fechada, props: vivos, env: { B818: '0' } }); M.poe('c6_esteira', esteira({ s: 'REP', a: 'REPROVADA', f: 'CANCELADO' })); M.poe('rpt:1001', velha());
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('B820 ligado: "parada antes da CIP" não vai na hora, fica guardado para o resumo', !!R.cipAl && !M.fila().some(x => /^AVN_/.test(x.h)) && /parada antes da CIP/.test(String(M.kv('av820_fila') || '')), { q: M.fila().map(x => x.h), f: String(M.kv('av820_fila') || '').slice(0, 200) });
  // 5g. banco que não é C6: a esteira não entra na conta
  M = mundo({ msgs: aberta, props: vivos }); M.poe('c6_esteira', esteira({ s: 'REP', a: 'REPROVADA', f: 'CANCELADO' })); M.poe('rpt:1001', regua({ c6: 0 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('troca de outro banco: a esteira do C6 não segura a régua', !R.e818 && R.d0 === AGORA && M.S.envios.length === 1, R);
}

console.log(`B818: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
