// Teste do META_SO_NOVO (conversões da Meta só do empréstimo novo). uso: node --no-warnings nuvem/teste_meta_novo.mjs
import fs from 'node:fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
T('Lead: sem margem nova → 0 (troca/refin não contam) com META_SO_NOVO ligado', /String\(env\.META_SO_NOVO \|\| '1'\) !== '0' \? 0 : \(tr21 >= mn21 \? tr21 : 0\)/.test(s));
T('Compra do refin só com META_SO_NOVO = 0', /if \(!o\.teste && String\(env\.META_SO_NOVO \|\| '1'\) === '0'\) \{ try \{ await capiEnvia\(env, o\.fone, 'compra'/.test(s));
T('Compra do aceite do empréstimo novo continua', /if \(mg21 >= \(\+env\.META_MIN > 0 \? \+env\.META_MIN : 100\)\) await capiEnvia\(env, P\.fone, 'compra'/.test(s));
const v21 = (semMargem, mg, lib, tr, so) => !semMargem && mg >= 100 ? lib : (so ? 0 : (tr >= 100 ? tr : 0));
T('conta: margem 150 → lead com o valor do empréstimo', v21(false, 150, 5000, 900, true) === 5000);
T('conta: sem margem com troca de 900 → sem lead', v21(true, 0, 0, 900, true) === 0);
T('conta: chave desligada → troca volta a contar', v21(true, 0, 0, 900, false) === 900);
console.log('META_SO_NOVO:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
