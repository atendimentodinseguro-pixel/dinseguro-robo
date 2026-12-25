// Teste da B942 — o resultado da simulação de refin / margem pedida pelo agente chega ao agente pela chamada normal (chamaClaude de verdade). Dados inventados. Sem envio.
// uso: node --no-warnings nuvem/teste_b942.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import fs from 'node:fs'; import os from 'node:os';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {')
  .replace('async function agSai(', 'async function agSai(env, ag, it) { globalThis.G.api.push(it); return "fila"; }\nasync function agSai_orig(')
  .replace('async function agSoMudou(', 'async function agSoMudou() { return { tipo: "T", pula: false }; }\nasync function agSoMudou_orig(')
  .replace('async function fcFicha(', 'async function fcFicha() { return JSON.parse(JSON.stringify(globalThis.G.ficha)); }\nasync function fcFicha_orig(')
  .replace('async function portC6RefinApi(', 'async function portC6RefinApi() { globalThis.G.sim++; return globalThis.G.ra; }\nasync function portC6RefinApi_orig(')
  .replace(/const agenteApiOn = [^\n]+/, 'const agenteApiOn = () => true;').replace(/function agenteApiOn\(/, 'function agenteApiOn() { return true; }\nfunction agenteApiOn_orig(')
  + '\nexport { roboRefin, roboMargem };\n';
const tmp = os.tmpdir() + '/worker_b942_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } };
globalThis.fetch = async () => new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
const CPF = '52998224725', FONE = '5511900000942', CONV = 'c'.repeat(24), PED = 'simular no C6 o refinanciamento do contrato 90100000001 (parcela R$ 30,90) CPF ' + CPF, MAR = 'consultar a margem do CPF ' + CPF;
function mundo(o) { const kv = new Map(); globalThis.G = { api: [], sim: 0, ra: { ok: 1, troco: 929.14, prazo: 108, parcela: 30.9, tabela: '1' }, ficha: { beneficios: 1, nome: 'FULANO', nascimento: '24/09/1960', especie: '41', beneficio: '1234562150', renda: 2000, margem: 55, contratos: [] } };
  const env = Object.assign({ KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } } }, o || {});
  const passa = () => { for (const k of [...kv.keys()]) if (/^(fire_|ag_ult_|pede_claude|agente_t|pico_c)/.test(k)) kv.delete(k); }; return { env, kv, passa }; }
const P = { cpf: CPF, nome: 'Fulano' };
{ const w = mundo(); const r = await W.roboRefin(w.env, FONE, CONV, P, PED); const a = G.api[0] || {};
  T('caso real: a renovação aprovada chega ao agente', r === 1 && G.api.length === 1 && a.fone === FONE && a.conv === CONV && /APROVADO, cai na conta R\$ 929,14/.test(a.motivo), G.api); T('nada vai para o caminho antigo', !w.kv.has('pede_claude'));
  w.passa(); const r2 = await W.roboRefin(w.env, FONE, CONV, P, PED); T('mesmo pedido em 30 min → devolve o guardado sem simular', r2 === 1 && G.sim === 1 && G.api.length === 2 && /929,14/.test(G.api[1].motivo), [r2, G.sim, G.api.length]);
  w.passa(); G.ra.troco = 500; const r3 = await W.roboRefin(w.env, FONE, CONV, P, PED.replace('90100000001', '90100000002')); T('outro contrato → simula', r3 === 1 && G.sim === 2 && /500,00/.test(G.api[2].motivo), G.api[2]); }
{ const w = mundo(); w.kv.set('robor_' + FONE + '_90100000001', '1'); const r = await W.roboRefin(w.env, FONE, CONV, P, PED); T('simulação ainda em curso (trava 1) → como antes', r === 0 && !G.api.length && !G.sim); }
{ const w = mundo(); G.ra = { tec: 'HTTP 500' }; const r = await W.roboRefin(w.env, FONE, CONV, P, PED); T('erro técnico → tela, trava solta (B890)', r === 0 && !G.api.length && w.kv.get('robor_' + FONE + '_90100000001') === 'livre', [...w.kv]); }
{ const w = mundo(); const r = await W.roboMargem(w.env, FONE, CONV, P, MAR); T('margem chega ao agente', r === 1 && G.api.length === 1 && /NUVEM CONSULTOU A MARGEM AGORA/.test(G.api[0].motivo) && /55,00/.test(G.api[0].motivo), G.api);
  w.passa(); const r2 = await W.roboMargem(w.env, FONE, CONV, P, MAR); T('margem repetida → devolve a guardada', r2 === 1 && G.api.length === 2, [r2, G.api.length]); }
{ const w = mundo({ B942: '0' }); const r = await W.roboRefin(w.env, FONE, CONV, P, PED); T('B942 = 0 volta ao caminho antigo', r === 1 && !G.api.length && w.kv.has('pede_claude') && w.kv.get('robor_' + FONE + '_90100000001') === '1', [...w.kv.keys()]); w.passa(); T('B942 = 0: repetido → tela', await W.roboRefin(w.env, FONE, CONV, P, PED) === 0); }
console.log('B942: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
