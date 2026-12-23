#!/usr/bin/env python3
# Gera tools/deploy/publicar/b836.json e aplica em nuvem/worker.js
# B836 (Stefany 23/12 15:40, olhando uma conversa que ganhou a etiqueta "Meta Compra" sem a "Meta Lead":
# "etiqueta de compra e lead tem que vir junto").
# ANTES: o Lead só saía pelo caminho da simulação do empréstimo novo (cliente com margem). Quem aceitava portabilidade,
# refin, aumento, CLT ou FGTS sem ter passado por ele ganhava a Compra (B834) e ficava SEM o Lead: a Meta recebia a
# Compra de um contato que ela nunca viu virar Lead, e a conversa mostrava só "Meta Compra".
# AGORA:
#  1) TODA Compra (aceite, assinatura ou pago) confere antes se aquele telefone já tem Lead (com e sem o 9). Não tem →
#     manda o Lead primeiro (sem valor, como sempre; hora = 1 minuto antes da Compra) e só depois a Compra. A etiqueta
#     "Meta Lead" entra junto, antes da "Meta Compra". O Lead não saiu (a Meta recusou) → a Compra segue e o registro diz.
#     Vale também quando a Compra já tinha sido enviada antes: a conferência completa o Lead que faltou.
#  2) REENVIO: o kv capi_aceite_refaz = {"dias":N,"lead":1} passa de novo pelos aceites já marcados (B834) só para
#     completar o Lead de quem ficou sem — não manda Compra repetida (a marca "já enviado" continua valendo).
# Chave: B836 = 0 volta ao de antes (Compra sem conferir o Lead). Contador b836_lead.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

T = [
  # 1) a chave e a conferência do Lead antes de qualquer Compra
  ["async function capiEnvia(env, fone, tipo, valor, vEv, o834) { const nm4 = String(fone || '').slice(-4);",
   "const b836On = env => String((env && env.B836) || '1') !== '0';   /* B836 (Stefany 23/12 15:40 'etiqueta de compra e lead tem que vir junto'): toda Compra confere antes se o telefone já tem Lead; não tem → o Lead sai primeiro. B836 = 0 volta ao de antes */\nasync function capiEnvia(env, fone, tipo, valor, vEv, o834) { const nm4 = String(fone || '').slice(-4);"],
  ["const waba = CAPI_WABA[A.sid] || String(env.META_WABA || ''); if (!waba) return 'sem WABA do número';",
   "const waba = CAPI_WABA[A.sid] || String(env.META_WABA || ''); if (!waba) return 'sem WABA do número';"
   " if (tipo !== 'lead' && b836On(env)) { try { const fL = String(fone || '').replace(/\\D/g, ''); if (!(await kvGet1438(env, 'capi_lead_' + fL)) && !(await kvGet1438(env, 'capi_lead_' + campAlt(fL)))) { const tL = (o834 && +o834.tEv > 0 ? +o834.tEv : Date.now()) - 60000; const rL = await capiEnvia(env, fone, 'lead', valor, 0, { tEv: tL, rot: 'B836 Lead junto da Compra' }); if (rL === 'ok') { try { await cntMais(env, 'b836_lead'); } catch (e) {} } else if (rL !== 'já enviado') await log(env, 'anuncio', nm4 + ' B836: o Lead que faltava antes da Compra não saiu (' + String(rL).slice(0, 60) + ') — a Compra segue'); } } catch (e) {} }   /* B836 */"],
  # 2) reenvio só para completar o Lead: passa de novo pelos aceites já marcados, uma vez cada
  ["if (M && +M.ta === +x.ta) continue;",
   "if (M && +M.ta === +x.ta && !(refaz && refaz.lead && b836On(env) && !M.l836)) continue;   /* B836: no reenvio com \"lead\":1 o aceite já marcado é visto mais uma vez, só para completar o Lead */"],
  ["await kvP('ace834:' + f, JSON.stringify({ r: String(r).slice(0, 40), t: ag, ta: x.ta, p: x.prod, ta9: x.t }), 9 * 864e5);",
   "await kvP('ace834:' + f, JSON.stringify(Object.assign({ r: String(M && +M.ta === +x.ta && r === 'já enviado' && M.r ? M.r : r).slice(0, 40), t: ag, ta: x.ta, p: x.prod, ta9: x.t }, refaz && refaz.lead ? { l836: 1 } : {})), 9 * 864e5);"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b836.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
