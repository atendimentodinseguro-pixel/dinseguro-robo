// B751: nota "PRECISA DO COMPUTADOR — digitar no Daycoval R$ X em Nx de R$ Y" vira pedido ROBO
import fs from 'fs'; const s = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = s.indexOf('const agPc751'); const j = s.indexOf('/* B751', i); const f = new Function(s.slice(i, j) + ' return agPc751;')();
const a = f('🧑‍💻 AGENTE NUVEM 19:12 — Moacir (CPF final 8104) ...\nSTEFANY: PENDENTE, PRECISA DO COMPUTADOR (desde 18/12) — digitar no Daycoval ou no Quero Mais: R$ 2.134,64 em 108x de R$ 48,32, conta do extrato');
const b = f('STEFANY: PENDENTE — anexar a CNH no Quali'); const c = f('digitar no Daycoval R$ 2.134,64 em 108x de R$ 48,32');
console.log(a, '|', b, '|', c); if (!/^ROBO: digitar no Daycoval os R\$ 2\.134,64 em 108x de R\$ 48,32 .*CPF final 8104/.test(a) || b || c) process.exit(1);
