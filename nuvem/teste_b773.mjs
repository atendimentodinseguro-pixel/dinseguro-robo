// Teste do B773 (etiqueta 00 K trava mensagem automática). uso: TZ=UTC node --no-warnings nuvem/teste_b773.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf("const ETQ_K773"); const j = src.indexOf('\n', src.indexOf('async function cancel773(')); const fn = src.slice(i, j);
let conv = null, kv = {}, chamadas = 0, tem00N = false;   /* B1305: a 00 N está em teste_b1305 */
const deps = { tem1305: async () => tem00N, nvConv: async () => { chamadas++; return conv; }, kvGet1438: async (e, k) => (k in kv ? kv[k] : null), kvPut1438: async (e, k, v) => { kv[k] = v; } };
const cancel773 = new Function(...Object.keys(deps), fn + '\n; return cancel773;')(...Object.values(deps));
const env = {};
conv = { _id: 'c', etiquetas: [{ _id: '6a43c01103ff79b4de767ef9' }, { _id: '6b2abb8192d0e3594e56d506' }] };
T('com 00 K → trava', await cancel773(env, '5511900000000') === true);
conv = { _id: 'c', etiquetas: [] }; chamadas = 0;
T('memória de 2 min (não relê na hora)', await cancel773(env, '5511900000000') === true && chamadas === 0);
kv = {}; T('sem 00 K → manda', await cancel773(env, '5511900000000') === false); tem00N = true; T('com a 00 N → trava; só a 00 K → manda (B1305)', await cancel773(env, '5511900000000') === true && await cancel773(env, '5511900000000', 1) === false); tem00N = false;
kv = {}; conv = { _id: 'c', contato: { etiquetas: ['6b2abb8192d0e3594e56d506'] } }; T('etiqueta no contato também vale', await cancel773(env, '5511900000001') === true);
kv = {}; conv = null; T('sem conversa → não trava', await cancel773(env, '5511900000002') === false);
T('Botmaker/sem telefone → não trava', await cancel773(env, 'bm:abc') === false);
const z = src.slice(src.indexOf('async function zrEnvia('), src.indexOf('async function zrEnvia(') + 700);
T('zrEnvia confere a 00 K logo no começo, com chave B773', /String\(env\.B773 \|\| '1'\) !== '0'\) \{ try \{ if \(await cancel773\(env, fone\)\)/.test(z));
console.log(`B773: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
