// Teste do trecho novo do robô 16.97 (a batida conta à nuvem os avisos AVN_ que saíram / não saíram pelo WhatsApp Web). Uso: node tools/teste_robo_1697.mjs dinseguro-core.js
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, JSON.stringify(d)); } };
const a = s.indexOf("(() => { try { const f97 = GM_getValue('wa_fila'"); const b = s.indexOf("/* 16.97: avisos da nuvem pelo WhatsApp Web", a); const trecho = s.slice(a, b).trim();
const roda = (fila, ag) => { const st = { f: JSON.parse(JSON.stringify(fila)), grav: 0 }; const GM_getValue = (k, d) => k === 'wa_fila' ? st.f : d; const GM_setValue = (k, v) => { if (k === 'wa_fila') { st.f = v; st.grav++; } }; st.r = new Function('GM_getValue', 'GM_setValue', 'ag', 'return ' + trecho)(GM_getValue, GM_setValue, ag); return st; };
const ag = 1e12, M = 60000;
let r = roda([{ hash: 'AVN_a', estado: 'enviado', criado: ag - 2 * M }, { hash: 'AVN_b', estado: 'erro', criado: ag - 3 * M }, { hash: 'AVN_c', estado: 'pendente', criado: ag - 1 * M }, { hash: 'PAGO_1', estado: 'enviado', criado: ag - M }, { hash: 'AVISO_x_1', estado: 'erro', criado: ag - M }], ag);
T('enviado → waOk; erro → waErro; pendente novo espera; fila de cliente e aviso do próprio robô ficam de fora', JSON.stringify(r.r) === JSON.stringify({ waOk: ['AVN_a'], waErro: ['AVN_b'] }) && r.grav === 0, r);
r = roda([{ hash: 'AVN_c', estado: 'pendente', criado: ag - 5 * M }], ag);
T('aviso da nuvem pendente há 5 min → vence aqui e vai em waErro (a nuvem manda pelo modelo)', r.f[0].estado === 'vencido' && r.grav === 1 && JSON.stringify(r.r) === JSON.stringify({ waOk: [], waErro: ['AVN_c'] }), r);
r = roda([{ hash: 'PAGO_1', estado: 'pendente', criado: ag - 50 * M }], ag);
T('mensagem de cliente pendente NÃO vence por aqui', r.f[0].estado === 'pendente' && r.grav === 0 && JSON.stringify(r.r) === '{}', r);
r = roda([{ hash: 'AVN_a', estado: 'enviado', criado: ag - 50 * M }], ag);
T('aviso antigo (50 min) não é mais contado', JSON.stringify(r.r) === '{}', r);
r = roda([], ag); T('fila vazia → nada', JSON.stringify(r.r) === '{}', r);
console.log('ROBÔ 16.97:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
