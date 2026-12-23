#!/usr/bin/env python3
# Gera tools/deploy/publicar/b828.json e aplica em nuvem/worker.js
# B828 (Stefany 23/12 13:28 "Sim", item 5 — pergunta feita às 11:47 depois do pedido dela das 11:20 "de ontem com margem e
# sem follow-up de hoje… para não perdermos clientes com potencial"): FOLLOW-UP DA MANHÃ PELO WHATSAPP WEB QUANDO A
# JANELA DO ZAP ESTÁ FECHADA.
# COMO ERA: o follow-up da manhã (conversas de ontem) lia a conversa e, se a última mensagem do cliente tinha mais de
# 23,5 h, marcava "janela fechada" e não mandava nada — em 23/12 foram 57 de 245 conversas.
# COMO FICA (só para conversa do Zap, e só nas fases que já têm TEXTO PADRÃO):
#  - fase "link" (mandamos link e ele não assinou; link conferido no New Corban, como no Zap) e fase "simulação"
#    (mandamos simulação): o MESMO texto do follow-up vai para a fila do robô do WhatsApp Web (com o rodapé de sempre,
#    que leva o cliente de volta ao WhatsApp oficial);
#  - fase sem texto padrão (em que o agente escreveria): continua "janela fechada" — o agente não escreve pelo
#    WhatsApp Web;
#  - ritmo: no máximo FUPM_WA_VOLTA (2) por volta do follow-up e FUPM_WA_DIA (25) por dia; os que não couberem na
#    volta ficam para a seguinte (a conversa é relida antes de mandar: se o cliente falou hoje, não vai);
#  - não manda: robô do WhatsApp Web parado (espera ele voltar, até 12:10), cliente com etiqueta "quer cancelar",
#    telefone que já tem mensagem nossa de hoje na fila do WhatsApp Web (desbloqueio, anuência, pago…), link que
#    não confere mais.
# Nenhum texto novo: são os dois textos do follow-up da manhã que já saem pelo Zap.
# CHAVES: B828 = 0 volta ao "janela fechada" de antes · FUPM_WA_VOLTA · FUPM_WA_DIA.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

NOVO = r"""
/* B828 (Stefany 23/12 13:28 'Sim'; pedido dela de 11:20 'de ontem com margem e sem follow-up de hoje… para não perdermos clientes com potencial'): follow-up da manhã de quem está com a janela de 24 h do Zap FECHADA vai pela fila do robô do WhatsApp Web, com o MESMO texto padrão do Zap (fases 'link' e 'sim'; a fase sem texto padrão continua 'janela fechada'). Ritmo: FUPM_WA_VOLTA (2) por volta e FUPM_WA_DIA (25) por dia. Não manda com o robô parado, etiqueta 'quer cancelar', telefone que já tem mensagem nossa de hoje na fila do WhatsApp Web, ou link que não confere mais. B828 = 0 volta ao de antes */
async function fupmWa828(env, o) { try { const { fone, nm, P, F, ag, dia } = o; if (!env.DB || !/^55\d{10,11}$/.test(String(fone || ''))) return { ok: 0, m: 'telefone inválido' };
  try { if (String(env.B773 || '1') !== '0' && await cancel773(env, fone)) return { ok: 0, m: 'etiqueta 00 K (quer cancelar)' }; } catch (e) {}
  let tx = ''; if (F.f === 'link') { const v9 = await fupmLinkVivo(env, P, F.link); if (!v9 || !v9.ok) return { ok: 0, m: 'link não conferido: ' + String((v9 && v9.m) || '?').slice(0, 44) }; tx = zelSaud() + (nm ? ', ' + nm : '') + '! 😊 A sua proposta' + (P && (P.libReal || P.lib) && P.link === F.link ? ' de *R$ ' + (P.libReal || P.lib) + '*' : '') + ' continua pronta, só falta você confirmar pelo celular. É rapidinho 👇\n' + F.link; } else if (F.f === 'sim') tx = ZEL_TX.s2(); else return { ok: 0, m: 'sem texto padrão para esta fase' };
  const kN = 'fupmwa_n:' + dia; let nD = 0; try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(kN, ag).first(); nD = +(r && r.v) || 0; } catch (e) {} const teto = Math.max(1, Math.min(80, +env.FUPM_WA_DIA || 25)); if (nD >= teto) return { ok: 0, m: 'teto de ' + teto + ' por dia no WhatsApp Web' };
  const f9 = f13(fone), h = 'FUPMWA_' + f9.slice(-8) + '_' + dia; let W = []; try { const rw = await env.DB.prepare("SELECT v FROM kv WHERE k = 'wa_ord'").first(); W = JSON.parse((rw && rw.v) || '[]').filter(x => x && ag - (+x.t || 0) < 12 * 3600000); } catch (e) { W = []; }
  if (W.some(x => x && String(x.fone || '').replace(/\D/g, '').slice(-8) === f9.slice(-8))) return { ok: 0, m: 'já tem mensagem nossa de hoje na fila do WhatsApp Web' };
  W.push({ h, fone: f9, nome: String(nm || (P && (P.nm || P.nome)) || ''), texto: tx, t: ag }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('wa_ord', JSON.stringify(W.slice(-50)), ag + 864e5).run();
  try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(kN, String(nD + 1), ag + 2 * 864e5).run(); } catch (e) {} try { await cntMais(env, 'b828_wa'); } catch (e) {}
  return { ok: 1, h };
  } catch (e) { return { ok: 0, m: 'erro ' + String((e && e.message) || e).slice(0, 50) }; } }"""

T = [
  # 1) a volta sabe quantos pode mandar pelo WhatsApp Web e se o robô está vivo
  ["const maxN = Math.max(1, Math.min(30, +env.FUP_MANHA_N || 10)); let n = 0, env9 = 0;",
   "const maxN = Math.max(1, Math.min(30, +env.FUP_MANHA_N || 10)); let n = 0, env9 = 0; const b828 = String(env.B828 || '1') !== '0', maxW828 = Math.max(1, Math.min(6, +env.FUPM_WA_VOLTA || 2)); let wa828 = 0; if (b828) { try { const rb8 = await env.DB.prepare(\"SELECT v FROM kv WHERE k = 'batida_viva'\").first(); if (ag - (Number(rb8 && rb8.v) || 0) > 3 * 60000) wa828 = maxW828; } catch (e) { wa828 = maxW828; } }   /* B828: robô do WhatsApp Web parado → nada vai para a fila nesta volta */"],
  # 2) quem já está marcado para o WhatsApp Web não é relido quando a cota da volta acabou
  ["if (R0 && (+R0.k || 0) >= 5) continue; const bm = /^bm:/.test(conv); if (!bm && hm < 9 * 60 + 35) continue; n++;",
   "if (R0 && (+R0.k || 0) >= 5) continue; const bm = /^bm:/.test(conv); if (!bm && hm < 9 * 60 + 35) continue; if (b828 && R0 && R0.wa828 && wa828 >= maxW828) continue; n++;"],
  # 3) janela do Zap fechada: fases com texto padrão vão pela fila do WhatsApp Web
  ["if (ag - F.tU > 23.5 * 3600000) { res(fone, 'janela fechada'); continue; }",
   "if (ag - F.tU > 23.5 * 3600000) { if (b828 && !bm && (F.f === 'link' || F.f === 'sim')) { if (wa828 >= maxW828) { L.r[fone.slice(-8)] = { r: 'tentar: WhatsApp Web na próxima volta', t: ag, k: (R0 && +R0.k) || 0, wa828: 1 }; continue; } const r828 = await fupmWa828(env, { fone, nm: String(P9.nm || '').split(' ')[0], P, F, ag, dia }); if (r828.ok) { wa828++; env9++; res(fone, 'enviado pelo WhatsApp Web (janela do Zap fechada, ' + F.f + ')'); await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ pelo WhatsApp Web (janela do Zap fechada, ' + F.f + ') → na fila do robô (B828)'); continue; } res(fone, 'janela fechada (' + String(r828.m || 'WhatsApp Web não saiu').slice(0, 70) + ')'); continue; } res(fone, 'janela fechada'); continue; }   /* B828 */"],
  # 4) a função nova
  ["\nasync function fupmRoda(env) {",
   NOVO + "\nasync function fupmRoda(env) {"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'async function fupmWa828(' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b828.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
