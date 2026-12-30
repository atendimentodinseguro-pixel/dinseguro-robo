// B1343 (falhas 6000, 6028 e 6029): link do aumento com valor maior que o certo (B1294) não prende o pedido OFERTA AUMENTO, e o chamado não manda reenviar esse link.
// SEM ENVIO; dados inventados; usa o mundo de mentira do teste_b1230.mjs. uso: node --no-warnings nuvem/teste_b1343.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), WK = path.resolve(process.env.WORKER || path.join(AQUI, 'worker.js'));
const t0 = fs.readFileSync(path.join(AQUI, 'teste_b1230.mjs'), 'utf8'), c1 = t0.indexOf('const J = h =>'); if (c1 < 0) throw new Error('teste_b1230 mudou');
const corpo = t0.slice(0, c1).replace("new URL('./worker.js', import.meta.url).pathname", JSON.stringify(WK)).replace('export { agFaz, aumLe }', 'export { agFaz, aumLe, aumTrata }').replace("troca('export default {', 'const WK = {');", "troca('export default {', 'const WK = {'); troca('async function aumAgente(', 'async function aumAgente(env, A, t) { globalThis.__AG.push(t); }\\nasync function aumAgenteReal(');").replace('globalThis.__B = [];', 'globalThis.__B = []; globalThis.__AG = [];').replace('ficha: FI, marg', 'ficha: o.fi || FI, marg') + `
const MAR = Object.assign({}, FI, { renda: 4000, ddb: '20/03/2026', dib: '15/03/2026' }), OUT = Object.assign({}, MAR, { ddb: '20/10/2026', dib: '01/10/2026' }), ANT = Object.assign({}, MAR, { ddb: '05/06/2015', dib: '05/06/2015' });
const L = (ficha, st, o = {}) => Object.assign({ st: st || 'link', tOf: T0 - 20 * H, tLink: T0 - 19 * H, proposta: 'QUA0001234567', link: 'https://exemplo/l', parc: 69.02, parcOf: '69,02', idade: 62, esp: '41', origem: 'sem', ficha }, o);
const saiu = M => M.S.zap.some(x => /aumento/i.test(x) && /SIM/.test(x)), P = (fi, a, env) => mundo({ fi, aum: a, env });
let M = await (await P(MAR, L(MAR))).pede(); T('link com valor errado: a oferta certa sai', saiu(M) && M.aum().st === 'oferta' && M.cnt('b1343_oferta') === 1, [M.r, M.S.zap, M.log().slice(-700)]);
T('oferece com a parcela certa', globalThis.__B.length === 1 && Math.abs(globalThis.__B[0].parc - 55.16) < 0.02, globalThis.__B.map(x => x.parc));
for (const st of ['agente', 'oferta']) { M = await (await P(MAR, L(MAR, st, { proposta: '' }))).pede(); T('oferta errada em ' + st + ': a certa sai', saiu(M) && M.aum().st === 'oferta', M.log().slice(-500)); }
M = await (await P(OUT, L(OUT))).pede(); T('parcela certa abaixo de R$ 20: não oferece e diz o motivo', !saiu(M) && /fora da régua/.test(M.log()) && !/já está em link/.test(M.log()) && M.aum().st === 'link', M.log().slice(-600));
M = await (await P(ANT, L(ANT))).pede(); T('link com o valor certo: continua não oferecendo', !saiu(M) && /já está em link/.test(M.log()) && !M.cnt('b1343_oferta'), M.log().slice(-500));
for (const st of ['ass', 'dig', 'pago']) { M = await (await P(MAR, L(MAR, st))).pede(); T(st + ': não oferece outra', !saiu(M) && M.aum().st === st, M.log().slice(-400)); }
M = await (await P(MAR, L(MAR), { B1343: '0' })).pede(); T('desligada: o defeito aparece', !saiu(M) && /já está em link/.test(M.log()), M.log().slice(-400));
const fala = async (fi, env, tx) => { const m = await P(fi, L(fi), env); m.r = await W.aumTrata(m.env, m.F, tx || 'quero saber do valor', {}); m.ag = globalThis.__AG.join(' | '); return m; };
M = await fala(MAR); T('cliente fala: o chamado manda NÃO reenviar o link', /NÃO mande esse link/.test(M.ag) && /55,16/.test(M.ag) && /OFERTA AUMENTO/.test(M.ag) && !/reenvie o link/.test(M.ag) && M.cnt('b1343_link') === 1, [M.r, M.ag]);
M = await fala(OUT); T('abaixo de R$ 20: o chamado não oferece', /NÃO mande esse link/.test(M.ag) && /abaixo de R\\$ 20/.test(M.ag) && !/OFERTA AUMENTO/.test(M.ag), M.ag);
M = await fala(ANT); T('link certo: o chamado de antes', /reenvie o link se precisar/.test(M.ag) && !M.cnt('b1343_link'), [M.r, M.ag]);
M = await fala(MAR, { B1343: '0' }); T('desligada: o chamado de antes', /reenvie o link se precisar/.test(M.ag), M.ag);
console.log('teste_b1343: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1343_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); try { const r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'America/Sao_Paulo' }, encoding: 'utf8', timeout: 180000 }); process.stdout.write(r.stdout || ''); if (r.status) console.log((r.stderr || '').slice(0, 1500)); process.exitCode = r.status === null ? 1 : r.status; } finally { fs.unlinkSync(arq); }
