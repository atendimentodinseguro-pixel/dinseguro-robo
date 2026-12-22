#!/usr/bin/env python3
# Gera tools/deploy/publicar/b773.json e aplica em nuvem/worker.js
# B773: etiqueta 00 K - Quer cancelar no Zap → a nuvem não manda NENHUMA mensagem automática ao cliente (só o agente fala, para tentar converter).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A = "async function zrEnvia(env, sid, fone, texto) { if (await naoMexe(env, fone)) return { ok: false, http: 0, naoMexer: 1 };"
F = r"""const ETQ_K773 = '6b2abb8192d0e3594e56d506';   /* etiqueta "00 K - Quer cancelar" do Zap */
async function cancel773(env, fone) { const f = String(fone || '').replace(/\D/g, ''); if (!/^55\d{10,11}$/.test(f)) return false; const k = 'k773_' + f; try { const c0 = await kvGet1438(env, k); if (c0 === '1' || c0 === '0') return c0 === '1'; } catch (e) {} let tem = false; try { const c = await nvConv(env, f); if (!c) return false; const ids = v => (Array.isArray(v) ? v : []).map(e => String((e && (e._id || e.id)) || e)); let L = ids(c.etiquetas || c.labels); const ct = c.contato; if (ct && typeof ct === 'object') L = L.concat(ids(ct.etiquetas || ct.labels)); tem = L.includes(ETQ_K773); } catch (e) { return false; } try { await kvPut1438(env, k, tem ? '1' : '0', { expirationTtl: 120 }); } catch (e) {} return tem; }   /* B773 (Stefany 22/12 14:57, caso Mariana: pediu cancelamento e a nuvem mandou a mensagem automática de aprovada com a data): cliente com a etiqueta 00 K → nenhuma mensagem automática da nuvem; quem fala é o agente (tentar converter). Leitura da etiqueta no Zap com memória de 2 min. B773 = 0 desliga */
""" + A + " if (String(env.B773 || '1') !== '0') { try { if (await cancel773(env, fone)) { try { await log(env, 'sombra', String(fone || '').replace(/\\D/g, '').slice(-4) + ' 00 K (quer cancelar): mensagem automática BLOQUEADA (B773): ' + String(texto || '').replace(/\\s+/g, ' ').slice(0, 80)); } catch (e) {} return { ok: false, http: 0, travado: 1, txt: 'etiqueta 00 K - quer cancelar (B773)' }; } } catch (e) {} }"
T = [[A, F]]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b773.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'function cancel773(' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
