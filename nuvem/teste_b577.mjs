// B577: contrato FACTA/Pine/QI que cai na tabela Especial do C6 → a nuvem pede também o par Normal e fica com o de maior comissão
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const P = require('./port.js');
let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; else console.log('  ✗ FALHOU: ' + m); };
const com = { port: { 'C6 BANK': { 230048: { n: 'WEB - PORT NORMAL - TX 1,850 A 1,680', f: [[1, 108, 1.9, 'B']] }, 230092: { n: 'WEB - PORT ESP - TX 1,850 A 1,500', f: [[1, 108, 1.9, 'B']] } } },
  refinPort: { 'C6 BANK': { 240178: { n: 'WEB - R PORT NORMAL - TX 1,850 A 1,780 - CAR 30D', f: [[108, 108, 7.28, 'M', 2.73, 4.55]] }, 240250: { n: 'WEB - R PORT ESP - TX 1,850 A 1,550 - CAR 30D', f: [[108, 108, 4.55, 'L']] } } } };
const sim = (refin, port, troco, saldo) => ({ status: 'success', released_amount: troco, table_id: refin[0], table_name: refin[1], rate: 1.8, installment: 300, term: 108, outstanding_balance: saldo, details: { portability: { table_id: port[0], table_name: port[1], rate: 1.8, term: 70, installment: 300, financed_amount: saldo } } });
function mkD(normalVem, desliga) { const chamadas = []; let ex = 0; const R = {};
  const D = { c6EspNormal: !desliga, c6EspBancos: ['935', '643', '329'], pond: false, flex: true, invalFlex: true, agora: () => Date.now(), dorme: async () => {}, login: () => 'u', log: async () => {}, kvLe: async () => null, kvPoe: async () => {},
    nc: async (m, path, body) => { if (m === 'POST') { chamadas.push(body); const id = 'e' + (++ex); R[id] = body; return { data: { execution_id: id } }; } const id = path.split('/').pop(); const b = R[id];
      const sims = b.table_id === 230048 ? (normalVem ? [sim([240178, 'WEB - R PORT NORMAL - TX 1,850 A 1,780 - CAR 30D'], [230048, 'WEB - PORT NORMAL - TX 1,850 A 1,680'], 4800, 20000)] : [{ status: 'failed', rejection_reason: 'taxa fora', table_id: 240178, table_name: 'WEB - R PORT NORMAL' }])
        : [sim([240250, 'WEB - R PORT ESP - TX 1,850 A 1,550 - CAR 30D'], [230092, 'WEB - PORT ESP - TX 1,850 A 1,500'], 5000, 20000)];
      return { data: { status: 'completed', result: { simulations: sims } } }; } };
  return { D, chamadas }; }
const B = P.PORT_BANCOS.C6; const F = { cpf: '00000000000', nasc: '1960-01-01', benef: '1', renda: 3000, esp: 41 };
const c = (banco) => ({ banco, contrato: 'X1', parcela: 300, quitacao: 20000, restantes: 70 });
{ const { D, chamadas } = mkD(true); const R = await P.portC6(D, B, F, c('935'), com, {}, {}); t(chamadas.length === 2 && chamadas[1].table_id === 230048, 'FACTA com Esp: pede o par Normal (' + chamadas.length + ' chamadas)'); t(R.ofertas[0] && String(R.ofertas[0].tab) === '240178', 'fica com a Normal, que paga mais (' + (R.ofertas[0] || {}).tab + ' · ' + R.espNormal + ')'); }
{ const { D, chamadas } = mkD(false); const R = await P.portC6(D, B, F, c('935'), com, {}, {}); t(chamadas.length === 2 && R.ofertas[0] && String(R.ofertas[0].tab) === '240250', 'Normal não veio: continua a Esp'); }
{ const { D, chamadas } = mkD(true, 1); const R = await P.portC6(D, B, F, c('935'), com, {}, {}); t(chamadas.length === 1 && String((R.ofertas[0] || {}).tab) === '240250', 'PORT_C6_ESP_NORMAL = 0: como antes (1 chamada, Esp)'); }
{ const { D, chamadas } = mkD(true); await P.portC6(D, B, F, Object.assign(c('935'), {}), com, {}, {}); const F2 = Object.assign({}, F, { esp: 32 }); const x = mkD(true); await P.portC6(x.D, B, F2, c('935'), com, {}, {}); t(!x.chamadas.some(b => b.table_id === 230048 && !b.table_codes), 'invalidez não entra (fica na regra de invalidez)'); }
console.log('teste_b577: ' + ok + '/' + n);
