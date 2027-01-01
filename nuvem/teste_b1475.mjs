// Teste SEM ENVIO da B1475 (engenheiro 01/01, falha 6648): a mesma fala, com duas trocas, chama o agente uma vez. Dados inventados. uso: node --no-warnings nuvem/teste_b1475.mjs (W8SRC=outra cópia)
// Usa o mundo de mentira do teste_b1144 (régua).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), base = fs.readFileSync(path.join(AQUI, 'teste_b1144.mjs'), 'utf8'), i = base.indexOf("{ const M = cen({ obs: { 1002: [SEG] } });"); if (i < 0) throw new Error('teste de base mudou');
const txt = base.slice(0, i) + `
ok = 0; er = 0; const A0 = { AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste1475/fire', AG_TOKEN: 't'.repeat(24) };
const TF = BR(2026, 12, 23, 9, 41), FALA = 'Não confirmei nada eu cancelei', t1 = BR(2026, 12, 23, 10, 5);
const par = async (falas, env, meio) => { const M = mundo({ msgs: falas.map((x, k) => m('usuario', TF + k * MIN, x)), props: vivos.concat([prop(2001, 'AG SALDO'), prop(2002, 'AGUARDA SLDO PORT')]), env: Object.assign({}, A0, env) });
  M.poe('rpt:1001', regua({ lido: TF - H })); M.poe('rpt:2001', regua({ id: 2001, refin: 2002, bco: 'Banco do Brasil', num: '980000002', st: { 2001: 'AG SALDO', 2002: 'AGUARDA SLDO PORT' }, lido: TF - H, prox: t1 + 20 * MIN })); await M.roda(t1); M.a1 = M.agente(); if (meio) meio(M); await M.roda(t1 + 21 * MIN); M.a2 = M.agente() - M.a1; return M; };
let M = await par([FALA]); T('caso real: a 1ª troca chama', M.a1 === 1, [M.a1, M.reg()]); T('caso real: a 2ª não chama', M.a2 === 0 && M.cnt('b1475_fala') === 1, [M.a2, M.reg()]); T('as duas réguas pausam', M.R(1001).pz893 === TF && M.R(2001).pz893 === TF && M.R(2001).lido === TF, [M.R(1001), M.R(2001)]); T('o registro não vira falha', !/PENDENTE|falhou|PAROU|n[ãa]o consegui|n[ãa]o deu|recusou|travou/i.test(M.reg()), M.reg());
M = await par(['O banco me ofereceu juros menores']); T('oferta do banco: uma vez só', M.a1 === 1 && M.a2 === 0, [M.a1, M.a2]);
M = await par([FALA], {}, M => { M.S.msgs.push(m('usuario', t1 + 5 * MIN, 'quero cancelar tudo')); }); T('fala NOVA de desistência: chama', M.a2 === 1, [M.a2, M.reg()]);
M = await par([FALA], { B1475: '0' }); T('B1475 = 0: duas vezes, como era', M.a1 === 1 && M.a2 === 1 && M.cnt('b1475_fala') === 0, [M.a1, M.a2]);
M = await par([FALA], {}, M => { M.db.exec("DELETE FROM kv WHERE k LIKE 'rpt1475_%'"); }); T('sem a marca do 1º chamado: chama', M.a2 === 1, M.a2);
console.log('teste_b1475: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1475_' + process.pid + '.mjs'); fs.writeFileSync(arq, txt.replace(/\/tmp\/worker_b\w+_teste\.mjs/g, '/tmp/worker_b1475_' + process.pid + '.mjs'));
try { const r = spawnSync(process.execPath, ['--no-warnings', arq, SRC], { env: { ...process.env, WORKER: SRC, W8SRC: SRC, TZ: 'UTC' }, encoding: 'utf8', timeout: 60000 }); console.log(r.stdout.trim()); if (r.status === null || !/teste_b1475:/.test(r.stdout)) console.log('não terminou: ' + r.stderr.slice(0, 800)); process.exitCode = r.status === 0 ? 0 : 1; } finally { fs.rmSync(arq, { force: true }); fs.rmSync('/tmp/worker_b1475_' + process.pid + '.mjs', { force: true }); }
