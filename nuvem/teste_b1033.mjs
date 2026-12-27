// Teste SEM ENVIO da B1033 (engenheiro 27/12, falha 4583). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1033.mjs (W8SRC=outra cópia)
// Usa o mundo de mentira do teste_b950.mjs. O banco 'trava' (a simulação do aumento nunca responde) = a chamada acaba no meio.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t950 = fs.readFileSync(path.join(AQUI, 'teste_b950.mjs'), 'utf8'), c1 = t950.indexOf('/* 1 — ler a ordem escrita */'); if (c1 < 0) throw new Error('teste_b950 mudou');
const corpo = t950.slice(0, c1) + `
db.exec('CREATE TABLE IF NOT EXISTS aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
const P2 = { n: 1, tipo: 'port', origem: 'Bradesco', contrato: '0123400000177', valor: 2100, parcela: 580.04 }, P3 = { n: 2, tipo: 'port', origem: 'Banco Paraná', contrato: '58000000001', valor: 1100, parcela: 117.22 }, AU = n => ({ n, tipo: 'aumento', valor: 1726.79, parcela: 38.82 }), RF = { n: 1, tipo: 'refin', banco: 'C6', contrato: '010000000936', contratos: ['010000000936'], valor: 5400, parcela: 178, prazo: 108 };
const vai = async (itens, txt, o = {}) => { const M = mundo({ ms: [], env: o.env, P: { oferta: { t: BR(21, 19, 27), itens }, semMargem: 1 } }); db.prepare('INSERT OR REPLACE INTO aum VALUES (?,?,?,?)').run(F, 'junto', 0, JSON.stringify({ fone: F, sid: 'dep1', conv: CV, cpf: CPF, nm: 'Fulano', st: 'junto', banco: 'FACTA', libOf: '1.726,79', parcOf: '38,82', esp: '41', idade: 61, marg: 38.82, mAum: 38.82, conta: {}, ficha: { nome: 'FULANO TESTE', nascimento: '01/01/1965', beneficio: '1234567890', renda: 1621 } }));
  const f0 = globalThis.fetch; let nc = 0; if (o.trava) globalThis.fetch = (u, op) => /zapresponder|anthropic/.test(String(u)) ? f0(u, op) : (nc++, new Promise(() => {}));
  await Promise.race([W.f2Resposta(M.env, M.P, txt, M.io).catch(e => { M.erro = String(e); }), new Promise(z => setTimeout(z, 9000))]);
  const A = JSON.parse(db.prepare('SELECT v FROM aum WHERE fone = ?').get(F).v); return { porta: !!M.kv('portjob:' + CPF), refin: !!M.kv('refinjob:' + CPF), io: M.io.env9, zap: M.S.zap.join('|'), A: A.st, prox: +A.prox || 0, st: M.st(), nc, n: M.cnt('b1033_ordem'), er: M.erro, reg: M.reg().slice(-500) }; };
let r = await vai([P2, P3, AU(3)], '4', { trava: 1 }); T('caso real, banco trava: as trocas ficam registradas', r.porta && r.nc > 0, r); T('caso real: o aviso das partes sai', r.io.some(x => /Parte 1 de 3/.test(x)), r.io); T('caso real: o pedido sai de "sim"', r.st === 'ofer', r.st); T('o aumento foi começado, com o alarme de 15 min', r.A === 'dig' && r.prox > 0 && r.n === 1 && /pré-proposta do aumento/.test(r.zap), r);
r = await vai([RF, AU(2)], '3', { trava: 1 }); T('renovação + aumento, banco trava: a renovação fica registrada', r.refin && r.A === 'dig', r);
r = await vai([P2, P3, AU(3)], '3'); T('só o aumento: começa na hora, sem troca', !r.porta && r.A !== 'junto' && r.n === 0 && /pré-proposta do aumento/.test(r.zap), r);
r = await vai([P2, P3, AU(3)], '1 e 2'); T('só as trocas: o aumento fica como estava', r.porta && r.A === 'junto' && r.n === 0, r);
r = await vai([P2, P3, AU(3)], '4', { trava: 1, env: { B1033: '0' } }); T('B1033 = 0: como antes (o defeito aparece: sem trocas)', !r.porta && !r.io.some(x => /Parte 1 de 3/.test(x)), r);
console.log('teste_b1033: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1033_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, WORKER: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
