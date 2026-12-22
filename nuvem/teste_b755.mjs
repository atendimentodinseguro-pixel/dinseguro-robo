// Teste do B755 (AJUSTAR DADOS com troca sem assinar não vira "sem margem" nem empréstimo novo). Dados INVENTADOS. uso: node --no-warnings nuvem/teste_b755.mjs
import fs from 'node:fs';
const nomes = ['kvGet1438', 'kvPut1438', 'log', 'f2Remonta', 'f2Poe', 'f2Log', 'f2Ajusta', 'chamaClaude'];
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') +
  '\nexport { ncAbertas1688 };\nexport function __stub(n, f) { switch (n) {' + nomes.map(n => `case '${n}': ${n} = f; break;`).join(' ') + '} }\n';
const tmp = new URL('./.tmp_b755.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); let W; try { W = await import(tmp); } finally { fs.unlinkSync(tmp); }
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const CPF = '52998224725', hoje = new Date().toISOString().slice(0, 19);
const prop = (num, produto, parc, stage = 'awaiting_formalization') => ({ stage, customer: { cpf: CPF }, bank_reference: { proposal_number: num }, proposal: { bank: { name: 'Banco C6' }, product: { name: produto }, released_amount: 1000, installment_amount: parc, term: 108 }, dates: { created_at: hoje } });
let L = []; globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({ data: L }) });
// o trecho do AJUSTAR é executado do próprio worker, com as dependências trocadas
const ini = src.indexOf('if ((mm = cmd.match(/^AJUST(?:AR|E)'), fim = src.indexOf('\n', ini); const trecho = src.slice(ini, fim);
const roda = async (env, P) => { const R = { nao: '', remontou: 0, ajustou: null }; const cmd = 'AJUSTAR DADOS cpf=' + CPF + ' conta=104 0001 12345-6';
  const f = new Function('env', 'cmd', 'P', 'd', `return (async () => { const { ncAbertas1688, cpfOk1688, numL2, brl2, f2Remonta, f2Poe, f2Log, f2Ajusta, f2AjusteLe, nao } = d; const fone = '5500999990000', conv = 'c', semP = 'sem P'; let mm; ${trecho}\n })()`);
  await f(env, cmd, P, { ncAbertas1688: W.ncAbertas1688, cpfOk1688: () => true, numL2: x => +String(x || 0).replace(/\./g, '').replace(',', '.') || 0, brl2: x => String(x), f2Remonta: async () => { R.remontou++; return R.rem || { P: { cpf: CPF, banco: 'C6' } }; }, f2Poe: async () => {}, f2Log: async () => {}, f2Ajusta: async (e, p) => { R.ajustou = p; return ''; }, f2AjusteLe: () => ({}), nao: async m => { R.nao = m; } }); return R; };
L = [prop('T1', 'Port com Refin', 200), prop('T2', 'Refin da Port', 200)];
let r = await roda({}, null); T('só troca → devolve com o motivo certo, sem consultar margem', /TROCA\/REFIN/.test(r.nao) && /T1/.test(r.nao) && !r.remontou && !r.ajustou, r);
L = [prop('T1', 'Port com Refin', 200), prop('N1', 'Novo', 50)];
r = await roda({}, null); T('troca + novo → ajusta o NOVO, nunca a troca', !r.nao && r.ajustou && r.ajustou.proposta === 'N1', r);
L = [prop('N1', 'Novo', 50)];
r = await roda({}, null); T('só novo → como antes', !r.nao && r.ajustou && r.ajustou.proposta === 'N1', r);
L = [];
r = await roda({}, null); T('nada aberto → como antes', /não achei proposta SEM ASSINAR/.test(r.nao) && r.remontou === 1, r);
L = [prop('T1', 'Port com Refin', 200)];
r = await roda({ F2_AJTROCA: '0' }, null); T('F2_AJTROCA = 0 volta ao de antes', r.remontou === 1 && r.ajustou && r.ajustou.proposta === 'T1', r);
console.log(`B755: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
