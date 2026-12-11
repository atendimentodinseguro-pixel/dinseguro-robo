// Teste do robô 17.11 (era o 17.08 do ramo claude/robo-1412-port): trava 14.12 (link do C6 com mais de uma proposta aberta do mesmo CPF).
// Portabilidade + refin da port do C6 são UMA operação e ficam no mesmo link: o par não pode barrar o link nem pedir cancelamento.
// Roda o bloco de verdade (tirado do dinseguro-core.js) num mundo de mentira. Uso: node tools/teste_robo_1711.mjs dinseguro-core.js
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
{ const r = await roda([P(900000001, 10, 40000, '2026-12-10 19:14:40'), P(900000002, 9, 4000, '2026-12-10 19:14:41'), P(900000005, 1, 8000, '2026-12-01 09:00:00')]); T('par de portabilidade + uma proposta comum no mesmo link → barra e avisa que o par não se cancela pela metade', /3 propostas abertas/.test(r) && /nunca cancelar só uma das duas pernas/.test(r), r); }
{ const r = await roda([P(900000001, 10, 40000, '2026-12-10 09:00:00'), P(900000002, 9, 4000, '2026-12-10 19:14:41')]); T('portabilidade e refin criadas com horas de diferença → não é par: barra', /2 propostas abertas/.test(r), r); }
{ const r = await roda([P(900000001, 10, 40000, '2026-12-10 19:14:40'), P(900000002, 9, 4000, '2026-12-10 19:14:41'), P(900000006, 10, 30000, '2026-12-10 20:30:00'), P(900000007, 9, 3000, '2026-12-10 20:30:02')]); T('dois pares no mesmo link → barra', /4 propostas abertas/.test(r), r); }
{ const r = await roda([P(900000001, 10, 40000, '2026-12-10 19:14:40'), P(900000002, 9, 4000, '2026-12-10 19:14:41', { stage: 'canceled' })]); T('uma das duas cancelada → sobra 1 proposta: não barra (como antes)', r === '', r); }
{ const r = await roda([P(900000003, 1, 10151, '2026-11-28 10:00:00'), P(900000004, 1, 25149.57, '2026-11-30 15:00:00')], 'mensagem sem link nenhum'); T('mensagem sem link do C6 → a trava não age', r === '', r); }
// Mensagem da simulação da portabilidade no padrão novo (regra 13). Nome, valores e datas de mentira.
{ const a2 = s.indexOf("    const MES141 = ["); const b2 = s.indexOf("    const msgLink141 = ", a2); const BL2 = s.slice(a2, b2);
  const mk = (off) => new Function('GM_getValue', 'W141', BL2 + '\n  return W141.dinsTextoSimPort;')(k => (off && k === 'v1711sim_off') ? 1 : 0, {});
  const hoje = new Date(); const pv = '07/' + String(((hoje.getMonth() + 2) % 12) + 1).padStart(2, '0') + '/' + (hoje.getFullYear() + (hoje.getMonth() + 2 >= 12 ? 1 : 0));
  const j = { nome: 'MARIA DE TESTE', parcela: 300, banco: '104', prazoRefin: 108, primeiroVenc: pv, escolhida: { troco: 1234.5 } };
  const t = mk(0)(j);
  T('SIM texto novo: abre com "ótima notícia", troco e parcela em negrito, banco de origem pelo nome, prazo, SIM no fim', /^Maria, tenho uma ótima notícia pra você! 🎉/.test(t) && /\*R\$ 1\.234,50\*/.test(t) && /\*R\$ 300,00\*/.test(t) && /O C6 quita o seu contrato da Caixa/.test(t) && /\*108x\*/.test(t) && /Responde \*SIM\* que eu sigo com a sua proposta ✅$/.test(t), t);
  T('SIM texto novo: 1 mês sem desconto com o valor da parcela', /1 mês sem desconto: \*mais R\$ 300,00 no seu bolso\*/.test(t), t);
  T('SIM texto novo passa nas travas do robô: sem 👇, sem a palavra link, sem "já te mando"', !/👇|link|já te mando|vou te mandar/i.test(t), t);
  const t2 = mk(0)(Object.assign({}, j, { banco: '999', primeiroVenc: '' }));
  T('SIM sem data do 1º vencimento → sem linha de meses; banco desconhecido → "do seu banco atual"', !/sem desconto/.test(t2) && /contrato do seu banco atual/.test(t2) && !/1ª parcela só em/.test(t2), t2);
  const t3 = mk(1)(j); T('SIM chave v1711sim_off = 1 → volta o texto antigo', /fiz a simulação da sua portabilidade/.test(t3), t3); }
console.log('RESULTADO 17.11: ' + ok + ' certos · ' + ruim + ' errados'); process.exit(ruim ? 1 : 0);
