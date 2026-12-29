// Teste SEM ENVIO da B675 (a OFERTA COMPLETA de quem tem margem também leva o aumento). uso: node --no-warnings nuvem/teste_b675.mjs
process.env.TZ = 'America/Sao_Paulo';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { aumNaOferta675 };\n';
fs.writeFileSync('/tmp/worker_b675_teste.mjs', src); const W = await import('/tmp/worker_b675_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
const KVm = new Map(); const env0 = { B1216: '0', /* regra nova: teste_b1216 */ KV: { async get(k) { return KVm.has(k) ? KVm.get(k) : null; }, async put(k, v) { KVm.set(k, String(v)); }, async delete() {}, async list() { return { keys: [] }; } } };
globalThis.fetch = async () => new Response('{}', { status: 200 });
const P = (it) => ({ fone: '5592900000000', fEnvio: '5592900000000', sid: 's', conv: 'c'.repeat(24), nome: 'Fulano', cpf: '11144477735', banco: 'FACTA', oferta: { itens: it || [{ n: 1, tipo: 'margem', valor: 10600, banco: 'FACTA' }, { n: 2, tipo: 'port', valor: 1200 }] } });
const juntoOk = calls => async (env, x, f, Pp) => { calls.push({ x, f }); Pp.oferta.itens.push({ n: Pp.oferta.itens.length + 1, tipo: 'aumento', valor: 900, parcela: 42 }); return true; };
// 1. com margem + troca e ficha com o valor do benefício → aumento entra
{ const c = []; const p = P(); const r = await W.aumNaOferta675(env0, p, { valorBeneficio: 2500, idade: 71, especie: '42' }, '11144477735', null, { junto: juntoOk(c) });
  T('B675 oferta com margem + troca → aumento entra', r === true && p.oferta.itens.some(y => y.tipo === 'aumento') && c.length === 1, p.oferta.itens); T('B675 passa o CPF e o telefone', c[0] && c[0].x.cpf === '11144477735' && c[0].x.fone === '5592900000000'); }
// 2. sem a ficha → lê a ficha e usa
{ const c = []; const p = P(); let lida = 0; const r = await W.aumNaOferta675(env0, p, {}, '11144477735', null, { junto: juntoOk(c), ficha: async () => { lida++; return { valorBeneficio: 1621, idade: 70, especie: '41' }; } });
  T('B675 sem ficha → lê a ficha e o aumento entra', r === true && lida === 1 && c[0].f.valorBeneficio === 1621, { r, lida }); }
// 3. ficha não lida → não entra (sem inventar)
{ const c = []; const p = P(); const r = await W.aumNaOferta675(env0, p, null, '11144477735', null, { junto: juntoOk(c), ficha: async () => ({ erro: 'x' }) }); T('B675 sem o valor do benefício → não entra', r === false && c.length === 0); }
// 4. empréstimo novo na Qualibank → não entra (igual ao bônus)
{ const c = []; const p = P([{ n: 1, tipo: 'margem', valor: 5000, banco: 'QUALIBANK' }, { n: 2, tipo: 'port', valor: 800 }]); const r = await W.aumNaOferta675(env0, p, { valorBeneficio: 2500 }, '11144477735', null, { junto: juntoOk(c) }); T('B675 margem na Qualibank → sem aumento', r === false && c.length === 0); }
// 5. já tem aumento na oferta → não duplica
{ const c = []; const p = P([{ n: 1, tipo: 'port', valor: 800 }, { n: 2, tipo: 'aumento', valor: 900 }]); const r = await W.aumNaOferta675(env0, p, { valorBeneficio: 2500 }, '11144477735', null, { junto: juntoOk(c) }); T('B675 já tem aumento → não duplica', r === false && c.length === 0); }
// 6. fora da régua (junto devolve false) → oferta segue sem aumento
{ const p = P(); const r = await W.aumNaOferta675(env0, p, { valorBeneficio: 2500 }, '11144477735', null, { junto: async () => false }); T('B675 fora da régua → oferta continua igual', r === false && p.oferta.itens.length === 2); }
// 7. chave
{ const c = []; const p = P(); const r = await W.aumNaOferta675(Object.assign({ AUM_OFERTA: '0' }, env0), p, { valorBeneficio: 2500 }, '11144477735', null, { junto: juntoOk(c) }); T('B675 AUM_OFERTA = 0 → como antes', r === false && c.length === 0); }
// 8. a função está ligada na oferta completa
T('B675 chamada dentro da f2Oferta', /OFERTA COMPLETA: ' \+ it9\.map[^\n]*aumNaOferta675\(env, P, f, cpf, L\)/.test(fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8')));
console.log(`RESULTADO: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
