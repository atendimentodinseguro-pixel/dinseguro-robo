// Teste SEM ENVIO da B1334 e da B1335 (engenheiro 30/12, falhas 5959 e 5948). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1334.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t885 = fs.readFileSync(path.join(AQUI, 'teste_b885.mjs'), 'utf8'), c1 = t885.indexOf("{ const m = await novo(); await W.aumAceita(m.env, A0()); let A = m.A();"); if (c1 < 0) throw new Error('teste_b885 mudou');
const corpo = t885.slice(0, c1).replace("export { aumAceita,", "export { c6AssTx, aumDigita, aumAceita,").replace("new URL('./worker.js', import.meta.url).pathname", JSON.stringify(SRC)) + `
const REP = 'Esta operação já foi enviada com dados diferentes. Atualize a tela e tente novamente.';
const R = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
const mundo2 = async (o = {}) => { const m = await novo(o); m.banco = 'ok'; m.ch = []; m.cai = o.cai; const f = globalThis.fetch; globalThis.fetch = async (u, i) => { u = String(u); if (/send-margin/.test(u)) { const k = JSON.parse(i.body).idempotency_key; if (m.cai) { m.cai = 0; return R({ message: 'Server Error' }, 500); } const rep = m.ch.includes(k); m.ch.push(k); if (rep) return R({ message: REP }, 409); } return f(u, i); }; return m; };
const OF = { offer_token: 'tk', table_id: 1, table_name: 'SMART NORMAL', released_amount: 2000, installment: 50, term: 108 };
const links = m => m.envios.filter(x => /exemplo\\.test\\/l/.test(x)).length;
{ const m = await mundo2(); await W.aumAceita(m.env, A0()); T('SIM uma vez: digita e manda o link', m.ch.length === 1 && links(m) === 1 && m.A().st === 'link', [m.ch, m.A().st, m.log()]);
  await W.aumDigita(m.env, Object.assign(A0(), { st: 'dig' }), OF); T('caso real: a 2ª, segundos depois, não envia e não estraga o pedido', m.ch.length === 1 && links(m) === 1 && m.A().st === 'link' && m.A().proposta === '777' && !/digitação parou/.test(m.log()) && /B1334/.test(m.log()), [m.ch, m.A().st, m.log()]);
  passa(6); await W.aumDigita(m.env, Object.assign(A0(), { st: 'dig' }), OF); T('6 min depois: como antes (o New Corban decide)', m.ch.length === 2 && m.A().st === 'agente', [m.ch, m.A().st]); }
{ const m = await mundo2(); await Promise.all([W.aumAceita(m.env, A0()), W.aumAceita(m.env, A0()), W.aumAceita(m.env, A0())]); T('três SIM juntos: um link, sem aviso falso', links(m) === 1 && m.A().st === 'link' && !/digitação parou/.test(m.log()), [m.ch, links(m), m.A().st, m.log()]); }
{ const m = await mundo2(); await W.aumAceita(m.env, A0()); await W.aumDigita(m.env, Object.assign(A0(), { st: 'dig' }), Object.assign({}, OF, { installment: 60 })); T('outra parcela é outro pedido: envia', m.ch.length === 2, m.ch); }
{ const m = await mundo2({ cai: 1 }); await W.aumAceita(m.env, A0()); T('envio que falhou: agente, como antes', m.A().st === 'agente' && !m.db.prepare("SELECT 1 FROM kv WHERE k LIKE 'd1334%'").get(), m.A().st); passa(1); await W.aumDigita(m.env, Object.assign(A0(), { st: 'dig' }), OF); T('o pedido refeito logo depois do erro envia', m.ch.length === 1 && links(m) === 1, [m.ch, m.log()]); }
{ const m = await mundo2({ env: { B1334: '0' } }); await W.aumAceita(m.env, A0()); await W.aumDigita(m.env, Object.assign(A0(), { st: 'dig' }), OF); T('B1334 = 0: como antes', m.ch.length === 2 && m.A().st === 'agente', m.A().st); }
T('B1335 análise antes da assinatura não é assinada', W.c6AssTx('AND · ANALISE CREDITO') === false && W.c6AssTx('AND · ANÁLISE DE CRÉDITO ') === false);
for (const [t, v] of [['AND · ANALISE CREDITO · CONCLUÍDO', true], ['AND · AG SALDO', true], ['INT · INTEGRADO', true], ['PEN · AVERBE JA · CONCLUÍDO', true], ['AND · AGUARDA FORM DIG WEB · NÃO INICIADO', false], ['REP · REPROVADA', false]]) T('B1335 igual a antes: ' + t, W.c6AssTx(t) === v);
console.log('teste_b1334: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1334_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
