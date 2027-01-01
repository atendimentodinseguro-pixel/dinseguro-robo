// Teste SEM ENVIO da B1483 (engenheiro 01/01, falha 6678): alarme falso da B829. Funções reais, textos inventados. uso: node --no-warnings nuvem/teste_b1483.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import os from 'node:os';
const a = os.tmpdir() + '/w_b1483_' + process.pid + '.mjs'; fs.writeFileSync(a, fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8') + '\nexport { desac829, b829Fp };\n'); const W = await import(a); fs.unlinkSync(a);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '')); } }; const d = (tx, e = {}) => W.desac829(W.b829Fp(e, tx, 0), 0);
const S = 'Aqueles são só as nossas redes sociais.', R = 'Oi, Fulana! Fica tranquila, você não precisa abrir link nenhum 🙏 ' + S + '\n\nNo momento a gente não tem empréstimo para o seu tipo de benefício.';
T('caso real não acusa', d(R) === null, d(R)); T('B1483 = 0: o defeito aparece', d(R, { B1483: '0' })?.g === 2, d(R, { B1483: '0' }));
T('os links', d('Não precisa abrir link nenhum. Os links são as nossas redes sociais.') === null);
for (const t of ['Não precisa abrir link nenhum.', 'Não precisa abrir link nenhum. Siga as nossas redes sociais.', 'Não precisa abrir link nenhum. O link da proposta venceu. ' + S, R + ' Não abra o link da proposta.', R + ' Não compensa.', R + ' Pode desconsiderar a proposta.']) T('continua acusando: ' + t.slice(-50), !!d(t) && d(t).g === d(t, { B1483: '0' })?.g, d(t));
console.log('teste_b1483: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
