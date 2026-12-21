// Teste do B742 (troca que o C6 reprovou não volta para o C6). uso: node --no-warnings nuvem/teste_b742.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const pega = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('trecho: ' + a); return src.slice(i, j); };
// digitação de verdade até a simulação: vê com quais bancos ela é chamada
const cod = pega('function c6Reprovou742(', '\nasync function portDigitaJob0(') + '\n' + pega('async function portDigitaJob0(', '\n') + '\n' + src.slice(src.indexOf('\n', src.indexOf('async function portDigitaJob0(')) + 1).split('\n').slice(0, 3).join('\n').split(' job.simT = D.agora();')[0] + ' return R; }';
const visto = []; const PB = { C6: {}, QUALIBANK: {}, FACTA: {} };
const digita = new Function('portSimula', 'PORT_BANCOS', cod + '; return portDigitaJob0;')(async (D, cpf, o) => { visto.push(o.bancos || null); return { recusas: [] }; }, PB);
const D = { c6Lim: false, agora: () => 1, portMax: 26 };
const roda = async (job, d) => { visto.length = 0; await digita(Object.assign({}, D, d || {}), job); return visto[0]; };
const ant = [{ banco: 'C6', contratos: ['X1'], propostas: ['P1'], semLink: 1 }];
T('C6 reprovou → simula sem o C6', JSON.stringify(await roda({ cpf: '1', so: ['X1'], semC6: 1, opsAnt: ant })) === '["QUALIBANK","FACTA"]');
T('sem os contratos marcados → também sem o C6', JSON.stringify(await roda({ cpf: '1', opsAnt: ant })) === '["QUALIBANK","FACTA"]');
T('outro contrato do mesmo cliente → C6 continua', (await roda({ cpf: '1', so: ['Y9'], semC6: 1, opsAnt: ant })) === null);
T('B552 preservada: semC6 por limite é ignorado', (await roda({ cpf: '1', so: ['X1'], semC6: 1 })) === null);
T('troca anterior com link no C6 não conta', (await roda({ cpf: '1', so: ['X1'], opsAnt: [{ banco: 'C6', contratos: ['X1'], link: 'l' }] })) === null);
T('FORCA_C6 vale', (await roda({ cpf: '1', so: ['X1'], forcaC6: 1, opsAnt: ant })) === null);
// B732 → digitação
const sem = new Function(pega('async function semLink732(D', '/* B732: varredura única') + '; return semLink732;')();
const DN = { semLinkRefaz: true, nc: async () => ({ data: [{ stage: 'canceled', bank_reference: { proposal_number: 'P1', bank_status: 'REPROVADA' } }] }), notaFone: async () => {}, jobPoe: async () => {} };
const j1 = { cpf: '1', fone: '5500999990000', estado: 'sem_link', ops: [{ banco: 'C6', contratos: ['X1'], propostas: ['P1'] }] }; await sem(DN, j1, 9);
T('B732 refaz → digita sem o C6', j1.estado === 'extrato' && JSON.stringify(await roda(j1)) === '["QUALIBANK","FACTA"]');
// PEDIDO À NUVEM: TROCA depois do sem_link
const acao = new Function('portTextoExtrato', pega('async function portAcao(', "\n  if (b.acao === 'extrato')") + '\n return null; } return portAcao;')(() => '');
const mk = () => ({ cpf: '1', fone: '5500999990000', estado: 'sem_link', ops: [{ banco: 'C6', contratos: ['X1'], propostas: ['P1'] }] });
let j2 = mk(); const DA = { jobLe: async () => j2, jobPoe: async () => {}, agora: () => 5 };
await acao(DA, { acao: 'amplia', cpf: '1', contratos: ['X1'], semC6: 1, c6Falhou: 1 }); T('TROCA depois do sem_link → digita sem o C6', JSON.stringify(await roda(j2)) === '["QUALIBANK","FACTA"]');
j2 = mk(); await acao(DA, { acao: 'amplia', cpf: '1', contratos: ['X1'], semC6: 1 }); T('amplia comum não marca o C6', (await roda(j2)) === null);
T('a ordem TROCA passa c6Falhou', src.includes('{ semC6: 1, c6Falhou: 1 }'));
console.log(`B742: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
