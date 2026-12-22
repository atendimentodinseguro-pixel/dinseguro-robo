// Teste do B758 (pacote da troca: C6 = 1 link, nenhum contrato de fora por link a mais). uso: node --no-warnings nuvem/teste_b758.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const pega = (ini, fim) => { const i = src.indexOf(ini); const j = src.indexOf(fim, i + ini.length); if (i < 0 || j < 0) throw new Error('não achei ' + ini); return src.slice(i, j); };
const code = pega('const portNota =', '\n') + '\n' + pega('const portCmp =', '\n') + '\n' + pega('const portCmpTab =', '\n') + '\n' + pega('const PORT_COMBO =', '\n') + '\nconst portN2 = v => Math.round((+v || 0) * 100) / 100;\n' + pega('function portPacote(D, ofertas)', '\n// ---------- item 8');
const portPacote = new Function(code + '; return portPacote;')();
const of = (c, b, com, tr) => ({ contrato: c, banco: b, comRS: com, troco: tr });
// 3 contratos: o C6 paga um pouco mais em cada; o Quali junta. Antes: C6 = 3 links → corte de 19% → ia tudo para o Quali.
const ofs = [of('A', 'C6', 110, 500), of('A', 'QUALIBANK', 100, 500), of('B', 'C6', 110, 500), of('B', 'QUALIBANK', 100, 500), of('C', 'C6', 110, 500), of('C', 'QUALIBANK', 100, 500)];
const velho = portPacote({ todas758: false }, ofs), novo = portPacote({ todas758: true }, ofs);
T('antes: o corte por link favorecia o Quali', velho.ofertas.every(o => o.banco === 'QUALIBANK') && velho.links === 1);
T('B758: os 3 vão para o C6 (paga mais) e contam como 1 link', novo.ofertas.length === 3 && novo.ofertas.every(o => o.banco === 'C6') && novo.links === 1);
// contrato pequeno num 2º banco: antes ficava de fora; agora entra
const ofs2 = [of('A', 'QUALIBANK', 300, 2000), of('B', 'QUALIBANK', 250, 1500), of('P', 'FACTA', 3, 20)];
const v2 = portPacote({ todas758: false }, ofs2), n2 = portPacote({ todas758: true }, ofs2);
T('antes: o pequeno da FACTA ficava fora por link a mais', v2.fora.some(f => f.contrato === 'P'));
T('B758: o pequeno entra (nenhuma oportunidade de fora)', n2.ofertas.some(o => o.contrato === 'P') && !n2.fora.length);
// mais de 8 contratos: todos entram
const ofs3 = []; for (let k = 0; k < 12; k++) ofs3.push(of('K' + k, 'C6', 50, 300));
const n3 = portPacote({ todas758: true }, ofs3), v3 = portPacote({ todas758: false }, ofs3);
T('B758: 12 contratos → os 12 entram, 1 link', n3.ofertas.length === 12 && n3.links === 1);
T('antes: só 8 eram olhados', v3.ofertas.length <= 8);
T('empate de valor → prefere banco de 1 link', portPacote({ todas758: true }, [of('A', 'FACTA', 100, 500), of('A', 'C6', 100, 500)]).ofertas[0].banco === 'C6');
T('chave PORT_TODAS no portDeps', /todas758: String\(env\.PORT_TODAS \|\| '1'\) !== '0',   \/\* B758 \*\//.test(src));
console.log(`B758: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
