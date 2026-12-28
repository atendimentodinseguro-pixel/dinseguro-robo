// Teste da B1183 — o chamado do agente diz "aumento do salário do INSS" quando o item da oferta é o aumento (antes saía "troca do contrato").
// uso: TZ=UTC node --no-warnings nuvem/teste_b1183.mjs   (W8SRC=/caminho testa outra cópia do worker) · código REAL da nuvem, dados inventados
import fs from 'node:fs';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const ARQ = '/tmp/worker_b1183_' + process.pid + '.mjs';
const CHAMA = 'async function chamaClaude(env, ag, fone, nome, conv, motivo, txt, plat, velho) {'; if (SRC.split(CHAMA).length !== 2) throw new Error('chamaClaude mudou de forma');
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1183 = {').replace(CHAMA, CHAMA + ' if (globalThis.__cham) { globalThis.__cham.push(String(motivo)); return; }') + '\nexport { f2Gente };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
globalThis.fetch = async () => new Response('{}', { status: 404, headers: { 'content-type': 'application/json' } }); const KV = new Map();
const env = x => Object.assign({ ZR_API_KEY: 'k', KV: { async get(k) { return KV.get(k) ?? null; }, async put(k, v) { KV.set(k, String(v)); }, async delete(k) { KV.delete(k); } } }, x || {});
const P = (itens, mais) => Object.assign({ fone: '5511900001183', conv: 'c'.repeat(24), sid: '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', st: 'espera', nome: 'FULANA DE TAL', oferta: Object.assign({ itens, t: Date.now() }, (mais || {}).of || {}) }, (mais || {}).p || {});
const I = [{ n: 1, tipo: 'port', origem: 'PARATI', valor: 300 }, { n: 2, tipo: 'refin', banco: 'C6', valor: 900 }, { n: 3, tipo: 'aumento', banco: 'FACTA', valor: 1797.18 }, { n: 4, tipo: 'margem', banco: 'FACTA', valor: 5000 }];
const chama = async (p, x) => { globalThis.__cham = []; try { await W.f2Gente(env(x), p, 'respondeu à oferta completa: outra resposta'); } catch (e) { globalThis.__cham.push('ERRO ' + e.message); } return globalThis.__cham.join(' | '); };
let m = await chama(P(I)); T('o aumento sai com o nome dele', /3\) aumento do salário do INSS a partir de R\$ 1\.797,18/.test(m), m); T('a troca, a renovação e o empréstimo novo seguem iguais', /1\) troca do contrato PARATI a partir de R\$ 300,00; 2\) renovação do contrato com o C6 a partir de R\$ 900,00/.test(m) && /4\) empréstimo novo a partir de R\$ 5\.000,00/.test(m), m); T('nenhuma "troca do contrato" sem nome', !/troca do contrato {1,2}a partir/.test(m), m);
m = await chama(P(I, { of: { quer: [1, 2, 4] } })); T('escolheu tudo menos o aumento: a cesta diz que falta o aumento', /CESTA INCOMPLETA[^→]*3\) aumento do salário do INSS/.test(m), m);
m = await chama(P(I), { B1183: '0' }); T('B1183 = 0: como era', /3\) troca do contrato {2}a partir de R\$ 1\.797,18/.test(m), m);
console.log('B1183:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
