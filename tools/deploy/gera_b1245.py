#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1245.json (--json --publicar) e aplica em nuvem/worker.js
# B1245 — O SEGUNDO BANCO FUNCIONA MESMO QUANDO O AGENTE DIGITOU FORA DA NUVEM
#
# Visto em 29/12/2026 (falhas 5651, 5657 e 5663): a cliente aceitou; a nuvem parou porque achou um contrato dela pago 13 dias antes, com a margem de hoje livre; o agente digitou pelo conector
# em dois bancos, os links não abriram, e o pedido SEGUNDO BANCO voltou "não há link da FACTA sem assinar", porque a nuvem não conhecia as propostas do agente.
#
# Agora:
# - com o pedido parado, o SEGUNDO BANCO procura no New Corban o empréstimo novo do mesmo CPF, benefício e parcela, sem assinatura, de até 7 dias: a mais nova vira a atual, com a conta dela,
#   e as outras contam como antigas. Se alguma já foi assinada, recusa como sempre;
# - contrato PAGO há menos de 20 dias não trava a digitação quando a margem lida no banco há menos de 24 h cobre a parcela. Proposta sem assinatura com mais de 72 h também não trava
#   (menos C6 com C6). Nada é cancelado.
#
# B1245 = 0 volta ao de antes. Contadores: b1245_fora e b1245_livre.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function ncPendVelha(env, cpf, n59) {',
  "/* B1245 (auditoria 29/12, falhas 5651, 5657 e 5663): a cliente aceitou R$ 6.237,92; a nuvem parou porque achou um contrato dela PAGO 13 dias antes (com a margem lida hoje livre), o agente digitou pelo conector na FACTA e no C6, os links não abriram e o SEGUNDO BANCO voltou 'não há link da FACTA sem assinar (estado zelok)': a nuvem não conhecia as propostas do agente. Agora (a) com o pedido parado, o SEGUNDO BANCO procura no New Corban o empréstimo novo do mesmo CPF, mesmo benefício e mesma parcela, sem assinatura, de até 7 dias: a mais nova vira a atual, com a conta dela, e as outras contam como antigas; se alguma já foi assinada, recusa como sempre; (b) ao digitar, contrato PAGO não trava quando a margem lida no banco há menos de 24 h cobre a parcela, e proposta sem assinatura com mais de 72 h também não trava (menos C6 com C6). Nada é cancelado. B1245 = 0 desliga; contadores b1245_fora e b1245_livre */\nconst b1245On = env => String((env && env.B1245) || '1') !== '0', bco1245 = x => { const n = String((((x || {}).proposal || {}).bank || {}).name || ''); return /C6/i.test(n) ? 'C6' : /FACTA/i.test(n) ? 'FACTA' : /QUALI/i.test(n) ? 'QUALIBANK' : n.toUpperCase(); }, dt1245 = x => Date.parse(String(((x || {}).dates || {}).created_at || '').replace(' ', 'T') + '-03:00') || 0;\nasync function abertas1245(env, P) { try { if (!b1245On(env) || !P || !P.cpf || (P.proposta && ['feito', 'vig'].includes(P.st)) || !['zelok', 'gente', 'repassado', 'erro', 'fim'].includes(String(P.st))) return 0; const cN = so2(P.cpf).replace(/^0+/, ''), pr = [P.parc, P.parcReal].map(numL2).filter(v => v > 0), nbP = so2(P.nb || (P.ficha || {}).beneficio).replace(/^0+/, ''); if (!pr.length) return 0;\n  const r = await ncReq2(env, 'GET', '/proposals?search=' + cN + '&search_type=cpf&per_page=30'); const V = ((r && r.data) || []).filter(x => { const b = (x || {}).bank_reference || {}, p = (x || {}).proposal || {}, nb = so2(((x || {}).benefit || {}).registration_number).replace(/^0+/, ''); return b.proposal_number && so2(((x || {}).customer || {}).cpf).replace(/^0+/, '') === cN && x.stage === 'awaiting_formalization' && /^PENDENTE FORMALIZA/i.test(String(b.bank_status_description || b.bank_status || '')) && !(x.dates || {}).formalization_date && !(x.dates || {}).cancellation_date && /margem livre/i.test(String((p.product || {}).name || '')) && pr.some(v => Math.abs(v - (+p.installment_amount || 0)) < 0.011) && (!nbP || !nb || nbP === nb) && Date.now() - dt1245(x) < 7 * 864e5; }).sort((a, b) => dt1245(b) - dt1245(a));\n  if (!V.length) return 0; const N = V.map(x => String(x.bank_reference.proposal_number)), ja = await f2AssReal(env, P, N); if (ja) { P.proposta = String(ja.num); P.banco = bco1245(V[N.indexOf(String(ja.num))] || V[0]); return 1; }\n  const v0 = V[0], y = v0.payment || {}, ct = String(y.account == null ? '' : y.account) + String(y.account_digit == null ? '' : y.account_digit); P.ant = [].concat(P.ant || [], V.slice(1).map(x => ({ proposta: String(x.bank_reference.proposal_number), banco: bco1245(x), lib: brl2(+x.proposal.released_amount || 0), t: Date.now(), subst: 1, aj: 'digitada fora da nuvem' }))).slice(-4); P.proposta = N[0]; P.propNc = v0.id; P.banco = bco1245(v0); P.libReal = brl2(+v0.proposal.released_amount || 0);\n  if (!P.contaCli && so2(y.bank_code) && so2(y.branch).length >= 3 && /^\\d{4,}$/.test(ct) && !/^1111\\d{2,3}$/.test(ct)) { P.contaCli = { banco: so2(y.bank_code).padStart(3, '0'), agencia: so2(y.branch), conta: ct, tipo_conta: /POUP/i.test(String(y.type || '')) ? 'POUPANCA' : 'CORRENTE', cli: 1 }; P.fichaOk = 1; }\n  try { await cntMais(env, 'b1245_fora'); await f2Log(env, P, 'B1245: o pedido estava parado, mas o cliente tem ' + V.length + ' proposta(s) sem assinatura digitada(s) fora da nuvem com esta parcela → a mais nova (' + P.banco + ' …' + N[0].slice(-4) + ') vale como a atual para o segundo banco'); } catch (e) {} return 1; } catch (e) { return 0; } }\nasync function livra1245(env, P, L) { const out = []; try { if (!b1245On(env) || !P) return out; const mg = Number(P.margFlash), hoje = !!(P.flashOk && mg > 0 && mg >= numL2(P.parc) - 0.005 && Date.now() - (+P.flashT || 0) < 864e5), nv = x => /margem livre/i.test(String((((x || {}).proposal || {}).product || {}).name || '')); const num = x => String(((x || {}).bank_reference || {}).proposal_number || '');\n  const dPg = Math.max(1, Math.min(90, +(env.F2_59_PAGO || 20))) * 864e5, pg = x => Date.parse(String(((x || {}).dates || {}).payment_date || '').replace(' ', 'T')) || dt1245(x); for (const x of L || []) if (num(x) && nv(x) && hoje && x.stage === 'paid' && Date.now() - pg(x) <= dPg) out.push(num(x)); const V = (L || []).filter(x => num(x) && nv(x) && x.stage === 'awaiting_formalization' && dt1245(x) && Date.now() - dt1245(x) >= 72 * 3600000 && !(bco1245(x) === 'C6' && String(P.banco || '').toUpperCase() === 'C6')); for (const x of V) if (!(await f2AssReal(env, P, [num(x)]))) out.push(num(x)); } catch (e) {} return out; }\nasync function ncPendVelha(env, cpf, n59) {")
h("if (!P || !P.cpf) return nao(semP); const bA2 = String(P.banco || 'FACTA').toUpperCase();",
  "if (!P || !P.cpf) return nao(semP); const ab45 = await abertas1245(env, P); const bA2 = String(P.banco || 'FACTA').toUpperCase();   /* B1245 */")
h("    if (!P.proposta || !['feito', 'vig'].includes(P.st)) return nao('não há link da FACTA sem assinar neste pedido (estado '",
  "    if (!P.proposta || (!['feito', 'vig'].includes(P.st) && !ab45)) return nao('não há link da FACTA sem assinar neste pedido (estado '")
h('async function ncTem1559(env, cpf, menos, soNovo, desde761) {',
  'async function ncTem1559(env, cpf, menos, soNovo, desde761, P45) {')
h("const a = L.find(x => ['in_progress', 'paid', 'awaiting_formalization'].includes(x.stage)",
  "const l45 = P45 ? await livra1245(env, P45, L) : []; const a = L.find(x => ['in_progress', 'paid', 'awaiting_formalization'].includes(x.stage)")
h("&& !(menos && [].concat(menos).map(String).includes(String(((x || {}).bank_reference || {}).proposal_number || '')))); return a ?",
  "&& !(menos && [].concat(menos).map(String).includes(String(((x || {}).bank_reference || {}).proposal_number || ''))) && !(l45.length && l45.includes(String(((x || {}).bank_reference || {}).proposal_number || '')))); if (l45.length && !a) { try { await cntMais(env, 'b1245_livre'); await f2Log(env, P45, 'B1245: não travam a digitação: ' + l45.map(z => '…' + z.slice(-4)).join(', ') + ' (contrato pago com a margem de hoje conferida, ou proposta sem assinatura com mais de 72 h)'); } catch (e) {} }   /* B1245 */ return a ?")
h(".map(a => a && a.proposta)).filter(Boolean), String(env.F2_59_SO_NOVO || '1') !== '0'); let n59 = await le967();",
  ".map(a => a && a.proposta)).filter(Boolean), String(env.F2_59_SO_NOVO || '1') !== '0', 0, P /* B1245 */); let n59 = await le967();")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'abertas1245' not in s, 'o worker já tem a B1245: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1245.json' if '--publicar' in sys.argv else 'hunks-b1245.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
