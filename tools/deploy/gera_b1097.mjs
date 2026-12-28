// gera a B1097: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1097.json · uso: node tools/deploy/gera_b1097.mjs
// B1097 (Stefany 27/12/2026 21:51 "sim"): a proposta que a nuvem digita sozinha aos 30 minutos sem resposta do cliente não leva mais a Compra de R$ 1 da proposta digitada de R$ 10 mil ou mais (B1080).
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };

// 1) a regra e a chave de desligar
t(`const b1080On = env => String((env && env.B1080) || '1') !== '0';`, `/* B1097 (Stefany 27/12/2026 21:51 "sim" à pergunta "Posso publicar na nuvem estas duas correções, uma de cada vez, com teste e chave de desligar: (1) tirar a proposta dos 30 minutos da Compra de R$ 1 da digitada; (2) o aceite de aumento só contar como tem outra modalidade quando a outra proposta ainda vale"): a proposta que a nuvem digita sozinha aos 30 minutos sem resposta do cliente (pedido com tipo '30min') NÃO leva mais a Compra de R$ 1 da proposta digitada de R$ 10 mil ou mais (B1080). Motivo, medido em 27/12: de 47 links dessas propostas, 2 foram assinados; com o aceite do cliente, 25 de 60. A proposta REFEITA depois de o banco cancelar uma dos 30 minutos (mesma simulação) também fica de fora. Se o cliente aceitar depois e o pedido virar 'aceite', a Compra sai como antes. Anota 1 vez por pedido: kv fora1097:<telefone>, contador b1097_30min_fora e a linha "B1097: proposta de R$ … digitada aos 30 minutos". B1097 = 0 volta ao que a B1080 fazia. */
const b1097On = env => String((env && env.B1097) || '1') !== '0';
const b1080On = env => String((env && env.B1080) || '1') !== '0';`);

// 2) o candidato leva a hora da simulação do pedido (para reconhecer a proposta refeita de uma dos 30 minutos)
t(`return { t: tD > 0 ? tD : tK, v: lib, tipo: String(P.tipo || '') }; } catch (e) { return null; } }`, `return { t: tD > 0 ? tD : tK, v: lib, tipo: String(P.tipo || ''), ts: +P.tSim || 0 }; } catch (e) { return null; } }`);
t(`C.set(f, { t: d.t, v: d.v, tipo: d.tipo, fone: a.fone, ta: a.t });`, `C.set(f, { t: d.t, v: d.v, tipo: d.tipo, ts: d.ts, fone: a.fone, ta: a.t });`);

// 3) o contador desta volta
t(`{ fone: String(r.fone), t: +r.t || 0 }); if (!AN.size) return 0;`, `{ fone: String(r.fone), t: +r.t || 0 }); if (!AN.size) return 0; let fora97 = 0;   /* B1097 */`);

// 4) na conferência: a dos 30 minutos fica de fora (antes do limite por volta, para não gastar a vez das outras) e é anotada 1 vez
t(`if (M && +M.ta === +x.ta) continue; if (env9 >= max || vis >= 2 * max) { falta++; continue; } vis++;
    let r = ''; try { const fo = String(x.fone).replace(/\\D/g, ''); if ((await kvGet1438(env, 'capi_simulacao10k_' + fo))`, `if (M && +M.ta === +x.ta) continue;
    if (b1097On(env)) { let F9 = null; try { F9 = JSON.parse((await kvL('fora1097:' + f)) || 'null'); } catch (e) { F9 = null; } const mesmo97 = !!(F9 && +F9.ts === +x.ts); if (x.tipo === '30min' || (x.tipo === 'refeito' && mesmo97 && +x.ts > 0)) { fora97++; if (!mesmo97) { let ja97 = false; try { const fo9 = String(x.fone).replace(/\\D/g, ''); ja97 = !!((await kvGet1438(env, 'capi_simulacao10k_' + fo9)) || (await kvGet1438(env, 'capi_simulacao10k_' + campAlt(fo9)))); } catch (e) {} await kvP('fora1097:' + f, JSON.stringify({ ts: +x.ts || 0, td: x.t, v: Math.round(x.v), t: ag, ja: ja97 ? 1 : 0 }), 30 * 864e5); if (!ja97) { try { await cntMais(env, 'b1097_30min_fora'); } catch (e) {} await log(env, 'anuncio', String(x.fone).slice(-4) + ' B1097: proposta de R$ ' + brl2(x.v) + ' digitada aos 30 minutos sem resposta do cliente → fica sem a Compra de R$ 1 da digitada (B1080)'); } } continue; } }   /* B1097: quem já tinha a Compra da simulação (antes da B1080) fica de fora sem contar */
    if (env9 >= max || vis >= 2 * max) { falta++; continue; } vis++;
    let r = ''; try { const fo = String(x.fone).replace(/\\D/g, ''); if ((await kvGet1438(env, 'capi_simulacao10k_' + fo))`);

// 5) o resumo da volta diz quantas ficaram de fora
t(`+ (falta ? ' · ' + falta + ' para a próxima volta' : ''));
  if (refaz && !falta) { try { await env.DB.prepare("DELETE FROM kv WHERE k = 'capi_dig_refaz'").run(); }`, `+ (falta ? ' · ' + falta + ' para a próxima volta' : '') + (fora97 ? ' · ' + fora97 + ' dos 30 minutos sem resposta, de fora (B1097)' : ''));
  if (refaz && !falta) { try { await env.DB.prepare("DELETE FROM kv WHERE k = 'capi_dig_refaz'").run(); }`);

fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1097.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(H.length + ' trechos');
