// Teste SEM ENVIO da B1437 (engenheiro 31/12, falha 6509): alarme falso da B829. Funções reais, textos inventados. uso: node --no-warnings nuvem/teste_b1437.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import os from 'node:os';
const a = os.tmpdir() + '/w_b1437_' + process.pid + '.mjs'; fs.writeFileSync(a, fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8') + '\nexport { desac829, b829Fp };\n'); const W = await import(a); fs.unlinkSync(a);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '')); } }; const d = (tx, e = {}) => W.desac829(W.b829Fp(e, tx, 0), 0);
const R = 'Dona Fulana, boa notícia! 🎉 A sua foto chegou, sim, e a sua parte no banco está feita. Não precisa abrir o link nem tirar foto de novo.\n\nAgora falta uma etapa no INSS.';
T('caso real não acusa', d(R) === null, d(R)); T('B1437 = 0: o defeito aparece', d(R, { B1437: '0' })?.g === 2);
T('parte já concluída', d('A sua parte já está concluída. Não precisa abrir o link nem mandar a selfie novamente.') === null);
for (const t of ['Não precisa abrir o link nem tirar foto de novo.', 'Não precisa abrir o link.', 'A sua parte no banco está feita. Não precisa abrir o link.', 'A sua parte no banco não está feita. Não precisa abrir o link nem tirar foto de novo.', 'Não abra o link.', R + ' Não compensa.', R + ' Pode desconsiderar a proposta.', R + ' Se quiser bloquear, tudo bem.']) T('continua acusando: ' + t.slice(-50), d(t)?.g === 2, d(t));
console.log('teste_b1437: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
