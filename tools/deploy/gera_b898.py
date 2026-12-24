#!/usr/bin/env python3
# Gera tools/deploy/publicar/b898.json e aplica no nuvem/worker.js.
# B898 (Stefany 24/12 11:39 "Sim" a: "a régua olhar o status a cada 2 horas, avisar a volta do saldo no mesmo dia
#  e parar o 'Dia X' depois disso"):
#  (1) ACORDA: linha da régua dormindo até a próxima mensagem de Dia é acordada a cada 2 h (8h–21h) e passa pela
#      régua inteira (status, esteira, falas, desbloqueio). Chave B898_ACORDA = 0; B898_H (horas), B898_LOTE (por volta).
#  (2) SALDO: o saldo voltou (a portabilidade saiu de "esperando o saldo" para averbação/pagamento) → aviso curto ao
#      cliente, uma vez, e a régua encerra: nenhuma mensagem de Dia depois. Chave B898_SALDO = 0; B898_AVISO = 0 tira
#      só o texto novo (o agente é chamado como antes).
#  B898 = 0 desliga tudo. Texto novo a cliente: 1 (RPT_TX.sv).
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
arq = raiz / 'nuvem' / 'worker.js'
s = arq.read_text(encoding='utf-8')
P = []

# ---- 1. funções e expressões novas (antes dos textos da régua) ----
V1 = "const RPT_TX = {\n"
FUN = r"""/* B898 (Stefany 24/12 11:39 'Sim' a 'a régua olhar o status a cada 2 horas, avisar a volta do saldo no mesmo dia e parar o "Dia X" depois disso'; conferido 11:20: depois de cada mensagem de Dia a linha dormia até as 10h do dia útil seguinte (ag < R.prox) e NADA era lido até lá — no feriado, 44 linhas dormindo 4 dias; um saldo devolvido às 07:56 e um par reprovado às 10:10 de 24/12 não foram vistos, e uma cliente recebeu 'hoje termina o prazo' dois dias depois de o saldo voltar):
   (1) ACORDA (B898_ACORDA = 0 desliga): linha que dorme até a próxima mensagem de Dia e está há mais de B898_H (2) horas sem leitura de status é acordada de dia (8h–21h; até B898_LOTE (6) por volta) e passa pela régua inteira — status no New Corban, esteira do C6, falas do cliente, desbloqueio. As mensagens de Dia continuam só no dia e na hora delas.
   (2) SALDO (B898_SALDO = 0 desliga): a perna da portabilidade saiu de 'esperando o saldo' para averbação/pagamento (no C6 também vale o refin sair de AGUARDA SLDO PORT para averbação) → o saldo voltou: a régua manda ao cliente, uma vez, o aviso curto (B898_AVISO = 0 tira só o texto novo: o agente é chamado como antes) e encerra, sem nenhuma mensagem de Dia depois. Saldo que voltou pedindo AJUSTAR REFIN: nada vai ao cliente (o valor pode mudar) — agente chamado como sempre e a régua encerra. Linha que já está depois do saldo sem a passagem ter sido vista: encerra sem mensagem de Dia.
   B898 = 0 desliga tudo. Texto novo a cliente: 1 (RPT_TX.sv) — até 220 letras, sem pergunta, sem a palavra 'contrato' e sem dizer que foi pago (regra de 15/12: portabilidade paga não é dinheiro na conta). */
const b898On = (env, k) => String((env && env.B898) || '1') !== '0' && String((env && env[k]) || '1') !== '0';
const RPT_ESP898 = /\bAG\.?\s*SALDO|AGUARDA\s*S\.?A?LDO|RETORNO\s+(?:DA\s+)?CIP/i;   /* a perna da portabilidade esperando o saldo do banco antigo */
const RPT_VOL898 = /\bEM\s+AVERBA|AGUARDA\s+AVERBA|AVERBAD[OA]|INTEGRAD|SALDO\s+(?:DEVEDOR\s+)?(?:RETORNAD|DEVOLVID|INFORMAD|RECEBID|PAGO|QUITAD)|AGUARDA\s+PAGAMENTO|CONTRATO\s+PAGO|\bPAG[AO]\b/i;   /* o saldo voltou e a troca seguiu */
const RPT_NAO898 = /N[ÃA]O\s+(?:PAG|INTEGR|AVERB|CONFIRM)|REPROV|CANCEL|RECUS|NEGAD|\bERRO\b/i;   /* nunca é 'o saldo voltou' */
const RPT_AJU898 = /AJUSTAR\s+REFIN/i;   /* o saldo voltou diferente do previsto: o banco pede ajuste do refin */
const RPT_REFESP898 = /AGUARDA\s*S\.?A?LDO\s+PORT/i, RPT_REFVOL898 = /AVERB/i;   /* C6: o refin sai de AGUARDA SLDO PORT para AGUARDA AVERB PORT quando o saldo é pago */
const RPT_ACAO898 = /DESBLOQ|BLOQUEAD|DOCUMENT|PENDEN|AJUST|ANU[EÊ]NCIA|MASTER|INCONSIST|REPRES|DEVOLV|N[ÃA]O\s/i;   /* status que pede ação de alguém: o agente é chamado como sempre, mesmo com o aviso do saldo a caminho */
const rptVolta898 = (perna, ant, ds) => { const a = String(ant || ''), d = String(ds || ''); if (!a.trim() || !d.trim() || a === d || RPT_NAO898.test(d)) return ''; if (perna === 'refin') return RPT_REFESP898.test(a) && RPT_REFVOL898.test(d) && !RPT_REFESP898.test(d) ? 'ok' : ''; if (!RPT_ESP898.test(a) || RPT_ESP898.test(d)) return ''; return RPT_AJU898.test(d) ? 'aj' : RPT_VOL898.test(d) ? 'ok' : ''; };   /* a passagem de status que quer dizer 'o saldo voltou': 'ok' = seguiu · 'aj' = pede ajuste do refin · '' = não é */
const rptJaVoltou898 = R => { const p = String(((R && R.st) || {})[R && R.id] || ''); if (!p.trim() || RPT_ESP898.test(p) || RPT_NAO898.test(p)) return ''; if (RPT_AJU898.test(p)) return R.cip ? 'aj' : ''; return RPT_VOL898.test(p) ? 'ok' : ''; };   /* a linha já está depois do saldo (AJUSTAR REFIN só conta para quem já foi à CIP: antes dela é ajuste de digitação) */
"""
P.append((V1, FUN + V1))

# ---- 2. texto novo (um só) e a marca dele ----
V2 = "  pago: (n, tr) => 'Parabéns' + (n ? ', ' + n : '') + '! 🎉🎉 A sua portabilidade foi concluída'"
N2 = ("  sv: (n, b, c6) => (n ? n + ', b' : 'B') + 'oa notícia 🙏 ' + (b ? (rptArt(b) === 'a' ? 'A ' : 'O ') + b : 'O seu banco antigo') + ' liberou o saldo da sua portabilidade e ela já está na fase final ' + (c6 ? 'no C6' : 'no banco novo') + '.\\n\\nAssim que concluir, eu te aviso aqui.',   /* B898: o saldo voltou */\n"
      + V2)
P.append((V2, N2))
V3 = "dbq: /bloqueado para empr[ée]stimo/i };   /* B663 */"
P.append((V3, "dbq: /bloqueado para empr[ée]stimo/i, sv: /liberou o saldo da sua portabilidade/i };   /* B663 · B898 */"))

# ---- 3. régua: chaves no começo da volta ----
V4 = "const b893p = b893P(env), b893c = b893C(env);   /* B893 */"
P.append((V4, V4 + " const b898a = b898On(env, 'B898_ACORDA'), b898s = b898On(env, 'B898_SALDO'), b898v = b898s && b898On(env, 'B898_AVISO'), h898 = Math.max(0.5, Math.min(12, +env.B898_H || 2)) * 3600000, lot898 = Math.max(1, Math.min(30, +env.B898_LOTE || 6)); let n898 = 0;   /* B898 */"))

# ---- 4. régua: linha dormindo é acordada a cada 2 h para a régua olhar o status ----
V5 = "for (const row of rs) { if (n >= lot9) break; let R = null;   /* B552: até 25 mensagens por volta (antes 4) */ try { R = JSON.parse(row.v); } catch (e) { continue; } if (!R || R.fim || ag < (+R.prox || 0)) continue;"
N5 = ("for (const row of rs) { if (n >= lot9) break; let R = null;   /* B552: até 25 mensagens por volta (antes 4) */ try { R = JSON.parse(row.v); } catch (e) { continue; } if (!R || R.fim) continue; let fw898 = 0;"
      " if (ag < (+R.prox || 0)) { if (!b898a || hh < 8 || hh >= 21 || n898 >= lot898 || (+R.prox - ag) < 45 * 60000 || ag - Math.max(+R.stT || 0, +R.ac898 || 0) < h898) continue; n898++; fw898 = Math.max(+R.prox, +R.fw898 || 0); R.fw898 = fw898; R.ac898 = ag; try { await cntMais(env, 'b898_acorda'); } catch (eC) {} } else if (+R.fw898 > ag) fw898 = +R.fw898; else if (R.fw898) delete R.fw898;"
      "   /* B898: dormindo até a próxima mensagem de Dia e há mais de 2 h sem leitura de status → acorda só para a régua olhar. fw898 = a hora em que a linha ia acordar sozinha: fica guardada na linha (R.fw898) e, até essa hora, nenhuma mensagem de Dia sai — mesmo que uma espera curta (leitura que não respondeu, pausa) faça a linha voltar antes. As esperas de até 45 min seguem o relógio delas */")
P.append((V5, N5))

# ---- 5. régua: uma mensagem por passo no dia — o aviso do saldo tem a chave dele (por banco de origem, sem o passo) ----
#      (a assinatura de 'manda' não muda: a chave vai em R.ch898, posta e tirada pelo bloco do aviso, nunca gravada)
V6 = "const manda = async tx => { if (String(env.B777 || '1') !== '0') { try { const k777 = 'rpt777_' + String(R.fone).replace(/\\D/g, '').slice(-8) + '_' + diaCnt(ag) + '_' + (+R.passo || 0) + '_' + String(tx || '').replace(/\\d+/g, '').slice(0, 12);"
N6 = "const manda = async tx => { if (String(env.B777 || '1') !== '0') { try { const k777 = 'rpt777_' + String(R.fone).replace(/\\D/g, '').slice(-8) + '_' + diaCnt(ag) + '_' + (R.ch898 ? String(R.ch898).slice(0, 24) : (+R.passo || 0) + '_' + String(tx || '').replace(/\\d+/g, '').slice(0, 12));   /* B898: o aviso do saldo usa a chave dele (R.ch898: por banco de origem, sem o passo) */"
P.append((V6, N6))
V6b = "try { await cntMais(env, r && r.ok ? 'rpt_toque' : 'rpt_falhou'); } catch (eC) {} return r || {}; };   /* medida do painel (11/12) */"
N6b = "if (R.ch898 && !(r && r.ok) && String(env.B777 || '1') !== '0') { try { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind('rpt777_' + String(R.fone).replace(/\\D/g, '').slice(-8) + '_' + diaCnt(ag) + '_' + String(R.ch898).slice(0, 24)).run(); } catch (e898) {} }   /* B898: o aviso do saldo que não saiu devolve a vez — a tentativa seguinte (30 min depois) não pode ser tomada por 'já saiu hoje' */ " + V6b
P.append((V6b, N6b))

# ---- 6. régua: a passagem de status que quer dizer 'o saldo voltou' ----
V7 = "const ant = (R.st || {})[id]; (R.st = R.st || {})[id] = ds; if (ant !== undefined && ant !== ds && ds && !R.pago) await agente('o status mudou de \"' + ant + '\" para \"' + ds + '\" (' + (id === R.refin ? 'refin' : 'port') + '). Dar ao cliente o retorno curto desse passo (ex.: saldo confirmado, averbação, liberação), se fizer sentido.');"
N7 = ("const ant = (R.st || {})[id]; (R.st = R.st || {})[id] = ds;"
      " if (b898s && !R.pago && !R.sv898 && ant !== undefined) { let v898 = rptVolta898(id === R.refin ? 'refin' : 'port', ant, ds); if (v898 && id === R.refin && !R.c6) v898 = ''; if (v898) { R.sv898 = ag; R.svK898 = v898; R.svDe898 = String(ant).slice(0, 40) + ' → ' + String(ds).slice(0, 40); } }   /* B898: o saldo voltou (a régua avisa o cliente mais abaixo, depois de ler a conversa) */"
      " if (ant !== undefined && ant !== ds && ds && !R.pago && !(b898v && R.sv898 && R.svK898 === 'ok' && !RPT_ACAO898.test(ds))) await agente('o status mudou de \"' + ant + '\" para \"' + ds + '\" (' + (id === R.refin ? 'refin' : 'port') + '). Dar ao cliente o retorno curto desse passo (ex.: saldo confirmado, averbação, liberação), se fizer sentido.');   /* B898: quando o saldo voltou e a troca seguiu, quem avisa é a régua (texto padrão) — o agente não é chamado para dizer a mesma coisa; status que pede ação (desbloqueio, documento, ajuste…) chama o agente como sempre */")
P.append((V7, N7))

# ---- 7. régua: o saldo voltou → aviso ao cliente e fim (depois da guarda da noite, antes da pausa do B893) ----
V8 = "      if (hh < 8 || hh >= 21) { R.prox = f2Prox8(ag); await grava(); continue; }\n      if (b893p && R.pz893) {"
N8 = ("      if (hh < 8 || hh >= 21) { R.prox = f2Prox8(ag); await grava(); continue; }\n"
      "      if (b898s && R.sv898) { const aj898 = R.svK898 === 'aj'; let via898 = '';   /* B898: o saldo voltou → o cliente é avisado no mesmo dia (uma vez) e a régua encerra: nenhuma mensagem de Dia depois do saldo */\n"
      "        if (!aj898 && b898v) { if (nos(RPT_MARCA.sv)) via898 = 'já estava dito na conversa'; else { let r898 = null; try { R.ch898 = 'sv' + String(R.bco || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18); r898 = await manda(RPT_TX.sv(R.nm, R.bco, R.c6)); } finally { delete R.ch898; } if (r898 && r898.ok) { via898 = r898.dup ? 'já avisado hoje por outra troca do mesmo banco' : r898.via ? 'pela fila do WhatsApp Web' : 'pelo Zap'; if (!r898.dup) n++; } else { R.svT898 = (+R.svT898 || 0) + 1; if (R.svT898 < 6) { if (R.svT898 === 1) await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: o saldo voltou (' + (R.svDe898 || '') + ') e o aviso ao cliente ainda não saiu (' + String((r898 && (r898.motivo || r898.txt || r898.http)) || '?').slice(0, 60) + ') → tento de novo em 30 min (B898)'); R.prox = ag + 30 * 60000; await grava(); continue; } } } }\n"
      "        if (!aj898 && b898v && !via898) { try { await cntMais(env, 'b898_semaviso'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: não consegui avisar o cliente da volta do saldo em 6 tentativas → agente chamado (B898)'); await agente('O SALDO VOLTOU (' + (R.svDe898 || '') + ') e a nuvem não conseguiu mandar o aviso ao cliente. Dar esse retorno: o banco antigo liberou o saldo e a troca está na fase final; não dizer que foi pago nem falar em valor na conta.'); }\n"
      "        try { await cntMais(env, aj898 ? 'b898_ajuste' : 'b898_saldo'); } catch (eC) {}\n"
      "        R.fim = 'régua completa (o saldo voltou em ' + rptDM893(+R.sv898) + (aj898 ? ' e o banco pede ajustar o refin → agente chamado' : via898 ? ' → cliente avisado' : ' → agente chamado para avisar') + '; sem mais mensagens de Dia; B898)'; await grava();\n"
      "        await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: o saldo voltou (' + (R.svDe898 || '') + ') → ' + (aj898 ? 'o banco pede ajustar o refin: agente chamado, nada vai ao cliente' : via898 ? 'cliente avisado (' + via898 + ')' : 'agente chamado para avisar') + ' e a régua encerra, sem mensagem de Dia depois do saldo (B898)'); continue; }\n"
      "      if (b893p && R.pz893) {")
P.append((V8, N8))

# ---- 8. régua: linha que já está depois do saldo (sem a passagem ter sido vista) não recebe mensagem de Dia ----
V9 = "      /* Dias 1 a 5 */\n      while (+R.passo + 1 < 5 && ag >= rptUtil(base54, +R.passo + 2)) R.passo = +R.passo + 1;"
N9 = ("      if (b898s && !R.sv898 && rptJaVoltou898(R)) { try { await cntMais(env, 'b898_jadepois'); } catch (eC) {} const s898 = String((R.st || {})[R.id] || '').slice(0, 40); R.svDe898 = s898; R.fim = 'régua completa (a portabilidade já passou do saldo → sem mensagens de Dia; B898)'; await grava(); await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: a portabilidade já passou do saldo (\"' + s898 + '\") → a régua encerra sem mandar mensagem de Dia (B898)'); continue; }   /* B898 */\n"
      "      if (fw898) { R.prox = fw898; delete R.fw898; await grava(); continue; }   /* B898: acordada só para a régua olhar — a mensagem de Dia sai no dia e na hora dela (a linha volta a dormir até lá) */\n"
      + V9)
P.append((V9, N9))

for i, (v, n) in enumerate(P, 1):
    c = s.count(v)
    assert c == 1, f'trecho {i}: aparece {c} vez(es)'
    s = s.replace(v, n)
arq.write_text(s, encoding='utf-8')
out = raiz / 'tools' / 'deploy' / 'publicar' / 'b898.json'
out.write_text(json.dumps([[v, n] for v, n in P], ensure_ascii=False, indent=0), encoding='utf-8')
print('ok', len(P), 'trechos ·', out)
