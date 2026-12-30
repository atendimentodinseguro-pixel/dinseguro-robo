// B1376 (falha 6229). SEM ENVIO; dados inventados; mundo do teste_b1091. Copiar para nuvem/ antes de rodar.
// uso: node --no-warnings nuvem/teste_b1376.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), WK = path.resolve(process.env.WORKER || path.join(AQUI, 'worker.js')); let ruim = 0;
function roda(nome, molde, ate, novo, tz) { const t0 = fs.readFileSync(path.join(AQUI, molde), 'utf8'), i = t0.indexOf(ate); if (i < 0) throw new Error(molde + ' mudou');
  const c = t0.slice(0, i) + novo + "\nconsole.log('" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);"; const arq = path.join(AQUI, '.tmp_b1376_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, c);
  let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { encoding: 'utf8', timeout: 160000, env: Object.assign({}, process.env, { WORKER: WK, W8SRC: WK, TZ: tz }) }); } finally { fs.unlinkSync(arq); } console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); if (r.status !== 0) ruim = 1; }
roda('b1376', 'teste_b1091.mjs', "let M = await vai(", `
const n = (seg, x, a = 'bot') => ({ a, t: BR(21, 19, 27) + seg * 1000, x }), SIM = 'Valor na conta: *R$ 25.283,66*\\n1️⃣ Quero a opção 1', cedo = M => M.st() === 'gente' && !M.io.env9.length && M.cnt('b1376_cedo') === 1; let M;
M = await vai({ ms: [n(1, SIM), u(3, 'Certo')] }, 'Certo'); T('caso real: Certo 2 s depois não é aceite', cedo(M), [M.st(), M.io.env9]);
M = await vai({ ms: [n(1, SIM), u(3, '1')] }, '1'); T('número 2 s depois também não', cedo(M), [M.st(), M.io.env9]);
M = await vai({ ms: [n(1, SIM), u(6, 'sim')] }, 'sim'); T('5 s depois vale', M.cnt('b1376_cedo') === 0 && M.io.env9.length >= 1);
M = await vai({ ms: [n(1, SIM), u(3, 'Certo'), u(20, 'Certo')] }, 'Certo'); T('repetiu depois: vale', M.cnt('b1376_cedo') === 0 && M.io.env9.length >= 1);
M = await vai({ ms: [n(-60, SIM), u(3, 'sim')] }, 'sim'); T('mensagem nossa de antes desta oferta não conta', M.cnt('b1376_cedo') === 0);
M = await vai({ ms: [n(1, SIM, 'comentario'), u(3, 'sim')] }, 'sim'); T('nota interna não conta', M.cnt('b1376_cedo') === 0);
M = await vai({ ms: [n(1, SIM), n(9, SIM), u(10, '1')] }, '1'); T('oferta em partes: conta da 1ª', M.cnt('b1376_cedo') === 0);
M = await vai({ P: { oferta: OF(), semMargem: 1 }, ms: [n(1, SIM), u(3, 'Sim')] }, 'Sim'); T('oferta de troca: não digita', !dig(M) && cedo(M) && !(M.P.oferta.quer || []).length);
M = await vai({ ms: [u(-5, 'sim')] }, 'sim'); T('B1091 segue igual', M.st() === 'gente' && M.cnt('b1091_antes') === 1 && M.cnt('b1376_cedo') === 0);
M = await vai({ ms: [n(1, SIM), u(3, 'Certo')], env: { B1376: '0' } }, 'Certo'); T('B1376 = 0: como era', M.cnt('b1376_cedo') === 0 && M.io.env9.length >= 1);
`, 'UTC');
process.exit(ruim);
