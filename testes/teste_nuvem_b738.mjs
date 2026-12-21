// B738: margem negativa achada na consulta da troca → não digita a simulação de empréstimo novo
import fs from 'fs'; const src = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = src.indexOf("if (String(env.B738 || '1') !== '0') {"); const j = src.indexOf('/* B738 (Rômulo', i); const g = src.slice(i, j);
const numL2 = x => +String(x).replace(/\./g, '').replace(',', '.'); const brl2 = x => x.toFixed(2);
const roda = async (P, env) => { let gente = ''; const fn = new Function('env', 'P', 'tipo', 'numL2', 'brl2', 'f2Log', 'f2Gente', 'return (async () => { ' + g + ' return "digita"; })();'); const r = await fn(env, P, '30min', numL2, brl2, async () => {}, async (e, P, t) => { gente = t; }); return r === undefined ? 'agente' : r; };
const a = await roda({ lib: '25.141,36', parc: '567,34', ofertaMot: 'nenhum contrato cabe · margem NEGATIVA de R$ 159,32 (B518): cada troca' }, {});
const b = await roda({ lib: '1.000,00', parc: '30,00', ofertaMot: 'só a margem' }, {}), c = await roda({ lib: '1', parc: '1', oferta: { neg: 12 } }, {}), d = await roda({ lib: '1', parc: '1', oferta: { neg: 12 } }, { B738: '0' });
console.log(a, b, c, d); if (a !== 'agente' || b !== 'digita' || c !== 'agente' || d !== 'digita') process.exit(1);
