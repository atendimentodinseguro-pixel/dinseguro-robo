// Teste do robô 17.12: régua da portabilidade com a marcação "Dia X de 5" e o prazo no topo de cada mensagem.
// Roda o bloco de verdade (tirado do dinseguro-core.js) num mundo de mentira. Uso: node tools/teste_robo_1712.mjs dinseguro-core.js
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

{ const m = mundo('2026-12-08T12:00:00-03:00'); m.W44.dinsReguaPort('5511900000000', 'Fulano', 'Caixa', '2026-12-08');
  m.vai('2026-12-09T11:00:00-03:00'); m.roda(); m.vai('2026-12-10T11:00:00-03:00'); m.roda(); m.vai('2026-12-11T11:00:00-03:00'); m.roda(); m.vai('2026-12-14T11:00:00-03:00'); m.roda();
  const tx = d => ((m.fila().find(x => /_D' + d + '$/.test(x.hash) || x.hash.endsWith('_D' + d)) || {}).texto || '');
  T('D2: topo "Dia 2 de 5 · a Caixa tem até 14/12" (Dia 1 = 08/12, ter; 5º dia útil = seg 14/12)', /^📅 \*Dia 2 de 5\* · a Caixa tem até \*14\/12\* para liberar o seu contrato\n\nFulano, uma dica/.test(tx(2)), tx(2));
  T('D3: topo e texto novo ("Está tudo andando", revisão em 3 meses)', /^📅 \*Dia 3 de 5\* · a Caixa tem até \*14\/12\*/.test(tx(3)) && /Está tudo andando: agora é só a Caixa liberar o seu contrato/.test(tx(3)) && /primeira revisão do seu contrato/.test(tx(3)), tx(3));
  T('D5: "hoje termina o prazo da Caixa"', /^📅 \*Dia 5 de 5\* · hoje termina o prazo da Caixa\n\n/.test(tx(5)), tx(5)); }
{ const m = mundo('2026-12-08T12:00:00-03:00'); m.gm.set('v1712_off', 1); m.W44.dinsReguaPort('5511900000001', 'Beltrano', 'Safra', '2026-12-08'); m.vai('2026-12-09T11:00:00-03:00'); m.roda(); const t = (m.fila()[0] || {}).texto || '';
  T('chave v1712_off = 1 → sem a marcação', /^Beltrano, uma dica/.test(t), t); }
console.log('RESULTADO 17.12: ' + ok + ' certos · ' + ruim + ' errados'); process.exit(ruim ? 1 : 0);
