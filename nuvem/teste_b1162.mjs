// Teste SEM ENVIO da B1162 (01 D só com propostas canceladas), da B1163 (sem promessa de valor a quem já fechou) e da B1164 (troca sem banco com o aumento já digitado). Dados inventados.
// uso: node --no-warnings nuvem/teste_b1162.mjs (W8SRC=outra cópia) · usa os mundos de mentira do teste_b1059, do teste_b1022 e do teste_b884
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), le = f => fs.readFileSync(path.join(AQUI, f), 'utf8');
const TT = "\nlet ok4 = 0, er4 = 0; const T4 = (n, c, i) => { if (c) ok4++; else { er4++; console.log('ERRO: ' + n + ' ' + (i === undefined ? '' : JSON.stringify(i).slice(0, 900))); } };\n", FIM = "\nconsole.log('B64R ' + ok4 + ' ' + er4); process.exit(0);\n";
const roda = (nome, txt) => new Promise(fim => { const id = nome + '_' + process.pid, arq = path.join(AQUI, '.tmp_' + id + '.mjs'); fs.writeFileSync(arq, txt.replace(/\/tmp\/worker_b\w+_teste\.mjs/g, '/tmp/worker_b1162_' + id + '.mjs')); const p = spawn(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC, WORKER: SRC, TZ: 'UTC' }, timeout: 120000 }); let so = '', se = ''; p.stdout.on('data', d => { so += d; }); p.stderr.on('data', d => { se += d; }); p.on('close', () => { for (const a of [arq, '/tmp/worker_b1162_' + id + '.mjs']) try { fs.unlinkSync(a); } catch (e) {} const m = so.match(/B64R (\d+) (\d+)/); console.log(nome + ': ' + so.split('\n').filter(l => /^(ERRO|B64R)/.test(l)).join('\n')); if (!m) console.log(se.slice(0, 1500)); fim(m ? [+m[1], +m[2]] : [0, 1]); }); });
const corta = (t, marca) => { const i = t.indexOf(marca); if (i < 0) throw new Error('teste de base mudou: ' + marca); return t.slice(0, i); };
const troca = (t, a, b) => { if (!t.includes(a)) throw new Error('teste de base mudou: ' + a); return t.split(a).join(b); };

let z = corta(le('teste_b1059.mjs'), '{ const conv = tx =>'); z = troca(z, 'etiquetas: []', "etiquetas: o.et || [], stageId: o.st || '', cardId: 'c'.repeat(24)"); z = troca(z, 'export { zelUm,', 'export { ZEL_ET, ZEL_ST, zelUm,'); z = troca(z, "if (/newcorban/.test(u)) return R({ data: [], meta: {} });", "if (/newcorban/.test(u)) { if (o.ncFora) return R({}, 500); return R({ data: /\\/proposals\\?/.test(u) ? (o.props || []) : [], meta: {} }); }");
const C = roda('zel', z + TT + `
const E = W.ZEL_ET, LK = 'https://facta.ly/novo1154', nc = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const P = (id, st, lk, x = {}) => Object.assign({ id, stage: st, customer: { cpf: CPF }, proposal: { product: { id: 10, name: 'Port com Refin' }, bank: { name: 'FACTA' }, released_amount: 300 }, bank_reference: { proposal_number: '7' + id, formalization_link: lk, bank_status: 'ANDAMENTO' }, dates: { created_at: nc(BR(28, 7)) } }, x);
const ass = P(1, 'in_progress', 'https://facta.ly/velho'), nova = P(2, 'awaiting_formalization', LK);
const vai = async (o = {}) => { const M = mundo(Object.assign({ t: BR(28, 11, 30), et: [E.d], st: W.ZEL_ST.link, props: [ass, nova], ms: [m('usuario', BR(28, 11), 'quero'), m('atendente', BR(28, 11, 12), 'Segue o link: ' + LK)] }, o)); M.db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(F, 'vig', AGORA, JSON.stringify({ st: 'vig', fone: F, cpf: CPF })); if (o.c6) { await M.env.KV.put('c6_esteira', JSON.stringify(o.c6)); M.db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?,?,?)').run('c6_esteira', JSON.stringify(o.c6), AGORA + H); } await M.zel(); M.subiu = /card atrasado no funil/.test(M.reg('zel')); return M; };
const can = (id, x) => P(id, 'canceled', 'https://facta.ly/velho', x), sim = o => vai(Object.assign({ st: W.ZEL_ST.sim }, o));
let M = await sim({ props: [can(1)] }); T4('caso real: só cancelada → o card não sobe e nada vai ao cliente', !M.subiu && M.cnt('b1162_canc') === 1 && !M.S.zap.length, M.reg('zel'));
M = await sim({ props: [can(1), can(2)] }); T4('duas canceladas: não sobe', !M.subiu, M.reg('zel'));
M = await sim({ props: [can(1), P(2, 'in_progress', 'x')] }); T4('uma assinada em andamento: sobe', M.subiu && !M.cnt('b1162_canc'), M.reg('zel'));
M = await sim({ props: [can(1), P(2, 'paid', 'x')] }); T4('uma paga: sobe como antes', M.subiu, M.reg('zel'));
M = await sim({ props: [] }); T4('sem proposta: sobe como antes', M.subiu, M.reg('zel'));
M = await sim({ props: [can(1, { customer: { cpf: '52998224725' } })] }); T4('cancelada de outro CPF não conta', M.subiu, M.reg('zel'));
M = await sim({ ncFora: 1 }); T4('New Corban fora: sobe como antes', M.subiu, M.reg('zel'));
M = await sim({ props: [can(1)], env: { B1162: '0' } }); T4('B1162 = 0: sobe (era assim)', M.subiu, M.reg('zel'));` + FIM);

// ── fila AUMENTO DEPOIS ──
let q = le('teste_b884.mjs'); q = q.slice(0, q.indexOf('return { env, S, KVM, fila')) + 'return { env, S, KVM, fila, poe, cnt, f2, aum, falhas };\n}\n'; q = q.replace("new URL('./worker.js', import.meta.url).pathname", 'process.env.W8SRC'); q = troca(q, 'return R({ data: [], meta: {} }); }', 'return R({ data: /search=/.test(u) ? (o.props || []) : [], meta: {} }); }');
const D = roda('aum', q + TT + `
const pr = (x = {}) => Object.assign({ id: 9, stage: 'awaiting_formalization', customer: { cpf: CPF }, proposal: { product: { id: 1, name: 'Margem Livre' }, bank: { name: 'Quali Banking' }, table_name: 'AUMENTO SALARIAL', released_amount: 1838.21, installment_amount: 42, term: 108 }, table_name: 'AUMENTO SALARIAL', bank_reference: { proposal_number: 'QUA999', formalization_link: 'https://x.y/z', bank_status: 'ANDAMENTO' }, dates: { created_at: '2026-12-23 09:00:00' } }, x);
const vai = async (o = {}, mot = MOT_TROCA) => { const M = mundo(Object.assign({ banco: 'recusa', ficha: Object.assign(FICHA(), { valorBeneficio: 0 }) }, o)); M.db0 = 1; db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(FONE, 'fim', AGORA, JSON.stringify(Object.assign({ st: 'fim', semMargem: 1 }, XS()))); M.poe(mot); await W.aumDepoisFila(M.env); return M; };
let M = await vai({ props: [pr()] }); T4('caso real: o chamado diz a proposta do aumento', M.S.ag.length === 1 && /JÁ TEM o aumento.*QUA999/.test(M.S.ag[0]) && !/NÃO entra no aumento/.test(M.S.ag[0]) && M.cnt('b1164_viva') === 1 && !M.S.zap.length, [M.S.ag.length, M.cnt('b1164_viva'), M.S.zap, /NÃO entra no aumento/.test(M.S.ag[0] || ''), M.f2()]);
T4('não vira falha nova', !M.falhas().length, M.falhas());
M = await vai(); T4('sem aumento digitado: chamado de antes', M.S.ag.length === 1 && /NÃO entra no aumento/.test(M.S.ag[0]) && !M.cnt('b1164_viva'), [M.S, M.f2()]);
M = await vai({ props: [pr({ stage: 'canceled' })] }); T4('aumento cancelado: chamado de antes', /NÃO entra no aumento/.test(M.S.ag[0] || ''), M.S);
M = await vai({ props: [pr()], env: { B1164: '0' } }); T4('B1164 = 0: chamado de antes', /NÃO entra no aumento/.test(M.S.ag[0] || ''), M.S);` + FIM);

// ── texto do 1º atendimento ──
let k = corta(le('teste_b1022.mjs'), '// (1) varredura do bot'); k = troca(k, 'etiquetas: [], status', 'etiquetas: (globalThis.__ET || []).map(x => ({ _id: x })), status');
const F1 = roda('txt', k + TT + `
const E01 = '6b23589029381b8583653291'; const vai = async (et, o = {}, x = {}) => { globalThis.__ET = et; const r = await manda(Object.assign({ ret: null }, o, { env: Object.assign({ F2_TODOS: '1' }, o.env) }), x); const tx = G.env.join(' '); return { prom: r.prom, f1: r.f1, neutro: /estou vendo aqui pra você/.test(tx) ? 1 : 0, c: r.w.cnt('b1163_neutro'), etq: G.ped.filter(p => /etiqueta/.test(p) && /POST/.test(p)).length }; };
const sem = await vai([]); T4('sem etiqueta: promessa e 00 C como antes', sem.prom === 1 && !sem.neutro && sem.f1 === 1, sem);
for (const [n, e] of [['01 D', D01], ['02 D', '6b235987908479dd22ea7969'], ['01 E', E01]]) { const r = await vai([e]); T4(n + ': texto sem valor, consulta segue, sem 00 C', r.prom === 0 && r.neutro === 1 && r.f1 === 1 && r.c === 1 && r.etq < Math.max(1, sem.etq), [r, sem]); }
let r = await vai([I01]); T4('outra etiqueta: como antes', r.prom === 1 && !r.neutro, r);
r = await vai([D01], { env: { B1163: '0' } }); T4('B1163 = 0: como era', r.prom === 1 && !r.neutro, r); r = await vai([D01], { env: { ETQ_1A: '0' } }); T4('ETQ_1A = 0: como era', r.prom === 1, r);
r = await vai([D01], {}, { agenteCpf: 1 }); T4('pedido do agente: como era', !r.neutro && !r.c, r);` + FIM);
const L = await Promise.all([C, D, F1]), ok = L.reduce((a, x) => a + x[0], 0), er = L.reduce((a, x) => a + x[1], 0); console.log('teste_b1162: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
