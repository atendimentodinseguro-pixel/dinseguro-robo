// Teste SEM ENVIO do B898: número escrito ANTES de a simulação chegar não vale como aceite. Dados inventados.
// uso: node --no-warnings nuvem/teste_b898.mjs (W8SRC=arquivo testa outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const cod = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = cod.replace('export default {', 'const WORKER8 = {') + '\nexport { trata, f2Pega };\nexport const velha = typeof velha898 === "function" ? velha898 : async () => 0;\n';
const tmp = os.tmpdir() + '/worker_b898_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 700)); } };
const FO = '5511900000077', CONV = 'c'.repeat(24), LIB = '25.082,77';
const st0 = globalThis.setTimeout; globalThis.setTimeout = (f, t, ...a) => st0(f, Math.min(t || 0, 5), ...a);   /* esperas curtas */
const iso = t => new Date(t).toISOString(); let nid = 0;
const cli = (t, tx) => ({ _id: 'm' + ++nid, autor: 'usuario', createdAt: iso(t), mensagem: { type: 'text', mensagem: tx } });
const nos = (t, tx) => ({ _id: 'm' + ++nid, autor: 'atendente', createdAt: iso(t), mensagem: { type: 'text', mensagem: tx + '\u2063' } });   /* marca invisível das mensagens da nuvem */
function mundo(leituras, env0) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT)'); const envios = []; let n = 0;
  const env = Object.assign({ ZR_API_KEY: 'x', F2_OP2: '1', ZAP_NUVEM: '1', F2_TODOS: '1', F3_DIGITA: '1', KV: { m: new Map(), async get(k) { return this.m.get(k) ?? null; }, async put(k, v) { this.m.set(k, v); }, async delete(k) { this.m.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch(L) { const o = []; for (const q of L) o.push(await q.run()); return o; } } }, env0 || {});
  globalThis.fetch = async (u, init) => { const s = String(u); const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (init && init.method === 'POST' && init.body) envios.push(String(init.body));
    if (/\/conversations\/c{24}\/messages/.test(s)) { const L = leituras[Math.min(n++, leituras.length - 1)]; return L ? R({ messages: L }) : R({}, 500); }
    return R({ success: true }); };
  return { env, db, envios }; }
const P0 = (tSim, o) => Object.assign({ fone: FO, fEnvio: FO, sid: 's1', conv: CONV, nome: 'Cliente Teste', nm: 'Cliente', cpf: '00000000191', st: 'sim', tSim, tSt: tSim, banco: 'C6', prazo: 108, lib: LIB, parc: '567,34', marg: 567.34, idade: 60, esp: '41' }, o || {});
const v = async (L, tx, p, e) => { const w = mundo(L, e); return W.velha(w.env, p, tx); };
const ag = Date.now(), S = ag - 6000, SIM = nos(S + 3000, 'Valor na conta: *R$ ' + LIB + '*');
T('01 caso real: "2" 4 s antes da simulação', await v([[cli(S - 1000, '2'), SIM]], '2', P0(S)) > 0);
T('02 escrito com o envio em curso (depois do tSim, antes da mensagem)', await v([[cli(S + 1000, '2'), SIM]], '2', P0(S)) > 0);
T('03 "1" antes também não vale', await v([[cli(S - 1000, '1'), SIM]], '1', P0(S)) > 0);
T('04 "3" antes também não vale', await v([[cli(S - 1000, '3'), SIM]], '3', P0(S)) > 0);
T('05 resposta depois da simulação vale', await v([[SIM, cli(S + 5000, '2')]], '2', P0(S)) === 0);
T('06 "1" do menu antes e "1" novo depois → vale o novo', await v([[cli(S - 60000, '1'), SIM, cli(S + 5000, '1')]], '1', P0(S)) === 0);
T('07 mensagem nova só aparece na 2ª leitura → vale', await v([[cli(S - 60000, '1'), SIM], [cli(S - 60000, '1'), SIM, cli(S + 5000, '1')]], '1', P0(S)) === 0);
T('08 não leu a conversa → como antes', await v([null], '2', P0(S)) === 0);
T('09 mensagem não achada → como antes', await v([[SIM]], '2', P0(S)) === 0);
T('10 pergunta escrita antes → segue para o agente como antes', await v([[cli(S - 1000, 'quanto fica?'), SIM]], 'quanto fica?', P0(S)) === 0);
T('11 simulação com mais de 10 min → não lê nada', await v([[cli(ag - 13 * 60000, '2')]], '2', P0(ag - 11 * 60000)) === 0);
T('12 B898 = 0 desliga', await v([[cli(S - 1000, '2'), SIM]], '2', P0(S), { B898: '0' }) === 0);
T('13 Botmaker fica como antes', await v([[cli(S - 1000, '2'), SIM]], '2', P0(S, { conv: 'bm:abc' })) === 0);
T('14 oferta completa: "1 e 3" antes não vale', await v([[cli(S - 1000, '1 e 3'), SIM]], '1 e 3', P0(S, { oferta: { itens: [{ n: 1 }, { n: 2 }, { n: 3 }] } })) > 0);
T('15 nossa mensagem posterior repetindo o valor não muda a hora da simulação', await v([[SIM, cli(S + 4000, '1'), nos(S + 5000, 'Anotado: R$ ' + LIB)]], '1', P0(S)) === 0);
/* fluxo inteiro: a mensagem entra pela porta de sempre */
async function porta(L, tx, e) { const w = mundo([L], e); const P = P0(S); w.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?,?,?,?)').run(FO, 'sim', ag, JSON.stringify(P)); await W.trata(w.env, { type: 'message_received', author: { type: 'usuario' }, chatId: FO, sessionId: 's1', conversationId: CONV, contactName: 'Cliente', message: { type: 'text', mensagem: tx } }); const r = w.db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(FO); return { st: r && r.st, car: r && JSON.parse(r.v).car, perfeito: w.envios.some(x => /estou fazendo a sua proposta/.test(x)), falhas: w.db.prepare('SELECT linha FROM falhas').all().filter(x => /B898/.test(x.linha)).length }; }
{ const r = await porta([cli(S - 1000, '2'), SIM], '2'); T('16 porta: "2" antigo → continua esperando, sem "Perfeito" e sem carência', r.st === 'sim' && !r.car && !r.perfeito, r); T('17 a linha do B898 não vira falha', r.falhas === 0, r); }
{ const r = await porta([SIM, cli(S + 5000, '2')], '2'); T('18 porta: "2" de verdade → aceita a opção 2', r.st !== 'sim' && r.car === 1, r); }
{ const r = await porta([cli(S - 1000, '2'), SIM], '2', { B898: '0' }); T('19 porta: B898 = 0 → como antes', r.st !== 'sim' && r.car === 1, r); }
console.log('teste_b898: ' + ok + ' certos · ' + er + ' errados');
process.exit(er ? 1 : 0);
