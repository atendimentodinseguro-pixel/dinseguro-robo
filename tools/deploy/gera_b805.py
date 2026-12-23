#!/usr/bin/env python3
# Gera tools/deploy/publicar/b805.json e aplica em nuvem/worker.js
# B805 (Stefany 22/12 23:16 'era para cancelar as propostas não assinadas e refazer com outra conta… deixamos de fazer uma venda grande por isso' ·
# 23:48 'quero tudo pronto'). No caso de 22/12 a troca foi digitada numa conta aleatória enquanto o extrato do INSS lido pela própria nuvem trazia a
# conta corrente em que o cliente recebe. Regra da Stefany (09/12 e 11/12): a ordem da conta começa pelo EXTRATO DE HOJE.
# (1) contaExt805: conta corrente completa do extrato recente (meio = conta corrente; banco pelo nome; agência; conta com dígito).
# (2) A troca (portabilidade) usa sozinha a conta do extrato quando o cliente não mandou outra (antes: conta do sistema ou aleatória). B805_AUTO = 0 desliga só isso.
# (3) Pedido novo, sem ninguém digitar número de conta: `PEDIDO À NUVEM: AJUSTAR DADOS conta=extrato` → a nuvem pega a conta do extrato e segue o
#     caminho da B802 (troca não assinada: cancela as antigas do C6 e redigita) ou o ajuste de sempre (empréstimo novo).
# Chave B805 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
FN = r"""function contaExt805(E) { try { if (!E || !E.ok || E.velho) return null; if (!/corrente/i.test(String(E.meio || ''))) return null; const nb = String(E.pagoEm || ''); const bc = (nb.match(/^\s*(\d{3})\b/) || [])[1] || ((BANCOS1227.find(x => x[0].test(nb)) || [])[1] || ''); const agn = String(E.ag || '').replace(/\D/g, ''); const cc = String(E.cc || '').replace(/[^\dxX]/g, ''); if (!bc || /^0+$/.test(bc) || agn.length < 3 || agn.length > 5 || cc.length < 4 || /x/i.test(cc)) return null; return { banco: bc, agencia: agn, conta: cc, tipo_conta: 'CORRENTE', ext: 1 }; } catch (e) { return null; } }   /* B805: conta corrente em que o cliente recebe o benefício, lida do extrato do INSS (extrato recente) */
"""
T = [
 ["async function trocaConta802(env, P, fone, conta, origem) {", FN + "async function trocaConta802(env, P, fone, conta, origem) {"],
 ["if ((mm = cmd.match(/^AJUST(?:AR|E)\\s*(?:DADOS?|ENDERE[ÇC]O|CEP|CONTA)?\\b\\s*:?\\s*(.+)/i))) { if (String(env.B802 || '1') !== '0' && P && P.cpf) { const d802 =",
  "if ((mm = cmd.match(/^AJUST(?:AR|E)\\s*(?:DADOS?|ENDERE[ÇC]O|CEP|CONTA)?\\b\\s*:?\\s*(.+)/i))) { if (String(env.B805 || '1') !== '0' && P && P.cpf && /\\bconta\\s*[=:]\\s*(?:d?o\\s+)?extrato\\b/i.test(mm[1])) { let E5 = null; try { E5 = await f2ExtratoVe(env, P); } catch (e) {} const c5 = contaExt805(E5); if (!c5) return nao('pedi a conta do extrato, mas não achei CONTA CORRENTE completa num extrato recente deste cliente (' + (!E5 ? 'sem extrato na conversa' : E5.erro ? String(E5.erro).slice(0, 60) : E5.velho ? 'o extrato é antigo' : 'recebe por: ' + String(E5.meio || '?').slice(0, 30)) + ') → peça ao cliente o banco, a agência e a conta e mande AJUSTAR DADOS conta=<banco> <agência> <conta-dígito>'); try { await cntMais(env, 'b805_conta_extrato'); } catch (e) {} await log(env, 'f2', f4 + ' B805: conta do EXTRATO (banco ' + c5.banco + ', agência e conta corrente lidas do extrato do INSS) → vale para a proposta'); const r5 = await trocaConta802(env, P, fone, c5, cmd); if (r5 === 1) return 1; if (r5) return nao(r5); const e5 = await f2Ajusta(env, P, { conta: c5, forca: 1 }, 'agente: conta do extrato (B805)'); if (e5) return nao(e5); return 1; }   /* B805 (Stefany 22/12): AJUSTAR DADOS conta=extrato — a nuvem lê a conta do extrato, ninguém digita número de conta */ if (String(env.B802 || '1') !== '0' && P && P.cpf) { const d802 ="],
 ["contaCli: async fone => { const P = await f2Pega(env, String(fone || '')); return P && P.contaCli ? P.contaCli : null; },",
  "contaCli: async fone => { const P = await f2Pega(env, String(fone || '')); if (P && P.contaCli) return P.contaCli; if (P && String(env.B805 || '1') !== '0' && String(env.B805_AUTO || '1') !== '0') { try { const c5 = contaExt805(await f2ExtratoVe(env, P)); if (c5) { try { await cntMais(env, 'b805_troca_extrato'); } catch (e) {} return Object.assign({}, c5, { cli: 1 }); } } catch (e) {} } return null; },   /* B805: sem conta mandada pelo cliente, a troca usa a conta corrente do extrato recente (antes: a do sistema ou aleatória) */"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'contaExt805' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b805.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
