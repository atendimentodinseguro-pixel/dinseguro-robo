// B748: aos 30 min sem resposta a nuvem digita em qualquer valor (antes: só a partir de R$ 5 mil)
import fs from 'fs'; const s = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = s.indexOf("const v = numL2(P.lib); const min748"); const j = s.indexOf('/* B748', i); const tr = s.slice(i, j);
const numL2 = x => +String(x).replace(/\./g, '').replace(',', '.') || 0;
const roda = async (env, lib) => { let st = 'sim'; const P = { lib, tSim: 1 }; const f = new Function('env', 'P', 'numL2', 'f2Troca', 'f2Poe', 'f2Log', 'return (async () => { ' + tr + ' return "segue"; })();');
  return f(env, P, numL2, async (e, p, a, b) => { st = b; return true; }, async () => {}, async () => {}).then(r => [r, st]); };
const a = await roda({}, '3.164,94'); const b = await roda({ B748: '0' }, '3.164,94'); const c = await roda({ F2_MIN30: '2000' }, '1.563,88');
console.log(a, b, c); if (a[0] !== 'segue' || b[1] !== 'sem30' || c[1] !== 'sem30') process.exit(1);
