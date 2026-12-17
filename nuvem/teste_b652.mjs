// Teste do B652: ordem de anexar documento não conta falha com a central parada. uso: node --no-warnings nuvem/teste_b652.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const a = src.indexOf('async function docCentralViva'); const b = src.indexOf('\n', a);
const viva = new Function('return ' + src.slice(a, b).replace('async function docCentralViva', 'async function'))();
const env = t => ({ DB: { prepare: () => ({ first: async () => (t == null ? null : { v: String(t) }) }) } });
T('batida há 30 s = viva', await viva(env(Date.now() - 30000)));
T('batida há 10 min = parada', !(await viva(env(Date.now() - 600000))));
T('sem batida = parada', !(await viva(env(null))));
const i = src.indexOf('/* B652 */'); const linha = src.slice(src.lastIndexOf('\n', i), i);
T('gancho antes da falha de 8 min', i > 0 && src.indexOf("it.rbD = 'o robô não fez em '", i) > i && /docCentralViva/.test(linha) && /it\.t = ag;/.test(linha) && /fica\.push\(it\); continue;/.test(linha));
T('chave DOC_CENTRAL', /DOC_CENTRAL \|\| '1'\) !== '0'/.test(linha));
console.log(`B652: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
