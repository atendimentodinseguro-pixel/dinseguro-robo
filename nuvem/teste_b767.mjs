// Teste do B767 (números das opções a partir de 10 com dois emojis). uso: TZ=UTC node --no-warnings nuvem/teste_b767.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const l1 = src.split('\n').find(l => l.startsWith('const NUM767')), l2 = src.split('\n').find(l => l.startsWith('const PORT_NUM'));
const { NUM767, PORT_NUM } = new Function(l1 + '\n' + l2 + '\n; return { NUM767, PORT_NUM };')();
T('1 a 9 iguais aos de antes', PORT_NUM[1] === '1️⃣' && PORT_NUM[9] === '9️⃣' && PORT_NUM[0] === '');
T('10 = 1️⃣0️⃣', PORT_NUM[10] === '1️⃣0️⃣');
T('14 = 1️⃣4️⃣', PORT_NUM[14] === '1️⃣4️⃣');
T('nunca undefined até 40', PORT_NUM.slice(1).every(x => x && !/undefined/.test(x)) && PORT_NUM.length === 41);
T('rpTexto680 também', src.includes("const N = Array.from({ length: 40 }, (_, i) => NUM767(i + 1));"));
console.log(`B767: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
