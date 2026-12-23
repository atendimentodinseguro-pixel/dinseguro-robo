#!/usr/bin/env python3
# Gera tools/deploy/publicar/b849.json e aplica em nuvem/worker.js
# B849 — DOCUMENTO EM TODAS AS PROPOSTAS ABERTAS DO CLIENTE (Stefany 23/12 17:02: "ele anexou o documento só de um… tem que
# configurar o sistema, em qualquer banco que ele for anexar documento, ele anexar todos os contratos que estejam em aberto
# do cara"; 19:42 "resolva tudo").
# COMO ERA: a ordem de anexar ia para a proposta do pedido e, pela B816, para as propostas CITADAS no texto do pedido e
# (no C6) para as do mesmo cliente que a esteira mostrava pedindo documento. Cliente com empréstimo novo + 4 trocas no
# Quali: o documento entrou só no empréstimo novo; as outras 4 o agente teve de pedir uma a uma.
# COMO FICA (chave B849; 0 volta ao que era):
#  - quando sai uma ordem de anexar COM arquivo, a nuvem acha o CPF da proposta no New Corban, lista as propostas ABERTAS
#    desse CPF (nem pagas, nem canceladas, nem recusadas, até 60 dias) e manda o mesmo documento para:
#      · todas as do QUALI (empréstimo novo, trocas, refin, aumento);
#      · as do C6 que a esteira mostra PEDINDO documento agora (no C6 só há onde anexar quando o banco pede; se pedir
#        depois, a B804 e o documento automático já reenviam o arquivo guardado, sem pedir de novo ao cliente);
#    vale também de um banco para o outro (pedido do Quali leva para o C6 que está pedindo, e o contrário).
#  - proposta que já tem ordem com o robô ou documento já anexado não recebe ordem repetida;
#  - no máximo B849_MAX (12) propostas a mais por pedido; pedido sem arquivo não espalha nada.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B849 DOCUMENTO EM TODAS AS PROPOSTAS ABERTAS DO CLIENTE (Stefany 23/12 17:02 'em qualquer banco que ele for anexar documento, ele anexar todos os contratos que estejam em aberto do cara' · 19:42 'resolva tudo'): quando sai uma ordem de anexar com arquivo, a nuvem acha o CPF da proposta no New Corban e manda o mesmo documento para todas as propostas ABERTAS dele no Quali e para as do C6 que a esteira mostra pedindo documento (no C6 só há onde anexar quando o banco pede). Vale de um banco para o outro. Não repete ordem de proposta que já está com o robô ou já foi anexada. B849 = 0 volta ao que era (só as citadas no pedido, B816); B849_MAX = quantas a mais por pedido (12). */\n"
  "const b849On = env => String((env && env.B849) || '1') !== '0';\n"
  "async function docTodas849(env, d) { const out = []; try { if (!b849On(env) || !d || !d.num || !env.NC_TOKEN) return out; const alvo = String(d.num).toUpperCase(); const r = await ncReq2(env, 'GET', '/proposals?search=' + encodeURIComponent(d.num) + '&search_type=bank_proposal_id&per_page=10'); const p = ((r && r.data) || []).find(x => String((((x || {}).bank_reference) || {}).proposal_number || '').toUpperCase() === alvo); const cpf = so2((((p || {}).customer) || {}).cpf).replace(/^0+/, ''); if (!cpf) return out;\n"
  "  const r2 = await ncReq2(env, 'GET', '/proposals?search=' + cpf + '&search_type=cpf&per_page=50'); const L = ((r2 && r2.data) || []).filter(x => so2((((x || {}).customer) || {}).cpf).replace(/^0+/, '') === cpf); let E = null; try { E = await c6Le(env); if (!(E && E.p && Date.now() - (+E.tl || +E.t || 0) < 60 * 60000)) E = null; } catch (e) { E = null; }\n"
  "  const visto = new Set([alvo]); const max = Math.max(1, Math.min(40, +env.B849_MAX || 12));\n"
  "  for (const x of L) { if (out.length >= max) break; const br = (x && x.bank_reference) || {}; const n = String(br.proposal_number || '').toUpperCase(); if (!n || visto.has(n)) continue; visto.add(n); if (['canceled', 'paid'].includes(String(x.stage || '')) || ((x.dates || {}).cancellation_date)) continue; if (/REPROVAD|CANCELAD|RECUSAD|FORA\\s+DA\\s+POL[ÍI]TICA|\\bPAG[OA]\\b|INTEGRAD/i.test(String(br.bank_status_description || br.bank_status || ''))) continue; const tC = Date.parse(String(((x.dates || {}).created_at) || '').replace(' ', 'T') + 'Z') || 0; if (tC && Date.now() - tC > 60 * 86400000) continue; const b = docAutoBanco((((x.proposal || {}).bank) || {}).name);\n"
  "    if (b === 'Quali' && /^QUA\\d{6,}$/.test(n)) out.push({ banco: 'Quali', num: n }); else if (b === 'C6' && /^\\d{9,10}$/.test(n)) { const e = E && E.p[n]; if (e && C6_PEDE816.test(String(e.f || '')) && /FORM\\W*DIG|DOC/i.test(String(e.a || ''))) out.push({ banco: 'C6', num: n }); } } } catch (e) {} return out; }\n"
)

T = [
  # 0) ajudantes
  ["async function docAviso(env, o) { try {",
   AJUDA + "async function docAviso(env, o) { try {"],
  # 1) depois das citadas (B816): todas as abertas do cliente
  ["await docVarre(env); return rb ? (it.rep ? 'rep' : 'rb') : true; } catch (e) { return false; } }",
   "if (b849On(env) && !o.m816 && d.num && Array.isArray(it.arqs) && it.arqs.length && it.rb === 1) { try { const T849 = await docTodas849(env, d); if (T849.length) { const L849 = await docLe(env); const N849 = T849.filter(x => !L849.some(y => y && y.id === x.num && (y.rb === 1 || y.rb === 2))); for (const x of N849) await docAviso(env, { canal: o.canal, ref: o.ref, conv: o.conv, nome: o.nome, m816: 1, sv849: 1, arqs: it.arqs, tx: 'anexar no ' + (x.banco === 'Quali' ? 'Quali' : 'C6 Autorizador (DOC IDENTIFICACAO, frente e verso, e clicar em Aprova)') + ' o documento na proposta ' + x.num }); if (N849.length) { try { await cntMais(env, 'b849_extras', N849.length); } catch (e) {} await log(env, 'aviso', 'documento ' + (d.banco || '') + ' ' + d.num + ': B849 — o mesmo documento vai também para as outras propostas ABERTAS do cliente: ' + N849.map(x => x.banco + ' ' + x.num).join(', ') + ' (Stefany 23/12 17:02)'); } } } catch (e849) {} }\n"
   "    if (!o.sv849) await docVarre(env); return rb ? (it.rep ? 'rep' : 'rb') : true; } catch (e) { return false; } }"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b849.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
