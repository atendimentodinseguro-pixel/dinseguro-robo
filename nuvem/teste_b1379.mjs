// B1379 (falha 6237): o extrato guardado ensina quem comprou o contrato ANTES de a troca escolher o banco de origem. SEM ENVIO; dados inventados; mundo do teste_b1371b/teste_b947.
// uso: node --no-warnings nuvem/teste_b1379.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = path.resolve(process.env.W8SRC || path.join(AQUI, 'worker.js')), t = fs.readFileSync(path.join(AQUI, 'teste_b947.mjs'), 'utf8'), i = t.indexOf("{ console.log('1. a oferta usa o extrato"); if (i < 0) throw new Error('teste_b947 mudou');
const corpo = t.slice(0, i).replace(/new URL\('\.\/worker\.js', import\.meta\.url\)(\.pathname)?/, 'process.env.W8SRC').replace('export { WORKER947,', 'export { portSimula as SIM79, portPrevia as PRE79, portDeps as DEP79, WORKER947,') + `
const roda = async (fn, o = {}) => { const w = mundo({ env: o.env }), kc = 'extr_' + FONE.slice(-13), tm = AGORA - (o.h || 1) * 3600000; const r = Object.assign({ ok: 1, nb: NB, emitT: tm, cbcV: 1, ctr: [{ contrato: CT, banco: '753', parcela: 374.9, total: 96 }], excl: [{ contrato: CT, banco: '389', excl: '30/12/26', por: 'exclusãoportrocadeti' }] }, o.r || {}); if (!o.sem) await w.env.KV.put(kc, JSON.stringify({ id: tm + ':extrato.pdf', r }));
  const D = Object.assign({}, W.DEP79(w.env), { ligado: true, cipBloq: null, ficha: async () => ({ nome: 'FULANO', beneficio: NB, contratos: [{ contrato: CT, banco: '389', bancoNome: 'Mercantil', parcela: 374.9 }] }) }); const vai = async () => { const R = await fn(D, '52998224725', o.opts || { fone: FONE }); return (R.avisos || []).some(a => /vendido por .*753/.test(a)); }; return { a: await vai(), b: await vai(), c: w.cnt('b1371_extrato'), D }; };
let r = await roda(W.SIM79); T('caso real: já na 1ª simulação o banco é o 753', r.a && r.b, r); T('ensina uma vez só', r.c === 1, r.c);
r = await roda(W.PRE79); T('prévia: também na 1ª', r.a, r); r = await roda(W.PRE79, { opts: { extFone: FONE } }); T('prévia do agente (extFone)', r.a, r);
r = await roda(W.SIM79, { opts: {} }); T('sem telefone: como era', !r.a, r);
r = await roda(W.SIM79, { h: 40 }); T('leitura de mais de 36 h: não ensina', !r.a, r);
r = await roda(W.SIM79, { r: { excl: [] } }); T('contrato não vendido: banco de sempre', !r.a && r.c === 0, r);
r = await roda(W.SIM79, { r: { ok: 0 } }); T('leitura com erro: como era', !r.a, r);
r = await roda(W.SIM79, { sem: 1 }); T('sem extrato: como era', !r.a, r);
r = await roda(W.SIM79, { env: { B1379: '0' } }); T('B1379 = 0: como era', !r.a, r); r = await roda(W.SIM79, { env: { B1371: '0' } }); T('B1371 = 0: como era', !r.a, r);
console.log('teste_b1379: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1379_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
