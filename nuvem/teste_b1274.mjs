// B1274 (engenheiro 29/12, falha 5791): refin do C6 reprovado com a portabilidade ainda aberta. SEM ENVIO; dados falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1274.mjs (WORKER=/pasta/worker.js)
import fs from 'node:fs';
const src = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8'); if (!src.includes('b1274_par')) { console.log('ERRO: sem a B1274'); console.log('teste_b1274: 0 · 1'); process.exit(1); }
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i || '').slice(0, 400)); } };
const pega = ini => { const i = src.indexOf(ini); return src.slice(i, src.indexOf('\nasync function ', i + 10)); };
const fns = src.match(/const CIP_DUP_RE = .*/)[0] + '\n' + pega('function ncLeEspera(') + '\n' + pega('async function trocaMorta(') + '\n' + pega('async function venc958(') + '\n' + pega('async function troca644(');
const ia = src.indexOf('async function portAcao('); const fAcao = src.slice(ia, src.indexOf('\nasync function ', ia + 10));
const ic = src.indexOf('const cpfOk ='); const cpfOkL = src.slice(ic, src.indexOf('\n', src.indexOf('return dv(9)', ic)));
const CPF = '11144477735', C = '0152000001';
async function roda({ job, props, obs = '', env = {}, falha, txt = C, sit = {} }) {
  const kv = { ['portjob:' + CPF]: JSON.stringify(job) }; const logs = [], cont = [];
  const D = { agora: () => Date.now(), jobLe: async c => JSON.parse(kv['portjob:' + c] || 'null'), jobPoe: async j => { kv['portjob:' + j.cpf] = JSON.stringify(j); } };
  const deps = { hm2: () => '18:00', ext947Sit: async (e, c, ns) => Object.fromEntries(ns.map(n => [n, sit[n] || 'viva'])), ext947Nota: async () => {}, log: async () => {}, so2: x => String(x || '').replace(/\D/g, ''), kvGet1438: async () => '', ncCpfPorFone: async () => '', f13: x => x, nvConv: async () => null, zrSidDe: () => '', f2Poe: async () => {}, f2Log: async (e, p, t) => logs.push(t), portDeps: () => D, f2ExtratoVe: async () => null, extCache807: async () => null, zrEnvia: async () => ({ ok: true }), f2PedeExtrato: async () => true, EXTRATO_TXT: '', cntMais: async (e, k) => { cont.push(k); }, portTextoExtrato: () => '', portPrevia: async () => ({}),
    ncReq2: async (e, m, u) => { if (falha) throw new Error('HTTP 429'); if (/observations/.test(u)) return { data: [{ text: obs }] }; return { data: props }; } };
  const f = new Function(...Object.keys(deps), cpfOkL + '\n' + fAcao + '\n' + fns + '\n; return troca644;')(...Object.values(deps));
  const E = Object.assign({ DB: { prepare: sql => { let a = []; const q = { bind: (...x) => { a = x; return q; }, first: async () => (/^SELECT v/.test(sql) && kv[a[0]] ? { v: kv[a[0]] } : null), run: async () => ({}) }; return q; } } }, env);
  const r = await f(E, { fone: '5511900000000', cpf: CPF, nome: 'Teste' }, '5511900000000', txt, 'pedido TROCA do agente');
  return { r, job: JSON.parse(kv['portjob:' + CPF]), logs, cont };
}
const J = (o = {}) => Object.assign({ cpf: CPF, estado: 'enviado', fone: '5511900000000', so: [C], tEnviou: 5, enviados: 1, textos: ['velho'], ops: [{ banco: 'C6', propostas: ['901', '902'], contratos: [C], link: 'http://velho' }] }, o);
const q = (n, st, prod, ext) => ({ id: +n || n, stage: st === 'REPROVADA' ? 'canceled' : st === 'PENDENTE' ? 'awaiting_formalization' : 'in_progress', proposal: { product: { id: prod } }, bank_reference: { proposal_number: n, bank_status: st, external_number: ext } });
const REF = q('902', 'REPROVADA', 9), PV = q('901', 'PENDENTE', 10), LV = C + ' LINK VENCIDO', S = { 902: 'morta' };
const nova = r => !r.r.ok && !r.r.ja && /refin desta troca \(nº 902\).*portabilidade dela \(nº 901\)/.test(r.r.motivo) && r.job.estado === 'enviado' && r.cont.includes('b1274_par'), fora = r => !r.cont.includes('b1274_par');
let x = await roda({ job: J(), props: [REF, PV] }); T('caso real, TROCA: explica e não refaz', nova(x), x);
x = await roda({ job: J(), props: [REF, PV], txt: LV, sit: S }); T('caso real, LINK VENCIDO: explica e não refaz', nova(x), x);
x = await roda({ job: J(), props: [REF, PV], env: { B1274: '0' } }); T('desligada, TROCA: como antes', x.r.ja && fora(x), x);
x = await roda({ job: J(), props: [REF, PV], txt: LV, sit: S, env: { B1274: '0' } }); T('desligada, LINK VENCIDO: como antes', /o link é o mesmo/.test(x.r.motivo) && fora(x), x);
x = await roda({ job: J(), props: [REF, q('901', 'REPROVADA', 10)] }); T('as duas caíram: refaz', x.r.ok && !x.r.ja && x.job.estado === 'extrato' && fora(x), x);
x = await roda({ job: J(), props: [REF, q('901', 'REPROVADA', 10)], txt: LV, sit: { 901: 'morta', 902: 'morta' } }); T('as duas caíram, LINK VENCIDO: refaz', x.r.ok && x.job.estado === 'extrato', x);
x = await roda({ job: J(), props: [q('902', 'PENDENTE', 9), PV] }); T('as duas vivas: como antes', x.r.ja && fora(x), x);
x = await roda({ job: J(), props: [q('902', 'PENDENTE', 9), PV], txt: LV }); T('as duas vivas, LINK VENCIDO: mesmo link', /o link é o mesmo/.test(x.r.motivo) && fora(x), x);
x = await roda({ job: J(), props: [q('902', 'PENDENTE', 9), q('901', 'REPROVADA', 10)] }); T('só a portabilidade caiu: como antes', x.r.ja && fora(x), x);
x = await roda({ job: J(), props: [REF, q('901', 'ANDAMENTO', 10)] }); T('portabilidade já assinada: como antes', x.r.ja && fora(x), x);
x = await roda({ job: J({ ops: [{ banco: 'QUALIBANK', propostas: ['901', '902'], contratos: [C], link: 'http://v' }] }), props: [REF, PV] }); T('outro banco: como antes', x.r.ja && fora(x), x);
x = await roda({ job: J(), props: [REF, PV], falha: 1 }); T('New Corban sem resposta: não refaz', x.job.estado === 'enviado' && fora(x), x);
console.log('teste_b1274: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
