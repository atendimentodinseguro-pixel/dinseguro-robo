// Teste SEM ENVIO da B1032 (engenheiro 27/12, falha 4584). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1032.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_b979.mjs (zelador) e do teste_b979m.mjs (follow-up da manhã), sem repetir o código deles.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const pega = (arq, marca) => { const t = fs.readFileSync(path.join(AQUI, arq), 'utf8'), c = t.indexOf(marca); if (c < 0) throw new Error(arq + ' mudou'); return t.slice(0, c); };
const AS = '☁️ NUVEM 10:44 — AUMENTO DE SALÁRIO — ASSINOU a pré-proposta do aumento QUALIBANK nº 1 (R$ 1.744,10). Etiqueta 05 D.';
const zel = pega('teste_b979.mjs', 'const S = [[') + `
const AS = ${JSON.stringify(AS)}, US = m('usuario', 'e aí', 200), z = async (x, env, aum) => { const w = await roda({ msgs: x.slice().sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)), env, aum }); return { e: w.enviou, n: w.cnt('b1032_toque'), S: w.S(), r: w.reg('zel') }; };
let r = await z([SIMU, US, m('atendente', 'combinado então', 190)]); T('sem aumento assinado: o toque sai como antes', r.e && r.n === 0, r);
r = await z([SIMU, US, nota(AS, 185), m('atendente', 'combinado então', 190)]); T('caso real: aumento assinado, toque não sai', !r.e && r.n === 1 && !r.S.s1, r);
r = await z([SIMU, US, nota(AS, 185), m('atendente', 'Novo Crédito Disponível: R$ 4.000,00 em 108x de R$ 90,00. Quer seguir?', 180)]); T('oferta nova depois da assinatura: sai', r.e && r.n === 0, r);
r = await z([SIMU, US, nota(AS, 185), m('atendente', 'combinado então', 190)], { B1032: '0' }); T('B1032 = 0: como antes', r.e, r);
r = await z([SIMU, US, nota('🧑‍💻 AGENTE NUVEM — ainda não ASSINOU a pré-proposta do aumento', 185), m('atendente', 'combinado então', 190)]); T('nota do agente com as mesmas palavras não conta', r.e, r);
console.log('zelador: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const man = pega('teste_b979m.mjs', "{ const M = mundo(); M.cliente(1, 'sim'").replaceAll('worker_b979m_teste', 'worker_b1032_teste') + `
const AS = ${JSON.stringify(AS)}, U = ONTEM(15, 0); const vai = async (i, ms, o = {}) => { const M = mundo({ env: o.env }); M.cliente(i, 'sim', U, { ms }); if (o.aum) { db.exec('CREATE TABLE IF NOT EXISTS aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); db.prepare('INSERT OR REPLACE INTO aum VALUES (?,?,?,?)').run(fone(i), o.aum.st, 0, JSON.stringify(Object.assign({ fone: fone(i) }, o.aum))); } await W.fupmRoda(M.env); return { z: M.S.zap.length, n: M.cnt('b1032_manha'), r: M.res(i) }; };
let r = await vai(1, conversa('sim', U)); T('sem aumento: o toque sai', r.z === 1, r);
r = await vai(2, [...conversa('sim', U), m('comentario', U + 5 * MIN, AS)]); T('nota de assinado: não sai', r.z === 0 && r.n === 1, r);
r = await vai(3, conversa('sim', U), { aum: { st: 'aguarda', tAss: U + 5 * MIN } }); T('registro do aumento assinado: não sai', r.z === 0 && r.n === 1, r);
r = await vai(4, conversa('sim', U), { aum: { st: 'aguarda', tAss: U - 60 * MIN } }); T('simulação mais nova que a assinatura: sai', r.z === 1, r);
r = await vai(5, conversa('sim', U), { aum: { st: 'link' } }); T('aumento sem assinatura: sai', r.z === 1, r);
r = await vai(6, [...conversa('sim', U), m('comentario', U + 5 * MIN, AS)], { env: { B1032: '0' } }); T('B1032 = 0: como antes', r.z === 1, r);
console.log('manhã: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
let ruim = 0; [zel, man].forEach((c, i) => { const arq = path.join(AQUI, '.tmp_b1032_' + i + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, c); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); } console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); if (r.status !== 0) ruim = 1; });
console.log(ruim ? 'teste_b1032: ERRO' : 'teste_b1032: 0 errados'); process.exit(ruim);
