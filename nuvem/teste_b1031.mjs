// Teste SEM ENVIO da B1031 (engenheiro 27/12, falhas 4576 e 4578). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1031.mjs (W8SRC=outra cópia)
// Usa o mundo de mentira do teste_b979m.mjs (follow-up da manhã), sem repetir o código dele.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t979 = fs.readFileSync(path.join(AQUI, 'teste_b979m.mjs'), 'utf8'), c1 = t979.indexOf("{ const M = mundo(); M.cliente(1, 'sim'"); if (c1 < 0) throw new Error('teste_b979m mudou');
const corpo = t979.slice(0, c1).replaceAll('worker_b979m_teste', 'worker_b1031_teste') + `
const U = ONTEM(15, 0), CP = [m('usuario', U - 10 * MIN, 'oi'), m('atendente', U - 5 * MIN, 'Para eu fazer a sua simulação, me manda o seu CPF?'), m('usuario', U, 'depois mando')];
const vai = async (i, ms, o = {}) => { const M = mundo({ env: o.env }); M.cliente(i, 'sim', U, { ms, P: o.P }); if (o.clt) { db.exec('CREATE TABLE IF NOT EXISTS clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); db.prepare('INSERT OR REPLACE INTO clt VALUES (?,?,?,?)').run(fone(i), o.clt.st, 0, JSON.stringify(o.clt)); } await W.fupmRoda(M.env); return { z: M.S.zap.length, ag: M.S.ag.length, r: M.res(i), n: M.cnt('b1031_sem'), c: M.cnt('b1031_clt') }; };
let r = await vai(1, CP); T('só o pedido do CPF: não fala em simulação, agente chamado', r.z === 0 && r.ag === 1 && r.n === 1, r);
r = await vai(2, [...CP.slice(0, 1), m('atendente', U - 5 * MIN, 'Me manda o CPF?'), m('comentario', U - 4 * MIN, 'nota: simulação de R$ 500,00 não saiu'), m('usuario', U, 'ok')]); T('valor só na nota interna: não fala em simulação', r.z === 0 && r.ag === 1, r);
r = await vai(3, conversa('sim', U)); T('recebeu simulação com valor: o toque sai', r.z === 1 && r.ag === 0, r);
r = await vai(4, CP, { P: { st: 'zelok', cpf: C(4), nm: 'Joana', lib: '5.000,00', tSim: U - 60 * MIN } }); T('simulação em outra conversa (pedido de ontem): o toque sai', r.z === 1, r);
r = await vai(5, CP, { P: { st: 'zelok', cpf: C(5), nm: 'Joana', lib: '5.000,00', tSim: U - 9 * D } }); T('simulação velha: agente', r.z === 0 && r.ag === 1, r);
r = await vai(6, CP, { clt: { fone: fone(6), st: 'fim', tFim: U } }); T('caso real: CLT encerrado sem oferta: ninguém', r.z === 0 && r.ag === 0 && r.c === 1, r);
r = await vai(7, conversa('sim', U), { clt: { fone: fone(7), st: 'fim', tFim: U } }); T('CLT encerrado, mas com valor na conversa: o toque sai', r.z === 1, r);
r = await vai(8, CP, { clt: { fone: fone(8), st: 'agente', tMod: U } }); T('CLT com o agente: agente', r.z === 0 && r.ag === 1, r);
r = await vai(9, CP, { env: { B1031: '0' } }); T('B1031 = 0: como era', r.z === 1, r);
console.log('teste_b1031: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1031_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
