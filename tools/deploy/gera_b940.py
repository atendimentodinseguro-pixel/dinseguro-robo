#!/usr/bin/env python3
# Gera tools/deploy/publicar/b940.json (ou outro destino em argv[1]) e aplica no nuvem/worker.js.
# B940 (25/12, chat principal) — três acertos na cobrança do desbloqueio e da anuência, vistos ao conferir a B934:
#  1. QUALI: "Anuência da Portabilidade - Benefício bloqueado pelo beneficiário" é fase de DESBLOQUEIO (regra do arquivo 13: primeiro o
#     desbloqueio, depois a anuência). A palavra "anuência" vinha antes na lista de fases, então a nuvem pedia a confirmação no Meu INSS
#     quando o pedido ainda nem existia (caso de 24/12: 2 pedidos errados à mesma cliente, 11:20 e 18:37). Único retorno com as duas
#     palavras em toda a linha do tempo: 12 vezes, 7 propostas.
#  2. A fase guardada errada é corrigida sem chamar o agente de novo (o retorno é o mesmo, só a leitura mudou).
#  3. O radar roda de 15 em 15 min; se o New Corban estava em pausa por "limite de requisições" na hora de ler a lista, a volta inteira
#     se perdia. Agora ele tenta de novo em 3 min (e em 4 min quando o limite corta a volta no meio).
#  Chave B940 = 0 desliga. Nenhum texto novo a cliente.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
arq = raiz / 'nuvem' / 'worker.js'
s = arq.read_text(encoding='utf-8')
P = []

# ---- 1. a fase do Quali ----
V1 = "/* 08/12 15:00 (FACTA 77 'Cliente concedeu a anuência ao contrato'): anuência JÁ DADA não é pedido de anuência */ for (const f of EVO_FASES) if (f[1].test(s) && !(f[0] === 'aprovado'"
N1 = ("/* 08/12 15:00 (FACTA 77 'Cliente concedeu a anuência ao contrato'): anuência JÁ DADA não é pedido de anuência */"
      " if (/ANU[EÊ]NCIA/i.test(s) && /BENEF[IÍ]CIO\\s+BLOQUEADO/i.test(s) && String((((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B940) || '1') !== '0') return EVO_FASES.find(f => f[0] === 'desbloqueio') || null;   /* B940: Quali 'Anuência da Portabilidade - Benefício bloqueado pelo beneficiário' = primeiro o DESBLOQUEIO, depois a anuência (arquivo 13); a palavra anuência vinha antes na lista e a nuvem pedia a confirmação no Meu INSS sem o pedido existir */"
      " for (const f of EVO_FASES) if (f[1].test(s) && !(f[0] === 'aprovado'")
P.append((V1, N1))

# ---- 2. fase guardada errada: corrige sem chamar o agente ----
V2 = "if (ant === chave && !anuNova) return 0; await kp(kE, chave, 20 * 86400000); if (!f) {"
N2 = ("if (ant === chave && !anuNova) return 0; await kp(kE, chave, 20 * 86400000);"
      " if (f && f[0] === 'desbloqueio' && ant === 'anuencia|' + top.t && /ANU[EÊ]NCIA/i.test(String(top.tx || ''))) { try { await cntMais(env, 'b940_cura'); await log(env, 'f2', 'EVOLUÇÃO ' + String(br.proposal_number || id) + ': B940 a fase guardada \"anuência\" era o retorno de benefício bloqueado → corrigida para desbloqueio, sem chamar o agente (o retorno é o mesmo)'); } catch (e) {} return 0; }   /* B940 */"
      " if (!f) {")
P.append((V2, N2))

# ---- 3. a volta do radar não se perde com o New Corban em pausa ----
V3 = "await corte876(env, 'radar do desbloqueio/anuência', cur, pg);   /* B876 */ } catch (e) { return 0; }"
N3 = ("await corte876(env, 'radar do desbloqueio/anuência', cur, pg);   /* B876 */ } catch (e) {"
      " if (String(env.B940 || '1') !== '0' && /429|Limite|Too Many/i.test([e && e.status, e && e.message].join(' '))) { await kp('anuwa_t', ag - 12 * 60000, 864e5); try { await cntMais(env, 'b940_volta'); } catch (e9) {} }   /* B940: New Corban em pausa por limite na leitura da lista → a volta inteira se perdia; tenta de novo em 3 min */"
      " return 0; }")
P.append((V3, N3))
V4 = "if (/429|Limite|Too Many/i.test(er819)) nc819 = max819;"
N4 = "if (/429|Limite|Too Many/i.test(er819)) { nc819 = max819; if (String(env.B940 || '1') !== '0') await kp('anuwa_t', ag - 11 * 60000, 864e5); }   /* B940: volta cortada no meio → a próxima vem em 4 min */"
P.append((V4, N4))

if "/* B940: Quali" in s:
    print('worker.js já tem a B940: só gero o arquivo de trechos')
else:
    for i, (v, n) in enumerate(P, 1):
        c = s.count(v)
        assert c == 1, f'trecho {i}: aparece {c} vez(es)'
        s = s.replace(v, n)
    arq.write_text(s, encoding='utf-8')
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else raiz / 'tools' / 'deploy' / 'publicar' / 'b940.json'
out.write_text(json.dumps([[v, n] for v, n in P], ensure_ascii=False, indent=0), encoding='utf-8')
print('ok', len(P), 'trechos ·', out)
