#!/usr/bin/env python3
# Gera tools/deploy/publicar/b890.json e aplica em nuvem/worker.js
# B890 (plantão do engenheiro 24/12, rodada das 09:53) — três defeitos pequenos, nenhum texto a cliente:
# 1. Aviso FALSO "⚠️ FOLLOW-UP DA MANHÃ NÃO SAIU" todo dia às 9h30: o follow-up das conversas do Zap só começa às 9h35 (regra da própria
#    rotina), e o alarme conferia às 9h30 se alguém já tinha recebido. Com conversa do Zap na lista o alarme passa para as 10h05.
# 2. ROBO_REFIN: a trava de 30 min por contrato era gravada ANTES de simular; quando a simulação não saía (New Corban no limite,
#    FullConsig fora, faltou a parcela), o novo pedido do agente para o mesmo contrato era ignorado em silêncio e ia para a fila do robô
#    (24/12: cliente esperou 40 min). Agora a trava é solta quando o pedido segue para a tela.
# 3. Fila automática de documentos: "o cliente mandou 3 arquivos seguidos" era registrado a cada 2 min por até 48 h (enchia o registro
#    de avisos) e o item continuava na fila mesmo depois de o agente escolher as fotos. Agora avisa uma vez, não relê a conversa inteira
#    por isso, e o item sai da fila quando o pedido de anexar da proposta já existe (fotos escolhidas ou robô anexou).
# Chave B890 = 0 desliga tudo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
# 1. alarme do follow-up da manhã
T.append(["""  if (hm >= 9 * 60 + 30 && !L.av.alarme) { const c = conta(); if (c.total > 3 && c.enviados + c.agente === 0) { L.av.alarme = ag; await salva(); try { await avisaNtfy(env, '⚠️ FOLLOW-UP DA MANHÃ NÃO SAIU', 'já passou das 9h30 e nenhuma das ' + c.total + ' conversas de ontem recebeu o follow-up: ' + txr(c)); } catch (e) {} } }""",
"""  const a890 = fupmAlarme890(env, L, hm); if (a890.ok && !L.av.alarme) { const c = conta(); if (c.total > 3 && c.enviados + c.agente === 0) { L.av.alarme = ag; await salva(); try { await avisaNtfy(env, '⚠️ FOLLOW-UP DA MANHÃ NÃO SAIU', 'já passou das ' + a890.tx + ' e nenhuma das ' + c.total + ' conversas de ontem recebeu o follow-up: ' + txr(c)); } catch (e) {} } }   /* B890 */"""])
T.append(["""async function fupmRoda(env) { try { if (String(env.FUP_MANHA || '1') === '0' || !env.DB) return 0;""",
"""/* B890 (plantão 24/12): o alarme "FOLLOW-UP DA MANHÃ NÃO SAIU" conferia às 9h30, mas as conversas do Zap só entram no follow-up às 9h35 → com a lista só do Zap o aviso saía todo dia, falso. Com conversa do Zap na lista o alarme confere às 10h05 (30 min depois do começo). B890 = 0 volta às 9h30 */
function fupmAlarme890(env, L, hm) { const zap = String((env && env.B890) || '1') !== '0' && ((L && L.c) || []).some(x => x && !/^bm:/.test(String(x[1] || ''))); return { ok: hm >= (zap ? 10 * 60 + 5 : 9 * 60 + 30), tx: zap ? '10h05' : '9h30' }; }
async function fupmRoda(env) { try { if (String(env.FUP_MANHA || '1') === '0' || !env.DB) return 0;"""])
# 2. ROBO_REFIN: trava solta quando segue para a tela
T.append(["""const kR = 'robor_' + String(fone) + '_' + q.contrato; if (await kvGet1438(env, kR)) return 0; await kvPut1438(env, kR, '1', { expirationTtl: 1800 });
  const tela = async m => { await log(env, 'f2', f4 + ' ROBO_REFIN: ' + String(m).slice(0, 140) + ' → segue para a tela'); return 0; };""",
"""const kR = 'robor_' + String(fone) + '_' + q.contrato; const b890 = String((env && env.B890) || '1') !== '0'; const v890 = await kvGet1438(env, kR); if (v890 && !(b890 && String(v890) === 'livre')) return 0; await kvPut1438(env, kR, '1', { expirationTtl: 1800 });
  const tela = async m => { if (b890) { try { await kvPut1438(env, kR, 'livre', { expirationTtl: 60 }); } catch (e890) {} }   /* B890 (plantão 24/12, falha 4024): a trava de 30 min era gravada antes de simular; sem simulação (New Corban no limite, FullConsig fora, faltou dado) o novo pedido do mesmo contrato era ignorado em silêncio e ia para a fila do robô. Agora quem segue para a tela solta a trava: o próximo pedido simula de novo */ await log(env, 'f2', f4 + ' ROBO_REFIN: ' + String(m).slice(0, 140) + ' → segue para a tela' + (b890 ? ' (pedido de novo do mesmo contrato simula outra vez)' : '')); return 0; };"""])
# 3. fila automática de documentos
T.append(["""if (!A || !A.arqs) { it.lerr = (!A || (A.erro && !A.vazio)) ? 1 : 0; if (A && A.erro && !A.vazio) await log(env, 'aviso', 'documento ' + it.banco + ' ' + it.num + ' (automático): ' + String(A.erro).slice(0, 90) + (String(env.DOC_RELEIA || '1') !== '0' ? ' → tento ler de novo a conversa INTEIRA a cada 2 min (os arquivos que o cliente já mandou contam)' : '')); return ''; } it.lerr = 0;""",
"""if (!A || !A.arqs) { it.lerr = (!A || (A.erro && !A.vazio)) ? 1 : 0; const e890 = !!(A && A.escolha) && String((env && env.B890) || '1') !== '0', ja890 = e890 && !!it.esc890; if (e890 && !it.esc890) it.esc890 = Date.now();   /* B890 (plantão 24/12): "mandou 3 arquivos seguidos" não é leitura que falhou — a conversa FOI lida e o agente já foi chamado para escolher (B711). Avisa uma vez só por proposta (antes: a cada 2 min por até 48 h) e a varredura não relê a conversa inteira por isso */ if (A && A.erro && !A.vazio && !ja890) await log(env, 'aviso', 'documento ' + it.banco + ' ' + it.num + ' (automático): ' + String(A.erro).slice(0, 90) + (e890 ? ' → espero a escolha das fotos; aviso uma vez só (B890)' : String(env.DOC_RELEIA || '1') !== '0' ? ' → tento ler de novo a conversa INTEIRA a cada 2 min (os arquivos que o cliente já mandou contam)' : '')); return ''; } it.lerr = 0;"""])
T.append(["""async function docQuerVarre(env) { try { if (String(env.DOC_AUTO || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const L = await docQuerLe(env); if (!L.length) return 0; const ag = Date.now(); const fica = []; let n = 0, mud = false;
    for (const it of L) { if (!it || !it.num || ag - (+it.t || 0) > 48 * 3600000) { mud = true; continue; }""",
"""/* B890: a proposta já tem pedido de anexar (doc_pend) feito DEPOIS de entrar na fila automática, com as fotos escolhidas pelo agente ou com o robô já tendo anexado → a fila automática não tem mais o que fazer por ela */
function docQuerSai890(P, it) { try { return (P || []).some(x => x && String(x.num || x.id || '') === String(it.num) && String(x.banco || '') === String(it.banco || '') && Math.max(+x.t || 0, +x.t0 || 0) >= (+it.t || 0) && ((Array.isArray(x.escolha) && x.escolha.length > 0) || +x.rb === 2)); } catch (e) { return false; } }
async function docQuerVarre(env) { try { if (String(env.DOC_AUTO || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const L = await docQuerLe(env); if (!L.length) return 0; const ag = Date.now(); const fica = []; let n = 0, mud = false; let P890 = null; if (String((env && env.B890) || '1') !== '0') { try { P890 = await docLe(env); } catch (e890) { P890 = null; } }
    for (const it of L) { if (!it || !it.num || ag - (+it.t || 0) > 48 * 3600000) { mud = true; continue; } if (P890 && docQuerSai890(P890, it)) { mud = true; try { await log(env, 'aviso', 'documento ' + it.banco + ' ' + it.num + ' (automático): o pedido de anexar desta proposta já existe (fotos escolhidas ou robô anexou) → sai da fila automática (B890)'); await cntMais(env, 'b890_sai'); } catch (e890) {} continue; }"""])
T.append(["""if (await docAutoTenta(env, it, it.releia ? 0 : +it.t - 5 * 60000)) continue; if (it.releia && !it.lerr) it.releia = 0; fica.push(it); }""",
"""if (await docAutoTenta(env, it, it.releia ? 0 : +it.t - 5 * 60000)) continue; if (it.releia && (!it.lerr || (it.esc890 && String((env && env.B890) || '1') !== '0'))) it.releia = 0; fica.push(it); }"""])
s = W.read_text(encoding='utf-8')
assert 'B890' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b890.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
