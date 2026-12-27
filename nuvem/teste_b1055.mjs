// Teste da B1055 e da B1056 (engenheiro 27/12, falhas 4662 e 4659). uso: node --no-warnings nuvem/teste_b1055.mjs (W8SRC=outra cópia). Código REAL da nuvem, dados inventados.
import fs from 'node:fs';
const AG = Date.UTC(2026, 11, 27, 15, 20, 0), DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AG); } static now() { return AG; } };
let S = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const troca = (a, b) => { if (S.split(a).length !== 2) throw new Error('ponto do teste não achado: ' + a.slice(0, 60)); S = S.replace(a, () => b); };
troca('export default {', 'const WORKER1055 = {'); troca('const R = await portSimula(D, job.cpf, Object.assign({ contratos: Math.max(1', 'const R = await globalThis.__sim(D, job.cpf, Object.assign({ contratos: Math.max(1'); troca('const P = await portPrevia(D, cpf, (job.foneP', 'const P = await globalThis.__previa(D, cpf, (job.foneP');
const arq = '/tmp/worker_b1055_' + process.pid + '.mjs'; fs.writeFileSync(arq, S + '\nexport { evoFase757, portAcao, portDigitaJob, portDeps };\n'); const W = await import(arq); fs.unlinkSync(arq);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } };
// B1055
const CONC = '215 - AGUARDA AVERBACAO - ASSINATURA DIGITAL OK - Retorno Dataprev: IF - BENEFICIO BLOQUEADO NA CONCESSAO | AUTORIZADO';
const dia = n => new DR(AG - n * 864e5).toISOString().slice(0, 10) + 'T00:00:00-03:00', ben = (id, n) => ({ id, benefit_dispatch_date: n == null ? null : dia(n) });
const fic = (L, id) => ({ customer: { benefits: L }, references: { benefit_id: id } }), fz = (d, tx = CONC, env = {}) => (W.evoFase757(env, tx, d) || [])[0];
T('ficha completa, benefício de 40 dias: dar a data', fz(fic([ben(7, 40)], 7)) === 'aprovado', fz(fic([ben(7, 40)], 7)));
T('ficha completa, 92 dias: desbloqueio', fz(fic([ben(7, 92)], 7)) === 'desbloqueio');
T('dois benefícios: vale o da proposta (antigo)', fz(fic([ben(7, 40), ben(8, 900)], 8)) === 'desbloqueio');
T('dois benefícios: vale o da proposta (novo)', fz(fic([ben(8, 900), ben(7, 40)], 7)) === 'aprovado');
T('dois benefícios sem número: não adivinha', fz(fic([ben(7, 40), ben(8, 900)])) === 'desbloqueio');
T('um benefício sem número: vale ele', fz(fic([ben(7, 40)])) === 'aprovado');
T('sem data: como era', fz(fic([ben(7, null)], 7)) === 'desbloqueio' && fz(null) === 'desbloqueio' && fz({}) === 'desbloqueio');
T('formato da lista continua valendo', fz({ benefit: ben(1, 40) }) === 'aprovado');
T('bloqueado pelo beneficiário, benefício novo: desbloqueio', fz(fic([ben(7, 40)], 7), '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO') === 'desbloqueio');
T('B1055 = 0: como era', fz(fic([ben(7, 40)], 7), CONC, { B1055: '0' }) === 'desbloqueio');
// B1056
const CPF = '11144477735', CT = '509000111', CT2 = '509000222';
const rec = c => [{ banco: 'QUALIBANK', contrato: c, motivo: 'A taxa mensal do refinanciamento esta acima da taxa maxima permitida' }, { banco: 'FACTA', contrato: c, motivo: 'Não foram encontradas tabelas para os dados informados.' }, { banco: 'C6', contrato: c, motivo: 'Taxa mínima do convênio (1,6000% a.m.) superior à taxa ponderada teto calculada (1,5310% a.m.)' }];
globalThis.__sim = async (D, cpf, o) => ({ ok: false, motivo: 'nenhum banco deu oferta', ofertas: [], contratos: o.so.map(c => ({ contrato: c })), recusas: o.so.flatMap(rec), avisos: [], _f: { contratos: o.so.map(c => ({ contrato: c })) } });
const mk = (j, x = {}) => { const M = { j: j && JSON.parse(JSON.stringify(j)), poe: 0 }; const D = Object.assign({ agora: () => AG, log: async () => {}, pedeExt: true, pedeExtH: 3, pede947: true, b1056: true, digita: true, jobLe: async () => M.j && JSON.parse(JSON.stringify(M.j)), jobPoe: async k => { M.poe++; M.j = JSON.parse(JSON.stringify(k)); } }, x); return { M, D }; };
const J = o => Object.assign({ cpf: CPF, fone: '5511900001056', estado: 'digitando', aceite: 'SIM', so: [CT], extratoOk: 1, tExtrato: AG }, o);
const dig = async (j, x) => { const { D } = mk(j, x); await W.portDigitaJob(D, j); return j; };
{ const j = await dig(J({ saldoReal: { [CT]: 2615.66 } })); T('saldo informado: não pede o extrato', j.estado === 'erro' && !j.b532, j); T('e o motivo é o de sem oferta', /nenhum banco deu oferta/.test(j.erro || ''), j.erro); T('as recusas dos bancos ficam guardadas', (j.recusas || []).length === 3); }
{ const j = await dig(J({ saldoReal: { ['0' + CT]: 2615.66 } })); T('zero à esquerda no número: é o mesmo contrato', !j.b532, j.b532); }
{ const j = await dig(J({})); T('sem saldo informado: pede como antes', j.estado === 'extrato' && !!j.b532 && j.extratoOk === 0); }
{ const j = await dig(J({ so: [CT, CT2], saldoReal: { [CT]: 2615.66 } })); T('um com saldo e outro sem: pede só pelo outro', !!j.b532 && j.b532.contratos.join() === CT2, j.b532); }
{ const j = await dig(J({ saldoReal: { [CT]: 0 } })); T('saldo zero não conta', !!j.b532); }
{ const j = await dig(J({ saldoReal: { [CT]: 2615.66 } }), { b1056: false }); T('B1056 = 0: pede como antes', !!j.b532); }
globalThis.__previa = async () => ({ ok: true, texto: 'prévia', troco: 113.43, contratos: [{ contrato: CT, troco: 113.43, bancos: {} }], avisos: [] });
const prev = async (est, x, durante) => { const { M, D } = mk(est ? J({ estado: est }) : null, x); if (durante) globalThis.__previa = async () => { M.j.estado = durante; return { ok: true, texto: 'prévia', troco: 1, contratos: [] }; }; const r = await W.portAcao(D, { acao: 'previa', cpf: CPF }); return { r, M }; };
for (const e of ['extrato', 'digitando', 'digitado', 'link', 'link_manual', 'enviado', 'pede_conta']) { const { r, M } = await prev(e); T('prévia com a troca em ' + e + ': responde e não grava', r.ok && r.texto === 'prévia' && !!r.andamento && M.j.estado === e && M.poe === 0, [r, M]); }
for (const e of [null, 'previa', 'erro', 'recusou']) { const { r, M } = await prev(e); T('prévia com a troca em ' + (e || 'nada') + ': grava como antes', r.ok && !r.andamento && M.j.estado === 'previa' && M.poe === 1, [r, M]); }
{ const { M } = await prev('extrato', { b1056: false }); T('B1056 = 0: grava por cima, como antes', M.j.estado === 'previa'); }
{ const { r, M } = await prev('previa', {}, 'extrato'); T('o cliente aceitou durante a prévia: o aceite fica', !!r.andamento && M.j.estado === 'extrato' && M.poe === 0, M); }
T('chaves ligadas no portDeps', W.portDeps({ DB: null }).b1056 === true && W.portDeps({ DB: null, B1056: '0' }).b1056 === false);
console.log(`teste_b1055: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
