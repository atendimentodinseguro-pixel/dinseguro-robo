#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1205.json (--json --publicar) e aplica em nuvem/worker.js
# B1205 — "ATÉ AMANHÃ" NÃO É "VOU ASSINAR DEPOIS"
#
# De onde veio (plantão de 29/12 8h, falha 5345, final 2180): o cliente perguntou se o dinheiro saía "Até amanhã" / "Consegue"; a nuvem mandou "me diz um
# horário" e, 8 segundos depois, "fica combinado" para as 9h.
#
# O que faz: "até amanhã" sozinho é prazo ou despedida, não adiamento, a não ser que a fala diga que ele vai assinar ou fazer. E, depois do "me diz um
# horário", fala sem hora, sem palavra de adiar e que não é um simples "ok" segue o atendimento normal. B1205 = 0 desliga. Contador: b1205_ate.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("async function f2DepoisResposta(env, P, txt, o) { const ag = Date.now(); const u = String(txt || '').toLowerCase(); const C = P.comb || {}; const esperaHora = !!(C.pediu && !C.t && ag - C.pediu < 6 * 3600000);",
  "/* B1205 (plantão 29/12, falha 5345, final 2180): o cliente perguntou se o dinheiro saía 'Até amanhã' / 'Consegue' e a nuvem mandou 'me diz um horário' e, 8 s depois, 'fica combinado' para as 9h. (1) 'até amanhã' sozinho é prazo ou despedida, não adiamento, a não ser que a fala diga que ele vai assinar/fazer; (2) depois do 'me diz um horário', fala sem hora, sem palavra de adiar e que não é um simples ok/sim segue o atendimento normal, em vez de virar 9h. B1205 = 0 desliga; contador b1205_ate */\nconst ATE1205 = /(?<![\\wÀ-ÿ])at[ée] amanh[ãa](?![\\wÀ-ÿ])/gi, FAZ1205 = /assin|fa[çc]o|fazer|fa[çc]a|conclu|termin|finaliz|resolv|\\d\\s*(h|hs|horas)(?![\\wÀ-ÿ])/i, OK1205 = /^[\\s\\W]*((ok|okay|sim|t[áa]( bom| certo)?|est[áa] bom|beleza|blz|certo|combinado|pode ser|fechado|qualquer (hora|hor[áa]rio)|tanto faz|obrigad[oa]|valeu)[\\s\\W]*)*$/i;\nasync function f2DepoisResposta(env, P, txt, o) { const ag = Date.now(); const u = String(txt || '').toLowerCase(); const C = P.comb || {}; const esperaHora = !!(C.pediu && !C.t && ag - C.pediu < 6 * 3600000);\n  if (String((env && env.B1205) || '1') !== '0') { const u91 = FAZ1205.test(u) ? u : u.replace(ATE1205, ' '); if (!F2_DEPOIS.test(u91) && (esperaHora ? !f2HoraDita(u91, ag).certo && !OK1205.test(u91) : F2_DEPOIS.test(u))) { try { await cntMais(env, 'b1205_ate'); } catch (e) {} return false; } }")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1205_ate' not in s, 'o worker já tem a B1205: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1205.json' if '--publicar' in sys.argv else 'hunks-b1205.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
