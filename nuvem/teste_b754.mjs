// Teste do B754 (a troca refeita fora do C6 vai mesmo fora do C6). uso: node --no-warnings nuvem/teste_b754.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('async function semLink732(D'), j = src.indexOf('/* B732: varredura única', i); const semLink732 = new Function(src.slice(i, j) + '; return semLink732;')();
const prop = (num, stage, st) => ({ stage, bank_reference: { proposal_number: num, bank_status: st, formalization_link: '' } });
const notas = []; const D = { semLinkRefaz: true, nc: async () => ({ data: [prop('P1', 'canceled', 'REPROVADA')] }), notaFone: async (f, t) => notas.push(t), jobPoe: async () => {} };
let job = { cpf: '1', fone: '5500999990000', estado: 'digitado', redo732: 1, semC6: 0, ops: [{ banco: 'C6', contratos: ['X1'], propostas: ['P1'] }] };
await semLink732(D, job, 9000); T('refeita que caiu no C6 e reprovou → refaz de novo com foraC6', job.estado === 'extrato' && job.foraC6 === 1 && /REFAZENDO/.test(notas[0] || ''));
job.ops = [{ banco: 'C6', contratos: ['X1'], propostas: ['P1'] }]; job.estado = 'sem_link'; await semLink732(D, job, 9500); T('com foraC6 não refaz de novo (só nota)', job.estado === 'sem_link');
T('digitação exclui o C6 com foraC6 (B552 não zera)', /\(job\.semC6 \|\| job\.foraC6\) \? \{ bancos: Object\.keys\(PORT_BANCOS\)\.filter\(b => b !== 'C6'\) \}/.test(src) && /async function portDigitaJob0\(D, job\) \{ if \(job\.forcaC6 \|\| !D\.c6Lim\) job\.semC6 = 0;/.test(src));
T('aceitou e amplia guardam foraC6', (src.match(/if \(b\.foraC6\) job\.foraC6 = 1;/g) || []).length === 2);
T('pedido TROCA de sem_link manda foraC6', /\? \{ semC6: 1, foraC6: 1 \} : \{\}\)\);   \/\* B732/.test(src));
T('varredura das refeitas que caíram no C6: 30 min de intervalo, nota só quando refaz', /'chk754:'/.test(src) && /if \(\/REFAZENDO\/\.test\(String\(t\)\)\) await Dr\.notaFone\(f, t\);/.test(src));
console.log(`B754: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
