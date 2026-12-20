// Engenheiro 20/12: ZEL_HISTCONV (toque que saiu em conversa nova já fechada pelo bot) e FALHA_FCRESP (aviso do FC_RETENTA não é falha).
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
ok('ZEL_HISTCONV no código', /ZEL_HISTCONV \|\| '1'\) !== '0'\) \{ try \{ const hs = await zrGet\(env, '\/api\/conversation\/' \+ c\._id \+ '\/history'\)/.test(s));
ok('ZEL_HISTCONV antes do aviso', s.indexOf("ZEL_HISTCONV || '1'") < s.indexOf("else if (g2 && g2.http === 200 && !viu) sumiu"));
const i = s.indexOf("FALHA_FCRESP || '1'"); ok('FALHA_FCRESP no código', i > 0);
const re = /FC_RETENTA: alguém já respondeu o cliente/;
ok('aviso FC_RETENTA casa', re.test('8766 FC_RETENTA: alguém já respondeu o cliente depois da consulta que falhou → a nuvem não consulta de novo'));
ok('outra falha não casa', !re.test('8766 FC_RETENTA: consulta falhou de novo'));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
