// B1206: documento que o robô já anexou sai da fila automática. SEM ENVIO; dados inventados. uso: TZ=UTC node --no-warnings nuvem/teste_b1206.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs';
const src = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const pega = (a, b) => { const i = src.indexOf(a); if (i < 0) throw new Error('sumiu: ' + a); return src.slice(i, src.indexOf(b, i + a.length)); };
let AG = Date.UTC(2026, 11, 29, 10, 38, 20); const DR = Date; class DF extends DR { constructor(...a) { if (a.length) super(...a); else super(AG); } static now() { return AG; } }
const cont = [], logs = []; const base = { Date: DF, cntMais: async (e, k) => { cont.push(k); }, f2Log: async (e, p, l) => { logs.push(l); }, f2Poe: async () => {}, nvNota: async () => {}, f2FuDep: () => true, f2Vg: () => 3600000, f2HoraDe: t => new DR(t - 3 * 3600000).getUTCHours(), hm2: t => new DR(t - 3 * 3600000).toISOString().slice(11, 16) };
const sai = new Function(pega('function docQuerSai890(', '\nasync function docQuerVarre(') + '; return docQuerSai890;')(); const h = 3600000, it = { num: 'QUA1', banco: 'Quali', t: AG - 10 * h }, p = o => [Object.assign({ num: 'QUA1', banco: 'Quali', t: it.t - 119000, t0: it.t - 119000, rb: 2, tRb: it.t + 276000, escolha: ['a'] }, o)];
T('B1 caso real: anexado depois de entrar na fila → sai', sai(p(), it) === true); T('B2 desligada: fica', sai(p(), it, true) === false);
T('B3 o banco pediu de novo depois de anexado → fica', sai(p({ tRb: it.t - 1000 }), it) === false); T('B4 robô não anexou (rb 3) → fica', sai(p({ rb: 3 }), it) === false);
T('B5 outra proposta → fica', sai(p({ num: 'QUA2' }), it) === false); T('B6 sem tRb → fica', sai(p({ tRb: 0 }), it) === false); T('B7 regra antiga continua', sai(p({ t: it.t + 1, rb: 3 }), it, true) === true);
T('B8 a varredura passa a chave', /docQuerSai890\(P890, it, String\(\(env && env\.B1206\)/.test(src));
console.log('teste_b1206: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
