#!/usr/bin/env python3
# Gera tools/deploy/publicar/b772.json e aplica em nuvem/worker.js
# B772: trocas prontas → propostas com o MESMO link (C6 junta tudo) vão numa mensagem só; a troca que não passou no banco é contada ao cliente.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
F = r"""function port772(job, vivas, textos) { const N = textos.slice(); const lk = {}; vivas.forEach((o, i) => { if (o.link && !o.comMargem && !o.comAum) (lk[o.link] = lk[o.link] || []).push(i); }); const fora = new Set(); for (const L of Object.values(lk)) { if (L.length < 2) continue; const os = L.map(i => vivas[i]); const b = os[0].banco; const cs = [].concat(...os.map(o => (o.contratos || []).map(String))); N[L[0]] = portCabOp(job, { contratos: cs }, 0, 1) + portTextoPronto(job.nome, b, [].concat(...os.map(o => ((job.pacote && job.pacote.bancos && job.pacote.bancos[o.banco]) || []).filter(x => (o.contratos || []).map(String).includes(String(x.contrato))))), os[0].link); L.slice(1).forEach(i => fora.add(i)); } const out = N.filter((t, i) => !fora.has(i)); const nao = [].concat((job.foraSo || []).map(x => String(x.contrato)), ...(job.ops || []).filter(o => o.erro).map(o => (o.contratos || []).map(String))); const nm = c => { const p = (job.partes || []).find(p => String(p.contrato) === c); return p ? 'parte ' + p.k + ' (' + String(p.nome || '').replace(/^Troca/, 'troca') + ')' : 'troca do contrato final ' + c.slice(-4); }; const us = [...new Set(nao)].filter(c => c && c !== 'NOVO' && c !== 'AUMENTO'); if (us.length && out.length) out[out.length - 1] += '\n\n❌ *Não passou no banco agora:* ' + us.map(nm).join('; ') + '. Essa' + (us.length > 1 ? 's' : '') + ' fica' + (us.length > 1 ? 'm' : '') + ' de fora deste link — eu reviso e te conto 🙏'; return out; }   /* B772 (Stefany 22/12 14:55, Veronice): proposta com o MESMO link (o C6 junta port, refin e novo num link só) vai numa mensagem só; a troca que não passou é contada ao cliente (qual foi para o link e qual não foi). B772 = 0 volta ao antigo */
function portCabOp(job, o, i, n) {"""
T = []
T.append([
  "return { so1link771: String(env.B771 || '1') !== '0',",
  "return { b772: String(env.B772 || '1') !== '0', so1link771: String(env.B771 || '1') !== '0',"
])
T.append([
  "B771 = 0 volta a mandar os 2 */); await D.jobPoe(job); n++;",
  "B771 = 0 volta a mandar os 2 */); if (D.b772) { try { job.textos = port772(job, vivas, job.textos); } catch (e) {} } await D.jobPoe(job); n++;"
])
T.append(["function portCabOp(job, o, i, n) {", F])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b772.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'function port772(' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
