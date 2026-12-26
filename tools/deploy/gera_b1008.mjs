// gera a B1008: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1008.json · uso: node tools/deploy/gera_b1008.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t("function f2SimTx(P) {", `/* B1008 (engenheiro 26/12, falha 4516, final 1460; já visto no 5955 em 26/12 05:43): sem empréstimo novo, a nota dizia 'simulação R$ 0,00 (FACTA, 108x de R$ 0,00) enviada' quando o que saiu foi a oferta de troca/renovação. Agora a nota diz a oferta que saiu. Só texto interno; nada muda na mensagem do cliente. B1008 = 0 desliga */
function f2NotaSim(env, P) { const z = /^[0.,\\s]*$/.test(String((P && P.lib) || '')); const I = z && String((env && env.B1008) || '1') !== '0' ? ((P.oferta && P.oferta.itens) || []).filter(y => y && y.tipo !== 'margem') : []; if (!I.length) return 'simulação R$ ' + P.lib + ' (' + (P.banco || 'FACTA') + ', ' + (P.prazo || 108) + 'x de R$ ' + P.parc + ')'; return 'oferta sem empréstimo novo (' + I.map(y => String(y.tipo || 'troca') + (y.valor != null && y.valor !== '' ? ' R$ ' + (typeof y.valor === 'number' ? brl2(y.valor) : y.valor) : '')).join(' · ') + ')'; }
function f2SimTx(P) {`);
t("e4 = await nvNota(env, P, 'simulação R$ ' + P.lib + ' (' + (P.banco || 'FACTA') + ', ' + (P.prazo || 108) + 'x de R$ ' + P.parc + ') enviada", "e4 = await nvNota(env, P, f2NotaSim(env, P) + ' enviada");
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1008.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(H.length + ' trechos');
