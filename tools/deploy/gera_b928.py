#!/usr/bin/env python3
# Gera tools/deploy/hunks-b928.json (ou publicar/b928.json com --publicar) e aplica em nuvem/worker.js
# B928 — FOLLOW-UP DA MANHÃ: QUEM JÁ FECHOU FICA DE FORA · 00 T TAMBÉM SEGURA O FOLLOW-UP PELO WHATSAPP WEB
#
# De onde veio: conferência da 1ª manhã da B899 (25/12/2026) e "Resolva" da Stefany (25/12 11:50).
#
# (A) Quem já fechou recebia "Passando para saber se você ainda tem interesse na simulação que te mandei… é só responder
#     SIM". Quatro conversas lidas, quatro erradas: uma cliente com a proposta assinada respondeu "Hoje não, obrigada",
#     duas responderam "Sim" (como se fosse proposta nova) e a quarta já estava aprovada. O agente teve de pedir desculpa.
#     Pelo registro do banco, até 17 dos 50 toques de simulação de 25/12 foram para quem já tinha proposta assinada viva ou
#     paga; e 4 das 23 chamadas do agente foram para cliente com troca assinada em andamento.
#     É a mesma família da B581 (Stefany 16/12: "clientes que já tinham assinado… receberam link indevidamente — erro
#     grave, corrija na nuvem"): lá só o toque do LINK ganhou a conferência no New Corban.
#     Causa: o follow-up só sabia que o cliente assinou pelo pedido do empréstimo novo (estado ass/pos/pago). Troca, aumento
#     e pedido encerrado ou repassado ficavam de fora. E a fase "simulação" sai de qualquer mensagem nossa com "R$".
# (B) O toque pelo WhatsApp Web (B828) não passava pela trava da etiqueta 00 T; pelo Zap passa (etqSombra). Em 25/12, 5 dos
#     25 foram para contato com 00 T, um deles fora do público e fechado de propósito pelo agente.
#
# O que muda (nenhum texto novo a cliente; só deixa de mandar):
#  1. Antes do toque da simulação (Zap ou WhatsApp Web) e antes de chamar o agente, a nuvem lê as propostas do CPF no New
#     Corban. Proposta fechada = em andamento, paga, com data de assinatura ou, no C6 (onde o New Corban não marca a
#     assinatura), formalização CONCLUÍDO / documento pendente na esteira do Autorizador. Feita nos últimos 45 dias, sem
#     recusa nem cancelamento.
#     · fechou e não há oferta nossa mais nova que a proposta → "já assinou (…)": nem mensagem, nem agente.
#     · há oferta mais nova (simulação do pedido, oferta de aumento ou mensagem de oferta na conversa, 10 min depois da
#       proposta) → segue como sempre.
#     · há outra proposta viva SEM assinar (até 10 dias), feita depois da fechada ou de outro tipo (novo, troca, aumento,
#       renovação) → segue como sempre: ainda falta ele assinar uma. Do mesmo tipo e mais velha = a que foi refeita → não conta.
#     · só proposta PAGA e conversa sem link nem simulação → o agente continua sendo chamado (pode querer outro).
#     · CPF: o do pedido; sem pedido, o da última proposta deste telefone na linha do tempo. Sem CPF → segue como sempre.
#     · New Corban sem resposta → tenta de novo na volta seguinte (até 3 vezes) e depois segue como sempre.
#  2. Contato com 00 T não recebe o toque pelo WhatsApp Web (vira "janela fechada (etiqueta 00 T …)", sem gastar o teto do
#     dia). Exceção igual à B749: o cliente voltou a falar e tem simulação nova depois disso.
#
# Chaves: B928 = 0 desliga tudo; por parte: B928_ASS = 0 (não confere proposta fechada), B928_T = 0 (00 T não segura o
# WhatsApp Web). Contadores: b928_ass (ficou de fora porque já fechou), b928_oferta (fechou, mas há oferta mais nova →
# seguiu), b928_pend (fechou uma, falta assinar outra → seguiu), b928_ncfalha, b928_t.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

COMENT = ("/* B928 (Stefany 25/12 11:50 'Resolva', sobre os problemas da 1ª manhã da B899): (A) quem já FECHOU recebia no follow-up da "
          "manhã 'ainda tem interesse na simulação que te mandei?' — 4 conversas lidas, 4 erradas: uma respondeu 'Hoje não, obrigada' "
          "com a proposta assinada e duas responderam 'Sim'; pelo registro do banco, até 17 dos 50 toques do dia. O follow-up só sabia "
          "da assinatura pelo pedido do empréstimo novo. Agora, antes do toque da simulação e antes de chamar o agente, lê as propostas "
          "do CPF no New Corban (e, no C6, a formalização na esteira do Autorizador): fechou e não há oferta nossa mais nova nem outra proposta esperando a assinatura → nem "
          "mensagem, nem agente. Mesma família da B581 (o toque do link já conferia). (B) o toque pelo WhatsApp Web (B828) não passava "
          "pela trava da etiqueta 00 T, que no Zap segura: agora segura igual (exceção da B749: simulação nova depois da última fala do "
          "cliente). B928 = 0 desliga tudo; B928_ASS = 0 e B928_T = 0 por parte. Contadores b928_ass, b928_oferta, b928_pend, b928_ncfalha, b928_t. */ ")

AJUDA = (
  "const b928On = (env, k) => String((env && env.B928) || '1') !== '0' && (!k || String((env && env[k]) || '1') !== '0'); "
  "const OFERTA928_RE = /valor\\s+na\\s+conta|novo\\s+cr[ée]dito|\\d{2,3}\\s*x\\s+de\\s+\\*?\\s*R\\$|parcela\\s+(?:de|fica|m[áa]xima)|op[çc][ãa]o\\s*0?[1-9]|pr[ée][-\\s]?proposta|a\\s+partir\\s+de|cerca\\s+de|aprox|libera[çc][ãa]o|\\bliberar\\b|\\bgarantir\\b|\\bsomar\\b|sem\\s+aumentar|m[áa]ximo\\s+que/i; "
  "const FORTE928_RE = /valor\\s+na\\s+conta|na\\s+(?:sua\\s+)?conta\\s*:|op[çc][ãa]o\\s*0?[1-9]|sobrou\\s+margem/i; "
  "const STATUS928_RE = /assinad|assinatura|aprovad|registrad|andando|em\\s+andamento|averba|desbloque|anu[êe]ncia|passando\\s+para\\s+saber|ficou\\s+alguma\\s+d[úu]vida|continua\\s+(?:pronta|certinha|separad)|te\\s+(?:aviso|chamo)|eu\\s+acompanho|j[áa]\\s+(?:foi|caiu|aparece|saiu)|foi\\s+(?:pag|inclu|liberad|creditad|depositad)|\\bcaiu\\b|atualizar\\s+o\\s+seu/i;   /* mensagem nossa que fala de valor mas é retorno da proposta que já existe ou toque de follow-up */ "
  "const oferta928 = tx => /R\\$\\s*\\*?\\s*\\d/.test(tx) && (FORTE928_RE.test(tx) || (OFERTA928_RE.test(tx) && !STATUS928_RE.test(tx))); "
  "const RUIM928_RE = /REPROVAD|CANCELAD|RECUSAD|FORA\\s+DA\\s+POL/i; "
  "const c6Fechou928 = e => !!e && !/^\\s*(REP|CAN)/i.test(String(e.s || '')) && !RUIM928_RE.test(String(e.a || '') + ' ' + String(e.f || '')) && /CONCLU|PENDENTE\\s+DOC|ENVIO\\s+DOC/i.test(String(e.f || '')) && !/SELFIE/i.test(String(e.f || ''));   /* esteira do C6: formalização concluída ou só o documento faltando = assinou; faltando a selfie, não */ "
  "const tipo928 = x => { const p = String((((x || {}).proposal || {}).product || {}).name || ''); return /aumento/i.test(p) ? 'aumento' : /port/i.test(p) ? 'troca' : /refin/i.test(p) ? 'refin' : /cart/i.test(p) ? 'cartao' : 'novo'; }; "
  "const t928 = s => Date.parse(String(s || '').replace(' ', 'T') + '-03:00') || 0; "
  "async function fechou928(env, o) { const P = o.P || {}, ag = o.ag; let cpf = so2(P.cpf || '').replace(/^0+/, ''); if (!cpf) { try { const r = await env.DB.prepare(\"SELECT cpf FROM lt WHERE f8 = ?1 AND cpf <> '' ORDER BY t DESC LIMIT 1\").bind(String(o.fone).slice(-8)).first(); cpf = so2((r && r.cpf) || '').replace(/^0+/, ''); } catch (e) {} } if (cpf.length < 8) return null; "
  "let A = null; try { const j = await ncReq2(env, 'GET', '/proposals?search=' + cpf + '&search_type=cpf&per_page=30'); A = j && Array.isArray(j.data) ? j.data : null; } catch (e) { A = null; } if (!A) return { erro: 1 }; "
  "let E = null; const F = [], U = []; for (const x of A) { if (!x || so2((x.customer || {}).cpf || '').replace(/^0+/, '') !== cpf) continue; const d = x.dates || {}, br = x.bank_reference || {}, bs = String(br.bank_status_description || '') + ' ' + String(br.bank_status || ''); const tc = t928(d.created_at); if (!tc || ag - tc > 45 * 864e5 || x.stage === 'canceled' || d.cancellation_date || RUIM928_RE.test(bs)) continue; const bn = String(((x.proposal || {}).bank || {}).name || '').replace(/^Banco\\s+/i, ''); let como = x.stage === 'paid' ? 'paga' : x.stage === 'in_progress' || d.formalization_date ? 'em andamento' : ''; "
  "if (/c6/i.test(bn) && x.stage !== 'paid') { if (E === null) E = (await c6Le(env)) || { p: {} }; const e6 = (E.p || {})[String(br.proposal_number || '')]; if (e6 && /^\\s*(REP|CAN)/i.test(String(e6.s || ''))) continue; if (c6Fechou928(e6)) como = 'em andamento, ' + String(e6.a || '').slice(0, 30); } "
  "if (como) F.push({ tc, como, bn, tp: tipo928(x), pago: x.stage === 'paid' }); else if (ag - tc < 10 * 864e5) U.push({ tc, bn, tp: tipo928(x) }); } if (!F.length || (o.f === 'outra' && F.every(y => y.pago))) return null; "
  "F.sort((a, b) => b.tc - a.tc); let tOf = !P.semMargem || P.oferta ? (+P.tSim || 0) : 0; for (const m of (o.ms || [])) { const au = String((m && m.autor) || ''); if (au === 'usuario' || au === 'comentario' || au === 'system') continue; if (oferta928(f2TxtMsg(m))) tOf = Math.max(tOf, Date.parse(m.createdAt) || 0); } try { const Au = await aumLe(env, o.fone); if (Au && ['oferta', 'junto'].includes(String(Au.st))) tOf = Math.max(tOf, +Au.tOf || 0); } catch (e) {} "
  "const y = F.find(z => !z.pago) || F[0]; if (tOf > F[0].tc + 600000) return { oferta: 1, tx: y.bn + ' ' + y.como }; const u = U.find(z => z.tc > F[0].tc || !F.some(q => q.tp === z.tp)); if (u) return { pend: 1, tx: u.bn + ' ' + u.tp }; return { ass: 1, tx: (y.bn + ' ' + y.como + ', feita em ' + diaCnt(F[0].tc).split('-').reverse().slice(0, 2).join('/')).slice(0, 70) }; } "
  "async function trava928(env, fone, P) { try { if (!b928On(env, 'B928_T') || String(env.ETQ_SOMBRA || '1') === '0' || String(env.ETQ_BLOQ || '1') === '0') return false; const f = f13(fone); if (!(await etqLe(env, f)).includes('T')) return false; let cli = 0; try { const z = await env.DB.prepare('SELECT tCli FROM zj WHERE fone = ?1').bind(f).first(); cli = +(z && z.tCli) || 0; } catch (e) {} if (P && cli > 0 && ['sim', 'sem30', 'mbx', 'digitando', 'dig', 'link', 'slink', 'feito', 'vig', 'chrome'].includes(String(P.st)) && (+P.tSim || 0) >= cli - 10 * 60000 && !P.semMargem) return false; return true; } catch (e) { return false; } } "
)

T = [
  # 1 — ajudantes, antes da rotina do WhatsApp Web
  ["async function fupmWa828(env, o) {", COMENT + AJUDA + "async function fupmWa828(env, o) {"],
  # 2 — 00 T segura o toque pelo WhatsApp Web (antes de conferir link e antes do teto do dia)
  ["fone)) return { ok: 0, m: 'etiqueta 00 K (quer cancelar)' }; } catch (e) {}\n  let tx = '';",
   "fone)) return { ok: 0, m: 'etiqueta 00 K (quer cancelar)' }; } catch (e) {}\n  if (await trava928(env, fone, P)) { try { await cntMais(env, 'b928_t'); await log(env, 'sombra', String(fone).slice(-4) + ' 00 T: BLOQUEADO no follow-up pelo WhatsApp Web (B928)'); } catch (e) {} return { ok: 0, m: 'etiqueta 00 T, já rejeitado ou encerrado' }; }   /* B928 */\n  let tx = '';"],
  # 3 — quem já fechou não recebe o toque da simulação nem faz o agente ser chamado (antes da trava ENC_LINK, que fica como está)
  ["'já falou hoje' : F.f); continue; }\n      if (await encLk(env, fone, P9.conv, F.tU)) {",
   "'já falou hoje' : F.f); continue; }\n      if (!bm && b928On(env, 'B928_ASS') && (F.f === 'sim' || (F.f === 'outra' && ag - F.tU <= 23.5 * 3600000))) { const a928 = await fechou928(env, { P, fone, ms, f: F.f, ag }); if (a928 && a928.ass) { res(fone, 'já assinou (' + a928.tx + ')'); try { await cntMais(env, 'b928_ass'); } catch (e) {} await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: não sai, o cliente já fechou (' + a928.tx + ') e não há oferta mais nova (B928)'); continue; } if (a928 && (a928.oferta || a928.pend)) { try { await cntMais(env, a928.oferta ? 'b928_oferta' : 'b928_pend'); } catch (e) {} } if (a928 && a928.erro) { try { await cntMais(env, 'b928_ncfalha'); } catch (e) {} if (((R0 && +R0.k) || 0) < 3) { L.r[fone.slice(-8)] = { r: 'tentar: New Corban sem resposta (ver se já assinou)', t: ag, k: ((R0 && +R0.k) || 0) + 1 }; continue; } } }   /* B928 */\n      if (await encLk(env, fone, P9.conv, F.tU)) {"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'fechou928' not in s, 'o worker já tem a B928 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b928.json' if '--publicar' in sys.argv else 'hunks-b928.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
