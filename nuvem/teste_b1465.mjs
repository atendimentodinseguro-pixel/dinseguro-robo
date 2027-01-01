// Teste SEM ENVIO da B1465 à B1469 (engenheiro 01/01, falhas 6633, 6629, 6625, 6628, 6631, 6632 e 6637). Dados inventados, funções reais, nos mundos de mentira dos testes b1227 (radar), b979m (follow-up da manhã), b1255 (retorno) e b1464 (24 h). uso: node --no-warnings nuvem/teste_b1465.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js'); let falhou = 0;
function roda(nome, de, corte, corpo) { const t = fs.readFileSync(path.join(AQUI, de), 'utf8'), i = t.indexOf(corte); if (i < 0) throw new Error(de + ' mudou'); const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, t.slice(0, i).replaceAll('/tmp/worker_', '/tmp/worker_' + nome + '_') + corpo + "\nconsole.log('teste_" + nome + ": ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);\n"); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) falhou = 1; }
roda('b1465', 'teste_b1227.mjs', '// 1. o entrante que completou', String.raw`
const PR = 'Averbação não realizada. IE - Benefício bloqueado para empréstimo pelo beneficiário', LV = 'Tipo de bloqueio: 0 - Sem bloqueio\nBenefício bloqueado para empréstimo: Não', BQ = 'Benefício bloqueado pelo beneficiário', ME = 'Margem consignável excedida';
const irma = (obs, x) => novo(62, obs, Object.assign({ stage: 'awaiting_formalization' }, x || {})), velha = [[dias(4), 'AJUSTAR DADOS BANCARIOS'], [dias(4) - H, PR]];
const caso = async (n, ps, cobra, o) => { const M = await roda(ps, o); T(n, foi(M) === (cobra ? 1 : 0), info(M)); return M; };
{ const M = await caso('caso 6633: a outra proposta do benefício está sem bloqueio', [c6(velha), irma([[dias(2), ANU], [dias(2) - H, LV]])], 0); T('conta e diz por quê', M.cnt('b1465_livre') === 1 && /SEM BLOQUEIO/.test(M.marca(61, '_d')), info(M)); }
await caso('B1465 = 0: o defeito aparece', [c6(velha), irma([[dias(2), LV]])], 1, { env: { B1465: '0' } });
await caso('a resposta livre é mais velha que o bloqueio: cobra', [c6(velha), irma([[dias(6), LV]])], 1);
await caso('a outra voltou a ficar bloqueada: cobra', [c6(velha), irma([[dias(1), PR], [dias(2), LV]])], 1);
await caso('outro benefício: cobra', [c6(velha), irma([[dias(2), LV]], { nb: '9999999999' })], 1);
await caso('outro CPF: cobra', [c6(velha), irma([[dias(2), LV]], { cpf: '00000009999' })], 1);
await caso('sozinha: cobra', [c6(velha)], 1);
const q = o => c6(o, { banco: 'Quali Banking', stage: 'in_progress' });
await caso('caso 6629: margem excedida depois do bloqueio', [q([[dias(1), ME], [dias(4), BQ]])], 0);
await caso('bloqueou de novo depois da margem excedida: cobra', [q([[dias(1), BQ], [dias(2), ME]])], 1);
await caso('6629 com B1465 = 0: o defeito aparece', [q([[dias(1), ME], [dias(4), BQ]])], 1, { env: { B1465: '0' } });
`);
roda('b1466', 'teste_b979m.mjs', "{ const M = mundo(); M.cliente(1, 'sim'", String.raw`
const U = ONTEM(15, 0), n = (k, tx) => m('comentario', U + k * MIN, '🧑‍💻 AGENTE NUVEM 14:58 (sessão x) — ' + tx), TOQ = '\n⛔ NUVEM: não mandar toque do link antes de segunda, em nenhum dos dois números, e não digitar outra. NÃO fechar.', RET = d => '\nRETORNO COMBINADO: ' + d + ' às 10h — guiar a assinatura', ADV = '\n⛔ NUVEM: continua valendo: não mandar link nem lembrete das 6 trocas do C6, não digitar nada e não oferecer nada até ele dizer que foi liberado.';
let k = 0; const vai = async (nome, tipo, ms, cham, o = {}) => { const M = mundo({ env: o.env }); M.cliente(++k, tipo, U, { ms: [...conversa(tipo, U), ...ms], fechada: true, zsid: true, P: null }); await W.fupmRoda(M.env); const r = { z: M.S.zap.length, ag: M.S.ag.length, r: M.res(k), n: M.cnt('b1466_trava') }; T(nome, cham ? (r.r || {}).r === 'agente chamado' && !r.n : !r.z && !r.ag && r.n === 1, r); };
await vai('caso 6628: dia marcado e ordem de não mandar toque', 'outra', [n(3, 'COMBINADO' + TOQ + RET('28/12'))], 0);
await vai('caso 6625: até ele dizer que foi liberado', 'outra', [n(3, 'AÇÃO NA JUSTIÇA' + ADV)], 0);
await vai('enquanto ele não responder', 'outra', [n(3, 'x\n⛔ NUVEM: não mandar link nem lembrete da troca enquanto ele não responder. NÃO fechar.')], 0);
await vai('sem nota: chama', 'outra', [], 1);
await vai('só o dia marcado, sem a ordem: chama', 'outra', [n(3, 'x' + RET('28/12'))], 1);
await vai('ordem sem dia nem espera: chama', 'outra', [n(3, 'x' + TOQ)], 1);
await vai('retorno é hoje: chama', 'outra', [n(3, 'x' + TOQ + RET('23/12'))], 1);
await vai('cliente escreveu depois da nota: chama', 'outra', [n(-1, 'x' + ADV)], 1);
await vai('nota mais nova sem a ordem: chama', 'outra', [n(3, 'x' + ADV), n(5, 'o advogado liberou, seguir')], 1);
await vai('a ordem fala só de digitar: chama', 'outra', [n(3, 'x\n⛔ NUVEM: não digitar o link novo até ele dizer.')], 1);
await vai('B1466 = 0: o defeito aparece', 'outra', [n(3, 'x' + ADV)], 1, { env: { B1466: '0' } });
`);
roda('b1467', 'teste_b1255.mjs', "let M = await cena([[8, 5, N1]]);", String.raw`
const P2 = AG('08:12') + 'RETORNO DADO. O retorno das 15h e o das 16h estão CANCELADOS: já foram feitos.', P1 = AG('08:12') + 'x. O retorno das 10h30 e o das 11h estão CANCELADOS: já foram feitos.'; let M;
M = await cena([[8, 5, N1], [8, 11, P2]]); T('plural com a hora do retorno: não chama', M.cnt('b959_chama') === 0 && M.R().st === 'canc', M.R());
M = await cena([[8, 5, N1], [8, 11, AG('08:12') + 'Os retornos das 14h e das 15h de 27/12 estão CANCELADOS.']]); T('a 2ª hora também vale', M.cnt('b959_chama') === 0, M.R());
M = await cena([[8, 5, N1], [8, 11, P1]]); T('plural de outras horas: chama às 15h', M.cnt('b959_chama') === 1, M.R());
M = await cena([[8, 5, N1], [8, 11, P2]], { B1467: '0' }); T('B1467 = 0: o defeito aparece', M.cnt('b959_chama') === 1, M.R());
T('frases que não cancelam', ['Os retornos das 14h e das 15h não estão cancelados', 'O retorno das 15h está mantido. As propostas foram canceladas', 'os retornos da semana foram cancelados'].every(x => !W.le1255({}, x)));
`);
roda('b1468', 'teste_b1464.mjs', "let r = await roda([pr(980000001), pr(980000002)]", String.raw`
const pt = (n, x = {}) => { const p = pr(n, x.banco); p.proposal.product = { name: x.prod || 'Port com Refin' }; p.bank_reference.formalization_link = x.link || null; return p; }, rf = n => { const p = pr(n); p.proposal.product = { name: 'Refin da Port' }; return p; }; let r;
r = await roda([pt(980000001), rf(980000002)], { 980000002: ASS }); T('caso 6632: portabilidade fora da esteira, refin concluído → assinou', r.ass && !r.nao && r.n === 1, r);
r = await roda([pt(980000001), rf(980000002)], { 980000002: NAO }); T('refin sem assinar → como antes', r.nao, r);
r = await roda([pt(980000001), rf(980000005)], { 980000005: ASS }); T('o refin não é o seguinte → como antes', r.nao, r);
r = await roda([pt(980000001, { link: 'https://x' }), rf(980000002)], { 980000002: ASS }); T('portabilidade com link próprio → como antes', r.nao, r);
r = await roda([pt(980000001, { prod: 'Margem Livre' }), rf(980000002)], { 980000002: ASS }); T('não é portabilidade → como antes', r.nao, r);
r = await roda([pt(980000001), rf(980000002)], { 980000001: NAO, 980000002: ASS }); T('a esteira mostra a portabilidade sem assinar → como antes', r.nao, r);
r = await roda([pt(980000001), rf(980000002)], { 980000002: ASS }, { B1468: '0' }); T('B1468 = 0: o defeito aparece', r.nao && !r.ass, r);
`);
roda('b1469', 'teste_b1308.mjs', "const A = [['sintoma'", String.raw`
const S1 = 'SAÚDE: telefonar agora para a Maria: dor no peito e falta de ar; não foi ao médico', S2 = 'URGENTE da nota anterior (telefonar agora, 31 99999-0000) continua valendo.', S3 = 'URGENTE — SAÚDE, NÃO É VENDA: falar por telefone com a Maria: perna inchada, dor no peito e falta de ar';
const duas = async (a, b, o = {}) => { const M = mundo({ t: BR(21, 11), props: PROPS, env: o.env }); if (a) { await W.nota936(M.env, FO(8), CV(8), nota('STEFANY: PENDENTE — ' + a), AGORA, 24); await M.anda(5, 2); } if (o.resolve) await W.nota936(M.env, FO(8), CV(8), nota('STEFANY: RESOLVIDO — atendida', 0), AGORA, 24); await W.nota936(M.env, FO(o.fo || 8), CV(o.fo || 8), nota('STEFANY: PENDENTE — ' + b, 0), AGORA, 24); await M.anda(5, 3); await M.anda(180, 1); await M.anda(5, 2); return M; };
let M = await duas(S1, S2); T('caso 6637: a nota que só repete o pedido fica com ela', M.S.cham.length === 0 && abertas() >= 1, [M.S.cham, abertas()]);
{ const x = { org: 'nota', tx: S2, fone: FO(8), t1: 0, num: '' }; T('mensagem nossa não fecha o pedido marcado', (await W.S36(M.env, x, null, { n: 0 })) === ''); }
M = await duas('', S3); T('falar por telefone, com sintoma: fica com ela', M.S.cham.length === 0 && /telefone/i.test(lista()) && M.cnt('b1308_saude') === 1, [M.S.cham, lista()]);
M = await duas('', S2); T('sem pedido de saúde antes: volta ao agente como era', M.S.cham.length >= 1, M.S.cham.length);
M = await duas(S1, S2, { fo: 9 }); T('outro telefone: volta ao agente como era', M.S.cham.length >= 1, M.S.cham.length);
M = await duas('', 'falar por telefone com a Maria sobre a troca C6 980000008', {}); T('falar por telefone sem saúde: não conta como saúde', !M.cnt('b1308_saude'), M.S.cham.length);
M = await duas(S1, S2, { env: { B1469: '0' } }); T('B1469 = 0: o defeito aparece', M.S.cham.length >= 1, [M.S.cham.length, abertas()]);
`);
process.exit(falhou);
