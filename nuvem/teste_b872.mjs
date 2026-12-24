// Teste da B872: recusa do BANCO por política na simulação do aumento não vira falha. Dados INVENTADOS.
// uso: node --no-warnings nuvem/teste_b872.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { falhaTxt, FALHA_RE, fal872, b872Nao, falhaGrava };\n';
const tmp = new URL('./.tmp_b872.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const f = (l, env) => W.FALHA_RE.test(W.falhaTxt(env || {}, l));   // true = a linha vira falha
const OFF = { B872: '0' };
const REC = 'FACTA: simulação recusada: contrato inferior ao valor minimo';
// A — as linhas reais de 24/12 (falhas 3974 a 3977), com final inventado
const L1 = '0001 AUMENTO: junto da troca: entra pela conta, mas o banco não deu oferta · ' + REC;
const L2 = '0001 AUMENTO: entra pela conta (FACTA parcela R$ 28,83), mas a simulação do banco não deu oferta → sem margem de sempre · ' + REC;
const L3 = '0001 AUMENTO DEPOIS: não entra no aumento ou o banco não deu oferta → agente chamado para avisar que a troca não saiu';
const L4 = '0001 AUMENTO: pedido do agente (B676): entra pela conta, mas a simulação do banco não deu oferta → sem margem de sempre · QUALIBANK: simulação recusada: Cliente não elegível para a operação';
for (const [n, l] of [['junto da troca', L1], ['entra pela conta', L2], ['aumento depois com agente', L3], ['pedido do agente', L4]]) { T('A ' + n + ': não é falha', !f(l), l); T('A ' + n + ': B872 = 0 volta a ser falha', f(l, OFF)); }
T('A05 dois bancos recusando por política: não é falha', !f('0001 AUMENTO: junto da troca: entra pela conta, mas o banco não deu oferta · QUALIBANK: sem oferta · ' + REC));
T('A06 banco com nome de duas palavras', !f('0001 AUMENTO: junto da troca: entra pela conta, mas o banco não deu oferta · QUERO MAIS: simulação recusada: idade fora da política'));
T('A07 C6 e motivo com a palavra recusou', !f('0001 AUMENTO: junto da troca: entra pela conta, mas o banco não deu oferta · C6: simulação recusada: o convênio recusou a operação para esta espécie'));
T('A08 final do telefone com menos letras', !f('01 AUMENTO: junto da troca: entra pela conta, mas o banco não deu oferta · ' + REC));
// B — continua falha: erro passageiro, limite, erro técnico, sem motivo
const P = m => '0001 AUMENTO: entra pela conta (FACTA parcela R$ 28,83), mas a simulação do banco não deu oferta → sem margem de sempre · ' + m;
T('B01 erro interno do banco continua falha', f(P('FACTA: simulação recusada: Erro interno do servidor')));
T('B02 tempo esgotado continua falha', f(P('QUALIBANK: timeout')));
T('B03 simulação ainda rodando continua falha', f(P('C6: simulação recusada: running')));
T('B04 limite de requisições continua falha', f(P('FACTA: Limite de requisições em janela curta atingido. Aguarde alguns instantes.')));
T('B05 HTTP 401 continua falha', f(P('FACTA: HTTP 401 unauthorized')));
T('B06 HTTP 502 continua falha', f(P('FACTA: HTTP 502')));
T('B07 erro de rede continua falha', f(P('FACTA: fetch failed')));
T('B08 resposta estranha (JSON) continua falha', f(P('FACTA: Unexpected token < in JSON at position 0')));
T('B09 recusada sem motivo do banco (failed) continua falha', f(P('FACTA: simulação recusada: failed')));
T('B10 recusada com objeto de erro continua falha', f(P('FACTA: simulação recusada: {"code":"x"}')));
T('B11 um banco recusa e o outro dá erro passageiro: continua falha', f(P(REC + ' · QUALIBANK: simulação recusada: Erro interno')));
T('B12 um banco recusa e o outro dá erro técnico: continua falha', f(P('QUALIBANK: HTTP 403 · ' + REC)));
T('B13 sem motivo nenhum continua falha', f('0001 AUMENTO: junto da troca: entra pela conta, mas o banco não deu oferta · '));
T('B14 linha sem a lista de motivos continua falha', f('0001 AUMENTO: junto da troca: entra pela conta, mas o banco não deu oferta'));
T('B15 motivo sem o nome do banco continua falha', f(P('não consegui simular')));
T('B16 erro de programa continua falha', f(P("FACTA: Cannot read properties of undefined (reading 'x')")));
T('B17 token vencido continua falha', f(P('FACTA: simulação recusada: token expirado')));
T('B18 HTTP 422 continua falha', f(P('FACTA: HTTP 422 Unprocessable')));
T('B19 resposta cortada continua falha', f(P('FACTA: Unexpected end of input')));
T('B20 outro erro de programa continua falha', f(P("FACTA: Cannot access 'x' before initialization")));
T('B21 segundo motivo sem o nome do banco continua falha', f(P('FACTA: simulação recusada: fora da política · não consegui simular')));
// C — AUMENTO DEPOIS: só a linha em que o agente FOI chamado deixa de ser falha
T('C01 sem agente chamado continua falha', f('0001 AUMENTO DEPOIS: não entra no aumento ou o banco não deu oferta'));
T('C02 com sobra depois do fim continua falha', f(L3 + ' (não consegui avisar)'));
T('C03 erro continua falha', f('0001 AUMENTO DEPOIS: erro não consegui ler o pedido'));
T('C04 outra linha do AUMENTO DEPOIS com palavra de falha continua falha', f('0001 AUMENTO DEPOIS: a nota falhou'));
T('C05 a frase no meio de outra linha continua falha', f('0001 agente escreveu "x" e depois AUMENTO DEPOIS: não entra no aumento ou o banco não deu oferta → agente chamado para avisar que a troca não saiu'));
// D — não mexe no que já existia
T('D01 B675 antigo continua falha', f('0001 B675 aumento NÃO entrou na oferta completa (fora da régua do aumento ou o banco não deu oferta — ver log:aum)'));
T('D02 B675 com regra continua não sendo falha (B861)', !f('0001 B675 aumento NÃO entrou na oferta completa (regra: B764: abaixo do mínimo)'));
T('D03 B863 impedido de operar continua não sendo falha', !f('0001 AUMENTO: entra pela conta (FACTA parcela R$ 30,00), mas a simulação do banco não deu oferta → sem margem de sempre · FACTA: simulação recusada: CLIENTE IMPEDIDO DE OPERAR', OFF));
T('D04 falha comum continua falha', f('0001 documento C6: o robô não fez em 8 min') === W.FALHA_RE.test('0001 documento C6: o robô não fez em 8 min') && f('0001 PORT LINK: envio falhou na mensagem 1'));
T('D05 linha sem palavra de falha continua não sendo', !f('0001 AUMENTO: oferta enviada'));
T('D06 outra linha com "não deu oferta" fora do aumento continua falha', f('0001 TROCA: o banco não deu oferta · ' + REC));
T('D07 linha de outro assunto com o mesmo fim continua falha', f('0001 OUTRA COISA: não deu → agente chamado para avisar que a troca não saiu'));
// E — partes
T('E01 fal872 vazio é falso', W.fal872({}, '') === false && W.fal872({}, ' · ') === false && W.fal872({}, null) === false);
T('E02 b872Nao desligado é falso', W.b872Nao(OFF, L3) === false && W.b872Nao({}, L3) === true && W.b872Nao(null, L3) === true);
// F — de ponta a ponta: falhaGrava não grava a linha de recusa do banco e grava a de erro passageiro
{ const G = []; const DB = { prepare(sql) { let b = []; const o = { bind(...a) { b = a; return o; }, async run() { if (/INSERT INTO falhas/.test(sql)) G.push(b[2]); return { meta: { changes: 1 } }; }, async first() { return null; }, async all() { return { results: [] }; } }; return o; } };
  await W.falhaGrava({ DB }, 'f2', L2); await W.falhaGrava({ DB }, 'f2', L3); T('F01 recusa do banco não entra na tabela de falhas', G.length === 0, G);
  await W.falhaGrava({ DB }, 'f2', P('FACTA: simulação recusada: Erro interno do servidor')); T('F02 erro passageiro entra', G.length === 1, G);
  await W.falhaGrava({ DB, B872: '0' }, 'f2', L3); T('F03 com a chave desligada a linha entra como antes', G.length === 2, G); }
console.log('B872:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
