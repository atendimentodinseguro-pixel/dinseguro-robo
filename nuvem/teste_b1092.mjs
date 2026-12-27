// Teste SEM ENVIO da B1092 (engenheiro 27/12, falha 4761). Dados inventados, mundo de mentira do teste_b898. uso: node --no-warnings nuvem/teste_b1092.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), t = fs.readFileSync(path.join(AQUI, 'teste_b898.mjs'), 'utf8'), i = t.indexOf('const D0_TX = '); if (i < 0) throw new Error('teste_b898 mudou');
const corpo = t.slice(0, i).replace("new URL('./worker.js', import.meta.url).pathname", 'process.env.W8SRC').replaceAll('/tmp/worker_b898_teste.mjs', '/tmp/worker_b1092_' + process.pid + '.mjs') + `
const MG = 'CONSULTA MARGEM', DB = 'AGUARDA DESBLOQ BNF', Q = AGORA;
const vai = async (passos, env) => { AGORA = Q; const p = prop(1002, passos[0]); const S = mundo({ env, props: [prop(1001, 'AGUARDA REFIN'), p], msgs: [m('usuario', Q - 2 * H, 'ok'), m('atendente', Q - H, 'certo')] }); S.poe('rpt:1001', regua({ st: { 1001: 'AGUARDA REFIN', 1002: passos[0] } })); const n = []; for (const [ds, h] of passos.slice(1)) { p.bank_reference.bank_status_description = ds; const R = S.R(); R.prox = 0; R.stT = 0; S.poe('rpt:1001', R); const a = S.agente(); await S.roda(Q + h * H); n.push(S.agente() - a); } return { n: n.join(), S }; };
let r = await vai([MG, [DB, 0], [MG, 1], [DB, 2], [MG, 3]]); T('vaivém no mesmo dia → 1 chamada', r.n === '1,0,0,0' && r.S.cnt('b1073_volta') === 3, r.n);
r = await vai([DB, [MG, 0], [DB, 1]]); T('caso real: começou pela volta → 1 chamada', r.n === '1,0', r.n);
r = await vai([MG, [DB, 0], [MG, 1], [DB, 2]], { B1092: '0' }); T('desligada: 1 por sentido (B1073)', r.n === '1,1,0', r.n);
r = await vai([MG, [DB, 0], [MG, 1], [DB, 73]]); T('depois de 3 dias chama de novo', r.n === '1,0,1', r.n);
r = await vai([MG, [DB, 0], ['AVERBE JA', 1], [DB, 2], ['PENDENTE DOCUMENTOS', 3]]); T('outro status chama sempre', r.n === '1,1,1,1', r.n);
console.log('teste_b1092: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1092_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
