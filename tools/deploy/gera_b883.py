#!/usr/bin/env python3
# Gera tools/deploy/publicar/b883.json e aplica em nuvem/worker.js
# B883 (plantão do engenheiro 24/12, rodada das 07:53; caso da falha 3983, cliente final 1434):
#  o cliente escreveu, o agente respondeu em 23 s com uma pergunta ("10h ou 11h?"), o cliente respondeu "10" 40 s depois
#  e NINGUÉM foi chamado: registro "agente do Zap: mesmo cliente e mesmo assunto há menos de 2 min → não chama de novo".
#  Causa: o freio por cliente (2 min) faz a chave com as 24 primeiras letras do texto do cliente ou, quando a chamada vem
#  sem texto, do MOTIVO. Toda chamada do aumento (aumAgente) vem sem texto e o motivo começa sempre igual
#  ("AUMENTO DE SALÁRIO INSS (pré-proposta…") → qualquer 2ª mensagem do cliente em 2 min, com o agente já livre, era jogada
#  fora em silêncio (5 vezes em 2 h 20 no registro de 24/12; o cliente só era atendido 10 a 14 min depois, pela rede
#  CLIENTE SEM RESPOSTA) e o registro ainda dizia "AUMENTO: agente chamado".
#  Agora: chamada sem texto cujo motivo cita a fala do cliente ('escreveu: "…"') → a fala entra na chave. Fala diferente =
#  chamada nova; a MESMA fala em 2 min continua segurada (chamada em dobro do mesmo evento). Contador b883_passou e 1 linha
#  no log:fire. Só muda quando o agente é chamado: nenhum texto a cliente. B883 = 0 volta ao de antes.
#  (2) Achado no teste: o texto que o agente recebe corta o motivo em 400 letras, e o começo fixo do motivo do aumento
#  (com a regra de 14/12 "não fale prazo/mês de cair") já passa de 400 → o agente NUNCA recebia o porquê da chamada do
#  aumento (a fala do cliente, "a digitação não gravou: …", "o link não saiu", o CPF). Agora, no motivo do aumento, o
#  corte fica 320 letras depois do começo fixo (máximo 1.000); os outros motivos continuam em 400. B883_MOT = 0 volta aos 400.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
N = 'B883'
n = N.lower()
A1 = "async function chamaClaude(env, ag, fone, nome, conv, motivo, txt, plat, velho) { try {"
B1 = ("/* " + N + " (plantão 24/12, cliente final 1434): o freio \"mesmo cliente e mesmo assunto em 2 min\" usava as 24 primeiras letras do MOTIVO quando a chamada vem sem o texto do cliente — nas chamadas do aumento o motivo começa sempre igual, e a 2ª mensagem do cliente em 2 min (com o agente já livre) ficava sem ninguém. Agora a fala citada no motivo entra na chave. " + N + " = 0 volta ao de antes */\n"
      "function " + n + "Fala(env, txt, motivo) { if (String((env && env." + N + ") || '1') === '0' || String(txt || '')) return ''; const m = /(?:escreveu|respondeu|tinha escrito outra coisa):? \"([\\s\\S]*?)\"(?=[.,]|$)/.exec(String(motivo || '')); if (!m) return ''; const s = String(m[1] || '').toLowerCase().replace(/\\s+/g, ' ').trim(); if (!s) return ''; let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return '_' + h.toString(36); }\n"
      "/* " + N + " (2): o texto do agente cortava o motivo em 400 letras e o começo fixo do motivo do aumento já passa disso — o agente nunca recebia o porquê da chamada (fala do cliente, erro da digitação, CPF). No motivo do aumento o corte passa a ser 320 letras DEPOIS do começo fixo (no máximo 1.000; o texto inteiro da chamada continua com o teto de 4.000); os outros motivos seguem em 400. " + N + "_MOT = 0 volta aos 400 */\n"
      "function " + n + "Corte(env, motivo) { if (String((env && env." + N + ") || '1') === '0' || String((env && env." + N + "_MOT) || '1') === '0') return 400; const m = String(motivo || ''), F = 'doc AUMENTO-SALARIO-PRE-PROPOSTA). '; if (!/^AUMENTO DE SALÁRIO INSS \\(/.test(m)) return 400; const i = m.indexOf(F); return i < 0 ? 400 : Math.max(400, Math.min(1000, i + F.length + 320)); }\n"
      + A1)
A2 = "const kz = 'fire_z_' + String(fone).replace(/\\D/g, '').slice(-11) + '_' + String(txt || motivo || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24); const uz = Number((await kvGet1438(env, kz)) || 0); if (ag - uz < 120000) {"
B2 = ("const kz0 = 'fire_z_' + String(fone).replace(/\\D/g, '').slice(-11) + '_' + String(txt || motivo || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24); const fz" + N[1:] + " = " + n + "Fala(env, txt, motivo); const kz = kz0 + fz" + N[1:] + "; const uz = Number((await kvGet1438(env, kz)) || 0); "
      "if (fz" + N[1:] + " && !(ag - uz < 120000)) { try { const u0 = Number((await kvGet1438(env, kz0)) || 0); if (ag - u0 < 120000) { await cntMais(env, '" + n + "_passou'); await log(env, 'fire', f4 + ' " + N + ": mesmo assunto há ' + Math.round((ag - u0) / 1000) + ' s, mas a fala do cliente é outra → o agente é chamado'); } await kvPut1438(env, kz0, String(ag), { expirationTtl: 900 }); } catch (e) {} }   /* " + N + " */ "
      "if (ag - uz < 120000) {")
A3 = "conv: conv || '', motivo: String(motivo || '').slice(0, 400), txt: String(txt || '').slice(0, 200), plat: plat || '', cpfN });"
B3 = "conv: conv || '', motivo: String(motivo || '').slice(0, " + n + "Corte(env, motivo)), txt: String(txt || '').slice(0, 200), plat: plat || '', cpfN });"
T = [[A1, B1], [A2, B2], [A3, B3]]
s = W.read_text(encoding='utf-8')
assert '/* ' + N + ' ' not in s, 'o worker já tem a ' + N
for a, b in T:
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / ('tools/deploy/publicar/' + n + '.json')).write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
