// Teste do B841 — na OFERTA ao cliente, contrato pequeno (saldo abaixo de R$ 2.000) que a conta rápida deixa sem banco e que
// a FACTA não recusa pela regra é simulado NA FACTA de verdade e entra na oferta com o troco que ela der.
// uso: node --no-warnings nuvem/teste_b841.mjs · Sem envio: ficha e FACTA de mentira. Dados inventados.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER841 = {') + '\nexport { portPrevia, portOfertaItens, portDeps };\n';
fs.writeFileSync('/tmp/worker_b841_teste.mjs', src); const W = await import('/tmp/worker_b841_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 800)); } };
const AG = Date.UTC(2026, 11, 23, 19, 0, 0), CPF = '12345678909';
const ct = (banco, nome, contrato, parcela, quitacao, restantes, total, taxa) => ({ banco, bancoNome: nome, contrato, parcela, quitacao, restantes, total, taxa, pagas: total - restantes });
const C6 = () => ct('626', 'BANCO C6 CONSIGNADO S A', '90000000101', 53.35, 1900, 90, 108, 1.80);       // vai para o refin (não é troca)
const GRANDE = () => ct('033', 'BANCO SANTANDER', '0000000303', 250, 9000, 60, 84, 1.85);                 // a conta rápida já acha banco
const P30 = () => ct('041', 'BANRISUL', '0000000404', 30, 900, 60, 84, 1.80);                              // pequeno, mas a FACTA recusa (parcela < R$ 50)
const P80 = () => ct('041', 'BANRISUL', '0000000505', 80, 1500, 40, 84, 1.80);                              // pequeno e a FACTA não recusa → candidato
const P60 = () => ct('041', 'BANRISUL', '0000000707', 60, 1200, 40, 84, 1.80);                              // idem
const P95 = () => ct('041', 'BANRISUL', '0000000808', 95, 1900, 40, 84, 1.80);                              // idem
const MEDIO = () => ct('707', 'BANCO DAYCOVAL', '0000000606', 120, 4000, 50, 84, 1.00);                     // saldo de R$ 4.000 sem banco na conta rápida
const ficha = cs => ({ nome: 'CLIENTE TESTE', nascimento: '10/05/1955', especie: '41', beneficio: '1234567890', margem: 0, contratos: cs });
function mundo(dx) { const reg = []; const D = Object.assign({ agora: () => AG, saldoPad: false, facta: true, c6: true, facta841: true, facta841Max: 2, facta841Seg: 25, kvLe: async () => null, log: async l => { reg.push(String(l)); } }, dx || {}); return { D, reg }; }
const facta = (f, espera) => { const s = async (D, B, F, cs) => { s.vistos.push(cs.map(c => c.contrato).join('+')); s.cli = F; s.banco = B; if (espera) await new Promise(r => setTimeout(r, espera)); const r = f ? f(cs[0]) : null; return r && r.ofertas ? r : { ofertas: r ? [Object.assign({ banco: 'FACTA', contrato: cs[0].contrato, parcela: cs[0].parcela, parcOrig: cs[0].parcela, taxa: 1.79, tab: 'T1' }, r)] : [], recusa: r ? '' : 'troco abaixo do mínimo do banco em todas as tabelas' }; }; s.vistos = []; return s; };
const ach = (R, c) => R.contratos.find(x => x.contrato === c), av = (R, c) => R.avisos.find(a => a.includes(c)) || '';

// 1) o contrato pequeno entra na oferta com o troco que a FACTA deu
{ const M = mundo(); const S = facta(() => ({ troco: 612.3 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([C6(), GRANDE(), P30(), P80()]), facta841: 1, factaSim841: S });
  const x = ach(R, '0000000505'); const it = W.portOfertaItens(null, R).find(y => y.contrato === '0000000505');
  T('1 só o contrato pequeno que a FACTA não recusa foi simulado', S.vistos.join() === '0000000505', S.vistos);
  T('1 a simulação vai com o CPF e o nascimento do cliente, no banco FACTA', S.cli && S.cli.cpf === CPF && S.cli.nasc === '1955-05-10' && S.banco && S.banco.slug && /facta/i.test(JSON.stringify(S.banco)), [S.cli, S.banco]);
  T('1 o contrato entra na conta com o troco de verdade', x && x.troco === 612.3 && Object.keys(x.bancos).join() === 'FACTA' && x.bancos.FACTA.troco === 612.3 && x.facta841 === 1 && x.parcela === 80 && !x.parcOrig && x.banco === '041', x);
  T('1 vira opção de troca para o cliente (R$ 600, mesma parcela)', it && it.tipo === 'port' && it.valor === 600 && it.parcela === 80 && /Banrisul/i.test(it.origem) && !it.parcOrig && !it.extrato, it);
  T('1 o aviso "sem banco" desse contrato some; o do que a FACTA recusa pela regra fica', !av(R, '0000000505') && /FACTA: parcela abaixo do mínimo/.test(av(R, '0000000404')) && !/B841/.test(av(R, '0000000404')), R.avisos);
  T('1 total, resultado e registro', R.ok && R.facta841 === 1 && Math.abs(R.troco - R.contratos.reduce((a, y) => a + y.troco, 0)) < 0.011 && M.reg.some(l => /B841 simulou na FACTA 1 contrato\(s\) pequeno\(s\).*→ 1 com oferta/.test(l)), [R.troco, M.reg]);
  T('1 o que a conta rápida já fazia continua igual (o grande com Quali/C6)', ach(R, '0000000303') && !ach(R, '0000000303').facta841 && Object.keys(ach(R, '0000000303').bancos).length >= 1, ach(R, '0000000303')); }
// 2) a FACTA não dá oferta → o aviso conta o que ela respondeu
{ const M = mundo(); const S = facta(() => null); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), facta841: 1, factaSim841: S });
  T('2 sem oferta: o contrato não entra e o aviso diz', S.vistos.length === 1 && !ach(R, '0000000505') && !R.ok && /Quali: saldo abaixo do mínimo.*\/ FACTA \(simulada no banco, B841\): troco abaixo do mínimo/.test(av(R, '0000000505')) && R.facta841 === 0, R.avisos); }
// 3) só a oferta ao cliente pede; chaves
{ const M = mundo(); const S = facta(() => ({ troco: 700 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), factaSim841: S }); T('3 sem o pedido da oferta (outras contas rápidas): não simula', S.vistos.length === 0 && !R.ok && !/B841/.test(av(R, '0000000505')), [S.vistos, R.avisos]); }
{ const M = mundo({ facta841: false }); const S = facta(() => ({ troco: 700 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), facta841: 1, factaSim841: S }); T('3 B841 = 0: não simula', S.vistos.length === 0 && !R.ok, S.vistos); }
{ const M = mundo({ facta: false }); const S = facta(() => ({ troco: 700 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), facta841: 1, factaSim841: S }); T('3 FACTA desligada na troca (PORT_FACTA = 0): não simula', S.vistos.length === 0 && !R.ok, S.vistos); }
{ const e0 = W.portDeps({}), e1 = W.portDeps({ B841: '0' }), e2 = W.portDeps({ B841_TODOS: '1', B841_MAX: '9', B841_SEG: '1' });
  T('3 chaves no ambiente', e0.facta841 === true && e0.facta841Todos === false && e0.facta841Max === 2 && e0.facta841Seg === 25 && e1.facta841 === false && e2.facta841Todos === true && e2.facta841Max === 4 && e2.facta841Seg === 5, [e0.facta841, e1.facta841, e2.facta841Max, e2.facta841Seg]); }
// 4) saldo a partir de R$ 2.000 fica de fora (só entra com a chave de estender)
{ const M = mundo(); const S = facta(() => ({ troco: 900 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([MEDIO()]), facta841: 1, factaSim841: S }); T('4 contrato de R$ 4.000 sem banco: não simula (não foi pedido)', S.vistos.length === 0 && !R.ok, [S.vistos, R.avisos]); }
{ const M = mundo({ facta841Todos: true }); const S = facta(() => ({ troco: 900 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([MEDIO()]), facta841: 1, factaSim841: S }); T('4 com B841_TODOS = 1: simula e oferece', S.vistos.join() === '0000000606' && R.ok && ach(R, '0000000606').troco === 900, [S.vistos, R.contratos]); }
// 5) limite por cliente: os de maior parcela, ao mesmo tempo
{ const M = mundo(); const S = facta(c => ({ troco: 300 + c.parcela }), 300); const t0 = performance.now(); const R = await W.portPrevia(M.D, CPF, { f: ficha([P60(), P80(), P95()]), facta841: 1, factaSim841: S }); const ms = performance.now() - t0;
  T('5 três candidatos e limite de 2: simula os dois de maior parcela', S.vistos.slice().sort().join() === '0000000505,0000000808' && ach(R, '0000000808').troco === 395 && ach(R, '0000000505').troco === 380 && !ach(R, '0000000707') && !/B841/.test(av(R, '0000000707')), [S.vistos, R.contratos.map(x => x.contrato)]);
  T('5 as duas simulações rodam ao mesmo tempo (não uma depois da outra)', ms < 550, Math.round(ms)); }
// 6) FACTA lenta ou com erro não segura a oferta
{ const M = mundo({ facta841Seg: 0.2 }); const S = facta(() => ({ troco: 700 }), 3000); const t0 = performance.now(); const R = await W.portPrevia(M.D, CPF, { f: ficha([GRANDE(), P80()]), facta841: 1, factaSim841: S }); const ms = performance.now() - t0;
  T('6 a FACTA não respondeu a tempo: a oferta sai sem ela', ms < 1500 && R.ok && ach(R, '0000000303') && !ach(R, '0000000505') && /FACTA \(simulada no banco, B841\): a FACTA não respondeu em 0\.2 s/.test(av(R, '0000000505')), [Math.round(ms), R.avisos]); }
{ const M = mundo(); const S = async () => { throw new Error('New Corban fora do ar'); }; const R = await W.portPrevia(M.D, CPF, { f: ficha([GRANDE(), P80()]), facta841: 1, factaSim841: S });
  T('6 simulação com erro: a oferta sai sem ela e o aviso diz', R.ok && !ach(R, '0000000505') && /B841\): erro na simulação: New Corban fora do ar/.test(av(R, '0000000505')), R.avisos); }
// 7) o que a FACTA devolve é conferido
{ const M = mundo(); const S = facta(c => ({ troco: 700, parcela: c.parcela + 5 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), facta841: 1, factaSim841: S }); T('7 parcela maior que a de hoje: não vale', !R.ok && !ach(R, '0000000505'), R.contratos); }
{ const M = mundo(); const S = facta(() => ({ troco: 0 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), facta841: 1, factaSim841: S }); T('7 troco zero: não vale', !R.ok, R.contratos); }
{ const M = mundo(); const S = facta(() => ({ troco: 650, parcela: 62 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), facta841: 1, factaSim841: S }); const x = ach(R, '0000000505'); const it = W.portOfertaItens(null, R)[0];
  T('7 parcela menor que a de hoje: a opção guarda a parcela antiga', x && x.parcela === 62 && x.parcOrig === 80 && it && it.parcela === 62 && it.parcOrig === 80, [x, it]); }
{ const M = mundo(); const S = facta(c => ({ ofertas: [{ banco: 'FACTA', contrato: c.contrato, troco: 410, parcela: 80 }, { banco: 'FACTA', contrato: c.contrato, troco: 735, parcela: 80 }], recusa: '' })); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), facta841: 1, factaSim841: S }); T('7 duas tabelas: fica a de maior troco, 1 opção só', R.contratos.length === 1 && R.contratos[0].troco === 735, R.contratos); }
// 8) margem negativa fica como estava
{ const M = mundo(); const S = facta(() => ({ troco: 700 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), facta841: 1, factaSim841: S, margNeg: 12, negExtr: 1 }); T('8 margem negativa: não simula', S.vistos.length === 0 && !ach(R, '0000000505'), [S.vistos, R.avisos]); }
// 9) troco de menos de R$ 100 não vira opção para o cliente (regra de sempre da oferta)
{ const M = mundo(); const S = facta(() => ({ troco: 99 })); const R = await W.portPrevia(M.D, CPF, { f: ficha([P80()]), facta841: 1, factaSim841: S }); T('9 troco de R$ 99: fica na conta, mas não vira opção', ach(R, '0000000505') && W.portOfertaItens(null, R).length === 0, W.portOfertaItens(null, R)); }
console.log('B841: ' + ok + ' ok, ' + er + ' erro(s)'); process.exit(er ? 1 : 0);
