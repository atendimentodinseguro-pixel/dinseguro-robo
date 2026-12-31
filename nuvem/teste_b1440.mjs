// Teste SEM ENVIO da B1440 (engenheiro 31/12): campo Pesquisar do Quali é falha de tela. Função real, dados inventados. uso: node --no-warnings nuvem/teste_b1440.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import os from 'node:os';
const a = os.tmpdir() + '/w_b1440_' + process.pid + '.mjs'; fs.writeFileSync(a, fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8') + '\nexport { doc845Segura };\n'); const W = await import(a); fs.unlinkSync(a);
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const it = (d, x) => Object.assign({ rb: 3, banco: 'Quali', num: 'QUA0000000001', n: 0, canal: 'Zap', arqs: [{ u: 'https://x/a.jpg', mime: 'image/jpeg', c: 'zr' }], rbD: d }, x); const C = 'o campo Pesquisar do Quali não apareceu';
const s = (i, e = {}) => !!W.doc845Segura(e, i);
T('1ª falha espera a nova tentativa', s(it(C))); T('com a pista da 18.21 também', s(it(C + ' (pista: lista, 0 linha(s))')));
T('a de antes continua', s(it('a tela aberta não é a do contrato QUA0000000001'))); T('B1440 = 0 volta ao antigo', !s(it(C), { B1440: '0' })); T('B1440 = 0 não mexe na B845', s(it('a tela aberta não é a do contrato QUA0000000001'), { B1440: '0' }));
T('2ª falha avisa', !s(it(C, { rbR: 1 }))); T('já avisada não segura', !s(it(C, { n: 1 }))); T('C6 não entra', !s(it(C, { banco: 'C6' }))); T('outro erro avisa', !s(it('a proposta está CANCELADA no Quali'))); T('B845 = 0 desliga tudo', !s(it(C), { B845: '0' }));
console.log('teste_b1440: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
