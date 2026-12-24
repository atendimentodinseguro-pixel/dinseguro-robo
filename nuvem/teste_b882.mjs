// Teste da B882 (falha 3983): a fala do cliente dentro de "AUMENTO: agente chamado" não é falha da nuvem.
// Roda o código REAL (worker importado). Dados inventados. uso: node --no-warnings nuvem/teste_b882.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b882-')); const f = path.join(dir, 'w.mjs');
fs.writeFileSync(f, SRC.replace('export default {', 'const WORKER882 = {') + '\nexport { falhaTxt, falhaGrava, FALHA_RE };\n');
const W = await import(pathToFileURL(f).href); fs.rmSync(dir, { recursive: true });
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const grava = async (linha, env = {}) => { let n = 0; const st = { bind() { return st; }, async run() { n++; return { meta: {} }; }, async first() { return null; }, async all() { return { results: [] }; } }; const S = [];
  await W.falhaGrava(Object.assign({ DB: { prepare(s) { if (/INSERT INTO falhas/.test(s)) S.push(s); return st; } } }, env), 'f2', linha); return S.length === 1; };
const P = '0000 AUMENTO: agente chamado: ';
const REAL = P + 'A nuvem mandou a oferta do aumento (responder SIM para garantir) e o cliente escreveu: "Não consegui';
T('caso real não vira falha', !(await grava(REAL)));
T('B882 = 0 volta ao de antes', await grava(REAL, { B882: '0' }));
T('outros passos: cliente escreveu', !(await grava(P + 'O cliente escreveu: "não deu certo". Continue')));
T('link sem assinar', !(await grava(P + 'O cliente tem o link do aumento sem assinar e escreveu: "travou')));
T('número em dúvida', !(await grava(P + 'O cliente respondeu "1", mas antes tinha escrito outra coisa: "não consegui')));
T('texto da nuvem continua falha', await grava(P + 'a simulação não deu oferta agora'));
T('falha da nuvem antes da fala continua', await grava(P + 'a digitação falhou e o cliente escreveu: "oi'));
T('agente NÃO chamado com erro continua', await grava('0000 AUMENTO: agente NÃO chamado: HTTP 500'));
T('outra linha com a fala do cliente fica como estava', await grava('0000 agente: o cliente escreveu: "não consegui"'));
T('pedido ao robô sem resultado continua', await grava('0000 pedido do agente ao ROBÔ (x): em 22 min não apareceu simulação'));
console.log(`teste_b882: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
