#!/usr/bin/env python3
# Gera tools/deploy/publicar/b770.json e aplica em nuvem/worker.js
# B770: pedido TROCA do agente — (1) contrato com traço (ex.: 12345678901-101) não é mais cortado; (2) sem CPF na memória → acha pelo pedido, pelo telefone (kv) ou pelo New Corban.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "async function troca644(env, P, fone, txt, porque) { try { if (!P || !P.cpf || !env.DB) return { ok: false, motivo: 'a nuvem não tem o CPF deste cliente (peça CONSULTAR CPF)' };",
  """async function troca644(env, P, fone, txt, porque) { try { if (String(env.B770 || '1') !== '0' && env.DB && (!P || !P.cpf)) { let c70 = ''; for (const m of String(txt || '').matchAll(/(?:^|\\D)(\\d{3}\\.?\\d{3}\\.?\\d{3}-?\\d{2})(?!\\d)/g)) { const c = so2(m[1]); if (c.length === 11 && cpfOk(c)) { c70 = c; break; } } if (!c70) { try { c70 = so2((await kvGet1438(env, 'cpf_f_' + String(fone).replace(/\\D/g, '').slice(-11))) || ''); } catch (e) {} } if (!(c70.length === 11 && cpfOk(c70))) { try { c70 = so2((await ncCpfPorFone(env, f13(fone))) || ''); } catch (e) {} } if (c70.length === 11 && cpfOk(c70)) { if (P) P.cpf = c70; else { let sid70 = '', conv70 = ''; try { const c9 = await nvConv(env, fone); sid70 = zrSidDe(c9) || ''; conv70 = String((c9 && c9._id) || ''); } catch (e) {} P = { st: 'repassado', fone: f13(fone), fEnvio: f13(fone), sid: sid70, conv: conv70, cpf: c70, nome: '', nm: '', teste: 0, tSt: Date.now() }; } try { await f2Poe(env, P); } catch (e) {} try { await f2Log(env, P, 'B770: pedido TROCA sem CPF na memória → CPF final ' + c70.slice(-4) + ' achado (pedido/telefone/New Corban)'); } catch (e) {} } }   /* B770 (Stefany 22/12 14:31 'esses casos o agente já sabe resolver'; cliente final 7000: a troca de 2 contratos do Paraná foi aceita 2x e o pedido TROCA não entrava — sem CPF na memória e o número do contrato cortado no traço) */
  if (!P || !P.cpf || !env.DB) return { ok: false, motivo: 'a nuvem não tem o CPF deste cliente (peça CONSULTAR CPF)' };"""
])
T.append([
  "const nums = (String(txt || '').match(/\\d{6,}/g) || []);",
  "const nums = (String(txt || '').match(String(env.B770 || '1') !== '0' ? /\\d{6,}(?:-\\d{1,4})?/g : /\\d{6,}/g) || []).filter(n => !(n.replace(/\\D/g, '').length === 11 && cpfOk(n.replace(/\\D/g, '')) && !/-/.test(n) && String(P.cpf || '').replace(/\\D/g, '').padStart(11, '0') === n.replace(/\\D/g, '').padStart(11, '0')));   /* B770: contrato com traço inteiro; o CPF do pedido não vira contrato */"
])
T.append([
  "const f = pts.filter(y => nums.includes(String(y.contrato)));",
  "const f = pts.filter(y => nums.includes(String(y.contrato)) || (String(env.B770 || '1') !== '0' && nums.some(n => String(n).split('-')[0] === String(y.contrato).split('-')[0] && (!/-/.test(String(n)) || !/-/.test(String(y.contrato)) || String(n) === String(y.contrato)))));   /* B770: com ou sem o traço */"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b770.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'B770: pedido TROCA sem CPF' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
