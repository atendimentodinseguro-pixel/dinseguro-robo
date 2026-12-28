// Teste SEM ENVIO da B1141 (Stefany 28/12 10:20: prazo do CLT e do FGTS = até 60 minutos). uso: node --no-warnings nuvem/teste_b1141.mjs  (W8SRC=outra cópia). Dados inventados.
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { CLT_TX, WORKER8 };\nexport function poeEnv1141(e) { ENV892 = e; }\n';
const tmp = '/tmp/worker_b1141_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src);
const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (nome, cond, info) => { if (cond) { ok++; } else { er++; console.log('ERRO:', nome, info === undefined ? '' : JSON.stringify(info).slice(0, 400)); } };
const ANTIGO = 'Para prosseguir com a operação, envie os seguintes dados:\n\n➡️ Endereço completo - CEP, RUA, nº, BAIRRO :\n\n➡️ Dados bancários - NOME DO BANCO, AGÊNCIA, CONTA e TIPO (corrente/poup): Essa conta precisa estar em seu nome.\n\n✅ O valor será creditado em sua conta em até 24 horas!';
const NOVO = ANTIGO.replace('24 horas', '60 minutos');
const D = e => { W.poeEnv1141(e); return W.CLT_TX.dados(); };

T('sem ambiente guardado: 60 minutos', D(null) === NOVO, D(null));
T('ambiente sem a chave: 60 minutos', D({}) === NOVO, D({}));
T('B1141 = 1: 60 minutos', D({ B1141: '1' }) === NOVO, D({ B1141: '1' }));
T('B1141 = 0: volta o texto antigo, letra por letra', D({ B1141: '0' }) === ANTIGO, D({ B1141: '0' }));
T('ligado: nenhuma menção a 24 horas', !/24 ?h/i.test(D({})), D({}));
T('só o prazo mudou (o resto do pedido de dados é o mesmo)', D({}).replace('60 minutos', '24 horas') === ANTIGO);
T('o texto termina no prazo', /em até 60 minutos!$/.test(D({})));

// os outros textos do CLT e do FGTS não prometem prazo de dinheiro (nem 24 horas, nem outro)
W.poeEnv1141({});
const d = { v: 4321.5, p: 210.33, n: 36, banco: 'facta', produto: 'clt' }, TX = W.CLT_TX;
const outros = { cpf: TX.cpf('Fulano'), cons: TX.cons(), c6: TX.c6('https://exemplo.test/x'), sem: TX.sem(), fgtsPasso: TX.fgtsPasso(), fgtsCob: TX.fgtsCob('Fulano'), fgtsAdesao: TX.fgtsAdesao(), fgtsSem: TX.fgtsSem(), ofCLT: TX.ofM(d, 'FACTA', false, 'Fevereiro'), ofFGTS: TX.ofM(d, 'FACTA', true, 'Fevereiro'), toq1: TX.toq1('Fulano'), toq2: TX.toq2('Fulano'), of: TX.of('Fulano', d, false), ofF: TX.of('Fulano', d, true), conta: TX.conta(), link: TX.link('https://exemplo.test/y') };
for (const [k, v] of Object.entries(outros)) T('texto "' + k + '" sem prazo de 24 horas, dia útil ou 48 horas', typeof v === 'string' && v.length > 20 && !/24 ?h|48 ?h|dias? [uú]te|em at[eé] \d+ (hora|dia)/i.test(v), v);
T('a oferta (modelo) continua igual', /^Encontramos um valor disponível/.test(outros.ofCLT) && /Prazo: 36 meses/.test(outros.ofCLT));

// o texto antigo não sobrou escrito em outro lugar do código
const cod = fs.readFileSync(SRC, 'utf8');
T('a frase antiga para o cliente não sobrou inteira no código; o prazo só sai pela chave B1141', (cod.match(/em sua conta em até 24 horas/g) || []).length === 0 && (cod.match(/'24 horas' : '60 minutos'/g) || []).length === 1, [(cod.match(/em sua conta em até 24 horas/g) || []).length, (cod.match(/'24 horas' : '60 minutos'/g) || []).length]);

console.log('B1141: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
