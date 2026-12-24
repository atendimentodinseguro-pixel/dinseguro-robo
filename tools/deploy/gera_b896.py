#!/usr/bin/env python3
# Gera tools/deploy/publicar/b896.json e aplica em nuvem/worker.js
# B896 (plantão do engenheiro 24/12, rodada das 11:53; 7 clientes do CLT em 24/12): o C6 respondeu ERRO TÉCNICO
#   ('bank_api.http_500 An internal error has occurred'; o New Corban classifica como bank_unavailable / technical,
#   "Erro interno do banco. Tente novamente em instantes.") na pergunta da selfie e a nuvem leu como reprovação:
#   "sem crédito CLT: C6 não aprovou (bank_api.http_500 …)" + oferta do FGTS (ou o 07) para quem tinha acabado de receber o link.
#   A nova tentativa de erro técnico (12/12) só conhecia system. / envio / timeout / indispon.
# Agora: erro técnico do C6 = pergunta de novo (até 3, a 1, 2 e 3 min; sem gerar link novo se o cliente já tem o link);
#   continua com erro → agente, sem mandar "sem crédito". Vale também para o erro técnico antigo depois das 2 tentativas dele.
# Nenhum texto novo a cliente. B896 = 0 desliga; B896_N = quantas novas tentativas (3).
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
BLOCO = r'''/* B896 (plantão do engenheiro 24/12, rodada das 11:53; 7 clientes do CLT em 24/12, 6 entre 08:24 e 08:35 e 1 às 11:42): o C6 respondeu erro técnico ('bank_api.http_500 An internal error has occurred' — o New Corban classifica como bank_unavailable / technical, "Erro interno do banco. Tente novamente em instantes.") na pergunta da selfie e a nuvem leu como reprovação: "sem crédito CLT: C6 não aprovou (bank_api.http_500 …)" + oferta do FGTS (ou o 07) para quem tinha acabado de receber o link da selfie. A nova tentativa de erro técnico de 12/12 só conhecia system. / envio / timeout / indispon. Agora erro técnico do C6 = a nuvem pergunta de novo (B896_N = 3 vezes, a 1, 2 e 3 min; sem gerar link novo quando o cliente já tem o link); se continuar → agente, sem mandar "sem crédito" (vale também para o erro técnico antigo depois das 2 tentativas dele). Resposta de negócio do banco (código bank.…) continua igual. B896 = 0 desliga */
const B896_ANT = /^system\.|^envio$|timeout|indispon/i;
const b896On = env => String((env && env.B896) || '1') !== '0';
function b896Tec(ex, I) { const E = (ex && ex.error) || {}; const cod = String((I && I.code) || ''); if (/^bank\./.test(cod)) return false; const s = cod + ' ' + String((I && I.motivo) || '') + ' ' + String(E.message || ''); return /^bank_api\.http_5\d\d/.test(cod) || String(E.category || '') === 'bank_unavailable' || /internal error|erro interno|bad gateway|service unavailable|gateway time-?out/i.test(s); }
async function clt896(env, C, I, ex, ag) {
  if (!b896On(env) || !C || !I || !I.term || I.ok) return false;
  const novo = !I.aut && b896Tec(ex, I), ant = !I.aut && B896_ANT.test(I.code + ' ' + I.motivo);
  if (!novo && !ant) { if (C.t896) delete C.t896; return false; }
  const max = Math.max(1, Math.min(6, +(env && env.B896_N) || 3)), n = +C.t896 || 0, tx = (I.code + ' ' + I.motivo).trim().slice(0, 80);
  if (novo && n < max) {
    C.t896 = n + 1; const jaLink = !!(C.c6Link || C.tC6Re);
    await cltLog(env, C, 'B896: o C6 respondeu erro técnico (' + tx + ') — NÃO é reprovação → pergunto de novo ao banco (' + C.t896 + 'ª de ' + max + '), sem mandar "sem crédito"');
    C.ex = C.ex || {}; C.ex.c6 = await cltSimula(env, 'c6', 'clt', Object.assign({ simulation_basis: 'by_full_available', client: cltCli(C) }, jaLink ? { skip_authorization: true } : {}));
    if (jaLink) C.tC6Re = ag; else C.tC6 = ag;
    C.prox = ag + C.t896 * CLT_MIN; try { await cntMais(env, 'b896_denovo'); } catch (e) {}
    await cltPoe(env, C); return true;
  }
  delete C.t896; C.st = 'agente'; C.prox = 0;
  await cltLog(env, C, 'B896: não consegui resposta do C6 (erro técnico: ' + tx + ') depois de ' + (novo ? max : 2) + ' novas tentativas → agente (o cliente NÃO recebeu "sem crédito")');
  try { await cntMais(env, 'b896_agente'); } catch (e) {}
  await cltPoe(env, C);
  await cltAgente(env, C, 'TAREFA DA NUVEM: o C6 respondeu ERRO TÉCNICO (' + tx + ') várias vezes seguidas na consulta do CLT deste cliente — isso NÃO é reprovação e ele NÃO recebeu resposta de crédito' + (C.c6Link ? ' (ele já recebeu o link de selfie do C6)' : '') + '. Consulte o C6 pelo conector daqui a alguns minutos e siga o fluxo.');
  return true;
}
'''
T = [
["async function cltC6(env, C, motivo) {",
 BLOCO + "async function cltC6(env, C, motivo) {"],
["  C.st = 'c6'; C.tC6 = Date.now(); C.prox = Date.now() + 15000; C.c6Link = '';",
 "  C.st = 'c6'; C.tC6 = Date.now(); C.prox = Date.now() + 15000; C.c6Link = ''; delete C.t896;   /* B896: consulta nova do C6 começa com a contagem zerada */"],
["    /* CLT_C6ESPERA (Stefany 17/12 10:25 'por que mandou FGTS antes dele autorizar no C6?')",
 "    if (await clt896(env, C, I, ex, ag)) return;   /* B896: erro técnico do C6 não é reprovação */\n    /* CLT_C6ESPERA (Stefany 17/12 10:25 'por que mandou FGTS antes dele autorizar no C6?')"],
]
s = W.read_text(encoding='utf-8')
assert 'B896' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
(raiz / 'tools/deploy/publicar/b896.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
