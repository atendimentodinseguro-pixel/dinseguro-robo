// falha 3873 (23/12): dígito da conta separado por "_" se perdia. Contas fictícias.
import fs from 'node:fs';
let ok = 0, er = 0; const T = (n, c) => { c ? ok++ : (er++, console.log('ERRO', n)); };
for (const arq of ['../nuvem/worker.js', '../dinseguro-core.js']) {
  const s = fs.readFileSync(new URL(arq, import.meta.url), 'utf8');
  const b = s.match(/const BANCOS1227 = .*?\]\];/s)[0]; const i = s.indexOf('function contaDoTexto1227'); const f = s.slice(i, s.indexOf("'CORRENTE' }; }", i) + 15);
  const L = new Function(b + f + 'return contaDoTexto1227;')(); const c = t => (L(t) || {}).conta;
  for (const [t, e] of [['Santander    ag 1234  conta 01002003 _  4', '010020034'], ['Santander ag 1234 conta 01002003-4', '010020034'], ['Santander ag 1234 conta 01002003 - 4', '010020034'],
    ['Caixa agencia 1234 conta 56789/0', '567890'], ['Bradesco ag 1234 conta 56789 – 1', '567891'], ['Bradesco ag 1234 conta 56789 dígito 1', '567891'], ['Bradesco ag 1234 conta 56789, dig: 1', '567891'], ['Itaú ag 1234 conta 56789 dv 1', '567891'],
    ['BB ag 1234 conta 56789_X', '567890'], ['BB ag 1234 conta 56789-x', '567890'], ['Itaú ag 1234 conta 567891', '567891'], ['Itaú ag 1234 conta 567891 / 2026', '567891'], ['Itaú ag 1234 conta 567891 digitei certo?', '567891'], ['Itaú conta 567891 ag 1234', '567891'], ['oi tudo bem com você', undefined]]) T(arq + ' ' + t + ' → ' + c(t), c(t) === e);
}
console.log(`ENG2312I: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
