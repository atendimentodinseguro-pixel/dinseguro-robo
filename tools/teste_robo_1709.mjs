// Teste do robô 17.09: o 16.71 deixa digitar proposta nova quando a antiga só espera assinatura e o cliente pediu OUTRO valor.
// Roda o bloco de verdade (tirado do dinseguro-core.js) num mundo de mentira. Uso: node tools/teste_robo_1709.mjs dinseguro-core.js
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf('if (!o.permiteNova1671) {'); const b = s.indexOf('/* 16.71 (Stefany 08/12 17:17', a);
if (a < 0 || b < 0) { console.log('bloco não achado'); process.exit(1); }
const BL = s.slice(a, b);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
const brl = n => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const so = x => String(x || '').replace(/\D/g, '');
const hoje = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
const prop = (st, stage, v) => ({ stage, customer: { cpf: '52998224725' }, bank_reference: { bank_status: st, proposal_number: '125000001' }, proposal: { bank: { name: 'FACTA' }, released_amount: v }, dates: { created_at: hoje } });
async function roda(props, novo, gm) { const diar = []; const G = gm || {}; const f = { cpf: '52998224725', nome: 'TESTE' }; const o = {}; const of = { released_amount: novo };
  const fn = new Function('o', 'f', 'of', 'so', 'brl', 'ncReq', 'GM_getValue', 'diario', 'return (async () => { ' + BL + ' })();');
  try { await fn(o, f, of, so, brl, async () => ({ data: props }), (k, d) => (k in G ? G[k] : d), (n, t) => diar.push(t)); return { passou: 1, diar }; } catch (e) { return { passou: 0, erro: String(e.message), diar }; } }
let r = await roda([prop('PENDENTE FORMALIZACAO', 'awaiting_formalization', 45419.88)], 30000);
T('só esperando assinatura + valor novo diferente → digita a nova', r.passou === 1 && /17\.09/.test(r.diar.join(' ')), r);
r = await roda([prop('PENDENTE FORMALIZACAO', 'awaiting_formalization', 45419.88)], 45391.89);
T('só esperando assinatura + MESMO valor (diferença até 2%) → barra como antes (manda o link da que existe)', r.passou === 0 && /16\.71/.test(r.erro), r);
r = await roda([prop('AGUARDANDO AVERBACAO', 'in_progress', 45419.88)], 30000);
T('proposta já assinada/em andamento + valor diferente → barra como antes', r.passou === 0 && /16\.71/.test(r.erro), r);
r = await roda([prop('PENDENTE FORMALIZACAO', 'awaiting_formalization', 45419.88), prop('AGUARDANDO AVERBACAO', 'in_progress', 20000)], 30000);
T('uma esperando assinatura e outra em andamento → barra', r.passou === 0, r);
r = await roda([prop('PENDENTE FORMALIZACAO', 'awaiting_formalization', 45419.88)], 30000, { v1709_off: 1 });
T('GM v1709_off = 1 → como antes (barra)', r.passou === 0 && /16\.71/.test(r.erro), r);
r = await roda([], 30000);
T('sem proposta recente → digita, sem anotação', r.passou === 1 && !r.diar.length, r);
console.log('ROBÔ 17.09:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
