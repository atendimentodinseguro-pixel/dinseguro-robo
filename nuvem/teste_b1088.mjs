// B1088 (falha 4751): passo futuro "Próximo, …: liberado → ENGENHEIRO: …" não é recado. Roda a recado952 de verdade, sem internet. uso: node nuvem/teste_b1088.mjs [worker]
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const i = s.indexOf('const REC952 = new Set();'), l = s.slice(i, s.indexOf('\n', i));
let c = 0, e = 0; const ok = (n, v) => { v ? c++ : e++; console.log((v ? 'ok   ' : 'ERRO ') + n); };
async function roda(tx, env0 = {}) { const L = []; const f = new Function('b952On', 'b967On', 'fone936', 'f2TxtMsg', 'um936', 'sa936', 'marca952', 'cntMais', 'log', l + '\nreturn recado952;')(() => true, () => true, x => x, m => m.tx, x => String(x).replace(/\s+/g, ' ').trim(), x => String(x).toUpperCase(), async () => 1, async () => 0, async (a, b, t) => L.push(t)); const n = await f({ DB: {}, ...env0 }, '5511900005912', [{ autor: 'comentario', createdAt: new Date().toISOString(), tx }], Date.now()); return { n, L }; }
const A = '🧑‍💻 AGENTE NUVEM — SEM ENVIO: x.\n', P = 'liberado → ENGENHEIRO: averbação da proposta na segunda · bloqueado → desbloqueio padrão.';
ok('caso real (6570)', (await roda(A + 'Próximo, com a consulta de amanhã cedo: ' + P)).n === 0);
ok('Próximo (terça):', (await roda(A + 'Próximo (terça): ' + P)).n === 0);
ok('Próximo: segue como era', (await roda(A + 'Próximo: ' + P)).n === 0);
ok('recado em linha própria vale', (await roda(A + 'Próximo, amanhã: ver.\nENGENHEIRO: a nuvem repetiu a mensagem ao cliente')).n === 1);
ok('recado depois de Próximo, sem seta, vale', (await roda(A + 'Próximo, amanhã: ver. ENGENHEIRO: a nuvem repetiu a mensagem ao cliente')).n === 1);
ok('seta fora do Próximo vale', (await roda(A + 'Mandou 2 vezes → ENGENHEIRO: a nuvem repetiu a mensagem ao cliente')).n === 1);
ok('chave 0 volta ao de antes', (await roda(A + 'Próximo, com a consulta de amanhã cedo: ' + P, { B1088: '0' })).n === 1);
console.log(`teste_b1088: ${c} certos · ${e} errados`); process.exit(e ? 1 : 0);
