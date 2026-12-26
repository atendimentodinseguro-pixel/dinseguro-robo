# B956 — "ANUÊNCIA DE PORTABILIDADE REALIZADA PELO CLIENTE" (FACTA) É ANUÊNCIA JÁ DADA, NÃO É PEDIDO (chat principal, 25/12/2026 22:50)
# Caso real: o banco escreveu em 24/12 "120 - AGUARDA RETORNO CIP - SF - Autorização/anuência de portabilidade realizada pelo cliente". A nuvem só
# conhecia "anuência realizada/confirmada/concedida" com as duas palavras juntas; com "de portabilidade" no meio, a confirmação virava fase de ANUÊNCIA
# pendente, e o radar pediu a confirmação no Meu INSS a quem já tinha feito (24/12 15:31 e 25/12 12:24). Em 25/12: 8 propostas de 2 clientes.
#  1. a leitura do retorno (evoFase), a conferência do radar e a do refin irmão (ANU_DADA_RE) e o funil da portabilidade reconhecem a frase;
#  2. a fase "anuência" guardada por causa dela termina na volta seguinte da evolução, sem chamar o agente.
# Nenhum texto novo ao cliente. Chave: B956 = 0 volta ao de antes. Contador: b956_fim.
# uso: python3 tools/deploy/gera_b956.py [saida.json]
import json, sys, os
CAM = 'nuvem/worker.js'; SAIDA = sys.argv[1] if len(sys.argv) > 1 else 'tools/deploy/hunks-b956.json'
s = open(CAM, encoding='utf-8').read(); P = []
V1 = r"if (/CONCEDEU\s+A\s+ANU[EÊ]NCIA|ANU[EÊ]NCIA\s+(CONCEDIDA|REALIZADA|EFETUADA|CONFIRMADA|OK)|REANALISE\s+AVERBA/i.test(s)) return null;   /* 08/12 15:00 (FACTA 77"
P.append((V1, "if (anuFeita956(s)) return null;   /* B956 */ " + V1))
V2 = "const evoFase = tx => { const s = String(tx || '');"
P.append((V2, r"""/* B956 (25/12, caso real da FACTA): 'Autorização/anuência de portabilidade realizada pelo cliente' = anuência JÁ DADA */ const ANU_FEITA956 = /(?:ANU[EÊ]NCIA|AUTORIZA[CÇ][AÃ]O)\s+D[AE]\s+PORTABILIDADE\s+(?:J[AÁ]\s+)?(?:FOI\s+)?(?:REALIZADA|CONFIRMADA|CONCEDIDA|EFETUADA)\s+PEL[OA]\s+(?:CLIENTE|BENEFICI[AÁ]RI[OA]|TITULAR|SEGURAD[OA])/i; const anuFeita956 = tx => String((((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B956) || '1') !== '0' && ANU_FEITA956.test(String(tx || '')); """ + V2))
V3 = r"const ANU_DADA_RE = /CONCEDEU\s+A\s+ANU[EÊ]NCIA|ANU[EÊ]NCIA\s+(CONCEDIDA|REALIZADA|EFETUADA|CONFIRMADA|OK)|REANALISE\s+AVERBA/i, ANU_FIM_RE"
P.append((V3, r"const ANU_DADA0 = /CONCEDEU\s+A\s+ANU[EÊ]NCIA|ANU[EÊ]NCIA\s+(CONCEDIDA|REALIZADA|EFETUADA|CONFIRMADA|OK)|REANALISE\s+AVERBA/i, ANU_DADA_RE = { test: x => ANU_DADA0.test(x) || anuFeita956(x) }   /* B956 */, ANU_FIM_RE"))
V4 = r"if (/CONFIRMADA\s+PELO\s+BENEFICI[AÁ]RIO|ANU[EÊ]NCIA\s+(CONCEDIDA|REALIZADA|EFETUADA)|CONCEDEU\s+A\s+ANU[EÊ]NCIA/i.test(s)) return 'cip';"
P.append((V4, r"if (anuFeita956(s) || /CONFIRMADA\s+PELO\s+BENEFICI[AÁ]RIO|ANU[EÊ]NCIA\s+(CONCEDIDA|REALIZADA|EFETUADA)|CONCEDEU\s+A\s+ANU[EÊ]NCIA/i.test(s)) return 'cip';"))
V5 = "const chave = (f ? f[0] : (memo717 && fAnt717 && fAnt717 !== 'outra' ? fAnt717 : 'outra')) + '|' + top.t;"
P.append((V5, "if (!f && fAnt717 === 'anuencia') { const r956 = R.find(r => anuFeita956(r.tx)); const p956 = r956 ? R.find(r => (evoFase757(env, r.tx, d) || [])[0] === 'anuencia') : null; if (r956 && !(p956 && p956.t > r956.t)) { fAnt717 = 'outra'; try { await cntMais(env, 'b956_fim'); await log(env, 'f2', 'EVOLUÇÃO ' + String(br.proposal_number || id) + ': o cliente JÁ fez a anuência da portabilidade (' + diaCnt(r956.t).split('-').reverse().slice(0, 2).join('/') + ' ' + hm2(r956.t) + ') → a fase de anuência terminou, sem cobrança (B956)'); } catch (e) {} } }   /* B956 */ " + V5))
for i, (v, n) in enumerate(P):
    c = s.count(v)
    if c != 1: print('ERRO: trecho', i + 1, 'aparece', c, 'vezes:', v[:140]); sys.exit(1)
    s = s.replace(v, n)
open(CAM, 'w', encoding='utf-8').write(s); json.dump([list(x) for x in P], open(SAIDA, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print('ok', len(P), 'trechos ·', SAIDA)
