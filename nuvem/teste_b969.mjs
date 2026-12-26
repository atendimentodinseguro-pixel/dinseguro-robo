// Teste SEM ENVIO da B969 (engenheiro da nuvem 26/12): contrato cedido a outro banco com o mesmo número não para a troca. uso: node --no-warnings nuvem/teste_b969.mjs (W8SRC=outra cópia). Dados inventados.
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const a = src.indexOf('async function extGuardaTroca('), b = src.indexOf('\n', a);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
async function roda(R, so, env) { const g = { J: null, notas: [], cnt: [] }; const J0 = { estado: 'extrato', so }; const DB = { prepare: q => ({ bind: (...x) => ({ first: async () => ({ v: JSON.stringify(J0) }), run: async () => { g.J = JSON.parse(x[1]); } }) }) };
  const ctx = { f2Pega: async () => ({ cpf: '11144477735' }), log: async () => {}, nvNota: async (e, p, t) => { g.notas.push(t); }, cntMais: async (e, k) => { g.cnt.push(k); } }; await new Function(...Object.keys(ctx), src.slice(a, b) + '; return extGuardaTroca;')(...Object.values(ctx))(Object.assign({ DB }, env || {}), { fone: '5511900000001' }, R); return g; }
const X = c => ({ contrato: c, excl: '05/05/26', por: 'troca de titularidade' }), E = (c, sit) => ({ contrato: c, sit: sit || 'Ativo' });
let g = await roda({ excl: [X('0090000001')], tab: { emprestimos: [E('0090000001')] } }, ['0090000001']); T('mesmo número ativo em outro banco: a troca segue', !g.J && !g.notas.length && g.cnt[0] === 'b969_cedido', g);
g = await roda({ excl: [X('90000001')], tab: { emprestimos: [E('0090000001')] } }, ['90000001']); T('zero à esquerda não atrapalha', !g.J, g);
g = await roda({ excl: [X('0090000001')], tab: { emprestimos: [E('0090000002')] } }, ['0090000001']); T('excluído de verdade: troca parada como antes', g.J && g.J.estado === 'fim' && g.notas.length === 1, g);
g = await roda({ excl: [X('0090000001')] }, ['0090000001']); T('sem a tabela dos ativos: como antes', g.J && g.J.estado === 'fim', g);
g = await roda({ excl: [X('0090000001'), X('0090000003')], tab: { emprestimos: [E('0090000001')] } }, ['0090000001', '0090000003']); T('um cedido e um excluído: tira só o excluído', g.J && g.J.estado === 'extrato' && g.J.so.join() === '0090000001', g);
g = await roda({ excl: [X('0090000001')], tab: { emprestimos: [E('0090000001')] } }, ['0090000001'], { B969: '0' }); T('B969 = 0: como era', g.J && g.J.estado === 'fim', g);
console.log('teste_b969: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
