// Teste SEM ENVIO da B1014 (engenheiro 26/12, falhas 4541 a 4543). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1014.mjs (W8SRC=outra cópia)
// Usa o mundo de mentira do teste_b979.mjs (toque), sem repetir o código dele.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t979 = fs.readFileSync(path.join(AQUI, 'teste_b979.mjs'), 'utf8'), c1 = t979.indexOf('const S = [['); if (c1 < 0) throw new Error('teste_b979 mudou');
const corpo = t979.slice(0, c1).replace('export { zelUm,', 'export { mfrustAcha700, portOfertaLe, zelUm,') + `
const eq = (tx, k, esp) => T('escolha "' + tx + '" de ' + k, JSON.stringify(W.portOfertaLe(tx, k)) === JSON.stringify(esp), W.portOfertaLe(tx, k));
eq('1e2', 3, [1, 2]); eq('1E2', 3, [1, 2]); eq('1e 3', 3, [1, 3]); eq('1e2e3', 3, [1, 2, 3]); eq('quero 1e2', 3, [1, 2]); eq('1 e 2', 3, [1, 2]); eq('1,2', 3, [1, 2]); eq('2', 3, [2]); eq('1e4', 3, [1, 2, 3]);
eq('1e2?', 3, null); eq('e2x', 3, null); eq('sim1e', 3, null);
const R = '☁️ NUVEM 17:31 — TROCA C6 REPROVADA (B799): o C6 reprovou a troca do(s) contrato(s) 111. A nuvem está REFAZENDO agora fora do C6; o link novo sai sozinho para o cliente.', EX = 'Fulano, pra eu conseguir encaixar todas as suas trocas no banco, preciso do seu *extrato de empréstimos* do INSS. Consegue me mandar?';
let w = await roda({ msgs: M }); T('sem reprovação: o toque sai', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...M, nota(R, 188), m('bot', EX, 180)] }); T('caso real: não sai, agente chamado', !w.enviou && w.cnt('b1014_toque') === 1 && !w.S().prox && w.S().r1014 > 0, w.reg('zel'));
{ const S0 = { r1014: w.S().r1014 }, msgs = G.msgs; const w2 = await roda({ msgs, S0 }); T('2ª volta: segue sem sair e não chama de novo', !w2.enviou && w2.cnt('b1014_toque') === 0, w2.reg('zel')); }
w = await roda({ msgs: [...M, nota(R, 188), m('bot', EX, 180)], env: { B1014: '0' } }); T('B1014 = 0: como era', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...M, nota(R, 188), m('bot', 'Consegui R$ 2.000,00 na sua conta. Quer seguir?', 180)] }); T('oferta nova depois da reprovação: sai', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...M, nota('🧑‍💻 AGENTE NUVEM 17:40 — vi a nota TROCA C6 REPROVADA (B799)', 188)] }); T('citada em nota do agente: não conta', w.enviou, w.reg('zel'));
const EXT = { ok: true, bloq: 1, disp: 543.97, nb: '123' }, hoje = new Date(Date.now() - 4 * 3600000).toISOString().slice(0, 19).replace('T', ' '), pp = (id, stage, v, nb = '123') => ({ id, stage, proposal: { installment_amount: v, product: { name: 'Margem Livre (Novo)' } }, benefit: { registration_number: nb }, dates: { created_at: hoje } }), acha = (P, on = true) => (W.mfrustAcha700(P, EXT, Date.now(), false, on) || []).map(q => q.id).join();
T('caso real: Quali em andamento cabe, FACTA sem assinatura não conta', acha([pp(1, 'awaiting_formalization', 643.96), pp(2, 'in_progress', 71.85)]) === ''); T('B1014 = 0: como era', acha([pp(1, 'awaiting_formalization', 643.96), pp(2, 'in_progress', 71.85)], false) === '1');
T('só a que não cabe: avisa', acha([pp(1, 'awaiting_formalization', 643.96)]) === '1'); T('em andamento que não cabe: avisa', acha([pp(1, 'in_progress', 643.96), pp(2, 'in_progress', 71.85)]) === '1'); T('a que cabe é de outro benefício: avisa', acha([pp(1, 'awaiting_formalization', 643.96), pp(2, 'in_progress', 71.85, '999')]) === '1'); T('a que cabe também não assinou: como era', acha([pp(1, 'awaiting_formalization', 643.96), pp(2, 'awaiting_formalization', 71.85)]) === '1');
console.log('teste_b1014: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1014_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
