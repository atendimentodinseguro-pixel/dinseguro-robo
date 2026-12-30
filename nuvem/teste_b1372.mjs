// Teste SEM ENVIO da B1371 (o extrato ensina quem comprou o contrato) e da B1372 (a prévia não oferece contrato que o extrato já não tem). Mundo de mentira do teste_b947, funções reais, dados inventados.
// uso: node --no-warnings nuvem/teste_b1372.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), t = fs.readFileSync(path.join(AQUI, 'teste_b947.mjs'), 'utf8'), i = t.indexOf("{ console.log('1. a oferta usa o extrato"); if (i < 0) throw new Error('teste_b947 mudou');
const tem = fs.readFileSync(SRC, 'utf8').includes('async function cedExt1371(');
const corpo = t.slice(0, i).replace(/new URL\('\.\/worker\.js', import\.meta\.url\)(\.pathname)?/, 'process.env.W8SRC').replace('export { WORKER947,', 'export { cedLe1215, ' + (tem ? 'cedExt1371, ' : '') + 'WORKER947,') + `
const outro = (n, dec, nb) => Object.assign(Array.from({ length: n }, (_, i) => ({ contrato: '99900099' + i, banco: '389', ini: '01/2027', fim: '12/2035', total: 108, parcela: 300 + i, emprestado: 15000, sit: 'Ativo' })), { decl947: dec, nb947: nb || NB });
const pre = async (ext, env) => { const w = mundo({ ext, env }), r = await W.portPrevia(w.D(), CPF, { fone: FONE }); return { n: r.contratos.length, fora: r.avisos.some(x => /B1372/.test(x)), c: w.cnt('b1372_fora'), av: r.avisos }; }; const mesma = (nb, dec) => { const m = outro(2, dec || 2, nb); m[1].parcela = 374.9; return m; }; let r;
r = await pre(mesma()); T('B1372 caso real: contrato encerrado, o novo tem a mesma parcela → fora da oferta', r.n === 0 && r.fora && r.c === 1, r);
r = await pre(extDe(1.94)); T('contrato ativo no extrato → segue na oferta', r.n === 1 && !r.fora, r);
r = await pre(extDe(1.94, { contrato: CT + '-1' })); T('mesmo contrato com o número escrito de outro jeito → segue na oferta', r.n === 1 && !r.fora, r);
r = await pre(mesma('9999999999')); T('extrato do outro benefício → como era', r.n === 1 && !r.fora, r);
r = await pre(mesma(NB, 5)); T('extrato lido pela metade → como era', r.n === 1 && !r.fora, r);
r = await pre(mesma(), { B1372: '0' }); T('B1372 = 0 → como era', r.n === 1 && !r.fora, r);
r = await pre(null); T('sem extrato → como era', r.n === 1 && !r.fora, r);
const ex = (x, a) => ({ ok: 1, ctr: [Object.assign({ contrato: CT, banco: '753', parcela: 374.9 }, a || {})], excl: [].concat(x || { contrato: '000' + CT, banco: '389', excl: '30/12/26', por: 'exclusãoportrocadeti' }) }); const ced = async (R, env, ficha) => { const w = mundo({ env }); if (W.cedExt1371) await W.cedExt1371(w.env, R); const M = await W.cedLe1215(w.env, [{ contrato: CT }]); return { w, o: M && Object.values(M)[0], c: w.cnt('b1371_extrato') }; };
r = await ced(ex()); T('B1371 caso real: excluído por troca de titularidade e ativo no 753 → guarda quem comprou', r.o && r.o.cod === 753 && r.o.de === 389 && r.o.nome === 'NBC Bank' && r.c === 1, r.o);
{ const s = await W.portSimula(r.w.D(), CPF, { bancos: ['C6'], fone: FONE }); T('… e a simulação já sai com o banco que comprou', s.contratos.length === 1 && s.contratos[0].banco === '753' && s.avisos.some(x => /B1215/.test(x)), [s.contratos, s.avisos]); const p = await W.portPrevia(r.w.D(), CPF, { fone: FONE }); T('… e a oferta também', p.avisos.some(x => /B1215/.test(x)), p.avisos); }
r = await ced(ex({ contrato: CT, banco: '389', excl: '30/12/26', por: 'portabilidade' })); T('excluído por portabilidade → não guarda', !r.o, r.o);
r = await ced(ex(null, { contrato: '777000777' })); T('o número ativo é outro → não guarda', !r.o, r.o);
r = await ced(ex(null, { banco: '389' })); T('mesmo banco → não guarda', !r.o, r.o);
r = await ced(ex(null, { banco: '' })); T('banco não lido → não guarda', !r.o, r.o);
r = await ced(ex([{ contrato: CT, banco: '318', excl: '29/05/26', por: 'exclusãoportrocadeti' }, { contrato: CT, banco: '389', excl: '10/11/26', por: 'exclusãoportrocadeti' }])); T('vendido duas vezes → vale a última saída', r.o && r.o.de === 389, r.o);
r = await ced(ex(), { B1371: '0' }); T('B1371 = 0 → não guarda', !r.o, r.o);
r = await ced(ex(), { B1215: '0' }); T('B1215 = 0 → não guarda', !r.o, r.o);
T('ligada na leitura do extrato', /await cedExt1371\\(env, R\\)/.test(SRC));
console.log('teste_b1372: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1372_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
