// B686: refin da port "Líquido + Bruto" — bruto = valor financiado do refin (Stefany 18/12 14:20). Dados fictícios.
import fs from 'fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const pega = n => { const i = src.indexOf('function ' + n + '('); let d = 0, j = src.indexOf('{', i); for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (!d) return src.slice(i, k + 1); } } };
const portN2 = v => Math.round(v * 100) / 100;
const f = new Function('portN2', pega('comBrutoFin686') + '\n' + pega('portComRS') + '\nreturn { portComRS, comBrutoFin686 };')(portN2);
let ok = 0, err = 0; const t = (n, a, b) => { if (Math.abs(a - b) < 0.011) ok++; else { err++; console.log('ERRO', n, a, '≠', b); } };
const cx = { base: 'M', pB: 2, pL: 3 };   // % fictícios
t('bruto = financiado', f.portComRS(cx, { saldoPort: 50000, troco: 10000, bruto: 60000 }), 1500);
t('sem bruto → saldo + troco', f.portComRS(cx, { saldoPort: 50000, troco: 10000 }), 1500);
t('chave 0 → saldo portado', f.portComRS(cx, { saldoPort: 50000, troco: 10000, bruto: 60000, env: { COM_BRUTO_FIN: '0' } }), 1300);
t('normal 2,73 + 4,55', f.portComRS({ base: 'M', pB: 1, pL: 5 }, { saldoPort: 10000, troco: 1000, bruto: 11000 }), 160);
if (f.portComRS({ base: 'M', pB: null, pL: 1 }, { saldoPort: 1, troco: 1, bruto: 2 }) === null) ok++; else { err++; console.log('ERRO sem divisão devia ser null'); }
const m = src.match(/const rs = cr\.t != null \? null : Math\.round\(\(\(comBrutoFin686\(\) \? \(\+r\.solicitado \|\| \(saldo \+ \(\+r\.cliente \|\| 0\)\)\) : saldo\)/); if (m) ok++; else { err++; console.log('ERRO c6 web não usa o financiado'); }
console.log(`B686: ${ok} certos / ${err} errados`); process.exit(err ? 1 : 0);
