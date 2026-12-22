#!/usr/bin/env python3
# Gera tools/deploy/publicar/b760.json e aplica em nuvem/worker.js (B760: vídeo de depoimento no pós-venda → pedir autorização de divulgação).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "await L('cliente: ' + txt.slice(0, 80));\n  if (ev.message && ev.message.type && ev.message.type !== 'text' && !/button|interactive|quick|reply|template/i.test(String(ev.message.type))) {",
  "await L('cliente: ' + txt.slice(0, 80));\n  try { await dep760(env, ev, fone, fEnvio, sid, conv); } catch (e760) {}   /* B760 */\n  if (ev.message && ev.message.type && ev.message.type !== 'text' && !/button|interactive|quick|reply|template/i.test(String(ev.message.type))) {"
])
T.append([
  "async function trataMiolo(env, ev) {",
  """/* B760 (Stefany 22/12 13:00: "padronize na nuvem do pós-venda: quando o cliente mandar o vídeo de depoimento, pedir para o cliente se ele autoriza a divulgação nos nossos canais de comunicação e redes sociais"): no Zap, cliente que manda VÍDEO depois do nosso pedido de depoimento (/W40, últimos 7 dias) recebe na hora, uma vez só, o agradecimento + a pergunta da autorização (SIM ou NÃO). Depois segue como antes (o agente agradece o vídeo e manda a avaliação /102 + /103). A resposta do cliente é registrada pelo agente em nota (AUTORIZOU / NÃO AUTORIZOU a divulgação). B760 = 0 desliga. */
const DEP760_TX = 'Muito obrigada pelo seu vídeo de depoimento! 💛\\n\\nVocê autoriza a Dinseguro a divulgar o seu depoimento nos nossos canais de comunicação e redes sociais (Instagram, Facebook e WhatsApp)? É só responder *SIM* ou *NÃO* 🙏';
const DEP760_JA = /autoriza a Dinseguro a divulgar/i, DEP760_W40 = /profundamente gratos|v[íi]deo de depoimento|seu depoimento pode/i;
async function dep760(env, ev, fone, fEnvio, sid, conv) { if (String(env.B760 || '1') === '0' || !ev || !ev.message || !sid || !conv || /^bm:/.test(String(sid) + String(conv))) return 0; const tp = String(ev.message.type || '').toLowerCase(); if (!/v[ií]deo/.test(tp)) return 0; const k = 'dep760_' + String(fone).replace(/\\D/g, '').slice(-8); if (await kvGet1438(env, k)) return 0; const ag = Date.now(); const g = await zrGet(env, '/api/v2/conversations/' + conv + '/messages'); const M = ((g && g.j && g.j.messages) || []).filter(m => m && !m.isRemoved && m.autor !== 'usuario' && m.autor !== 'comentario' && m.autor !== 'system'); if (!M.some(m => ag - (Date.parse(m.createdAt) || 0) < 7 * 864e5 && DEP760_W40.test(f2TxtMsg(m)))) return 0; await kvPut1438(env, k, String(ag), { expirationTtl: 60 * 86400 }); if (M.some(m => DEP760_JA.test(f2TxtMsg(m)))) return 0; const r = await zrEnvia(env, sid, fEnvio || fone, DEP760_TX); await log(env, 'f2', String(fone).slice(-4) + ' B760: vídeo de depoimento → pedido de autorização de divulgação ' + (r && r.ok ? 'enviado' : 'NÃO saiu (' + String((r && (r.http || r.txt)) || '?') + ')')); try { if (r && r.ok) await nvNota(env, { fone, fEnvio: fEnvio || fone, conv: String(conv), sid: String(sid) }, 'DEPOIMENTO (B760): o cliente mandou o vídeo → a nuvem já perguntou se AUTORIZA a divulgação nos canais e redes sociais (SIM/NÃO). Não perguntar de novo. Quando ele responder, anotar AUTORIZOU ou NÃO AUTORIZOU a divulgação e seguir com a avaliação (/102 + /103).'); } catch (e) {} return r && r.ok ? 1 : 0; }
async function trataMiolo(env, ev) {"""
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b760.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'async function dep760' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
