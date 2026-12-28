// uso: node --no-warnings nuvem/teste_b1165.mjs (W8SRC=outra cópia) · usa o mundo de mentira do teste_b1005
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), le = f => fs.readFileSync(path.join(AQUI, f), 'utf8');
const TT = "\nlet ok4 = 0, er4 = 0; const T4 = (n, c, i) => { if (c) ok4++; else { er4++; console.log('ERRO: ' + n + ' ' + (i === undefined ? '' : JSON.stringify(i).slice(0, 700))); } };\n", FIM = "\nconsole.log('B64R ' + ok4 + ' ' + er4); process.exit(0);\n";
const corta = (t, marca) => { const i = t.indexOf(marca); if (i < 0) throw new Error('teste de base mudou: ' + marca); return t.slice(0, i); };
const roda = (nome, txt) => new Promise(fim => { const id = nome + '_' + process.pid, arq = path.join(AQUI, '.tmp_' + id + '.mjs'), w = '/tmp/worker_b1165_' + id + '.mjs'; fs.writeFileSync(arq, txt.replace(/\/tmp\/worker_b\w+_teste\.mjs/g, w)); const p = spawn(process.execPath, ['--no-warnings', arq, SRC], { env: { ...process.env, W8SRC: SRC, TZ: 'UTC' }, timeout: 60000 }); let so = '', se = ''; p.stdout.on('data', d => { so += d; }); p.stderr.on('data', d => { se += d; }); p.on('close', () => { for (const a of [arq, w]) try { fs.unlinkSync(a); } catch (e) {} const m = so.match(/B64R (\d+) (\d+)/); console.log(nome + ': ' + so.split('\n').filter(l => /^(ERRO|B64R)/.test(l)).join('\n')); if (!m) console.log(se.slice(0, 1500)); fim(m ? [+m[1], +m[2]] : [0, 1]); }); });

const A = roda('regua', corta(le('teste_b1005.mjs'), '// 1) leitura da nota') + TT + `
const T1 = BR(2026, 12, 23, 10, 30);
async function cip(o = {}) { const rf = prop(1002, 'PENDENTE'); rf.stage = 'awaiting_formalization'; rf.bank_reference.bank_status = o.bs === undefined ? 'PENDENTE' : o.bs; if (o.link !== undefined) rf.bank_reference.formalization_link = o.link; if (o.form) rf.dates.formalization_date = '2026-12-22 10:00:00';
  const M = mundo({ props: o.semRefin ? [prop(1001, 'ANDAMENTO')] : [prop(1001, 'ANDAMENTO'), rf], env: o.env }); M.poe('rpt:1001', regua({ cip: 0, cipOk893: 0, ass: BR(2026, 12, 22, 9, 0), d0: BR(2026, 12, 22, 10, 0), st: { 1001: 'ANDAMENTO', 1002: 'PENDENTE' } })); const est = f => M.KVM.set('c6_esteira', JSON.stringify({ t: AGORA, tl: AGORA, p: { 980000001: { s: 'AND', a: 'AGUARDA REFIN', f, d: '22/12' } } }));
  const quer = () => M.cli().filter(x => /portabilidade está assinada/.test(x)).length; est(o.f || ''); await M.roda(T1); const r = { a: quer(), c: M.cnt('b1165_semass'), prox: M.R().prox - T1 }; est(o.f || ''); await M.roda(BR(2026, 12, 28, 10, 30)); r.b = quer(); r.av = M.avisos().filter(x => /parada antes da CIP/.test(x)).length; r.c2 = M.cnt('b1165_semass'); est('CONCLUÍDO'); await M.roda(BR(2026, 12, 28, 11, 30)); r.d = quer(); return r; }
let r = await cip({ link: null }); T4('caso real: sem link e refin PENDENTE → não diz assinada, nem dias depois, nem avisa parada', !r.a && !r.b && !r.av && r.c === 1 && r.c2 === 1 && r.prox === 30 * MIN, r);
T4('assinou depois → a mensagem sai uma vez', r.d === 1, r);
r = await cip({ f: 'NÃO INICIADO', link: 'https://c6/x' }); T4('esteira NÃO INICIADO, com link → não diz', !r.a && r.c === 1 && r.d === 1, r);
r = await cip({ f: 'AGUARDA SELFIE', link: 'https://c6/x' }); T4('esteira AGUARDA SELFIE → não diz', !r.a, r);
r = await cip({ f: 'CONCLUÍDO', link: null }); T4('esteira CONCLUÍDO → sai como antes', r.a === 1 && !r.c, r);
r = await cip({ link: 'https://c6/x', bs: 'ANDAMENTO' }); T4('sem estado na esteira, com link → como antes', r.a === 1, r);
r = await cip({ link: null, bs: 'ANDAMENTO' }); T4('refin em ANDAMENTO → como antes', r.a === 1, r);
r = await cip({ link: null, form: 1 }); T4('com data de assinatura → como antes', r.a === 1, r);
r = await cip({}); T4('New Corban sem o campo do link → como antes', r.a === 1, r);
r = await cip({ semRefin: 1 }); T4('erro de leitura → como antes', r.a === 1, r);
r = await cip({ link: null, env: { B1165: '0' } }); T4('B1165 = 0 → como era', r.a === 1 && !r.c, r);` + FIM);

const L = await Promise.all([A]), ok = L.reduce((a, x) => a + x[0], 0), er = L.reduce((a, x) => a + x[1], 0); console.log('teste_b1165: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
