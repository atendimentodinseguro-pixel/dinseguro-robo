// Teste SEM ENVIO da B1341 (link do follow-up da manhã × nota "não mandar link") e da B1342 ("não digitar de novo" × link de proposta gravada). Engenheiro 30/12, falhas 6018 e 6034. Funções reais, dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1341.mjs (W8SRC=outra cópia do worker). Usa os mundos de mentira do teste_b979m.mjs e do teste_b1276.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const pega = (arq, marca) => { const t = fs.readFileSync(path.join(AQUI, arq), 'utf8'), c = t.indexOf(marca); if (c < 0) throw new Error(arq + ' mudou'); return t.slice(0, c); };
const man = pega('teste_b979m.mjs', "{ const M = mundo(); M.cliente(1, 'sim'").replaceAll('worker_b979m_teste', 'worker_b1341_teste') + `
const U = ONTEM(15, 0), NT = '⛔ NUVEM: não mandar link e não digitar troca, empréstimo novo nem aumento até ele voltar com a resposta do advogado. NÃO fechar.', ag = tx => '🧑‍💻 AGENTE NUVEM 10:03 — VAI FALAR COM O ADVOGADO\\n' + tx;
const vai = async (i, extra, o = {}) => { const M = mundo({ env: o.env }); const P = { fone: fone(i), fEnvio: fone(i), sid: SID(i), conv: conv(i), cpf: '52998224725', nm: 'Maria', st: 'link', link: LINK, proposta: '980000001', tLink: U - 6 * MIN }; M.S.props['52998224725'] = [prop('52998224725', U - 20 * MIN, { stage: 'awaiting_formalization', bs: 'PENDENTE FORMALIZACAO', link: LINK, num: '980000001' })]; M.cliente(i, 'link', U, { ms: [...conversa('link', U), ...extra] }); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(fone(i), 'link', U, JSON.stringify(P)); await W.fupmRoda(M.env); return { z: M.S.zap.map(x => x.texto), a: M.S.ag.length, n: M.cnt('b1341_link'), r: M.res(i) }; };
const nota = (min, tx) => m('comentario', U + min * MIN, tx), saiu = r => r.z.length === 1 && r.z[0].includes(LINK);
let r = await vai(1, []); T('sem nota: o link sai', saiu(r) && r.n === 0, r);
r = await vai(2, [nota(5, ag(NT))]); T('caso real: não mandar link → não sai, sem chamar o agente', !r.z.length && r.a === 0 && r.n === 1, r);
r = await vai(3, [nota(5, ag(NT))], { env: { B1341: '0' } }); T('B1341 = 0: como antes', saiu(r), r);
r = await vai(4, [nota(5, ag('⛔ NUVEM: não digitar de novo. NÃO fechar.'))]); T('nota sobre digitar: o link sai', saiu(r), r);
r = await vai(5, [nota(5, '☁️ NUVEM 10:03 — ⛔ NUVEM: não mandar link')]); T('nota da própria nuvem não conta', saiu(r), r);
r = await vai(6, [nota(5, ag(NT)), m('atendente', U + 9 * MIN, 'O advogado liberou! ' + LINK)]); T('o agente mandou o link depois da nota: sai', saiu(r), r);
r = await vai(7, [nota(5, ag('⛔ NUVEM: não mandar o link da 980999999.'))]); T('nota de outra proposta: sai', saiu(r), r);
console.log('manhã: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const lk = pega('teste_b1276.mjs', "{ const [r, M] = await o(REAL)").replaceAll('worker_b1276_teste_', 'worker_b1342_teste_') + `
const R1 = '⛔ NUVEM: não digitar de novo. "Sim" dele agora é sobre abrir o link do aumento. NÃO fechar.\\n', PX = 'Próximo: o link da troca é um só para todas; a nuvem manda quando sair do C6 · travou no aumento → ajudar na selfie';
{ const [r, M] = await o(R1 + PX); T('caso real: o link sai', r === null && M.cnt('b1276_link') === 1, r); }
T('B1342 = 0: segura como antes', !!(await o(R1 + PX, 'link', { B1342: '0' }))[0]); T('B1276 = 0: segura como antes', !!(await o(R1 + PX, 'link', { B1276: '0' }))[0]);
T('a digitação continua parada', !!(await o(R1 + PX, 'dig'))[0]); T('sem dizer que a nuvem manda: segura', !!(await o(R1))[0]);
T('a nuvem NÃO manda: segura', !!(await o(R1 + 'O link da troca a nuvem não manda.'))[0]); T('não mandar link: segura', !!(await o('⛔ NUVEM: não digitar de novo e não mandar link.\\n' + PX))[0]);
T('não digitar a troca: segura', !!(await o('⛔ NUVEM: não digitar a troca.\\n' + PX))[0]); T('B1276 segue valendo', (await o(REAL))[0] === null);
console.log('link: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
let ruim = 0; [man, lk].forEach((c, i) => { const arq = path.join(AQUI, '.tmp_b1341_' + i + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, c); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC, WORKER: SRC }, encoding: 'utf8', timeout: 60000 }); } finally { fs.unlinkSync(arq); } console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); if (r.status !== 0) ruim = 1; });
console.log(ruim ? 'teste_b1341: ERRO' : 'teste_b1341: 0 errados'); process.exit(ruim);
