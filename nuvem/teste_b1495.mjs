// B1495 (falha 6706): OFERTA AUMENTO NB <benefício> para cliente com dois benefícios. SEM ENVIO; dados inventados; mundo do teste_b1230.mjs.
// uso: node --no-warnings nuvem/teste_b1495.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), WK = path.resolve(process.env.WORKER || path.join(AQUI, 'worker.js'));
const t0 = fs.readFileSync(path.join(AQUI, 'teste_b1230.mjs'), 'utf8'), c1 = t0.indexOf('const J = h =>'); if (c1 < 0) throw new Error('teste_b1230 mudou');
let c = t0.slice(0, c1); const um = (a, b) => { if (c.split(a).length !== 2) throw new Error('molde: ' + a); c = c.replace(a, () => b); }; um("new URL('./worker.js', import.meta.url).pathname", JSON.stringify(WK));
um("troca('export default {', 'const WK = {');", "troca('export default {', 'const WK = {'); troca('async function fcFicha(cpf, post) {', 'async function fcFicha(cpf, post) { return globalThis.__FC;'); troca('async function ben1268(env, fone, nb) {', 'async function ben1268(env, fone, nb) { return (globalThis.__EX || {})[nb] || null;');");
c += `
const PE = '2222221992', CT = (n, x) => ({ banco: n, agencia: '0001', conta: x, tipo: 'corrente', completa: 1, corrente: 1 });
const fc = (o = {}, p = {}) => Object.assign({ nome: 'MARIA TESTE', nascimento: '10/05/1969', idade: 57, beneficio: NB, especie: '32', situacao: 'ATIVO', representante: 'Não', valorBeneficio: 1900, margem: 0.02, ddb: '01/01/2025', conta: CT('001', '111111'), cadastro: { nome: 'MARIA TESTE', cep: '01001000', endereco: 'PRACA', numero: '1', bairro: 'SE', cidade: 'SAO PAULO', uf: 'SP', genero: 'F' }, outrosF: [Object.assign({ nome: 'MARIA TESTE', nascimento: '10/05/1969', idade: 57, beneficio: PE, especie: '21', situacao: 'ATIVO', representante: 'Não', valorBeneficio: 2400, margem: 0, ddb: '05/06/2015', conta: CT('237', '222222') }, p)] }, o);
const EX = { [PE]: { base: 2400, disp: 0 }, [NB]: { base: 1900, disp: -50 } }, saiu = M => M.S.zap.some(x => /aumento/i.test(x) && /SIM/.test(x));
const roda = async (cmd, o = {}) => { globalThis.__FC = o.fc || fc(); globalThis.__EX = o.ex || EX; return await (await mundo(o)).pede(cmd); }; let M;
for (const cmd of ['OFERTA AUMENTO NB ' + PE, 'OFERTA AUMENTO NB 222.222.199-2', 'OFERTA AUMENTO PELO BENEFÍCIO FINAL 1992', 'OFERTA AUMENTO NB 1992', 'OFERTA DO AUMENTO DE SALÁRIO NB: ' + PE]) {
  M = await roda(cmd); const A = M.aum() || {}, B = globalThis.__B[0] || {}; T('oferta pela pensão: ' + cmd, saiu(M) && A.st === 'oferta' && A.ficha.beneficio === PE && A.ficha.renda === 2400 && A.ficha.ddb === '05/06/2015' && A.esp === '21' && A.conta.conta === '222222' && A.contaOutro.conta === '111111' && A.cpf === CPF && M.cnt('b1495_nb') === 1, [A, M.S.zap, M.log().slice(-500)]);
  T('simula com o benefício e a parcela da pensão', B.ficha && B.ficha.beneficio === PE && B.parc > 20 && B.banco === 'QUALIBANK' && B.ficha.cep === '01001000' && B.ficha.nascimento === '10/05/1969', B); }
M = await roda('OFERTA AUMENTO NB ' + NB); T('pelo NB da invalidez com 57 anos → fora da régua', !saiu(M) && /invalidez abaixo de 60/.test(M.log()), M.log().slice(-300));
M = await roda('OFERTA AUMENTO NB 3333333333'); T('benefício que não é dele → devolve', !saiu(M) && !globalThis.__B.length && /não achei um benefício/.test(M.log()), M.log().slice(-300));
M = await roda('OFERTA AUMENTO NB 1992', { fc: fc({ beneficio: '1111111992' }) }); T('final igual nos dois → devolve', !saiu(M) && /não achei um benefício só/.test(M.log()));
M = await roda('OFERTA AUMENTO NB ' + PE, { fc: fc({}, { situacao: 'SUSPENSO' }) }); T('suspenso → devolve', !saiu(M) && /está SUSPENSO/.test(M.log()));
M = await roda('OFERTA AUMENTO NB ' + PE, { fc: fc({}, { representante: 'Sim' }) }); T('representante → devolve', !saiu(M) && /representante legal/.test(M.log()));
M = await roda('OFERTA AUMENTO NB ' + PE, { fc: fc({}, { especie: '88' }) }); T('LOAS → fora', !saiu(M) && /LOAS/.test(M.log()));
M = await roda('OFERTA AUMENTO NB ' + PE, { fc: { erro: 'fora' } }); T('FullConsig fora → devolve', !saiu(M) && /FullConsig não devolveu/.test(M.log()));
M = await roda('OFERTA AUMENTO NB ' + PE, { fc: fc({}, { valorBeneficio: 1621 }), ex: { [NB]: EX[NB] } }); T('pensão no mínimo sem o extrato dela → não usa o do outro, pede', !saiu(M) && /B764/.test(M.log()), M.log().slice(-300));
M = await roda('OFERTA AUMENTO NB ' + PE, { fc: fc({}, { margem: -80 }), ex: {} }); T('margem negativa sem extrato → devolve', !saiu(M) && /margem NEGATIVA/.test(M.log()), M.log().slice(-300));
for (const st of ['link', 'dig']) { M = await roda('OFERTA AUMENTO NB ' + PE, { aum: { st, proposta: '1', tOf: T0 - 2 * H } }); T('aumento vivo (' + st + ') segura', !saiu(M) && M.aum().st === st, M.log().slice(-300)); }
M = await roda('OFERTA AUMENTO', { ex: {} }); T('sem NB → como era (principal, sem ler a ficha de novo)', saiu(M) && M.aum().ficha.beneficio === NB && M.cnt('b1495_nb') === 0, M.log().slice(-300));
M = await roda('OFERTA AUMENTO NB 12'); T('número curto → não oferece', !saiu(M));
M = await roda('OFERTA AUMENTO NB ' + PE, { env: { B1495: '0' } }); T('B1495 = 0 → não oferece', !saiu(M));
console.log('teste_b1495: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);`;
const arq = path.join(AQUI, '.tmp_b1495_' + process.pid + '.mjs'); fs.writeFileSync(arq, c); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { encoding: 'utf8', timeout: 160000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
