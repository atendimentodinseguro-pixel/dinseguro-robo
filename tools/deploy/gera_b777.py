#!/usr/bin/env python3
# Gera tools/deploy/publicar/b777.json e aplica em nuvem/worker.js
# B777: régua da portabilidade — cliente com várias trocas recebe UMA mensagem por passo no dia (não uma por proposta).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A = "const manda = async tx => { let r = null; if (R.h && String(env.RPT_ZAP1 || '1') !== '0') {"
N = ("const manda = async tx => { if (String(env.B777 || '1') !== '0') { try { const k777 = 'rpt777_' + String(R.fone).replace(/\\D/g, '').slice(-8) + '_' + diaCnt(ag) + '_' + (+R.passo || 0) + '_' + String(tx || '').replace(/\\d+/g, '').slice(0, 12); const q777 = await env.DB.prepare('INSERT OR IGNORE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k777, String(R.id), ag + 2 * 864e5).run(); if (!(q777 && q777.meta && +q777.meta.changes === 1)) { try { await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: o mesmo passo já saiu hoje para este cliente por outra troca → não mandei de novo (B777, NC ' + R.id + ')'); } catch (e) {} return { ok: true, dup: 1 }; } } catch (e777) {} }   "
     "/* B777 (Stefany 22/12 15:40 'sim'; caso Veronice: 4 'Dia 0' iguais pelo WhatsApp Web às 15:24, um por troca): cliente com várias trocas recebe uma mensagem por passo no dia. B777 = 0 volta ao antigo */ "
     "let r = null; if (R.h && String(env.RPT_ZAP1 || '1') !== '0') {")
T = [[A, N]]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b777.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'rpt777_' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
