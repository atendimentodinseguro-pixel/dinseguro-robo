#!/usr/bin/env python3
# Gera tools/deploy/hunks-b932.json (ou publicar/b932.json com --publicar) e aplica em nuvem/worker.js
# B932 — DOCUMENTO DO C6/QUALI: QUEM ESCOLHE O ARQUIVO É O AGENTE; RECUSOU DE NOVO, NÃO FICA PARADO
#
# De onde veio: Stefany 25/12 14:18 ("documento pendente já assinado, isso aí o robô já tem que fazer"). Nas propostas presas:
#  - o automático (o banco pediu o documento) pegava as últimas fotos da conversa sem olhar: em um caso, duas fotos da tela do iPad,
#    com a identidade em PDF logo depois (o PDF era pulado por não ter "RG/CNH" no nome); em outro, um print do site do banco;
#  - depois do "anexado", se o C6 recusava de novo, a nuvem só avisava a Stefany e a proposta ficava parada.
# O que muda:
#  1. Automático no Zap: achou foto ou PDF (menos extrato) → chama o agente para olhar e dizer quais são frente e verso
#     (o mesmo pedido da B711), 1 vez por conjunto de arquivos. Pedido do agente com os arquivos escolhidos segue igual.
#  2. C6 ainda pedindo o documento 30 min depois do "anexado" (esteira lida há menos de 30 min): se os arquivos foram escolhidos
#     pelo agente → 1 ordem nova ao robô (17.95 troca a foto); já foi reenviado ou nunca foi escolhido → chama o agente 1 vez.
# Nada é mandado ao cliente pela nuvem. Chave: B932 = 0 desliga. Contadores: b932_escolha, b932_reenvio, b932_recusa.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
AJ = ("/* B932 (Stefany 25/12 14:18 'documento pendente já assinado, isso aí o robô já tem que fazer'): o automático anexava a última foto da conversa sem olhar (tela do iPad, print do site do banco) e pulava o PDF da identidade; e, recusado de novo pelo C6, ninguém fazia nada. Agora o agente olha e escolhe os arquivos, e a recusa repetida gera 1 ordem nova (arquivos escolhidos) ou 1 chamada do agente. B932 = 0 desliga */ "
  "const b932On = env => String((env && env.B932) || '1') !== '0'; const EXTR932_RE = /extrato|hiscon|consignado|empr[eé]stimo|benef[ií]cio|carta|holerite|comprovante/i; "
  "const sig932 = A => (A || []).map(a => String((a && a.u) || '').split('/').pop()).sort().join('+'); "
  "const mot932 = (it, recusou) => 'DOCUMENTO PARA ANEXAR — ' + (recusou ? 'O C6 RECUSOU O QUE FOI MANDADO (documento ausente ou ilegível)' : 'ESCOLHA OS ARQUIVOS') + ' (B932): proposta ' + it.num + ' (' + it.banco + '). Abra TODAS as fotos e os PDFs que o cliente mandou (chat_messages: attachments media e documents) e ache o RG/CNH do titular, legível, FRENTE e VERSO (o PDF da identidade digital, com os dois lados, vale sozinho). Print de tela, foto de outro aparelho, comprovante, extrato e selfie NÃO são documento. ' + (recusou ? 'Os arquivos mandados foram: ' + sig932(it.arqs) + '. Era o arquivo errado → mande o certo. Era o documento certo → peça foto nova ao cliente (CLT1): documento fora do plástico, em lugar claro, um lado por foto, em pé e inteiro. ' : 'Nenhum serve → peça a foto ao cliente (CLT1). Se servem, não mande nada ao cliente. ') + 'Nota do atendimento com \"não anexar\" nesta proposta → respeite e não peça. Para anexar, responda com a nota: PEDIDO À NUVEM: ROBO: anexar no ' + it.banco + ' o documento na proposta ' + it.num + ' — arquivos <id da frente> <id do verso>.'; "
  "async function vez932(env, k, ms) { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, Date.now()).first(); if (r) return false; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(Date.now()), Date.now() + ms).run(); return true; } catch (e) { return false; } } "
  "async function escolhe932(env, it, A, I) { if (!b932On(env) || !env.DB || (A && A.escolha) || !/^[0-9a-f]{24}$/.test(String(it.conv || '')) || it.canal === 'Botmaker') return false; const tem = A && Array.isArray(A.arqs) && A.arqs.length; if (!tem && !(+((I || {}).pul932) > 0)) return false; const sg = tem ? sig932(A.arqs) : 'pdf' + I.pul932; "
  "if (await vez932(env, 'doc932_' + it.conv + '_' + sg.slice(-60), 48 * 3600000)) { await chamaClaude(env, Date.now(), String(it.ref || ''), it.nome || '', String(it.conv), mot932(it, 0), ''); try { await cntMais(env, 'b932_escolha'); } catch (e) {} await log(env, 'aviso', 'documento ' + it.banco + ' ' + it.num + ' (automático): o cliente mandou arquivo → AGENTE chamado para olhar e escolher (B932)'); } it.lerr = 0; if (!it.esc890) it.esc890 = Date.now(); return true; } "
  "/* devolve 'ordem' | 'agente' | '' (nada a fazer) */ async function recusa932(env, it, ag) { if (!b932On(env) || it.rb !== 2 || it.banco !== 'C6' || !Array.isArray(it.arqs) || !it.arqs.length || ag - (+it.tRb || 0) < 30 * 60000) return ''; let pede = ''; try { const E = await c6Le(env); const e = E && E.p && E.p[String(it.num)]; if (e && ag - (+E.tl || +E.t || 0) < 30 * 60000 && /ENVIO DOC|PENDENTE DOC|DOCUMENTOS? PEND/i.test(c6Txt(e))) pede = c6Txt(e); } catch (e) {} if (!pede) return ''; const sg = sig932(it.arqs), R = it.r932 && it.r932.s === sg ? it.r932 : { s: sg, n: 0, ag: 0 }; "
  "if (!R.n && Array.isArray(it.escolha) && it.escolha.length) { if (!docRoboOn(env, it) || !(await docCentralViva(env))) return ''; it.r932 = { s: sg, n: 1, ag: 0 }; it.rb = 1; it.t = ag; it.oid = it.num + '_' + ag.toString(36); it.rbD0 = String(it.rbD || '').slice(0, 120); delete it.rbD; delete it.tF; delete it.agF; it.n = 0; try { await cntMais(env, 'b932_reenvio'); } catch (e) {} await log(env, 'aviso', 'documento C6 ' + it.num + ': o robô disse que anexou, mas o C6 continua pedindo (' + pede.slice(0, 60) + ') → 1 ordem nova com os arquivos escolhidos (B932)'); return 'ordem'; } "
  "if (R.ag || !/^[0-9a-f]{24}$/.test(String(it.conv || ''))) return ''; it.r932 = { s: sg, n: R.n, ag }; await chamaClaude(env, ag, String(it.ref || ''), it.nome || '', String(it.conv), mot932(it, 1), ''); try { await cntMais(env, 'b932_recusa'); } catch (e) {} await log(env, 'aviso', 'documento C6 ' + it.num + ': o C6 recusou o arquivo → AGENTE chamado para trocar ou pedir foto nova (B932)'); return 'agente'; } ")
F = "async function docArqs(env, it, hh, desde) {"
S = "if (!mime || (it.auto && !docAutoPdfOk(mime, nm9))) continue;"
S2 = "if (!mime) continue; if (it.auto && !docAutoPdfOk(mime, nm9)) { if (!EXTR932_RE.test(String(nm9 || ''))) it.pul932 = (+it.pul932 || 0) + 1; continue; }"
s = W.read_text(encoding='utf8')
i1 = s.index(S); i2 = s.index(S, i1 + 10); assert s.find(S, i2 + 10) < 0
c1 = s[i1 - 60:i1 + len(S)]; c2 = s[i2 - 60:i2 + len(S) + 60]
def unico(i):
    a = i
    while s.count(s[a:i + len(S)]) != 1: a -= 20
    return s[a:i + len(S)]
b = i1
def comdepois(i):
    f = i + len(S)
    while s.count(s[i:f]) != 1: f += 20
    return s[i:f]
h1, h2 = comdepois(i1), comdepois(i2)
T = [[F, AJ + F], [h1, h1.replace(S, S2)], [h2, h2.replace(S, S2)],
 ["let A = null; try { A = await docArqs(env, { canal: it.canal, ref: it.ref, conv: it.conv, auto: 1 }, 48, desde || 0); } catch (e) { A = null; } if (!A || !A.arqs) {",
  "let A = null; const I932 = { canal: it.canal, ref: it.ref, conv: it.conv, auto: 1 }; try { A = await docArqs(env, I932, 48, desde || 0); } catch (e) { A = null; } if (await escolhe932(env, it, A, I932)) return ''; if (!A || !A.arqs) {"],
 ["if (it.rb === 2 && !(+it.n > 0)) { if (ag - (+it.tRb || 0) < Math.max(esp, 30 * 60000))",
  "{ const r932 = await recusa932(env, it, ag); if (r932) { mud = true; fica.push(it); continue; } }   /* B932 */ if (it.rb === 2 && !(+it.n > 0)) { if (ag - (+it.tRb || 0) < Math.max(esp, 30 * 60000))"]]
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
W.write_text(s, encoding='utf8'); d = raiz / ('tools/deploy/publicar/b932.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b932.json'); d.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf8'); print('ok', d)
