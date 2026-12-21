// Teste do B690 (2 benefícios na oferta completa — fase 1, só anota). uso: node --no-warnings nuvem/teste_b690.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
// 1) a ficha guarda o outro benefício inteiro
const fe = src.match(/function fcEscolhe\(todos\) \{[\s\S]*?\n/)[0]; const fcEscolhe = new Function('f2EndLimpo', 'f2EndTem', fe + '; return fcEscolhe;')(x => x, x => !!x);
const b1 = { beneficio: '111', margem: 300, situacao: 'ATIVO', contratos: [{ contrato: 'A' }], cadastro: { x: 1 } }, b2 = { beneficio: '222', margem: 10, situacao: 'ATIVO', especie: '41', ddb: '01/01/2015', contratos: [{ contrato: 'B' }, { contrato: 'C' }], cadastro: { y: 1 } };
const F = fcEscolhe([b1, b2]); T('principal = maior margem', F.beneficio === '111'); T('outrosF traz o 2º com contratos', F.outrosF && F.outrosF.length === 1 && F.outrosF[0].contratos.length === 2); T('outrosF sem o cadastro (mais leve)', F.outrosF[0].cadastro === undefined); T('outros continua igual', F.outros[0].beneficio === '222' && F.outros[0].margem === 10);
// 2) quem entra
const i = src.indexOf('/* B690 DOIS BENEFÍCIOS'), j = src.indexOf('async function primeiro627', i); const blk = src.slice(i, j);
const mk = (deps) => new Function(...Object.keys(deps), blk + '; return { b690Elegiveis, b690Poe, b690Varre };')(...Object.values(deps));
const DBm = new Map(); const DB = { prepare: sql => ({ bind: (...a) => ({ first: async () => { if (/SELECT v FROM kv WHERE k = \?1/.test(sql)) { const v = DBm.get(a[0]); return v ? { v } : null; } return null; }, run: async () => { if (/INSERT OR REPLACE/.test(sql)) DBm.set(a[0], a[1]); if (/UPDATE kv SET v/.test(sql)) DBm.set(a[0], a[1]); return {}; } }), all: async () => ({ results: [...DBm.entries()].filter(([k, v]) => /^b690:/.test(k) && /"st":"fila"/.test(v)).slice(0, 2).map(([k, v]) => ({ k, v })) }) }) };
const logs = []; let chamou = null;
const M = mk({ cntMais: async () => {}, log: async (e, c, l) => { logs.push(l); }, portDeps: () => ({}), portPrevia: async (D, cpf, o) => { chamou = o; return { contratos: [{ troco: 1800, parcela: 200, banco: '029', bancoNome: 'ITAU', contrato: 'B' }], refin: [], avisos: ['x'] }; }, portOfertaItens: (m, pv) => pv.contratos.map(x => ({ tipo: 'port', valor: x.troco, parcela: x.parcela, origem: x.bancoNome, contrato: x.contrato })) });
T('elegível: ativo com contratos', M.b690Elegiveis([b2]).length === 1);
T('fora: LOAS', M.b690Elegiveis([{ ...b2, especie: '87' }]).length === 0);
T('fora: cessado', M.b690Elegiveis([{ ...b2, situacao: 'CESSADO' }]).length === 0);
T('fora: DDB < 90 dias', M.b690Elegiveis([{ ...b2, ddb: new Date(Date.now() - 10 * 864e5).toLocaleDateString('pt-BR') }]).length === 0);
T('fora: sem contrato e sem margem', M.b690Elegiveis([{ ...b2, contratos: [], margem: 5 }]).length === 0);
const env = { DB, DOIS_BEN: 'anota' }; const P = { fone: '5500999990000', oferta: { itens: [{ tipo: 'aumento', valor: 1000 }] } };
await M.b690Poe(env, P, '123', [b2], { beneficio: '111', nome: 'TESTE', nascimento: '01/01/1960' });
T('entrou na fila', /"st":"fila"/.test(DBm.get('b690:5500999990000') || ''));
await M.b690Poe(env, P, '123', [b2], {}); T('não duplica em 6 h', (JSON.parse(DBm.get('b690:5500999990000')).t > 0));
const n = await M.b690Varre(env); const o = JSON.parse(DBm.get('b690:5500999990000'));
T('rodou 1', n === 1 && o.st === 'feito'); T('prévia com o 2º benefício (nb 222)', chamou && chamou.f && chamou.f.beneficio === '222' && chamou.f.nome === 'TESTE'); T('anotou a troca do 2º', o.res[0].itens[0].valor === 1800 && o.res[0].nb === '222');
T('log só anota', logs.some(l => /B690 SÓ ANOTA/.test(l) && /total R\$ 1800/.test(l)));
const DBo = new Map(); const M0 = mk({ cntMais: async () => {}, log: async () => {}, portDeps: () => ({}), portPrevia: async () => ({}), portOfertaItens: () => [] }); await M0.b690Poe({ DB, DOIS_BEN: '0' }, { fone: '5500999990001' }, '1', [b2], {}); T('DOIS_BEN = 0 desliga', !DBm.has('b690:5500999990001'));
// 3) ganchos
T('gancho na f2Oferta', /if \(oF690\.length\) await b690Poe\(env, P, cpf, oF690/.test(src)); T('gancho no agendado', /ctx\.waitUntil\(b690Varre\(env\)/.test(src)); T('prévia expõe outrosF sem entrar no JSON', /Object\.defineProperty\(R, 'outrosF', \{ value: .*enumerable: false \}\)/.test(src));
T('nada digita (fase 2 só manda mensagem, pela b690Manda)', (b6 => !/digitar\(|ncDigita|refinPoe|portAcao/.test(b6) && (b6.match(/zrEnvia\(/g) || []).length === 1)(blk.slice(0, blk.indexOf('/* B700'))));
console.log(`B690: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
