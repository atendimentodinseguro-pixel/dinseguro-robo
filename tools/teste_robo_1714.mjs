// Teste do robô 17.14: refazer usa a conta completa da proposta anterior do mesmo CPF.
// Roda a função de verdade (tirada do dinseguro-core.js) com o New Corban de mentira. Uso: node tools/teste_robo_1714.mjs dinseguro-core.js
// CPF, contas e números aqui são de mentira.
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf('  async function contaAnt1714(cpf)'); const b = s.indexOf('  window.dinsContaAnt = contaAnt1714;', a);
const FN = s.slice(a, b);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
const so = v => String(v == null ? '' : v).replace(/\D/g, '');
const hoje = new Date(); const dt = dias => new Date(hoje.getTime() - dias * 864e5 - 3 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const prop = (dias, pay, num) => ({ customer: { cpf: '12345678909' }, dates: { created_at: dt(dias) }, payment: pay, bank_reference: { proposal_number: num } });
const roda = async lista => { const f = new Function('so', 'ncReq', FN + '\nreturn contaAnt1714;')(so, async () => ({ data: lista })); return f('123.456.789-09'); };

let r = await roda([prop(0, { bank_code: 389, branch: '0001', account: '1', account_digit: '1', type: 'CONTA_CORRENTE' }, 'B'), prop(0.2, { bank_code: 389, branch: '0001', account: '7654321', account_digit: '0', type: 'CONTA_CORRENTE' }, 'A')]);
T('pula a conta "1-1" e pega a completa da proposta anterior', r && r.banco === '389' && r.conta === '76543210' && r.de === 'A' && r.tipo_conta === 'CORRENTE', r);
r = await roda([prop(0, { bank_code: 104, branch: '0001', account: '111113', account_digit: '1', type: 'CONTA_POUPANCA' }, 'C')]);
T('aleatória da Caixa não conta', r === null, r);
r = await roda([prop(40, { bank_code: 341, branch: '1234', account: '55555', account_digit: '5', type: 'CONTA_CORRENTE' }, 'D')]);
T('proposta de mais de 30 dias não conta', r === null, r);
r = await roda([prop(1, { bank_code: 104, branch: '1234', account: '00012345', account_digit: '6', type: 'CONTA_POUPANCA' }, 'E')]);
T('poupança real da Caixa vale, com o tipo certo', r && r.banco === '104' && r.tipo_conta === 'POUPANCA' && r.agencia === '1234', r);
const f2 = new Function('so', 'ncReq', FN + '\nreturn contaAnt1714;')(so, async () => { throw new Error('fora'); });
T('New Corban fora → não inventa conta', (await f2('12345678909')) === null);
r = await roda([prop(0, { bank_code: 237, branch: '0001', account: '000001', account_digit: '1', type: 'CONTA_CORRENTE' }, 'F')]);
T('17.18: conta montada pela agência (000001) não conta', r === null, r);
T('o pedido de refazer chama a função e respeita a chave v1714_off', /v1714_off/.test(s) && /ca14 = await contaAnt1714\(x31\.cpf\)/.test(s));
console.log('RESULTADO 17.14:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
