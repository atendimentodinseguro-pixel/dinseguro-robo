// falha 3878 (23/12): limite de requisições do banco na simulação do aumento → espera e tenta de novo.
import fs from 'node:fs';
let ok = 0, er = 0; const T = (n, c) => { c ? ok++ : (er++, console.log('ERRO', n)); };
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const i = s.indexOf('const AUM_TRANS ='), f = s.slice(i, s.indexOf('async function aumAceita(', i));
const LIM = 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.';
const OF = { status: 'success', offer_token: 't', released_amount: 1800, installment: 40, term: 108 };
async function roda(env, passos) { const esp = []; let n = 0;
  const m = new Function('aumBancos', 'aumSimula', 'aumEscolhe', 'aumCadastra', 'dorme2', 'brl2', 'lim1360', f + 'return { aumBusca, aumSoTrans };')(
    () => ['FACTA'], async () => { const p = passos[Math.min(n++, passos.length - 1)]; if (typeof p === 'string') throw new Error(p); return { simulations: p }; }, x => x[0] || null, async () => 0, async t => { esp.push(t); }, String, async () => null);   /* B1360: sem data de fim da pensão */
  const B = await m.aumBusca(env, {}); return { B, n, esp, fila: m.aumSoTrans(B.falhas, env) }; }
let r = await roda({}, [LIM, [OF]]); T('limite e depois oferta', r.B.of && r.n === 2 && r.esp[0] === 8000);
r = await roda({}, [LIM]); T('limite 2 vezes: para e vai para a fila', !r.B.of && r.n === 2 && r.fila);
r = await roda({ AUM_RL: '0' }, [LIM]); T('chave desligada: como antes', !r.B.of && r.n === 1 && !r.fila);
r = await roda({ AUM_RETRY: '0' }, [LIM]); T('AUM_RETRY = 0: não repete', r.n === 1);
r = await roda({}, ['erro interno', [OF]]); T('erro interno segue em 4 s', r.B.of && r.esp[0] === 4000);
r = await roda({}, ['Cliente com limite de idade excedido']); T('recusa de verdade não repete', r.n === 1 && !r.fila);
r = await roda({}, [[]]); T('sem oferta não repete', r.n === 1 && !r.fila);
console.log(`ENG2312J: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
