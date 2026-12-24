#!/usr/bin/env python3
# Gera tools/deploy/publicar/b899.json e aplica em nuvem/worker.js
# B899 — FOLLOW-UP DA MANHÃ DO ZAP ANTES DE A JANELA DE 24 H FECHAR
# (Stefany 24/12 09:52: "alguns de ontem do atendimento do Zap Responder não receberam follow-up da manhã, por quê?"; 12:35 "ok").
# O defeito: o follow-up da manhã só começa a olhar as conversas do Zap às 9h35 (para o zelador agir antes) e leva cerca de
# 1 hora para percorrer a lista. Quem falou com a gente na MANHÃ da véspera chega à vez com a janela de 24 h do WhatsApp já
# fechada: o toque vai pelo WhatsApp Web (outro número) ou, sem texto padrão, não vai. Medido em 22, 23 e 24/12: 8, 10 e 9
# clientes por dia estavam com a janela ABERTA às 8h15 e fechada quando a vez chegou.
# Agora, das 8h15 às 9h35, entram primeiro — pela ordem em que a janela fecha — as conversas do Zap cujo cliente escreveu
# pela última vez na véspera até as 11h30 (janela fechando até as 11h de hoje, com a folga de meia hora que a rotina já usa).
# O resto da lista continua às 9h35, igual. A hora da última mensagem do cliente vem do registro que o aviso do Zap grava
# (tabela zj), sem ler conversa a mais.
# Nada muda no que é mandado: mesmo texto, mesma conferência do link no New Corban, mesma regra de "já falou hoje".
# Conversa sem link nem simulação (a que chama o agente): se o zelador acompanha a conversa, ele tem até 30 min antes de a
# janela fechar para agir; se nada saiu, o agente é chamado.
# Chave B899 (0 volta ao de antes).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

BLOCO = (
  "/* B899 (Stefany 24/12 09:52 'alguns de ontem do atendimento do Zap Responder não receberam follow-up da manhã, por quê?'; 12:35 'ok'): o follow-up do Zap só começava às 9h35 (o zelador age antes) e levava 1 h para percorrer a lista → quem tinha falado na MANHÃ da véspera chegava à vez com a janela de 24 h fechada (WhatsApp Web ou nada). Medido em 22, 23 e 24/12: 8, 10 e 9 clientes por dia com a janela aberta às 8h15 e fechada quando a vez chegou. "
  "Agora, das 8h15 às 9h35, entram primeiro — pela ordem em que a janela fecha — as conversas do Zap cujo cliente escreveu pela última vez na véspera até as 11h30 (janela, com a folga de meia hora, fechando até as 11h de hoje). O resto continua às 9h35. A hora da última mensagem vem do registro do aviso do Zap (tabela zj). Mesmo texto, mesma conferência do link, mesma regra de 'já falou hoje'. Conversa sem link nem simulação que o zelador acompanha: ele tem até 30 min antes de a janela fechar; sem nada, o agente é chamado. B899 = 0 volta ao de antes. */ "
  "async function fupmCedo899(env, ag, hm) { const M = new Map(); try { if (String(env.B899 || '1') === '0' || hm >= 9 * 60 + 35 || !env.DB) return M; const d = new Date(ag - 3 * 3600000); const h11 = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 11, 0, 0) + 3 * 3600000;   /* 11h de hoje, hora de Brasília */ "
  "const rs = ((await env.DB.prepare('SELECT fone, tCli FROM zj WHERE tCli > ?1').bind(ag - 23.5 * 3600000).all()).results) || []; const U = new Map(); for (const r of rs) { const k = String(r.fone || '').replace(/\\D/g, '').slice(-8); const t = +r.tCli || 0; if (k.length === 8 && t > 0) U.set(k, Math.max(U.get(k) || 0, t)); }   /* a última mensagem do cliente, nas duas formas do telefone */ "
  "for (const [k, t] of U) if (t + 23.5 * 3600000 < h11) M.set(k, t); } catch (e) {} return M; } "
  "async function zelTem899(env, fone) { try { const f = f13(fone); const a = f.slice(0, 4) + f.slice(5); const r = await env.DB.prepare('SELECT fone FROM zel WHERE fone IN (?1, ?2)').bind(f, a).first(); return !!r; } catch (e) { return false; } }   /* o zelador acompanha esta conversa? */ "
)

T = [
  # 1 — as funções novas, antes da rotina
  ["async function fupmRoda(env) { try { if (String(env.FUP_MANHA || '1') === '0' || !env.DB) return 0;",
   BLOCO + "async function fupmRoda(env) { try { if (String(env.FUP_MANHA || '1') === '0' || !env.DB) return 0;"],
  # 2 — antes das 9h35 entram as conversas do Zap com a janela fechando de manhã, a que fecha primeiro na frente
  ["for (const [fone, conv] of L.c) { if (n >= maxN) break; const R0 = L.r[fone.slice(-8)]; if (R0 && !/^tentar/.test(R0.r)) continue; if (R0 && (+R0.k || 0) >= 5) continue; const bm = /^bm:/.test(conv); if (!bm && hm < 9 * 60 + 35) continue; if (b828 && R0 && R0.wa828 && wa828 >= maxW828) continue; n++;",
   "const cedo899 = await fupmCedo899(env, ag, hm); const ordem899 = cedo899.size ? L.c.slice().sort((a, b) => (cedo899.get(String(a[0]).slice(-8)) || 9e15) - (cedo899.get(String(b[0]).slice(-8)) || 9e15)) : L.c;   /* B899: a janela que fecha primeiro vai na frente */ "
   "for (const [fone, conv] of ordem899) { if (n >= maxN) break; const R0 = L.r[fone.slice(-8)]; if (R0 && !/^tentar/.test(R0.r)) continue; if (R0 && (+R0.k || 0) >= 5) continue; const bm = /^bm:/.test(conv); const c899 = !bm && hm < 9 * 60 + 35; if (c899 && (!cedo899.has(fone.slice(-8)) || (R0 && +R0.d899 > ag))) continue;   /* B899: antes das 9h35 só quem tem a janela fechando de manhã */ if (b828 && R0 && R0.wa828 && wa828 >= maxW828) continue; n++; "
   "if (c899 && !R0) { try { await cntMais(env, 'b899_cedo'); await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ (B899): a janela de 24 h fecha às ' + hm2(cedo899.get(fone.slice(-8)) + 24 * 3600000) + ' → entra antes das 9h35'); } catch (e) {} }"],
  # 3 — conversa sem link nem simulação que o zelador acompanha: ele tem até 30 min antes de a janela fechar
  ["else { await chamaClaude(env, ag, fone, nm, P9.conv, 'FOLLOW-UP DA MANHÃ: cliente de ontem, ninguém falou com ele hoje e a conversa não tem link nem simulação nossa.",
   "else if (c899 && ag < (cedo899.get(fone.slice(-8)) || 0) + 23 * 3600000 && await zelTem899(env, fone)) { const l899 = cedo899.get(fone.slice(-8)) + 23 * 3600000; L.r[fone.slice(-8)] = { r: 'tentar: o zelador acompanha esta conversa; sem nada até ' + hm2(l899) + ', o agente é chamado (B899)', t: ag, k: (R0 && +R0.k) || 0, d899: l899 }; }   /* B899 */ "
   "else { await chamaClaude(env, ag, fone, nm, P9.conv, 'FOLLOW-UP DA MANHÃ: cliente de ontem, ninguém falou com ele hoje e a conversa não tem link nem simulação nossa."],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'fupmCedo899' not in s, 'o worker já tem a B899 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b899.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
