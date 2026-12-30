// Teste SEM ENVIO da B1329, B1330, B1331 e B1332 (engenheiro 30/12, falhas 5925, 5917, 5924 e 5926). uso: node --no-warnings nuvem/teste_b1332.mjs (W8SRC=outra cópia). Funções reais, dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const pega = (arq, marca) => { const t = fs.readFileSync(path.join(AQUI, arq), 'utf8'), c = t.indexOf(marca); if (c < 0) throw new Error(arq + ' mudou'); return t.slice(0, c); };
const um = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('âncora: ' + a.slice(0, 60)); return t.replace(a, () => b); };
/* ---- B1330: zelador do teste_b979, com o New Corban de mentira ---- */
let zel = um(pega('teste_b979.mjs', 'const S = [['), "if (/\\/messages/.test(u)", "if (/newcorban/.test(u)) { G.nc = (G.nc || 0) + 1; return G.ncCai ? J({}, 500) : J({ data: G.props || [] }); }\n  if (/\\/messages/.test(u)") + `
const CPF = '11144477735', dia = min => new Date(Date.now() - min * MIN - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
const pr = (min, stage, nome) => ({ stage, customer: { cpf: CPF }, dates: { created_at: dia(min) }, bank_reference: { bank_status: 'X', proposal_number: '1' + min }, proposal: { bank: { name: 'Quali' }, product: { name: nome || 'Portabilidade' } } });
const US = m('usuario', 'e aí', 200), OUT = m('atendente', 'combinado então', 190), z = async (props, o = {}) => { G.props = props; G.ncCai = o.cai; G.nc = 0; const w = await roda({ msgs: o.msgs || [SIMU, US, OUT], env: o.env, S0: o.S0, f2: { st: 'fim', cpf: CPF, nm: 'Teste' } }); return { e: w.enviou, n: w.cnt('b1330_toque'), nc: G.nc, f: w.tentouFechar, S: w.S(), r: w.reg('zel') }; };
let r = await z([]); T('sem proposta: o toque sai', r.e && !r.n, r);
r = await z([pr(60, 'in_progress')]); T('caso real: assinou depois da simulação, toque não sai', !r.e && r.n === 1 && !r.S.s1, r);
const S1 = r.S; r = await z([pr(60, 'in_progress')], { S0: S1 }); T('volta seguinte: não sai e não consulta de novo', !r.e && r.nc === 0, r);
r = await z([pr(3000, 'in_progress')]); T('oferta mais nova que a assinatura e sem proposta: sai', r.e && !r.n, r);
r = await z([pr(3000, 'in_progress'), pr(60, 'awaiting_formalization', 'Aumento')]); T('a oferta nova já virou proposta: não sai', !r.e && r.n === 1, r);
r = await z([pr(60, 'awaiting_formalization')]); T('só proposta sem assinatura: como antes', r.e && !r.n, r);
r = await z([pr(60, 'canceled')]); T('cancelada: sai', r.e, r);
r = await z([pr(60, 'in_progress')], { cai: 1 }); T('New Corban fora: como antes', r.e, r);
r = await z([pr(60, 'in_progress')], { env: { B1330: '0' } }); T('B1330 = 0: como antes', r.e && !r.n, r);
const FE = { s1: Date.now() - 185 * MIN, s2: Date.now() - 180 * MIN }, MF = [SIMU, US, m('bot', 'Passando para saber se você ainda tem interesse na simulação', 180)];
r = await z([], { S0: FE, msgs: MF }); T('despedida: sem proposta, fecha como antes', r.f || r.e, r);
r = await z([pr(60, 'in_progress')], { S0: FE, msgs: MF }); T('despedida: assinado não recebe e não é fechado', !r.e && !r.f && r.n === 1, r);
console.log('B1330: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
/* ---- B1331: agente pede OFERTA AUMENTO, mundo do teste_b867 ---- */
let of = um(pega('teste_b867.mjs', '// ---------- (1)'), "+ '\\nexport { f2Sim, agFaz };\\n'", "+ '\\nexport { f2Sim, agFaz, ficha1331, mem867Le };\\n'"); of = um(of, "const tmp = '/tmp/worker_b867_'", "troca('async function fcFicha(', 'async function fcFicha(...a) { if (globalThis.__FC) return globalThis.__FC(a[0]); return fcFichaX(...a); } async function fcFichaX(', 'a fcFicha'); troca('async function nvConv(env, fone) {', 'async function nvConv(env, fone) { if (globalThis.__CV) return globalThis.__CV; ', 'a nvConv');\nconst tmp = '/tmp/worker_b1331_'") + `
const F = '5511900008671', vai = async (o = {}) => { limpa(); const w = mundo(o.env); if (!o.semCpf) w.KVM.set('cpf_f_' + F.slice(-11), CPF); globalThis.__CV = Object.assign({ _id: CONV, chatId: F, sessionId: SID, isFechado: false, pushName: 'Fulano T.' }, o.cv || {}); globalThis.__FC = async () => o.fc === undefined ? ficha() : o.fc; const L = []; globalThis.__AUMP = async P => { L.push(P); return true; }; await W.agFaz(w.env, F, CONV, 'OFERTA AUMENTO', Date.now()).catch(e => { w.e = String(e); }); return { L, notas: G.notas.join(' '), n: w.cnt('b1331_ficha'), e: w.e, r: w.reg('f2'), env: G.enviadas.length }; };
let r = await vai(); T('caso real: oferta sai para o CPF do histórico', r.L.length === 1 && r.L[0].cpf === CPF && r.L[0].sid === SID && r.n === 1, r);
T('sem os toques que encerram e sem simulação enviada', r.L[0] && !r.L[0].semMargem && r.env === 0, r);
r = await vai({ cv: { pushName: 'Maria' } }); T('nome diferente: não oferece e diz de quem é', !r.L.length && r.n === 0 && /confirme de quem/.test(r.r.join(" ")), r);
r = await vai({ semCpf: 1 }); T('sem CPF em lugar nenhum: recusa de antes', !r.L.length && /não tenho este cliente na mem/.test(r.r.join(" ")), r);
r = await vai({ fc: { erro: 'x' } }); T('FullConsig fora: diz para pedir de novo', !r.L.length && /peça OFERTA AUMENTO de novo/.test(r.r.join(" ")), r);
r = await vai({ fc: ficha({ margem: -50 }) }); T('margem negativa sem extrato: pede o extrato (B1095)', !r.L.length && /NEGATIVA/.test(r.r.join(" ")), r);
r = await vai({ cv: { _id: CONV2 } }); T('pedido em conversa que não é a aberta: recusa de antes', !r.L.length && r.n === 0, r);
r = await vai({ env: { B1331: '0' } }); T('B1331 = 0: recusa de antes', !r.L.length && /não tenho este cliente na mem/.test(r.r.join(" ")), r);
console.log('B1331: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
/* ---- B1332 e B1329: 30 minutos, mundo do teste_b1302 ---- */
let tr = pega('teste_b1302.mjs', '// 19:27 simulação; roda às 19:58'); tr = um(tr, "process.env.WORKER ||", "process.env.W8SRC ||"); tr = um(tr, 'export { f2Trinta,', 'export { sil1329, semPerf1329, portTextoPartes, aumAceita, f2OfertaAgente, aumPoe, aumLe, aumDb, f2Trinta,'); tr = um(tr, "messages: ms() })", "messages: (o.velha && u.includes(CV)) ? [] : ms() })"); tr = um(tr, "isFechado: false, departamento: 'dep1' };", "isFechado: false, departamento: 'dep1' }; if (o.velha) { conv._id = 'd'.repeat(24); conv.departamento = 'dep2'; }") + `
const vai = async (ms, o = {}) => { const M = mundo(Object.assign({ t: BR(21, 19, 58), ms }, o)); try { await W.f2Trinta(M.env, M.P); } catch (e) { M.e = String(e); } M.fim = JSON.parse(db.prepare('SELECT v FROM f2 WHERE fone = ?').get(F).v); return M; };
let M = await vai([sim], { velha: 1 }); T('caso real: o pedido passa para a conversa nova e segue esperando', M.cnt('b1332_conv') === 1 && M.fim.conv === 'd'.repeat(24) && M.fim.sid === 'dep2' && M.st() === 'sim' && !M.S.cham.length, [M.e, M.st(), M.reg().slice(-300)]);
M = await vai([], { velha: 1 }); T('não está em nenhuma: vai ao agente como antes', M.st() === 'gente' && !M.cnt('b1332_conv'), M.st());
M = await vai([{ a: 'comentario', t: BR(21, 19, 27), x: 'Novo Crédito Disponível R$ 10.000,00' }], { velha: 1 }); T('só uma nota com o texto não conta', M.st() === 'gente' && !M.cnt('b1332_conv'), M.st());
M = await vai([sim], { velha: 1, env: { B1332: '0' } }); T('B1332 = 0: como antes', M.st() === 'gente', M.st());
M = await vai([sim]); T('conversa certa: digita como antes', M.st() !== 'gente' && !M.cnt('b1332_conv'), M.st());
T('partes: aceite mantém o Perfeito, silêncio tira', /^Perfeito, Fulano! ✅/.test(W.portTextoPartes('Fulano', [{ tipo: 'port', valor: 1 }, { tipo: 'aumento', valor: 2 }])) && /^Fulano, como são \\*2 operações/.test(W.semPerf1329(W.portTextoPartes('Fulano', [{ tipo: 'port', valor: 1 }, { tipo: 'aumento', valor: 2 }]))));
const cesta = { t: BR(21, 19, 27), itens: [{ n: 1, tipo: 'refin', banco: 'C6', contrato: '010000000936', contratos: ['010000000936'], valor: 5400, parcela: 178, prazo: 108 }, { n: 2, tipo: 'aumento', valor: 1394.86, parcela: 31.87 }] };
const aum = async (o = {}) => { const M = mundo({ t: BR(21, 19, 58), ms: [sim], env: o.env, P: { oferta: JSON.parse(JSON.stringify(cesta)), semMargem: 1 } }); await W.aumDb(M.env); db.exec('DELETE FROM aum'); await W.aumPoe(M.env, { fone: F, fEnvio: F, sid: 'dep1', conv: CV, cpf: CPF, nm: 'Fulano', st: 'junto', banco: 'QUALIBANK', parc: 31.87, lib: '1.394,86', libOf: '1.394,86', idade: 59, tOf: BR(21, 19, 27) }); try { if (o.agente) await W.f2OfertaAgente(M.env, M.P, [1, 2], M.io, false); else await W.f2Trinta(M.env, M.P); } catch (e) { M.e = String(e); } M.tx = M.S.zap.join(' ') + M.io.env9.join(' '); M.A = await W.aumLe(M.env, F); return M; };
M = await aum(); T('caso real: 30 min sem resposta, digita sem dizer Perfeito', !/Perfeito/.test(M.tx) && M.cnt('b1329_sil') === 1 && M.A && M.A.st !== 'junto', [M.e, M.A && M.A.st, M.tx.slice(0, 500)]);
M = await aum({ agente: 1 }); T('escolha registrada pelo agente: textos de sempre', /Perfeito/.test(M.tx) && /preparando a sua pré-proposta/.test(M.tx) && !M.cnt('b1329_sil'), [M.e, M.tx.slice(0, 500)]);
M = await aum({ env: { B1329: '0' } }); T('B1329 = 0: como antes', /preparando a sua pré-proposta/.test(M.tx) && !M.cnt('b1329_sil'), [M.e, M.tx.slice(0, 500)]);
console.log('B1329 e B1332: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
let ruim = 0; [zel, of, tr].forEach((c, i) => { const arq = path.join(AQUI, '.tmp_b1332_' + i + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, c); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 90000 }); } finally { fs.unlinkSync(arq); } console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); if (r.status !== 0) ruim = 1; });
console.log(ruim ? 'teste_b1332: ERRO' : 'teste_b1332: 0 errados'); process.exit(ruim);
