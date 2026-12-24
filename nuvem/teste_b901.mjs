// Teste SEM ENVIO do B901: CEP padrão do AP e motivo da reprovação sem a ficha do Dataprev. Dados inventados.
// uso: node --no-warnings nuvem/teste_b901.mjs (W8SRC=arquivo testa outra cópia do worker)
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const linha = p => src.split('\n').find(l => l.startsWith(p));
const F = new Function(linha('const F2_CEP_CAP =') + '\n' + linha('const rptMot817 =') + '\nreturn { F2_CEP_CAP, rptMot817 };')();
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i)); } };
const FICHA = 'Número do benefício: 000000000000\nCPF do beneficiário: 000.000.001-91\nNome do beneficiário: MARIA TESTE\nValor da margem disponível: 0,01';
const FICHA2 = 'Quantidade de empréstimos ativos: 5\nValor liquido: 1,00\n' + FICHA;
const REAP = 'Reaproveitando a Última Consulta Lista Benefício de acordo com a configuração.';
T('01 CEP do AP trocado', F.F2_CEP_CAP.AP === '68900073', F.F2_CEP_CAP.AP);
T('02 os 27 estados com CEP de 8 números', Object.keys(F.F2_CEP_CAP).length === 27 && Object.values(F.F2_CEP_CAP).every(c => /^\d{8}$/.test(c)), F.F2_CEP_CAP);
const a = F.rptMot817(['REPROVADA', FICHA2, FICHA, REAP, 'DOCUMENTOS PENDENTES', 'CLIENTE - DADOS  DIVERGENTE']);
T('03 ficha não vira motivo', a === 'CLIENTE - DADOS DIVERGENTE', a);
const b = F.rptMot817(['REPROVADA', FICHA, REAP]); T('04 só ficha → vazio', b === '', b);
const c = F.rptMot817([FICHA, 'A proposta não foi localizada no CTC.']); T('05 CTC continua', /localizada no CTC/.test(c), c);
const d = F.rptMot817(['Benefício do tipo Invalidez sem perícia identificada']); T('06 motivo com a palavra benefício continua', /Invalidez sem per/.test(d), d);
const e = F.rptMot817(['Margem excedida para o CPF 000.000.001-91 benefício 0000000000']); T('07 CPF e benefício mascarados', /Margem excedida/.test(e) && !/\d{3}/.test(e), e);
const f = F.rptMot817(['Reprovado devido à portabilidade 980000001']); T('08 número de proposta fica', /980000001/.test(f), f);
console.log('teste_b901: ' + ok + ' certos · ' + er + ' errados'); if (er) process.exit(1);
