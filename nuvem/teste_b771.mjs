// Teste do B771 (FACTA: só o link da portabilidade). uso: TZ=UTC node --no-warnings nuvem/teste_b771.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf("o.link2 && !D.so1link771 ?"); T('trecho do texto no ar', i > 0);
const expr = src.slice(i, src.indexOf("   /* B771", i)).replace(/\)$/, '');
const f = new Function('o', 'D', 'return (' + expr + ');');
const o = { link: 'https://facta.ly/aaaa1111', link2: 'https://facta.ly/bbbb2222' };
T('ligado: só o link da port', f(o, { so1link771: true }) === o.link);
T('ligado: não cita 2 links', !/2 links/.test(f(o, { so1link771: true })));
T('desligado (B771=0): manda os 2', /bbbb2222/.test(f(o, { so1link771: false })) && /assine os dois/.test(f(o, { so1link771: false })));
T('banco com 1 link só: igual', f({ link: 'https://x/1' }, { so1link771: false }) === 'https://x/1');
const j = src.indexOf("so1link771: String(env.B771 || '1') !== '0'"); T('chave B771 no portDeps', j > 0 && src.lastIndexOf('function portDeps(env)', j) > 0);
console.log(`B771: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
