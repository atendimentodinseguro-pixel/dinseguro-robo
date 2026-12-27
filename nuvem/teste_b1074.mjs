// B1074 (27/12, falha 4722), em cima do teste da falha 3923 (23/12): nota do agente "⛔ NUVEM: não digitar a troca" escrita depois do aceite segura a digitação. Dados falsos.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
let ok = 0, er = 0; const T = (n, c, i) => { c ? ok++ : (er++, console.log('ERRO', n, JSON.stringify(i))); };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url), 'utf8');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'u2312-')), 'w.mjs');
fs.writeFileSync(tmp, SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { portJobs, portDeps, portAcao, SEG_NOTA_RE, redo799 };\n'); const W = await import(pathToFileURL(tmp));
const R = W.SEG_NOTA_RE;
for (const [t, q] of [['⛔ NUVEM: não digitar a troca antes do sim dele.', 1], ['⛔ NUVEM: não digitar a troca por falta de extrato antes da resposta dele.', 1], ['⛔ NUVEM: não cobrar o link e não digitar nada', 1], ['⛔ NUVEM: nao digitar portabilidade', 1],
  ['⛔ NUVEM: não cobrar esse link e não digitar o empréstimo novo nem o aumento', 0], ['⛔ NUVEM: não cobrar nem reenviar o link da troca', 0], ['Próximo: SIM → digitar a troca', 0], ['⛔ NUVEM: não cobrar o link\nO agente disse para não digitar a troca', 0]]) T('texto: ' + t, R.test(t) === !!q, t);
const FN = '5511900000001', CV = 'c'.repeat(24); let msgs = [], http = 200, lidas = 0;
globalThis.fetch = async u => { u = String(u); const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
  if (/\/conversations\/chatId\//.test(u)) return J({ conversation: { _id: CV, etiquetas: [] } }); if (/\/messages/.test(u)) { lidas++; return J({ messages: msgs }, http); } return J({}); };
const env = (x = {}) => { const kv = { ['k773_' + FN]: '0' }; return { ZR_API_KEY: 'x', PORT_NOTA_MS: 1, ...x, DB: { prepare: q => { let a = []; const o = { bind: (...b) => { a = b; return o; }, first: async () => /FROM kv/.test(q) && kv[a[0]] !== undefined ? { v: kv[a[0]] } : null, run: async () => ({ meta: { changes: 1 } }), all: async () => ({ results: [] }) }; return o; }, batch: async () => [], exec: async () => ({}) } }; };
const t0 = Date.now() - 35 * 60000; const job = () => ({ cpf: '11144477735', t0, tExtrato: t0, estado: 'extrato', fone: FN, foneP: FN, so: ['1'] });
const nota = (min, tx, autor = 'comentario') => ({ autor, createdAt: new Date(t0 + min * 60000).toISOString(), mensagem: { type: 'text', mensagem: tx } });
const N = '🧑‍💻 AGENTE NUVEM 16:07 — perguntou 84x.\n⛔ NUVEM: não digitar a troca antes do sim dele.\nPróximo: SIM';
const D0 = W.portDeps(env());
msgs = [nota(5, N)]; let j = job(); let r = await D0.desistiu(j); T('nota depois do aceite segura', /^nota do agente das/.test(r) && j.segDe === t0, r);
msgs = [nota(-5, N)]; T('nota de antes do aceite não segura', await D0.desistiu(job()) === '', 0);
msgs = [nota(5, N, 'usuario')]; T('texto do cliente não vale como ordem', await D0.desistiu(job()) === '', 0);
msgs = [nota(5, '☁️ NUVEM 16:30 — TROCA NÃO DIGITADA — nota do agente')]; T('nota da própria nuvem não segura', await D0.desistiu(job()) === '', 0);
msgs = [nota(5, N)]; T('chave desligada', await W.portDeps(env({ PORT_NOTA: '0' })).desistiu(job()) === '', 0);
http = 500; lidas = 0; T('leitura falhou: tenta 2 vezes e segue', await D0.desistiu(job()) === '' && lidas === 2, lidas); http = 200;

const L = async (tx, x = {}, e = {}) => { msgs = [nota(5, '🧑‍💻 AGENTE NUVEM 15:12 — teste\n' + tx)]; return !!(await W.portDeps(env(e)).desistiu(Object.assign(job(), x))); };
const REAL = '⛔ NUVEM: não digitar empréstimo novo nem as trocas antes do extrato, não falar em aprovado, prazo ou desbloqueio. NÃO fechar.';
T('caso real 4722 segura', await L(REAL)); T('desligada: passava', !(await L(REAL, {}, { B1074: '0' })));
T('ou a portabilidade', await L('⛔ NUVEM: não digitar o aumento ou a portabilidade'));
for (const t of ['⛔ NUVEM: não digitar o empréstimo novo nem o aumento', '⛔ NUVEM: não digitar outro empréstimo novo; a troca segue', '⛔ NUVEM: não digitar o aumento nem mandar o link da troca', '⛔ NUVEM: não digitar outra e não mandar mais link']) T('não segura: ' + t, !(await L(t)));
for (const on of [1, 0]) { const J = Object.assign(job(), { ops: [{ rep799: 1, erro: 'o C6 reprovou', contratos: ['1'], banco: 'C6' }] }); const ag = t0 + 20 * 60000; await W.redo799({ b1074: !!on, jobPoe: async () => {}, log: async () => {}, avisa: async () => {} }, J, ag); msgs = [nota(5, '🧑‍💻 AGENTE NUVEM 15:12\n⛔ NUVEM: não digitar a troca')]; const D = W.portDeps(env(on ? {} : { B1074: '0' })); T('refazer: nota de antes da reprovação ' + (on ? 'vale' : 'não valia'), !!(await D.desistiu(J)) === !!on, J);
  if (on) { msgs = [nota(5, '🧑‍💻 AGENTE NUVEM 15:12\n⛔ NUVEM: não digitar a troca de novo')]; T('refazer: "de novo" não segura', !(await D.desistiu(J))); msgs = [nota(25, '🧑‍💻 AGENTE NUVEM 15:32\n' + REAL)]; T('refazer: nota de depois segura', !!(await D.desistiu(J))); } }
console.log(`B1074: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
