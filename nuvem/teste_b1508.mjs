// Teste SEM ENVIO da B1508 e da B1509 (engenheiro 02/01, falhas 6864 e 6865). Dados inventados; textos da retenção iguais aos que saíram. Mundo de mentira do teste_b928.mjs.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1508.mjs  (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = path.resolve(process.env.W8SRC || path.join(AQUI, 'worker.js')), t0 = fs.readFileSync(path.join(AQUI, 'teste_b928.mjs'), 'utf8'), c1 = t0.lastIndexOf('\n// ═', t0.indexOf("T('")); if (c1 < 1000) throw new Error('teste_b928 mudou');
const tem = /async function ass1509/.test(fs.readFileSync(SRC, 'utf8')), wk = '/tmp/worker_b1508_' + process.pid + '.mjs';
const corpo = t0.slice(0, c1).replace("new URL('./worker.js', import.meta.url).pathname", JSON.stringify(SRC)).replaceAll('/tmp/worker_b928_teste.mjs', wk).replace('export { fupmRoda,', 'export { ' + (tem ? 'ass1509, ' : '') + 'fupmRoda,') + `
const CP = '92800000191', of = W.oferta928, at = (h, tx) => m('atendente', BR(9) - h * H, tx);
const RET = 'Joao, *não confirma e não coloca a senha* nessa tela ⚠️\\n\\nEla é do Banco do Brasil tentando segurar o seu contrato: ali está escrito que você *desistiu* da troca. Se confirmar, a troca da parcela de R$ 858,32 é cancelada e você deixa de receber o valor dela.\\n\\nPode sair da tela sem tocar no botão amarelo. Você ainda não tinha confirmado, né?';
const CONF = 'Boa, Joao! 👍 São *duas confirmações* no Meu INSS, uma para cada troca, as duas do *C6*:\\n\\n1️⃣ parcela de *R$ 1.192,05*\\n2️⃣ parcela de *R$ 858,32*\\n\\nO banco ainda mostra as duas esperando você.';
const f = async (ms, env = {}) => { const w = mundo({ t: BR(9) }); Object.assign(w.env, env); w.S.props[CP] = [prop(CP, BR(9) - 70 * H, { prod: 'Port com Refin' })]; return W.fechou928(w.env, { P: { cpf: CP, semMargem: 1 }, fone: fone(1), ms, f: 'sim', ag: AGORA }); };
let r = await f([at(23, RET)]); T('01 caso real: tela de retenção → já fechou', r && r.ass === 1, r);
r = await f([at(44, CONF)]); T('02 as duas confirmações no Meu INSS → já fechou', r && r.ass === 1, r);
r = await f([at(23, RET), at(2, SIMUL)]); T('03 oferta nova depois: continua oferta', r && r.oferta === 1, r);
T('04 simulação normal é oferta', of(SIMUL) === true);
T('05 retenção com oferta nova junto é oferta', of(RET + ' Tenho também um novo crédito de R$ 3.000,00 para você') === true);
T('06 parcela sem retenção: como antes', of('Consigo a troca com parcela de R$ 200,00') === true);
T('07 vazio não quebra', of('') === false && of(null) === false && of(undefined) === false);
r = await f([at(23, RET)], { B1508: '0' }); T('08 B1508 = 0: como antes', r && r.oferta === 1, r);
if (!W.ass1509) T('B1509 existe', false); else {
  const g = async (L, P = { cpf: CP }, env = {}, obs = []) => { const w = mundo({ t: BR(9) }), f0 = globalThis.fetch; globalThis.fetch = async (u, op) => /\\/observations/.test(String(u)) ? new Response(JSON.stringify({ data: obs.map(text => ({ text, source: 'API' })) }), { status: 200 }) : f0(u, op); Object.assign(w.env, env); w.S.props[CP] = L; return W.ass1509(w.env, P, AGORA); };
  const c6 = prop(CP, BR(9) - 20 * MIN, { banco: 'Banco C6', num: '980000001', stage: 'awaiting_formalization', bs: 'PENDENTE' }), fac = prop(CP, BR(9) - H, { stage: 'awaiting_formalization', bs: 'PENDENTE FORMALIZAÇÃO' });
  const OB = ['ANALISE DOCUMENTAL', 'AGUARDA FORM DIG WEB', 'Motivos de aprovação: Consulta SRCC', 'VALIDAR COMISSAO', 'Proposta derivada para análise da CCB + documentação do cliente'];
  r = await g([fac, c6], undefined, {}, OB); T('11 caso real: C6 assinada é a mais nova, FACTA antiga sem assinar', /C6 980000001/.test(r), r);
  r = await g([fac]); T('12 ainda sem assinar: como antes', r === '', r);
  r = await g([prop(CP, BR(9) - 30 * H), fac]); T('13 a mais nova espera a assinatura: como antes', r === '', r);
  r = await g([prop(CP, BR(9) - 10 * 24 * H)]); T('14 assinada há 10 dias: como antes', r === '', r);
  r = await g([prop(CP, BR(9) - H, { stage: 'canceled' })]); T('15 cancelada: como antes', r === '', r);
  r = await g([c6], {}, {}, OB); T('16 sem CPF: como antes', r === '', r);
  r = await g([c6], { cpf: CP }, { B1509: '0' }, OB); T('17 B1509 = 0: como antes', r === '', r);
  r = await g([c6], null, {}, OB); T('18 sem pedido: não quebra', r === '', r);
  r = await g([fac, c6], undefined, {}, ['AJUSTAR FORM PLUS', ...OB]); T('20 C6 pediu ajuste depois de assinada', /C6 980000001/.test(r), r);
  r = await g([c6], undefined, {}, OB.slice(1)); T('21 C6 ainda em AGUARDA FORM: como antes', r === '', r);
  r = await g([c6], undefined, {}, ['AGUARDA FORM DIG WEB', ...OB]); T('22 C6 voltou a pedir a assinatura: como antes', r === '', r);
  const C = SRC, i = C.indexOf("LINKERRO_RE.test(txt)) {"), a = C.indexOf('await ass1509(env, P2 || Plink, ag)', i), b = C.indexOf("'SEGUNDO BANCO C6'", i); T('19 a conferência vem antes do segundo banco', i > 0 && a > i && b > a, { i, a, b });
}
console.log('teste_b1508: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = '/tmp/.tmp_b1508_' + process.pid + '.mjs'; fs.writeFileSync(arq, corpo); try { const r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC' }, encoding: 'utf8', timeout: 180000 }); process.stdout.write(r.stdout || ''); if (r.status) console.log((r.stderr || '').slice(0, 1500)); process.exitCode = r.status === null ? 1 : r.status; } finally { fs.rmSync(arq, { force: true }); fs.rmSync(wk, { force: true }); }
