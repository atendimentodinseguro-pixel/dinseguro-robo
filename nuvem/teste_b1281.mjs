// Teste SEM ENVIO da B1281 (engenheiro 29/12, falha 5817): o link que aparece depois espera quando a nota do agente diz "não mandar link". Dados inventados.
// Usa o mundo de mentira do teste_b916. uso: TZ=UTC node --no-warnings nuvem/teste_b1281.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)); let a = fs.readFileSync(path.join(AQUI, 'teste_b916.mjs'), 'utf8');
const troca = (x, y) => { if (!a.includes(x)) throw new Error('teste de base mudou: ' + x); a = a.split(x).join(y); };
a = a.slice(0, a.indexOf('// ───────── 1. o caso real')); troca('/tmp/worker_b916_teste.mjs', '/tmp/worker_b1281_' + process.pid + '.mjs');
troca('export { WORKER916, f2Cancelada, f2Prox }', 'export { WORKER916, f2LinkEspera }');
troca("return R({ messages: [] })", 'return R({ messages: o.msgs || [] })');
troca("R({ data: { id: 901, bank_reference: { proposal_number: '980000608', bank_status: 'REPROVADA', bank_status_description: S.motivo } } })", "R({ data: { id: 901, stage: o.stage || 'awaiting_formalization', bank_reference: { proposal_number: '980000608', bank_status: o.bs || 'ANDAMENTO', bank_status_description: 'AGUARDA FORM DIG WEB', formalization_link: LK } } })");
a += `
const LK = 'https://web.c6consig.com.br/TESTE1281', m = (autor, min, tx) => ({ _id: 'x' + min + autor, autor, createdAt: new DataReal(T0 - min * MIN).toISOString(), mensagem: { type: 'text', mensagem: tx } });
const nota = (tx, min = 9) => m('comentario', min, tx + '\\n🧑‍💻 AGENTE NUVEM 19:08 — PEDI A CONTA ANTES DO LINK');
const vai = async (msgs, o = {}) => { const P = pedido(Object.assign({ tSl: T0 - 10 * MIN, tSim: T0 - H, tent: ['C6'], canc1: undefined, tipo: '30min' }, o.P)); const w = mundo(Object.assign({}, o, { msgs, pedido: P })); await W.f2LinkEspera(w.env, JSON.parse(JSON.stringify(P))); w.saiu = w.S.zap.some(z => z.includes(LK)); w.cnt = db.prepare("SELECT SUM(n) n FROM cnt WHERE k = 'b1281_segura'").get().n || 0; return w; };
const N = '⛔ NUVEM: não mandar link antes de o Marcos informar a conta dele'; let w;
w = await vai([]); T('sem nota: o link sai', w.saiu, w.reg());
w = await vai([nota(N)]); T('caso real: não sai, segue em slink, agente chamado 1 vez, conta 1', !w.saiu && w.f2().st === 'slink' && w.f2().seg1281 > 0 && w.f2().tSt === T0 + 5 * MIN && w.S.ag.length === 1 && w.cnt === 1, [w.f2(), w.S, w.reg()]);
T('a nota leva o link e o motivo', w.notas().some(x => x.includes(LK) && /NÃO FOI MANDADO/.test(x)), w.notas());
w = await vai([nota(N)], { P: { seg1281: T0 - 9 * MIN } }); T('segunda volta: segura sem chamar de novo', !w.saiu && w.S.ag.length === 0 && w.f2().st === 'slink', w.S);
w = await vai([nota('⛔ NUVEM: não mandar link nem lembrete de link antes de ele informar a conta')]); T('segunda frase real: segura', !w.saiu);
w = await vai([nota('⛔ NUVEM: não digitar sozinha e não mandar link. NÃO fechar.')]); T('ordem sem condição: segura', !w.saiu);
w = await vai([nota(N)], { env: { B1281: '0' } }); T('B1281 = 0: sai como antes', w.saiu);
w = await vai([nota('⛔ NUVEM: não digitar outra')]); T('só não digitar outra: sai', w.saiu, w.reg());
w = await vai([nota('⛔ NUVEM: não mandar o link antigo')]); T('só o link antigo: sai', w.saiu);
w = await vai([nota('⛔ NUVEM: não mandar o link da troca')]); T('nota da troca: sai', w.saiu);
w = await vai([nota(N, 30)]); T('nota de antes da gravação: como antes', w.saiu);
w = await vai([m('comentario', 5, '☁️ NUVEM 19:06 — ' + N)]); T('nota da própria nuvem não vale', w.saiu);
w = await vai([m('usuario', 5, N)]); T('texto do cliente não vale', w.saiu);
w = await vai([nota(N, 9), nota('O link novo é para mandar', 3)]); T('nota mais nova libera', w.saiu);
w = await vai([nota(N, 9), m('atendente', 3, 'Segue: ' + LK)]); T('o agente já mandou o link: só a régua, sem repetir', !w.saiu && w.f2().st === 'feito', w.f2());
w = await vai([nota(N)], { stage: 'canceled', bs: 'REPROVADA' }); T('reprovada enquanto segura: não manda o link', !w.saiu && w.f2().st !== 'slink', [w.f2(), w.reg()]);
w = await vai([nota(N)], { P: { tSl: T0 - 121 * MIN } }); T('2 h segurado: para de olhar', !w.saiu && w.f2().st === 'gente', w.f2());
console.log('B81R ' + ok + ' ' + er); process.exit(0);`;
const arq = path.join(AQUI, '.tmp_b1281_' + process.pid + '.mjs'); fs.writeFileSync(arq, a); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); }
const x = (r.stdout || '').match(/B81R (\d+) (\d+)/); console.log((r.stdout || '').split('\n').filter(l => /^ERRO/.test(l)).join('\n') + (x ? '' : (r.stderr || '').slice(0, 1500))); console.log('teste_b1281: ' + (x ? x[1] : 0) + ' certos · ' + (x ? x[2] : 1) + ' errados'); process.exit(x && x[2] === '0' ? 0 : 1);
