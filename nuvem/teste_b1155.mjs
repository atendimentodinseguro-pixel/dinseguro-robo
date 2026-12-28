// Teste SEM ENVIO da B1155 (desistência não é oferta do banco antigo), da B1156 (trava 'sem chamado por mudança de status') e da B1157 (toque com outra ordem na mesma frase). Dados inventados. uso: node --no-warnings nuvem/teste_b1155.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_b1144 (régua) e do teste_b978 (conversa do Zap).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), le = f => fs.readFileSync(path.join(AQUI, f), 'utf8');
const TT = "\nlet ok4 = 0, er4 = 0; const T4 = (n, c, i) => { if (c) ok4++; else { er4++; console.log('ERRO: ' + n + ' ' + (i === undefined ? '' : JSON.stringify(i).slice(0, 900))); } };\n", FIM = "\nconsole.log('B64R ' + ok4 + ' ' + er4); process.exit(0);\n";
const corta = (t, marca) => { const i = t.indexOf(marca); if (i < 0) throw new Error('teste de base mudou: ' + marca); return t.slice(0, i); };
const roda = (nome, txt) => { const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, txt.replace(/\/tmp\/worker_b\w+_teste\.mjs/g, '/tmp/worker_b1155_' + nome + '_' + process.pid + '.mjs')); try { const r = spawnSync(process.execPath, ['--no-warnings', arq, SRC], { env: { ...process.env, WORKER: SRC, TZ: 'UTC' }, encoding: 'utf8', timeout: 120000 }); const m = /B64R (\d+) (\d+)/.exec(r.stdout); console.log(r.stdout.replace(/B64R.*\n?/, '').trim()); if (!m) { console.log(nome + ' não terminou: ' + r.stderr.slice(0, 800)); return [0, 1]; } return [+m[1], +m[2]]; } finally { fs.rmSync(arq, { force: true }); } };

const A = roda('regua', corta(le('teste_b1144.mjs'), "{ const M = cen({ obs: { 1002: [SEG] } });") + TT + `
const fala = async (tx, env) => { const M = mundo({ msgs: [m('usuario', BR(2026, 12, 22, 15, 0), tx)], props: vivos, env }); M.poe('rpt:1001', regua()); await M.roda(BR(2026, 12, 23, 10, 5)); return M; };
const REAL = 'Não foi a demora, falou que caiu na conta hoje, eu não vou querer não, eu vou cancelar depois';
let M = await fala(REAL); T4('caso real: conta como desistência', M.cnt('b1155_desiste') === 1 && M.agente() === 1, [M.motivo(), M.cnt('b1155_desiste')]); T4('a régua pausa e a Stefany é avisada, como antes', !!M.R().pz893 && M.avisos().length === 1, [M.R(), M.avisos()]);
/* o motivo guardado é cortado: a fala curta deixa ver o texto */ M = await fala('cancela'); T4('o chamado diz desistência, sem falar de oferta', /\\(desistência ou cancel/.test(M.motivo()), M.motivo());
for (const x of ['O banco me ofereceu juros menores, vou cancelar', 'Me ligaram e vou desistir', 'Eles vão baixar os juros, quero cancelar', 'Recebi uma proposta melhor']) { M = await fala(x); T4('oferta segue como oferta: ' + x, M.cnt('b1155_desiste') === 0 && M.agente() === 1 && !!M.R().pz893, M.motivo()); }
M = await fala('cancela', { B1155: '0' }); T4('B1155 = 0: era assim', M.cnt('b1155_desiste') === 0 && /\\(oferta do banco/.test(M.motivo()), M.motivo());` + FIM);

const B = roda('conv', corta(le('teste_b978.mjs'), '/* 1. leitura da nota */').replace('notaToque978, toque978', 'cancel773, notaToque978, toque978') + TT + `
const Q = W.notaToque978, N = '⛔ NUVEM: não mandar toque do link nem mensagem automática antes das 13:30, e não digitar o empréstimo novo de R$ 9.793,92 (margem livre R$ 0,05).';
T4('caso real: segura o toque do aumento', Q(N, QUA, 'aumento')); T4('"nem" + outra ordem', Q('⛔ NUVEM: não mandar o link e não simular a troca.', QUA, 'aumento'));
T4('alvo na própria ordem continua valendo', !Q('⛔ NUVEM: não mandar o link da troca, e não digitar o aumento.', QUA, 'aumento') && Q('⛔ NUVEM: não mandar o link do aumento, e não digitar a troca.', QUA, 'aumento'));
T4('ordem sem toque não segura', !Q('⛔ NUVEM: não mandar simulação, e não cobrar o link.', QUA, 'aumento')); T4('duas ordens de mandar seguem lidas juntas', Q(N1, QUA, 'aumento') && Q(N1, FAC, 'margem') && Q(N2, QUA, 'aumento'));
const T0 = AGN + 'NÃO QUER.\\n⛔ NUVEM: sem desbloqueio, sem anuência, sem oferta e sem chamado por mudança de status desta proposta enquanto estiver com a 00 K.', SK = AGN + 'x\\n⛔ NUVEM: não chamar por mudança de status.';
const ST = x => 'TAREFA DA NUVEM — STATUS NOVO NO BANCO: C6 nº 999000111 (R$ 251,32) agora: "' + x + '" (C6 esteira de 11:30). Ação: x', DB = ST('AND · AGUARDA DESBLOQ BNF · CONCLUÍDO');
const vai = async (ms, mot, o = {}) => { const M = mundo(ms, o.env); await M.env.KV.put('k773_' + fo, o.k === 0 ? '0' : '1'); const r = await W.agSoMudou(M.env, fo, V, mot); return Object.assign(r, { c: M.cnt('b1156_status') }); };
const U = m('usuario', 'Sim', 200), base = [U, m('comentario', T0, 100)];
let r = await vai(base, DB); T4('caso real: não chama', r.pula && r.c === 1, r);
r = await vai([U, m('comentario', T0, 100), m('comentario', AGN + 'outra nota', 50)], DB); T4('nota nova por cima não derruba a ordem', r.pula, r);
r = await vai([m('comentario', T0, 100), m('usuario', 'mudei de ideia', 20)], DB); T4('cliente escreveu depois: chama', !r.pula, r);
r = await vai(base, DB, { k: 0 }); T4('00 K tirada: chama', !r.pula, r); r = await vai([U, m('comentario', SK, 100)], DB, { k: 0 }); T4('ordem sem 00 K vale sem a etiqueta', r.pula, r);
for (const x of ['CANCELADA', 'REPROVADA', 'CONTRATO PAGO', 'INTEGRADO', 'DOCUMENTOS PENDENTES', 'AJUSTAR DADOS PGTO', 'AGUARDA SLDO PORT']) { r = await vai(base, ST(x)); T4('chama sempre: ' + x, !r.pula, r); }
r = await vai(base, 'CLIENTE ESCREVEU: oi'); T4('chamado de outro tipo passa', !r.pula, r); r = await vai([U, m('comentario', AGN + 'x', 100)], DB); T4('sem a ordem: chama', !r.pula, r);
r = await vai([m('usuario', 'Sim', 9000), m('comentario', T0, 8000)], DB); T4('nota de mais de 5 dias: chama', !r.pula, r);
r = await vai([U, m('comentario', T0.replace('AGENTE NUVEM', 'NUVEM'), 100)], DB); T4('nota que não é do agente: chama', !r.pula, r);
r = await vai(base, 'TAREFA DA NUVEM — PORTABILIDADE nº NC 1: o status mudou de "CONSULTA MARGEM" para "AGUARDA DESBLOQ BNF" (port).'); T4('mesmo aviso pela régua: não chama', r.pula, r);
r = await vai(base, DB, { env: { B1156: '0' } }); T4('B1156 = 0: chama (era assim)', !r.pula, r);` + FIM);
const ok = A[0] + B[0], er = A[1] + B[1]; console.log('B1155, B1156 e B1157: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
