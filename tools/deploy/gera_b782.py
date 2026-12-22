#!/usr/bin/env python3
# Gera tools/deploy/publicar/b782.json e aplica em nuvem/worker.js
# B782 (Stefany 22/12 18:17 'gastando muito atendimento com o pessoal do CLT… é a nuvem que tem que atender'):
# no CLT a nuvem responde sozinha (textos padrão) nas etapas sem venda — pediu o CPF, noite, consultando, sem crédito/oferta do FGTS,
# autorizando o FGTS, digitando, conversa encerrada sem oferta — sem chamar o agente. O agente fica só com quem tem oferta/proposta (venda).
# A "conferência de cliente sem resposta" também não chama mais o agente para cliente CLT sem oferta. Chave B782 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
FG = "Se quiser que eu simule o seu *FGTS*, é só responder *FGTS* 👍"
CP = "Para eu fazer a sua consulta, preciso só do seu *CPF* (só os números) 🙏 Assim que você mandar, eu já consulto nos bancos."
DG = "Seu contrato já está sendo preparado! Em instantes eu te mando aqui o link para assinar pelo celular 🙏"
H = ("/* B782 (Stefany 22/12 18:17 'gastando muito atendimento com o pessoal do CLT… é a nuvem que tem que atender'): resposta da NUVEM (texto padrão, sem agente) nas etapas do CLT sem venda. "
     "maxN respostas por etapa, no mínimo 'cada' ms entre elas; passou disso, fica calada (o encerramento do B781 fecha). B782 = 0 volta a chamar o agente */\n"
     "const CLT_TX782 = { fgtsOf: () => '" + FG + "', dig: () => '" + DG + "', cpf: () => '" + CP + "' };\nconst clt782Ofe = C => !!(C.oferta || (C.dig && (C.dig.v || C.dig.prop)));\n"
     "async function clt782(env, C, chave, texto, maxN, cada) { if (String(env.B782 || '1') === '0') return false; const R = C.r782 = C.r782 || {}; const x = R[chave] || { n: 0, t: 0 }; "
     "if (x.n < maxN && Date.now() - x.t >= (cada || 0)) { const ok = await cltManda(env, C, texto); x.n++; x.t = Date.now(); R[chave] = x; await cltLog(env, C, 'B782: a nuvem respondeu (' + chave + ') sem chamar o agente' + (ok ? '' : ' — NÃO saiu')); await cntMais(env, 'clt_r782'); } "
     "else await cltLog(env, C, 'B782: mensagem do cliente (' + chave + ') sem resposta: a nuvem já respondeu ' + x.n + 'x'); await cltPoe(env, C); return true; }\n"
     "async function clt782Fim(env, C) { const ag = Date.now(); const R = C.r782 = C.r782 || {}; if (ag - (+R.fimT || 0) < 12 * 3600000) { await cltLog(env, C, 'B782: escreveu depois do encerramento; a nuvem já respondeu nas últimas 12 h → sem resposta'); await cltPoe(env, C); return true; } R.fimT = ag; "
     "if (!C.cpf) { await cltManda(env, C, CLT_TX782.cpf()); C.st = 'cpf'; C.tCpf = ag; C.prox = ag + 30 * CLT_MIN; await cltLog(env, C, 'B782: voltou depois do encerramento sem CPF → a nuvem pediu o CPF de novo'); await cltPoe(env, C); return true; } "
     "await cltManda(env, C, CLT_TX.sem()); C.st = 'fgts_of'; C.tFgtsOf = ag; C.prox = ag + 30 * CLT_MIN; await cltLog(env, C, 'B782: voltou depois do encerramento (sem crédito CLT) → a nuvem reenviou a mensagem padrão com a oferta do FGTS'); await cltPoe(env, C); return true; }\n")
A0 = "async function cltTrata(env, ev, o) {"
T = [
 [A0, H + A0],
 ["await cltAgente(env, C, 'A nuvem pediu o CPF para a consulta CLT", "if (await clt782(env, C, 'cpf', CLT_TX782.cpf(), 1, 0)) return true; await cltAgente(env, C, 'A nuvem pediu o CPF para a consulta CLT"],
 ["if (C.st === 'noite') { if (tx && !cortesia(tx)) await cltAgente(", "if (C.st === 'noite') { if (tx && !cortesia(tx) && await clt782(env, C, 'noite', CLT_TX.noite(C.nm), 1, 0)) return true; if (tx && !cortesia(tx)) await cltAgente("],
 ["if (C.st === 'cons' || C.st === 'c6') { if (!cortesia(tx) && tx) await cltAgente(", "if (C.st === 'cons' || C.st === 'c6') { if (!cortesia(tx) && tx && await clt782(env, C, C.st, C.c6Link ? CLT_TX.c6(C.c6Link) : CLT_TX.cons(), 2, 10 * CLT_MIN)) return true; if (!cortesia(tx) && tx) await cltAgente("],
 ["await cltAgente(env, C, 'Cliente sem crédito CLT recebeu a mensagem padrão", "if (await clt782(env, C, 'fgtsOf', CLT_TX782.fgtsOf(), 1, 0)) return true; await cltAgente(env, C, 'Cliente sem crédito CLT recebeu a mensagem padrão"],
 ["await cltAgente(env, C, 'Cliente quer o FGTS e está no passo de autorizar", "if (await clt782(env, C, 'fgtsAut', (C.r782 && C.r782.fgtsAut && C.r782.fgtsAut.n) ? CLT_TX.fgtsCob(C.nm) : CLT_TX.fgtsPasso(), 2, 10 * CLT_MIN)) return true; await cltAgente(env, C, 'Cliente quer o FGTS e está no passo de autorizar"],
 ["if (C.st === 'dig') { if (tx && !cortesia(tx)) await cltAgente(", "if (C.st === 'dig') { if (tx && !cortesia(tx) && await clt782(env, C, 'dig', CLT_TX782.dig(), 2, 5 * CLT_MIN)) return true; if (tx && !cortesia(tx)) await cltAgente("],
 ["if ((C.st === 'agente' || C.st === 'fim') && tx && !cortesia(tx) && Date.now() - (+C.tAgF || 0) < 2 * CLT_MIN)", "if (C.st === 'fim' && !clt782Ofe(C) && tx && !cortesia(tx) && String(env.B782 || '1') !== '0') return clt782Fim(env, C);   /* B782: encerrado sem oferta → a nuvem responde (pede o CPF ou reenvia o padrão com o FGTS), sem agente */\n  if ((C.st === 'agente' || C.st === 'fim') && tx && !cortesia(tx) && Date.now() - (+C.tAgF || 0) < 2 * CLT_MIN)"],
 ["if (C.st === 'fim') { const cpfN = typeof cpfSolto === 'function' ? cpfSolto(tx) : '';", "if (C.st === 'fim' || (C.st === 'fgts_of' && String(env.B782 || '1') !== '0')) { const cpfN = typeof cpfSolto === 'function' ? cpfSolto(tx) : '';"],
 ["if (typeof cltAtivo === 'function' && await cltAtivo(env, r.fone)) { await env.DB.prepare('DELETE FROM semresp WHERE conv = ?1').bind(r.conv).run(); continue; }", "if (typeof cltAtivo === 'function' && await cltAtivo(env, r.fone)) { await env.DB.prepare('DELETE FROM semresp WHERE conv = ?1').bind(r.conv).run(); continue; } if (String(env.B782 || '1') !== '0' && typeof cltLe === 'function') { let C782 = null; try { C782 = await cltLe(env, r.fone); } catch (e) {} if (C782 && !clt782Ofe(C782)) { await env.DB.prepare('DELETE FROM semresp WHERE conv = ?1').bind(r.conv).run(); continue; } }   /* B782: cliente CLT sem oferta não volta ao agente pela conferência de sem resposta */"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b782.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'clt782(' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
