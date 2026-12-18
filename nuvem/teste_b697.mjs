// B697: a fila do WhatsApp Web que vai ao robô — avisos primeiro, mais novos primeiro, no máximo 20. Dados fictícios.
import fs from 'fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const i = src.indexOf('function waParaRobo697('); let d = 0, j = src.indexOf('{', i), k = j; for (; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (!d) break; } }
const f = new Function(src.slice(i, k + 1) + '\nreturn waParaRobo697;')();
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO', n, JSON.stringify(x).slice(0, 300)); } };
const W = []; for (let n = 0; n < 30; n++) W.push({ h: 'NASSWA_' + n, fone: '5511900000' + String(n).padStart(3, '0'), t: 1000 + n });
W.push({ h: 'AVN_a', fone: '5500000000001', t: 2000 }); W.push({ h: 'AVN_b', fone: '5500000000001', t: 3000 }); W.push({ h: 'DESBWA_x', fone: '5511900000999', t: 4000 });
const R = f(W, {});
T('no máximo 20', R.length === 20, R.length);
T('avisos primeiro, o mais novo antes', R[0].h === 'AVN_b' && R[1].h === 'AVN_a', R.slice(0, 2));
T('depois o mais novo dos demais', R[2].h === 'DESBWA_x' && R[3].h === 'NASSWA_29', R.slice(2, 4));
T('os mais velhos ficam de fora (já estão na fila do robô)', !R.some(x => x.h === 'NASSWA_0'), R.map(x => x.h));
T('chave WA_ORD_NOVOS = 0 → igual ao de antes', f(W, { WA_ORD_NOVOS: '0' }) === W, 0);
T('lista pequena → todos', f(W.slice(0, 5), {}).length === 5, 0);
T('lista vazia', f([], {}).length === 0, 0);
console.log(`B697: ${ok} certos / ${er} errados`); process.exit(er ? 1 : 0);
