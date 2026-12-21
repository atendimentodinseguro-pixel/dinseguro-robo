// B749: 00 T não trava quem voltou a falar (24 h) e tem simulação nova em andamento
import fs from 'fs'; const s = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = s.indexOf('async function etqSombra('); let j = s.indexOf('\nasync function ', i + 10); const code = s.slice(i, j);
const ag = Date.now();
async function roda(st, tSim, tCli) { const env = { DB: { prepare: q => ({ bind: () => ({ first: async () => /zj/.test(q) ? { tCli } : { st, v: JSON.stringify({ tSim }) } }) }) } };
  const fn = new Function('etqLe', 'f13', 'log', 'cntMais', code + '; return etqSombra;')(async () => ['T'], x => x, async () => {}, async () => {});
  return fn(env, '5522998192355', 'Para eu confirmar a sua margem...'); }
const a = await roda('mbx', ag - 4 * 3600e3, ag - 4.2 * 3600e3); const b = await roda('mbx', ag - 30 * 3600e3, ag - 4 * 3600e3); const c = await roda('fim', ag - 3600e3, ag - 3700e3); const d = await roda('sim', ag - 3600e3, ag - 30 * 3600e3);
console.log(a, b, c, d); if (a !== false || b !== true || c !== true || d !== true) process.exit(1);
