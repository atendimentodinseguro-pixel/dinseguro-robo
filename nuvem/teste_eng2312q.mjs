// RFF_SEMDESB (falhas 3913/3914): régua sem fase + nota do agente 'sem desbloqueio' → encerra sem falha. Roda a rffRoda de verdade.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const i = s.indexOf('async function rffRoda('), f = s.indexOf('async function f2Passo(', i);
const corpo = s.slice(i, f); const i2 = s.indexOf('function rffPrazo('); const pz = s.slice(i2, s.indexOf('\n', i2));
const NOTA1 = '🧑‍💻 AGENTE NUVEM 08:01 — RETORNO DADO: parabéns. Sem "aprovado", sem data e sem desbloqueio (ainda não aprovou).';
const NOTA2 = '🧑‍💻 AGENTE NUVEM 14:32 — não é novidade. Sem desbloqueio a pedir: o benefício está liberado.';
async function roda({ fase = '', nota = '', autor = 'comentario', haH = 1, env0 = {} }) {
  const logs = []; const ag = Date.now(); const R = { fone: '5511999990000', conv: 'c', sid: 's', fase, cria: ag - 30 * 3600000, prox: 0 };
  const msgs = nota ? [{ autor, createdAt: new Date(R.cria + haH * 3600000).toISOString(), mensagem: { text: nota } }] : [];
  const linhas = { results: [{ k: 'rff:1', v: JSON.stringify(R) }] };
  const env = { DB: { prepare: sql => ({ bind: () => ({ run: async () => ({}), first: async () => null, all: async () => ({ results: [] }) }), all: async () => linhas, first: async () => (/rff\w+_ini/.test(String(sql)) ? { v: '1' } : null) /* a régua já voltou a ler há muito tempo: a linha deste teste não é das que ficaram paradas */ }) }, ...env0 };
  const fn = new Function('horaBR', 'naoMexe', 'mfrustTem700', 'tbmTem892', 'bmMsgs', 'zrGet', 'f2TxtMsg', 'RFF_RE', 'RFF_NOVO_RE', 'RFF_PASSOS', 'RFF_TX', 'log', 'f2Prox8', 'const b1199On = () => true, semAula1199 = L => L;\n' + pz + '\n' + corpo + '\nreturn rffRoda;')(
    () => 12, async () => false, async () => false, async () => false, null, async () => ({ http: 200, j: { messages: msgs } }), m => m.mensagem.text, { anuencia: /ZZ/, desbloqueio: /ZZ/ }, /ZZ/, {}, {}, async (e, c, l) => logs.push(l), x => x + 6 * 3600000);
  await fn(env); return logs.join('|'); }
let c = 0, e = 0; const ok = (n, v) => { v ? c++ : e++; console.log((v ? 'ok   ' : 'ERRO ') + n); };
const P = /parou — o conteúdo/, Q = /encerrada — o agente avaliou: não é hora/;
ok('nota do 3193 → encerra sem falha', Q.test(await roda({ nota: NOTA1, haH: -4 })));
ok('nota do 6514 → encerra sem falha', Q.test(await roda({ nota: NOTA2 })));
ok('sem nota → falha como antes', P.test(await roda({})));
ok('nota sem a frase → falha como antes', P.test(await roda({ nota: '🧑‍💻 AGENTE NUVEM 08:01 — falta o desbloqueio' })));
ok('régua COM fase desbloqueio → falha como antes', P.test(await roda({ nota: NOTA2, fase: 'desbloqueio' })));
ok('frase dita pelo cliente não vale', P.test(await roda({ nota: NOTA2, autor: 'usuario' })));
ok('nota com mais de 24 h antes não vale', P.test(await roda({ nota: NOTA2, haH: -30 })));
ok('chave 0 desliga', P.test(await roda({ nota: NOTA2, env0: { RFF_SEMDESB: '0' } })));
console.log(`ENG2312Q: ${c} ok, ${e} errados`); process.exit(e ? 1 : 0);
