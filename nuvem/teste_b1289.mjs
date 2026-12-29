// Teste SEM ENVIO da B1289 (engenheiro 29/12, falhas 5826, 5752 e 5775). Código REAL da nuvem, dados inventados. uso: node --no-warnings nuvem/teste_b1289.mjs (W8SRC=outra cópia)
import fs from 'node:fs';
const AG = Date.UTC(2026, 11, 29, 23, 30, 0), DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AG); } static now() { return AG; } };
const S = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const W1289 = {');
const arq = '/tmp/worker_b1289_' + process.pid + '.mjs'; fs.writeFileSync(arq, S + '\nexport { portAcao, portPrevia, portDeps, agPort };\n'); const W = await import(arq); fs.unlinkSync(arq);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const CPF = '11144477735', NB1 = '1989798699', NB2 = '1290254440', FO = '5511900001289';
const ct = (n, parcela) => ({ contrato: n, banco: '041', bancoNome: 'Banrisul', parcela, pagas: 40, total: 84, restantes: 44, taxa: 1.7, valor: parcela * 40, quitacao: parcela * 30 });
const FICHA = () => ({ beneficio: NB1, nome: 'JOSE TESTE', nascimento: '16/01/1964', especie: '21', renda: 1621, margem: -50, extr: { disp: -50 }, conta: { completa: 1, banco: '104' }, contratos: [ct('A1', 300)], beneficios: 2, outrosF: [{ beneficio: NB2, especie: '42', nome: '', margem: 0, contratos: [ct('X1', 400)] }] });
const mk = (job, x = {}) => { const M = { j: job || null, poe: 0, ext: [] }; const D = Object.assign({ ligado: true, agora: () => AG, log: async () => {}, kvLe: async () => null, ficha: async () => FICHA(), saldoPad: true, ext947: async () => null, extCtr: async f => { M.ext.push(f); return null; }, qualibank: true, facta: true, c6: true, digita: true, b1056: true, b1289: true, jobLe: async () => M.j && JSON.parse(JSON.stringify(M.j)), jobPoe: async k => { M.poe++; M.j = JSON.parse(JSON.stringify(k)); } }, x); return { M, D }; };
const prev = async (job, b, x) => { const { M, D } = mk(job, x); const r = await W.portAcao(D, Object.assign({ acao: 'previa', cpf: CPF }, b)); return { r, M }; };
const nums = r => JSON.stringify(r);
{ const { r, M } = await prev(null, { nb: NB2 }); T('nb do 2º benefício: só os contratos dele', /X1/.test(nums(r)) && !/A1/.test(nums(r)), r); T('a margem negativa do principal não entra', !/NEGATIVA/.test(nums(r)), r); T('não grava', M.poe === 0); T('diz o benefício', r.beneficioFim === '4440', r); }
{ const { r } = await prev(null, { nb: '000' + NB2 }); T('zeros à esquerda', /X1/.test(nums(r))); }
{ const { r, M } = await prev(null, { nb: NB1 }); T('nb do principal: como sem nb', /A1/.test(nums(r)) && !/X1/.test(nums(r)) && M.poe === 1, r); }
{ const { r, M } = await prev(null, {}); T('sem nb: principal, com aviso do outro', /A1/.test(nums(r)) && (r.avisos || []).some(a => a.includes(NB2)) && M.poe === 1, r); }
{ const { r, M } = await prev(null, { nb: '999' }); T('nb que não é do CPF: motivo, sem gravar', !r.ok && /não está na ficha/.test(r.motivo) && M.poe === 0, r); }
{ const { r, M } = await prev({ cpf: CPF, fone: FO, estado: 'digitando' }, { nb: NB2 }); T('troca em andamento não muda', /X1/.test(nums(r)) && M.poe === 0 && M.ext.includes(FO), [r, M]); }
{ const { r, M } = await prev(null, { nb: NB2 }, { b1289: false }); T('B1289 = 0: ignora o nb, como antes', /A1/.test(nums(r)) && !/X1/.test(nums(r)) && M.poe === 1, r); }
const E = o => Object.assign({ cpf: CPF, fone: FO, estado: 'erro', aceite: 'SIM', erro: 'nenhum banco deu oferta', simT: AG - 3600000 }, o);
{ const { M } = await prev(E(), {}); T('aceita e sem oferta: a prévia deixa em erro', M.j.estado === 'erro' && !!M.j.previa, M.j); }
{ const { M } = await prev(E({ aceite: '' }), {}); T('sem aceite: como antes', /previa/.test(M.j.estado), M.j); }
{ const { M } = await prev(E({ simT: AG - 80 * 3600000 }), {}); T('sem oferta há mais de 3 dias: como antes', /previa/.test(M.j.estado), M.j); }
{ const { M } = await prev(E(), {}, { b1289: false }); T('B1289 = 0: tira de erro, como antes', /previa/.test(M.j.estado), M.j); }
{ const f = FICHA(), antes = JSON.stringify(f); await prev(null, { nb: NB2 }, { ficha: async () => f }); T('a ficha original não é alterada', JSON.stringify(f) === antes); }
// simulação do agente: telefone do pedido guardado
const envS = (job, x) => { const L = []; const env = Object.assign({ PORT_SIM: '0', DB: { prepare(sql) { let a = []; const q = { bind(...z) { a = z; return q; }, async first() { L.push(String(a[0] || '')); return a[0] === 'portjob:' + CPF && job ? { v: JSON.stringify(job), exp: 0 } : null; }, async all() { return { results: [] }; }, async run() { return { meta: { changes: 0 } }; } }; return q; }, async batch() { return []; } } }, x); return { env, L }; };
{ const { env, L } = envS({ cpf: CPF, fone: FO }); const b = { cpf: CPF, nb: NB2 }; await W.agPort(env, b); T('simulação sem telefone procura o do pedido', L.includes('portjob:' + CPF), L); T('não mexe no pedido recebido', b.fone === undefined); }
{ const { env, L } = envS({ cpf: CPF, fone: FO }); await W.agPort(env, { cpf: CPF, fone: '5511900000000' }); T('com telefone: não procura', !L.includes('portjob:' + CPF), L); }
{ const { env, L } = envS({ cpf: CPF, fone: FO }, { B1289: '0' }); await W.agPort(env, { cpf: CPF }); T('B1289 = 0: não procura', !L.includes('portjob:' + CPF), L); }
console.log(`teste_b1289: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
