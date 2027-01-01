// B1458: refin em ANALISE INTERNA depois do pedido de desbloqueio → a régua não diz que o banco está pedindo o saldo.
// SEM ENVIO; dados inventados; mundo de mentira do teste_b1005. uso: node --no-warnings nuvem/teste_b1458.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs'; import os from 'node:os'; import { spawnSync } from 'node:child_process';
const aqui = n => new URL(n, import.meta.url).pathname, base = fs.readFileSync(aqui('./teste_b1005.mjs'), 'utf8'), ate = base.indexOf('// 1) leitura da nota'); if (ate < 0) throw new Error('teste_b1005 mudou');
const id = os.tmpdir() + '/b1458_' + process.pid, arq = id + '_t.mjs', wk = id + '_w.mjs', src = process.env.WORKER || aqui('./worker.js');
const corpo = base.slice(0, ate).replace(/\/tmp\/worker_b\w+_teste\.mjs/g, wk) + `
const T1 = BR(2026, 12, 23, 10, 30);
async function cena(o = {}) { const st = o.refin || 'ANALISE INTERNA', rf = prop(1002, st); rf.stage = 'awaiting_formalization'; const M = mundo({ props: [prop(1001, 'AGUARDA REFIN'), rf], env: o.env });
  M.poe('rpt:1001', regua(Object.assign({ cip: 0, cipOk893: 0, st: { 1001: 'AGUARDA REFIN', 1002: st } }, o.r))); const est = a => M.KVM.set('c6_esteira', JSON.stringify({ t: AGORA, tl: AGORA, p: { 980000001: { s: 'AND', a, f: 'CONCLUÍDO', d: '22/12' } } }));
  const diz = () => M.cli().filter(x => /pedido do saldo/.test(x)).length; est('AGUARDA REFIN'); await M.roda(T1); const a = diz(); await M.roda(T1 + H); const a2 = diz(), c = M.cnt('b1458_espera'); rf.bank_reference.bank_status_description = 'AGUARDA AVERB PORT'; const R = M.R(); R.st[1002] = 'AGUARDA AVERB PORT'; M.poe('rpt:1001', Object.assign(R, { prox: 0, stT: 0 })); await M.roda(T1 + 2 * H); return { a, a2, c, depois: diz() }; }
const p = { dbqAv: BR(2026, 12, 22, 11, 0) }, t = { tbm44: BR(2026, 12, 22, 11, 0) };
let r = await cena({ r: t }); T('caso real (TBM): não diz, conta uma vez', r.a === 0 && r.a2 === 0 && r.c === 1, r); T('o refin andou: a mensagem sai', r.depois === 1, r);
r = await cena({ r: p }); T('desbloqueio já pedido: não diz', r.a === 0 && r.a2 === 0 && r.c === 1, r);
r = await cena({}); T('sem bloqueio nenhum: como antes', r.a === 1 && !r.c, r);
r = await cena({ r: t, env: { B1458: '0' } }); T('desligada: o defeito aparece', r.a === 1 && !r.c, r);
r = await cena({ r: p, refin: 'CONSULTA MARGEM' }); T('CONSULTA MARGEM segue com a B1228', r.a === 0 && !r.c, r);
console.log('teste_b1458: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
fs.writeFileSync(arq, corpo); const x = spawnSync(process.execPath, ['--no-warnings', arq, src], { encoding: 'utf8', timeout: 60000 }); for (const a of [arq, wk]) try { fs.unlinkSync(a); } catch (e) {}
process.stdout.write(x.stdout + x.stderr.slice(0, 900)); process.exit(x.status === null ? 1 : x.status);
