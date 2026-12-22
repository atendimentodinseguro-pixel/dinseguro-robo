#!/usr/bin/env python3
# Gera tools/deploy/publicar/b763.json e aplica em nuvem/worker.js
# B763: cliente que RECUSOU (agente encerrou com motivo de recusa) não recebe mais lembrete automático do link das propostas feitas antes da recusa.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "async function agEncerra(env, b) {",
  """/* B763 (engenheiro 22/12, falha 3681, cliente final 4559; regra B255 'desistiu: não insistir'): o cliente pediu para cancelar em 21/12 e em 22/12 08:07 recebeu de novo o link; o agente encerrou o caso, mas os lembretes do link (radar B692, toque da manhã, follow-up da manhã, zelador) não olhavam a recusa e iriam até o 10º dia. Agora: encerramento com motivo de RECUSA DO CLIENTE grava 'recusa763:<fone>' por 15 dias, e esses lembretes não saem para proposta/link feito ANTES da recusa. Proposta nova, feita depois, segue normal. B763 = 0 desliga. */
const RECUSA763_RE = /cliente (j[áa] )?(recus|desist|n[ãa]o quer|n[ãa]o quis|pediu (para|pra) (cancel|sair|parar))|^(recusou|desistiu|n[ãa]o quer|pediu (para|pra) (cancel|sair|parar))/i;
async function recusa763Poe(env, fone, mot) { try { if (String(env.B763 || '1') === '0' || !env.DB || !fone || !RECUSA763_RE.test(String(mot || ''))) return false; const ag = Date.now(); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('recusa763:' + f13(fone), String(ag), ag + 15 * 86400000).run(); return true; } catch (e) { return false; } }
async function recusou763(env, fone, tProp) { try { if (String(env.B763 || '1') === '0' || !env.DB || !fone) return false; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('recusa763:' + f13(fone), Date.now()).first(); return !!(r && +r.v > (+tProp || 0)); } catch (e) { return false; } }
async function agEncerra(env, b) {"""
])
T.append([
  "  let ped = 'a nuvem não tinha pedido parado deste cliente';",
  "  if (fone) await recusa763Poe(env, fone, mot);   /* B763 */\n  let ped = 'a nuvem não tinha pedido parado deste cliente';"
])
T.append([
  "if (await naoMexe(env, f9)) { R.sem = 'não mexer';",
  "if (await recusou763(env, f9, t0)) { R.sem = 'B763: cliente recusou'; await kp(kR, JSON.stringify(R), 15 * 864e5); await log(env, 'f2', f9.slice(-4) + ' B763 RADAR: cliente recusou → sem lembrete da proposta nº ' + String(br.proposal_number || id)); continue; }\n      if (await naoMexe(env, f9)) { R.sem = 'não mexer';"
])
T.append([
  "{ await hojeNao('cliente na lista de não mexer'); continue; }",
  "{ await hojeNao('cliente na lista de não mexer'); continue; } if (await recusou763(env, fone, tL)) { await fim(-1, 'cliente recusou (B763)'); continue; }"
])
T.append([
  "const F = fupmFase(ms, ag); if (",
  "const F = fupmFase(ms, ag); if (F.f === 'link' && await recusou763(env, fone, (P && +P.tLink) || 0)) { res(fone, 'sair'); continue; }   /* B763 */ if ("
])
T.append([
  "if (PL && ['ass', 'pos', 'pago', 'digitando', 'dig'].includes(PL.st)) { await grava(ag); return; }",
  "if (PL && ['ass', 'pos', 'pago', 'digitando', 'dig'].includes(PL.st)) { await grava(ag); return; } if (await recusou763(env, r.fone, (PL && +PL.tLink) || 0)) { S.l2 = ag; delete S.prox; await grava(ag); return; }   /* B763 */"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'recusou763' not in s: W.write_text(aplica(s), encoding='utf-8')
  (raiz / 'tools/deploy/publicar/b763.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
