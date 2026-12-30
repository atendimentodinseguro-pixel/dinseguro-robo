// Teste SEM ENVIO da B1371, parte 2: extrato que já estava lido e guardado também ensina quem comprou o contrato, uma vez só. Funções reais, dados inventados.
// uso: node --no-warnings nuvem/teste_b1371b.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), t = fs.readFileSync(path.join(AQUI, 'teste_b947.mjs'), 'utf8'), i = t.indexOf("{ console.log('1. a oferta usa o extrato"); if (i < 0) throw new Error('teste_b947 mudou');
const corpo = t.slice(0, i).replace(/new URL\('\.\/worker\.js', import\.meta\.url\)(\.pathname)?/, 'process.env.W8SRC').replace('export { WORKER947,', 'export { cedLe1215, f2ExtratoVe, WORKER947,') + `
const roda = async (o = {}) => { const w = mundo({ env: o.env }), tm = AGORA - 60000, nome = 'extrato.pdf'; w.M.msgs = [{ _id: 'm1', autor: 'usuario', createdAt: new DataReal(tm).toISOString(), mensagem: { type: 'document', mimetype: 'application/pdf', url: 'https://x.teste/' + nome, filename: nome } }];
  const r = Object.assign({ ok: 1, nb: NB, emitT: tm, cbcV: 1, ctr: [{ contrato: CT, banco: '753', parcela: 374.9, total: 96 }], excl: [{ contrato: CT, banco: '389', excl: '30/12/26', por: 'exclusãoportrocadeti' }] }, o.r || {}), kc = 'extr_' + FONE.slice(-13);
  for (const n of [nome, '']) if (!(await w.env.KV.get(kc))) await w.env.KV.put(kc, JSON.stringify({ id: tm + ':' + n.slice(-24), r })); let E = await W.f2ExtratoVe(w.env, { fone: FONE, conv: CONV, sid: 's1' }); const E2 = await W.f2ExtratoVe(w.env, { fone: FONE, conv: CONV, sid: 's1' }); const M = await W.cedLe1215(w.env, [{ contrato: CT }]); return { E, E2, o: M && Object.values(M)[0], c: w.cnt('b1371_extrato') }; };
let r = await roda(); T('a leitura guardada é achada (o mundo está certo)', r.E && r.E.cache === 1, r.E); T('caso real: extrato guardado ensina o banco 753', r.o && r.o.cod === 753 && r.o.de === 389, r.o); T('… uma vez só, mesmo lendo de novo', r.c === 1 && r.E2 && r.E2.cache === 1, r.c);
r = await roda({ r: { v1371: 1 } }); T('já aprendido → não grava de novo', !r.o && r.c === 0 && r.E.cache === 1, r);
r = await roda({ env: { B1371: '0' } }); T('B1371 = 0 → como era', !r.o && r.E.cache === 1, r);
r = await roda({ r: { ok: 0, erro: 'x' } }); T('leitura com erro → como era', !r.o && r.E && r.E.cache === 1, r);
console.log('teste_b1371b: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1371b_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
