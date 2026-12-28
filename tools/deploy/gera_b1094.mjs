// gera a B1094: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1094.json · uso: node tools/deploy/gera_b1094.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t(String.raw`async function f2Resposta(env, P, txt, io) { { const c1091`, String.raw`/* B1094 (engenheiro 27/12, falha 4772, final 2425): o pedido de outro valor vira 'sim' ANTES de a nuvem conferir no banco (P.vsim); a cliente escreveu nesse meio-tempo, a simulação foi descartada e a nota disse que ela tinha respondido à simulação (com o valor provisório). Um "sim" ali digitaria um valor que o cliente não viu. Agora, com a conferência em andamento (até 15 min), aceite não digita e o agente é chamado com o motivo certo. B1094 = 0 desliga; contador b1094_antes */
const conf1094 = (env, P) => String((env && env.B1094) || '1') !== '0' && P.st === 'sim' && +P.vsim > 0 && Date.now() - +P.vsim < 15 * 60000;
async function gente1094(env, P, txt, io) { if (!(await f2Troca(env, P, P.st, 'gente'))) return false; try { await cntMais(env, 'b1094_antes'); } catch (e) {} await io.aviso(); const pd = +P.pPed > 0 ? 'SIMULAR PARCELA ' + brl2(+P.pPed) : 'SIMULAR VALOR ' + brl2(+P.vPed || numL2(P.lib)); await f2Gente(env, P, 'escreveu "' + String(txt).trim().slice(0, 80) + '" enquanto a nuvem ainda conferia a simulação no banco: a simulação NÃO SAIU, o cliente não viu valor nem parcela e isto NÃO é aceite. Nada foi digitado. Responda o que ele escreveu e, para a simulação sair, peça PEDIDO À NUVEM: ' + pd); return true; }
async function f2Resposta(env, P, txt, io) { { const c1091`);
t(String.raw`if (r === 'ignora') { await io.L('F2: mensagem pronta do anúncio → não é resposta'); return true; }`, String.raw`if (r === 'ignora') { await io.L('F2: mensagem pronta do anúncio → não é resposta'); return true; }
  if (/^aceite$|^quer a opção 2/.test(String(r)) && !ofR9 && conf1094(env, P)) return gente1094(env, P, txt, io);   /* B1094 */`);
t(String.raw`  if (!(await f2Troca(env, P, P.st, 'gente'))) return false;
  await io.aviso(); await f2Gente(env, P, 'respondeu à ' + f2SimTx(P) + ': ' + (ck ?`, String.raw`  if (!ck && conf1094(env, P)) return gente1094(env, P, txt, io);   /* B1094 */
  if (!(await f2Troca(env, P, P.st, 'gente'))) return false;
  await io.aviso(); await f2Gente(env, P, 'respondeu à ' + f2SimTx(P) + ': ' + (ck ?`);
fs.writeFileSync(new URL('./publicar/b1094.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); fs.writeFileSync(W, s); console.log('b1094: ' + H.length + ' trechos');
