// Teste SEM ENVIO do B789 (Dataprev fora → consulta de novo; manhã às 6h05). uso: node --no-warnings nuvem/teste_b789.mjs
import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { cltInfo, cltDecide, cltProx730, CLT_TX };\nexport function set789(e) { CLT_789_ENV = e; }\n';
fs.writeFileSync('/tmp/worker_b789_teste.mjs', src); const W = await import('/tmp/worker_b789_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const fal = (code, msg) => ({ status: 'failed', error: { code, bank_message: msg } });
const hoje = Date.UTC(2026, 11, 22, 21, 0);
let I = { presencabank: W.cltInfo(fal('bank.operation_unavailable', 'Já tivemos uma tentativa de consulta para esse benefício hoje e obtivemos um erro, tente novamente em 10 minutos. Descrição: Falha ao consultar a margem disponível')), facta: W.cltInfo(fal('bank_api.clt_margin_provider_maintenance', 'Virada de competencia do Credito do Trabalhador.')) };
T('I1 Presença falha da margem = Dataprev fora', I.presencabank.dpFora);
T('I2 FACTA virada de competência = Dataprev fora', I.facta.dpFora);
let D = W.cltDecide(I, hoje); T('D1 os dois fora → dataprev (antes ia para o C6)', D.acao === 'dataprev', D);
W.set789({ B789: '0' }); D = W.cltDecide(I, hoje); T('D2 B789 = 0 → como antes (C6)', D.acao === 'c6', D); W.set789({});
I = { presencabank: W.cltInfo(fal('bank.operation_unavailable', 'Falha ao consultar a margem disponível')), facta: W.cltInfo(fal('bank.no_active_employment', 'não possui vínculo empregatício ativo')) };
D = W.cltDecide(I, hoje); T('D3 FACTA sem vínculo continua sem crédito', D.acao === 'sem', D);
I = { presencabank: W.cltInfo(fal('bank.operation_unavailable', 'Falha ao consultar a margem disponível')), facta: W.cltInfo({ status: 'failed', error: { code: 'bank.credit_policy_denied', bank_message: 'politica', context: { employments: [{ admission_date: '2020-01-01', available_margin: 300, eligible: true }] } } }) };
D = W.cltDecide(I, hoje); T('D4 FACTA mostrou margem → segue o fluxo normal (não espera)', D.acao !== 'dataprev', D);
I = { presencabank: W.cltInfo(fal('bank.client_not_eligible', 'CPF não elegível')), facta: W.cltInfo(fal('bank.credit_policy_denied', 'politica')) };
D = W.cltDecide(I, hoje); T('D5 recusa de verdade não vira dataprev', D.acao !== 'dataprev', D);
const ag = Date.UTC(2026, 11, 23, 1, 30); // 22:30 em Brasília
const p = W.cltProx730(ag); const d = new Date(p - 3 * 3600000);
T('P1 manhã às 6h05', d.getUTCHours() === 6 && d.getUTCMinutes() === 5 && d.getUTCDate() === 23, d.toISOString());
W.set789({ B789: '0' }); const d0 = new Date(W.cltProx730(ag) - 3 * 3600000); T('P2 B789 = 0 volta às 7h30', d0.getUTCHours() === 7 && d0.getUTCMinutes() === 30, d0.toISOString()); W.set789({});
T('X1 texto da noite fala do Dataprev e das 22h', /Dataprev/.test(W.CLT_TX.noite('Ana')) && /22h/.test(W.CLT_TX.noite('Ana')));
T('X2 texto de dia existe', /Dataprev/.test(W.CLT_TX.dp789('')));
T('V1 cltVolta trata a ação dataprev', /if \(D\.acao === 'dataprev'\) return clt789\(env, C, ag, h\);/.test(SRC));
console.log(`B789: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
