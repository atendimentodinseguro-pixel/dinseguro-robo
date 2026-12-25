#!/usr/bin/env python3
# Gera tools/deploy/hunks-b929.json (ou publicar/b929.json com --publicar) e aplica em nuvem/worker.js
# B929 — O INSS JÁ RESPONDEU "SEM BLOQUEIO": A NUVEM NÃO COBRA MAIS O DESBLOQUEIO
#
# De onde veio: conferência da 1ª manhã da B899 (25/12/2026) e "Resolva" da Stefany (25/12 11:50).
# Caso: cliente do C6 desbloqueou o benefício e o INSS respondeu às 09:46 de 21/12 "Benefício bloqueado para empréstimo: Não";
# a troca seguiu (anuência confirmada em 22/12, aguardando o saldo) e o radar pediu o desbloqueio todos os dias até 25/12.
# Em 25/12 eram 5 propostas do C6 nessa situação (3 cobradas no dia); em 25 dias, 107 respostas "sem bloqueio".
#
# Causa: a palavra. A regra da fase procura "BLOQUEADO PARA EMPR…" e a resposta do INSS que diz NÃO tem as mesmas palavras:
# "Benefício bloqueado para empréstimo: Não" / "Tipo de bloqueio: 0 - Sem bloqueio". Lida como pedido de desbloqueio, ela
#  (1) mandava o agente pedir o desbloqueio a quem não está bloqueado;
#  (2) deixava a fase "desbloqueio" guardada: retorno neutro mantém a fase (B717) e o radar cobra todo dia até 10 dias;
#  (3) escondia o pedido seguinte: na renovação da troca, quando o saldo é pago, o benefício bloqueia de novo (B757, Stefany
#      22/12 11:48) — como a fase guardada já era "desbloqueio", o agente não era chamado outra vez.
#
# O que muda (nenhum texto novo a cliente; só deixa de cobrar quem já está liberado):
#  1. A resposta "bloqueado: Não" / "0 - Sem bloqueio" deixa de ser fase de desbloqueio.
#  2. Quando ela é o retorno MAIS NOVO que fala de bloqueio, a fase guardada "desbloqueio" termina (vira "outra"), sem chamar
#     o agente. Retorno de bloqueio mais novo que ela (AG DESBLOQ BNF, AVERBE JÁ, 266, "bloqueado: Sim", "Averbação não
#     realizada… bloqueado", ou o "EM AVERBAÇÃO" da renovação da troca, B757) → continua pedindo o desbloqueio, como hoje.
#  3. O radar (cobrança diária) confere o mesmo antes de mandar e, se o INSS já respondeu, para e corrige a fase guardada.
#  4. O aviso de troca parada (B814) não conta mais "sem bloqueio" como "DESBLOQUEIO desde…".
# Medido no registro do banco (25 dias): 52 propostas do C6 com "sem bloqueio"; em 47 foi a última palavra sobre bloqueio e
# nas outras 5 veio bloqueio de novo depois (essas continuam sendo cobradas).
#
# Chave: B929 = 0 desliga tudo. Contadores: b929_fim (fase encerrada pela evolução), b929_radar (cobrança que o radar segurou).
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

COMENT = ("/* B929 (Stefany 25/12 11:50 'Resolva'; caso real: o INSS respondeu 'bloqueado para empréstimo: Não' em 21/12 e o radar pediu o "
          "desbloqueio todos os dias até 25/12 — 5 propostas do C6 assim): a resposta do INSS que diz NÃO tem as mesmas palavras do "
          "bloqueio e virava fase 'desbloqueio'. Agora 'Benefício bloqueado para empréstimo: Não' / 'Tipo de bloqueio: 0 - Sem bloqueio' "
          "não é fase nenhuma e, sendo o retorno mais novo que fala de bloqueio, encerra a fase guardada (evolução e radar). Bloqueio "
          "mais novo que ela — inclusive o EM AVERBAÇÃO da renovação da troca (B757) — continua pedindo o desbloqueio. B929 = 0 desliga. "
          "Contadores b929_fim, b929_radar. */ ")

AJUDA = (
  "const b929On = env => String((((env || ENV892) || {}).B929) || '1') !== '0'; "
  "const LIVRE929_RE = /TIPO\\s+DE\\s+BLOQUEIO\\s*:\\s*0\\b|BLOQUEADO\\s+PARA\\s+EMPR[EÉ]STIMO\\s*:\\s*N[ÃA]O(?![A-ZÀ-Ü])/i, "
  "PRESO929_RE = /TIPO\\s+DE\\s+BLOQUEIO\\s*:\\s*[1-9]|BLOQUEADO\\s+PARA\\s+EMPR[EÉ]STIMO\\s*:\\s*SIM|BLOQUEADO\\s+OU\\s+INELEG/i; "
  "const livre929 = (env, tx) => { const s = String(tx || ''); return b929On(env) && LIVRE929_RE.test(s) && !PRESO929_RE.test(s); }; "
  "function livreTop929(env, R, d) { try { if (!b929On(env)) return null; for (const r of (R || []).filter(x => x && x.tx).slice().sort((a, b) => (+b.t || 0) - (+a.t || 0))) { if (livre929(env, r.tx)) return r; if ((evoFase757(env, r.tx, d) || [])[0] === 'desbloqueio' || /DESBLOQ|BLOQUEAD|INELEG/i.test(String(r.tx))) return null; } return null; } catch (e) { return null; } }   /* o retorno mais novo que fala de bloqueio é a resposta 'sem bloqueio'? devolve ele; senão null */ "
)

T = [
  # 1 — "bloqueado: Não" não é fase
  ["const evoFase = tx => { const s = String(tx || ''); if (EVO_NEUTRO714.test(s)) return null;",
   COMENT + AJUDA + "const evoFase = tx => { const s = String(tx || ''); if (EVO_NEUTRO714.test(s) || livre929(null, s)) return null;"],
  # 2 — evolução: bloqueio velho (do mesmo minuto) não vale por cima da resposta
  ["const f = evoTbm892(env, f0892, top, R) || f0892;",
   "const l929 = livreTop929(env, R, d); const f = l929 && (f0892 || [])[0] === 'desbloqueio' ? null : (evoTbm892(env, f0892, top, R) || f0892);"],
  # 3 — evolução: a fase guardada termina
  ["const chave = (f ? f[0] : (memo717 && fAnt717 && fAnt717 !== 'outra' ? fAnt717 : 'outra')) + '|' + top.t;",
   "if (!f && l929 && fAnt717 === 'desbloqueio') { fAnt717 = 'outra'; try { await cntMais(env, 'b929_fim'); await log(env, 'f2', 'EVOLUÇÃO ' + String(br.proposal_number || id) + ': o INSS respondeu SEM BLOQUEIO (' + diaCnt(l929.t).split('-').reverse().slice(0, 2).join('/') + ' ' + hm2(l929.t) + ') → a fase de desbloqueio terminou, sem cobrança (B929)'); } catch (e) {} }   /* B929 */ const chave = (f ? f[0] : (memo717 && fAnt717 && fAnt717 !== 'outra' ? fAnt717 : 'outra')) + '|' + top.t;"],
  # 4 — radar: confere antes de cobrar
  ["if (!sit9 && fase === 'desbloqueio' && String(env.DESB_WA_ESTRITO || '1') !== '0') sit9 = desbWaPode757(",
   "if (!sit9 && fase === 'desbloqueio') { const l929 = livreTop929(env, R9, p); if (l929) { sit9 = 'o INSS já respondeu SEM BLOQUEIO em ' + diaCnt(l929.t).split('-').reverse().slice(0, 2).join('/') + ' às ' + hm2(l929.t) + ' → não cobra mais o desbloqueio (B929)'; try { await kp('evo_' + p.id, 'outra|' + l929.t, 20 * 864e5); await cntMais(env, 'b929_radar'); } catch (e) {} } }   /* B929 */ if (!sit9 && fase === 'desbloqueio' && String(env.DESB_WA_ESTRITO || '1') !== '0') sit9 = desbWaPode757("],
  # 5 — troca parada (B814): "sem bloqueio" não é bloqueio
  ["const fase = B814_DESB.test(top.tx) ? 'desbloqueio' :",
   "const fase = B814_DESB.test(top.tx) && !livre929(null, top.tx) ? 'desbloqueio' :"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'livreTop929' not in s, 'o worker já tem a B929 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b929.json' if '--publicar' in sys.argv else 'hunks-b929.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
