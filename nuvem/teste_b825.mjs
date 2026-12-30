// Teste do B825 — extrato novo no meio do atendimento: (1) avisa a troca que está esperando o extrato; (2) refaz a conta do
// aumento que só ficou de fora por falta da base de cálculo (B764) e agenda a oferta padrão; (3) o pedido OFERTA AUMENTO do
// agente leva a base e a margem do extrato.
// uso: TZ=UTC node --no-warnings nuvem/teste_b825.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 15, 20, 0);   // 12:20 em Brasília
let AGORA = T0; const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b825_teste.mjs', SRC.replace('export default {', 'const WORKER825 = {') + '\nexport { ext825, ext825De, trocaViva825, aumRelogio, aumCalc, aumLe, agFaz };\n');
const W = await import('/tmp/worker_b825_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const CPF = '01234567890', FONE = '5511970000825', CONV = 'aaaaaaaaaaaaaaaaaaaa0825', NB = '1234567890';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
const SIM_OK = (nome = 'SMART 1 SB', lib = 1900.5, parc = 42) => ({ simulations: [{ status: 'success', offer_token: 'tok825', table_id: 55, table_name: nome, released_amount: lib, installment: parc, term: 108, eligibility: 'enabled_eligible' }] });
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], notas: [], sims: [], pedidos: [], res: o.res || (() => SIM_OK()), exec: o.exec || null };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/zapresponder/.test(u)) { if (/\/conversation\/[^/]+\/comment/.test(u)) { S.notas.push(String(b.text || '')); return R({ ok: true }); } if (m === 'POST') { if (b.message !== undefined || b.number !== undefined) S.envios.push({ para: String(b.number || b.chatId || ''), texto: String(b.message || '') }); return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) { let mm; if ((mm = u.match(/\/integrations\/([a-z0-9]+)\/simulate-margin/))) { S.sims.push({ banco: mm[1], corpo: b }); return R({ data: { execution_id: 'e' + S.sims.length } }); }
      if (/\/integrations\/executions\//.test(u)) { if (S.exec) return R({ data: S.exec(S.sims[S.sims.length - 1]) }); return R({ data: { status: 'completed', result: S.res(S.sims[S.sims.length - 1]) } }); }
      return R({ data: [], meta: {} }); }
    return R({});   // FullConsig e o resto: mudos
  };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k) || null;
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 3 * 24 * H));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:f2', 'log:aum', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} try { const r = linha(k); if (r) t += JSON.parse(r.v).join('\n') + '\n'; } catch (e) {} } return t; };
  const cliente = (p = {}) => { const P = Object.assign({ st: 'gente', fone: FONE, fEnvio: FONE, sid: '', conv: CONV, nome: 'Cliente Teste', nm: 'Cliente', cpf: CPF, banco: '', parc: '0,00', lib: '0,00', marg: 0, esp: '21', idade: 41, temEmp: 1, semMargem: 1, nuvemDigita: 0, prazo: '108', nb: NB, oferta: { itens: [{ tipo: 'port', valor: 100, parcela: 50, prazo: 108, contrato: '0111', n: 1 }], t: AGORA - 5 * MIN }, ficha: { nome: 'CLIENTE TESTE', nascimento: '10/05/1985', beneficio: NB, ddb: '01/02/2015', renda: 1621 } }, p); for (const k of Object.keys(P)) if (P[k] === undefined) delete P[k]; db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, P.st, AGORA, JSON.stringify(P)); return P; };
  const troca = (j = {}) => poe('portjob:' + CPF, Object.assign({ cpf: CPF, t0: AGORA - 4 * MIN, estado: 'extrato', fone: FONE, nome: 'Cliente Teste', tExtrato: AGORA - 4 * MIN, soExtrato: 0, aceite: 'SIM', so: ['0111', '0222'], foneP: FONE }, j));
  const job = () => { const r = linha('portjob:' + CPF); return r ? JSON.parse(r.v) : null; };
  const aum = () => { try { const r = db.prepare('SELECT st, t, v FROM aum WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { _st: r.st, _t: r.t }) : null; } catch (e) { return null; } };
  const poeAum = A => { db.exec('CREATE TABLE IF NOT EXISTS aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, A.st, A.prox || 0, JSON.stringify(Object.assign({ fone: FONE }, A))); };
  return { env, S, KVM, linha, poe, cnt, reg, cliente, troca, job, aum, poeAum };
}
const EXT = (o = {}) => Object.assign({ ok: 1, nb: NB, base: 1621, disp: 0, consig: 567.35, bloq: 0, emit: '23/12/2026 12:18', id: String(T0 - 2 * MIN) + ':extrato.pdf', ult: true }, o);
const REF = { fone: FONE, fEnvio: FONE, sid: '', conv: CONV, nome: 'Cliente Teste' };
const anda = min => { AGORA += min * MIN; };

// ───── 1. o caso real: pensão no mínimo, sem margem, 2 trocas esperando o extrato; o extrato chega com a base inteira ─────
{ const M = mundo(); M.cliente(); M.troca();
  T('antes do extrato a conta do aumento fica de fora pela B764 (pensão no mínimo sem base)', (() => { const r = W.aumCalc({ env: M.env, valorBeneficio: 1621, idade: 41, especie: '21' }); return !r.ok && /^B764/.test(r.m); })());
  const r = await W.ext825(M.env, REF, EXT());
  T('1 devolve: troca avisada e aumento na agenda', r.port === 1 && r.aum === 'agenda', r);
  const j = M.job();
  T('1 troca: marcada com o extrato, continua no estado "extrato" (o relógio digita no próximo minuto)', j.estado === 'extrato' && j.extratoOk === 1 && j.tExt825 === AGORA, j);
  T('1 troca: o resto do pedido fica igual (contratos, telefone, aceite, hora do pedido)', JSON.stringify(j.so) === '["0111","0222"]' && j.fone === FONE && j.aceite === 'SIM' && j.tExtrato === T0 - 4 * MIN && j.soExtrato === 0, j);
  const A = M.aum();
  T('1 aumento: entra na agenda do aumento para já', A && A._st === 'agenda' && A._t === AGORA && A.st === 'agenda', A);
  T('1 aumento: pensão abaixo de 45 anos → FACTA, parcela R$ 42,70 pela conta', A && A.banco === 'FACTA' && Math.abs(A.parc - 42.7) < 0.01, A && [A.banco, A.parc]);
  T('1 aumento: com troca/oferta em andamento → origem "ag" (sem os toques do sem margem, que encerram a conversa)', A && A.origem === 'ag');
  T('1 aumento: guarda a base do extrato e leva a ficha, o CPF e a conversa', A && A.b825 && A.b825.base === 1621 && A.cpf === CPF && A.conv === CONV && A.ficha && A.ficha.nascimento === '10/05/1985', A && A.b825);
  T('1 nenhuma mensagem ao cliente sai na hora (a oferta é do relógio do aumento)', M.S.envios.length === 0, M.S.envios);
  T('1 nota para o agente: o aumento entra, a nuvem oferece, não dar sem margem nem repetir', M.S.notas.length === 1 && /AUMENTO DE SALÁRIO/.test(M.S.notas[0]) && /base de cálculo \(R\$ 1\.621,00\)/.test(M.S.notas[0]) && /NÃO dar "sem margem"/.test(M.S.notas[0]) && /NÃO repetir a oferta/.test(M.S.notas[0]) && /NÃO parar a troca/.test(M.S.notas[0]), M.S.notas);
  T('1 registro: troca avisada e aumento liberado pelo extrato', /B825: o extrato chegou com a troca esperando por ele/.test(M.reg()) && /B825: o extrato trouxe a base de cálculo \(R\$ 1\.621,00\) que faltava → o aumento ENTRA \(FACTA, parcela pela conta R\$ 42,70\)/.test(M.reg()), M.reg().slice(0, 600));
  T('1 contadores', M.cnt('b825_troca') === 1 && M.cnt('b825_aum') === 1, [M.cnt('b825_troca'), M.cnt('b825_aum')]);
  // o relógio do aumento, um minuto depois: simula na FACTA e manda a oferta padrão
  anda(1); await W.aumRelogio(M.env);
  const A2 = M.aum();
  T('1 relógio: simulou na FACTA, por parcela, margem de aumento', M.S.sims.length === 1 && M.S.sims[0].banco === 'facta' && M.S.sims[0].corpo.margin_type === 'increase' && Math.abs(M.S.sims[0].corpo.installment_amount - 42.7) < 0.01, M.S.sims);
  T('1 relógio: UMA mensagem ao cliente — o texto padrão "mais uma boa notícia" com o valor e a parcela do BANCO', M.S.envios.length === 1 && /^Cliente, mais uma boa notícia/.test(M.S.envios[0].texto) && /aumento do salário do INSS/.test(M.S.envios[0].texto) && /R\$ 1\.900,50/.test(M.S.envios[0].texto) && /R\$ 42,00/.test(M.S.envios[0].texto) && /\*SIM\*/.test(M.S.envios[0].texto), M.S.envios);
  T('1 relógio: o texto não diz que a margem está toda usada, nem fala de mês/prazo de cair', M.S.envios.length === 1 && !/toda usada/.test(M.S.envios[0].texto) && !/janeiro|fevereiro|2027/i.test(M.S.envios[0].texto));
  T('1 relógio: aumento em "oferta", esperando o SIM', A2 && A2._st === 'oferta' && A2.libOf === '1.900,50' && A2.parcOf === '42,00' && A2.tOf === AGORA, A2 && [A2._st, A2.libOf, A2.parcOf]);
  T('1 relógio: nota e registro dizem que foi o extrato (não "cliente já pago")', M.S.notas.length === 2 && /o extrato trouxe a base de cálculo que faltava — B825/.test(M.S.notas[1]) && !/já pago/.test(M.S.notas[1]) && /oferta enviada \(B825/.test(M.reg()), M.S.notas[1]);
  // o mesmo extrato lido de novo, ou outro extrato: nada em dobro
  const n0 = M.S.envios.length, r2 = await W.ext825(M.env, REF, EXT({ id: 'outro.pdf' }));
  anda(1); await W.aumRelogio(M.env);
  T('1 segundo extrato: nada em dobro (a troca já estava avisada e o aumento já existe)', r2.port === 0 && r2.aum === '' && M.S.envios.length === n0 && M.cnt('b825_troca') === 1 && M.cnt('b825_aum') === 1, [r2, M.S.envios.length]);
}

// ───── 2. sem margem puro que tem a memória do atendimento (sem troca nem outra oferta) → texto do sem margem ─────
{ const M = mundo(); M.cliente({ oferta: undefined, idade: 60 });
  const r = await W.ext825(M.env, REF, EXT());
  const A = M.aum();
  T('2 sem troca: nada a avisar; aumento na agenda com origem "sem" e banco Qualibank (pensão de 45 anos ou mais)', r.port === 0 && r.aum === 'agenda' && A && A.origem === 'sem' && A.banco === 'QUALIBANK', [r, A && A.origem, A && A.banco]);
  T('2 a nota não fala de troca', M.S.notas.length === 1 && !/NÃO parar a troca/.test(M.S.notas[0]), M.S.notas);
  anda(1); M.S.res = () => SIM_OK('NOVO AUMENTO 108x', 1850, 42); await W.aumRelogio(M.env);
  T('2 relógio: texto padrão do sem margem ("margem toda usada… boa notícia")', M.S.envios.length === 1 && /hoje a sua margem para empréstimo novo está toda usada/.test(M.S.envios[0].texto) && /aumento do salário do INSS/.test(M.S.envios[0].texto) && /R\$ 1\.850,00/.test(M.S.envios[0].texto), M.S.envios);
  T('2 relógio: simulou no Qualibank', M.S.sims.length === 1 && M.S.sims[0].banco === 'qualibank', M.S.sims);
}

// ───── 3. cota de pensão: a base do extrato manda ─────
{ const M = mundo(); M.cliente(); M.troca();
  const r = await W.ext825(M.env, REF, EXT({ base: 810.5 })); const A = M.aum();
  T('3 cota de 50%: parcela R$ 21,35 (não os R$ 42,70 do benefício inteiro) e marcada como cota', r.aum === 'agenda' && A && Math.abs(A.parc - 21.35) < 0.02 && A.b825.cota === 1, [r, A && A.parc, A && A.b825]);
}
{ const M = mundo(); M.cliente(); M.troca();
  const r = await W.ext825(M.env, REF, EXT({ base: 500 }));
  T('3 cota pequena (parcela abaixo do mínimo do banco): continua de fora, sem agenda, sem nota, só o registro', r.aum === 'fora' && !M.aum() && M.S.notas.length === 0 && /B825: extrato com base de cálculo R\$ 500,00 → conta do aumento refeita: continua de fora/.test(M.reg()), [r, M.reg().slice(0, 300)]);
  T('3 mesmo assim a troca foi avisada', r.port === 1 && M.job().extratoOk === 1);
  const r2 = await W.ext825(M.env, REF, EXT({ base: 500, id: 'b.pdf' }));
  T('3 não refaz a mesma conta a cada arquivo (marca de 7 dias)', r2.aum === '' && (M.reg().match(/continua de fora/g) || []).length === 1, r2);
}
{ const M = mundo(); M.cliente(); const r = await W.ext825(M.env, REF, EXT({ disp: -30 }));
  T('3 margem NEGATIVA no extrato que o aumento não cobre (42 − 30 < 15): continua de fora', r.aum === 'fora' && !M.aum() && /margem negativa no extrato/.test(M.reg()), [r, M.reg().slice(0, 300)]); }
{ const M = mundo(); M.cliente(); const r = await W.ext825(M.env, REF, EXT({ disp: -12 })); const A = M.aum();
  T('3 margem negativa que o aumento cobre: entra só com o que sobra (R$ 30,70)', r.aum === 'agenda' && A && Math.abs(A.parc - 30.7) < 0.01, [r, A && A.parc]); }

// ───── 4. quem NÃO é mexido ─────
{ const M = mundo(); M.cliente({ esp: '41', idade: 66 }); M.troca(); const r = await W.ext825(M.env, REF, EXT());
  T('4 aposentadoria no mínimo (o aumento não tinha ficado de fora pela base): nenhuma agenda; a troca é avisada', r.port === 1 && r.aum === '' && !M.aum() && M.S.notas.length === 0, r); }
{ const M = mundo(); M.cliente(); M.troca(); M.poeAum({ st: 'nao', prox: 0, origem: 'sem', tMod: T0 - 2 * 24 * H }); const r = await W.ext825(M.env, REF, EXT());
  T('4 cliente que já disse NÃO ao aumento: não oferece de novo', r.aum === '' && M.aum()._st === 'nao' && M.S.notas.length === 0, r); }
{ const M = mundo(); M.cliente(); M.poeAum({ st: 'junto', prox: 0, origem: 'sem' }); const r = await W.ext825(M.env, REF, EXT());
  T('4 aumento que já está junto na oferta completa: fica com a reconferência de sempre', r.aum === '' && M.aum()._st === 'junto', r); }
{ const M = mundo(); M.cliente(); M.troca(); const r = await W.ext825(M.env, REF, EXT({ nb: '9998887776' }));
  T('4 extrato de OUTRO benefício: não avisa a troca nem mexe no aumento', r.port === 0 && r.aum === '' && !M.job().extratoOk && !M.aum(), r); }
{ const M = mundo(); M.cliente(); M.troca({ nb: '9998887776' }); const r = await W.ext825(M.env, REF, EXT());
  T('4 troca de outro benefício do mesmo CPF: não é avisada por este extrato', r.port === 0 && !M.job().extratoOk, r); }
{ const M = mundo(); M.cliente(); M.troca(); const r = await W.ext825(M.env, REF, EXT({ disp: 180 }));
  T('4 extrato COM margem livre: o aumento espera o empréstimo normal (regra de sempre); a troca é avisada', r.port === 1 && r.aum === '' && !M.aum(), r); }
{ const M = mundo(); M.cliente({ semMargem: 0 }); const r = await W.ext825(M.env, REF, EXT());
  T('4 cliente que tem margem na consulta: nada de aumento por aqui', r.aum === '' && !M.aum(), r); }
{ const M = mundo(); const r = await W.ext825(M.env, REF, EXT());
  T('4 telefone sem atendimento na memória: nada', r.port === 0 && r.aum === '' && M.S.pedidos.length === 0, [r, M.S.pedidos]); }
{ const M = mundo(); M.cliente(); M.troca(); const r1 = await W.ext825(M.env, REF, { erro: 'não li' }), r2 = await W.ext825(M.env, REF, EXT({ outro: 1 })), r3 = await W.ext825(M.env, REF, EXT({ base: 0 }));
  T('4 arquivo não lido ou de outro benefício: nada; extrato sem base de cálculo: só a troca', r1.port === 0 && r2.port === 0 && r3.port === 1 && r3.aum === '' && !M.aum(), [r1, r2, r3]); }
{ const M = mundo(); M.cliente({ ficha: undefined }); const r = await W.ext825(M.env, REF, EXT());
  T('4 sem a ficha no estado e o FullConsig mudo: não inventa a renda, não agenda, não quebra', r.aum === '' && !M.aum() && !/B825: /.test(M.reg().split('\n').filter(x => /erro/i.test(x)).join('')), [r, M.reg().slice(0, 300)]); }

// ───── 5. a troca só é tocada quando está ESPERANDO o extrato ─────
for (const e of ['digitando', 'digitado', 'link', 'enviado', 'pede_conta', 'fim', 'erro', 'cancelado']) { const M = mundo(); M.cliente({ semMargem: 0 }); M.troca({ estado: e }); const antes = M.linha('portjob:' + CPF).v; const r = await W.ext825(M.env, REF, EXT());
  T('5 troca em "' + e + '": não é tocada', r.port === 0 && M.linha('portjob:' + CPF).v === antes, r); }
{ const M = mundo(); M.cliente({ semMargem: 0 }); M.troca({ extratoOk: 1 }); const antes = M.linha('portjob:' + CPF).v; const r = await W.ext825(M.env, REF, EXT());
  T('5 troca que já tinha o extrato marcado: não é tocada', r.port === 0 && M.linha('portjob:' + CPF).v === antes, r); }
{ const M = mundo(); M.cliente({ semMargem: 0 }); M.troca({ b532: { t: T0 - 10 * MIN, ate: T0 + 3 * H, contratos: ['0111'] }, extratoOk: 0 }); const antes = M.linha('portjob:' + CPF).v; const r = await W.ext825(M.env, REF, EXT());
  T('5 troca no pedido de extrato por taxa/saldo (B532): fica com o relógio da troca, que já vê o extrato sozinho', r.port === 0 && M.linha('portjob:' + CPF).v === antes, r); }
{ const M = mundo(); M.cliente({ semMargem: 0 }); M.troca({ soExtrato: 1 }); const r = await W.ext825(M.env, REF, EXT());
  T('5 troca que SÓ fecha com o extrato (ficava parada até 72 h): avisada', r.port === 1 && M.job().extratoOk === 1 && M.job().soExtrato === 1, r); }
{ const M = mundo(); M.cliente({ semMargem: 0 }); M.troca(); db.prepare('UPDATE kv SET exp = ? WHERE k = ?').run(T0 - 1000, 'portjob:' + CPF); const r = await W.ext825(M.env, REF, EXT());
  T('5 troca vencida (fora da validade): não é tocada', r.port === 0 && !M.job().extratoOk, r); }
T('5 quais trocas contam como "em andamento"', await (async () => { const M = mundo(); const v = []; for (const e of ['extrato', 'digitando', 'digitado', 'link', 'enviado', 'pede_conta']) { M.troca({ estado: e }); v.push(await W.trocaViva825(M.env, CPF)); } const m = []; for (const e of ['fim', 'erro', 'cancelado']) { M.troca({ estado: e }); m.push(await W.trocaViva825(M.env, CPF)); } db.exec('DELETE FROM kv'); m.push(await W.trocaViva825(M.env, CPF)); return v.every(Boolean) && m.every(x => x === false); })());

// ───── 6. chaves de desligar ─────
{ const M = mundo({ env: { B825: '0' } }); M.cliente(); M.troca(); const r = await W.ext825(M.env, REF, EXT());
  T('6 B825 = 0: nada muda (a troca espera os 30 min e o aumento fica como estava)', r.port === 0 && r.aum === '' && !M.job().extratoOk && !M.aum() && M.S.notas.length === 0, r); }
{ const M = mundo({ env: { B825_PORT: '0' } }); M.cliente(); M.troca(); const r = await W.ext825(M.env, REF, EXT());
  T('6 B825_PORT = 0: só o aumento', r.port === 0 && r.aum === 'agenda' && !M.job().extratoOk, r); }
{ const M = mundo({ env: { B825_AUM: '0' } }); M.cliente(); M.troca(); const r = await W.ext825(M.env, REF, EXT());
  T('6 B825_AUM = 0: só a troca', r.port === 1 && r.aum === '' && !M.aum(), r); }
{ const M = mundo({ env: { AUM_ON: '0' } }); M.cliente(); M.troca(); const r = await W.ext825(M.env, REF, EXT());
  T('6 aumento desligado no geral (AUM_ON = 0): o B825 não liga por conta própria', r.port === 1 && r.aum === '' && !M.aum(), r); }

// ───── 7. relógio do aumento: banco sem oferta, falha passageira, horário ─────
{ const M = mundo({ env: { AUM_RETRY: '0' }, res: () => ({ simulations: [{ status: 'error', rejection_reason: 'Cliente sem margem de aumento' }] }) }); M.cliente(); M.troca(); await W.ext825(M.env, REF, EXT()); anda(1); await W.aumRelogio(M.env);
  T('7 banco não deu oferta: nenhuma mensagem ao cliente, aumento em "fim" e nota ao agente para não prometer', M.S.envios.length === 0 && M.aum()._st === 'fim' && M.S.notas.length === 2 && /o banco NÃO deu oferta para o aumento/.test(M.S.notas[1]) && /não prometa o aumento/.test(M.S.notas[1]), [M.S.envios, M.aum()._st, M.S.notas]); }
{ let n = 0; const M = mundo({ env: { AUM_RETRY: '0' }, exec: () => (++n <= 2 ? { status: 'failed', error: { bank_message: 'Erro interno no banco' } } : { status: 'completed', result: SIM_OK() }) }); M.cliente(); M.troca(); await W.ext825(M.env, REF, EXT());
  anda(1); await W.aumRelogio(M.env); const a1 = M.aum();
  T('7 falha passageira do banco: não desiste — tenta de novo em 2 min, sem mensagem ao cliente', a1._st === 'agenda' && a1._t === AGORA + 2 * MIN && a1.b825.n === 1 && M.S.envios.length === 0, [a1._st, a1._t - AGORA, a1.b825]);
  anda(1); await W.aumRelogio(M.env); T('7 antes dos 2 min o relógio não repete', M.S.sims.length === 1, M.S.sims.length);
  anda(1); await W.aumRelogio(M.env); const a2 = M.aum(); T('7 segunda falha: mais uma tentativa', a2._st === 'agenda' && a2.b825.n === 2 && M.S.envios.length === 0, [a2._st, a2.b825]);
  anda(2); await W.aumRelogio(M.env); const a3 = M.aum(); T('7 na terceira o banco respondeu: oferta enviada', a3._st === 'oferta' && M.S.envios.length === 1 && /mais uma boa notícia/.test(M.S.envios[0].texto), [a3._st, M.S.envios.length]); }
{ const M = mundo({ env: { AUM_RETRY: '0' }, exec: () => ({ status: 'failed', error: { bank_message: 'Erro interno no banco' } }) }); M.cliente(); M.troca(); await W.ext825(M.env, REF, EXT());
  for (let i = 0; i < 4; i++) { anda(2); await W.aumRelogio(M.env); }
  T('7 banco fora do ar de vez: para depois de 3 tentativas, sem mensagem ao cliente, com nota ao agente', M.aum()._st === 'fim' && M.S.sims.length === 3 && M.S.envios.length === 0 && /o banco NÃO deu oferta/.test(M.S.notas[M.S.notas.length - 1]), [M.aum()._st, M.S.sims.length, M.S.notas.length]); }
{ const M = mundo(); M.cliente(); M.troca(); AGORA = Date.UTC(2026, 11, 24, 1, 30, 0); /* 22:30 em Brasília */ const r = await W.ext825(M.env, REF, EXT()); anda(1); await W.aumRelogio(M.env); const A = M.aum();
  T('7 extrato fora do horário (22:30): a oferta NÃO sai à noite — fica para as 8h', r.aum === 'agenda' && M.S.envios.length === 0 && M.S.sims.length === 0 && A._st === 'agenda' && new DataReal(A._t - 3 * H).getUTCHours() === 8, [r, M.S.envios.length, A && new DataReal(A._t).toISOString()]); }
{ const M = mundo(); M.cliente({ st: 'pago' }); M.poeAum({ st: 'agenda', prox: T0 - MIN, origem: 'com', banco: 'QUALIBANK', parc: 42, cpf: CPF, nm: 'Cliente', conv: CONV, fEnvio: FONE, sid: '', ficha: { nome: 'CLIENTE TESTE', nascimento: '10/05/1950', beneficio: NB, renda: 1621 } }); M.S.res = () => SIM_OK('NOVO AUMENTO 108x', 1850, 42); await W.aumRelogio(M.env);
  T('7 a agenda antiga (cliente pago, 3 h depois) continua igual: "mais uma boa notícia" e nota de "já pago"', M.S.envios.length === 1 && /mais uma boa notícia/.test(M.S.envios[0].texto) && M.S.notas.length === 1 && /cliente já pago na proposta normal/.test(M.S.notas[0]) && /oferta enviada \(com margem, proposta normal paga\)/.test(M.reg()), [M.S.envios, M.S.notas]); }

// ───── 8. pedido OFERTA AUMENTO do agente: leva a base e a margem do extrato ─────
T('8 ext825De: extrato do atendimento (recente) → base e margem', await (async () => { const M = mundo(); const P = M.cliente({ extr: { id: 'x', disp: 0, base: 1621, t: T0 - H }, oferta: undefined }); const o = await W.ext825De(M.env, P); return o.base === 1621 && o.mg && o.mg.margem === 0 && o.mg.extrato === 1 && o.com === 0; })());
T('8 ext825De: extrato do atendimento velho (mais de 36 h) não vale', await (async () => { const M = mundo(); const P = M.cliente({ extr: { id: 'x', disp: 0, base: 1621, t: T0 - 37 * H }, oferta: undefined }); const o = await W.ext825De(M.env, P); return o.base === 0 && o.mg === null; })());
T('8 ext825De: sem extrato no estado → vale a leitura guardada do telefone (até 36 h)', await (async () => { const M = mundo(); const P = M.cliente(); M.KVM.set('extr_' + FONE, JSON.stringify({ id: String(T0 - 20 * MIN) + ':e.pdf', r: { ok: 1, nb: NB, base: 1621, disp: 0 } })); const o = await W.ext825De(M.env, P); return o.base === 1621 && o.mg.extrato === 1 && o.com === 1; })());
T('8 ext825De: leitura guardada de OUTRO benefício não vale', await (async () => { const M = mundo(); const P = M.cliente(); M.KVM.set('extr_' + FONE, JSON.stringify({ id: String(T0 - 20 * MIN) + ':e.pdf', r: { ok: 1, nb: '9998887776', base: 900, disp: 0 } })); const o = await W.ext825De(M.env, P); return o.base === 0; })());
T('8 ext825De: troca em andamento (sem itens na oferta) também conta como "tem mais coisa"', await (async () => { const M = mundo(); const P = M.cliente({ oferta: undefined }); M.troca({ estado: 'enviado' }); const o = await W.ext825De(M.env, P); return o.com === 1; })());
{ const M = mundo(); M.cliente(); M.troca(); M.KVM.set('extr_' + FONE, JSON.stringify({ id: String(T0 - 20 * MIN) + ':e.pdf', r: { ok: 1, nb: NB, base: 1621, disp: 0 } }));
  await W.agFaz(M.env, FONE, CONV, 'OFERTA AUMENTO'); const A = M.aum();
  T('8 agente pede OFERTA AUMENTO com o extrato na conversa: a pensão no mínimo PASSA e a oferta sai', A && A.st === 'oferta' && M.S.envios.length === 1 && /R\$ 1\.900,50/.test(M.S.envios[0].texto), [A && A.st, M.S.envios, M.S.notas, M.reg().slice(0, 400)]);
  T('8 com troca em andamento: "mais uma boa notícia" e origem "ag"', A && A.origem === 'ag' && M.S.envios.length === 1 && /mais uma boa notícia/.test(M.S.envios[0].texto), A && A.origem); }
{ const M = mundo(); M.cliente({ oferta: undefined }); M.KVM.set('extr_' + FONE, JSON.stringify({ id: String(T0 - 20 * MIN) + ':e.pdf', r: { ok: 1, nb: NB, base: 1621, disp: 0 } }));
  await W.agFaz(M.env, FONE, CONV, 'OFERTA AUMENTO'); const A = M.aum();
  T('8 sem margem puro: texto do sem margem e origem "sem" (como sempre)', A && A.st === 'oferta' && A.origem === 'sem' && M.S.envios.length === 1 && /margem para empréstimo novo está toda usada/.test(M.S.envios[0].texto), [A && A.st, A && A.origem, M.S.envios]); }
{ const M = mundo(); M.cliente(); M.troca();
  await W.agFaz(M.env, FONE, CONV, 'OFERTA AUMENTO');
  T('8 SEM extrato nenhum: continua não calculando (B764) e diz ao agente para pedir o extrato', !M.aum() && M.S.envios.length === 0 && /fora da régua do aumento: B764/.test(M.S.notas.join('\n') + M.reg()), [M.S.notas, M.reg().slice(0, 300)]); }
{ const M = mundo({ env: { B825: '0' } }); M.cliente(); M.troca(); M.KVM.set('extr_' + FONE, JSON.stringify({ id: String(T0 - 20 * MIN) + ':e.pdf', r: { ok: 1, nb: NB, base: 1621, disp: 0 } }));
  await W.agFaz(M.env, FONE, CONV, 'OFERTA AUMENTO');
  T('8 B825 = 0: o pedido do agente volta a ser como era (a base não entra)', !M.aum() && M.S.envios.length === 0, [M.aum(), M.S.envios]); }

// ───── 9. o código: onde o gancho fica e as chaves ─────
T('9 o gancho roda só para arquivo novo, lido e que é a última mensagem do cliente (mesmo bloco da reconferência)', /if \(EX9 && EX9\.ok && EX9\.ult && !EX9\.cache\) \{[\s\S]{0,900}aumReconfere\(env, \{ fone, nm: String\(nome \|\| ''\)\.split\(' '\)\[0\] \}, EX9, 'PDF do cliente'\); \} catch \(e\) \{\} try \{ await ext825\(env, \{ fone, fEnvio: String\(ev\.chatId \|\| fone\), sid, conv, nome \}, EX9\); \} catch \(e\) \{\}/.test(SRC));
T('9 chaves B825, B825_PORT, B825_AUM e B825_MARG', /String\(env\.B825 \|\| '1'\) === '0'/.test(SRC) && /String\(env\.B825_PORT \|\| '1'\) !== '0'/.test(SRC) && /String\(env\.B825_AUM \|\| '1'\) === '0'/.test(SRC) && /\+env\.B825_MARG \|\| 20/.test(SRC));
T('9 a troca só é marcada com a condição no próprio UPDATE (estado "extrato" e sem extrato marcado)', /UPDATE kv SET v = json_set\(v, '\$\.extratoOk', 1, '\$\.tExt825', \?2\) WHERE k = \?1 AND json_extract\(v, '\$\.estado'\) = 'extrato' AND COALESCE\(json_extract\(v, '\$\.extratoOk'\), 0\) = 0/.test(SRC));
T('9 nenhum texto novo para cliente: o B825 não chama envio direto (só nota, registro e agenda)', (() => { const i = SRC.indexOf('async function ext825('), j = SRC.indexOf('\nasync function aumReconfere('); const f = SRC.slice(i, j); return i > 0 && j > i && !/aumManda\(|zrEnvia\(|waEnvia|x\.manda\(/.test(f); })());
T('9 o pedido do agente passa a base, a margem e o "tem mais coisa" para a oferta', SRC.includes("const ok9 = await aumOfereceP(env, P, X8.base || 0, 'pedido do agente (B676)', X8.mg, !P.semMargem || !!X8.com"));
console.log(`B825: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
