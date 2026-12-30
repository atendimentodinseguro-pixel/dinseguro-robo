// Teste SEM ENVIO da B1317 (PDF com espaço no nome), B1318 (dois CPFs no telefone, OFERTA AUMENTO) e B1319 (menu do bot depois do pedido do CPF).
// uso: node --no-warnings nuvem/teste_b1317.mjs (W8SRC=outra cópia). Código real, internet de mentira, dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
let src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const W1317 = {') + '\nexport { zrArqUrl, soCpf979, agFaz, mem867Poe, f2Poe, f2ExtratoVe, MARCA };\n';
const a = 'async function aumOfereceP(env, P, base, origem, mg, com, mo863) { try {'; if (!src.includes(a)) throw new Error('não achei a aumOfereceP'); src = src.replace(a, 'async function aumOfereceP(env, P, base, origem, mg, com, mo863) { if (globalThis.__AUMP) return globalThis.__AUMP(P, com, mo863); try {');
const b = 'const d = await f2ExtratoBaixa(env, A); R = d.erro ? d : await extratoLe1687(d.b);'; if (!src.includes(b)) throw new Error('não achei a leitura'); src = src.replace(b, 'globalThis.__URL = A.url; R = { erro: "teste" };');
const ARQ = os.tmpdir() + '/worker_b1317_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, src); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const F = '5511900001317', CV = 'd'.repeat(24), CV2 = 'e'.repeat(24), SID = '33333333-bbbb-4bbb-8bbb-bbbbbbbbbbbb', ELE = '52998224725', ELA = '11144477735'; let MSGS = [];
globalThis.fetch = async u => new Response(JSON.stringify(/\/messages/.test(String(u)) ? { messages: MSGS } : {}), { status: 200, headers: { 'content-type': 'application/json' } });
function mundo(x) { const db = new DatabaseSync(':memory:'), KVM = new Map(); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const env = Object.assign({ ZR_API_KEY: 'k', ZAP_NUVEM: '1', F2_TODOS: '1', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, x || {});
  return { env, cnt: k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0) }; }
// ---- B1317
const U = 'https://s3.exemplo.com.br/uploads/x/chats/5511900001317/1/extrato_301226 1.pdf', U2 = U.replace(' ', '%20');
T('espaço no nome: endereço inteiro', W.zrArqUrl({ mensagem: { type: 'file', mensagem: U } }, {}) === U2, W.zrArqUrl({ mensagem: { type: 'file', mensagem: U } }, {}));
T('no campo url: como antes', W.zrArqUrl({ mensagem: { url: U } }, {}) === U);
T('sem espaço: como antes', W.zrArqUrl({ mensagem: { x: { y: 'https://s3.e.com/uploads/1/a.pdf' } } }, {}) === 'https://s3.e.com/uploads/1/a.pdf');
T('endereço no meio de uma frase: como antes', W.zrArqUrl({ mensagem: { mensagem: 'veja https://s3.e.com/uploads/1/a.pdf ok' } }, {}) === 'https://s3.e.com/uploads/1/a.pdf');
T('texto sem arquivo: nada', W.zrArqUrl({ mensagem: { mensagem: 'oi' } }, {}) === '');
T('B1317 = 0: cortado como antes', !/\.pdf$/.test(W.zrArqUrl({ mensagem: { mensagem: U } }, { B1317: '0' })));
MSGS = [{ _id: 'm', autor: 'usuario', createdAt: new Date().toISOString(), mensagem: { type: 'file', mensagem: U } }];
globalThis.__URL = ''; await W.f2ExtratoVe(mundo().env, { fone: F, conv: CV, sid: SID }); T('a leitura do extrato acha o PDF', globalThis.__URL === U2, globalThis.__URL);
globalThis.__URL = ''; await W.f2ExtratoVe(mundo({ B1317: '0' }).env, { fone: F, conv: CV, sid: SID }); T('B1317 = 0: a leitura não acha (era assim)', globalThis.__URL === ''); MSGS = [];
// ---- B1318
const pede = async (o = {}) => { const M = mundo(o.env), rec = []; globalThis.__AUMP = async (P, com, mo) => { rec.push({ P, com }); if (o.recusa) { Object.assign(mo, { q: 'banco', m: 'CPF IMPEDIDO DE OPERAR' }); return false; } return true; }; const ag = Date.now(), fic = { renda: 5510.64, valorBeneficio: 5510.64, beneficio: '1234567890', nascimento: '01/01/1968', ddb: '10/10/2015' };
  await W.f2Poe(M.env, Object.assign({ fone: F, fEnvio: F, conv: CV, sid: SID, cpf: ELE, nome: 'ELE', nm: 'Ele', st: 'zelok', idade: 62, esp: '42', ficha: fic, marg: 0, tSim: ag - 5 * 3600000 }, o.P));
  if (!o.semMem) await W.mem867Poe(M.env, { fone: F, fEnvio: F, sid: SID, conv: CV, nome: 'ELA', cpf: o.cpf || ELA, b1061: 1 }, { nome: 'ELA DE TESTE', especie: '21', idade: 58, margem: 0, ddb: '10/10/2015', valorBeneficio: '5510.64', contratos: [], cadastro: { nome: 'ELA DE TESTE', nascimento: '01/01/1968', beneficio: '9876543210' }, conta: null });
  await W.agFaz(M.env, F, CV2, 'OFERTA AUMENTO'); return { rec, log: await M.env.KV.get('log:f2') || '', n: M.cnt('b1318_outro'), quem: rec[0] && rec[0].P.cpf }; };
let r = await pede(); T('casal: a oferta sai para quem foi consultado por último', r.rec.length === 1 && r.quem === ELA && r.n === 1, r); T('na conversa de agora e sem os toques que encerram', r.rec[0] && r.rec[0].P.conv === CV2 && r.rec[0].com === true, r.rec[0] && [r.rec[0].P.conv, r.rec[0].com]);
r = await pede({ env: { B1318: '0' } }); T('B1318 = 0: usa o pedido do telefone (era assim)', r.quem === ELE && r.n === 0, r);
r = await pede({ P: { tSim: Date.now() + 60000 } }); T('pedido mais novo que a consulta: vale o pedido', r.quem === ELE && r.n === 0, r);
r = await pede({ cpf: ELE }); T('mesmo CPF: como antes', r.quem === ELE && r.n === 0, r);
r = await pede({ semMem: 1 }); T('sem consulta guardada: como antes', r.quem === ELE && r.n === 0, r);
r = await pede({ P: { st: 'sim' } }); T('pedido ainda vivo (simulação esperando): não troca de pessoa', r.quem !== ELA && r.n === 0, r);
// ---- B1323
r = await pede({ recusa: 1 }); T('recusa do banco: diz de qual CPF', /IMPEDIDO[^"]*simulei o CPF final 7735/.test(r.log), r.log.slice(-500));
r = await pede({ recusa: 1, env: { B1323: '0' } }); T('B1323 = 0: não diz', /IMPEDIDO/.test(r.log) && !/simulei o CPF/.test(r.log), r.log.slice(-500));
// ---- B1319
const m = (autor, min, tx) => ({ autor, createdAt: new Date(Date.UTC(2026, 11, 30, 3, min)).toISOString(), mensagem: { type: 'text', mensagem: tx } }), CPFP = m('bot', 14, 'Olá! 😊 Para eu consultar agora o valor liberado para você, me manda o seu CPF, por favor?' + W.MARCA), Q = m('bot', 15, 'Qual benefício você recebe do INSS ou selecione Outro se não receber?'), V = m('bot', 16, 'Verifique a melhor opção para você.\nClique abaixo para receber outras opções:\n⬇️'), C = m('bot', 17, '👇 Escolha seu crédito: basta tocar no botão');
T('menu do bot depois do pedido do CPF: só tem o pedido do CPF', W.soCpf979({}, [CPFP, Q, V, C]) === true);
T('B1319 = 0: era assim', W.soCpf979({ B1319: '0' }, [CPFP, Q, V]) === false);
T('com simulação na conversa: não vale', W.soCpf979({}, [CPFP, Q, m('bot', 20, 'Liberação de R$ 5.300 em 108x' + W.MARCA)]) === false);
T('outra fala nossa depois do CPF: como antes', W.soCpf979({}, [CPFP, Q, m('atendente', 20, 'Verifique a melhor opção para você')]) === false);
T('mensagem da nuvem com cara de menu: como antes', W.soCpf979({}, [CPFP, m('bot', 20, 'Escolha uma das opções' + W.MARCA)]) === false);
console.log('teste_b1317:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
