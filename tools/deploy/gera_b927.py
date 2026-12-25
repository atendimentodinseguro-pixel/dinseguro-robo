#!/usr/bin/env python3
# Gera tools/deploy/hunks-b927.json (ou publicar/b927.json com --publicar) e aplica em nuvem/worker.js
# B927 — FOLLOW-UP DA MANHÃ: QUEM FICAVA SEM NADA DEPOIS DE 5 TENTATIVAS MUDAS
#
# De onde veio: conferência da 1ª manhã da B899 (25/12/2026). Na lista do dia (293 conversas do Zap) 12 clientes
# terminaram em "tentar: …" com 5 tentativas e não receberam nada, sem aviso a ninguém. Nos dias 23 e 24/12 foram 12 e 11.
#
# Causas (lidas no código e nos dados do dia):
#  (a) "envio falhou 404" (7 no dia): cliente SEM pedido na nuvem e com a conversa já encerrada no Zap. A busca da
#      conversa pelo telefone só acha conversa aberta; o zelador apaga a linha dele (onde ficava o departamento) quando
#      a conversa some; o bot5 guarda o departamento só por 3 h. O envio saía para /api/whatsapp/message/ SEM
#      departamento → 404, 5 vezes. O departamento chega em toda mensagem do cliente (ev.sessionId) e não ficava
#      guardado em lugar durável. Há mais de um departamento em uso: não existe padrão que sirva para todos.
#  (b) "não li a conversa" (4 no dia): pedido antigo da época do Botmaker (conv = bm:…). O follow-up preferia a
#      conversa do pedido à da lista; a leitura ia ao Botmaker (descontinuado) e voltava vazia, 5 vezes.
#  (c) follow-up pelo WhatsApp Web para quem já tinha escrito no dia (1 caso): cliente sem pedido, departamento vindo da
#      linha do zelador → a conversa atual não era procurada; a nuvem lia a conversa da véspera, achava a janela de
#      24 h fechada e mandava o toque pelo outro número; 2 min depois o zelador encerrava a conversa do dia pelo Zap.
#
# O que muda (nenhum texto novo a cliente):
#  1. Tabela `zsid` (telefone → departamento do último contato), gravada a cada mensagem do cliente no Zap.
#  2. No follow-up, conversa sem departamento (depois do pedido, do zelador e da busca pelo telefone) usa o da tabela.
#  3. Continua sem departamento → a nuvem NÃO tenta o envio: chama o agente na 1ª volta
#     (resultado "agente chamado (sem departamento para o envio)").
#  4. Pedido com conversa do Botmaker e conversa da lista do Zap → lê a conversa do Zap da lista.
#  5. Telefone cuja última mensagem do cliente (tabela zj) é de hoje → "já falou hoje (o cliente escreveu hoje)",
#     sem ler a conversa e sem gastar a vez da volta.
#
# Chaves: B927 = 0 desliga tudo. Por parte: B927_SID = 0 (tabela: não grava nem lê), B927_AG = 0 (sem departamento volta
# a tentar o envio), B927_BM = 0 (pedido do Botmaker volta a ler a conversa do pedido), B927_HOJE = 0 (não olha a zj).
# Contadores: b927_sid, b927_semsid, b927_bm, b927_hoje.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

COMENT = ("/* B927 (conferência da 1ª manhã da B899, 25/12: na lista do dia 12 clientes terminaram em 'tentar' com 5 "
          "tentativas e ficaram sem nada — 7 'envio falhou 404', 4 'não li a conversa', 1 segurado pela etiqueta; 12 e 11 nos "
          "dois dias anteriores). (1) 404: cliente sem pedido e com a conversa já encerrada no Zap ficava sem departamento "
          "(a busca pelo telefone só acha conversa aberta, o zelador apaga a linha dele e o bot5 dura 3 h) e o envio saía sem "
          "departamento → agora o departamento do último contato fica na tabela zsid (gravada a cada mensagem do cliente) e, "
          "se mesmo assim faltar, o agente é chamado na 1ª volta em vez de 5 envios mudos; (2) pedido da época do Botmaker "
          "(conv bm:) → lê a conversa do Zap da lista, não a do Botmaker; (3) cliente que já escreveu hoje pelo registro da "
          "nuvem (zj) → 'já falou hoje' sem ler conversa (caso real: recebeu o follow-up pelo WhatsApp Web e, 2 min depois, o "
          "encerramento do zelador pelo Zap). B927 = 0 desliga tudo; por parte: B927_SID, B927_AG, B927_BM, B927_HOJE. "
          "Contadores b927_sid, b927_semsid, b927_bm, b927_hoje. */ ")

AJUDA = (
  "const b927On = (env, k) => String((env && env.B927) || '1') !== '0' && (!k || String((env && env[k]) || '1') !== '0'); "
  "const sidOk927 = s => /^[0-9a-f]{8}-[0-9a-f-]{20,40}$/i.test(String(s || '')); "
  "let ZSDB927 = false; async function zsDb927(env) { if (!env || !env.DB) return false; if (!ZSDB927) { await env.DB.prepare('CREATE TABLE IF NOT EXISTS zsid (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER)').run(); ZSDB927 = true; } return true; } "
  "async function sidGrava927(env, fone, sid) { try { if (!b927On(env, 'B927_SID') || !sidOk927(sid)) return false; const f = f13(fone); if (!/^55\\d{11}$/.test(f) || !(await zsDb927(env))) return false; await env.DB.prepare('INSERT INTO zsid (fone, sid, t) VALUES (?1, ?2, ?3) ON CONFLICT(fone) DO UPDATE SET sid = ?2, t = ?3').bind(f, String(sid), Date.now()).run(); return true; } catch (e) { return false; } } "
  "async function sidLe927(env, fone) { try { if (!b927On(env, 'B927_SID') || !(await zsDb927(env))) return ''; const f1 = f13(fone), f2 = f1.slice(0, 4) + f1.slice(5); const r = await env.DB.prepare('SELECT sid FROM zsid WHERE fone IN (?1, ?2) ORDER BY t DESC LIMIT 1').bind(f1, f2).first(); return r && sidOk927(r.sid) ? String(r.sid) : ''; } catch (e) { return ''; } } "
  "async function hoje927(env, ag) { const S = new Set(); try { if (!b927On(env, 'B927_HOJE') || !env.DB) return S; const d = new Date(ag - 3 * 3600000); const m0 = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + 3 * 3600000; const rs = ((await env.DB.prepare('SELECT fone FROM zj WHERE tCli >= ?1 AND tCli <= ?2').bind(m0, ag + 300000).all()).results) || []; for (const r of rs) { const k = String(r.fone || '').replace(/\\D/g, '').slice(-8); if (k.length === 8) S.add(k); } } catch (e) {} return S; }   /* quem escreveu hoje (hora de Brasília), pelos 8 últimos dígitos */ "
)

AGENTE = ("'FOLLOW-UP DA MANHÃ (' + (F.f === 'link' ? 'link' : 'simulação') + ') — a nuvem NÃO mandou o toque padrão: não tem o "
          "departamento desta conversa (cliente sem pedido na nuvem e conversa já encerrada no Zap). Leia a conversa e mande "
          "você 1 toque da manhã, curto, puxando para o próximo passo (a simulação ou o link que ele já recebeu). Não mande "
          "nada se ele já foi atendido, recusou, adiou ou encerrou.'")

T = [
  # 1 — ajudantes (tabela do departamento, quem escreveu hoje)
  ["/* o zelador acompanha esta conversa? */ async function fupmRoda(env) {",
   "/* o zelador acompanha esta conversa? */ " + COMENT + AJUDA + "async function fupmRoda(env) {"],
  # 2 — toda mensagem do cliente no Zap guarda o departamento dela
  ["try { await zelMarca(env, fone, String(ev.sessionId || '')); } catch (e) {}",
   "try { await zelMarca(env, fone, String(ev.sessionId || '')); } catch (e) {} try { await sidGrava927(env, fone, String(ev.sessionId || '')); } catch (e) {}   /* B927: o departamento do último contato fica guardado (o zelador apaga a linha dele quando a conversa some) */"],
  # 3 — uma leitura por volta: quem já escreveu hoje
  ["const cedo899 = await fupmCedo899(env, ag, hm);",
   "const cedo899 = await fupmCedo899(env, ag, hm); const hj927 = await hoje927(env, ag); let nh927 = 0;"],
  # 4 — já escreveu hoje → não é follow-up (não lê conversa, não gasta a vez da volta)
  ["const bm = /^bm:/.test(conv); const c899 = !bm && hm < 9 * 60 + 35;",
   "const bm = /^bm:/.test(conv); if (hj927.has(fone.slice(-8))) { res(fone, 'já falou hoje (o cliente escreveu hoje)'); nh927++; continue; }   /* B927 */ const c899 = !bm && hm < 9 * 60 + 35;"],
  # 5 — pedido da época do Botmaker: a conversa que vale é a do Zap, da lista
  ["if (P && ['ass', 'pos', 'pago'].includes(String(P.st))) { res(fone, 'já assinou'); continue; }",
   "if (P && ['ass', 'pos', 'pago'].includes(String(P.st))) { res(fone, 'já assinou'); continue; } if (!bm && b927On(env, 'B927_BM') && P && /^bm:/.test(String(P.conv || '')) && /^[0-9a-f]{24}$/i.test(String(conv || ''))) { P9.conv = conv; const s927b = await sidLe927(env, fone); if (s927b && !sidOk927(P9.sid)) P9.sid = s927b; if (!R0) { try { await cntMais(env, 'b927_bm'); await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: o pedido guarda a conversa do Botmaker → leio a conversa do Zap da lista (B927)'); } catch (e) {} } }   /* B927 */"],
  # 6 — sem departamento depois de tudo: o do último contato do cliente
  ["if (!bm && !P9.sid) { try { const c = await nvConv(env, fone); if (c && c._id) { P9.conv = String(c._id); P9.sid = zrSidDe(c); if (!P9.nm) P9.nm = pn(String(c.pushName || (c.contato && c.contato.name) || '')); } } catch (e) {} }",
   "if (!bm && !P9.sid) { try { const c = await nvConv(env, fone); if (c && c._id) { P9.conv = String(c._id); P9.sid = zrSidDe(c); if (!P9.nm) P9.nm = pn(String(c.pushName || (c.contato && c.contato.name) || '')); } } catch (e) {} } let sem927 = 0; if (!bm && !P9.sid && b927On(env)) { const s927 = await sidLe927(env, fone); if (s927) { P9.sid = s927; try { await cntMais(env, 'b927_sid'); if (!R0) await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: conversa sem departamento → uso o do último contato do cliente (B927)'); } catch (e) {} } else sem927 = 1; }   /* B927 */"],
  # 7 — sem departamento nenhum: não tenta o envio (dava 404, 5 vezes) → agente na 1ª volta
  ["if (tx) { const r = await zrEnvia(env, P9.sid, P9.fEnvio, tx);",
   "if (tx && sem927 && !P9.sid && b927On(env, 'B927_AG')) { await chamaClaude(env, ag, fone, nm, P9.conv, " + AGENTE + ", ''); res(fone, 'agente chamado (sem departamento para o envio)'); try { await cntMais(env, 'b927_semsid'); } catch (e) {} await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: sem departamento guardado para mandar pelo Zap → agente chamado (B927)'); }   /* B927 */ else if (tx) { const r = await zrEnvia(env, P9.sid, P9.fEnvio, tx);"],
  # 8 — o contador de "já escreveu hoje" sai de uma vez, no fim da volta
  ["  await salva();\n  /* resumo e alarme */",
   "  if (nh927) { try { await cntMais(env, 'b927_hoje', nh927); } catch (e) {} }   /* B927 */\n  await salva();\n  /* resumo e alarme */"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'sidGrava927' not in s, 'o worker já tem a B927 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b927.json' if '--publicar' in sys.argv else 'hunks-b927.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
