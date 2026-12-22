/* 17.74: a noite não conta nas 6 h de fila do documento (C6 e Quali) */
const fs = require('fs'), path = require('path');
const s = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
let ok = 0, er = 0; const t = (n, c) => { if (c) ok++; else { er++; console.log('ERRO', n); } };
const roda = (banco, agora, posta, off) => {
  const l = s.split('\n').find(x => x.includes("sem a aba do " + banco + " conseguir fazer'"));
  const cond = l.match(/if \((Date\.now\(\) - .*? > 6 \* 3600000)\) \{ fim/)[1];
  class D extends Date { constructor(...a) { a.length ? super(...a) : super(agora); } static now() { return agora; } }
  return Function('Date', 'it', 'GM_getValue', 'return ' + cond)(D, { t: posta }, () => off ? 1 : 0);
};
const h = (d, H, M) => new Date(2026, 11, d, H, M).getTime();
t('C6 23:09 → 07:00 ainda tenta', !roda('C6', h(22, 7, 0), h(21, 23, 9)));
t('C6 23:09 → 12:59 ainda tenta', !roda('C6', h(22, 12, 59), h(21, 23, 9)));
t('C6 23:09 → 13:01 vence', roda('C6', h(22, 13, 1), h(21, 23, 9)));
t('C6 de dia 08:00 → 13:59 tenta', !roda('C6', h(22, 13, 59), h(22, 8, 0)));
t('C6 de dia 08:00 → 14:01 vence', roda('C6', h(22, 14, 1), h(22, 8, 0)));
t('C6 desligado = como antes', roda('C6', h(22, 7, 0), h(21, 23, 9), 1));
t('Quali 23:09 → 06:01 tenta', !roda('Quali', h(22, 6, 1), h(21, 23, 9)));
t('Quali 23:09 → 12:01 vence', roda('Quali', h(22, 12, 1), h(21, 23, 9)));
console.log('robo 17.74: ' + ok + ' certos, ' + er + ' errados'); process.exit(er ? 1 : 0);
