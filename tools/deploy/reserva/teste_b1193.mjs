// B1193 — o par da troca conhecida não segura a troca reprovada (achado e código do plantão de 28/12 22h). SEM ENVIO; dados falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1193.mjs (WORKER=/pasta/worker.js)
import fs from 'node:fs';
const src = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8'); if (!src.includes('b1193_par')) { console.log('ERRO: sem a B1193'); console.log('teste_b1193: 0 · 1'); process.exit(1); }
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i || '').slice(0, 400)); } };
const pega = ini => { const i = src.indexOf(ini); return src.slice(i, src.indexOf('\nasync function ', i + 10)); };
const fns = src.match(/const CIP_DUP_RE = .*/)[0] + '\n' + pega('function ncLeEspera(') + '\n' + pega('async function trocaMorta(') + '\n' + pega('async function troca644(');
const ia = src.indexOf('async function portAcao('); const fAcao = src.slice(ia, src.indexOf('\nasync function ', ia + 10));
const ic = src.indexOf('const cpfOk ='); const cpfOkL = src.slice(ic, src.indexOf('\n', src.indexOf('return dv(9)', ic)));
const CPF = '11144477735', C = '0152000001';
async function roda({ job, props, obs = '', env = {}, falha, txt = C }) {
  const kv = { ['portjob:' + CPF]: JSON.stringify(job) }; const logs = [], cont = [];
  const D = { agora: () => Date.now(), jobLe: async c => JSON.parse(kv['portjob:' + c] || 'null'), jobPoe: async j => { kv['portjob:' + j.cpf] = JSON.stringify(j); } };
  const deps = { so2: x => String(x || '').replace(/\D/g, ''), kvGet1438: async () => '', ncCpfPorFone: async () => '', f13: x => x, nvConv: async () => null, zrSidDe: () => '', f2Poe: async () => {}, f2Log: async (e, p, t) => logs.push(t), portDeps: () => D, f2ExtratoVe: async () => null, extCache807: async () => null, zrEnvia: async () => ({ ok: true }), f2PedeExtrato: async () => true, EXTRATO_TXT: '', cntMais: async (e, k) => { cont.push(k); }, portTextoExtrato: () => '', portPrevia: async () => ({}),
    ncReq2: async (e, m, u) => { if (falha) throw new Error('HTTP 429'); if (/observations/.test(u)) return { data: [{ text: obs }] }; return { data: props }; } };
  const f = new Function(...Object.keys(deps), cpfOkL + '\n' + fAcao + '\n' + fns + '\n; return troca644;')(...Object.values(deps));
  const E = Object.assign({ DB: { prepare: sql => { let a = []; const q = { bind: (...x) => { a = x; return q; }, first: async () => (/^SELECT v/.test(sql) && kv[a[0]] ? { v: kv[a[0]] } : null), run: async () => ({}) }; return q; } } }, env);
  const r = await f(E, { fone: '5511900000000', cpf: CPF, nome: 'Teste' }, '5511900000000', txt, 'pedido TROCA do agente');
  return { r, job: JSON.parse(kv['portjob:' + CPF]), logs, cont };
}
const J = (o = {}) => Object.assign({ cpf: CPF, estado: 'enviado', fone: '5511900000000', so: [C], tEnviou: 5, enviados: 1, textos: ['velho'], ops: [{ banco: 'C6', propostas: ['901', '902'], contratos: [C], link: 'http://velho' }] }, o);
const q = (n, st, prod, ext) => ({ id: +n || n, stage: st === 'REPROVADA' ? 'canceled' : 'in_progress', proposal: { product: { id: prod } }, bank_reference: { proposal_number: n, bank_status: st, external_number: ext } });
const mortas = [q('901', 'REPROVADA', 10, 'e1'), q('902', 'REPROVADA', 9, 'e2')], RET = 'Motivo: 001 - RETENÇÃO DO CLIENTE';
const job = () => J({ opsAnt: [{ banco: 'QUALIBANK', propostas: ['QUA194'], contratos: ['0152000009'], link: 'http://pan' }] });
const PORT = q('QUA194', 'PENDENTE FORMALIZACAO', 10, 'x7'), PAR = q('QUA195', 'PENDENTE FORMALIZACAO', 9, 'x7');
const vai = r => r.r.ok && !r.r.ja && r.job.estado === 'extrato' && r.job.so[0] === C, para = r => !r.r.ok && /outra troca em andamento/.test(r.r.motivo) && r.job.estado === 'enviado';
let x = await roda({ job: job(), props: [...mortas, PORT, PAR], obs: RET }); T('caso real: o par do Quali não segura', vai(x) && x.cont.includes('b1193_par'), x); T('a troca viva fica guardada no job novo', (x.job.opsAnt || []).some(o => o.propostas.includes('QUA194')), x.job);
x = await roda({ job: job(), props: [...mortas, PORT, PAR], obs: RET, env: { B1193: '0' } }); T('desligada: segura como antes', para(x), x);
x = await roda({ job: job(), props: [...mortas, PORT, PAR, q('777', 'ANDAMENTO', 10, 'z1')], obs: RET }); T('outra troca de verdade segura', para(x) && /777/.test(x.r.motivo) && !x.cont.includes('b1193_par'), x);
x = await roda({ job: job(), props: [...mortas, q('QUA194', 'PENDENTE', 10, ''), q('QUA195', 'PENDENTE', 9, '')], obs: RET }); T('sem external_number: segura', para(x), x);
x = await roda({ job: job(), props: [...mortas, PAR], obs: RET }); T('a conhecida não veio na lista: segura', para(x), x);
x = await roda({ job: job(), props: [mortas[0], q('902', 'ANDAMENTO', 9, 'e2'), PORT, PAR], obs: RET }); T('a troca pedida ainda viva: não refaz', x.r.ja && x.job.estado === 'enviado', x);
x = await roda({ job: J(), props: [...mortas, q('903', 'ANDAMENTO', 9, 'e1')], obs: RET }); T('viva com o mesmo external_number da MORTA: segura', para(x), x);
x = await roda({ job: job(), props: [...mortas, PORT], obs: RET }); T('só a conhecida viva: refaz, sem contar', vai(x) && !x.cont.includes('b1193_par'), x);
x = await roda({ job: job(), props: [...mortas, PORT, PAR], obs: RET, falha: 1 }); T('New Corban sem resposta: não refaz às cegas', x.job.estado === 'enviado', x);
console.log('teste_b1193: ' + ok + ' · ' + er); process.exit(er ? 1 : 0);
