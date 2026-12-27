// Teste SEM ENVIO da B1039 e da B1040 (engenheiro 27/12, falhas 4596 e 4595). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1039.mjs (W8SRC=outra cópia)
// Usa o mundo de mentira do teste_b980.mjs (zelador), sem repetir o código dele.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t980 = fs.readFileSync(path.join(AQUI, 'teste_b980.mjs'), 'utf8'), c1 = t980.indexOf('// (1) varredura do bot'); if (c1 < 0) throw new Error('teste_b980 mudou');
const corpo = t980.slice(0, c1).replace("+ '\\nexport { zelUm,", "+ (src0.includes('anun1039') ? '\\nexport { anun1039 };' : '') + '\\nexport { zelUm,").replace('let src = ', "const src0 = fs.readFileSync(SRC, 'utf8'); let src = ") + `
/* B1040 */
const f0 = globalThis.fetch; G.nc = []; globalThis.fetch = async (u, o) => /newcorban/.test(String(u)) && /search=/.test(String(u)) ? (G.pnc++, G.nc === 'erro' ? J({}, 500) : J({ data: G.nc })) : f0(u, o);
const PR = (prod, id, stage) => ({ id: 1, stage, proposal: { product: { id, name: prod }, table_name: prod, bank: { name: 'FACTA' }, released_amount: 1867.08 }, bank_reference: { proposal_number: '1', formalization_link: 'https://facta.ly/x' }, dates: { created_at: new Date(Date.now() - 864e5).toISOString() } });
const AUM = PR('Aumento Salarial', 12, 'in_progress');
const AU = 'Pronto! Sua pré-proposta do aumento ficou em R$ 1.867,08. É só abrir o link: https://facta.ly/aaa', EM = 'Sua proposta está pronta: https://facta.ly/bbb', AS = '☁️ NUVEM 18:03 — AUMENTO DE SALÁRIO — ASSINOU a pré-proposta do aumento FACTA nº 1 (R$ 1.867,08). Etiqueta 05 D.';
async function z(o = {}) { G.ped = []; G.env = []; G.ag = []; G.pnc = 0; G.nc = o.nc || [AUM]; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: o.et || [D01], stageId: o.st || '6b0b477be2fe0358135f1ea5', createdAt: new Date(Date.now() - 3 * 24 * H * MIN).toISOString(), pushName: 'Teste' };
  G.msgs = o.ms || [m('usuario', 'sim', 50 * H), m('bot', AU, 49 * H), nota(AS, 48 * H)]; const w = mundo(o.env, o.S); if (o.cpf !== '') w.db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(F, 'fim', Date.now() - 48 * H * MIN, JSON.stringify({ fone: F, cpf: '11122233344', st: 'fim' })); await W.zelUm(w.env, { fone: F, sid: 'sid1', v: JSON.stringify(o.S || {}) }); return { ag: G.ag.filter(x => /ACOMPANHAMENTO DO DIA/.test(x)).length, c: w.cnt('b980_acomp'), nc: G.pnc, z: w.reg('zel') }; }
let r = await z(); T('caso real: só o aumento assinado → agente não chamado', r.ag === 0 && r.c === 1 && /B1040/.test(r.z), r);
r = await z({ nc: [AUM, PR('Portabilidade', 3, 'in_progress')] }); T('tem troca em andamento no New Corban: chamado', r.ag === 1, r);
r = await z({ nc: [AUM, PR('Margem Livre', 1, 'awaiting_formalization')] }); T('tem empréstimo esperando assinatura: chamado', r.ag === 1, r);
r = await z({ nc: 'erro' }); T('New Corban com erro: chamado', r.ag === 1, r);
r = await z({ cpf: '' }); T('sem CPF no pedido: chamado', r.ag === 1, r);
r = await z({ ms: [m('usuario', 'sim', 50 * H), m('bot', AU, 49 * H), nota(AS, 48 * H), m('usuario', 'e agora?', 47 * H), m('atendente', 'estou vendo', 46 * H)] }); T('cliente escreveu depois da assinatura: chamado', r.ag === 1, r);
r = await z({ ms: [m('usuario', 'sim', 50 * H), m('bot', EM, 495 * 6), m('bot', AU, 49 * H), nota(AS, 48 * H)] }); T('link de outra proposta na conversa: chamado', r.ag === 1, r);
r = await z({ ms: [m('usuario', 'sim', 50 * H), m('bot', AU, 49 * H)] }); T('aumento sem assinatura anotada: chamado', r.ag === 1, r);
r = await z({ env: { B1040: '0' } }); T('B1040 = 0: como antes', r.ag === 1, r);
/* B1039: a conta real do aceite, tirada do código */
const linha = src0.match(/const pq = (cm\\.filter\\(.*?\\)\\.map\\(x => x\\.tx\\.trim\\(\\)\\));/); if (!linha) throw new Error('a conta do aceite mudou');
const conta = new Function('cm', 'env', 'anun1039', 'return ' + linha[1]); const pq = (txs, env) => conta(txs.map(tx => ({ t: Date.now() - 5 * MIN, tx })), env || {}, W.anun1039);
T('caso real: frase do anúncio + 1 → não é pergunta', pq(['Olá! Posso ter mais informações sobre isso?', '1']).length === 0);
T('anúncio e pergunta de verdade: só a pergunta', pq(['Olá! Posso ter mais informações sobre isso?', 'Tem carência né?', '1']).join() === 'Tem carência né?');
for (const x of ['Posso ter mais informações sobre isso? Quando desconta?', 'Quando cai na conta?', 'posso ter mais informações sobre a carência?']) T('pergunta do cliente segue valendo: ' + x, pq([x, '1']).length === 1);
T('B1039 = 0: como antes', pq(['Olá! Posso ter mais informações sobre isso?'], { B1039: '0' }).length === 1);
console.log('teste_b1039: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1039_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo.replace("new URL('./worker.js', import.meta.url).pathname", JSON.stringify(SRC))); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
