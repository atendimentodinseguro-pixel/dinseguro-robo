#!/usr/bin/env python3
# Gera tools/deploy/publicar/b884.json e aplica em nuvem/worker.js
# B884 (plantão do engenheiro 24/12, rodada das 07:53; falhas 3984 a 3988 e 3993/3994, clientes finais 4677 e 7627):
#  a FACTA ficou lenta das ~07:45 em diante (simulação "running" depois de 20 s; no CLT "Tempo de resposta do banco
#  excedido"). Cliente sem margem que entra no aumento pela conta → a simulação não terminou → recebeu o sem margem de
#  sempre e foi para a fila AUMENTO DEPOIS ("tento a oferta do aumento no horário"). A fila tentou UMA vez às 08:02, a
#  FACTA ainda estava lenta e o cliente saiu da fila para sempre: "AUMENTO DEPOIS: não entra no aumento ou o banco não
#  deu oferta" — sem oferta do aumento e sem ninguém avisado.
#  Agora: tentativa da fila que falha SÓ por motivo passageiro do banco (o mesmo critério AUM_TRANS / limite de
#  requisições) volta para a fila com os mesmos dados: nova tentativa em 10, 20, 30… min (no máximo 6, ~3 h 30).
#  Passou das 6 ou o motivo não é passageiro → como antes. Nenhum texto novo a cliente: a oferta que sai é a de sempre,
#  no horário de sempre (8h–21h, ou na hora para quem escreveu há menos de 3 h). Contador b884_volta. B884 = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
N = 'B884'
n = N.lower()
d = N[1:]
A1 = "if (!x.depois && String(env.AUM_RETRY || '1') !== '0' && aumSoTrans(B.falhas, env)) await aumDepoisPoe(env, x.fone, 'erro do banco na simulação do aumento ('"
B1 = ("if (x.depois && String(env.AUM_RETRY || '1') !== '0' && aumSoTrans(B.falhas, env)) x.trans" + d + " = String(B.falhas[0] || '').slice(0, 80);   /* " + N + ": a fila AUMENTO DEPOIS fica sabendo que foi só o banco que não respondeu */ " + A1)
A2 = "if (!noHor && !ativo) continue;   /* B543: ordem AGORA da Stefany (V.agora) sai na hora, a qualquer hora */"
B2 = (A2 + " if (String(env." + N + " || '1') !== '0' && +V.de > Date.now()) continue;   /* " + N + ": nova tentativa marcada para mais tarde (o banco não respondeu na anterior) */")
A3 = "let ok = false, dig9 = false; const A09 = V.aceito"
B3 = "let ok = false, dig9 = false, volta" + d + " = ''; const A09 = V.aceito"
A4 = "else ok = await aumOfereceSem(env, x, f);   /* B543 (Stefany 14/12 21:41)"
B4 = ("else ok = await aumOfereceSem(env, x, f); "
      "if (!ok && x.trans" + d + " && String(env." + N + " || '1') !== '0' && (+V.n || 0) < 6) { try { const n" + d + " = (+V.n || 0) + 1, esp" + d + " = Math.min(60, 10 * n" + d + "); "
      "await env.DB.prepare(\"INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)\").bind(r.k, JSON.stringify(Object.assign({}, V, { n: n" + d + ", de: Date.now() + esp" + d + " * 60000 })), Date.now() + 2 * 864e5).run(); "
      "volta" + d + " = 'banco sem resposta na simulação (' + x.trans" + d + " + ') → fica na fila: nova tentativa em ' + esp" + d + " + ' min (' + n" + d + " + ' de 6) (" + N + ")'; try { await cntMais(env, '" + n + "_volta'); } catch (e) {} } catch (e) {} }"
      "   /* " + N + " (plantão 24/12, finais 4677 e 7627): a FACTA ficou lenta (simulação 'running'), a fila tentou 1 vez e o cliente saiu dela sem a oferta do aumento. Motivo SÓ passageiro do banco → volta para a fila com os mesmos dados (10, 20, 30… min; no máximo 6). " + N + " = 0 desliga */"
      "   /* B543 (Stefany 14/12 21:41)")
A5 = "m = dig9 ? 'ORDEM DA STEFANY: AUMENTO SENDO DIGITADO' : ok ? 'OFERTA DO AUMENTO ENVIADA'"
B5 = "m = volta" + d + " ? volta" + d + " : dig9 ? 'ORDEM DA STEFANY: AUMENTO SENDO DIGITADO' : ok ? 'OFERTA DO AUMENTO ENVIADA'"
A6 = "if (!ok && troca && String(env.AUM_DEPOIS_AG || '1') !== '0' && agenteApiOn(env)) {"
B6 = "if (!ok && troca && String(env.AUM_DEPOIS_AG || '1') !== '0' && agenteApiOn(env) && !volta" + d + ") {"   # o começo da linha fica igual: o teste_aum (I04) confere esse texto
T = [[A1, B1], [A2, B2], [A3, B3], [A4, B4], [A5, B5], [A6, B6]]
s = W.read_text(encoding='utf-8')
assert '/* ' + N + ' ' not in s and '/* ' + N + ':' not in s, 'o worker já tem a ' + N
for a, b in T:
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / ('tools/deploy/publicar/' + n + '.json')).write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
