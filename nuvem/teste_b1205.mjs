// B1205: "até amanhã" não é "vou assinar depois"; resposta sem hora não vira 9h. SEM ENVIO; dados inventados. uso: TZ=UTC node --no-warnings nuvem/teste_b1205.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs';
const src = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const pega = (a, b) => { const i = src.indexOf(a); if (i < 0) throw new Error('sumiu: ' + a); return src.slice(i, src.indexOf(b, i + a.length)); };
let AG = Date.UTC(2026, 11, 29, 10, 38, 20); const DR = Date; class DF extends DR { constructor(...a) { if (a.length) super(...a); else super(AG); } static now() { return AG; } }
const cont = [], logs = []; const base = { Date: DF, cntMais: async (e, k) => { cont.push(k); }, f2Log: async (e, p, l) => { logs.push(l); }, f2Poe: async () => {}, nvNota: async () => {}, f2FuDep: () => true, f2Vg: () => 3600000, f2HoraDe: t => new DR(t - 3 * 3600000).getUTCHours(), hm2: t => new DR(t - 3 * 3600000).toISOString().slice(11, 16) };
const cD = pega('const F2_DEPOIS = ', 'const F2_TLEMB') + pega('const dia1047', '/* B1205') + pega('const ATE1205', '\n/* ');
const dep = new Function(...Object.keys(base), cD + '\n; return f2DepoisResposta;')(...Object.values(base));
async function falas(L, env = {}) { AG = DR.UTC(2026, 11, 29, 10, 38, 20); cont.length = 0; const P = { fone: '5511900000000', sid: 's', st: 'vig' }, saiu = [], r = []; for (const x of L) { AG += 8000; r.push(await dep(env, P, x, { manda: async t => saiu.push(t) })); } return { r, saiu, comb: P.comb, c: [...cont] }; }
let x = await falas(['Até amanhã', 'Consegue']); T('A1 caso real: nada sai, vai para o atendimento', !x.saiu.length && !x.comb && x.r.every(v => v === false) && x.c.includes('b1205_ate'), x);
x = await falas(['Até amanhã', 'Consegue'], { B1205: '0' }); T('A2 desligada: o defeito aparece', x.saiu.length === 2 && x.comb.t, x);
x = await falas(['Só amanhã', 'Consegue']); T('A3 adiou e depois falou outra coisa: não vira 9h', x.saiu.length === 1 && !x.comb.t && x.r[1] === false, x);
x = await falas(['Só amanhã', 'ok']); T('A4 "ok" depois do pedido de hora: 9h, como antes', x.saiu.length === 2 && x.comb.t, x);
x = await falas(['amanhã eu assino', '10h']); T('A5 hora dita vale', x.saiu.length === 2 && base.hm2(x.comb.t) === '10:00', x);
x = await falas(['até amanhã eu assino']); T('A6 "até amanhã eu assino" continua adiamento', x.saiu.length === 1 && x.comb.pediu, x);
x = await falas(['mais tarde']); T('A7 mais tarde: como antes', x.saiu.length === 1 && x.comb.t, x);
x = await falas(['Obrigada, até amanhã 🙏']); T('A8 despedida: nada sai', !x.saiu.length && x.r[0] === false, x);
x = await falas(['até amanhã às 10h']); T('A9 até amanhã com hora: como antes', x.saiu.length === 1 && x.comb.t, x);
x = await falas(['Quanto fica a parcela']); T('A10 fala comum: não conta', x.r[0] === false && !x.c.length, x);
x = await falas(['Só amanhã', 'de manhã']); T('A11 "de manhã" sem hora: segue no combinado', x.saiu.length === 2 && x.comb.t, x);
x = await falas(['Só amanhã', 'pode ser qualquer horário']); T('A12 qualquer horário: 9h, como antes', x.saiu.length === 2, x);
console.log('teste_b1205: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
