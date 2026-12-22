#!/usr/bin/env python3
# Gera tools/deploy/publicar/b765.json e aplica em nuvem/worker.js
# B765: DAYCOVAL ACEITO → o ROBÔ 17.75 digita no portal e devolve o link (/dcy_res); a nuvem espera até 20 min (ou o erro do robô) antes do banco reserva, e manda o link no Zap.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "async function f2Repassa(env, P, tipo, porque) { const ag = Date.now(); P.tipo = tipo; P.tRep = ag; P.st = 'chrome'; P.tSt = ag; P.porque = porque;",
  """/* B765 (Stefany 22/12 14:05 'sim… nos casos específicos do Daycoval'; caso de 22/12, cliente final 1441: invalidez 48 anos, a régua manda DAYCOVAL, o pedido aceito foi passado ao Chrome e, como a central do robô (17.45) não pega mais a fila 'aceitos', em 10 min caiu no C6): pedido do DAYCOVAL passado ao Chrome leva a FICHA e a CONTA (dcy765) → o robô 17.75 (central do Zap) cria o pedido já pronto e a aba do portal Daycoval digita; o robô devolve o link em /dcy_res e a nuvem manda no Zap (f2LinkEnvia). Enquanto isso o f2Chrome espera até B765_MIN (20 min) ou o erro do robô; robô sem sinal → não espera. B765 = 0 desliga. */
async function dcyRes765(env, b) { if (String(env.B765 || '1') === '0') return { ok: 0, motivo: 'B765 desligado' }; const f = f13(String((b && b.fone) || '')); const P = await f2Pega(env, f); if (!P) return { ok: 0, motivo: 'sem pedido na nuvem para este telefone' }; if (so2(P.cpf).replace(/^0+/, '') !== so2(b.cpf).replace(/^0+/, '')) return { ok: 0, motivo: 'CPF diferente do pedido' }; if (String(P.st) !== 'chrome') return { ok: 1, ja: String(P.st) };
  if (b.ok && /^https?:\\/\\//.test(String(b.link || ''))) { if (!(await f2Troca(env, P, 'chrome', 'link'))) return { ok: 1, ja: 'troca' }; P.banco = 'DAYCOVAL'; P.link = String(b.link); P.proposta = String(b.proposta || ''); P.libReal = String(b.liberado || P.lib || ''); P.parcReal = String(b.parcela || P.parc || ''); if (+b.prazo > 0) P.prazo = +b.prazo; P.bancoConta = String(b.bancoConta || ''); delete P.dcy765; await f2Poe(env, P); await f2Log(env, P, 'B765: o robô digitou no DAYCOVAL nº ' + P.proposta + ' (R$ ' + P.libReal + ') → a nuvem manda o link'); await f2LinkEnvia(env, P); return { ok: 1, enviado: 1 }; }
  P.dcyErro765 = String((b && b.erro) || 'o robô não digitou').slice(0, 160); if (/ASSINAD/i.test(P.dcyErro765)) { if (await f2Troca(env, P, 'chrome', 'erro')) { await f2Log(env, P, 'B765: Daycoval NÃO digitado — o CPF já tem proposta ASSINADA no Daycoval → agente, sem banco reserva'); await f2Gente(env, P, 'o robô não digitou o Daycoval: ' + P.dcyErro765 + ' → NÃO digitar em outro banco; só acompanhar a proposta assinada'); } return { ok: 1, erro: 1, assinada: 1 }; } await f2Poe(env, P); await f2Log(env, P, 'B765: o robô NÃO digitou no Daycoval (' + P.dcyErro765 + ') → a nuvem assume já'); return { ok: 1, erro: 1 }; }
async function f2Repassa(env, P, tipo, porque) { const ag = Date.now(); P.tipo = tipo; P.tRep = ag; P.st = 'chrome'; P.tSt = ag; P.porque = porque; if (String(env.B765 || '1') !== '0' && P.ficha && (/DAYCOVAL/i.test(String(P.banco || '')) || String((P.tent || [])[0] || '') === 'DAYCOVAL')) { P.dcy765 = 1; delete P.dcyErro765; } else delete P.dcy765;   /* B765 */"""
])
T.append([
  "porque, carencia: P.car ? 1 : 0, cab: (() => {",
  "porque, carencia: P.car ? 1 : 0, ...(P.dcy765 ? { dcy765: 1, ficha: P.ficha, conta: P.conta || null, idade: P.idade, margem: P.marg } : {}), cab: (() => {"
])
T.append([
  "async function f2Chrome(env, P) { const ag = Date.now(); const min = Math.round((ag - (+P.tRep || 0)) / 60000);",
  "async function f2Chrome(env, P) { const ag = Date.now(); const min = Math.round((ag - (+P.tRep || 0)) / 60000); if (P.dcy765 && String(env.B765 || '1') !== '0' && !P.dcyErro765 && min < (+env.B765_MIN || 20)) { let morto765 = 0; try { morto765 = await roboSemSinal(env); } catch (e) {} if (!morto765) return 0; }   /* B765: Daycoval com o robô 17.75 → espera o link ou o erro dele */"
])
T.append([
  "  if (req.method === 'POST' && p === 'refin_ok') {",
  "  if (req.method === 'POST' && p === 'dcy_res') { let b = {}; try { b = JSON.parse(await req.text()); } catch (e) {} try { return json(await dcyRes765(env, b)); } catch (e) { return json({ ok: 0, motivo: String((e && e.message) || e).slice(0, 120) }); } }   /* B765: robô 17.75 devolve o Daycoval digitado */\n  if (req.method === 'POST' && p === 'refin_ok') {"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b765.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'dcyRes765' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
