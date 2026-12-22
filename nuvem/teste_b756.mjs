// Teste do B756 (proposta velha de cliente que já recebeu não é cobrada). uso: node --no-warnings nuvem/teste_b756.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('function pago756'), j = src.indexOf('async function anuWaVarre', i);
const pago756 = new Function(src.slice(i, j) + '; return pago756;')();
const prop = (id, cpf, banco, stage, form, pago, num) => ({ id, stage, customer: { cpf }, proposal: { bank: { id: banco } }, bank_reference: { proposal_number: num }, dates: { formalization_date: form, created_at: form, payment_date: pago } });
const velha = prop(1, '111', 935, 'in_progress', '2026-11-30 14:59:00', null, 'V1');
const PG = [prop(2, '111', 935, 'paid', '2026-11-21 20:11:00', '2026-11-30 15:20:00', 'P1'), prop(3, '111', 935, 'paid', '2026-12-16 13:37:00', '2026-12-17 20:55:00', 'P2')];
T('cliente que recebeu depois da assinatura desta → sobra', /^nº P1 paga em 30\/11$/.test(pago756({}, velha, PG)));
T('paga ANTES da assinatura desta não conta', pago756({}, velha, [prop(2, '111', 935, 'paid', '2026-11-01 10:00:00', '2026-11-20 10:00:00', 'P0')]) === '');
T('outro banco não conta', pago756({}, velha, [prop(2, '111', 33, 'paid', '2026-12-01 10:00:00', '2026-12-05 10:00:00', 'C6')]) === '');
T('outro CPF não conta', pago756({}, velha, [prop(2, '222', 935, 'paid', '2026-12-01 10:00:00', '2026-12-05 10:00:00', 'X')]) === '');
T('sem pagas → cobra normal', pago756({}, velha, []) === '' && pago756({}, velha, undefined) === '');
T('B756 = 0 desliga', pago756({ B756: '0' }, velha, PG) === '');
T('varredura guarda as pagas e pula a sobra', /else if \(p && p\.stage === 'paid'\) \(L\.pg756 = L\.pg756 \|\| \[\]\)\.push\(p\); \}\);   \/\* B756 \*\//.test(src) && /if \(!fase\) continue; \{ const pg756 = pago756\(env, p, L\.pg756\); if \(pg756\) \{/.test(src));
T('a sobra é pulada antes do aviso LIGAR e da fila', src.indexOf('const pg756 = pago756(env, p, L.pg756)') < src.indexOf("await ligar755(env, { id: p.id, fase"));
console.log(`B756: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
