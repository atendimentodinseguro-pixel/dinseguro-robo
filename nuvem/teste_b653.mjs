// Teste do B653: conversa nova sem resposta do bot → espera 15 s antes de conferir. uso: node --no-warnings nuvem/teste_b653.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('/* B653 ('); const a = src.lastIndexOf('\n', i) + 1; const linha = src.slice(a, i);
const corpo = linha.trim().replace(/^try \{/, '').replace(/\} catch \(e\) \{\}\s*$/, '');
const F = new Function('zrGet', 'cntMais', 'env', 'conv', 'esperou', 'return (async () => { const setTimeout = (f, ms) => { esperou.ms = ms; f(); }; ' + corpo + ' })();');
const msgs = arr => async () => ({ http: 200, j: { messages: arr } });
const agora = new Date().toISOString(), velho = new Date(Date.now() - 120000).toISOString();
let e = {}; await F(msgs([{ autor: 'usuario', createdAt: agora }]), async () => 0, {}, 'c', e); T('só o cliente, agora → espera 15 s', e.ms === 15000);
e = {}; await F(msgs([{ autor: 'usuario', createdAt: agora }, { autor: 'bot', createdAt: agora }]), async () => 0, {}, 'c', e); T('bot já respondeu → não espera', !e.ms);
e = {}; await F(msgs([{ autor: 'usuario', createdAt: velho }]), async () => 0, {}, 'c', e); T('mensagem de 2 min atrás → não espera', !e.ms);
e = {}; await F(msgs([{ autor: 'usuario', createdAt: agora }]), async () => 0, { B653: '0' }, 'c', e); T('B653 = 0 desliga', !e.ms);
T('antes da leitura do status (st9)', src.indexOf('/* B653 (') < src.indexOf("let st9 = ''; try { const c9 = await nvConv(env, fone)"));
console.log(`B653: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
