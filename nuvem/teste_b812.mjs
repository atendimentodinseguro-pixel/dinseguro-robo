// Teste do B812 (margem divergente FullConsig × Multicorban não vira oferta nem digitação; FACTA confirma o contrato). uso: TZ=UTC node --no-warnings nuvem/teste_b812.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const corta = (ini, fim) => { const i = src.indexOf(ini); const j = src.indexOf(fim, i); return src.slice(i, j + fim.length); };
const bloco = corta('const b812On = env =>', "catch (e) { return ''; } }");
const brl2 = n => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const numL2 = v => parseFloat(String(v || '').replace(/\./g, '').replace(',', '.')) || 0;
const so2 = v => String(v || '').replace(/\D/g, '');
const F2_LOGINS = { facta: 'login_teste' };
let MC = null, FAC = null, logs = [], chamadasFacta = 0;
const mcFicha = async () => MC;
const ncReq2 = async (env, m, c) => { chamadasFacta++; if (m === 'POST') return { data: { execution_id: 'x1' } }; return { data: FAC }; };
const dorme2 = async () => {}; const cntMais = async () => {}; const f2Log = async (env, P, m) => { logs.push(m); };
const R = new Function('brl2', 'numL2', 'so2', 'F2_LOGINS', 'mcFicha', 'ncReq2', 'dorme2', 'cntMais', 'f2Log', bloco + '\n; return { b812On, b812Facta, b812LeFacta, b812Msg, b812Confere };')(brl2, numL2, so2, F2_LOGINS, mcFicha, ncReq2, dorme2, cntMais, f2Log);
const env = { MC_LOGIN: 'x' };
T('liga por padrão', R.b812On({}) === true && R.b812On({ B812: '0' }) === false);
// FACTA: resposta de erro com contrato cedido (caso real de 23/12, dados trocados)
const facCed = { status: 'failed', result: null, error: { bank_response: { lista_contratos_refin: [{ matricula: '0', valor_parcela: '409,57', obs: 'Contrato Cedido', dados: 'Refin não permitido' }] } } };
let f = R.b812LeFacta(facCed); T('FACTA cedido: 1 contrato, parcela 409,57, cedido', f.n === 1 && f.parc === 409.57 && f.ced === 1);
f = R.b812LeFacta({ status: 'completed', result: { metadata: { contracts: [{ installment_amount: 100.5 }, { installment_amount: 50 }] } } }); T('FACTA lista normal: 2 contratos 150,50', f.n === 2 && f.parc === 150.5 && f.ced === 0);
f = R.b812LeFacta({ status: 'failed', error: { bank_response: { lista_contratos_refin: [] } } }); T('FACTA sem contrato', f.n === 0);
// mensagem
let m = R.b812Msg(431.04, 0, 3, { n: 1, parc: 409.57, ced: 1 }, 431.03);
T('mensagem: os dois sistemas, FACTA, extrato e outras oportunidades', m.includes('R$ 431,04') && m.includes('R$ 0,00 com 3 contrato(s)') && m.includes('(cedido)') && m.includes('EXTRATO DE EMPRÉSTIMO') && m.includes('aumento do INSS, troca, refin') && m.includes('NÃO ofereça nem digite EMPRÉSTIMO NOVO'));
// confere antes de digitar
const P = () => ({ fone: '5500000000000', cpf: '00000000191', parc: '431,03', marg: 431.04 });
MC = { 'Margem disponível': 'R$ 0,00', __ctMc: 3 }; FAC = facCed; chamadasFacta = 0;
let p = P(); let r = await R.b812Confere(env, p); T('MC com 3 contratos e margem 0 → não digita, com FACTA', r.includes('MARGEM NÃO CONFIRMADA') && r.includes('FACTA (banco nosso) tem 1') && chamadasFacta === 2 && !p.b812ok);
MC = { 'Margem disponível': 'R$ 0,00', __ctMc: 0 }; chamadasFacta = 0; p = P(); r = await R.b812Confere(env, p); T('MC sem contrato e zerado (erro conhecido) → segue', r === '' && p.b812ok === 1 && chamadasFacta === 0);
MC = { 'Margem disponível': 'R$ 500,00', __ctMc: 2 }; p = P(); r = await R.b812Confere(env, p); T('MC com margem que cabe a parcela → segue', r === '' && p.b812ok === 1);
MC = { 'Margem disponível': 'R$ 200,00', __ctMc: 2 }; FAC = { status: 'failed', error: { bank_response: { lista_contratos_refin: [] } } }; p = P(); r = await R.b812Confere(env, p); T('MC menor que a parcela, sem contrato na FACTA → não digita', r.includes('R$ 200,00 com 2') && r.includes('FACTA: nenhum contrato'));
MC = null; p = P(); r = await R.b812Confere(env, p); T('MC fora → segue (não trava todo mundo)', r === '' && logs.some(l => l.includes('não respondeu')));
p = P(); r = await R.b812Confere(Object.assign({}, env, { MC_MARGEM: '0' }), p); T('MC_MARGEM = 0 → não confere', r === '');
// os pontos de entrada estão no código
T('F2: MC_MARGEM liga para todos', src.includes("(k === 'MC_MARGEM' && b812On(env))"));
T('F2: sem simulação e agente quando diverge', src.includes("if (!c.ok && b812On(env) && RM && f.mcMenor && (+RM.__ctMc || 0) > 0"));
T('digitação confere antes', src.includes('const b8 = await b812Confere(env, P); if (b8) return para('));
T('remonta: MC_MARGEM para todos', src.includes("String(env.MC_MARGEM || '') === '1' || b812On(env)) || !f || f.erro"));
console.log('B812:', ok, 'ok ·', er, 'erro(s)'); if (er) process.exit(1);
