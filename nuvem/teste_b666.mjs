// Teste do B666 (fila com menu do bot do Zap → a nuvem espera os 5 min). uso: node --no-warnings nuvem/teste_b666.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('/* B666 FILA COM MENU'); const fn = src.slice(src.lastIndexOf('async function primeiro627', i), src.indexOf('async function', i + 10));
T('dentro da primeiro627', i > src.indexOf('async function primeiro627') && i < src.indexOf('const noBot', i));
T('chave B666', /String\(env\.B666 \|\| '1'\) !== '0'/.test(fn));
T('atendimento aberto continua sem espera', /if \(st9 && st9 !== 'bot' && !fila666\) \{ await marca\(\);/.test(fn));
T('fila com menu conta como bot', /const noBot = st9 === 'bot' \|\| fila666 \|\|/.test(fn));
const re = /escolh|op[çc][ãa]o|op[çc][õo]es|digite|responda|selecione|\?\s*$/i, st = /wait|pend|fila|aguard|queue/;
T('menu do caso 5180', re.test('*Escolha uma das opções abaixo:*'));
T('pergunta do bot', re.test('Você recebe benefício do INSS?'));
T('boas-vindas sem pergunta não segura', !re.test('Eu sou da *Dinseguro* e estou aqui para te ajudar 💛🖤'));
T('status fila', st.test('waiting') && st.test('pending') && !st.test('open') && !st.test('bot') && !st.test('closed'));
const fluxo = new Function('f2TxtMsg', 'return ' + src.match(/fluxoBot623 = (\(env, m\) => .*?;)/)[1].replace(/;$/, ''))(m => m.tx);
T('aviso da nuvem (com marca) não é menu do bot', !fluxo({}, { autor: 'bot', tx: 'Oi! Recebi sua mensagem 😊 Já te respondo, tá bom?\u2063' }));
T('menu do bot é fluxo', fluxo({}, { autor: 'bot', tx: '*Escolha uma das opções abaixo:*' }));
console.log(`B666: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
