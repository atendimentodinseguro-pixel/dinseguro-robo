// REV_PORT (23/12): a reanálise B759 não oferece troca já em andamento. Dados falsos.
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W || new URL('./worker.js', import.meta.url), 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
const i = src.indexOf('async function rev759Varre(env)'), corpo = src.slice(i, src.indexOf('\nconst JOBF = {', i));
const br = ms => new Date(ms - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' '); const hoje = br(Date.now() - 60000);
const pago = { stage: 'paid', dates: { payment_date: hoje, created_at: hoje }, customer: { cpf: '12345678901', phones: [{ area_code: '31', number: '999990000' }] }, proposal: { product: { name: 'Margem Livre' }, installment_amount: 220 } };
const P = (nome, parc, stage = 'in_progress', cria = hoje) => ({ stage, dates: { created_at: cria }, proposal: { product: { name: nome }, installment_amount: parc } });
const C = (n, parcela) => ({ contrato: n, bancoNome: 'BANCO', parcela, bancos: { QUALI: {} }, troco: 1000 });
async function roda(props, cts, env = {}) { const g = { notas: [], logs: [], ag: 0, put: [] };
  const ctx = { kvGet1438: async () => null, kvPut1438: async (e, k, v, o) => { g.put.push([k, o.expirationTtl]); }, ncReq2: async (e, m, u) => { if (/search=/.test(u)) { if (!props) throw new Error('429'); return { data: props }; } return { data: [pago], meta: {} }; }, cntMais: async () => {}, portDeps: () => ({ kvLe: async () => null }),
    portPrevia: async () => ({ contratos: cts, refin: [], avisos: [] }), log: async (e, c, l) => g.logs.push(l), nvConv: async () => ({ _id: 'c' }), nvNota: async (e, x, t) => g.notas.push(t), zrSidDe: () => 's', brl2: v => (+v).toFixed(2), horaBR: () => 10, f2Pega: async () => null, chamaClaude: async () => { g.ag++; } };
  await new Function(...Object.keys(ctx), corpo + '; return rev759Varre;')(...Object.values(ctx))({ DB: 1, REV_OPORT: '1', ...env }); return g; }
const dois = [C('A1', 220), C('B2', 184.54)]; const par = p => [P('Port com Refin', p), P('Refin da Port', p)];
let g = await roda([pago, ...par(220), ...par(184.54)], dois); T('caso real: as 2 em andamento → nada', !g.notas.length && !g.ag && /nenhuma troca/.test(g.logs.join()), g);
g = await roda([pago, ...par(220)], dois); T('só 1 em andamento → oferece a outra', g.ag === 1 && /B2/.test(g.notas[0]) && !/A1/.test(g.notas[0]), g);
g = await roda([pago, ...par(220)], [C('A1', 220), C('A2', 220)]); T('2 contratos de mesma parcela e 1 troca → sobra 1', g.ag === 1 && (g.notas[0].match(/troca do contrato/g) || []).length === 1, g);
g = await roda([pago, P('Port com Refin', 220, 'canceled')], [C('A1', 220)]); T('cancelada não conta', g.ag === 1, g);
g = await roda([pago], [C('A1', 220)]); T('empréstimo novo de mesma parcela não conta', g.ag === 1, g);
g = await roda([pago, P('Portabilidade', 220, 'in_progress', br(Date.now() - 100 * 864e5))], [C('A1', 220)]); T('troca antiga não conta', g.ag === 1, g);
g = await roda([pago, P('Portabilidade', 220, 'awaiting_formalization')], [C('A1', 220)]); T('esperando assinatura conta', !g.ag, g);
g = await roda(null, dois); T('leitura falhou → não oferece e tenta de novo logo', !g.ag && !g.notas.length && g.put.some(x => /^rev759:/.test(x[0]) && x[1] === 1500), g);
g = await roda([pago, ...par(220)], dois, { REV_PORT: '0' }); T('chave desligada volta ao de antes', g.ag === 1 && /A1/.test(g.notas[0]), g);
console.log(`ENG2312V: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
