// Teste SEM ENVIO da B1284 (engenheiro 29/12, falhas 5679 e 5822): proposta com 'não anexar' na nota não chama mais o agente. Dados inventados.
// uso: node --no-warnings nuvem/teste_b1284.mjs  (W8SRC=outra cópia)
import fs from 'node:fs'; const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const pega = (a, b) => { const i = src.indexOf(a), f = src.indexOf(b, i + a.length); if (i < 0 || f < 0) throw new Error('sem ' + a); return src.slice(i, f); };
const N933 = pega('/* B933 (25/12', '/* B1263 (engenheiro'), AUTO = pega('async function docAutoTenta(', "/* fase 'documento' vista na evolução");
const EVO = pega('async function docAutoEvo(', '\n') + '\n', NB = '980000001', NC = '980000002', ag = Date.now(), CV = 'a'.repeat(24);
async function vai(notas, o = {}) { const S = { ag: 0, arq: 0, cnt: [], fila: [], aviso: 0 }, kv = new Map();
  const env = Object.assign({ DB: { prepare: q => ({ bind: (...a) => ({ first: async () => { if (o.cai) throw new Error('D1'); const x = kv.get(a[0]); return x && (a.length < 2 || x.exp > a[1]) ? { v: x.v } : null; }, run: async () => { kv.set(a[0], { v: a[1], exp: a[2] }); } }) }) } }, o.env || {});
  const ctx = { f2TxtMsg: m => m.tx, cntMais: async (e, k) => { S.cnt.push(k); }, log: async () => {}, docArqs: async () => { S.arq++; return { arqs: [{ u: 'x' }] }; }, semAce1103: async () => 0, escolhe932: async () => { S.ag++; return true; }, docAviso: async () => { S.aviso++; return 'rb'; }, docAutoTx: () => '', hm2: () => '', docQuerLe: async () => S.fila, docQuerPoe: async (e, L) => { S.fila = L; } };
  const F = new Function(...Object.keys(ctx), N933 + AUTO + EVO + '; return { le933, docAutoTenta, docAutoEvo };')(...Object.values(ctx));
  const cai = o.cai; o.cai = 0; await F.le933(env, notas.map((tx, i) => ({ autor: 'comentario', tx, createdAt: new Date(ag - (notas.length - i) * 60000).toISOString() }))); o.cai = cai;
  const it = Object.assign({ num: NB, banco: 'C6', canal: 'Zap', conv: CV, ref: '5511900000000' }, o.it || {}); S.r = await F[o.evo ? 'docAutoEvo' : 'docAutoTenta'](env, it, 0); return S; }
const P = '⛔ NUVEM: não anexar na ' + NB + ' nem na ' + NC + ' (108x, passa do fim da pensão)';
let r = await vai([P]); T('proibida: sai da fila, sem agente', r.r === 'semace' && !r.ag && !r.arq && r.cnt.includes('b1284_proibida'), r);
r = await vai([P], { it: { num: NC } }); T('a segunda da mesma nota também', r.r === 'semace' && !r.ag, r);
r = await vai([P], { evo: 1 }); T('pela evolução: não entra na fila', r.r === 'semace' && !r.fila.length && !r.ag, r);
r = await vai(['"sim" NÃO é aceite. Não anexar na ' + NB + ' nem na ' + NC + ' e não falar delas com a cliente; não mandar link do C6 agora. NÃO fechar.']); T('texto real das notas da tarde', r.r === 'semace' && !r.ag, r);
r = await vai([P], { it: { num: 'QUA0000000001', banco: 'Quali' } }); T('outra proposta segue como antes', r.ag === 1, r);
r = await vai([]); T('sem nota: chama', r.ag === 1, r);
r = await vai([P, 'PODE ANEXAR na ' + NB]); T('liberada: chama', r.ag === 1, r);
r = await vai(['PODE ANEXAR na ' + NB, P]); T('proibida de novo: segura', !r.ag, r);
for (const c of ['até ele mandar foto nova', 'antes da resposta do banco', 'agora', 'ainda', 'enquanto o banco analisa', 'hoje', 'sem o verso']) { r = await vai(['⛔ não anexar na ' + NB + ' ' + c]); T('com condição (' + c + '): chama como antes', r.ag === 1, r); }
r = await vai(['não anexar essas 2 fotos na ' + NB]); T('proíbe só as fotos: chama', r.ag === 1, r);
r = await vai([P], { it: { canal: 'Botmaker' } }); T('Botmaker: como antes', r.ag === 1, r);
r = await vai([P], { env: { B1284: '0' } }); T('B1284 = 0', r.ag === 1, r);
r = await vai([P], { env: { B933: '0' } }); T('B933 = 0', r.ag === 1, r);
r = await vai([P], { cai: 1 }); T('banco de dados fora: como antes', r.ag === 1, r);
console.log('teste_b1284: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
