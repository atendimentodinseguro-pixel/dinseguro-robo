# B1302: gera tools/deploy/publicar/b1302.json e aplica em nuvem/worker.js
import json
C = r"""/* B1302 (engenheiro 30/12, falha 5635, final 2427): o agente escreveu "⛔ NUVEM: não digitar por falta de resposta, nem depois dos 30 minutos; só com a escolha clara dela" e pediu SIMULAR VALOR; 30 min depois a nuvem digitou as 7 opções da OFERTA COMPLETA (B769). Dois furos na B950: a digitação da oferta completa aos 30 min não lia as notas, e a ordem escrita ANTES da simulação não contava (o próprio pedido de simular vem na mesma nota). Agora, antes de digitar por silêncio: (a) nota do agente das últimas 24 h que proíbe digitar por falta de resposta segura, mesmo escrita antes da simulação; (b) na oferta completa, qualquer "não digitar" escrito depois da simulação segura. Pedido de digitar mais novo libera. O aceite do cliente segue como antes. Leitura que falha = como antes. B1302 = 0 desliga; contador b1302_sil */
const SIL1302 = /falta\s+de\s+(?:resposta|retorno)|sem\s+(?:a\s+)?resposta|sil[êe]ncio|\b(?:15|30|trinta)\s*min/i;
async function sil1302(env, P, cesta) { try { if (String((env && env.B1302) || '1') === '0' || !b950On(env) || !/^[0-9a-f]{24}$/.test(String(P.conv || ''))) return null; const de = Date.now() - 24 * 3600000, T = m => Date.parse(m && m.createdAt) || 0, ms = await f2ConvZapPag(env, String(P.conv), de); if (!ms) return null;
  for (const m of ms.filter(x => x && !x.isRemoved && x.autor === 'comentario' && T(x) > de).sort((a, b) => T(b) - T(a))) { const tx = f2TxtMsg(m); if (/^\s*☁/.test(tx)) continue; const dep = T(m) > (+P.tSim || 0); const o = ordensTx950(tx).find(y => y.acao === 'dig' && (cesta || !y.alvo || y.alvo.includes('margem')) && (SIL1302.test(y.tx) || (dep && (cesta || y.cond)))); if (o) return { t: T(m), tx: o.tx }; if (/^(?:DIGITAR|OFERTA|TROCA|RENOVA)/i.test(agPedido(tx, env))) return null; } } catch (e) {} return null; }
async function para1302(env, P, o, que) { if (!(await f2Troca(env, P, 'sim', 'gente'))) return; try { await cntMais(env, 'b1302_sil'); } catch (e) {} await f2Log(env, P, 'B1302: 30 min sem resposta ' + que + ', mas a nota do agente das ' + hm2(o.t) + ' manda não digitar ("' + o.tx.slice(0, 70) + '") → NÃO digitei'); await f2Gente(env, P, '30 minutos sem resposta ' + que + ': a nuvem ia digitar, mas a sua nota das ' + hm2(o.t) + ' manda: "' + o.tx + '". NÃO digitei nada e não escrevi ao cliente. Siga o combinado da sua nota; se não há nada a fazer agora, não escreva de novo. Para a nuvem digitar, só com o SIM do cliente: OFERTA <números> ou DIGITAR'); }
"""
H = []
a = "async function f2Trinta(env, P) {"
H.append([a, C + a])
a = "const io8 = { manda: async t => { const r = await zrEnvia(env, P.sid, P.fEnvio, t); return !!(r && r.ok); }, L: async () => {}, folga: 40000 }; const ns9b = P.oferta.itens.map(y => y.n);"
H.append([a, "{ const o1302 = typeof sil1302 === 'function' ? await sil1302(env, P, 1) : null; if (o1302) { await para1302(env, P, o1302, 'à OFERTA COMPLETA'); return 1; } }   /* B1302 */ " + a])
a = "  if (!(await f2Troca(env, P, 'sim', 'digitando'))) return 1;\n  await f2Segue(env, P, '30min'); return 1; }"
H.append([a, "  { const o1302 = typeof sil1302 === 'function' ? await sil1302(env, P, 0) : null; if (o1302) { await para1302(env, P, o1302, 'à simulação de R$ ' + P.lib); return 1; } }   /* B1302 */\n" + a])
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1302' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1302.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
