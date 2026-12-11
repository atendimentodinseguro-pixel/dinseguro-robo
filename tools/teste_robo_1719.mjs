// Teste do robô 17.19: pedido travado pela 16.71 volta para a digitação quando a proposta que travava é cancelada.
// Roda o bloco de verdade (tirado do dinseguro-core.js) num mundo de mentira. Uso: node tools/teste_robo_1719.mjs dinseguro-core.js
// CPF, nomes e números aqui são de mentira.
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf('  setInterval(async () => { try { if (+GM_getValue(\'v1719_off\''); const b = s.indexOf('}, 3 * 60000);', a) + '}, 3 * 60000);'.length;
const BL = s.slice(a, b);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
const so = v => String(v == null ? '' : v).replace(/\D/g, '');
const hoje = Date.now(); const dt = h => new Date(hoje - h * 3600e3 - 3 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
function mundo(ordens, propostas, gm0 = {}) {
  const gm = new Map(Object.entries(Object.assign({ auto_ordens: ordens }, gm0))); let tick = null; const mud = []; const diarios = [];
  const W = { dinsAutoMudar: (h, m) => { const O = gm.get('auto_ordens'); O[h] = Object.assign({}, O[h], m); gm.set('auto_ordens', O); mud.push([h, m]); return true; } };
  const f = new Function('window', 'GM_getValue', 'GM_setValue', 'setInterval', 'location', 'diario', 'ncReq', 'so', BL);
  f(W, (k, d) => (gm.has(k) ? JSON.parse(JSON.stringify(gm.get(k))) : d), (k, v) => gm.set(k, JSON.parse(JSON.stringify(v))), fn => { tick = fn; }, { host: 'go.botmaker.com' }, (n, l) => diarios.push(n + ' ' + l), async () => ({ data: propostas }), so);
  return { roda: () => tick(), mud, diarios, gm };
}
const ordem = (extra = {}) => ({ HASH1: Object.assign({ hash: 'HASH1', nome: 'Fulana', estado: 'erro', erro: 'VIGIA: 16.71: já existe proposta deste CPF nos últimos 10 dias — C6 Nº 1 ...', t: hoje - 3600e3, cpf: '12345678909', ficha: { cpf: '12345678909' } }, extra) });
const prop = (stage, st) => ({ customer: { cpf: '12345678909' }, stage, bank_reference: { bank_status: st }, dates: { created_at: dt(2) } });

let m = mundo(ordem(), [prop('canceled', 'CANCELADA')]); await m.roda();
T('proposta que travava foi cancelada → volta para ficha_ok', m.mud.some(([h, x]) => x.estado === 'ficha_ok' && x.tent1719 === 1), m.mud);
m = mundo(ordem(), [prop('awaiting_formalization', 'PENDENTE FORMALIZACAO')]); await m.roda();
T('proposta ainda viva → não mexe', !m.mud.some(([h, x]) => x.estado === 'ficha_ok'), m.mud);
m = mundo(ordem({ erro: 'outro erro qualquer' }), [prop('canceled', 'CANCELADA')]); await m.roda();
T('erro que não é da 16.71 → não mexe', m.mud.length === 0, m.mud);
m = mundo(ordem({ tent1719: 3 }), [prop('canceled', 'CANCELADA')]); await m.roda();
T('já tentou 3 vezes → não mexe', m.mud.length === 0, m.mud);
m = mundo(ordem({ t: hoje - 30 * 3600e3 }), [prop('canceled', 'CANCELADA')]); await m.roda();
T('pedido de mais de 24 h → não mexe', m.mud.length === 0, m.mud);
m = mundo(ordem(), [prop('canceled', 'CANCELADA')], { v1719_off: 1 }); await m.roda();
T('chave v1719_off = 1 → não mexe', m.mud.length === 0, m.mud);
console.log('RESULTADO 17.19:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
