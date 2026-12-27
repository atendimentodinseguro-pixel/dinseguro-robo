// Teste SEM ENVIO da B1045 (engenheiro 27/12, falhas 4614, 4615 e 4616). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1045.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_b979.mjs (zelador) e do teste_b979m.mjs (follow-up da manhã), sem repetir o código deles.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const pega = (arq, marca) => { const t = fs.readFileSync(path.join(AQUI, arq), 'utf8'), c = t.indexOf(marca); if (c < 0) throw new Error(arq + ' mudou'); return t.slice(0, c); };
const ID = 'Consultei aqui com carinho: os bancos com que trabalhamos fazem o empréstimo consignado *até os 76 anos de idade* e, por isso, hoje não consigo.', MOT = 'recusou o aumento, só quer portabilidade, e hoje nenhum banco faz', OF = 'Novo Crédito Disponível: R$ 4.000,00 em 108x de R$ 90,00. Quer seguir?';
const cab = `\nconst ID = ${JSON.stringify(ID)}, MOT = ${JSON.stringify(MOT)}, OF = ${JSON.stringify(OF)};\n`;
const zel = pega('teste_b979.mjs', 'const S = [[').replace('soCpf979, notaRadar978', 'soCpf979, notaRadar978, semAcomp980') + cab + `
const z = async (x, o = {}) => { const w = await roda(Object.assign({}, o, { msgs: x.slice().sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)) })); return { e: w.enviou, n: w.cnt('b917_toque'), i: w.cnt('b1045_idade'), S: w.S(), r: w.reg('zel') }; };
const base = [SIMU, m('usuario', 'Não quero não', 200), m('atendente', 'Tá certo, Maria, não faço', 190)], E = { enc: { min: 188, mot: MOT } }, OK = m('usuario', 'Ok', 185), dep = m('atendente', 'Obrigada pelo carinho', 180);
let r = await z([...base, OK, dep], E); T('caso real: recusou, encerrou, Ok → não sai', !r.e && r.n === 1 && !r.S.prox && !r.S.s1, r);
r = await z(base, E); T('sem o Ok: já não saía', !r.e && r.n === 1, r);
r = await z([...base, OK, dep]); T('sem encerramento: sai', r.e, r);
r = await z([...base, m('usuario', 'Quanto fica a parcela?', 185), dep], E); T('fala nova de verdade: sai', r.e && r.n === 0, r);
r = await z([...base, m('usuario', 'Sim', 185), dep], E); T('Sim não é cortesia: sai', r.e && r.n === 0, r);
r = await z([...base, OK, m('atendente', OF, 180)], E); T('oferta nova depois do encerramento: sai', r.e && r.n === 0, r);
r = await z([...base, OK, dep], { enc: { min: 188, mot: 'já recebeu a resposta final' } }); T('encerrado sem recusa: como antes', r.e, r);
r = await z([...base, OK, dep], { ...E, env: { B1045: '0' } }); T('B1045 = 0: como antes', r.e, r);
r = await z([SIMU, m('usuario', '04/06/1939', 200), m('atendente', ID, 190)]); T('caso real: retorno por idade → não sai', !r.e && r.i === 1 && !r.S.s1, r);
r = await z([SIMU, m('usuario', '04/06/1939', 200), m('atendente', ID, 190), m('atendente', OF, 185)]); T('oferta depois do retorno por idade: sai', r.e && r.i === 0, r);
r = await z([SIMU, m('usuario', ID, 200), m('atendente', 'combinado então', 190)]); T('texto escrito pelo cliente não conta', r.e, r);
r = await z([SIMU, m('usuario', '04/06/1939', 200), m('atendente', ID, 190)], { env: { B1045: '0' } }); T('idade, B1045 = 0: como antes', r.e, r);
const PED = 'ENGENHEIRO: o ACOMPANHAMENTO DO DIA ainda traz este cliente como "já assinou, cobrar o que falta". Tirar dele, como foi feito na régua (B1005).', ac = async (tx, env = {}, ult = 300) => { const w = mundo(Object.assign({ B773: '0' }, env)); return W.semAcomp980(w.env, F, [m('usuario', 'Obrigado', ult), nota(tx, 200)], Date.now()); };
T('caso real: pedido em ENGENHEIRO vale', !!(await ac(AGN + 'SEM ENVIO\\n' + PED))); T('forma antiga segue valendo', !!(await ac(AGN + 'x\\n⛔ NUVEM: tirar do ACOMPANHAMENTO DO DIA')));
T('só citar o acompanhamento não tira', !(await ac(AGN + 'ACOMPANHAMENTO DO DIA, SEM ENVIO: cliente em análise'))); T('pedido sobre outra coisa não tira', !(await ac(AGN + 'x\\nENGENHEIRO: tirar este cliente da régua da portabilidade')));
T('cliente falou depois: chama', !(await ac(AGN + 'x\\n' + PED, {}, 100))); T('nota sem o AGENTE NUVEM não vale', !(await ac(PED))); T('acompanhamento, B1045 = 0', !(await ac(AGN + 'x\\n' + PED, { B1045: '0' })));
console.log('zelador: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const man = pega('teste_b979m.mjs', "{ const M = mundo(); M.cliente(1, 'sim'").replaceAll('worker_b979m_teste', 'worker_b1045_teste') + cab + `
const U = ONTEM(15, 0), vai = async (i, extra, o = {}) => { const M = mundo({ env: o.env }); M.cliente(i, 'sim', U, { ms: [...conversa('sim', U), ...extra] }); if (o.enc) M.poe('enc:' + fone(i), { t: o.enc, mot: MOT }, 7 * 864e5); await W.fupmRoda(M.env); return { z: M.S.zap.length, a: M.S.ag.length, i: M.cnt('b1045_idade'), r: M.res(i) }; };
const OK = m('usuario', U + 10 * MIN, 'Ok'), enc = U + 5 * MIN;
let r = await vai(1, [OK]); T('sem encerramento: o toque sai', r.z === 1, r);
r = await vai(2, [OK], { enc }); T('encerrado por recusa + Ok: nem toque nem agente', r.z === 0 && r.a === 0, r);
r = await vai(3, [m('usuario', U + 10 * MIN, 'e a portabilidade?')], { enc }); T('fala nova: como antes', r.z + r.a === 1, r);
r = await vai(4, [OK], { enc, env: { B1045: '0' } }); T('B1045 = 0: como antes', r.z === 1, r);
r = await vai(5, [m('atendente', U + 5 * MIN, ID)]); T('retorno por idade: nem toque nem agente', r.z === 0 && r.a === 0 && r.i === 1, r);
r = await vai(6, [m('atendente', U + 5 * MIN, ID)], { env: { B1045: '0' } }); T('idade, B1045 = 0: como antes', r.z + r.a === 1, r);
console.log('manhã: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
let ruim = 0; [zel, man].forEach((c, i) => { const arq = path.join(AQUI, '.tmp_b1045_' + i + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, c); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); } console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); if (r.status !== 0) ruim = 1; });
console.log(ruim ? 'teste_b1045: ERRO' : 'teste_b1045: 0 errados'); process.exit(ruim);
