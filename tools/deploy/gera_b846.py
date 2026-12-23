#!/usr/bin/env python3
# Gera tools/deploy/publicar/b846.json e aplica em nuvem/worker.js
# B846 — RECADO CONTRA GOLPE NO PÓS-VENDA (Stefany 23/12 16:47: "depois de todas aquelas mensagens… vídeo, depoimento,
# avaliação, a gente vai mandar para ele um recado… uns 30 minutos depois da última mensagem do nosso fluxo de pós-venda…
# caso alguém entre em contato… falando que a parcela ficou maior, que tem que devolver uma parte do valor, pagar um seguro…
# isso é tentativa de golpe… nunca devolver nada do valor"; texto aprovado às 16:53: "sim").
# COMO FUNCIONA (chave B846; 0 desliga):
#  - quando a avaliação (/102 + /103) sai — pela nuvem no pós-pagamento, pelo pedido AVALIACAO do agente, ou quando a nuvem
#    vê que ela já está na conversa — o recado fica marcado para GOLPE_MIN (30) minutos depois;
#  - na hora marcada, das 8h às 21h: se a conversa andou depois (mensagem nossa ou do cliente), o recado espera 30 minutos
#    de silêncio; se o recado já está na conversa, não repete; cliente da lista de não mexer não recebe;
#  - sai uma vez por cliente (marca de 180 dias); não saiu (janela de 24 h fechada, por exemplo) → tenta de novo em 1 h,
#    até 3 vezes; depois de 2 dias desiste. Deixa nota na conversa quando envia.
#  - conversa do Botmaker (descontinuado) não entra.
# O texto é o aprovado pela Stefany, sem tirar nem pôr.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

TEXTO = ("'🔒 *Um recado importante para a sua segurança' + (nm ? ', ' + nm : '') + '*\\n\\n"
         "Agora que o seu empréstimo foi pago, pode aparecer alguém entrando em contato dizendo que:\\n"
         "• a sua parcela ficou maior que o normal ou teve um \"ajuste\";\\n"
         "• você precisa *devolver* uma parte do valor para corrigir a parcela;\\n"
         "• tem que pagar *seguro, taxa, multa* ou fazer um *estorno*.\\n\\n"
         "⚠️ *Isso é tentativa de golpe.*\\n\\n"
         "✅ *Nunca devolva nenhum valor*, para ninguém.\\n"
         "✅ *Nunca faça PIX, transferência ou pagamento* de seguro, taxa, multa ou estorno.\\n"
         "✅ Não acredite em quem disser que a parcela mudou e que você precisa devolver dinheiro para acertar.\\n\\n"
         "A Dinseguro e o banco *nunca pedem dinheiro de volta* nem pagamento nenhum. Se alguém te pedir, não pague e me chama aqui antes 💙'")

AJUDA = (
  "/* B846 RECADO CONTRA GOLPE (Stefany 23/12 16:47 e 16:53 'sim' ao texto): 30 min (GOLPE_MIN) depois da avaliação do pós-venda, das 8h às 21h, uma vez por cliente, a nuvem avisa que pedido de devolução de valor, seguro, taxa, multa, estorno ou 'ajuste de parcela' é tentativa de golpe. Marcado quando a /102 + /103 sai (nuvem ou pedido AVALIACAO do agente) ou quando a nuvem vê que já está na conversa; se a conversa andou, espera 30 min de silêncio. B846 = 0 desliga. */\n"
  "const b846On = env => String((env && env.B846) || '1') !== '0';\n"
  "const golpeMin846 = env => Math.max(5, Math.min(240, +(env && env.GOLPE_MIN) || 30));\n"
  "const GOLPE_TX846 = nm => " + TEXTO + ";\n"
  "const GOLPE_RE846 = /Isso é tentativa de golpe|recado importante para a sua seguran[çc]a/i;\n"
  "async function golpeAgenda846(env, P, ag, origem) { try { if (!b846On(env) || !env.DB || !P || !P.sid || /^bm:/.test(String(P.sid)) || /^bm:/.test(String(P.conv || ''))) return 0; const f = String(P.fEnvio || P.fone || '').replace(/\\D/g, ''); if (!/^55\\d{10,11}$/.test(f)) return 0; const f8 = f.slice(-8); const ja = await env.DB.prepare('SELECT k FROM kv WHERE k IN (?1, ?2)').bind('golpe_ok_' + f8, 'golpe:' + f8).first(); if (ja) return 0; const min = golpeMin846(env); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('golpe:' + f8, JSON.stringify({ t: ag + min * 60000, t0: ag, fone: f, sid: String(P.sid), conv: String(P.conv || ''), nm: String(P.nm || ''), de: String(origem || '') }), ag + 4 * 86400000).run(); await log(env, 'f2', f.slice(-4) + ' RECADO CONTRA GOLPE: marcado para ' + min + ' min depois da avaliação (' + (origem || 'pós-venda') + ') (B846)'); return 1; } catch (e) { return 0; } }\n"
  "async function golpeVarre846(env) { if (!b846On(env) || !env.DB || !env.ZR_API_KEY) return 0; const ag = Date.now(), h = horaBR(); if (h < 8 || h >= 21) return 0; let rs = []; try { rs = ((await env.DB.prepare(\"SELECT k, v FROM kv WHERE k LIKE 'golpe:%' LIMIT 20\").all()).results) || []; } catch (e) { return 0; } let n = 0; const min = golpeMin846(env);\n"
  "  for (const row of rs) { if (n >= 3) break; let G = null; try { G = JSON.parse(row.v); } catch (e) { continue; } if (!G || !G.fone || ag < (+G.t || 0)) continue; const f8 = String(G.fone).slice(-8);\n"
  "    const grava = async () => { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(row.k, JSON.stringify(G), ag + 4 * 86400000).run(); } catch (e) {} };\n"
  "    const fim = async (m, ok) => { try { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(row.k).run(); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('golpe_ok_' + f8, String(ag) + '|' + m, ag + 180 * 86400000).run(); } catch (e) {} await log(env, 'f2', String(G.fone).slice(-4) + ' RECADO CONTRA GOLPE: ' + m + ' (B846)'); if (ok) { try { await cntMais(env, 'b846_enviado'); } catch (e) {} } };\n"
  "    try { if (ag - (+G.t0 || 0) > 2 * 86400000) { await fim('2 dias sem conseguir mandar → desisti'); continue; } if (await naoMexe(env, G.fone)) { await fim('cliente na lista de não mexer → não mandei'); continue; }\n"
  "      let ms = null; if (/^[0-9a-f]{24}$/i.test(String(G.conv))) { try { const g = await zrGet(env, '/api/v2/conversations/' + G.conv + '/messages'); if (g && g.http === 200 && g.j) ms = g.j.messages || []; } catch (e) {} }\n"
  "      if (ms) { const T = m => Date.parse(m.createdAt) || 0; const nosso = m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor); if (ms.some(m => nosso(m) && GOLPE_RE846.test(f2TxtMsg(m)))) { await fim('o recado já estava na conversa'); continue; } const ult = Math.max(0, ...ms.filter(m => m && !m.isRemoved && m.autor !== 'system' && m.autor !== 'comentario' && T(m) > (+G.t0 || 0) + 15000).map(T)); if (ult && ag - ult < min * 60000) { G.t = ult + min * 60000; await grava(); continue; } }   /* a conversa andou depois da avaliação (nossa ou do cliente): o recado espera 30 min de silêncio */\n"
  "      const r = await zrEnvia(env, G.sid, G.fone, GOLPE_TX846(G.nm)); if (r && r.ok && !r.dup) { n++; await fim('enviado', 1); try { if (/^[0-9a-f]{24}$/i.test(String(G.conv))) await nvNota(env, { conv: G.conv, fone: G.fone, sid: G.sid }, 'PÓS-VENDA: recado contra golpe enviado (nunca devolver valor nem pagar seguro, taxa, multa ou estorno). Se o cliente perguntar sobre devolução ou \"ajuste de parcela\", responder com o mesmo conteúdo.'); } catch (e) {} continue; }\n"
  "      if (r && r.dup) { await fim('já tinha saído hoje'); continue; } G.n = (+G.n || 0) + 1; if (G.n >= 3) { await fim('não saiu em 3 tentativas (' + String((r && (r.http || r.txt)) || '?').slice(0, 40) + ')'); continue; } G.t = ag + 60 * 60000; await grava(); } catch (e) {} }\n"
  "  return n; }\n"
)

T = [
  # 0) ajudantes
  ["async function f2Pos(env, P) { const ag = Date.now(), h = horaBR(); const S = P.pos = P.pos || { t: ag };",
   AJUDA + "async function f2Pos(env, P) { const ag = Date.now(), h = horaBR(); const S = P.pos = P.pos || { t: ag };"],
  # 1) a nuvem viu que a avaliação já estava na conversa
  ["{ S.p102 = ag; await acaba('pós-pagamento completo (a /102 já estava na conversa)'); return 0; }",
   "{ S.p102 = ag; await acaba('pós-pagamento completo (a /102 já estava na conversa)'); await golpeAgenda846(env, P, ag, 'avaliação já na conversa'); return 0; }"],
  # 2) a nuvem mandou a avaliação
  ["S.p102 = ag; await acaba(r1.ok ? 'pós-pagamento completo: /102 + /103 enviadas' : 'pós-pagamento: a /102 não saiu (' + r1.http + ')'); return 1; }",
   "S.p102 = ag; await acaba(r1.ok ? 'pós-pagamento completo: /102 + /103 enviadas' : 'pós-pagamento: a /102 não saiu (' + r1.http + ')'); if (r1.ok) await golpeAgenda846(env, P, ag, 'avaliação pela nuvem'); return 1; }"],
  # 3) o agente pediu a avaliação
  ["await log(env, 'f2', f4 + ' B707: /102 + /103 enviadas inteiras a pedido do agente' + (r8.ok ? '' : ' (a /103 NÃO saiu: ' + (r8.http || '?') + ')')); return 1; }",
   "await log(env, 'f2', f4 + ' B707: /102 + /103 enviadas inteiras a pedido do agente' + (r8.ok ? '' : ' (a /103 NÃO saiu: ' + (r8.http || '?') + ')')); await golpeAgenda846(env, P, Date.now(), 'avaliação a pedido do agente'); return 1; }"],
  # 4) a volta de 1 em 1 minuto manda os recados da vez
  ["try { await f2VideoVigia(env); } catch (e) {}",
   "try { await f2VideoVigia(env); } catch (e) {} try { await golpeVarre846(env); } catch (e) {}   /* B846 */"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b846.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
