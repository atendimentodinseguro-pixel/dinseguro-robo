// Teste SEM ENVIO da B1290 (engenheiro 29/12, falha 5827, final 5998). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1290.mjs (WORKER=outra cópia)
// Usa o mundo de mentira do teste_b950.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.WORKER || process.env.W8SRC || path.join(AQUI, 'worker.js');
const t950 = fs.readFileSync(path.join(AQUI, 'teste_b950.mjs'), 'utf8'), c1 = t950.indexOf('/* 1 — ler a ordem escrita */'); if (c1 < 0) throw new Error('teste_b950 mudou');
const corpo = t950.slice(0, c1).replace('export { ordensTx950,', 'export { agFaz, ordensTx950,') + String.raw`
const RF = { n: 1, tipo: 'refin', banco: 'C6', contrato: '010000000936', contratos: ['010000000936'], valor: 400, parcela: 32.2, prazo: 108 };
const vai = async (itens, cmd, o = {}) => { const M = mundo(Object.assign({}, o, { P: Object.assign({ st: 'gente', lib: '0,00', parc: '0,00', semMargem: 1, oferta: { t: BR(21, 19, 27), itens } }, o.P || {}) })); let r; try { r = await W.agFaz(M.env, F, CV, cmd); } catch (e) { r = 'erro ' + e.stack; } return { M, r, j: M.kv('refinjob:' + CPF), n: M.cnt('b1290_uma'), nao: /não tem oferta completa/.test(JSON.stringify(M.S.notas) + JSON.stringify(M.S.cham) + M.reg()) }; };
const ver = x => [x.r, x.j, x.n, x.nao, x.M.reg().slice(-300)];
let x = await vai([RF], 'OFERTA 1'); T('só a renovação do C6: digita', !!x.j && x.j.contratos.join() === '010000000936' && x.j.valor === 400 && x.j.parcela === 32.2 && x.j.api === 1 && x.n === 1 && !x.nao, ver(x)); T('nada é mandado ao cliente agora', !x.M.S.zap.length, x.M.S.zap); T('nada mais é digitado', !x.M.kv('portjob:' + CPF));
await W.agFaz(x.M.env, F, CV, 'OFERTA 1'); T('pedido repetido não digita outra', x.M.cnt('b1290_uma') === 1 && /já foi registrada/.test(JSON.stringify(x.M.S.notas) + JSON.stringify(x.M.S.cham) + x.M.reg()), x.M.reg().slice(-300));
x = await vai([RF], 'OFERTA TUDO'); T('OFERTA TUDO também', !!x.j, ver(x));
x = await vai([RF], 'OFERTA 2'); T('opção que não existe: não digita', !x.j, ver(x));
for (const [n, i] of [['troca', { n: 1, tipo: 'port', contrato: '0123400000177', valor: 900, parcela: 90 }], ['empréstimo novo', { n: 1, tipo: 'margem', valor: 900, parcela: 90 }], ['aumento', { n: 1, tipo: 'aumento', valor: 900, parcela: 42 }], ['renovação sem contrato', { n: 1, tipo: 'refin', valor: 400 }]]) { x = await vai([i], 'OFERTA 1'); T('opção única de ' + n + ': como antes', x.nao && !x.j && !x.M.kv('portjob:' + CPF), ver(x)); }
x = await vai(OF().itens, 'OFERTA 1'); T('duas opções: como antes', !!x.j && x.n === 0 && !x.M.kv('portjob:' + CPF), ver(x));
x = await vai([RF], 'OFERTA 1', { env: { B1290: '0' } }); T('B1290 = 0: como antes', x.nao && !x.j, ver(x));
const o = t => W.ordensTx950(t).filter(y => !y.alvo || y.alvo.includes('refin')).filter(y => !y.cond); T('a nota real não segura a renovação', !o('⛔ NUVEM: digitar só a renovação do C6 (contrato 90100000051). NÃO fechar.').length, o('⛔ NUVEM: digitar só a renovação do C6 (contrato 90100000051). NÃO fechar.')); console.log('leitura da nota mista:', JSON.stringify(W.ordensTx950('⛔ NUVEM: não digitar empréstimo novo nem aumento; é só a renovação. NÃO fechar.')));
console.log('teste_b1290: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1290_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
