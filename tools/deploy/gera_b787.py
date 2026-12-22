#!/usr/bin/env python3
# Gera tools/deploy/publicar/b787.json e aplica em nuvem/worker.js
# B787 (Stefany 22/12 19:11–19:15 'o objetivo é de compra… Ok. E os percentuais de comissão já devem estar ok também'):
# a Compra da campanha (B651, lista meta_camp) passa a valer também para CLT e FGTS. A proposta CLT/FGTS assinada
# (produto 13/convênio 54451 = CLT; produto 7/convênio 100000 = FGTS, ou o nome) leva Compra = % da campanha (campo clt / fgts
# da entrada na meta_camp) × comissão da tabela do banco. As comissões de CLT/FGTS ficam no D1 (kv 'com_clt', mesmo formato
# do com_port: {clt:{BANCO:{código da tabela:{f:[[de,até,%,'B'|'L']]}}}, fgts:{…}}) — nunca no código.
# Chave B787 = 0 volta ao antigo (CLT/FGTS caíam como 'novo' e ficavam sem comissão).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
 ["function campTipo(d) { const n = String((((d || {}).proposal || {}).product || {}).name || '');",
  "/* B787 (Stefany 22/12 19:15): CLT e FGTS na Compra da campanha. B787 = 0 desliga */\n"
  "function campTipo787(d) { const pp = (d || {}).proposal || {}; const t = [(pp.product || {}).name, (pp.covenant || {}).name, pp.table_name].map(x => String(x || '')).join(' '); const pid = +((pp.product || {}).id) || 0, cid = +((pp.covenant || {}).id) || 0; if (pid === 7 || cid === 100000 || /FGTS|SAQUE.?ANIVERS/i.test(t)) return 'fgts'; if (pid === 13 || cid === 54451 || /\\bCLT\\b|TRABALHADOR|CONSIGNADO\\s+PRIVADO/i.test(t)) return 'clt'; return ''; }\n"
  "function comClt787(C, d, B, tipo) { try { const pp = (d && d.proposal) || {}; const S = ((C || {})[tipo] || {})[B] || {}; const lib = +pp.released_amount || 0, fin = +pp.financed_amount || lib, prazo = +pp.term || 0; let x = S[String(pp.table_code || '')]; if (!x) { const nm = String(pp.table_name || ''); const k = Object.keys(S).find(k => k && k.length >= 4 && nm.includes(k)); if (k) x = S[k]; } if (!x || !Array.isArray(x.f) || !x.f.length) return null; const f = x.f.find(y => prazo >= +y[0] && prazo <= +y[1]) || (x.f.length === 1 ? x.f[0] : null); if (!f) return null; const pct = +f[2] || 0; const v = (f[3] === 'L' ? lib : fin) * pct / 100; return v > 0 ? { valor: Math.round(v * 100) / 100, pct, base: tipo + ' ' + (f[3] || 'B'), tipo } : null; } catch (e) { return null; } }\n"
  "async function comCampLe787(env) { const C = await refinComLe(env); if (String(env.B787 || '1') === '0') return C; try { const r = await env.DB.prepare(\"SELECT v FROM kv WHERE k = 'com_clt'\").first(); const L = r && r.v ? JSON.parse(r.v) : null; if (L) return Object.assign({}, C || {}, { clt: L.clt || {}, fgts: L.fgts || {} }); } catch (e) {} return C; }\n"
  "function campTipo(d) { if (String((globalThis.__ENV778 || {}).B787 || '1') !== '0' && typeof campTipo787 === 'function') { const t787 = campTipo787(d); if (t787) return t787; } const n = String((((d || {}).proposal || {}).product || {}).name || '');"],
 ["const lib = +pp.released_amount || 0, fin = +pp.financed_amount || lib; const prazo = +pp.term || 108;",
  "if (tipo === 'clt' || tipo === 'fgts') return comClt787(C, d, B, tipo);   /* B787 */ const lib = +pp.released_amount || 0, fin = +pp.financed_amount || lib; const prazo = +pp.term || 108;"],
 ["const C = await refinComLe(env); const c = comPropCalc(C, d);",
  "const C = await comCampLe787(env); const c = comPropCalc(C, d);"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b787.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'comClt787' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
