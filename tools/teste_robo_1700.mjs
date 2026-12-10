// Teste do robô 17.00: o quadro não marca "Follow-up ATRASADO" em conversa do Botmaker que é da nuvem. Uso: node tools/teste_robo_1700.mjs dinseguro-core.js
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf('const fu903 = x => {'); const b = s.indexOf('const grupos = {};', a); const FN = s.slice(a, b);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
const roda = (x, daNuvem, off) => { const base = { GM_getValue: (k, d) => (k === 'fu1700_off' ? (off ? 1 : 0) : d), globalThis: { __bmDaNuvem1608: () => daNuvem, dia8_1322: t => t + 3600000 }, gmCache: (k, d) => d, ESPq: {}, M: 60000, hhmm: t => new Date(t).toISOString().slice(11, 16), Date, Math, String, Object, JSON, Array, RegExp, Number };
  const S = new Proxy(base, { has: (t, k) => typeof k === 'string' && k !== 'fu903' && k !== 'x', get: (t, k) => (k === Symbol.unscopables ? undefined : t[k]) });
  return new Function('S', 'x', 'with (S) { ' + FN + '\n return fu903(x); }')(S, x); };
const velho = Date.now() - 3 * 3600000;
const x = { hash: 'ABCDEFGHIJ0123456789', nome: 'Fulano', estado: 'acompanhando', motivo: '01 A sem link — nossa mensagem é a última, aguardando o cliente', ultT: velho, criadoT: velho, toques: [] };
let r = roda(x, false); T('conversa do robô, 3 h sem resposta: continua marcada como atrasada', /atrasado/i.test(r), r);
r = roda(x, true); T('a mesma conversa, mas da NUVEM: o quadro diz que o follow-up é dela, sem ATRASADO', /conversa da NUVEM/.test(r) && !/atrasado/i.test(r), r);
r = roda(x, true, true); T('chave fu1700_off = 1: volta ao jeito antigo', /atrasado/i.test(r), r);
console.log('ROBÔ 17.00:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
