// falha 3894 (23/12): na digitação, o C6 não simulou e a invalidez de 51 anos foi para a FACTA. Roda o laço de bancos real da f2Digita com dados falsos.
import fs from 'node:fs';
let ok = 0, er = 0; const T = (n, c, i) => { c ? ok++ : (er++, console.log('ERRO', n, JSON.stringify(i))); };
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const prox = s.match(/^function f2Prox\(.*$/m)[0]; const i = s.indexOf("for (let bco = P.banco; bco && feitos.length < 4;)"); const laco = s.slice(i, s.indexOf('\n  P.tent = feitos.slice();', i));
async function roda(P, inval, faz) { const f = new Function('P', 'inval', 'faz', prox + `
  return (async () => { const env = {}, libera = true, feitos = [].concat(P.tent || []).filter(b => b !== P.banco); let of = null, falha = '';
  const F2_SEMM_BCO = /sem margem/i, f2Np = m => /perturbe/i.test(m), f2NcSimula = async (e, p) => ({ simulations: faz.includes(p.banco) ? [{ banco: p.banco }] : [], message: 'fora do ar' }), f2Escolhe = L => L[0] || null;
  ${laco}
  return { banco: of ? of.banco : '', feitos }; })();`); return f(P, inval, faz); }
let x = await roda({ banco: 'C6', idade: 51 }, true, ['FACTA']); T('invalidez 51: C6 falhou → não vai para a FACTA', x.banco === '' && !x.feitos.includes('FACTA'), x);
x = await roda({ banco: 'C6', idade: '59' }, true, ['FACTA']); T('invalidez 59 (texto): não vai', x.banco === '', x);
x = await roda({ banco: 'C6', idade: 60 }, true, ['FACTA']); T('invalidez 60: FACTA', x.banco === 'FACTA', x);
x = await roda({ banco: 'C6', idade: 51 }, true, ['C6', 'FACTA']); T('invalidez 51: C6 simulou → fica no C6', x.banco === 'C6', x);
x = await roda({ banco: 'C6', idade: 51 }, false, ['FACTA']); T('sem invalidez: C6 → FACTA como antes', x.banco === 'FACTA', x);
x = await roda({ banco: 'FACTA', idade: 70 }, false, ['QUALIBANK']); T('sem invalidez: FACTA → C6 → Quali como antes', x.banco === 'QUALIBANK' && x.feitos.join() === 'FACTA,C6,QUALIBANK', x);
T('toda chamada da f2Prox passa a idade', [...s.matchAll(/f2Prox\((?!feitos, inval, np, idade)[^\n]{0,90}/g)].every(m => /idade/.test(m[0])), 0);
console.log(`ENG2312L: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
