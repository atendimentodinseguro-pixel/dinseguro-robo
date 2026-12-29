// Teste SEM ENVIO da B1196 — o saldo voltou, o C6 já pôs o refin em AGUARDA AVERB PORT e a portabilidade continua em AG SALDO na esteira. Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1196.mjs (W8SRC=outra cópia) · usa o mundo de mentira do teste_b1114, sem repetir o código dele (como o teste_b1159)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), t0 = fs.readFileSync(path.join(AQUI, 'teste_b1114.mjs'), 'utf8'), i = t0.indexOf('// ---- retenção'); if (i < 0) throw new Error('teste_b1114 mudou');
if (!fs.readFileSync(SRC, 'utf8').includes('refin1196')) { console.log('sem a B1196 neste worker'); process.exit(1); }
const corpo = t0.slice(0, i).replace('/tmp/worker_b1114_', '/tmp/worker_b1196_').replace('export { rptRoda,', 'export { est1159, rptRoda,') + String.raw`
const DIA5 = 'régua completa (Dia 5)', P = '980000001', RF = '980000002', C = CPF, est = (a, b, x = {}) => ({ t: AGORA, tl: AGORA - 60000, p: { [P]: { s: 'AND', a, f: 'CONCLUÍDO', c: C, n: 'X' }, ...(b ? { [RF]: Object.assign({ s: 'AND', a: b, f: 'CONCLUÍDO', c: C, n: 'X' }, x) } : {}) } });
const nc = [Object.assign(prop(1001, 'AG SALDO'), {}), prop(1002, 'AGUARDA SLDO PORT')]; nc[0].bank_reference.proposal_number = P; nc[1].bank_reference.proposal_number = RF;
const caso = async (E, r = {}, o = {}) => { AGORA += 10 * 60000; const M = mundo({ props: o.props || nc, env: o.env }); M.poe('rpt:1001', regua(Object.assign({ passo: 5, fim: DIA5, stT: AGORA - 3600000, num: P, st: { 1001: 'AG SALDO', 1002: 'AGUARDA SLDO PORT' } }, r))); if (E.tl) E.tl = o.velha ? AGORA - 2 * 3600000 : AGORA - 60000; await M.env.KV.put('c6_esteira', JSON.stringify(E)); M.poe('c6_esteira', E); const c = await M.roda(); return { c, m: M.motivo(), R: M.R(), ok: M.cnt('b1159_ok'), n: M.cnt('b1196_refin'), aj: M.cnt('b1159_aj'), M }; };
const V = { fim: undefined, passo: 4, prox: AGORA + 5 * 3600000 };
let r = await caso(est('AG SALDO', 'AGUARDA AVERB PORT'), V); T('final 8364: régua viva, refin em AGUARDA AVERB PORT → 1 aviso padrão e a régua encerra', r.c.length === 1 && SV.test(r.c[0]) && /cliente avisado/.test(r.R.fim || '') && r.ok === 1 && r.n === 1 && !r.m, r);
{ const M = r.M; AGORA += 10 * 60000; const c = await M.roda(); T('na volta seguinte não repete', c.filter(x => SV.test(x)).length === 1 && M.cnt('b1159_ok') === 1, c); }
r = await caso(est('AG SALDO', 'AGUARDA AVERB PORT')); T('final 1771: encerrada pelo Dia 5 → 1 aviso padrão', r.c.length === 1 && SV.test(r.c[0]) && r.ok === 1 && r.n === 1, r);
r = await caso(est('AG SALDO', 'AGUARDA AVERB PORT'), { fim: undefined, passo: 4, prox: AGORA - 60000 }); T('na hora do Dia 5: sai só o aviso do saldo, nunca "hoje termina o prazo"', r.c.length === 1 && SV.test(r.c[0]) && !r.c.some(x => /termina o prazo|Dia 5/.test(x)), r);
r = await caso(est('AG SALDO', 'AGUARDA AVERB PORT'), V, { env: { B1196: '0' } }); T('B1196 = 0: como era', !r.ok && !r.n && !r.c.some(x => SV.test(x)) && !r.R.sv898, r);
r = await caso(est('AG SALDO', 'AGUARDA AVERB PORT'), V, { env: { B1159: '0' } }); T('B1159 = 0 desliga também', !r.ok && !r.n && !r.c.some(x => SV.test(x)), r);
r = await caso(est('AG SALDO', 'AGUARDA SLDO PORT'), V); T('ainda esperando o saldo: nada', !r.ok && !r.n && !r.c.some(x => SV.test(x)), r);
r = await caso(est('AG SALDO + ANUENCIA', 'AGUARDA AVERB PORT'), V); T('falta a anuência da portabilidade: nada', !r.ok && !r.n && !r.c.some(x => SV.test(x)), r);
r = await caso(est('ANALISE CREDITO', 'AGUARDA AVERB PORT'), V); T('portabilidade ainda em análise: nada', !r.ok && !r.n, r);
r = await caso(est('AG SALDO', 'AGUARDA DESBLOQ BNF'), V); T('refin esperando desbloqueio: nada', !r.ok && !r.n, r);
r = await caso(est('AG SALDO', 'AGUARDA AVERB PORT', { c: '11144477735' }), V); T('proposta vizinha de outro CPF não conta', !r.ok && !r.n, r);
r = await caso(est('AG SALDO', 'AGUARDA AVERB PORT'), V, { props: [nc[0], Object.assign(prop(1002, 'X'), { bank_reference: { proposal_number: '980000099' } })] }); T('refin com outro número no New Corban não conta', !r.ok && !r.n, r);
{ const e = est('AG SALDO', 'AGUARDA AVERB PORT'); e.p[RF].s = 'REP'; r = await caso(e, V); T('refin reprovado: nada', !r.ok && !r.n, r); }
r = await caso(est('AG SALDO', 'AGUARDA AVERB PORT'), V, { velha: 1 }); T('esteira com mais de 1 h: não usa', !r.ok && !r.n, r);
r = await caso(est('AG SALDO', 'AJUSTAR TABELA'), V); T('ajuste do refin continua sendo ajuste, sem falar com o cliente', r.aj === 1 && !r.n && !r.c.length, r);
r = await caso(est('AGUARDA REFIN', 'AGUARDA AVERB PORT'), V); T('o caminho antigo segue igual e não conta como B1196', r.ok === 1 && r.n === 0 && r.c.length === 1, r);
console.log('B1196: ' + ok + ' ok · ' + er + ' erro'); process.exit(er ? 1 : 0);
`;
const f = path.join(AQUI, '.tmp_b1196_' + process.pid + '.mjs'); fs.writeFileSync(f, corpo); const x = spawnSync(process.execPath, ['--no-warnings', f], { env: Object.assign({}, process.env, { W8SRC: SRC }), encoding: 'utf8' }); fs.unlinkSync(f); process.stdout.write(x.stdout + (x.stderr || '')); process.exit(x.status == null ? 1 : x.status);
