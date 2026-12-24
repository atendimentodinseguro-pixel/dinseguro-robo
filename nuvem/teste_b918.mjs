// Teste SEM ENVIO da B918 (engenheiro da nuvem 24/12, falha 4123). uso: node --no-warnings nuvem/teste_b918.mjs  (W8SRC=outra cópia). Dados inventados.
// O prazo ESCRITO no pedido "ROBO: digitar no Daycoval … em 72x" vai para a fila do robô (antes ia 108 fixo ou o prazo do pedido velho).
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const nomes = ['kvGet1438', 'kvPut1438', 'roboSemSinal', 'nvNota', 'f2Log', 'avisaNtfy', 'naoMexe', 'f2Pega', 'log', 'poeFila', 'chamaClaude', 'horaBR', 'fcFicha', 'nvConv', 'f2Poe', 'cntMais', 'f2MargMcMenor', 'dcyAtiva', 'f2Reficha'];
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {').replace(/\bconst f2Log =/, 'let f2Log =').replace(/\bconst horaBR =/, 'let horaBR =') + '\nexport { agFaz };\nexport function __stub(n, f) { switch (n) {' + nomes.map(n => `case '${n}': ${n} = f; break;`).join(' ') + '} }\n';
const tmp = '/tmp/worker_b918_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x).slice(0, 700) : ''); } };
globalThis.fetch = async () => new Response('{}', { status: 200 });
const F = '5531900000000', CV = '0123456789abcdef01234567'; let FILA, CNT, NOTAS, CHAMA, PED = null, SALVO;
W.__stub('kvGet1438', async () => null); W.__stub('kvPut1438', async () => {}); W.__stub('roboSemSinal', async () => 0); W.__stub('nvNota', async (e, P, t) => { NOTAS.push(t); }); W.__stub('f2Log', async () => {}); W.__stub('avisaNtfy', async () => true); W.__stub('horaBR', () => 12);
W.__stub('naoMexe', async () => false); W.__stub('log', async () => {}); W.__stub('poeFila', async (e, q, o) => { FILA.push([q, o]); }); W.__stub('chamaClaude', async (...a) => { CHAMA.push(a[5]); }); W.__stub('f2Pega', async () => PED); W.__stub('f2Poe', async (e, P) => { SALVO = P; }); W.__stub('cntMais', async (e, k) => { CNT.push(k); });
W.__stub('nvConv', async () => ({ _id: CV, chatId: F, sessionId: 's1', pushName: 'Teste' })); W.__stub('f2MargMcMenor', async () => null); W.__stub('dcyAtiva', async () => null); W.__stub('f2Reficha', async () => 'sem ficha');
W.__stub('fcFicha', async () => ({ nome: 'WILLIAN TESTE', nascimento: '23/01/1952', beneficio: '1234567890', especie: '32', idade: 74, margem: 400, contratos: [] }));
const roda = async (tx, ped, env) => { FILA = []; CNT = []; NOTAS = []; CHAMA = []; SALVO = null; PED = ped || null; const r = await W.agFaz(env || {}, F, CV, tx); const a = FILA.filter(x => x[0] === 'aceitos').map(x => x[1]); return { r, a: a[0], n: a.length, CHAMA, cnt: CNT, P: SALVO }; };
const pedido = (pr, extra) => 'ROBO: Willian Teste (CPF 11144477735): digitar no Daycoval os R$ 11.620,32 em ' + pr + 'x de R$ 308,23 que ele aceitou' + (extra || '');
const guardado = pr => ({ fone: F, fEnvio: F, sid: 's1', cpf: '11144477735', st: 'sim', marg: 400, lib: '13.000,00', parc: '308,23', prazo: pr, conv: CV, tent: ['C6'], banco: 'C6', esp: '32', idade: 74 });
let x = await roda(pedido(72)); T('A1 sem pedido guardado, 72x → fila com 72', x.r === 1 && x.n === 1 && +x.a.prazo === 72 && x.a.parcela === '308,23' && x.a.liberado === '11.620,32', x);
T('A2 a nota diz 72x, não 108x', x.a && /72x de R\$ 308,23/.test(x.a.porque) && !/108x/.test(x.a.porque), x.a && x.a.porque);
x = await roda(pedido(108)); T('A3 108x segue 108', +(x.a || {}).prazo === 108 && /108x/.test(x.a.porque), x);
x = await roda(pedido(72), null, { B918: '0' }); T('A4 B918 = 0 volta ao 108', +(x.a || {}).prazo === 108, x);
x = await roda(pedido(120)); T('A5 prazo fora do limite → 108', +(x.a || {}).prazo === 108, x);
x = await roda(pedido(72), guardado('108')); T('B1 pedido guardado em 108x, pedido novo em 72x → 72', x.r === 1 && +(x.a || {}).prazo === 72 && x.cnt.includes('b918_prazo') && /72x/.test(x.a.porque), x);
x = await roda(pedido(108), guardado('72')); T('B2 guardado 72x, pedido novo 108x → 108', +(x.a || {}).prazo === 108, x);
x = await roda('ROBO: Willian Teste (CPF 11144477735): digitar no Daycoval o que ele aceitou', guardado('72')); T('B3 sem prazo no texto → fica o do pedido guardado', +(x.a || {}).prazo === 72, x);
x = await roda(pedido(72), guardado('108'), { B918: '0' }); T('B4 B918 = 0 → o do pedido guardado', +(x.a || {}).prazo === 108, x);
console.log('teste_b918: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
