// Teste do B777 (régua: um passo por cliente por dia). uso: TZ=UTC node --no-warnings nuvem/teste_b777.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf("const manda = async tx => { if (String(env.B777"); const j = src.indexOf("let r = null; if (R.h && String(env.RPT_ZAP1", i); const bloco = src.slice(i + "const manda = async tx => ".length, j);
const mk = new Function('diaCnt', 'log', 'return (env, R, ag) => async tx => ' + bloco + ' return { ok: true, enviou: 1 }; };')(t => 'D', async () => {});
let kv = new Set(); const env = { DB: { prepare: () => ({ bind: k => ({ run: async () => { const n = !kv.has(k); kv.add(k); return { meta: { changes: n ? 1 : 0 } }; } }) }) } };
const tx0 = 'Veronice, sua proposta está andando ✅ (Pine)';
let r = await mk(env, { fone: '5531900000000', id: 1, passo: 0 }, 1)(tx0); T('1ª troca: manda', r.enviou === 1);
r = await mk(env, { fone: '5531900000000', id: 2, passo: 0 }, 1)(tx0.replace('Pine', 'Bradesco')); T('2ª troca, mesmo passo: não manda', r.dup === 1 && r.ok);
r = await mk(env, { fone: '5531900000000', id: 2, passo: 1 }, 1)('📅 *Dia 1 de 5* · o Pine'); T('passo seguinte: manda', r.enviou === 1);
r = await mk(env, { fone: '5531911111111', id: 3, passo: 0 }, 1)(tx0); T('outro cliente: manda', r.enviou === 1);
r = await mk(Object.assign({}, env, { B777: '0' }), { fone: '5531900000000', id: 4, passo: 0 }, 1)(tx0); T('B777 = 0: antigo', r.enviou === 1);
console.log(`B777: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
