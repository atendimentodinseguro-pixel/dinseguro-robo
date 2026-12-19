// B705: margem menor do Multicorban vale acima da regra 'nunca fez empréstimo = R$ 567,35'. Dados fictícios.
import fs from 'fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2Calc };\n';
const tmp = new URL('./_t705.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO', n, JSON.stringify(x).slice(0, 300)); } };
const base = { especie: '42', situacao: 'ATIVO', ddb: '17/10/2015', idade: '52', beneficios: 1, contratos: [], margem: 0, nascimento: '01/01/1974', nome: 'TESTE', beneficio: '1234567890' };
const a = W.f2Calc(Object.assign({}, base, { margem: 0, mcMenor: 1 }));
T('Multicorban sem margem → não digita', !a.ok, a);
const b = W.f2Calc(Object.assign({}, base, { margem: 0 }));
T('sem o Multicorban (base desatualizada) → regra dos R$ 567,35 continua', b.ok && Math.abs((+b.marg || 0) - 567.35) < 0.01, b);
const c = W.f2Calc(Object.assign({}, base, { margem: 300, mcMenor: 1 }));
T('Multicorban com margem menor que 567,35 → usa a do Multicorban', c.ok && Math.abs((+c.marg || 0) - 300) < 0.01, c);
// B705b: Multicorban sem contrato e margem zerada = erro do Multicorban → não vale
{
  const s0 = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
  const a0 = s0.indexOf("if (RM && mcLiga('MC_MARGEM') && !f.extrLido) {"); let d = 0, k = s0.indexOf('{', a0); for (; k < s0.length; k++) { if (s0[k] === '{') d++; else if (s0[k] === '}') { d--; if (!d) break; } }
  const blk = s0.slice(a0, k + 1);
  const run = new Function('RM', 'f', 'env', 'x', 'f2Novo90', 'numL2', 'mcLiga', `return (async () => { let margMc = null; ${blk}; return { margMc, f }; })();`);
  const numL2 = t => parseFloat(String(t).replace(/\./g, '').replace(',', '.')) || 0; const x = { L: async () => {} }; const ml = () => true;
  const fc = { margem: 900, contratos: [] };
  let r = await run({ 'Margem disponível': 'R$ 0,00', __ctMc: 0 }, fc, {}, x, () => false, numL2, ml); T('MC sem contrato e margem zero → não vale (erro do Multicorban)', r.margMc === null && r.f.margem === 900 && !r.f.mcMenor, r);
  r = await run({ 'Margem disponível': 'R$ 12,50', __ctMc: 1 }, fc, {}, x, () => false, numL2, ml); T('MC com contrato e margem quase zero → vale', r.margMc === 12.5 && r.f.mcMenor === 1, r);
  r = await run({ 'Margem disponível': 'R$ 0,00', __ctMc: 0 }, fc, { MC_ZERO_ERRO: '0' }, x, () => false, numL2, ml); T('chave MC_ZERO_ERRO = 0 → vale como antes', r.margMc === 0, r);
}
console.log(`B705: ${ok} certos / ${er} errados`); process.exit(er ? 1 : 0);
