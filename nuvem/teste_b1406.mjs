// B1406 a B1410 (engenheiro 31/12, falhas 6328, 6330, 6335, 6340 a 6342). SEM ENVIO, dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1406.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs'; import os from 'node:os';
const H = 3600000, DR = Date; let AGORA = Date.UTC(2026, 11, 31, 3, 50); globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const ARQ = os.tmpdir() + '/w_b1406_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WK = {') + '\nexport { f2HoraDita, f2DepoisResposta, ncNada1041, oferta928, fechou928, semm1325, cesta797Assinou, cesta797Varre };\n');
const W = await import(ARQ); fs.unlinkSync(ARQ); let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } };
const hb = t => new DR(t - 3 * H).getUTCHours();
/* B1406 */
const dep = async (u, env = {}) => { const S = [], P = { fone: '5511900001406', teste: 1, st: 'link', comb: { pediu: AGORA - 10000, am: 1 }, tq: {} }; const r = await W.f2DepoisResposta(env, P, u, { manda: async x => S.push(x) }).catch(e => String(e)); return { r, S, h: P.comb.t ? hb(P.comb.t) : 0 }; };
let r = await dep('Boa noite'); T('caso real: "Boa noite" não combina horário', r.r === false && !r.S.length, r);
r = await dep('Boa tarde'); T('"Boa tarde" também não', r.r === false && !r.S.length, r);
r = await dep('Boa noite, pode ser às 10h'); T('cumprimento com hora: vale a hora', r.h === 10, r);
r = await dep('à noite'); T('"à noite" continua 19h', r.h === 19, r);
r = await dep('de tarde'); T('"de tarde" continua 14h', r.h === 14, r);
r = await dep('a noite eu faço'); T('"a noite" sem acento continua 19h', r.h === 19, r);
r = await dep('Ok'); T('"Ok" continua 9h', r.h === 9, r);
r = await dep('Boa noite', { B1406: '0' }); T('B1406 = 0: o defeito aparece', r.h === 19, r); await dep('Ok');
/* B1407 */
const brt = t => new DR(t - 3 * H).toISOString().slice(0, 19).replace('T', ' '); const prop = (p, o = {}) => ({ id: 1, stage: 'awaiting_formalization', proposal: { product: p, table_name: o.tab || '' }, dates: { created_at: brt(AGORA) } });
const nada = async (L, aum = true, env = {}) => { globalThis.fetch = async () => new Response(JSON.stringify(L === 'erro' ? {} : { data: L }), { status: L === 'erro' ? 500 : 200, headers: { 'content-type': 'application/json' } }); return await W.ncNada1041(Object.assign({ NC_TOKEN: 'n' }, env), '11144477735', AGORA - 60000, aum); };
const REF = prop({ id: 2, name: 'Refinanciamento' }, { tab: 'INSS Refin 3 - Web' }), PORT = prop({ id: 10, name: 'Port com Refin' }), AUM = prop({ id: 12, name: 'Aumento Salarial' }), NOVO = prop({ id: 1, name: 'Margem Livre' });
T('caso real: só a renovação → segue o aumento', await nada([REF]) === true); T('só a troca → segue', await nada([PORT]) === true); T('aumento gravado → para', await nada([REF, AUM]) === false); T('aumento com nome de refin na tabela → para', await nada([prop({ id: 2, name: 'Refinanciamento' }, { tab: 'Aumento Salarial' })]) === false);
T('empréstimo novo → para, como antes', await nada([NOVO]) === false); T('produto desconhecido → para', await nada([prop({ id: 99, name: 'Outro' })]) === false); T('New Corban com erro → para', await nada('erro') === false);
T('conferência da troca (B1042) continua vendo a troca', await nada([PORT], false) === false); T('B1407 = 0: o defeito aparece', await nada([REF], true, { B1407: '0' }) === false);
/* B1408 */
const PEDE = 'É simples, Jorge 😊 Entre em contato com o *Mercantil* (aplicativo, telefone ou agência) e diga assim:\n\n*"Eu autorizo a portabilidade do meu consignado. Pode confirmar o saldo e liberar o meu contrato."*\n\nSe oferecerem alguma coisa pra você ficar, *não aceite* e me chama aqui antes, senão você perde os *R$ 1.050,93* da sua troca 🙏 Consegue falar com eles hoje?';
T('caso real: como pedir a liberação não é oferta', W.oferta928(PEDE) === false); for (const x of ['Posso liberar R$ 5.000,00 para você hoje', 'Consegui a liberação de *R$ 1.050,93* na sua conta', 'O banco vai liberar o seu contrato. Tenho também um novo crédito de R$ 3.000,00', 'Dá para liberar o contrato novo de R$ 2.000,00']) T('continua oferta: ' + x.slice(0, 40), W.oferta928(x) === true);
await W.fechou928({ B1408: '0' }, { ag: AGORA }).catch(() => 0); T('B1408 = 0: o defeito aparece', W.oferta928(PEDE) === true); await W.fechou928({}, { ag: AGORA }).catch(() => 0); T('ligada de novo', W.oferta928(PEDE) === false);
/* B1409 */
const m = (autor, x, k) => ({ _id: 'i' + k, autor, createdAt: new DR(AGORA - k * H).toISOString(), mensagem: { type: 'text', mensagem: x } });
const OF = 'Liberação *a partir de R$ 1.893,36* na sua conta. Quer fazer? É só responder *SIM*', NAO = 'Marcelino, refiz a conta com o seu extrato e a troca não vai dar certo agora 🙏 O seu contrato de *R$ 543,00* já tem uma taxa baixa, de 1,38%, e nenhum banco que trabalha com a gente conseguiu melhorar. Aquele valor que te passei antes era uma estimativa, me desculpa por isso.\n\nO seu contrato continua como está e nada foi contratado. Quer que eu te chame quando tiver uma condição melhor pra você?';
const sem = (L, env = {}) => W.semm1325(env, L);
T('caso real: retorno negativo da troca segura o toque', sem([m('bot', OF, 9), m('atendente', NAO, 5), m('usuario', 'Kkkk', 4), m('atendente', 'Posso te chamar aqui assim que aparecer uma condição?', 3)]) === true);
T('oferta nova depois → não segura', sem([m('atendente', NAO, 5), m('bot', OF, 2)]) === false); T('só a oferta → não segura', sem([m('bot', OF, 2)]) === false);
T('troca não cabe, mas há aumento na mesma mensagem → não segura', sem([m('atendente', 'A troca não cabe agora, mas o seu aumento de R$ 2.000,00 está liberado', 2)]) === false); T('o cliente dizendo isso não conta', sem([m('bot', OF, 5), m('usuario', 'a troca não vai dar certo', 2)]) === false);
T('sem margem continua segurando', sem([m('bot', 'Hoje não há margem disponível', 2)]) === true); T('B1409 = 0: o defeito aparece', sem([m('bot', OF, 9), m('atendente', NAO, 5)], { B1409: '0' }) === false);
/* B1410 */
const LKS = 'https://banco.exemplo/l1', x = (stage, bs, o = {}) => ({ stage, is_duplicate: !!o.dup, bank_reference: { bank_status: bs, formalization_link: o.lk === undefined ? LKS : o.lk }, dates: { created_at: brt(AGORA), formalization_date: o.f || null } }), A = L => W.cesta797Assinou(L, AGORA - H), AW = 'awaiting_formalization', PF = 'PENDENTE FORMALIZACAO';
T('caso real: a troca em ANDAMENTO com o refin do mesmo link sem assinar', A([x(AW, 'ANDAMENTO'), x(AW, PF)]) === false); T('o par marcado como duplicado também vale', A([x(AW, 'ANDAMENTO'), x(AW, PF, { dup: 1 })]) === false);
T('ANDAMENTO sozinho → como antes', A([x(AW, 'ANDAMENTO')]) === true); T('o que falta assinar é de outro link → como antes', A([x(AW, 'ANDAMENTO'), x(AW, PF, { lk: 'https://banco.exemplo/l2' })]) === true); T('sem link → como antes', A([x(AW, 'ANDAMENTO', { lk: null }), x(AW, PF, { lk: null })]) === true);
T('os dois em ANDAMENTO → assinada', A([x(AW, 'ANDAMENTO'), x(AW, 'ANDAMENTO')]) === true); T('em andamento de verdade → assinada', A([x('in_progress', 'ANDAMENTO'), x(AW, PF)]) === true); T('com data de formalização → assinada', A([x(AW, 'ANDAMENTO', { f: '2026-12-31 00:10:00' }), x(AW, PF)]) === true); T('só falta assinar → não', A([x(AW, PF)]) === false);
await W.cesta797Varre({ B1410: '0' }); T('B1410 = 0: o defeito aparece', A([x(AW, 'ANDAMENTO'), x(AW, PF)]) === true); await W.cesta797Varre({}); T('ligada de novo', A([x(AW, 'ANDAMENTO'), x(AW, PF)]) === false);
console.log('teste_b1406: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
