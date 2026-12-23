// Engenheiro 23/12: FALHA_AVISO — aviso (B675 aumento fora da oferta; caso encerrado pelo agente) não vira falha; e os trechos publicados dão o código do repositório.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8'); let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const RE = eval(s.match(/FALHA_RE = (\/.*?\/i)/)[1]); const f = eval(s.match(/const falhaTxt = (.*?);\n/)[1]); const g = (l, env = {}) => RE.test(f(env, l));
const A = '3240 B675 aumento NÃO entrou na oferta completa (fora da régua do aumento ou o banco não deu oferta — ver log:aum)';
const B = '4383 agente ENCERROU o caso: cliente recusou o aumento depois do contorno → pedido em andamento (zelok) — NÃO fechei; só parei os chamados de pedido parado';
ok('B675 aviso não é falha', !g(A)); ok('encerrado por recusa não é falha', !g(B));
ok('FALHA_AVISO = 0 volta', g(A, { FALHA_AVISO: '0' }) && g(B, { FALHA_AVISO: '0' }));
ok('reencerrado com PAROU no último chamado continua falha', g(B + ' · JÁ estava encerrado desde 10:00; último chamado do agente: 11:00 "ROBÔ PAROU"'));
ok('AUMENTO DEPOIS continua falha', g('9391 AUMENTO DEPOIS: não entra no aumento ou o banco não deu oferta → agente chamado'));
ok('B675 sem ler a ficha continua falha', g('3240 B675 aumento NÃO entrou na oferta completa: sem o valor do benefício (ficha não lida)'));
ok('outra falha continua', g('1234 simulação falhou')); ok('falhaGrava usa falhaTxt', s.includes('!FALHA_RE.test(falhaTxt(env, linha))'));
const T = JSON.parse(fs.readFileSync(new URL('../tools/deploy/publicar/eng2312.json', import.meta.url), 'utf8'));
let v = s; for (const [a, b] of [...T].reverse()) { ok('trecho novo 1 vez', v.split(b).length === 2); v = v.replace(b, () => a); }
for (const [a, b] of T) { ok('trecho velho 1 vez', v.split(a).length === 2); v = v.replace(a, () => b); } ok('refeito = repositório', v === s);
new Function(s.replace('export default {', 'const W8={')); console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
