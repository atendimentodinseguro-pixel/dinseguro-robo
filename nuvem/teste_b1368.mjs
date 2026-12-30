// Teste SEM ENVIO da B1368 (engenheiro 30/12, falha 6195): extrato chegou e o aumento foi para a oferta → a pendência da B827 fecha. Mundo de mentira do teste_b827, funções reais.
// uso: node --no-warnings nuvem/teste_b1368.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), t = fs.readFileSync(path.join(AQUI, 'teste_b827.mjs'), 'utf8'), i = t.indexOf('// ───── 1. o texto aprovado'); if (i < 0) throw new Error('teste_b827 mudou');
const corpo = t.slice(0, i).replace("new URL('./worker.js', import.meta.url).pathname", 'process.env.W8SRC').replaceAll('/tmp/worker_b827_teste', '/tmp/worker_b1368_' + process.pid).replace('export { aumPede827,', 'export { f2GenteRetoma, aumPede827,') + `
const lin = () => db.prepare('SELECT st, t, v FROM f2 WHERE fone = ?').get(FONE), P = () => { const r = lin(); return Object.assign(JSON.parse(r.v), { st: r.st }); };
const caso = async (o = {}) => { const M = mundo({ env: o.env }); await W.aumPede827(M.env, M.x, FICHA()); anda(3); if (o.ext) await W.ext825(M.env, REF, EXT(o.ext === 1 ? {} : o.ext)); if (o.rel) { anda(1); await W.aumRelogio(M.env); } if (o.antes) o.antes(M); const e0 = M.S.envios.length; anda(o.min || 26); const n = await W.f2GenteRetoma(M.env, P()); return { st: lin().st, n, c: M.cnt('b1368_extr'), reg: /pendência retomada/.test(M.reg()), nv: M.S.envios.length - e0, aum: (M.aum() || {})._st, M }; };
const fecha = r => r.st === 'zelok' && r.n === 0 && r.c === 1 && !r.reg && r.nv === 0, segue = r => r.st === 'gente' && r.c === 0; const L = r => [r.st, r.n, r.c, r.reg, r.nv, r.aum]; let r;
r = await caso({ ext: 1, rel: 1 }); T('caso real: oferta enviada → fecha, sem chamar o agente nem escrever ao cliente', fecha(r) && r.aum === 'oferta', L(r));
r = await caso({ ext: 1 }); T('aumento ainda na agenda → fecha', fecha(r) && r.aum === 'agenda', L(r));
r = await caso({ ext: 1, rel: 1, min: 9 * 60 }); T('à noite também fecha, sem esperar as 8h', fecha(r), L(r));
r = await caso({}); T('extrato não chegou → como era, chama o agente', segue(r) && r.reg, L(r));
r = await caso({ ext: { base: 500 } }); T('extrato chegou e o aumento não entra → como era (falta responder o cliente)', segue(r) && r.reg, L(r));
r = await caso({ ext: 1, rel: 1, antes: () => { const p = P(); p.parou = 'outra resposta do cliente'; db.prepare('UPDATE f2 SET v = ? WHERE fone = ?').run(JSON.stringify(p), FONE); } }); T('parou por outro motivo → não fecha', segue(r), L(r));
r = await caso({ antes: M => M.poeAum({ st: 'oferta', t0: T0 - 5 * H, b825: { t: 1 } }) }); T('aumento de antes do pedido do extrato → não fecha', segue(r), L(r));
r = await caso({ ext: 1, rel: 1, env: { B1368: '0' } }); T('B1368 = 0 → como era', segue(r), L(r));
console.log('teste_b1368: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1368_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); try { fs.unlinkSync('/tmp/worker_b1368_' + process.pid + '.mjs'); } catch (e) {} }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
