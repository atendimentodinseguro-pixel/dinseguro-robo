#!/usr/bin/env python3
# Gera tools/deploy/publicar/b775.json e aplica em nuvem/worker.js
# B775: FACTA recalcula o refin ~1 min depois da digitação → antes de montar a mensagem com o link, a nuvem espera 3 min e relê o valor liberado do refin no New Corban; a mensagem sai com o valor REAL.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A = "if (vivas.length && vivas.every(o => o.link)) { job.estado = 'link';"
N = ("if (D.b775 && vivas.length && vivas.every(o => o.link) && !job.v775) { const fa = vivas.filter(o => o.banco === 'FACTA' && (o.propostas || []).length > 1); if (fa.length) { if (fa.some(o => D.agora() - (+o.t || 0) < 180000)) { await D.jobPoe(job); continue; } "
     "try { const r5 = await D.nc('GET', '/proposals?search=' + job.cpf + '&search_type=cpf&per_page=40'); const ps5 = (r5 && r5.data) || []; for (const o of fa) { const nr = String(o.propostas[1]); const p5 = ps5.find(x => String((x.bank_reference || {}).proposal_number || '') === nr); const v5 = p5 ? +((p5.proposal || {}).released_amount) : NaN; "
     "if (isFinite(v5) && v5 >= 0 && Math.abs(v5 - (+o.troco || 0)) > 0.009) { const L5 = ((job.pacote && job.pacote.bancos && job.pacote.bancos.FACTA) || []).filter(x => (o.contratos || []).map(String).includes(String(x.contrato))); const s5 = L5.reduce((a, x) => a + (+x.troco || 0), 0); L5.forEach(x => { x.troco = portN2(s5 > 0 ? v5 * (+x.troco || 0) / s5 : v5 / L5.length); }); o.trocoSim = o.troco; o.troco = portN2(v5); try { await D.log('PORT …' + String(job.cpf).slice(-4) + ': B775 a FACTA recalculou o refin ' + nr + ': simulação R$ ' + portBrl(o.trocoSim) + ' → real R$ ' + portBrl(v5) + ' (a mensagem sai com o real)'); } catch (e) {} } } } catch (e) {} job.v775 = 1; } }   "
     "/* B775 (Stefany 22/12 15:11 'ok'; casos finais 5972 e 8200: a FACTA baixou o refin 1 min depois da digitação e a mensagem saiu com o valor da simulação): espera 3 min e relê o valor liberado do refin no New Corban antes de montar a mensagem. B775 = 0 volta ao antigo */ "
     + A)
T = [[A, N], ["B774_ON = String(env.B774 || '1') !== '0'; return { b772", "B774_ON = String(env.B774 || '1') !== '0'; return { b775: String(env.B775 || '1') !== '0', b772"]]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b775.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'job.v775' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
