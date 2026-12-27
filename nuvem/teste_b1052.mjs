// Teste SEM ENVIO da B1052, B1053 e B1054 (engenheiro 27/12, falhas 4648, 4649, 4652 e 4653). Dados inventados. uso: node --no-warnings nuvem/teste_b1052.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_b916 (proposta cancelada), do teste_b925 (evolução) e do teste_b979 (toque), sem repetir o código deles.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), le = f => fs.readFileSync(path.join(AQUI, f), 'utf8');
const TT = "\nlet ok4 = 0, er4 = 0; const T4 = (n, c, i) => { if (c) ok4++; else { er4++; console.log('ERRO: ' + n + ' ' + (i === undefined ? '' : JSON.stringify(i).slice(0, 700))); } };\n", FIM = "\nconsole.log('B52R ' + ok4 + ' ' + er4); process.exit(0);\n";
const roda = (nome, txt) => { const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, txt); try { const r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); const m = (r.stdout || '').match(/B52R (\d+) (\d+)/); console.log((r.stdout || '').split('\n').filter(l => /^(ERRO|B52R)/.test(l)).join('\n')); if (!m) { console.log((r.stderr || '').slice(0, 1500)); return [0, 1]; } return [+m[1], +m[2]]; } finally { fs.unlinkSync(arq); } };
const corta = (t, marca) => { const i = t.indexOf(marca); if (i < 0) throw new Error('teste de base mudou: ' + marca); return t.slice(0, i); };
const troca = (t, a, b) => { if (!t.includes(a)) throw new Error('teste de base mudou: ' + a); return t.split(a).join(b); };

// ── B1052: SEGUNDO BANCO com o C6 sem link ──
let a = corta(le('teste_b916.mjs'), '// ───────── 1. o caso real'); a = troca(a, "new URL('./worker.js', import.meta.url).pathname", 'process.env.W8SRC'); a = troca(a, '/tmp/worker_b916_teste.mjs', '/tmp/worker_b1052a_' + process.pid + '.mjs'); a = troca(a, 'export { WORKER916, f2Cancelada, f2Prox }', 'export { WORKER916, f2Cancelada, f2Prox, agFaz }');
a = troca(a, "data: { id: 901, bank_reference: { proposal_number: '980000608', bank_status: 'REPROVADA', bank_status_description: S.motivo } }", "data: { id: 901, stage: 'awaiting_formalization', bank_reference: o.nc || { proposal_number: '980000608', bank_status: 'REPROVADA', bank_status_description: S.motivo } }");
const A = roda('seg', a + TT + `
const PD = pedido({ esp: '41', idade: 66, inval: 0, car: 0, tent: ['FACTA'], canc1: undefined, nRefeito: 0, posRec: 0, seg2: 'FACTA 125000001', cliT: T0 - 5 * MIN, respT: T0 - 5 * MIN, ficha: { nome: 'MARIA TESTE', beneficio: '1' }, lib: '12.000,00', libReal: '12.000,00', parc: '269,91' });
const ped = async (o, cmd = 'SEGUNDO BANCO QUALIBANK') => { const w = mundo(Object.assign({ pedido: PD }, o)); await W.agFaz(w.env, FONE, CONV, cmd); return w; }; const dev = w => w.reg().join(' ').match(/a nuvem NÃO fez: [^"]*/)?.[0] || '';
let w = await ped({}); T4('C6 reprovado: refaz na hora no Quali, 1 vez, sem devolver', w.S.dig.length === 1 && w.S.dig[0].banco === 'QUALIBANK' && !dev(w), { d: w.S.dig, l: w.reg() });
w = await ped({ env: { B1052: '0' } }); T4('B1052 = 0: devolve como antes', !w.S.dig.length && /só para quem tem o link da FACTA/.test(dev(w)), dev(w));
w = await ped({ nc: { proposal_number: '980000608', bank_status: 'ANDAMENTO', bank_status_description: 'AGUARDA FORM DIG WEB' } }); T4('C6 ainda vivo: não digita e avisa para não digitar em dobro', !w.S.dig.length && /NÃO digite pelo conector/.test(dev(w)) && /não consta reprovado/.test(dev(w)) && w.f2().st === 'slink', dev(w));
w = await ped({ nc: {} , env: {} }); T4('resposta sem status: não digita', !w.S.dig.length, dev(w));
w = await ped({ pedido: Object.assign({}, PD, { st: 'gente' }) }); T4('outro estado: como antes', !w.S.dig.length && /só para quem tem o link da FACTA/.test(dev(w)), dev(w));
w = await ped({ outras: [{ stage: 'in_progress', bank_reference: { proposal_number: '555' }, proposal: { product: { name: 'Novo' } }, dates: { created_at: '2026-12-24 10:00:00' } }] }); T4('outra proposta já assinada: não refaz', !w.S.dig.length, w.reg());` + FIM);

// ── B1053: documento de proposta sem aceite ──
let b = corta(le('teste_b925.mjs'), '{ const M = mundo({ obs: cred() });'); b = troca(b, "new URL(process.env.WK || './worker.js', import.meta.url).pathname", 'process.env.W8SRC'); b = troca(b, '/tmp/worker_b925_teste.mjs', '/tmp/worker_b1052b_' + process.pid + '.mjs'); b = troca(b, "created_at: iso(T0 - 3 * DIA), updated_at", "created_at: iso(T0 - 3 * DIA), formalization_date: o.form || null, updated_at");
const B = roda('evo', b + TT + `
const OB = [{ t: T0 - 5 * MIN, tx: 'PENDENTE DOC E SELFIE' }], N = NUM(77), A9 = '🧑‍💻 AGENTE NUVEM 09:43 — ', nt = (tx, min = 60) => msg('comentario', T0 - min * MIN, tx);
const vai = async (ms, o = {}) => { const M = mundo(Object.assign({ obs: OB, ms }, o)); await W.evoUm(M.env, 77); return M; };
let M = await vai([]); T4('sem nota: chama', M.S.ag.length === 1, M.reg());
const NR = A9 + 'NÃO PEDI DOCUMENTO: o cliente NÃO aceitou a troca com troco. Mesmo assim ela foi digitada no C6 (' + N + ' e 980000001).';
M = await vai([nt(NR)]); T4('caso real: nota do agente → não chama', M.S.ag.length === 0 && M.cnt('b1053_semace') === 1 && !M.S.zap.length, M.reg());
M = await vai([nt('🛠️ ENGENHEIRO — por que a troca foi digitada sem aceite (C6 ' + N + ' e 980000001): erro da nuvem.')]); T4('nota do engenheiro → não chama', M.S.ag.length === 0, M.reg());
M = await vai([nt(NR)], { env: { B1053: '0' } }); T4('B1053 = 0: chama', M.S.ag.length === 1);
M = await vai([nt(NR), msg('atendente', T0 - 30 * MIN, 'Segue o link https://web.c6consig.com.br/abc')]); T4('link do C6 mandado: chama', M.S.ag.length === 1);
M = await vai([nt(NR)], { form: '2026-12-23 10:00:00' }); T4('proposta formalizada: chama', M.S.ag.length === 1);
M = await vai([nt(A9 + 'o cliente NÃO aceitou a troca 980000001.')]); T4('nota de outra proposta: chama', M.S.ag.length === 1);
M = await vai([nt(A9 + 'C6 ' + N + ' assinada; o cliente NÃO aceitou o aumento.')]); T4('recusou só o aumento: chama', M.S.ag.length === 1);
M = await vai([nt(NR, 73 * 60)]); T4('nota com mais de 3 dias: chama', M.S.ag.length === 1);
M = await vai([nt(NR)], { banco: 'Banco Qualibank' }); T4('outro banco: como antes', M.S.ag.length === 1);` + FIM);

// ── B1054: o atendente pediu o extrato ──
const C = roda('toque', corta(le('teste_b979.mjs'), 'const S = [[') + TT + `
const EX = m('atendente', 'O valor certinho eu fecho com o extrato de empréstimo tirado *hoje*. Consegue baixar o PDF e me mandar agora?', 185), B2 = [SIMU, m('usuario', 'quero pagar menos', 200)]; const jx = w => /B1054/.test(w.reg('zel'));
let w = await roda({ msgs: M }); T4('sem pedido de extrato: o toque sai', w.enviou && !jx(w), w.reg('zel'));
w = await roda({ msgs: [...B2, EX] }); T4('caso real: não pede SIM, chama o agente', !w.enviou && jx(w) && w.cnt('b1054_ext') === 1 && !w.S().prox && w.S().s1 > 0, w.reg('zel'));
w = await roda({ msgs: [...B2, EX], env: { B1054: '0' } }); T4('B1054 = 0: sai', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...B2, m('bot', 'Precisamos do seu Extrato em PDF, pode mandar?', 185)] }); T4('pedido automático da nuvem: como antes', !jx(w), w.reg('zel'));
w = await roda({ msgs: [...B2, m('atendente', 'São R$ 4.000,00. Se puder mandar o extrato, melhor.', 185)] }); T4('mensagem com valor: sai', w.enviou && !jx(w), w.reg('zel'));
w = await roda({ msgs: [...B2, EX, m('atendente', 'Qualquer coisa estou aqui', 184)] }); T4('mensagem mais nova sem extrato: sai', w.enviou && !jx(w), w.reg('zel'));` + FIM);
const ok = A[0] + B[0] + C[0], er = A[1] + B[1] + C[1]; console.log('teste_b1052: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
