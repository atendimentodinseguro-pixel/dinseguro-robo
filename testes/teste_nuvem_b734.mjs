// B734: desfecho do sem margem não acontece com aumento em andamento ou proposta aberta; extrato sem margem com simulação enviada → agente
import fs from 'fs'; const src = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = src.indexOf("if (String(env.B734 || '1') !== '0') { let m734"); const j = src.indexOf('/* B734 (Rômulo 21/12 16:50, caso final 2357', i); const g = src.slice(i, j);
const roda = async (aum, L, env) => { const logs = []; const fn = new Function('env', 'P', 'porque', 'aumAtivo', 'ncAbertas1688', 'f2Log', 'return (async () => { ' + g + ' return "seguiu"; })();'); return fn(env, { fone: '1', cpf: '2' }, 'x', async () => aum, async () => ({ L }), async (e, P, t) => logs.push(t)); };
const a = await roda(true, [], {}), b = await roda(false, [{ banco: 'C6', num: '980' }], {}), c = await roda(false, [], {}), d = await roda(true, [], { B734: '0' });
const k = src.indexOf("if (String(env.B734 || '1') !== '0' && ((+P.tSim"); const ok2 = k > 0 && src.indexOf('onferi o extrato que você mandou', k) - k < 2500;
console.log(a, '|', b, '|', c, '|', d, '| extrato', ok2); if (!/aumento/.test(a) || !/C6 980/.test(b) || c !== 'seguiu' || d !== 'seguiu' || !ok2) process.exit(1);
