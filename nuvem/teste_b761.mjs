// Teste do B761 (nuvem assume o pedido do Chrome em 1 min; "o Chrome fez" só com proposta nova). uso: TZ=UTC node --no-warnings nuvem/teste_b761.mjs (o Cloudflare roda em UTC)
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('async function ncTem1559'), j = src.indexOf('\n', src.indexOf('return a ?', i));
let lista = [];
const ncTem1559 = new Function('NC', 'fetch', 'ncEhAum', src.slice(i, j) + '\n; return ncTem1559;')('https://x', async () => ({ ok: true, json: async () => ({ data: lista }) }), () => false);
const br = ms => new Date(ms - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ');   // o New Corban grava created_at no horário de Brasília
const agora = Date.now(); const tRep = agora - 5 * 60000;
const prop = (num, criada) => ({ stage: 'in_progress', customer: { cpf: '11122233344' }, proposal: { product: { name: 'Margem Livre' } }, bank_reference: { proposal_number: num, bank_status: 'ANDAMENTO' }, dates: { created_at: br(criada) } });
lista = [prop('VELHA', agora - 20 * 60000)];
T('proposta errada de ANTES do repasse não conta como "o Chrome fez"', (await ncTem1559({}, '11122233344', undefined, undefined, tRep - 120000)) === '');
T('sem a data (chamada antiga) continua contando', /VELHA/.test(await ncTem1559({}, '11122233344')));
lista = [prop('VELHA', agora - 20 * 60000), prop('NOVA', agora - 60000)];
T('proposta criada depois do repasse conta', /NOVA/.test(await ncTem1559({}, '11122233344', undefined, undefined, tRep - 120000)));
T('f2Chrome passa a data do repasse (B761) e B761 = 0 volta ao antigo', /const n59 = await ncTem1559\(env, P\.cpf, undefined, undefined, String\(env\.B761 \|\| '1'\) !== '0' \? \(\+P\.tRep \|\| 0\) - 120000 : 0\);/.test(src));
T('espera do Chrome: 1 min com B761, 10 min sem, F2_ESPERA_MIN manda', /const esp9 = Math\.max\(1, \+env\.F2_ESPERA_MIN \|\| \(String\(env\.B761 \|\| '1'\) !== '0' \? 1 : 10\)\) \* 60000;/.test(src));
const esp = env => Math.max(1, +env.F2_ESPERA_MIN || (String(env.B761 || '1') !== '0' ? 1 : 10));
T('cálculo da espera', esp({}) === 1 && esp({ B761: '0' }) === 10 && esp({ F2_ESPERA_MIN: '5' }) === 5);
console.log(`B761: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
