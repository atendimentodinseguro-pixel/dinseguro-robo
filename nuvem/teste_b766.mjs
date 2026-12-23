// Teste do B766 (régua da portabilidade: sem Zap → fila do WhatsApp Web). uso: TZ=UTC node --no-warnings nuvem/teste_b766.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
// B777 pôs uma conferência antes do 'let r = null' e o B815 pôs a janela de 24 h: o corte começa no 'let r = null' da régua (o teste ficou quebrado de 22/12 a 23/12 por causa da âncora antiga).
const i0 = src.indexOf('const manda = async tx => { if (String(env.B777'), i = src.indexOf('let r = null; if (R.h && String(env.RPT_ZAP1', i0), j = src.indexOf('return r || {}; };', i) + 'return r || {}; };'.length;
if (i0 < 0 || i < 0) { console.log('ERRO: não achei o envio da régua no worker'); process.exit(1); }
const corpo = 'const manda = async tx => { ' + src.slice(i, j);
const mk = (R, zap, hh, envX) => { const fila = []; const env = Object.assign({}, envX || {}); let wa766 = 0; const f = new Function('env', 'R', 'hh', 'ag', 'migZap640', 'nvConv', 'zrSidDe', 'zrEnvia', 'bmEnvia', 'cntMais', 'vidWa', 'diaCnt', 'log', 'wa766box', 'janela640', corpo.replace(/wa766/g, 'wa766box.n') + '\n; return manda;')(env, R, hh, Date.now(), async () => zap, async () => null, () => '', async () => ({ ok: false, txt: 'erro' }), async () => ({ ok: false }), async () => {}, async (e, h, fone, nome, tx) => { fila.push({ h, fone, tx }); return true; }, () => 1, async () => {}, { n: 0 }, async () => null); return { manda: f, fila }; };
let m = mk({ id: 1, passo: 0, fone: '5511900000000', nm: 'Ana', h: 'HASH' }, { ok: false, fechada: true }, 10);
let r = await m.manda('oi'); T('antigo Botmaker sem janela → WhatsApp Web', r.ok && r.via && m.fila.length === 1 && /^RPT_1_0_/.test(m.fila[0].h));
m = mk({ id: 2, passo: 1, fone: '5511900000001', nm: 'Bia' }, null, 10); r = await m.manda('oi'); T('sem conversa no Zap → WhatsApp Web', r.ok && m.fila.length === 1);
m = mk({ id: 3, passo: 0, fone: '5511900000002', nm: 'Cris', h: 'H' }, { ok: true }, 10); r = await m.manda('oi'); T('Zap saiu → não vai ao WhatsApp Web', r.ok && m.fila.length === 0);
m = mk({ id: 4, passo: 0, fone: '5511900000003', nm: 'Davi' }, null, 21); r = await m.manda('oi'); T('fora do horário → não vai', !r.ok && m.fila.length === 0);
m = mk({ id: 5, passo: 0, fone: '5511900000004', nm: 'Eva' }, null, 10, { B766: '0' }); r = await m.manda('oi'); T('B766 = 0 desliga', !r.ok && m.fila.length === 0);
console.log(`B766: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
