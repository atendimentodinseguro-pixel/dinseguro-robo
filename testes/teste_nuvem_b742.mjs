// B742/B744: pedido fechado com proposta paga há pouco e sem pós-venda → f2Pago; paga há muito ou pós-venda já na conversa → não
import fs from 'fs'; const src = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = src.indexOf('async function f2PagoFim742('); const j = src.indexOf('/* B742 (Rômulo', i); const code = src.slice(i, j);
const linhas = ['Q1', 'Q2', 'Q3', 'Q4'].map((p, k) => ({ v: JSON.stringify({ fone: String(k), proposta: p, cpf: '1' + k, conv: 'c' + k, tLink: 1, pos: p === 'Q2' ? { t: 1 } : undefined }) }));
const ag = Date.now(); const br = t => new Date(t - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
const nc = { Q1: { stage: 'paid', pg: ag - 3600000 }, Q2: { stage: 'paid', pg: ag - 3600000 }, Q3: { stage: 'paid', pg: ag - 5 * 864e5 }, Q4: { stage: 'paid', pg: ag - 3600000 } };
const fetch = async (u) => { const cpf = /search=(\d+)/.exec(u)[1]; const p = 'Q' + (+cpf.slice(-1) + 1); return { ok: true, json: async () => ({ data: [{ stage: nc[p].stage, bank_reference: { proposal_number: p }, dates: { payment_date: br(nc[p].pg) } }] }) }; };
const zrGet = async (e, u) => ({ j: { messages: u.includes('c3') ? [{ createdAt: new Date(ag - 1800000).toISOString(), t: 'Parabéns! Seu empréstimo foi aprovado e o valor será enviado para a sua conta' }] : [] } });
const kv = {}; const pagos = []; const env = { DB: { prepare: () => ({ bind: () => ({ all: async () => ({ results: linhas }) }) }) } };
const fn = new Function('kvGet1438', 'kvPut1438', 'f2Log', 'f2Pago', 'log', 'fetch', 'NC', 'so2', 'zrGet', 'f2TxtMsg', code + '; return f2PagoFim742;')(async (e, k) => kv[k], async (e, k, v) => { kv[k] = v; }, async () => {}, async (e, P) => { pagos.push(P.proposta); }, async () => {}, fetch, 'https://nc', x => String(x).replace(/\D/g, ''), zrGet, m => m.t);
const n = await fn(env); console.log(n, pagos.join()); if (n !== 1 || pagos.join() !== 'Q1') process.exit(1);
