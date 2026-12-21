// B742: pedido fechado com proposta paga e sem pós-venda → f2Pago
import fs from 'fs'; const src = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = src.indexOf('async function f2PagoFim742('); const j = src.indexOf('/* B742 (Rômulo', i); const code = src.slice(i, j);
const linhas = [{ v: JSON.stringify({ fone: '1', proposta: 'Q1', cpf: '1', tLink: 1, banco: 'QUALI' }) }, { v: JSON.stringify({ fone: '2', proposta: 'Q2', cpf: '2', tLink: 1, pos: { t: 1 } }) }, { v: JSON.stringify({ fone: '3', proposta: 'Q3', cpf: '3', tLink: 1 }) }];
const kv = {}; const pagos = [];
const env = { DB: { prepare: () => ({ bind: () => ({ all: async () => ({ results: linhas }) }) }) } };
const fn = new Function('kvGet1438', 'kvPut1438', 'f2Assinou', 'f2Log', 'f2Pago', 'log', code + '; return f2PagoFim742;')(async (e, k) => kv[k], async (e, k, v) => { kv[k] = v; }, async (e, P) => (P.proposta === 'Q1' ? 'paid' : 'ass'), async () => {}, async (e, P) => { pagos.push(P.proposta); }, async () => {});
const n = await fn(env); const n2 = await fn(env);
console.log(n, pagos.join(), '| 2ª rodada', n2); if (n !== 1 || pagos.join() !== 'Q1' || n2 !== 0) process.exit(1);
