// Engenheiro 22/12: FALHA_JARESP (aviso de caso já respondido não vira falha) e motivo no log do RESUMO FINAL.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const pega = (ini, fim) => { const i = s.indexOf(ini); return s.slice(i, s.indexOf(fim, i)); };
const RE = eval(pega('/PENDENTE|N[ÃA]O lida', ';\n')); const falhaTxt = eval(pega('(env, linha) => { const t = String(linha); if (String((env && env.FALHA_ORDEM)', ';\n'));
const f = (l, env = {}) => RE.test(falhaTxt(env, l));
const L = '0000 FC_RETENTA: alguém já respondeu o cliente depois da consulta que falhou → a nuvem não consulta de novo';
ok('já respondeu → não é falha', !f(L)); ok('FALHA_JARESP = 0 volta como antes', f(L, { FALHA_JARESP: '0' }));
ok('outra falha da FC_RETENTA continua', f('0000 FC_RETENTA trata: consulta falhou')); ok('flash não lida continua falha', f('0000 flash pela nuvem (4215 ms): NÃO lida · http 200'));
ok('ordem ao robô continua ignorada', !f('9UM6F3 BOTMAKER: ordem ao robô (x) · PENDENTE')); ok('RESUMO FINAL continua falha', f('0000 RESUMO FINAL: envio falhou · tentativa 1 · http 400'));
const g = new Function('P', 'r', 'return ' + pega("' RESUMO FINAL: envio falhou'", '); continue;'));
ok('motivo no log', g({ resumoTent: 1 }, { ok: false, http: 400, txt: 'janela' }) === ' RESUMO FINAL: envio falhou · tentativa 1 · http 400 · janela'); ok('link já assinado no log', /desisti.*link já assinado/.test(g({ resumoTent: 1, resumoFim: -1 }, { ok: false, http: 0, jaAssinou: 1 })));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
