#!/usr/bin/env python3
# Gera tools/deploy/publicar/b893.json e aplica no nuvem/worker.js.
# B893 (Stefany 24/12 10:15 "Sim" às duas mudanças da régua da portabilidade, depois da pergunta das 09:00
#  "todo mundo com portabilidade em andamento recebeu mensagem?"):
#  (1) PAUSA: cliente que fala de oferta do banco antigo / desistência (a palavra "proposta" já bastava) encerrava a régua
#      para sempre. Agora a régua PAUSA até a nossa resposta e depois segue. Chave B893_PAUSA = 0.
#  (2) CONTAGEM: os 5 dias úteis contam do ENVIO À CIP, mesmo quando a régua começou depois dele. Chave B893_CIP = 0.
#  B893 = 0 desliga as duas. Nenhum texto novo a cliente.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
arq = raiz / 'nuvem' / 'worker.js'
s = arq.read_text(encoding='utf-8')
P = []

# ---- 1. funções novas (antes dos textos da régua) ----
V1 = "const RPT_TX = {\n"
FUN = r"""/* B893 (Stefany 24/12 10:15 'Sim', depois de 'todo mundo com portabilidade em andamento recebeu mensagem?' 09:00 — conferido: réguas encerradas para sempre porque o cliente escreveu a palavra 'proposta' ('Pode enviar as outras propostas?'), e trocas que foram à CIP ANTES de a régua começar contavam do Dia 0 da régua: 'Dia 2 de 5 · até 30/12' quando era o 3º dia e o prazo era 29/12; regra de 22/12: 'começar a partir do momento em que o banco enviou o pedido de saldo').
   (1) PAUSA (B893_PAUSA = 0 desliga): oferta do banco antigo / desistência → o agente é chamado e a Stefany avisada como sempre, mas a régua só PAUSA: espera a NOSSA resposta na conversa (no mínimo 30 min) e segue do dia certo. 24 h sem resposta nossa → chama o agente de novo (1 vez); 48 h → segue assim mesmo (a régua nunca mais morre calada). No funil o card fica em 'Risco' enquanto durar a pausa.
   (2) CONTAGEM (B893_CIP = 0 desliga): a conta dos 5 dias úteis parte do envio à CIP, mesmo anterior ao Dia 0. No C6 o momento exato vem das observações do New Corban ('Data/Hora de Envio', 1 leitura por troca); banco que informa a data de retorno do saldo (FACTA, Quali): o Dia 5 é essa data. A 1ª mensagem de Dia nunca sai no mesmo dia do Dia 0; prazo já vencido → nenhuma mensagem de Dia ('hoje termina o prazo' atrasado seria mentira) e a régua fecha como completa. O funil usa a mesma conta.
   B893 = 0 desliga tudo. Nenhum texto novo a cliente. */
const b893P = env => String((env && env.B893) || '1') !== '0' && String((env && env.B893_PAUSA) || '1') !== '0';
const b893C = env => String((env && env.B893) || '1') !== '0' && String((env && env.B893_CIP) || '1') !== '0';
const rptDia893 = t => { const d = new Date(+t - 3 * 3600000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };   /* o dia (de Brasília) de um instante */
const rptDM893 = t => { const d = new Date(+t - 3 * 3600000); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const rptEhUtil893 = t => { const d = new Date(+t - 3 * 3600000); const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 13, 0, 0)); const w = x.getUTCDay(); return w !== 0 && w !== 6 && !rptFer(x); };   /* hoje (Brasília) é dia útil? */
const rptAntes893 = (t0, k) => { let d = new Date(+t0 - 3 * 3600000); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 13, 0, 0)); let n = 0; while (n < k) { d = new Date(d.getTime() - 86400000); const w = d.getUTCDay(); if (w !== 0 && w !== 6 && !rptFer(d)) n++; } return d.getTime(); };   /* k-ésimo dia útil ANTES do dia de t0, às 10h de Brasília (o inverso do rptUtil) */
const rptEnvio893 = L => { let t = 0; for (const tx of (L || [])) { const re = /Data\/Hora\s+de\s+Envio:\s*(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/gi; let m; while ((m = re.exec(String(tx || '')))) { const x = Date.UTC(+m[3], +m[2] - 1, +m[1], (m[4] !== undefined ? +m[4] : 12) + 3, +(m[5] || 0)); if (x > t) t = x; } } return t; };   /* observações do New Corban (C6) → o último envio à CIP; 0 = não tem */
const rptBase893 = (R, on) => { const d0 = +(R && R.d0) || 0, cip = +(R && R.cip) || 0, ret = +(R && R.ret) || 0; if (!on) return cip ? Math.max(cip, d0) : d0; return cip || (ret ? rptAntes893(ret, 5) : 0) || d0; };   /* de onde partem os 5 dias úteis */
"""
P.append((V1, FUN + V1))

# ---- 2. funil: card em 'Risco' durante a pausa e a mesma conta de dias ----
V2 = "function pfFase(R, ag, lt) { if (!R) return ''; const f = String(R.fim || '');"
P.append((V2, "function pfFase(R, ag, lt, c893) { if (!R) return ''; const f = String(R.fim || '');"))
V3 = "  if (R.na815) return '';\n  const urg = k =>"
P.append((V3, "  if (R.na815) return '';\n  if (!f && R.pz893) return 'risco';   /* B893: régua em pausa por oferta/desistência */\n  const urg = k =>"))
V4 = "  const base = Math.max(+R.cip || 0, +R.d0 || 0) || +R.ass || +R.cria || ag; let n = 0;"
P.append((V4, "  const base = rptBase893(R, !!c893) || +R.ass || +R.cria || ag; let n = 0;   /* B893: a mesma conta da régua */"))
V5 = "let k = pfFase(R, ag, LT[String(R.num || '')] || []);"
P.append((V5, "let k = pfFase(R, ag, LT[String(R.num || '')] || [], b893C(env));"))

# ---- 3. régua: chaves no começo da volta ----
V6 = "const b818 = String(env.B818 || '1') !== '0', lot818 = Math.max(2, Math.min(60, +env.RPT_ST_LOTE || 12)); let st818 = 0;   /* B818 */"
P.append((V6, V6 + " const b893p = b893P(env), b893c = b893C(env);   /* B893 */"))

# ---- 4. régua: a data de retorno do saldo que o banco informa (ou muda) depois que a régua nasceu ----
V7 = "if (id === R.id && !R.num && br.proposal_number) { R.num = String(br.proposal_number); R.c6 = /\\bc6\\b/i.test(String(((d.proposal || {}).bank || {}).name || '')) ? 1 : 0; }   /* B654 */"
P.append((V7, V7 + " if (b893c && id === R.id) { const r893 = Date.parse(String((d.dates || {}).balance_return_date || '').slice(0, 10) + 'T13:00:00Z') || 0; if (r893 && r893 !== +R.ret) R.ret = r893; }   /* B893: a data de retorno do saldo pode aparecer (ou mudar) depois */"))

# ---- 5. régua: oferta/desistência → pausa ----
V8 = "{ await agente('o cliente escreveu \"' + t.slice(0, 120) + '\" (oferta do banco de origem / desistência). Pedir a proposta do banco para comparar e tentar melhorar; não deu → avisar a Stefany.'); try { await avisaNtfy(env, 'Port ' + (R.nm || '') + ': cliente falou de oferta/desistência', '\"' + t.slice(0, 160) + '\"'); } catch (e) {} await fim('cliente falou de oferta/desistência'); R.parou = 1; break; }"
N8 = "{ await agente('o cliente escreveu \"' + t.slice(0, 120) + '\" (oferta do banco de origem / desistência). Pedir a proposta do banco para comparar e tentar melhorar; não deu → avisar a Stefany.'); if (b893p) { if (!R.pz893) { try { await avisaNtfy(env, 'Port ' + (R.nm || '') + ': cliente falou de oferta/desistência', '\"' + t.slice(0, 160) + '\"'); } catch (e) {} R.pzT893 = ag; delete R.pzR893; try { await cntMais(env, 'b893_pausa'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: cliente falou de oferta/desistência → a régua PAUSA até a nossa resposta e depois segue (B893)'); } R.pz893 = x.t; continue; }   /* B893: pausa em vez de encerrar; 1 aviso à Stefany por pausa */ try { await avisaNtfy(env, 'Port ' + (R.nm || '') + ': cliente falou de oferta/desistência', '\"' + t.slice(0, 160) + '\"'); } catch (e) {} await fim('cliente falou de oferta/desistência'); R.parou = 1; break; }"
P.append((V8, N8))

# ---- 6. régua: enquanto dura a pausa ----
V9 = "      if (hh < 8 || hh >= 21) { R.prox = f2Prox8(ag); await grava(); continue; }\n      /* Dia 0 */\n"
N9 = ("      if (hh < 8 || hh >= 21) { R.prox = f2Prox8(ag); await grava(); continue; }\n"
      "      if (b893p && R.pz893) { const t893 = +R.pzT893 || ag, resp893 = L.some(x => !x.u && x.t > +R.pz893), h893 = (ag - t893) / 3600000;   /* B893: pausa por oferta/desistência */\n"
      "        if (h893 < 0.5 || (!resp893 && h893 < 48)) { if (!resp893 && h893 >= 24 && !R.pzR893) { R.pzR893 = ag; try { await cntMais(env, 'b893_denovo'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: pausa há mais de 24 h sem resposta nossa na conversa → chamo o agente de novo (B893)'); await agente('o cliente falou de oferta do banco de origem / desistência há mais de 24 h e a conversa segue SEM resposta nossa. Responder agora: pedir a proposta do banco para comparar e tentar melhorar; não deu → avisar a Stefany.'); } R.prox = ag + (h893 < 2 ? 30 : 120) * 60000; await grava(); continue; }\n"
      "        await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: pausa encerrada — ' + (resp893 ? 'já respondemos ao cliente' : 'ninguém respondeu em 48 h') + ' → a régua segue (B893)'); try { await cntMais(env, resp893 ? 'b893_segue' : 'b893_semresp'); } catch (eC) {} delete R.pz893; delete R.pzT893; delete R.pzR893; if (!rptEhUtil893(ag)) { R.prox = rptUtil(ag, 1); await grava(); continue; } }   /* pausa que acaba no fim de semana ou feriado: a mensagem de Dia espera o próximo dia útil às 10h */\n"
      "      /* Dia 0 */\n")
P.append((V9, N9))

# ---- 7. régua: de onde a conta parte ----
V10 = "      if (R.cip) base54 = Math.max(+R.cip, +R.d0);\n      /* Dias 1 a 5 */\n"
N10 = ("      if (b893c && R.c6 && R.cip && !R.cipOk893 && ag - (+R.cipV893 || 0) > 6 * 3600000) {   /* B893: o momento exato do envio à CIP está nas observações do New Corban; 1 leitura por troca (de novo só 6 h depois, enquanto a data não aparece) */\n"
       "        if (b818 && st818 >= lot818) { R.prox = ag + 60000; await grava(); continue; }   /* orçamento de leituras da volta (B818) */\n"
       "        st818++; let e893 = 0, ok893 = false; try { const ob9 = await ncReq2(env, 'GET', '/proposals/' + R.id + '/observations'); ok893 = !!(ob9 && Array.isArray(ob9.data)); e893 = rptEnvio893(((ob9 && ob9.data) || []).map(o => (o && o.text) || '')); } catch (e9) {}\n"
       "        if (!ok893) { R.cipF893 = (+R.cipF893 || 0) + 1; if (R.cipF893 < 3) { R.prox = ag + 3 * 60000; await grava(); continue; } delete R.cipF893; R.cipV893 = ag; }   /* 3 leituras sem resposta → segue com a data que tem e tenta de novo em 6 h */\n"
       "        else { delete R.cipF893; R.cipV893 = ag; if (e893) { R.cipOk893 = 1; if (rptDia893(e893) !== rptDia893(+R.cip)) { try { await cntMais(env, 'b893_cip'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: C6 ' + R.num + ' foi à CIP em ' + rptDM893(e893) + ' (New Corban) e a régua contava de ' + rptDM893(+R.cip) + ' → contagem corrigida (B893)'); } R.cip = e893; } } }\n"
       "      base54 = rptBase893(R, b893c);   /* B893: parte do envio à CIP (ou da data de retorno do saldo que o banco informou), mesmo anterior ao Dia 0; desligado = como antes */\n"
       "      if (b893c && base54 < +R.d0 && ag < rptUtil(+R.d0, 1)) { R.prox = rptUtil(+R.d0, 1); await grava(); continue; }   /* B893: a 1ª mensagem de Dia nunca sai no mesmo dia do Dia 0 — vai no dia útil seguinte, já com o número certo */\n"
       "      if (b893c && +R.passo < 5 && rptDia893(ag) > rptDia893(rptUtil(base54, 5))) { try { await cntMais(env, 'b893_venceu'); } catch (eC) {} await fim('régua completa (o prazo dos 5 dias úteis venceu em ' + rptDM893(rptUtil(base54, 5)) + ', contado do envio à CIP → nenhuma mensagem de Dia atrasada; B893)'); continue; }\n"
       "      /* Dias 1 a 5 */\n")
P.append((V10, N10))

for i, (v, n) in enumerate(P, 1):
    c = s.count(v)
    assert c == 1, f'trecho {i}: aparece {c} vez(es)'
    s = s.replace(v, n)
arq.write_text(s, encoding='utf-8')
out = raiz / 'tools' / 'deploy' / 'publicar' / 'b893.json'
out.write_text(json.dumps([[v, n] for v, n in P], ensure_ascii=False, indent=0), encoding='utf-8')
print('ok', len(P), 'trechos ·', out)
