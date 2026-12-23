#!/usr/bin/env python3
# Gera tools/deploy/publicar/b843.json e aplica em nuvem/worker.js
# B843 — NÃO COBRAR LINK DE PROPOSTA QUE O CLIENTE JÁ TROCOU POR OUTRA (Stefany 23/12 17:45, com a foto da conversa:
# "Chegou um link que ele não tinha pedido; os que ele já tinha pedido foram assinados. Não deixa a nuvem repetir isso").
# Caso real do dia: o cliente recebeu o link de um empréstimo novo, disse que concluía mais tarde (a nuvem marcou o lembrete
# para 3 h depois), pediu outro valor, a proposta nova foi feita e ASSINADA, e 35 minutos depois da assinatura a nuvem mandou
# o lembrete "conforme combinamos… a sua proposta está no link que te mandei" com o link da proposta ANTIGA.
# Causa: antes do lembrete e dos toques do link a nuvem só conferia se AQUELA proposta estava assinada; não olhava se o
# cliente já tinha assinado outra depois daquele link.
# AGORA (a leitura do New Corban é a mesma que já era feita; não há leitura a mais):
#  - empréstimo novo do mesmo benefício assinado DEPOIS do link → a proposta antiga está SUBSTITUÍDA: a nuvem não manda o
#    lembrete nem os toques, encerra a cobrança dela e deixa nota na conversa (não pedir assinatura da antiga);
#  - outro produto (troca, refin) assinado depois do link → a nuvem não manda mais lembrete nem toque desse link sozinha e
#    deixa nota para o agente decidir (se o cliente pediu aquele também, o agente lembra com as palavras dele); continua
#    vigiando: se ele assinar, segue normal;
#  - proposta de outro benefício, cancelada/recusada, ainda sem assinatura ou assinada ANTES do link → não muda nada.
# Chave B843 (0 volta ao de antes). Não muda texto ao cliente.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B843 (Stefany 23/12 17:45: 'chegou um link que ele não tinha pedido; os que ele já tinha pedido foram assinados. Não deixa a nuvem repetir isso'; caso real: lembrete do horário combinado com o link da proposta ANTIGA 35 min depois de o cliente assinar a NOVA): antes do lembrete e dos toques do link a nuvem olha, na mesma leitura do New Corban, se o cliente assinou OUTRA proposta depois daquele link. Empréstimo novo do mesmo benefício → antiga substituída (para de cobrar, nota). Outro produto → não cobra sozinha (nota ao agente), segue vigiando. B843 = 0 desliga. */\n"
  "const b843On = env => String((env && env.B843) || '1') !== '0';\n"
  "const f2Tipo843 = x => { const t = String((((x || {}).proposal || {}).product || {}).name || ((x || {}).product || {}).name || '') + ' ' + String(((x || {}).proposal || {}).table_name || ''); return /PORT/i.test(t) ? 'troca' : /REFIN/i.test(t) ? 'refin' : /CART[ÃA]O|\\bRMC\\b|\\bRCC\\b/i.test(t) ? 'cartao' : 'novo'; };\n"
  "const f2Benef843 = x => String((((x || {}).benefit || {}).registration_number) || (((x || {}).references || {}).benefit_id) || '').replace(/\\D/g, '');\n"
  "function f2Outra843(L, P) { try { const meu = String((P && P.proposta) || ''); const tL = +(P && P.tLink) || 0; if (!meu || !tL) return null; const dt = s => Date.parse(String(s || '').replace(' ', 'T') + '-03:00') || 0; const eu = (L || []).find(x => String(((x || {}).bank_reference || {}).proposal_number || '') === meu); if (!eu) return null; const tipoMeu = f2Tipo843(eu), benMeu = f2Benef843(eu); let melhor = null;\n"
  "    for (const x of (L || [])) { const br = (x && x.bank_reference) || {}; const n = String(br.proposal_number || ''); if (!n || n === meu) continue; const bs = String(br.bank_status_description || br.bank_status || ''); const d = x.dates || {}; if (d.cancellation_date || String(x.stage || '') === 'canceled' || /REPROVAD|CANCELAD|RECUSAD|FORA\\s+DA\\s+POL[ÍI]TICA|EXPIRAD/i.test(bs)) continue;\n"
  "      const assinada = (x.stage && x.stage !== 'awaiting_formalization') || F2_ASS_RE.test(bs) || !!d.formalization_date; if (!assinada) continue; const tA = dt(d.formalization_date) || dt(d.created_at); if (!tA || tA < tL - 5 * 60000) continue;   /* só o que foi assinado DEPOIS deste link */\n"
  "      const tp = f2Tipo843(x), bn = f2Benef843(x); if (tp === 'novo' && tipoMeu === 'novo' && benMeu && bn && benMeu !== bn) continue;   /* empréstimo novo de OUTRO benefício não diz nada sobre este */\n"
  "      const o = { num: n, tipo: tp, t: tA, banco: String((((x.proposal || {}).bank) || {}).name || '').replace(/^Banco\\s+/i, ''), v: +((x.proposal || {}).released_amount) || 0, igual: tp === 'novo' && tipoMeu === 'novo' }; if (!melhor || (o.igual && !melhor.igual) || (o.igual === melhor.igual && o.t > melhor.t)) melhor = o; }\n"
  "    return melhor; } catch (e) { return null; } }\n"
  "async function f2Subst843(env, P, ag) { try { if (!b843On(env) || !P) return false; const o = P.__o843; if (!o) return false; const vl = o.v > 0 ? ' (R$ ' + brl2(o.v) + ')' : ''; const ant = String(P.proposta || ''); const meuV = String(P.libReal || P.lib || '');\n"
  "    if (o.igual) { P.st = 'fim'; P.tSt = ag; P.fim = 'substituída pela nº ' + o.num; P.subst843 = { n: o.num, t: ag }; if (P.comb && P.comb.t && !P.comb.feito) P.comb.feito = -1; await f2Poe(env, P); try { await nvNota(env, P, 'PROPOSTA SUBSTITUÍDA: o cliente já assinou a ' + o.banco + ' nº ' + o.num + vl + ' depois do link da nº ' + ant + (meuV ? ' (R$ ' + meuV + ')' : '') + ', que não foi assinada. A nuvem PAROU de cobrar a antiga: sem lembrete e sem toque do link. Não pedir assinatura da antiga (o banco vence a proposta sozinho).'); } catch (e) {} await f2Log(env, P, 'B843: o cliente assinou outra proposta de empréstimo novo (nº ' + o.num + ') depois deste link → a nº ' + ant + ' está substituída: paro de cobrar'); try { await cntMais(env, 'b843_subst'); } catch (e) {} return true; }\n"
  "    if (!P.semToque843) { P.semToque843 = { n: o.num, t: ag }; try { await nvNota(env, P, 'ATENÇÃO, AGENTE: o cliente assinou a ' + o.banco + ' nº ' + o.num + vl + ' depois do link da nº ' + ant + (meuV ? ' (R$ ' + meuV + ')' : '') + ', que ainda não foi assinada. A nuvem NÃO manda mais lembrete nem toque desse link sozinha (ele pode não ter pedido essa). Se ele pediu essa também, lembrar com as palavras dele; se não pediu, não mandar.'); } catch (e) {} await f2Log(env, P, 'B843: o cliente assinou outra proposta (nº ' + o.num + ', ' + o.tipo + ') depois deste link → a nuvem não cobra mais este link sozinha (nota ao agente); segue vigiando a assinatura'); try { await cntMais(env, 'b843_pausa'); } catch (e) {} }\n"
  "    const Q = P.tq = P.tq || {}; for (const k of ['t40', 't132', 'd9', 'd15']) if (!(Q[k] > 0)) Q[k] = -1; if (P.comb && P.comb.t && !P.comb.feito) P.comb.feito = -1; P.st = 'vig'; P.tSt = ag + f2Vg(P, ag); await f2Poe(env, P); return true; } catch (e) { return false; } }\n"
)

T = [
  # 0) ajudantes
  ["async function f2Assinou(env, P) { try { const cN = so2(P.cpf).replace(/^0+/, '');",
   AJUDA + "async function f2Assinou(env, P) { try { const cN = so2(P.cpf).replace(/^0+/, '');"],
  # 1) a leitura que já existia guarda se há outra proposta assinada depois do link (não vai para o banco de dados)
  ["if (!a) return 'erro'; try { const br9 = a.bank_reference || {}; P._bs = ",
   "if (!a) return 'erro'; try { if (b843On(env)) Object.defineProperty(P, '__o843', { value: f2Outra843((j && j.data) || [], P), enumerable: false, configurable: true, writable: true }); } catch (e) {} try { const br9 = a.bank_reference || {}; P._bs = "],
  # 2) lembrete do horário combinado (vigia da assinatura)
  ["if (as && as !== 'erro') return f2Mudou(env, P, as);\n  const C = P.comb; let fez = 0;",
   "if (as && as !== 'erro') return f2Mudou(env, P, as);\n  if (as !== 'erro' && await f2Subst843(env, P, ag)) return 0;   /* B843 */\n  const C = P.comb; let fez = 0;"],
  # 3) toques do link (40 min, /132, dia seguinte)
  ["const as = await f2Assinou(env, P); if (as === 'erro') return 1; P.tAs = ag; if (as) return f2Mudou(env, P, as);",
   "const as = await f2Assinou(env, P); if (as === 'erro') return 1; P.tAs = ag; if (as) return f2Mudou(env, P, as); if (await f2Subst843(env, P, ag)) return 0;   /* B843 */"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b843.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
