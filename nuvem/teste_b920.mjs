// Teste SEM ENVIO do B920 (plantão do engenheiro 24/12, falha 4124): resposta de erro do robô que chega DEPOIS de a nuvem
// ter fechado o item porque a esteira do C6 já passou do documento (rb 6) não reabre o item nem vira aviso. Dados falsos.
// uso: node --no-warnings nuvem/teste_b920.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b920_teste_' + process.pid + '.mjs', SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { docVarre, docRes, docLe, kvPut1438 };\n'); const W = await import('/tmp/worker_b920_teste_' + process.pid + '.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const RealDate = Date; const base = new RealDate('2026-12-24T10:00:00-03:00').getTime(); let agora = base; globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
const notas = []; globalThis.fetch = async (u, o) => { if (o && o.method === 'POST') notas.push(String(o.body || '')); return new Response(JSON.stringify({ data: [] }), { status: 200 }); };
const mem = {}; const env = { ZR_API_KEY: 'k', NC_TOKEN: 'n', DOC_ROBO_C6: '1', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } };
const poe = L => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), agora + 864e5);
const viva = t => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('batida_viva', ?, ?)").run(String(t), agora + 864e5);
const esteira = async (ativ, form, tl) => W.kvPut1438(env, 'c6_esteira', JSON.stringify({ t: agora, tl: tl ?? agora, p: { '980000001': { s: 'PEN', a: ativ, f: form || '' } } }));
const N = '980000001'; const item = o => Object.assign({ id: N, num: N, banco: 'C6', canal: 'Zap', ref: '5541900000001', conv: 'a'.repeat(24), nome: 'Maria', t: agora - 60000, t0: agora - 60000, n: 0, rb: 1, oid: N + '_abc', ens: 0, arqs: [{ u: 'https://s3.zapresponder.com.br/x.pdf', mime: 'application/pdf', c: 'zr' }, { u: 'https://s3.zapresponder.com.br/x.pdf', mime: 'application/pdf', c: 'zr' }] }, o);
const um = async () => (await W.docLe(env)).find(x => x.num === N) || {};
viva(agora - 30000);
const ERRO = 'abri a proposta ' + N + ' 2 vezes em 1 h sem terminar (o C6 pode ter travado o registro na outra abertura) — parei e pausei 1 h para não ficar em laço (17.64)';
const avisos = () => JSON.parse(mem['log:aviso'] || '[]').map(String);
const falhas = () => { try { return db.prepare('SELECT linha FROM falhas').all().map(x => String(x.linha)); } catch (e) { return []; } };
const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return +((r && r.n) || 0); } catch (e) { return -1; } };
viva(agora - 30000);
T('0.1 o código tem a chave B920 antes do erro comum', (() => { const a = SRC.indexOf("else if (it.rb === 6 && String(env.B920 || '1') !== '0')"), b = SRC.indexOf("else { it.rb = 3; it.rbD = d || 'erro sem motivo';"); return a > 0 && b > a && b - a < 1400; })());

// A) o caso da falha 4124: ordem ao robô, a esteira passa do documento (rb 6), a resposta de erro chega 40 min depois
poe([item({ rb: 3, rbD: 'o robô não fez em 8 min (aba do C6 Autorizador deslogada ou parada)', tRb: agora - 9 * 60000 })]);
await esteira('ANALISE CREDITO', 'CONCLUÍDO'); await W.docVarre(env); let r = await um();
T('A0 a esteira já passou do documento → a nuvem fecha sem aviso (rb 6)', r.rb === 6 && /na esteira do C6/.test(String(r.rbD)), r);
const rbD6 = r.rbD; const f0 = falhas().length; agora += 41 * 60000; viva(agora - 30000);
await W.docRes(env, [{ id: N + '_abc', r: 'erro', d: ERRO }]); r = await um();
T('A1 a resposta de erro atrasada NÃO reabre o item (continua rb 6, com o motivo da esteira)', r.rb === 6 && r.rbD === rbD6, r);
T('A2 o texto do robô fica guardado no item (rbTarde)', /2 vezes em 1 h/.test(String(r.rbTarde)) && +r.tTarde === agora, r);
T('A3 sem "o robô NÃO conseguiu anexar" no registro; sai a linha da B920', !avisos().some(x => /NÃO conseguiu anexar/.test(x)) && avisos().some(x => /chegou tarde a resposta do robô.*\(B920\)/.test(x)), avisos().slice(-3));
T('A4 nenhuma falha nova gravada e o contador b920_tarde conta 1', falhas().length === f0 && !falhas().some(x => /B920|NÃO conseguiu anexar/.test(x)) && cnt('b920_tarde') === 1, { f: falhas(), c: cnt('b920_tarde') });
T('A5 o arquivo do cliente continua guardado e o aviso não foi contado', Array.isArray(r.arqs) && r.arqs.length === 2 && !(+r.n > 0), r);
// B) a nuvem continua olhando a esteira: o C6 volta a pedir → ordem NOVA, com outro identificador
await esteira('DOCUMENTOS PENDENTES', 'PENDENTE DOCUMENTOS'); agora += 11 * 60000; viva(agora - 30000); await W.docVarre(env); r = await um();
T('B1 C6 voltou a pedir o documento → ordem nova ao robô (rb 1, identificador novo)', r.rb === 1 && r.oid !== N + '_abc', r);
const oidNovo = r.oid;
// C) erro na ordem NOVA (item fora de rb 6) continua sendo erro, como antes
await W.docRes(env, [{ id: oidNovo, r: 'erro', d: ERRO }]); r = await um();
T('C1 erro do robô com o item aberto (rb 1) → rb 3 e a linha de sempre', r.rb === 3 && avisos().some(x => /o robô NÃO conseguiu anexar/.test(x)), r);
// D) resposta atrasada da ordem VELHA depois da ordem nova: não acha o item pelo identificador → nada muda
poe([item({ rb: 1, oid: N + '_novo' })]); await W.docRes(env, [{ id: N + '_abc', r: 'erro', d: ERRO }]); r = await um();
T('D1 identificador velho com ordem nova no item → ignorado (rb 1)', r.rb === 1 && r.oid === N + '_novo', r);
// E) em rb 6, resposta "anexou" continua valendo (o robô anexou mesmo)
poe([item({ rb: 6, t6: agora, rbD: 'na esteira do C6: AND · ANALISE CREDITO · CONCLUÍDO' })]);
await W.docRes(env, [{ id: N + '_abc', r: 'ok', d: 'anexado no C6 (DOC IDENTIFICACAO) e clicado em Aprova na proposta ' + N }]); r = await um();
T('E1 rb 6 + "anexado" → o robô anexou (rb 2), como antes', r.rb === 2, r);
// F) em rb 6, "não é documento pendente" continua em rb 6 (B804), sem passar pela B920
poe([item({ rb: 6, t6: agora - 60000, rbD: 'x' })]); const c0 = cnt('b920_tarde');
await W.docRes(env, [{ id: N + '_abc', r: 'ok', d: 'a atividade da proposta ' + N + ' é "ANALISE CREDITO" (não é documento pendente) — não mexi' }]); r = await um();
T('F1 rb 6 + "não é documento pendente" → rb 6 pela B804, sem contar na B920', r.rb === 6 && cnt('b920_tarde') === c0 && !r.rbTarde, r);
// G) chave desligada: volta ao que era (e mostra o defeito)
env.B920 = '0'; poe([item({ rb: 6, t6: agora, rbD: 'na esteira do C6: AND · ANALISE CREDITO · CONCLUÍDO' })]); const c1 = cnt('b920_tarde');
await W.docRes(env, [{ id: N + '_abc', r: 'erro', d: ERRO }]); r = await um();
T('G1 B920 = 0: a resposta atrasada reabre o item como erro (rb 3)', r.rb === 3 && /2 vezes em 1 h/.test(String(r.rbD)) && cnt('b920_tarde') === c1, r); delete env.B920;
// H) outro banco: o Quali não usa rb 6; erro continua erro
poe([Object.assign(item({ rb: 1 }), { banco: 'Quali', num: N, id: N })]); await W.docRes(env, [{ id: N + '_abc', r: 'erro', d: 'a tela aberta não é a do contrato — não mexi' }]); r = await um();
T('H1 Quali com a ordem aberta: erro do robô continua rb 3', r.rb === 3, r);
console.log('teste_b920: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
