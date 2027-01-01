// Teste SEM ENVIO da B1498 (engenheiro 01/01, falhas 6779 e 6781): alarme falso da B829 em 'só vale se a senhora MESMA confirmar'. Funções reais, textos inventados. uso: node --no-warnings nuvem/teste_b1498.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import os from 'node:os';
const a = os.tmpdir() + '/w_b1498_' + process.pid + '.mjs'; fs.writeFileSync(a, fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8') + '\nexport { desac829, b829Fp };\n'); const W = await import(a); fs.unlinkSync(a);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '')); } }; const d = (tx, e = {}, nota = 0) => W.desac829(W.b829Fp(e, tx, nota), nota);
const R = 'É sério sim, dona Fulana, pode ficar tranquila 💛 A senhora não paga nada, e só vale se a senhora mesma confirmar com a foto do seu rosto.\n\nEssa tela parada a gente resolve. Tira um *print* dela e me manda aqui?';
T('caso real não acusa', d(R) === null, d(R)); T('B1498 = 0: o defeito aparece', d(R, { B1498: '0' })?.g === 2, d(R, { B1498: '0' }));
for (const t of ['O contrato só vale se o senhor mesmo assinar.', 'Só vale se você mesma confirmar pelo celular.', 'Só vale se você mesmo *assinar* no link.']) T('segurança: ' + t, d(t) === null, d(t));
T('sem "mesma" continua como era (B829_FP)', d('Só vale se a senhora confirmar pelo celular.') === null);
for (const t of ['Só vale se a senhora mesma precisar muito.', 'Só vale a pena se você mesmo confirmar que precisa.', 'Só compensa se a senhora estiver apertada.', 'Só vale se for para quitar dívida.', R + ' Mas não compensa.', R + ' Só vale se estiver precisando.', R + ' Não abra o link.', R + ' Pode desconsiderar a proposta.']) T('continua acusando: ' + t.slice(-50), d(t)?.g === 2, d(t));
console.log('teste_b1498: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
