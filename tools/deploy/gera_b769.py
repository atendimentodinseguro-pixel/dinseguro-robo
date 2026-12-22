#!/usr/bin/env python3
# Gera tools/deploy/publicar/b769.json e aplica em nuvem/worker.js
# B769: OFERTA COMPLETA sem resposta em 30 min → a nuvem digita TUDO sozinha (igual à simulação simples), como o pedido OFERTA TUDO do agente.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "  if (P.semMargem) return 0;   /* oferta de quem não tem margem (12/12): nada a digitar sozinho, espera a escolha */",
  "  if (String(env.B769 || '1') !== '0' && P.oferta && Array.isArray(P.oferta.itens) && P.oferta.itens.length > 1 && !P.oferta.quer && !P.oferta.ofPend) { let ms8 = null; try { ms8 = await f2Conversa(env, P); } catch (e) {} if (!ms8) return 1; const resp8 = ms8.some(m => m.autor === 'usuario' && (Date.parse(m.createdAt) || 0) > (+P.tSim || 0) + 3000 && !F2_ANUNCIO.test(f2TxtMsg(m).trim())); if (resp8) { if (await f2Troca(env, P, 'sim', 'gente')) await f2Gente(env, P, 'cliente respondeu à OFERTA COMPLETA (visto na hora dos 30 min) → responder pela escolha dele; não digitei (B769)'); return 1; } const io8 = { manda: async t => { const r = await zrEnvia(env, P.sid, P.fEnvio, t); return !!(r && r.ok); }, L: async () => {}, folga: 40000 }; const ns9b = P.oferta.itens.map(y => y.n); const r8 = await f2OfertaAgente(env, P, ns9b, io8, !!(P.link || P.propNc || P.opId)); if (String(P.st) === 'sim') { try { await f2Troca(env, P, 'sim', 'repassado'); } catch (e) {} } await f2Log(env, P, 'B769: OFERTA COMPLETA sem resposta em 30 min → a nuvem digitou TUDO (' + ns9b.join(', ') + ') → ' + r8); try { await nvNota(env, P, 'OFERTA COMPLETA: 30 min sem resposta → a nuvem digitou TODAS as opções (' + ns9b.length + ') e manda os links (B769). ' + r8); } catch (e) {} return 1; }   /* B769 (Stefany 22/12 14:25 'sim': a oferta completa também é digitada sozinha aos 30 min sem resposta, igual à simulação simples) — B769 = 0 volta a esperar a escolha */\n  if (P.semMargem) return 0;   /* oferta de quem não tem margem (12/12): nada a digitar sozinho, espera a escolha */"
])
T.append([
  "(P.semMargem && typeof f2SemmToque === 'function' ? await f2SemmToque(env, P) : await f2Trinta(env, P))",
  "(P.semMargem && typeof f2SemmToque === 'function' && !(String(env.B769 || '1') !== '0' && P.oferta && (P.oferta.itens || []).length > 1 && !P.oferta.quer) ? await f2SemmToque(env, P) : await f2Trinta(env, P))   /* B769 */"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b769.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'ns9b = P.oferta.itens' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
