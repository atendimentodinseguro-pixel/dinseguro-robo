// Teste do robô 17.07: a régua da portabilidade (5 dias úteis pelo WhatsApp Web) pode RECOMEÇAR com outra data de início.
// Roda o bloco de verdade (tirado do dinseguro-core.js) num mundo de mentira. Uso: node tools/teste_robo_1707.mjs dinseguro-core.js
// Nomes e telefones aqui são de mentira.
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf("const k44 = 'regua_port1444';"); const b = s.indexOf("  } catch (e) {}\n  try { window.dinsChamaVer", a);
const BL = s.slice(a, b);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
function mundo(agoraISO) {
  let agora = new Date(agoraISO).getTime(); const gm = new Map(); const J = v => JSON.parse(JSON.stringify(v)); const W44 = {}; let tick = null; const diarios = [];
  const RD = Date; class FD extends RD { constructor(...x) { if (x.length) super(...x); else super(agora); } static now() { return agora; } }
  const f = new Function('W44', 'GM_getValue', 'GM_setValue', 'setInterval', 'location', 'diario', 'Date', BL);
  f(W44, (k, d) => (gm.has(k) ? J(gm.get(k)) : d), (k, v) => gm.set(k, J(v)), fn => { tick = fn; }, { host: 'go.botmaker.com' }, (n, l) => diarios.push(n + ' ' + l), FD);
  return { W44, gm, roda: () => tick(), vai: iso => { agora = new Date(iso).getTime(); }, fila: () => gm.get('wa_fila') || [], regua: () => gm.get('regua_port1444') || [] };
}
const F = '5511988887777';
// hora local do teste = a do computador; uso datas ao meio-dia e às 23h locais
{ const m = mundo('2026-11-30T15:00:00'); T('cadastro novo começa no D1', /^ok: régua de Fulano começando 2026-11-30/.test(m.W44.dinsReguaPort(F, 'Fulano', 'Caixa', '2026-11-30')) && m.regua()[0].ciclo === 1, m.regua());
  m.roda(); T('no dia do D1 nada sai', m.fila().length === 0, m.fila());
  for (const d of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']) { m.vai(d + 'T15:00:00'); m.roda(); }
  T('D2 a D5 saem nos 4 dias úteis seguintes', m.fila().length === 4 && m.fila().map(x => x.hash).join() === [2, 3, 4, 5].map(d => 'REGUAPORT_' + F + '_D' + d).join(), m.fila().map(x => x.hash));
  m.vai('2026-12-09T15:00:00'); m.roda(); T('régua terminada não manda mais nada', m.fila().length === 4, m.fila().length);
  T('cadastrar de novo com a MESMA data não muda nada (como antes)', !/RECOMEÇADA/.test(m.W44.dinsReguaPort(F, 'Fulano', 'Caixa', '2026-11-30')) && Object.keys(m.regua()[0].feitos).length === 5, m.regua()[0]);
  const r = m.W44.dinsReguaPort(F, 'Fulano', 'Caixa', '2026-12-09'); T('cadastrar com OUTRA data recomeça: dias feitos zerados, ciclo 2', /RECOMEÇADA/.test(r) && Object.keys(m.regua()[0].feitos).join() === '1' && m.regua()[0].ciclo === 2 && m.regua()[0].ini === '2026-12-09' && m.regua().length === 1, m.regua());
  m.vai('2026-12-09T23:00:00'); m.roda(); T('no dia do novo D1 (e fora de 10h–20h) nada sai', m.fila().length === 4, m.fila().length);
  m.vai('2026-12-10T15:00:00'); m.roda(); const u = m.fila()[m.fila().length - 1];
  T('no dia útil seguinte sai o D2 da régua nova, com marca própria e o texto do D2', m.fila().length === 5 && u.hash === 'REGUAPORT_' + F + '_2026-12-09_D2' && u.tipoAviso === 'regua_port_' + F + '_2026-12-09_2' && /uma dica importante/.test(u.texto) && /Caixa/.test(u.texto), u);
  m.roda(); T('o mesmo dia não sai duas vezes', m.fila().length === 5, m.fila().length);
  m.vai('2026-12-11T15:00:00'); m.roda(); m.vai('2026-12-12T15:00:00'); m.roda(); m.vai('2026-12-13T15:00:00'); m.roda(); m.vai('2026-12-14T15:00:00'); m.roda(); m.vai('2026-12-15T15:00:00'); m.roda();
  T('D3 na sexta, nada no fim de semana, D4 na segunda e D5 na terça 15/12', m.fila().length === 8 && m.fila().slice(-3).map(x => x.hash.slice(-2)).join() === 'D3,D4,D5' && /hoje termina o prazo/.test(m.fila()[7].texto), m.fila().slice(-3).map(x => x.hash));
  m.W44.dinsReguaPortParar(F); m.W44.dinsReguaPort(F, 'Fulano', 'Caixa', '2026-12-16'); T('recomeçar tira a parada', !m.regua()[0].parada && m.regua()[0].ciclo === 3, m.regua()[0]);
}
{ const m = mundo('2026-12-09T23:00:00'); m.W44.dinsReguaPort(F, 'Fulano', 'Caixa', '2026-12-09'); m.vai('2026-12-11T15:00:00'); m.roda();
  T('régua cadastrada tarde: o dia perdido não é recuperado, sai só o dia de hoje (D3)', m.fila().length === 1 && m.fila()[0].hash === 'REGUAPORT_' + F + '_D3', m.fila().map(x => x.hash)); }
T('dados inválidos continuam recusados', mundo('2026-12-09T15:00:00').W44.dinsReguaPort('11988887777', 'Fulano', 'Caixa', '2026-12-09') === 'dados inválidos');
console.log('\nRESULTADO:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
