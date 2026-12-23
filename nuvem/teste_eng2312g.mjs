// Engenheiro 23/12 (falha 3863): TROCA_MORTA — troca retida/reprovada com o job ainda 'enviado' é refeita. SEM ENVIO; dados falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_eng2312g.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i || '').slice(0, 400)); } };
const pega = ini => { const i = src.indexOf(ini); return src.slice(i, src.indexOf('\nasync function ', i + 10)); };
const fns = src.match(/const CIP_DUP_RE = .*/)[0] + '\n' + pega('function ncLeEspera(') + '\n' + pega('async function trocaMorta(') + '\n' + pega('async function troca644(');
const ia = src.indexOf('async function portAcao('); const fAcao = src.slice(ia, src.indexOf('\nasync function ', ia + 10));
const ic = src.indexOf('const cpfOk ='); const cpfOkL = src.slice(ic, src.indexOf('\n', src.indexOf('return dv(9)', ic)));
const CPF = '11144477735', C = '0152000001';
async function roda({ job, props, obs = '', env = {}, falha, txt = C }) {
  const kv = { ['portjob:' + CPF]: JSON.stringify(job) }; const logs = [];
  const D = { agora: () => Date.now(), jobLe: async c => JSON.parse(kv['portjob:' + c] || 'null'), jobPoe: async j => { kv['portjob:' + j.cpf] = JSON.stringify(j); } };
  const deps = { so2: x => String(x || '').replace(/\D/g, ''), kvGet1438: async () => '', ncCpfPorFone: async () => '', f13: x => x, nvConv: async () => null, zrSidDe: () => '', f2Poe: async () => {}, f2Log: async (e, p, t) => logs.push(t), portDeps: () => D, f2ExtratoVe: async () => null, extCache807: async () => null, zrEnvia: async () => ({ ok: true }), f2PedeExtrato: async () => true, EXTRATO_TXT: '', cntMais: async () => {}, portTextoExtrato: () => '', portPrevia: async () => ({}),
    ncReq2: async (e, m, u) => { if (falha) throw new Error('HTTP 429'); if (/observations/.test(u)) return { data: [{ text: obs }] }; return { data: props }; } };
  const f = new Function(...Object.keys(deps), cpfOkL + '\n' + fAcao + '\n' + fns + '\n; return troca644;')(...Object.values(deps));
  const E = Object.assign({ DB: { prepare: sql => { let a = []; const q = { bind: (...x) => { a = x; return q; }, first: async () => (/^SELECT v/.test(sql) && kv[a[0]] ? { v: kv[a[0]] } : null), run: async () => ({}) }; return q; } } }, env);
  const r = await f(E, { fone: '5511900000000', cpf: CPF, nome: 'Teste' }, '5511900000000', txt, 'pedido TROCA do agente');
  return { r, job: JSON.parse(kv['portjob:' + CPF]), logs };
}
const J = (o = {}) => Object.assign({ cpf: CPF, estado: 'enviado', fone: '5511900000000', so: [C], tEnviou: 5, enviados: 1, textos: ['velho'], ops: [{ banco: 'C6', propostas: ['901', '902'], contratos: [C], link: 'http://velho' }] }, o);
const p = (n, st, prod, id = +n) => ({ id, stage: st === 'REPROVADA' ? 'canceled' : 'in_progress', proposal: { product: { id: prod } }, bank_reference: { proposal_number: n, bank_status: st } });
const mortas = [p('901', 'REPROVADA', 10), p('902', 'REPROVADA', 9)]; const RET = 'Status Atual: Contrato Retido Motivo: 001 - RETENÇÃO DO CLIENTE';
let x = await roda({ job: J(), props: mortas, obs: RET });
T('retida → refaz', x.r.ok && !x.r.ja && x.job.estado === 'extrato' && x.job.so[0] === C, x);
T('job novo: sem link nem envio velhos', !x.job.ops && !x.job.tEnviou && !x.job.enviados && !x.job.textos, x.job);
T('retida: C6 continua podendo', !x.job.foraC6 && !x.job.semC6, x.job);
x = await roda({ job: J(), props: mortas, obs: 'Portabilidade não localizada no CTC' }); T('reprovada pelo C6 → refaz fora do C6', x.r.ok && x.job.foraC6 === 1 && x.job.semC6 === 1, x);
x = await roda({ job: J(), props: mortas, obs: 'Portabilidade já finalizada' }); T('já portado → não refaz e avisa', !x.r.ok && /já foi levado/.test(x.r.motivo) && x.job.estado === 'enviado', x);
x = await roda({ job: J(), props: [mortas[0], p('902', 'ANDAMENTO', 9)], obs: RET }); T('uma ainda viva → não refaz', x.r.ja === 1 && x.job.estado === 'enviado', x);
x = await roda({ job: J(), props: [mortas[0]], obs: RET }); T('proposta não achada → não refaz', x.r.ja === 1 && x.job.estado === 'enviado', x);
x = await roda({ job: J(), props: [...mortas, p('950', 'PENDENTE', 10)], obs: RET }); T('outra troca viva fora do job → não refaz e avisa', !x.r.ok && /outra troca/.test(x.r.motivo) && x.job.estado === 'enviado', x);
x = await roda({ job: J(), props: [...mortas, p('960', 'PENDENTE', 1)], obs: RET }); T('empréstimo novo vivo não segura a troca', x.r.ok && x.job.estado === 'extrato', x);
x = await roda({ job: J({ ops: [...J().ops, { banco: 'FACTA', propostas: ['970'], contratos: ['777777'], link: 'http://vivo' }] }), props: [...mortas, p('970', 'ANDAMENTO', 10)], obs: RET }); T('outra troca do próprio job, viva, fica guardada', x.r.ok && x.job.estado === 'extrato' && x.job.opsAnt.length === 1 && x.job.opsAnt[0].propostas[0] === '970', x);
x = await roda({ job: J({ ops: [{ banco: 'FACTA', propostas: ['901'], contratos: [C], link: 'l' }] }), props: [mortas[0]], obs: 'recusada' }); T('FACTA reprovou sem retenção → não repete o banco, avisa', !x.r.ok && /outro banco/.test(x.r.motivo), x);
x = await roda({ job: J(), props: mortas, obs: RET, falha: 1 }); T('leitura falhou → não refaz e avisa', !x.r.ok && /não consegui conferir/.test(x.r.motivo) && x.job.estado === 'enviado', x);
for (const e of ['extrato', 'digitando', 'digitado', 'link', 'pede_conta']) { x = await roda({ job: J({ estado: e }), props: mortas, obs: RET }); T('job ' + e + ' não é mexido', x.r.ja === 1 && x.job.estado === e, x); }
x = await roda({ job: J(), props: mortas, obs: RET, env: { TROCA_MORTA: '0' } }); T('TROCA_MORTA = 0 → como antes', x.r.ja === 1 && x.job.estado === 'enviado', x);
x = await roda({ job: J(), props: mortas, obs: 'Solicitação não aprovada: VS - Não é permitida a abertura de nova autorização pois já existe um processo de portabilidade em andamento para este contrato' }); T('outro processo aberto no INSS → não refaz e avisa', !x.r.ok && /outro processo/.test(x.r.motivo) && x.job.estado === 'enviado', x);
x = await roda({ job: J(), props: [...mortas, p('951', 'PENDENTE FORMALIZACAO', 3)], obs: RET }); T('troca viva na FACTA (produto 3) segura', !x.r.ok && /outra troca/.test(x.r.motivo), x);
console.log(`ENG2312G: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
