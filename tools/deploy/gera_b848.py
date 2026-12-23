#!/usr/bin/env python3
# Gera tools/deploy/publicar/b848.json e aplica em nuvem/worker.js
# B848 — A NUVEM VÊ A ASSINATURA DO C6 PELA ESTEIRA (Stefany 23/12 19:42 "resolva tudo", sobre o que ficou sem fazer da B847).
# O DEFEITO: a nuvem só sabia que o cliente assinou quando o New Corban tirava a proposta de "aguardando assinatura". No C6
# o New Corban muitas vezes NÃO faz isso (em 23/12 19:44 havia 3 pedidos do C6 assinados, um deles desde a véspera, que a
# nuvem ainda tratava como "aguardando assinatura"). Consequências: o pedido não passa para "assinou" (etiqueta, card, fase
# final com o agente, evento da Meta), os toques do link podem ir a quem já assinou, e as travas "já foi assinada" (outro
# valor, segundo banco, carência, link de 2ª proposta) deixam passar.
# COMO FICA (chave B848; 0 volta ao que era):
#  1. f2Assinou: New Corban em "aguardando assinatura" + esteira do Autorizador mostrando a proposta assinada (formalização
#     CONCLUÍDO / AGUARDANDO ENVIO DOC., situação AND ou INT) → vale como assinada. Proposta cancelada/reprovada no New
#     Corban não entra.
#  2. f2AssReal (a trava de antes de trocar banco, valor, carência, redigitar e mandar link de 2ª proposta): idem, e também
#     quando o New Corban não responde.
#  3. A nota e o diário dizem de onde veio a assinatura. Nenhuma mensagem nova ao cliente: é a mesma passagem para
#     "assinou" de sempre.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B848 ASSINATURA DO C6 PELA ESTEIRA (Stefany 23/12 19:42 'resolva tudo'): o New Corban muitas vezes deixa a proposta do C6 em 'aguardando assinatura' depois de assinada (3 pedidos assim em 23/12 19:44, um desde a véspera). A esteira do Autorizador, que o robô lê e grava na linha do tempo, mostra a assinatura (c6AssLt, da B578). Agora a nuvem usa a esteira em f2Assinou (vigia, toques, zelador, aumento) e em f2AssReal (trava de antes de trocar banco, valor, carência, redigitar ou mandar o link de uma 2ª proposta). Nenhuma mensagem nova ao cliente. B848 = 0 volta ao que era. */\n"
  "const b848On = env => String((env && env.B848) || '1') !== '0';\n"
  "async function f2AssEst848(env, nums) { try { if (!b848On(env)) return null; const ns = [].concat(nums || []).map(String).filter(Boolean); if (!ns.length) return null; const S = await c6AssLt(env, ns); return S.length ? { num: String(S[0]), desc: 'sem marca ainda — assinada na ESTEIRA do C6', est: 1 } : null; } catch (e) { return null; } }\n"
  "const f2AssFonte848 = ja => (ja && ja.est) ? 'esteira do C6' : 'New Corban: ' + String((ja && ja.desc) || '');\n"
)

T = [
  # 0) ajudantes + f2Assinou
  ["async function f2Assinou(env, P) { try {",
   AJUDA + "async function f2Assinou(env, P) { try {"],
  ["return a.stage === 'awaiting_formalization' ? '' : String(a.stage || 'mudou'); } catch (e) { return 'erro'; } }",
   "if (a.stage === 'awaiting_formalization') { const br848 = a.bank_reference || {}; if (!(a.dates || {}).cancellation_date && !/REPROVAD|CANCELAD|RECUSAD|FORA\\s+DA\\s+POL[ÍI]TICA/i.test(String(br848.bank_status_description || br848.bank_status || '')) && await f2AssEst848(env, [String(P.proposta || '')])) { try { Object.defineProperty(P, '__e848', { value: 1, enumerable: false, configurable: true, writable: true }); } catch (e) {} return 'in_progress'; } return ''; }   /* B848: assinada na esteira do C6 com o New Corban ainda em 'aguardando assinatura' */ return String(a.stage || 'mudou'); } catch (e) { return 'erro'; } }"],
  # 1) a trava "já foi assinada"
  ["if (!r.ok) return null; const j = await r.json(); return f2AssDe((j && j.data) || [], ns); } catch (e) { return null; } }",
   "if (!r.ok) return await f2AssEst848(env, ns); const j = await r.json(); return f2AssDe((j && j.data) || [], ns) || await f2AssEst848(env, ns); } catch (e) { return null; } }   /* B848: a esteira do C6 também vale, inclusive quando o New Corban não responde */"],
  # 2) nota e diário dizem de onde veio
  [" saiu de \"esperando assinatura\" no New Corban. Card em Assinou e etiqueta 01 D.",
   "' + (P.__e848 ? ' está ASSINADA na esteira do C6 (o New Corban ainda mostra \"esperando assinatura\"; B848)' : ' saiu de \"esperando assinatura\" no New Corban') + '. Card em Assinou e etiqueta 01 D."],
  ["await f2Log(env, P, 'ASSINOU (' + as + ') · etiqueta 01 D ' + et + ' · card ' + cd + ' · agente chamado'); return 1; }",
   "if (P.__e848) { try { await cntMais(env, 'b848_esteira'); } catch (e) {} } await f2Log(env, P, 'ASSINOU (' + as + (P.__e848 ? ', vista na esteira do C6 — B848' : '') + ') · etiqueta 01 D ' + et + ' · card ' + cd + ' · agente chamado'); return 1; }"],
  # 3) textos da B847 dizem a fonte certa
  ["' JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — ajuste só na tela do banco; não redigitei' + (d.conta ? await contaMao847(env, P, d.conta, String(ja.num), 'New Corban: ' + ja.desc) : '');",
   "' JÁ FOI ASSINADA (' + f2AssFonte848(ja) + ') — ajuste só na tela do banco; não redigitei' + (d.conta ? await contaMao847(env, P, d.conta, String(ja.num), f2AssFonte848(ja)) : '');"],
  ["' da troca JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei' + await contaMao847(env, P, conta, String(ja.num), 'New Corban: ' + ja.desc, bco847(ja.num), { todas: nums });",
   "' da troca JÁ FOI ASSINADA (' + f2AssFonte848(ja) + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei' + await contaMao847(env, P, conta, String(ja.num), f2AssFonte848(ja), bco847(ja.num), { todas: nums });"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b848.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
