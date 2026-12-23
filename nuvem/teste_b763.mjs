// Teste do B763 (cliente disse que desbloqueou → ordem de averbar do C6 também em AG DESBLOQ BNF). uso: TZ=UTC node --no-warnings nuvem/teste_b763.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const esp = (env, sd) => String(env.B763 || '1') !== '0' && !/AVERBE\s*J/i.test(sd) && /DESBLOQ|BLOQUEAD|CONSULTA\s+MARGEM/i.test(sd);
T('AG DESBLOQ BNF entra', esp({}, 'AG DESBLOQ BNF'));
T('AGUARDA DESBLOQ entra', esp({}, 'AGUARDA DESBLOQ BNF'));
T('CONSULTA MARGEM entra', esp({}, 'CONSULTA MARGEM'));
T('AVERBE JÁ segue o caminho antigo', !esp({}, 'AVERBE JA'));
T('anuência não entra', !esp({}, 'AGUARDA ANUENCIA'));
T('B763 = 0 desliga', !esp({ B763: '0' }, 'AG DESBLOQ BNF'));
T('a mesma regra está no código', src.includes("const esp763 = String(env.B763 || '1') !== '0' && !/AVERBE\\s*J/i.test(sd) && /DESBLOQ|BLOQUEAD|CONSULTA\\s+MARGEM/i.test(sd);"));
T('condição do C6 usa esp763', src.includes("if (/C6/i.test(bn) && (/AVERBE\\s*J/i.test(sd) || esp763) && nomeC) {"));
T('ordem mais longa para quem espera', src.includes("? 60000 : (esp763 ? 180000 : 120000)") /* B801: 1 em 1 min; B801 = 0 volta à ordem longa */);
T('sem radar procura pelo CPF', src.includes("/* B763: sem proposta no radar → C6 em andamento pelo CPF do atendimento */ if (!ids.length) return '';"));
console.log(`B763: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
