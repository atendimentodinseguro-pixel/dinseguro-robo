#!/usr/bin/env python3
# Gera tools/deploy/publicar/b766.json e aplica em nuvem/worker.js
# B766: régua da portabilidade (1 a 5 dias) — cliente sem conversa/janela no Zap recebe pelo WhatsApp Web (fila wa_ord), em vez de "NÃO saiu".
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "async function rptRoda(env) { if (String(env.F2_RPT || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const ag = Date.now(), hh = horaBR();",
  "async function rptRoda(env) { if (String(env.F2_RPT || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const ag = Date.now(), hh = horaBR(); let wa766 = 0;"
])
T.append([
  "try { await cntMais(env, r && r.ok ? 'rpt_toque' : 'rpt_falhou'); } catch (eC) {} return r || {}; };",
  "if (!(r && r.ok) && String(env.B766 || '1') !== '0' && hh >= 8 && hh < 20 && wa766 < (+env.B766_MAX || 12)) { const m766 = String((r && (r.motivo || r.txt)) || 'Zap não mandou').slice(0, 80); if (await vidWa(env, 'RPT_' + R.id + '_' + (+R.passo || 0) + '_' + diaCnt(ag), R.fone, R.nm || '', tx, Date.now())) { wa766++; r = { ok: true, via: 'WhatsApp Web (fila)' }; try { await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: sem Zap (' + m766 + ') → foi pela fila do WhatsApp Web (B766)'); } catch (e) {} } }   /* B766 (Stefany 22/12 14:10 'o follow-up de 1 a 5 dias da portabilidade está sendo feito com todos os clientes com propostas em andamento?'; conferido 14:15: 14 clientes com 'Dia 0 NÃO saiu: sem conversa no Zap / antigo Botmaker sem janela' só hoje — a régua só mandava pelo Zap): sem Zap → fila do WhatsApp Web (8h–20h, até 12 por volta). B766 = 0 desliga */ try { await cntMais(env, r && r.ok ? 'rpt_toque' : 'rpt_falhou'); } catch (eC) {} return r || {}; };"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b766.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'wa766' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
