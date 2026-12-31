// Teste SEM ENVIO da B1418 (engenheiro 31/12, falha 6405): 'quando cai' com o aumento assinado e OUTRA proposta em andamento. Usa o mundo de mentira do teste_b931.mjs. Dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js');
const t = fs.readFileSync(path.join(AQUI, 'teste_b931.mjs'), 'utf8'), c1 = t.indexOf('/* 1 — a ordem */'); if (c1 < 0) throw new Error('teste_b931 mudou');
const arq = path.join(AQUI, '.tmp_b1418_' + process.pid + '.mjs');
fs.writeFileSync(arq, t.slice(0, c1).replaceAll('worker_b931_teste', 'worker_b1418_teste') + `
const CP = '52998224725', P = (x = {}) => ({ id: 77, stage: x.st || 'in_progress', customer: { cpf: x.cpf || CP, name: NOME }, benefit: {}, proposal: { bank: { name: 'FACTA' }, product: { name: x.prod || 'Margem Livre' }, table_name: x.tab || 'NOVO', installment_amount: 225.1, released_amount: 10000 }, bank_reference: { proposal_number: x.num || '125660196', bank_status: 'ANDAMENTO' }, dates: { created_at: x.cria || '2026-12-22 10:00:00', formalization_date: x.ass === 0 ? null : '2026-12-22 11:00:00', cancellation_date: x.can || null } });
const PERG = 'Ok, depois desse prazo de até 6h o dinheiro entra na conta?';
const vai = async (nc, o = {}) => { const M = mundo({ regua: 0, nc, env: o.env }); if (o.fora) { const f0 = globalThis.fetch; globalThis.fetch = async (u, op) => /newcorban/.test(String(u)) ? new Response('{}', { status: 500 }) : f0(u, op); } db.prepare('INSERT INTO aum (fone, st, t, prox, v) VALUES (?, ?, ?, ?, ?)').run(FONE, 'aguarda', AGORA - D, 0, JSON.stringify({ fone: FONE, st: 'aguarda', nm: 'Fulano', cpf: CP, proposta: 'QUA0003000001', sid: SID, conv: CONV, fEnvio: FONE, origem: o.origem || 'f2', tCli: AGORA - D })); const r = await W.aumTrata(M.env, FONE, o.tx || PERG, { sid: SID, conv: CONV, fEnvio: FONE }); return { r: !!r, z: M.S.zap.length, ag: M.S.ag.length, n: M.cnt('b1418_outra') }; };
let r; const resp = x => x.r && x.z === 1, passa = x => !x.r && !x.z && x.n === 1;
r = await vai([P()]); T('empréstimo novo assinado em andamento: não fala do aumento', passa(r), r);
r = await vai([P({ st: 'awaiting_formalization' })]); T('C6 assinada que o New Corban ainda mostra aguardando', passa(r), r);
r = await vai([P()], { origem: 'sem' }); T('origem sem margem: chama o agente', r.r && !r.z && r.ag === 1, r);
r = await vai([]); T('só o aumento: responde como antes', resp(r), r);
r = await vai([P({ st: 'awaiting_formalization', ass: 0 })]); T('outra sem assinar: responde como antes', resp(r), r);
r = await vai([P({ st: 'canceled', can: '2026-12-22 12:00:00' })]); T('outra cancelada', resp(r), r);
r = await vai([P({ st: 'paid' })]); T('outra já paga', resp(r), r);
r = await vai([P({ num: 'QUA0003000001' })]); T('é a própria proposta do aumento', resp(r), r);
r = await vai([P({ cpf: '11144477735' })]); T('de outro CPF', resp(r), r);
r = await vai([P({ cria: '2026-09-01 10:00:00' })]); T('com mais de 60 dias', resp(r), r);
r = await vai([P()], { tx: 'quando cai o dinheiro do aumento?' }); T('falou em aumento: responde do aumento', resp(r), r);
r = await vai([P()], { fora: 1 }); T('New Corban fora: como era', resp(r), r);
r = await vai([P()], { env: { B1418: '0' } }); T('B1418 = 0: o defeito aparece', resp(r), r);
console.log('teste_b1418: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); process.exit(r.status === 0 ? 0 : 1);
