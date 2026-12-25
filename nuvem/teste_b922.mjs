// Teste SEM ENVIO da B922 (plantão do engenheiro, 25/12): o prazo escrito no registro, na nota e no motivo do agente do
// aumento é o da oferta simulada. Caso real (dados inventados aqui): a FACTA recusou 108x ("Prazos ofertados: 72, 84, 96"),
// a nuvem simulou de novo em 96x, e o registro, a nota e o chamado do agente diziam "em 108x" — o agente repetiu ao cliente.
// Zap, New Corban e D1 são de mentira (mundo copiado do teste_eng2312t). uso: node --no-warnings nuvem/teste_b922.mjs
// (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const RealDate = Date; let agora = new RealDate('2026-12-24T15:00:00-03:00').getTime(); globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const TXT = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const TEM = /function aumPz922\(/.test(TXT);   // cópia de antes da B922 não tem a função
const tmp = '/tmp/worker_b922_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, TXT.replace('export default {', 'const WORKER8 = {') + '\nexport { aumOfereceSem, aumAgente, aumLe, aumPoe, aumPzOf, AUM_TX' + (TEM ? ', aumPz922' : '') + ' };\n');
const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (nome, cond, info) => { if (cond) { ok++; } else { er++; console.log('ERRO:', nome, info === undefined ? '' : JSON.stringify(info).slice(0, 700)); } };

let FONE = '5531900000922', nMundo = 0;   // um telefone por mundo (a trava de mensagem repetida do dia guarda o telefone)
const SMART = 'Inss Novo Smart 1 - (De 1.500,00 a 5.000,00) SB';
const recusa108 = { status: 'completed', result: { simulations: [{ status: 'rejected', rejection_reason: 'Prazo de 108 meses não disponível para esta tabela. Prazos ofertados: 72, 84, 96.' }, { status: 'rejected', rejection_reason: 'Prazo de 108 meses não disponível para esta tabela. Prazos ofertados: 72, 84, 96.' }] } };
const ofertaF = term => ({ status: 'completed', result: { simulations: [{ status: 'success', eligibility: 'enabled_eligible', offer_token: 'tokF' + term, released_amount: 1738.02, installment: 40.72, term, table_id: 72397, table_name: SMART, rate: 1.85 }] } });
const ofertaQ = { status: 'completed', result: { simulations: [{ status: 'success', eligibility: 'enabled_eligible', offer_token: 'tokQ', released_amount: 1838.21, installment: 42, term: 108, table_id: 617, table_name: '000617 Novo Aumento', rate: 1.85 }] } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
function mundo(opt = {}) { FONE = '55319000009' + String(22 + (nMundo++)).padStart(2, '0');
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');   // um banco só para o teste inteiro (a nuvem cria as tabelas uma vez por instância); cada mundo começa vazio
  const M = { msgs: [], notas: [], ag: [], sims: [] }; const kv = new Map(); const seq = (opt.seq || []).slice();
  const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste922/fire', AG_TOKEN: 't'.repeat(24), TESTE_FONES: '5500000000000', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; }, async batch(L) { return Promise.all(L.map(q => q.run())); } } }, opt.env || {});
  let nId = 0;
  globalThis.fetch = async (u, init = {}) => { u = String(u); const m = (init.method || 'GET').toUpperCase(); let body = null; try { body = init.body ? JSON.parse(init.body) : null; } catch (e) {}
    const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (/api\.anthropic\.com/.test(u)) { M.ag.push(String((body && body.text) || '')); return R({ ok: true }); }
    if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({ conversation: { _id: 'c'.repeat(24), sessionId: 'sess', etiquetas: [], stageId: '' } });
    if (/\/api\/v2\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: [] });
    if (/\/api\/whatsapp\/message\//.test(u)) { if (body) M.msgs.push(String(body.message || '').replace(/⁣/g, '').trim()); return R({ ok: 1 }); }
    if (/\/comment$/.test(u)) { M.notas.push(String(init.body || '')); return R({ ok: 1 }); }
    const s = /\/integrations\/([a-z0-9]+)\/simulate-margin/.exec(u); if (s && m === 'POST') { const id = s[1] + '-' + (++nId); M.sims.push({ banco: s[1], term: body && body.term }); return R({ data: { execution_id: id, status: 'pending' } }, 202); }
    if (/\/integrations\/executions\//.test(u)) return R({ data: seq.length ? seq.shift() : (opt.sim || ofertaQ) });
    if (m === 'POST') return R({ ok: 1 });
    return R({});
  };
  const x = { fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nome: 'Maria Teste', cpf: '12345678909', teste: 0, L: async () => {}, E: {}, ag: Date.now() };
  const f = Object.assign({ nome: 'MARIA DA SILVA', nascimento: '10/05/1954', beneficio: '1234567890', ddb: '01/02/2010', valorBeneficio: 1621, idade: 72, especie: '32', margem: 0, conta: { banco: '104', agencia: '1234', conta: '123456', tipo: 'CORRENTE', completa: 1, corrente: 1 }, cadastro: { cep: '30110000', endereco: 'RUA A', numero: '10', bairro: 'CENTRO', cidade: 'BELO HORIZONTE', uf: 'MG', genero: 'F' } }, opt.f || {});
  const est = () => { try { const r = db.prepare('SELECT v FROM aum').get(); return r ? JSON.parse(r.v) : null; } catch (e) { return null; } };
  const f2 = () => { try { return JSON.parse(kv.get('log:f2') || '[]').map(String); } catch (e) { return []; } };
  return { M, env, x, f, est, f2 };
}
const linhaOf = w => w.f2().find(l => / AUMENTO: oferta enviada \(sem margem\)/.test(l)) || '';
const notaOf = w => w.M.notas.find(n => /oferta enviada \(cliente sem margem\)/.test(n)) || '';

// A — o caso real: invalidez de 72 anos, FACTA recusa 108x e oferece até 96x
let w = mundo({ seq: [recusa108, ofertaF(96)] }); let r = await W.aumOfereceSem(w.env, w.x, w.f); let A = w.est() || {};
T('A1 a oferta saiu, na FACTA, simulada de novo em 96x', r === true && A.banco === 'FACTA' && A.st === 'oferta' && A.of && A.of.term === 96 && w.M.sims.length === 2 && w.M.sims[0].term === 108 && w.M.sims[1].term === 96, { r, A, s: w.M.sims });
T('A2 o texto ao CLIENTE é o de sempre e não fala prazo', w.M.msgs.length === 1 && w.M.msgs[0] === W.AUM_TX.oferta(A.nm, '1.738,02', '40,72', false) && !/\d+\s*x\b|vezes/i.test(w.M.msgs[0]), w.M.msgs);
T('A3 o registro diz "em 96x" (antes: 108x)', / FACTA R\$ 1\.738,02 em 96x de R\$ 40,72$/.test(linhaOf(w)) && !/108x de/.test(linhaOf(w)), linhaOf(w));
T('A4 a nota para o agente diz "em 96x" (antes: 108x)', /FACTA R\$ 1\.738,02 em 96x de R\$ 40,72 \(simulado agora no banco/.test(notaOf(w)) && !/108x/.test(notaOf(w)), notaOf(w));
T('A5 o registro da nova simulação continua igual', w.f2().some(l => /AUMENTO: FACTA recusou 108x \(.*\) → simulo de novo em 96x$/.test(l)), w.f2());
// o motivo do agente, com o registro guardado desta oferta
await W.aumAgente(w.env, A, 'A nuvem mandou a oferta do aumento (responder SIM para garantir) e o cliente escreveu: "é muito pouco".');
T('A6 o chamado do agente diz "oferta R$ … em 96x"', w.M.ag.length === 1 && /banco FACTA, oferta R\$ 1\.738,02 em 96x de R\$ 40,72; passo: oferta; doc AUMENTO-SALARIO-PRE-PROPOSTA\)/.test(w.M.ag[0]) && !/108x/.test(w.M.ag[0]), w.M.ag);
T('A7 …e a regra do começo do motivo continua lá', /⛔ NÃO fale prazo\/mês de cair/.test(w.M.ag[0] || ''), w.M.ag);

// B — chave desligada: tudo como antes (108x fixo)
w = mundo({ seq: [recusa108, ofertaF(96)], env: { B922: '0' } }); r = await W.aumOfereceSem(w.env, w.x, w.f); A = w.est() || {};
T('B1 B922 = 0: a oferta sai igual (96x simulado)', r === true && A.of && A.of.term === 96 && w.M.msgs.length === 1, { r, A });
T('B2 B922 = 0: registro e nota voltam ao "108x" fixo', /em 108x de R\$ 40,72$/.test(linhaOf(w)) && /em 108x de R\$ 40,72 \(simulado/.test(notaOf(w)), { l: linhaOf(w), n: notaOf(w) });
await W.aumAgente(w.env, A, 'O cliente escreveu: "oi".'); T('B3 B922 = 0: chamado do agente com "108x"', /oferta R\$ 1\.738,02 em 108x de R\$ 40,72;/.test(w.M.ag[0] || ''), w.M.ag);

// C — oferta de 108x de verdade: nada muda
w = mundo({ seq: [ofertaF(108)] }); r = await W.aumOfereceSem(w.env, w.x, w.f); A = w.est() || {};
T('C1 FACTA aceita 108x: uma simulação só, registro e nota com 108x', r === true && w.M.sims.length === 1 && /FACTA R\$ 1\.738,02 em 108x de R\$ 40,72$/.test(linhaOf(w)) && /em 108x de R\$ 40,72 \(simulado/.test(notaOf(w)), { l: linhaOf(w), n: notaOf(w), s: w.M.sims });
w = mundo({ sim: ofertaQ, f: { especie: '41', idade: 66, nascimento: '10/05/1960' } }); r = await W.aumOfereceSem(w.env, w.x, w.f); A = w.est() || {};
T('C2 Qualibank 108x: como sempre', r === true && A.banco === 'QUALIBANK' && /QUALIBANK R\$ 1\.838,21 em 108x de R\$ 42,00$/.test(linhaOf(w)) && /QUALIBANK R\$ 1\.838,21 em 108x de R\$ 42,00 \(simulado/.test(notaOf(w)), { A, l: linhaOf(w), n: notaOf(w) });
await W.aumAgente(w.env, A, 'O cliente escreveu: "oi".'); T('C3 chamado do agente do Quali com 108x', /banco QUALIBANK, oferta R\$ 1\.838,21 em 108x de R\$ 42,00;/.test(w.M.ag[0] || ''), w.M.ag);
// registro antigo, sem o prazo guardado na oferta
w = mundo(); await W.aumAgente(w.env, { fone: FONE, fEnvio: FONE, conv: 'c'.repeat(24), sid: 'sess', nm: 'Maria', cpf: '11122233344', banco: 'QUALIBANK', parc: 60.21, libOf: '2.635,21', parcOf: '60,21', st: 'oferta', origem: 'sem' }, 'O cliente escreveu: "oi".');
T('C4 registro antigo sem prazo guardado → 108x', /banco QUALIBANK, oferta R\$ 2\.635,21 em 108x de R\$ 60,21; passo: oferta/.test(w.M.ag[0] || ''), w.M.ag);
w = mundo(); await W.aumAgente(w.env, { fone: FONE, fEnvio: FONE, conv: 'c'.repeat(24), sid: 'sess', nm: 'Maria', cpf: '11122233344', banco: 'FACTA', parc: 40.72, st: 'oferta', origem: 'sem' }, 'O cliente escreveu: "oi".');
T('C5 sem oferta ainda → "parcela estimada", como antes', /banco FACTA, parcela estimada R\$ 40,72; passo: oferta/.test(w.M.ag[0] || ''), w.M.ag);

// D — a função do prazo, sozinha
if (TEM) { const p = W.aumPz922; const e = {};
  T('D1 prazo da oferta', p(e, { of: { term: 96 } }) === 96 && p(e, { of: { term: '84' } }) === 84 && p(e, { of: { term: 72 }, prazo: '108' }) === 72);
  T('D2 sem prazo na oferta → o digitado', p(e, { of: {}, prazo: '96' }) === 96 && p(e, { prazo: 84 }) === 84);
  T('D3 sem nada → 108', p(e, {}) === 108 && p(e, null) === 108 && p(e, { of: null }) === 108 && p(null, { of: { term: 96 } }) === 96);
  T('D4 valor sem sentido → 108', p(e, { of: { term: 0 } }) === 108 && p(e, { of: { term: 500 } }) === 108 && p(e, { of: { term: 'abc' } }) === 108 && p(e, { of: { term: -12 } }) === 108 && p(e, { of: { term: 3 } }) === 108);
  T('D5 chave desligada → 108 sempre', p({ B922: '0' }, { of: { term: 96 } }) === 108 && p({ B922: '1' }, { of: { term: 96 } }) === 96);
} else T('D a função aumPz922 existe', false);
// E — no código: nenhum "108x" fixo sobrou nos textos internos do aumento e o texto ao cliente não mudou
T('E1 nenhum " em 108x de R$ " + A.parcOf sobrou', !TXT.includes("' em 108x de R$ ' + A.parcOf"));
T('E2 os 9 lugares usam o prazo da oferta', TXT.split("' em ' + aumPz922(env, A) + 'x de R$ ' + A.parcOf").length - 1 === 9);
T('E3 o texto da oferta ao cliente não fala prazo', !/\d+\s*x\b|vezes/i.test(W.AUM_TX.oferta('Maria', '1.738,02', '40,72', false)) && !/\d+\s*x\b|vezes/i.test(W.AUM_TX.oferta('Maria', '1.738,02', '40,72', true)));
T('E4 a leitura de "Prazos ofertados" continua igual', W.aumPzOf('Prazo de 108 meses não disponível para esta tabela. Prazos ofertados: 72, 84, 96.') === 96 && W.aumPzOf('sem margem') === 0);
console.log('teste_b922: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
