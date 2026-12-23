#!/usr/bin/env python3
# Gera tools/deploy/publicar/b809.json e aplica em nuvem/worker.js
# B809 (Stefany 22/12 23:16 'cancelar as propostas não assinadas e refazer com outra conta' · 23/12 00:01 'resolva agora… cancelamento automático no C6').
# Hoje a B802 guarda a conta certa e cria uma TAREFA DE TELA para alguém cancelar no C6 as propostas não assinadas da troca que saiu com a conta errada.
# Agora: a nuvem manda a ordem ao robô (fila 'canc', robô 17.80), que cancela no Autorizador conferindo o nome do cliente na tela. O resultado volta pela
# rota dos documentos (id cq_<número>). Deu certo → a B802 vê a proposta cancelada no New Corban e redigita sozinha. Não deu → aviso para cancelar à mão.
# Sem o nome completo do cliente ou com a central do robô parada → fica a tarefa de tela de antes. Proposta ASSINADA nunca entra (a B802 recusa antes).
# Chave B809 = 0 volta à tarefa de tela.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
FN = ("async function cancOrd809(env, nums, nome, fone) { const nm = String(nome || '').replace(/\\s+/g, ' ').trim(); if (nm.split(' ').length < 2 || !(await docCentralViva(env))) return 0; const ag = Date.now(); let L = []; try { const r = await env.DB.prepare(\"SELECT v FROM kv WHERE k = 'canc_ord'\").first(); L = r && r.v ? JSON.parse(r.v).filter(x => x && ag - (+x.t || 0) < 6 * 3600000) : []; } catch (e) {} let n = 0; for (const num of (nums || [])) { if (!/^\\d{8,12}$/.test(String(num)) || L.some(x => String(x.num) === String(num))) continue; L.push({ id: 'cq_' + num, num: String(num), nome: nm, f4: String(fone || '').slice(-4), t: ag }); n++; } if (n) { await env.DB.prepare(\"INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('canc_ord', ?1, ?2)\").bind(JSON.stringify(L.slice(-40)), ag + 6 * 3600000).run(); await log(env, 'f2', String(fone || '').slice(-4) + ' B809: ordem ao robô para CANCELAR no C6 ' + n + ' proposta(s) NÃO assinada(s) da troca que saiu com a conta errada'); try { await cntMais(env, 'b809_ordem'); } catch (e) {} } return n; }\n"
      "async function cancRes809(env, C) { const ag = Date.now(); let L = []; try { const r = await env.DB.prepare(\"SELECT v FROM kv WHERE k = 'canc_ord'\").first(); L = r && r.v ? JSON.parse(r.v) : []; } catch (e) {} let mud = 0; for (const x of (C || []).slice(0, 12)) { const it = L.find(z => z && z.id === String(x.id)); if (!it || it.fim) continue; const ok = x.r === 'ok'; it.fim = ag; it.r = ok ? 'ok' : 'erro'; it.d = String(x.d || '').slice(0, 200); mud++; await log(env, 'f2', String(it.f4 || '') + ' B809: o robô ' + (ok ? 'CANCELOU no C6 a proposta ' : 'NÃO conseguiu cancelar no C6 a proposta ') + it.num + ' (' + it.d.slice(0, 120) + ')'); try { await cntMais(env, ok ? 'b809_cancelou' : 'b809_falhou'); } catch (e) {} if (!ok) { try { await avisaNtfy(env, 'Cancelar no C6 à mão', 'Proposta ' + it.num + ' (troca com a conta errada, NÃO assinada): o robô não conseguiu cancelar — ' + it.d.slice(0, 120) + '. Cancelar no Autorizador (Cadastro → Cancelamento de Proposta) para a nuvem redigitar com a conta certa.'); } catch (e) {} } } if (mud) { try { await env.DB.prepare(\"INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('canc_ord', ?1, ?2)\").bind(JSON.stringify(L.slice(-40)), ag + 6 * 3600000).run(); } catch (e) {} } return mud; }   /* B809 */\n")
T = [
 ["async function trocaConta802(env, P, fone, conta, origem) {", FN + "async function trocaConta802(env, P, fone, conta, origem) {"],
 ["  if (c6.length) await f2Tela(env, P, 'CANCELAR AGORA no Autorizador do C6",
  "  let robo809 = 0; if (c6.length && String(env.B809 || '1') !== '0') { try { robo809 = await cancOrd809(env, c6, String((P.ficha && P.ficha.nome) || P.nome || ''), fone); } catch (e) { robo809 = 0; } }   /* B809: o robô cancela; sem ordem (sem nome completo, central parada) fica a tarefa de tela */\n  if (c6.length && !robo809) await f2Tela(env, P, 'CANCELAR AGORA no Autorizador do C6"],
 ["if (A716.length) FL9.averb = A716; } catch (e) {}",
  "if (A716.length) FL9.averb = A716; } catch (e) {} try { if (String(env.B809 || '1') !== '0') { const rc809 = await env.DB.prepare(\"SELECT v FROM kv WHERE k = 'canc_ord' AND exp > ?1\").bind(Date.now()).first(); const C809 = rc809 && rc809.v ? JSON.parse(rc809.v).filter(x => x && !x.fim && Date.now() - (+x.t || 0) < 2 * 3600000) : []; if (C809.length) FL9.canc = C809.map(x => ({ id: x.id, num: x.num, nome: x.nome, t: x.t })); } } catch (e) {}   /* B809: cancelamento no C6 pelo robô 17.80 */"],
 ["try { const V = (Array.isArray(L) ? L : []).filter(x => x && /^vq_/.test(String(x.id || '')));",
  "try { const C809 = (Array.isArray(L) ? L : []).filter(x => x && /^cq_/.test(String(x.id || ''))); if (C809.length) { L = L.filter(x => !(x && /^cq_/.test(String(x.id || '')))); await cancRes809(env, C809); } } catch (e809) {}   /* B809: resultado do cancelamento no C6 */ try { const V = (Array.isArray(L) ? L : []).filter(x => x && /^vq_/.test(String(x.id || '')));"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'cancOrd809' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b809.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
