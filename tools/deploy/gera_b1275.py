# B1275: gera tools/deploy/publicar/b1275.json e aplica em nuvem/worker.js
import json
A = "  if (C.st === 'fim' && !clt782Ofe(C) && tx && !cortesia(tx) && String(env.B782 || '1') !== '0') return clt782Fim(env, C);"
N = r"""  /* B1275 (engenheiro 29/12, falhas 5793 e 5803, final 4932; estende a B975 e a B1105): o C6 não decidiu até o fim do prazo da selfie (B915), o caso foi para o agente SEM oferta, o agente ofereceu o FGTS, o cliente respondeu "FGTS" e a nuvem não seguiu. Agora: 'FGTS' ou 'sim' logo depois da oferta de FGTS do agente → passo a passo; o agente já mandou o passo a passo e o cliente diz que autorizou → consulta do FGTS. Com oferta aberta, ou conversa que não abre = como antes. B1275 = 0 desliga; contador b1275_fgts */
  if (C.st === 'agente' && !C.dig && !C.oferta && !C.bm && tx && String(env.B1275 || '1') !== '0') {
    const p73 = await ag1105(env, C);
    if (p73 === 'aut') { if (/\bfgts\b|autoriz|pronto|\bfiz\b|feito|conclu|consegui|confirmei/i.test(tx) && !/\bn[ãa]o\b|selfie/i.test(tx)) { try { await cntMais(env, 'b1275_fgts'); } catch (e) {} await aut1105(env, C); return true; } }
    else if (await fgts975(env, C, tx)) { try { await cntMais(env, 'b1275_fgts'); } catch (e) {} C.inss = 0; await cltFgtsPasso(env, C); return true; }
  }
"""
H = [[A, N + A]]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert s.count(A) == 1 and 'B1275' not in s
open(p, 'w', encoding='utf8', newline='').write(s.replace(A, N + A))
json.dump(H, open('tools/deploy/publicar/b1275.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
