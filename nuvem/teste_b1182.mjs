// Teste do B1182 — rodízio das leituras do New Corban no acompanhamento das propostas (plantão do engenheiro 28/12/2026 16h).
// uso: node --no-warnings nuvem/teste_b1182.mjs   (WORKER=/outra/copia.js testa outra versão). Números INVENTADOS.
import fs from 'node:fs'; const s = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8'); let ok = 0, er = 0; const eh = (n, c, i) => { c ? ok++ : (er++, console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 400))); };
const bloco = (a, b) => { const i = s.indexOf(a); return s.slice(i, s.indexOf(b, i + 1)); };
if (!s.includes('evoGrupo1182')) { console.log('ERRO: o código não tem a B1182'); console.log('teste_b1182: 0 · 1'); process.exit(1); }
const evo = new Function(bloco('function evoGrupo1182', 'async function evoLista844') + ';return evoGrupo1182')();
const C = Array.from({ length: 200 }, (_, i) => 15000000 + i * 7), v = [0, 1, 2].map(k => evo({}, C, k));
eh('todas em 3 voltas', new Set(v.flat()).size === 200); eh('30 novas sempre', v.every(l => C.slice(0, 30).every(x => l.includes(x)))); eh('giro sempre', v.every(l => C.slice(150).every(x => l.includes(x)))); eh('corta', v.every(l => l.length === 120)); eh('desliga', evo({ B1182: '0' }, C, 0).length === 200); eh('lista curta inteira', evo({}, C.slice(0, 60), 1).length === 60);
eh('a volta gira e fica guardada', s.includes("if (env.FILA) await kp('evo_vez1182', (vez1182 + 1) % 3, 86400000)")); eh('sem a fila continua como era', s.includes(': C.slice(pos, pos + 8);   /* B1182 */'));
console.log('teste_b1182: ' + ok + ' · ' + er); process.exit(er ? 1 : 0);
