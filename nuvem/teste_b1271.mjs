// Teste SEM ENVIO da B1271 (engenheiro 29/12, falhas 5774 e 5783): a nota do pedido passado ao Chrome diz o prazo que a nuvem espera de verdade. Dados inventados.
// uso: node --no-warnings nuvem/teste_b1271.mjs  (W8SRC=outra cópia)
import fs from 'node:fs'; const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const a = src.indexOf('const espera1271 ='), i = src.indexOf('async function f2Repassa('), f = src.indexOf('Não responder por cima.', i); if (i < 0 || f < 0) throw new Error('sem f2Repassa');
const fim = src.indexOf('catch (e) {}', f), corpo = (a > 0 ? src.slice(a, i) : '') + src.slice(i, fim) + 'catch (e) {} }';
const vai = async (P, env = {}) => { const N = [], nada = async () => ''; const alvo = new Proxy({ nvNota: async (e, p, t) => { N.push(t); } }, { has: (o, k) => typeof k === 'string' && !(k in globalThis), get: (o, k) => k === Symbol.unscopables ? undefined : o[k] || nada });
  const g = new Function('__a', 'with (__a) { ' + corpo + '; return f2Repassa; }')(alvo); await g(env, Object.assign({ fone: '5511900000000', lib: '1.120,00', parc: '25,20', prazo: 108, banco: 'C6', ficha: { x: 1 } }, P), 'aceite', 'teste'); return (N.join('|').match(/em (\d+) min/) || [])[1]; };
let r = await vai({ tent: ['DAYCOVAL', 'C6'] }); T('Daycoval na frente, reserva no C6: 20 min', r === '20', r);
r = await vai({ tent: [], banco: 'DAYCOVAL' }); T('pedido do Daycoval: 20 min', r === '20', r);
r = await vai({ tent: ['C6'] }); T('sem Daycoval: 10 min', r === '10', r);
r = await vai({ tent: ['DAYCOVAL', 'C6'] }, { B765_MIN: '30' }); T('segue o B765_MIN', r === '30', r);
r = await vai({ tent: ['C6'] }, { F2_ESPERA_MIN: '7' }); T('segue o F2_ESPERA_MIN', r === '7', r);
r = await vai({ tent: ['DAYCOVAL', 'C6'] }, { B1271: '0' }); T('B1271 = 0: texto antigo', r === '10', r);
r = await vai({ tent: ['DAYCOVAL', 'C6'] }, { B765: '0' }); T('B765 desligada: 10 min', r === '10', r);
console.log('teste_b1271: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
