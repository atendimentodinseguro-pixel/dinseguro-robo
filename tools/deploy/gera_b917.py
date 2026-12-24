#!/usr/bin/env python3
# Gera o arquivo de trechos da B917 e aplica em nuvem/worker.js
# B917 (engenheiro da nuvem 24/12, falha 4122, final 3589): o cliente recusou 3 vezes e o agente ENCERROU o caso (05:55 e 08:06);
#   mesmo assim saíram o 1º toque (08:02) e o último toque (18:23) da simulação, o cliente perguntou "Qual simulação", a oferta
#   voltou e, 30 min sem resposta depois, a nuvem digitou TUDO (B769). A ENC_LINK já segurava o link e os toques do LINK; os toques
#   da SIMULAÇÃO (zelador s1/s2) e a digitação dos 30 min não olhavam a marca.
#   (a) zelador: encerrado por recusa/adiamento DEPOIS da última mensagem do cliente → toque da simulação não sai.
#   (b) f2Trinta: encerrado por recusa/adiamento nas últimas 24 h → não digita sozinho; vai para o agente.
#   Aceite do cliente continua digitando como sempre. Nenhum texto novo a cliente. B917 = 0 desliga; contadores b917_toque e b917_dig.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "      if (!acao) { await grava(ag); return; }\n      if (acao === 'toqueLink') {"
N1 = ("      if (!acao) { await grava(ag); return; }\n"
"      if (acao === 'toque' && String(env.B917 || '1') !== '0') { const e917 = await encLk(env, r.fone, String(c._id), tU); if (e917) { delete S.prox; if (+S.e917 !== e917.t) { S.e917 = e917.t; try { await log(env, 'zel', r.fone.slice(-4) + ' toque da simulação NÃO sai: caso encerrado por recusa/adiamento às ' + hm2(e917.t) + ' e o cliente não escreveu depois (B917)'); await cntMais(env, 'b917_toque'); } catch (e) {} } await grava(ag); return; } }   /* B917 (engenheiro 24/12, falha 4122, final 3589): cliente recusou 3 vezes, o agente encerrou e o toque da simulação saiu 2 vezes. Mesma regra da ENC_LINK. B917 = 0 desliga */\n"
"      if (acao === 'toqueLink') {")
A2 = "  if (String(env.B769 || '1') !== '0' && P.oferta && Array.isArray(P.oferta.itens) && P.oferta.itens.length > 1 && !P.oferta.quer && !P.oferta.ofPend) { let ms8 = null;"
N2 = ("  if (String(env.B917 || '1') !== '0') { let e917 = null; try { e917 = await encLk(env, P.fone, P.conv, Date.now() - 24 * 3600000); } catch (e) {} if (e917) { if (await f2Troca(env, P, 'sim', 'gente')) { try { await cntMais(env, 'b917_dig'); } catch (e) {} await f2Gente(env, P, 'o cliente disse não hoje e o caso foi encerrado às ' + hm2(e917.t) + '; a oferta voltou e está há 30 min sem resposta → NÃO digitei, silêncio aqui não é aceite. Não insistir; só seguir se ele aceitar com palavras claras (B917)'); } return 1; } }   /* B917 (engenheiro 24/12, falha 4122, final 3589): encerrado por recusa nas últimas 24 h → os 30 min sem resposta não digitam. B917 = 0 desliga */\n")
T = [[A1, N1], [A2, N2 + A2]]
s = W.read_text(encoding='utf-8')
assert 'B917' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b917.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b917.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
