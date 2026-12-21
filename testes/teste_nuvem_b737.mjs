// B737: 'online' conta como bot; bot pediu o CPF e o cliente sumiu → lembrete depois de 30 min (8h–21h)
import fs from 'fs'; const src = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = src.indexOf('const dep = ms.slice(iu + 1); const cpf737'); const j = src.indexOf('/* B737 (Rômulo', i); const g = src.slice(i, j);
const f2TxtMsg = m => m.t, T = m => m.at; const roda = (ms, iu, ag, env) => { let r = 'segue'; const fn = new Function('ms', 'iu', 'ag', 'env', 'w627', 'f2TxtMsg', 'T', 'fim', 'return (async () => { for (let k = 0; k < 1; k++) { ' + g + ' return cpf737 ? "lembra" : "pede"; } return "espera"; })();'); return fn(ms, iu, ag, env, false, f2TxtMsg, T, async () => { r = 'pulou'; }) ; };
const ag = Date.UTC(2026, 11, 21, 18, 0); const cli = { autor: 'usuario', t: '1', at: ag - 40 * 60000 }, botCpf = { autor: 'bot', t: 'me envie seu CPF', at: ag - 40 * 60000 }, menu = { autor: 'bot', t: 'Escolha', at: ag - 40 * 60000 };
const a = await roda([cli, botCpf], 0, ag, {}), b = await roda([{ ...cli, at: ag - 10 * 60000 }, botCpf], 0, ag, {}), c = await roda([cli, menu], 0, ag, {}), d = await roda([cli, botCpf], 0, ag, { B737: '0' });
const on = src.includes("!(String(env.B737 || '1') !== '0' && st9 === 'online')");
console.log('cpf 40min', a, '| cpf 10min', b, '| menu', c, '| desligado', d, '| online', on); if (a !== 'lembra' || b !== 'espera' || c !== 'pede' || d === 'lembra' || !on) process.exit(1);
