#!/usr/bin/env python3
# Gera tools/deploy/publicar/b847.json e aplica em nuvem/worker.js
# B847 — CONTA DE PROPOSTA JÁ ASSINADA É COM A STEFANY (Stefany 23/12 19:15: "o cliente pode mandar a conta certa, depois eu
# altero na mão, não precisa nem redigitar… se já tiver assinado, eu já altero na mão. Só me avisar que eu altero. Ela tem que
# fazer o procedimento da parte dela, de desbloqueio, anuência e tal, o resto é comigo").
# O DEFEITO (23/12 17:49): a cliente tinha assinado a proposta do C6 de manhã com a conta errada. Quando mandou a conta certa,
# a nuvem olhou a assinatura só no New Corban (que muitas vezes não marca a assinatura do C6), achou que NÃO estava assinada,
# digitou uma proposta nova, pediu para CANCELAR a assinada e mandou outro link. A cliente assinou as duas e a segunda parou
# no banco por falta de margem.
# COMO FICA (chave B847; 0 volta ao que era):
#  1. antes de redigitar por causa de dado corrigido, a nuvem confere a assinatura do C6 também na ESTEIRA do Autorizador;
#  2. proposta assinada + conta diferente → NÃO redigita, NÃO manda link novo, NÃO pede cancelamento. Avisa a Stefany na hora
#     ("PENDENTE STEFANY: alterar a conta à mão") e deixa a nota para o agente. Um aviso por proposta e por conta;
#  3. se a conta informada é a mesma que já está na proposta, não avisa nada;
#  4. cliente que assina a antiga DEPOIS de a nuvem ter digitado a nova (o link novo esperava o cancelamento): o link novo
#     não sai mais; a Stefany é avisada para alterar a conta da assinada (antes, pela B578, o link novo saía mesmo assim);
#  5. pedido que a nuvem já sabe que está assinado: se o cliente manda uma conta DIFERENTE da que está na proposta, a Stefany
#     é avisada (só quando a nuvem consegue ler a conta da proposta no New Corban e ver que é outra).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B847 CONTA DE PROPOSTA ASSINADA É COM A STEFANY (Stefany 23/12 19:15 'se já tiver assinado, eu já altero na mão, não precisa nem redigitar. Só me avisar que eu altero. Ela tem que fazer o procedimento da parte dela, de desbloqueio, anuência e tal, o resto é comigo'). Antes: a assinatura só era olhada no New Corban, que muitas vezes não marca a do C6 — em 23/12 17:49 a nuvem redigitou uma proposta assinada de manhã, pediu o cancelamento da assinada e mandou outro link. Agora a assinatura do C6 também é conferida na ESTEIRA; assinada + conta diferente → não redigita, não manda link, não pede cancelamento: avisa a Stefany na hora e deixa nota para o agente. B847 = 0 volta ao que era. */\n"
  "const b847On = env => String((env && env.B847) || '1') !== '0';\n"
  "const B847_REGRA = ' REGRA DA STEFANY (23/12 19:15): conta de proposta JÁ ASSINADA quem altera é a Stefany, À MÃO, na tela do banco — não se redigita, não se cancela e não se manda link novo. Ao cliente, 1 linha: a conta foi recebida e a correção é feita por aqui, sem assinar de novo. Ele segue com a parte dele (desbloqueio e anuência).';\n"
  "async function c6Ass847(env, nums) { try { if (!b847On(env)) return ''; const S = await c6AssLt(env, nums); return S.length ? String(S[0]) : ''; } catch (e) { return ''; } }\n"
  "const quase847 = (c, p) => { try { const so = v => String(v == null ? '' : v).replace(/[xX]/g, '0').replace(/\\D/g, '').replace(/^0+/, ''); if (!c || !p) return false; if (so(c.banco) !== so(p.bank_code != null ? p.bank_code : p.banco) || so(c.agencia) !== so(p.branch != null ? p.branch : p.agencia)) return false; const n1 = so(c.conta), a2 = (p.account != null ? p.account : p.conta), d2 = (p.account_digit != null ? p.account_digit : p.digito); const n2 = so(String(a2 == null ? '' : a2) + String(d2 == null ? '' : d2)); return n1.length >= 3 && n2.length >= 3 && (n1 === n2.slice(0, -1) || n2 === n1.slice(0, -1)); } catch (e) { return false; } };   /* mesma agência e o número só difere por 1 algarismo no fim: quase sempre é a MESMA conta escrita sem o dígito */\n"
  "async function contaMao847(env, P, conta, num, fonte, banco, o) { try { if (!b847On(env) || !P || !num || !env.DB) return ''; o = o || {}; conta = conta || {}; const ag = Date.now(); const bN = String(banco || P.banco || 'FACTA').toUpperCase(); const cpf = so2(P.cpf).padStart(11, '0'); const ct = String(conta.conta || '').replace(/[^\\dxX]/g, '');\n"
  "  let pay = null; try { const r8 = await ncReq2(env, 'GET', '/proposals?search=' + cpf.replace(/^0+/, '') + '&search_type=cpf&per_page=50'); const x8 = ((r8 && r8.data) || []).find(y => String(((y || {}).bank_reference || {}).proposal_number || '') === String(num)); pay = x8 && x8.payment && (x8.payment.account != null || x8.payment.bank_code != null) ? x8.payment : null; } catch (e) { pay = null; }\n"
  "  if (ct && pay && contaIgual824(conta, pay)) { try { await cntMais(env, 'b847_igual'); } catch (e) {} return ' A conta informada é a MESMA que já está na proposta nº ' + num + ': não há nada para alterar.'; }\n"
  "  if (o.estrito && (!ct || !pay || quase847(conta, pay))) return '';   /* aviso sem pedido de ninguém só sai quando a nuvem LEU a conta da proposta e viu que é outra */\n"
  "  const sig = so2(conta.banco).padStart(3, '0') + '/' + so2(conta.agencia) + '/' + ct; const k = 'cmao847_' + cpf + '_' + String(num).slice(-14); let ja = ''; try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); ja = String((r && r.v) || ''); } catch (e) {}\n"
  "  if (ja === sig) return B847_REGRA + ' A Stefany JÁ FOI AVISADA desta conta.';\n"
  "  try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, sig, ag + 20 * 86400000).run(); } catch (e) {}\n"
  "  const hh = new Date(ag - 3 * 3600000).toISOString().slice(11, 16); const f = so2(P.fEnvio || P.fone); const fx = f.length >= 12 ? '(' + f.slice(2, 4) + ') ' + f.slice(4, -4) + '-' + f.slice(-4) : f; const onde = /^bm:/.test(String(P.sid || P.conv || '')) ? 'Botmaker' : 'Zap';\n"
  "  const qual = ct ? 'banco ' + so2(conta.banco).padStart(3, '0') + ', agência ' + so2(conta.agencia) + ', conta com o dígito ' + ct + (/POUP/i.test(String(conta.tipo_conta || '')) ? ' (poupança)' : '') + '. Confira na mensagem dele antes de gravar' : 'a conta certa está na conversa dele';\n"
  "  try { await avisaNtfy(env, 'PENDENTE STEFANY: alterar a conta à mão no ' + bN, String(P.nm || P.nome || 'Cliente') + ' · ' + fx + ' · ' + onde + ' (CPF final ' + cpf.slice(-4) + '): a proposta ' + bN + ' nº ' + num + ' já está ASSINADA (' + fonte + ') e o cliente mandou outra conta às ' + hh + ' → ' + qual + '.' + (o.todas && o.todas.length > 1 ? ' A troca tem as propostas nº ' + o.todas.join(', ') + ': ver a conta em todas.' : '') + ' A nuvem NÃO redigitou' + (o.nova ? ' de novo e NÃO mandou o link da nº ' + o.nova + ' (essa vence sozinha)' : ' e NÃO mandou link novo') + '.'); } catch (e) {}\n"
  "  try { await nvNota(env, P, 'CONTA DE PROPOSTA ASSINADA (B847): a ' + bN + ' nº ' + num + ' já está assinada (' + fonte + ') e o cliente mandou outra conta às ' + hh + '. A nuvem NÃO redigitou e AVISOU A STEFANY para alterar a conta à mão no banco.' + (o.nova ? ' O link da nova nº ' + o.nova + ' NÃO foi mandado (ela vence sozinha) e a nº ' + num + ' NÃO é para cancelar: o pedido de cancelamento anterior perdeu a validade.' : '') + B847_REGRA); } catch (e) {}\n"
  "  try { await cntMais(env, 'b847_aviso'); } catch (e) {} try { await log(env, 'f2', String(P.fone || '').slice(-4) + ' B847: a ' + bN + ' nº ' + num + ' já está ASSINADA (' + fonte + ') e o cliente mandou outra conta → NÃO redigitei; Stefany avisada para alterar à mão'); } catch (e) {}\n"
  "  return B847_REGRA + ' A nuvem JÁ AVISOU a Stefany agora.'; } catch (e) { return ''; } }\n"
  "async function c6Para847(env, P, S, fonte) { try { if (!b847On(env) || !P || !S || !S.length) return false; const c = (P.ant || []).filter(a => a && S.includes(String(a.proposta)) && /conta/i.test(String(a.aj || ''))); if (!c.length) return false; const num = String(c[0].proposta); const nova = String(P.proposta || '');\n"
  "  await contaMao847(env, P, P.contaCli || null, num, fonte, 'C6', { nova }); try { await cntMais(env, 'b847_link_seguro'); } catch (e) {}\n"
  "  await f2Gente(env, P, 'C6: a proposta nº ' + num + ' foi ASSINADA (' + fonte + ') com a conta errada, e a nuvem já tinha digitado a nova nº ' + nova + '. O link da nova NÃO foi mandado (ela vence sozinha no banco). ⛔ NÃO cancelar a nº ' + num + ' (assinada) e NÃO mandar link novo.' + B847_REGRA + ' A Stefany já foi avisada.'); return true; } catch (e) { return false; } }\n"
)

T = [
  # 0) ajudantes
  ["async function f2Ajusta(env, P, d, origem) { if (String(env.F2_AJUSTE || '1') === '0') return 'ajuste automático desligado (F2_AJUSTE = 0)'; const st = P.st;",
   AJUDA + "async function f2Ajusta(env, P, d, origem) { if (String(env.F2_AJUSTE || '1') === '0') return 'ajuste automático desligado (F2_AJUSTE = 0)'; const st = P.st;"],
  # 1) pedido que a nuvem já sabe que está assinado: o agente pede o ajuste da conta → a Stefany é avisada
  ["if (['ass', 'pos', 'pago'].includes(st)) return 'a proposta já foi assinada — ajuste só na tela do banco';",
   "if (['ass', 'pos', 'pago'].includes(st)) return 'a proposta já foi assinada — ajuste só na tela do banco' + (st === 'ass' && d && d.conta && P.proposta ? await contaMao847(env, P, d.conta, String(P.proposta), 'pedido já assinado') : '');   /* B847 */"],
  # 2) antes de redigitar: assinatura também pela esteira do C6; assinada + conta → Stefany
  ["if (P.proposta && ['feito', 'vig', 'link', 'slink'].includes(st)) { const ja = await f2AssReal(env, P, [P.proposta]); if (ja) return 'a proposta ' + (P.banco || 'FACTA') + ' nº ' + ja.num + ' JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — ajuste só na tela do banco; não redigitei'; }",
   "if (P.proposta && ['feito', 'vig', 'link', 'slink'].includes(st)) { const ja = await f2AssReal(env, P, [P.proposta]); if (ja) return 'a proposta ' + (P.banco || 'FACTA') + ' nº ' + ja.num + ' JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — ajuste só na tela do banco; não redigitei' + (d.conta ? await contaMao847(env, P, d.conta, String(ja.num), 'New Corban: ' + ja.desc) : ''); const es847 = await c6Ass847(env, [String(P.proposta)]); if (es847) return 'a proposta ' + (P.banco || 'C6') + ' nº ' + es847 + ' JÁ FOI ASSINADA (esteira do C6) — ajuste só na tela do banco; não redigitei' + (d.conta ? await contaMao847(env, P, d.conta, es847, 'esteira do C6') : ''); }   /* B847: o New Corban muitas vezes não marca a assinatura do C6 */"],
  # 3) troca (portabilidade): idem
  ["const ja = await f2AssReal(env, P, nums); if (ja) return 'a proposta nº ' + ja.num + ' da troca JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei';",
   "const bco847 = n => String(((ops.find(o => (o.propostas || []).map(String).includes(String(n))) || {}).banco) || 'banco'); const ja = await f2AssReal(env, P, nums); if (ja) return 'a proposta nº ' + ja.num + ' da troca JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei' + await contaMao847(env, P, conta, String(ja.num), 'New Corban: ' + ja.desc, bco847(ja.num), { todas: nums }); const es847 = await c6Ass847(env, nums); if (es847) return 'a proposta nº ' + es847 + ' da troca JÁ FOI ASSINADA (esteira do C6) — conta de proposta assinada só se ajusta na tela do banco; não redigitei' + await contaMao847(env, P, conta, es847, 'esteira do C6', 'C6', { todas: nums });   /* B847 */"],
  ["if (ja8) return 'a proposta nº ' + ja8.num + ' da troca JÁ FOI ASSINADA (New Corban: ' + ja8.desc + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei';",
   "if (ja8) return 'a proposta nº ' + ja8.num + ' da troca JÁ FOI ASSINADA (New Corban: ' + ja8.desc + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei' + await contaMao847(env, P, conta, String(ja8.num), 'New Corban: ' + ja8.desc, bco847(ja8.num), { todas: nums });"],
  # 4) link novo do C6 esperando: a antiga foi assinada com a conta errada → o link novo NÃO sai mais (era a B578)
  ["if (AJ.length && String(env.C6_AJ_SOLTA || '1') !== '0') { if (await solAj(await c6AssLt(env, AJ), 'esteira do C6')) return 'solto'; }",
   "if (AJ.length && String(env.C6_AJ_SOLTA || '1') !== '0') { const S847 = await c6AssLt(env, AJ); if (await c6Para847(env, P, S847, 'esteira do C6')) return 'parou'; if (await solAj(S847, 'esteira do C6')) return 'solto'; }"],
  ["if (await solAj(sN.filter(n => A.includes(n)), 'New Corban')) { await f2Poe(env, P); return 'solto'; } }",
   "if (await c6Para847(env, P, sN.filter(n => A.includes(n)), 'New Corban')) return 'parou'; if (await solAj(sN.filter(n => A.includes(n)), 'New Corban')) { await f2Poe(env, P); return 'solto'; } }"],
  # 5) pedido já assinado e o cliente manda uma conta diferente da que está na proposta → Stefany avisada (a conversa segue normal)
  ["if (P2 && P2.st === 'val' && !(cpfT && cpfOk(cpfT))) { if (await f2ValResposta(env, P2, txt, { manda, L, aviso })) { await grava(); return; } }",
   "if (b847On(env) && P2 && P2.cpf && P2.proposta && P2.st === 'ass' && String(env.F2_AJCONTA || '1') !== '0') { try { const ck847 = contaDoTexto1227(txt); if (ck847) await contaMao847(env, P2, ck847, String(P2.proposta), 'pedido já assinado', P2.banco, { estrito: 1 }); } catch (e) {} }   /* B847: assinada + conta diferente da que está na proposta → a Stefany altera à mão; a conversa segue o caminho de sempre */\n"
   "  if (P2 && P2.st === 'val' && !(cpfT && cpfOk(cpfT))) { if (await f2ValResposta(env, P2, txt, { manda, L, aviso })) { await grava(); return; } }"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b847.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
