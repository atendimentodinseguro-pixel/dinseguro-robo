// Teste do robô 17.08: trava 14.12 (link do C6 com mais de uma proposta aberta do mesmo CPF).
// Portabilidade + refin da port do C6 são UMA operação e ficam no mesmo link: o par não pode barrar o link nem pedir cancelamento.
// Roda o bloco de verdade (tirado do dinseguro-core.js) num mundo de mentira. Uso: node tools/teste_robo_1708.mjs dinseguro-core.js
// CPF, números de proposta, valores e link aqui são de mentira.
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf('  async function c6LinkDup1412('); const b = s.indexOf('  async function trava1412(', a);
if (a < 0 || b < 0) { console.log('bloco da trava 14.12 não encontrado'); process.exit(1); }
const BL = s.slice(a, b);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
const LK = 'https://web.c6consig.com.br/AbCdEf123456';
const P = (num, prod, valor, criada, o) => Object.assign({ stage: 'awaiting_formalization', proposal: { bank: { id: 626 }, product: { id: prod }, released_amount: valor }, bank_reference: { proposal_number: String(num), formalization_link: LK, bank_status: 'PENDENTE' }, dates: { created_at: criada } }, o || {});
async function roda(props, texto) { const f = new Function('GM_getValue', 'ncReq', BL + '\n  return c6LinkDup1412;'); const fn = f(() => ({ CHAT0000000000000001: { cpf: '11144477735' } }), async () => ({ data: props })); return await fn('CHAT0000000000000001', texto === undefined ? 'Para assinar: ' + LK : texto); }
{ const r = await roda([P(900000001, 10, 40000, '2026-12-10 19:14:40'), P(900000002, 9, 4000, '2026-12-10 19:14:41')]); T('portabilidade (produto 10) + refin da port (produto 9) criadas juntas no mesmo link → NÃO barra', r === '', r); }
{ const r = await roda([P(900000001, 3, 40000, '2026-12-10 19:14:40'), P(900000002, 9, 4000, '2026-12-10 19:14:45')]); T('portabilidade no produto 3 + refin da port → NÃO barra', r === '', r); }
{ const r = await roda([P(900000003, 1, 10151, '2026-11-28 10:00:00'), P(900000004, 1, 25149.57, '2026-11-30 15:00:00')]); T('duas propostas comuns no mesmo link (caso que criou a trava) → barra como antes, sem falar de par', /2 propostas abertas do mesmo CPF/.test(r) && /900000003/.test(r) && /900000004/.test(r) && /cancelar as que não valem mais/.test(r) && !/PAR/.test(r), r); }
{ const r = await roda([P(900000001, 10, 40000, '2026-12-10 19:14:40'), P(900000002, 9, 4000, '2026-12-10 19:14:41'), P(900000005, 1, 8000, '2026-12-01 09:00:00')]); T('par de portabilidade + uma proposta comum no mesmo link → barra e avisa que o par não se cancela pela metade', /3 propostas abertas/.test(r) && /PAR: nunca cancelar só uma das duas/.test(r), r); }
{ const r = await roda([P(900000001, 10, 40000, '2026-12-10 09:00:00'), P(900000002, 9, 4000, '2026-12-10 19:14:41')]); T('portabilidade e refin criadas com horas de diferença → não é par: barra', /2 propostas abertas/.test(r), r); }
{ const r = await roda([P(900000001, 10, 40000, '2026-12-10 19:14:40'), P(900000002, 9, 4000, '2026-12-10 19:14:41'), P(900000006, 10, 30000, '2026-12-10 20:30:00'), P(900000007, 9, 3000, '2026-12-10 20:30:02')]); T('dois pares no mesmo link → barra', /4 propostas abertas/.test(r), r); }
{ const r = await roda([P(900000001, 10, 40000, '2026-12-10 19:14:40'), P(900000002, 9, 4000, '2026-12-10 19:14:41', { stage: 'canceled' })]); T('uma das duas cancelada → sobra 1 proposta: não barra (como antes)', r === '', r); }
{ const r = await roda([P(900000003, 1, 10151, '2026-11-28 10:00:00'), P(900000004, 1, 25149.57, '2026-11-30 15:00:00')], 'mensagem sem link nenhum'); T('mensagem sem link do C6 → a trava não age', r === '', r); }
console.log('RESULTADO 17.08: ' + ok + ' certos · ' + ruim + ' errados'); process.exit(ruim ? 1 : 0);
