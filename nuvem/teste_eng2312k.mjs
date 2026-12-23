// falhas 3887/3888 (23/12): pedido TROCA com o New Corban em pausa (429) espera e lê de novo. Dados falsos.
import fs from 'node:fs';
let ok = 0, er = 0; const T = (n, c, i) => { c ? ok++ : (er++, console.log('ERRO', n, i)); };
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const pega = x => { const i = s.indexOf(x); return s.slice(i, s.indexOf('\nasync function ', i + 10)); };
const cod = s.match(/const CIP_DUP_RE = .*/)[0] + '\n' + pega('function ncLeEspera(') + '\n' + pega('async function trocaMorta(');
async function roda(falhas, pausa, env = {}, status = 429) { let n = 0; const esp = []; let agora = 1e12; const G = { __nc822: { t: 0 } };
  const req = async (e, m, u) => { if (m !== 'GET') throw new Error('gravou'); n++; if (falhas.includes(n)) { G.__nc822.t = agora + pausa; throw Object.assign(new Error('Limite de requisições'), { status }); } return /observations/.test(u) ? { data: [{ text: 'Contrato Retido: RETENÇÃO DO CLIENTE' }] } : { data: [{ id: 1, stage: 'canceled', proposal: { product: { id: 10 } }, bank_reference: { proposal_number: '901', bank_status: 'REPROVADA' } }] }; };
  const f = new Function('ncReq2', 'dorme2', 'globalThis', 'Date', cod + '\nreturn trocaMorta;')(req, async t => { esp.push(t); agora += t; }, G, { now: () => agora });
  return { r: await f(env, '11144477735', { ops: [{ banco: 'C6', propostas: ['901'], contratos: ['55'] }] }, ['55']), n, esp }; }
let x = await roda([], 0); T('sem limite: não espera', x.r.r === 'morta' && !x.esp.length, x);
x = await roda([1], 9000); T('pausa de 9 s: espera e confere', x.r.r === 'morta' && x.esp[0] === 9500, x);
x = await roda([2], 9000); T('limite na observação: espera e confere', x.r.r === 'morta' && x.esp.length === 1, x);
x = await roda([1], 28000); T('pausa longa: não espera, devolve o motivo', !!x.r.erro && !x.esp.length, x);
x = await roda([1, 2], 9000); T('limite de novo: devolve o motivo', !!x.r.erro && x.n === 2, x);
x = await roda([1, 3], 12000); T('espera somada nunca passa de 20 s', !!x.r.erro && x.esp.length === 1, x);
x = await roda([1], 9000, { NC_ESPERA: '0' }); T('chave desligada: como antes', !!x.r.erro && !x.esp.length, x);
x = await roda([1], 9000, {}, 500); T('outro erro: não espera', !!x.r.erro && !x.esp.length, x);
console.log(`ENG2312K: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
