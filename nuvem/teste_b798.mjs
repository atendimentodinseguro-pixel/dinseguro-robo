// Teste do B798 (FACTA com vários links → mensagem única) e B799 (C6 reprovado → erro na hora e refaz fora do C6). uso: TZ=UTC node --no-warnings nuvem/teste_b798.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const corta = (ini, fim) => { const i = src.indexOf(ini); const j = src.indexOf(fim, i); return src.slice(i, j + fim.length); };
const f798 = corta('function port798(', 'return out.filter(t => t != null); }');
const fLinks = corta('async function portLinks(', '\n  return n; }');
const f799 = corta('async function redo799(', 'return tx; }');
const portBrl = v => (+v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const portPrimNome = n => { const p = String(n || '').trim().split(/\s+/)[0] || ''; return p ? p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : ''; };
const portOrigens = L => L[0] && L[0].bancoOrigNome ? 'do ' + L[0].bancoOrigNome : 'do seu banco atual';
const portCabOp = () => '';
const port798 = new Function('portBrl', 'portPrimNome', 'portOrigens', 'portCabOp', 'PORT_N', f798 + '\n; return port798;')(portBrl, portPrimNome, portOrigens, portCabOp, 108);
const job = { nome: 'FULANO DE TAL', pacote: { bancos: { FACTA: [{ contrato: 'A1', troco: 2000, parcOrig: 330.19, prazo: 108, bancoOrigNome: 'PicPay' }, { contrato: 'A2', troco: 3000, parcOrig: 446.24, prazo: 108, bancoOrigNome: 'PicPay' }, { contrato: 'B1', troco: 900, parcOrig: 70.97, prazo: 108, bancoOrigNome: 'Itaú' }] } } };
const v = [{ banco: 'FACTA', contratos: ['A1'], link: 'https://f/1', troco: 2236.49 }, { banco: 'FACTA', contratos: ['A2'], link: 'https://f/2', troco: 3022.53 }, { banco: 'FACTA', contratos: ['B1'], link: 'https://f/3', troco: 908.16 }];
let r = port798(job, v, ['t1 https://f/1', 't2 https://f/2', 't3 https://f/3\n\n❌ *Não passou no banco agora:* x']);
T('3 links → abertura + 3 links + fechamento', r.length === 5);
T('abertura com o total e sem link', r[0].includes('R$ 6.167,18') && !/https:/.test(r[0]) && r[0].includes('*3 links*') && r[0].startsWith('Fulano, tenho'));
T('cada link na sua mensagem, com o valor', r[1].includes('Link 1 de 3') && r[1].includes('R$ 2.236,49') && r[1].trim().endsWith('https://f/1') && r[3].includes('R$ 908,16') && r[3].trim().endsWith('https://f/3'));
T('banco de origem e final', r[1].includes('do PicPay (final A1)') && r[3].includes('do Itaú (final B1)'));
T('mensagens curtas (o link não some no Ler mais)', r.every(t => t.length < 420));
T('fechamento pede para assinar todos e leva o aviso do que não passou', r[4].includes('Assine *todos os 3*') && r[4].includes('❌ *Não passou no banco agora:* x'));
T('sem a palavra contrato no texto ao cliente', !r.some(t => /contrato/i.test(t)));
r = port798(job, [v[0]], ['t1 https://f/1']); T('1 link só → texto igual', r.length === 1 && r[0] === 't1 https://f/1');
r = port798(job, [v[0], { banco: 'C6', contratos: ['X'], link: 'https://c/9' }], ['t1 https://f/1', 'c6 https://c/9']); T('FACTA + C6 → não mexe', r.length === 2);
r = port798(job, [v[0], Object.assign({}, v[1], { comMargem: 1 })], ['t1 https://f/1', 't2 https://f/2']); T('combo não entra', r.length === 2);
r = port798(job, [{ banco: 'C6', contratos: ['Y'], link: 'https://c/1' }, v[0], v[1]], ['c6 https://c/1', 't1 https://f/1', 't2 https://f/2']); T('C6 antes fica e a FACTA vem organizada depois', r.length === 5 && r[0] === 'c6 https://c/1' && r[3].includes('https://f/2'));
// B799 portLinks: C6 reprovado vira erro
const i62 = src.indexOf('async function lk1262('), f62 = i62 < 0 ? '' : src.slice(i62, src.indexOf('\n', i62)) + '\n';   /* B1262: a portLinks passou a chamar esta função; o teste leva a de verdade */
const portLinks = new Function(f62 + fLinks + '\n; return portLinks;')();
const ps = [{ stage: 'canceled', bank_reference: { proposal_number: '980', bank_status: 'REPROVADA' } }, { stage: 'canceled', bank_reference: { proposal_number: '981', bank_status: 'REPROVADA' } }, { stage: 'awaiting_formalization', bank_reference: { proposal_number: '125', formalization_link: 'https://f/9' } }];
const D = { b799: true, agora: () => Date.now(), nc: async () => ({ data: ps }) };
let job2 = { cpf: '1', ops: [{ banco: 'C6', propostas: ['980', '981'], contratos: ['P1'] }, { banco: 'FACTA', propostas: ['125', '126'], contratos: ['I1'] }] };
await portLinks(D, job2);
T('C6 reprovado → erro na hora', job2.ops[0].erro && job2.ops[0].rep799 === 1);
T('FACTA pega o link', job2.ops[1].link === 'https://f/9');
let job3 = { cpf: '1', ops: [{ banco: 'C6', propostas: ['980', '981'], contratos: ['P1'] }] }; await portLinks({ b799: false, agora: D.agora, nc: D.nc }, job3);
T('B799 = 0 → como antes (sem erro)', !job3.ops[0].erro);
let job4 = { cpf: '1', ops: [{ banco: 'C6', propostas: ['980', '777'], contratos: ['P1'] }] }; await portLinks(D, job4.ops.length ? Object.assign({}, D, { nc: async () => ({ data: [ps[0], { stage: 'awaiting_formalization', bank_reference: { proposal_number: '777' } }] }) }) : D, job4);
T('C6 com uma proposta viva → não é reprovado', !job4.ops[0].erro);
// redo799
const redo799 = new Function(f799 + '\n; return redo799;')(); let notas = [], gravou = 0;
const D2 = { jobPoe: async () => { gravou++; }, notaFone: async (f, t) => notas.push(t), log: async () => {}, avisa: async () => {} };
const job5 = { cpf: '00000000191', fone: '55119', ops: [Object.assign({}, job2.ops[0]), Object.assign({}, job2.ops[1])], estado: 'enviado', textos: ['x'], enviados: 1, tEnviou: 1 };
await redo799(D2, job5, 1000);
T('refaz só o contrato do C6', job5.so.join() === 'P1' && job5.foraC6 === 1 && job5.estado === 'extrato' && job5.extratoOk === 1);
T('o link da FACTA vai para opsAnt', (job5.opsAnt || []).some(o => o.link === 'https://f/9'));
T('marca r799 (1 vez só)', job5.r799 === 1000 && gravou >= 1);
T('nota na conversa', notas.length === 1 && /B799/.test(notas[0]));
// fios no portJobs e no portDeps
T('portJobs chama redo799 no enviado', src.includes("job.estado === 'enviado' && !job.foraC6 && !job.r799"));
T('portJobs chama port798 depois do 772', src.includes('job.textos = port798(job, vivas, job.textos)'));
T('chaves B798/B799 no portDeps', src.includes("b798: String(env.B798 || '1') !== '0'") && src.includes("b799: String(env.B799 || '1') !== '0'"));
console.log('teste_b798:', ok, 'ok,', er, 'erro(s)'); process.exit(er ? 1 : 0);
