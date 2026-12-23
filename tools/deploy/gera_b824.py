#!/usr/bin/env python3
# Gera tools/deploy/publicar/b824.json e aplica em nuvem/worker.js
# B824 (plantão do engenheiro 23/12, conserto de defeito, visto com cliente real às 12:22): CONTA IGUAL NÃO É CONTA ERRADA.
# A regra da Stefany (22/12 23:16, B503/B802) é: proposta NÃO assinada com a conta ERRADA → cancelar e refazer com a conta
# certa. O B802, porém, mandava cancelar e refazer TODA vez que chegava um "AJUSTAR DADOS conta=…" numa troca já digitada,
# sem comparar a conta informada com a conta que já estava na proposta. Em 23/12 11:42 o agente repassou a conta que a
# cliente confirmou — a MESMA das duas propostas do C6 digitadas 4 minutos antes (só muda a escrita do dígito) — e a nuvem
# criou ordem de cancelamento das duas e ia redigitar. O robô não conseguiu cancelar (por outro defeito), o engenheiro
# anulou as ordens e nada foi cancelado.
# CONSERTO:
#  - TROCA (B802): antes de qualquer coisa a nuvem lê no New Corban a conta de pagamento de cada proposta da troca e
#    compara com a conta informada (banco, agência e conta+dígito, sem zeros à esquerda). Todas iguais → NÃO cancela, NÃO
#    redigita e diz ao agente que a conta já é essa e os links continuam valendo. Não conseguiu ler ou não achou alguma
#    proposta → NÃO cancela nada e pede para repetir o pedido (cancelar é que precisa de certeza). Na mesma leitura
#    confere de novo se alguma já foi ASSINADA: a conferência antiga devolvia "não assinada" quando o New Corban não
#    respondia (limite de requisições), e a ordem de cancelamento saía sem a assinatura ter sido olhada.
#  - EMPRÉSTIMO NOVO (B503): pedido que só muda a conta, com proposta sem assinar cuja conta já é a informada → não redigita
#    (não cria proposta duplicada); o link enviado continua valendo. Sem leitura → segue como antes.
# Conta diferente continua exatamente como antes (cancela as não assinadas do C6 e refaz). Chave B824 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

FN = r"""function contaIgual824(c, p) { const so = v => String(v == null ? '' : v).replace(/[xX]/g, '0').replace(/\D/g, '').replace(/^0+/, ''); if (!c || !p) return false; const b1 = so(c.banco), b2 = so(p.bank_code != null ? p.bank_code : p.banco); const a1 = so(c.agencia), a2 = so(p.branch != null ? p.branch : p.agencia); const n1 = so(String(c.conta == null ? '' : c.conta) + String(c.digito == null ? '' : c.digito)), n2 = so(String((p.account != null ? p.account : p.conta) == null ? '' : (p.account != null ? p.account : p.conta)) + String((p.account_digit != null ? p.account_digit : p.digito) == null ? '' : (p.account_digit != null ? p.account_digit : p.digito))); return !!b1 && b1 === b2 && !!a1 && a1 === a2 && n1.length >= 3 && n1 === n2; }   /* B824 (plantão 23/12): mesma conta = mesmo banco, mesma agência e mesmo número com o dígito, sem zeros à esquerda (o New Corban guarda a conta e o dígito separados; o pedido do agente vem com tudo junto) */
"""

T = [
 # 0. troca: compara a conta antes de mandar cancelar
 ["""async function trocaConta802(env, P, fone, conta, origem) {""",
  FN + """async function trocaConta802(env, P, fone, conta, origem) {"""],
 ["""if (ja) return 'a proposta nº ' + ja.num + ' da troca JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei';
  const ag = Date.now(); P.contaCli = Object.assign({}, conta, { forca: 1 });""",
  """if (ja) return 'a proposta nº ' + ja.num + ' da troca JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei';
  if (String(env.B824 || '1') !== '0') { let pg8 = null, ja8 = null; try { const r8 = await ncReq2(env, 'GET', '/proposals?search=' + cpf.replace(/^0+/, '') + '&search_type=cpf&per_page=50'); const L8 = (r8 && r8.data) || []; ja8 = f2AssDe(L8, nums); pg8 = nums.map(n8 => { const x8 = L8.find(y => String(((y || {}).bank_reference || {}).proposal_number || '') === n8); return x8 && x8.payment && (x8.payment.account != null || x8.payment.bank_code != null) ? x8.payment : null; }); } catch (e8) { pg8 = null; } if (ja8) return 'a proposta nº ' + ja8.num + ' da troca JÁ FOI ASSINADA (New Corban: ' + ja8.desc + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei';   /* B824: a conferência da assinatura agora é feita numa leitura que TEM de dar certo (a de cima devolve "não assinada" quando o New Corban não responde) */ if (!pg8 || pg8.some(p8 => !p8)) { try { await cntMais(env, 'b824_semler'); } catch (e8) {} await log(env, 'f2', String(fone).slice(-4) + ' B824: não consegui conferir no New Corban a conta das propostas da troca (' + nums.join(', ') + ') → NÃO cancelei nada'); return 'não consegui conferir no New Corban a conta que está nas propostas da troca (nº ' + nums.join(', ') + ') — sem essa conferência eu não cancelo nada. Mande o mesmo pedido de novo em 1 minuto'; } if (pg8.every(p8 => contaIgual824(conta, p8))) { try { await cntMais(env, 'b824_igual'); } catch (e8) {} await log(env, 'f2', String(fone).slice(-4) + ' B824: a conta informada é a MESMA das propostas da troca (' + nums.join(', ') + ') → não cancelei nem redigitei'); return 'a conta informada é a MESMA que já está nas propostas da troca (nº ' + nums.join(', ') + ') — não é conta errada: não cancelei nem redigitei, e os links já enviados continuam valendo. Só mande AJUSTAR DADOS se o cliente quiser OUTRA conta'; } }   /* B824 (plantão 23/12): o B802 mandava cancelar e refazer sem comparar; em 23/12 11:42 criou ordem de cancelamento de 2 propostas cuja conta era a mesma. Sem leitura = não cancela. B824 = 0 volta ao de antes */
  const ag = Date.now(); P.contaCli = Object.assign({}, conta, { forca: 1 });"""],
 # 1. empréstimo novo: só a conta mudou e ela já é a da proposta → não redigita
 ["""JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — ajuste só na tela do banco; não redigitei'; }
  const bA = String(P.banco || 'FACTA').toUpperCase(); let velha = '';""",
  """JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — ajuste só na tela do banco; não redigitei'; }
  if (String(env.B824 || '1') !== '0' && d.conta && mud.length === 1 && mud[0] === 'conta' && P.proposta && P.propNc && ['feito', 'vig', 'link', 'slink'].includes(st)) { let p8 = null; try { const r8 = await ncReq2(env, 'GET', '/proposals/' + P.propNc); p8 = ((r8 && r8.data) || r8 || {}).payment || null; } catch (e8) { p8 = null; } if (p8 && contaIgual824(d.conta, p8)) { try { await cntMais(env, 'b824_igual_novo'); } catch (e8) {} await f2Log(env, P, 'B824: a conta informada é a MESMA da proposta ' + String(P.banco || 'FACTA').toUpperCase() + ' nº ' + P.proposta + ' → não redigitei'); return 'a conta informada é a MESMA que já está na proposta ' + String(P.banco || 'FACTA').toUpperCase() + ' nº ' + P.proposta + ' — não é conta errada: não redigitei, e o link já enviado continua valendo. Só mande AJUSTAR DADOS se o cliente quiser OUTRA conta'; } }   /* B824: sem leitura do New Corban segue como antes */
  const bA = String(P.banco || 'FACTA').toUpperCase(); let velha = '';"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'contaIgual824' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b824.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
