// B1087 (falha 4747): régua sem fase + agente anotou "não cobrar desbloqueio" → encerra sem falha. Roda a rffRoda de verdade. uso: node nuvem/teste_b1087.mjs [worker]
import fs from 'fs';
const s = fs.readFileSync(process.argv[2] || new URL('./worker.js', import.meta.url), 'utf8');
const i = s.indexOf('async function rffRoda('), f = s.indexOf('async function f2Passo(', i);
const corpo = s.slice(i, f); const i2 = s.indexOf('function rffPrazo('); const pz = s.slice(i2, s.indexOf('\n', i2));
async function roda({ fase = '', nota = '', autor = 'comentario', haH = 1, env0 = {} }) {
  const logs = []; const ag = Date.now(); const R = { fone: '5511999990000', conv: 'c', sid: 's', fase, cria: ag - 30 * 3600000, prox: 0 };
  const msgs = nota ? [{ autor, createdAt: new Date(R.cria + haH * 3600000).toISOString(), mensagem: { text: nota } }] : [];
  const linhas = { results: [{ k: 'rff:1', v: JSON.stringify(R) }] };
  const env = { DB: { prepare: sql => ({ bind: () => ({ run: async () => ({}), first: async () => null, all: async () => ({ results: [] }) }), all: async () => linhas, first: async () => (/rff\w+_ini/.test(String(sql)) ? { v: '1' } : null) /* a régua já voltou a ler há muito tempo: a linha deste teste não é das que ficaram paradas */ }) }, ...env0 };
  const fn = new Function('horaBR', 'naoMexe', 'mfrustTem700', 'tbmTem892', 'bmMsgs', 'zrGet', 'f2TxtMsg', 'RFF_RE', 'RFF_NOVO_RE', 'RFF_PASSOS', 'RFF_TX', 'log', 'f2Prox8', 'const b1199On = () => true, semAula1199 = L => L;\n' + pz + '\n' + corpo + '\nreturn rffRoda;')(
    () => 12, async () => false, async () => false, async () => false, null, async () => ({ http: 200, j: { messages: msgs } }), m => m.mensagem.text, { anuencia: /ZZ/, desbloqueio: /ZZ/ }, /ZZ/, {}, {}, async (e, c, l) => logs.push(l), x => x + 6 * 3600000);
  await fn(env); return logs.join('|'); }
let c = 0, e = 0; const ok = (n, v) => { v ? c++ : e++; console.log((v ? 'ok   ' : 'ERRO ') + n); };
const A = '🧑‍💻 AGENTE NUVEM 16:29 — ', P = /parou — o conteúdo/, Q = /encerrada — o agente anotou para não cobrar/;
const N = A + 'As duas seguem assinadas.\n⛔ NUVEM: não mandar de novo o aprovado com data, não cobrar desbloqueio da pensão (o bloqueio é por TBM).';
ok('caso real → encerra sem falha', Q.test(await roda({ nota: N }))); ok('não cobrar anuência → encerra', Q.test(await roda({ nota: A + 'não cobrar a anuência.' })));
ok('sem nota → falha', P.test(await roda({}))); ok('nota que pede cobrar → falha', P.test(await roda({ nota: A + 'aprovada: cobrar o desbloqueio' })));
ok('com fase → falha', P.test(await roda({ nota: N, fase: 'desbloqueio' }))); ok('fala do cliente não vale', P.test(await roda({ nota: N, autor: 'usuario' })));
ok('nota de antes da régua não vale', P.test(await roda({ nota: N, haH: -1 }))); ok('chave 0 desliga', P.test(await roda({ nota: N, env0: { B1087: '0' } })));
console.log(`teste_b1087: ${c} certos · ${e} errados`); process.exit(e ? 1 : 0);
