// Teste SEM ENVIO da B1367 (auditoria 30/12/2026, final 8074): no Quali, a resposta do robô "o documento já estava"
// SEM o trecho "status no banco" não vale como anexado; a ordem volta sozinha em 2 minutos, até 2 vezes. Dados falsos.
// uso: node --no-warnings nuvem/teste_b1367.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const aqui = path.dirname(url.fileURLToPath(import.meta.url)); let raiz = aqui; while (raiz !== '/' && !fs.existsSync(path.join(raiz, 'nuvem', 'worker.js'))) raiz = path.dirname(raiz);
const SRC = fs.readFileSync(process.env.W8SRC || path.join(raiz, 'nuvem', 'worker.js'), 'utf8');
const TEM = SRC.includes('cedo1367');
fs.writeFileSync('/tmp/worker_b1367_teste_' + process.pid + '.mjs', SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { docVarre, docRes, docLe, kvPut1438 };\n' + (TEM ? 'export { cedo1367, tela1367 };\n' : '')); const W = await import('/tmp/worker_b1367_teste_' + process.pid + '.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const RealDate = Date; const base = new RealDate('2026-12-30T15:36:00-03:00').getTime(); let agora = base; globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
const notas = []; globalThis.fetch = async (u, o) => { if (o && o.method === 'POST') notas.push(String(o.body || '')); return new Response(JSON.stringify({ data: [] }), { status: 200 }); };
const mem = {}; const env = { ZR_API_KEY: 'k', NC_TOKEN: 'n', DOC_ROBO_C6: '1', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } };
const poe = L => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), agora + 864e5);
const viva = t => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('batida_viva', ?, ?)").run(String(t), agora + 864e5);
const Q = 'QUA0009990001', C = '980000001';
const item = o => Object.assign({ id: Q, num: Q, banco: 'Quali', canal: 'Zap', ref: '5541900000001', conv: 'a'.repeat(24), nome: 'Maria', t: agora - 60000, t0: agora - 60000, n: 0, rb: 1, oid: Q + '_abc', ens: 0, arqs: [{ u: 'https://s3.zapresponder.com.br/x.jpg', mime: 'image/jpeg', c: 'zr' }, { u: 'https://s3.zapresponder.com.br/x.jpg', mime: 'image/jpeg', c: 'zr' }] }, o);
const um = async n => (await W.docLe(env)).find(x => x.num === (n || Q)) || {};
const avisos = () => JSON.parse(mem['log:aviso'] || '[]').map(String), erros = () => JSON.parse(mem['log:erro'] || '[]').map(String);
const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return +((r && r.n) || 0); } catch (e) { return -1; } };
const JA_SEM = 'o documento já estava no Quali (frente e verso) — não troquei · par QUA0009990002 (mesmo CPF) na fila para receber o mesmo documento (17.60)';
const JA_COM = 'o documento já estava no Quali (frente e verso) — não troquei · status no banco: Aguardando Portabilidade · par QUA0009990002 (mesmo CPF) na fila para receber o mesmo documento (17.60)';
const ANEXOU = 'anexado no Quali: Frente e Verso · status no banco: Documentos não encontrados (antes de anexar) · par QUA0009990002 (mesmo CPF) na fila para receber o mesmo documento (17.60)';
const JA_RUIM = 'o documento já estava no Quali (frente e verso) — não troquei · status no banco: Pendente — documento ilegível';
viva(agora - 30000);

T('0.1 o código tem a chave e o desvio vem ANTES do "o ROBÔ ANEXOU"', (() => { const a = SRC.indexOf("else if (x.r === 'ok' && b1367On(env) && tela1367(it, d) && (+it.n1367 || 0) < 2)"), b = SRC.indexOf("': o ROBÔ ANEXOU ('"); return a > 0 && b > a && b - a < 2600; })());
T('0.2 a entrega das ordens ao robô espera a hora da ordem que voltou', SRC.includes("Date.now() - (+x.t || 0) < 12 * 3600000 && !cedo1367(x, Date.now()))) if (!(await nao933(env, x.num))) D9.push(x);"));
T('0.3 a regra é só do Quali e só quando falta o status', TEM && W.tela1367({ banco: 'Quali' }, JA_SEM) && !W.tela1367({ banco: 'Quali' }, JA_COM) && !W.tela1367({ banco: 'Quali' }, ANEXOU) && !W.tela1367({ banco: 'C6' }, JA_SEM) && !W.tela1367({ banco: 'Quali' }, ''), null);

// A) o caso do final 8074: "já estava" sem o status do banco → não vale; a ordem volta em 2 minutos
poe([item()]); notas.length = 0; const ok0 = cnt('doc_robo_ok');
await W.docRes(env, [{ id: Q + '_abc', r: 'ok', d: JA_SEM }]); let r = await um();
T('A1 o item NÃO vira "anexado": continua ordem ao robô (rb 1), com identificador novo e 1ª volta', r.rb === 1 && r.oid && r.oid !== Q + '_abc' && +r.n1367 === 1, r);
T('A2 a ordem nova só pode sair daqui a 2 minutos', +r.nb1367 === agora + 120000 && +r.t === agora + 120000, r);
T('A3 sem a linha "o ROBÔ ANEXOU"; sai a linha da B1367', !avisos().some(x => /o ROBÔ ANEXOU/.test(x)) && avisos().some(x => /SEM o status do banco.*1ª de 2, B1367/.test(x)), avisos().slice(-3));
T('A4 nenhuma nota "o robô anexou" foi escrita na conversa', !notas.some(x => /anexou o documento/.test(x)), notas.slice(-2));
T('A5 conta b1367_tela e não conta doc_robo_ok', cnt('b1367_tela') === 1 && cnt('doc_robo_ok') === ok0, { t: cnt('b1367_tela'), o: cnt('doc_robo_ok') });
T('A6 antes dos 2 minutos a ordem fica fora da lista do robô; depois entra', TEM && W.cedo1367(r, agora) === true && W.cedo1367(r, agora + 119000) === true && W.cedo1367(r, agora + 120001) === false && W.cedo1367(item(), agora) === false, r);
T('A7 os arquivos do cliente continuam no item', Array.isArray(r.arqs) && r.arqs.length === 2 && !r.rbD, r);
const oid1 = r.oid;
// A8) a varredura não derruba a ordem enquanto ela espera nem logo depois
agora += 5 * 60000; viva(agora - 30000); await W.docVarre(env); r = await um();
T('A8 5 minutos depois (3 de fila) a varredura mantém a ordem (rb 1, mesmo identificador)', r.rb === 1 && r.oid === oid1, r);
// I) resposta atrasada da ordem VELHA → ignorada
await W.docRes(env, [{ id: Q + '_abc', r: 'ok', d: ANEXOU }]); r = await um();
T('I1 resposta da ordem velha depois da volta → ignorada (rb 1, identificador novo)', r.rb === 1 && r.oid === oid1, r);
// B) 2ª resposta suspeita → 2ª volta
await W.docRes(env, [{ id: oid1, r: 'ok', d: JA_SEM }]); r = await um();
T('B1 2ª resposta sem status → 2ª volta (rb 1, outro identificador)', r.rb === 1 && +r.n1367 === 2 && r.oid !== oid1 && +r.nb1367 === agora + 120000 && cnt('b1367_tela') === 2, r);
const oid2 = r.oid;
// C) 3ª resposta suspeita → vale como antes, com linha para o engenheiro
agora += 3 * 60000; viva(agora - 30000); const e0 = erros().length;
await W.docRes(env, [{ id: oid2, r: 'ok', d: JA_SEM }]); r = await um();
T('C1 3ª resposta sem status → aceita como antes (rb 2)', r.rb === 2 && +r.n1367 === 2 && /já estava/.test(String(r.rbD)), r);
T('C2 fica a linha para o engenheiro e conta b1367_fim', erros().length === e0 + 1 && erros().some(x => /B1367 PENDENTE para o engenheiro/.test(x)) && cnt('b1367_fim') === 1, { e: erros().slice(-1), c: cnt('b1367_fim') });
// D) a volta deu certo: o robô anexou na 2ª vez
poe([item()]); await W.docRes(env, [{ id: Q + '_abc', r: 'ok', d: JA_SEM }]); r = await um(); const oidD = r.oid; agora += 3 * 60000; viva(agora - 30000);
await W.docRes(env, [{ id: oidD, r: 'ok', d: ANEXOU }]); r = await um();
T('D1 na volta o robô anexou → rb 2, como sempre', r.rb === 2 && /anexado no Quali/.test(String(r.rbD)) && avisos().some(x => /o ROBÔ ANEXOU \(anexado no Quali/.test(x)), r);
// E) "já estava" COM o status do banco → como antes
poe([item()]); const t0 = cnt('b1367_tela'); await W.docRes(env, [{ id: Q + '_abc', r: 'ok', d: JA_COM }]); r = await um();
T('E1 "já estava" COM o status do banco → rb 2 na hora, sem volta', r.rb === 2 && !r.n1367 && cnt('b1367_tela') === t0, r);
// F) "anexado" → como antes
poe([item()]); await W.docRes(env, [{ id: Q + '_abc', r: 'ok', d: ANEXOU }]); r = await um();
T('F1 "anexado no Quali" → rb 2 na hora, sem volta', r.rb === 2 && !r.n1367 && cnt('b1367_tela') === t0, r);
// G) banco não aceitou o documento que já estava → continua no caminho de sempre (rb 5)
poe([item()]); await W.docRes(env, [{ id: Q + '_abc', r: 'ok', d: JA_RUIM }]); r = await um();
T('G1 "já estava" + documento recusado pelo banco → rb 5, como antes', r.rb === 5 && !r.n1367, r);
// H) C6: a regra não entra
poe([Object.assign(item({ oid: C + '_abc' }), { id: C, num: C, banco: 'C6' })]); await W.docRes(env, [{ id: C + '_abc', r: 'ok', d: 'o documento já estava no C6 (DOC IDENTIFICACAO) — não troquei' }]); r = await um(C);
T('H1 C6 com "já estava" sem status → como antes (rb 2), sem volta', r.rb === 2 && !r.n1367 && cnt('b1367_tela') === t0, r);
// J) erro do robô continua erro
poe([item()]); await W.docRes(env, [{ id: Q + '_abc', r: 'erro', d: 'a tela aberta não é a do contrato ' + Q + ' — não mexi' }]); r = await um();
T('J1 erro do robô → rb 3, como antes', r.rb === 3 && !r.n1367, r);
// K) chave desligada → como antes (e mostra o defeito)
env.B1367 = '0'; poe([item()]); await W.docRes(env, [{ id: Q + '_abc', r: 'ok', d: JA_SEM }]); r = await um();
T('K1 B1367 = 0: "já estava" sem status vale como anexado (rb 2), sem volta', r.rb === 2 && !r.n1367 && cnt('b1367_tela') === t0, r); delete env.B1367;
console.log('teste_b1367: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
