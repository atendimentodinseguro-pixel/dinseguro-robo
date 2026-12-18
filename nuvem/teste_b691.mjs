// Teste do B691 (troca pedida pelo agente pede o extrato ao cliente; espera de 30 min). uso: node --no-warnings nuvem/teste_b691.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8'), pj = fs.readFileSync(new URL('./port.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const fn = src.slice(src.indexOf('async function troca644('), src.indexOf('async function agFaz('));
T('pede o extrato quando o cliente não mandou um válido', /else if \(String\(env\.B691 \|\| '1'\) !== '0'\)/.test(fn) && /await f2PedeExtrato\(env, P, io691, EXTRATO_TXT/.test(fn));
T('extrato válido → não pede (segue como antes)', /if \(E && E\.ok && !E\.outro\) \{ await portAcao\(D, \{ acao: 'extrato', cpf \}\)/.test(fn));
T('não repete em 6 h', /Date\.now\(\) - \(\+ja691\.v \|\| 0\) < 6 \* 3600000/.test(fn));
T('pedido do extrato vem antes da espera (antes do f2Poe)', fn.indexOf('f2PedeExtrato(') < fn.indexOf('P.troca644 = Date.now()'));
T('espera 30 min na nuvem', /PORT_ESPERA_EXTRATO = 30 \* 60000;/.test(src)); T('espera 30 min no port.js', /PORT_ESPERA_EXTRATO = 30 \* 60000;/.test(pj));
const pStart = src.indexOf('PORT-INICIO'); T('constante dentro da cópia do port', src.indexOf('PORT_ESPERA_EXTRATO = 30') > pStart);
console.log(`B691: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
