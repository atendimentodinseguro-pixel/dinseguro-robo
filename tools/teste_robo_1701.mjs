// Teste do robô 17.01: chamado do robô de cliente do Zap (hash ZR…) vai à nuvem com o telefone. Uso: node tools/teste_robo_1701.mjs dinseguro-core.js
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf('const zr01 = '); const b = s.indexOf('break;', a); const FN = s.slice(a, b);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
const roda = ln => { const m = ln.match(/^(\S*)\s+([A-Z0-9]{6,})\s+·\s+([A-Za-z_]+)/); let alvo = null; const kk = 'u'; eval(FN); return alvo; };
let r = roda('⏰ ZR00005561900001111 · RETORNO_COMBINADO · Zap Responder h=ZR00005561900001111 · Fulano: fechou');
T('hash ZR no chamado → telefone e Zap Responder', r && r.fone === '5561900001111' && r.plat === 'Zap Responder', r);
r = roda('⏰ ZR0000 · RETORNO_COMBINADO · Zap Responder h=ZR00005561900001111 · Fulano');
T('hash curto, mas h=ZR… no texto → telefone', r && r.fone === '5561900001111' && r.plat === 'Zap Responder', r);
r = roda('SONIA 8A11M9 · espera_vigia_4h 241min · proposta gravada');
T('Botmaker (hash sem ZR) → continua sem telefone', r && r.fone === '' && /Botmaker/.test(r.plat), r);
console.log('ROBÔ 17.01:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
