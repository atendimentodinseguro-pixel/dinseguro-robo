#!/usr/bin/env python3
# Gera o arquivo de trechos da B914 e aplica em nuvem/worker.js — PRONTA, NÃO PUBLICADA: espera o sim da Stefany
# (a pergunta foi feita a ela em 24/12 18:15 pelo engenheiro da nuvem: "pedir o extrato ANTES de oferecer empréstimo novo?").
# B914 (plantão do engenheiro 24/12, rodada das 17:53; falhas 4116-4119, dois clientes em 40 min):
#   a nuvem ofereceu empréstimo novo de dezenas de milhares de reais pela margem do FullConsig, o cliente ACEITOU e a margem
#   não existia (um caso parou no aceite pela B747; no outro o extrato do próprio cliente mostrou margem zerada).
#   Causa: a conferência com o Multicorban ANTES da oferta (B747/B812) pede a ficha do benefício do pedido; quando o
#   Multicorban devolve a LISTA de benefícios e o benefício do FullConsig NÃO é linha ATIVA dela, a B903 não escolhe
#   ("sem escolha segura") e a conferência ficava sem ficha — a oferta saía sem conferência nenhuma. No aceite, a B747
#   consulta SEM o benefício, lê a única matrícula ativa e barra a digitação: tarde demais, o cliente já disse sim.
#   O que muda:
#   (1) na consulta, com a lista em dúvida e UMA só matrícula ativa (outra que não a do pedido), a nuvem lê a ficha dela
#       (consulta normal, sem custo). Se ela mostra margem abaixo de R$ 25 COM contrato(s) e o FullConsig daria oferta de
#       empréstimo novo → mesmo caminho da B812: nenhuma simulação de empréstimo novo, nota na conversa e agente chamado
#       para pedir o EXTRATO. Nenhuma mensagem nova a cliente. Chave B914 = 0 desliga; contadores b914_outra e b914_agente.
#   (2) antes de DIGITAR (b812Confere), a mesma leitura: margem da única matrícula ativa menor que a parcela, com
#       contrato(s) → NÃO digita e devolve ao agente (igual à B747 do aceite). Chave B914_DIG = 0; contador b914_dig.
#   Depende da B913 (medição) já aplicada. Para publicar: git pull, python3 tools/deploy/gera_b914.py --publicar,
#   git mv nuvem/pronto_b914_teste.mjs nuvem/teste_b914.mjs, bateria inteira, commit com o worker, push, conferir a Action.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

A1 = "/* B913 (plantão 24/12, falhas 4116-4119) — só medição:"
N1 = r"""/* B914 (plantão 24/12, falhas 4116-4119; PRONTA, espera o sim da Stefany): lista em dúvida — o benefício do pedido (FullConsig) não é linha ATIVA da lista do Multicorban. Quando quem chama pede (diag.so914, só na consulta normal, sem custo) e há UMA só matrícula ativa, lê a ficha dela e entrega em diag.R914 — quem chama decide; a resposta da mcFicha continua 'sem ficha'. B914 = 0 desliga */
async function mc914(env, L, op, c11, tk, diag) { if (!diag) return; const q = String(diag.nb || '').replace(/\D/g, '').replace(/^0+/, ''); const at = (L || []).filter(x => x && x.ativo && x.mat); const mats = [...new Set(at.map(x => x.mat))];
  if (String((env && env.B914) || '1') === '0' || !diag.so914 || op !== 'dataBase' || !q || mats.length !== 1 || mats[0] === q) return;
  const e = at.filter(x => x.mat === mats[0]).sort((a, b) => String(b.ddb).localeCompare(String(a.ddb)))[0]; let x2 = null; try { x2 = await mcPede(env, 'POST', '/search/consult', { methodOperation: op, methodConsult: 'matricula', versaoTela: 'v2', dataOrgao: e.orgao || 'inss', dataConsult: e.bruto, CPF: c11, _token: tk }, { 'X-CSRF-TOKEN': tk }, 12000); } catch (er) { return; }
  let j2 = null; try { j2 = JSON.parse((x2 && x2.tx) || ''); } catch (er) {} if (!(j2 && typeof j2.hash === 'string' && j2.hash.length > 500)) return;
  const R2 = mcLer(j2.hash); const nb2 = String(R2['Número Benefício'] || '').replace(/\D/g, '').replace(/^0+/, ''); if (!(Object.keys(R2).length > 5 && nb2 && nb2 === e.mat)) return;
  try { const M = portMcLe(j2.hash); R2.__ctMc = M ? Object.keys(M).length : 0; } catch (er) {} diag.R914 = R2; diag.mat914 = e.mat; try { await cntMais(env, 'b914_outra'); } catch (er) {} }
function b914Le(d) { const R = d && d.R914; if (!R) return null; const b = String(R['Margem disponível'] || R['Margem Disponível'] || ''); if (!/\d/.test(b)) return null; return { v: numL2(b.replace(/[^\d.,-]/g, '')), n: +R.__ctMc || 0, mat: String(d.mat914 || '').slice(-4) }; }
function b914Msg(mFc, sup, nbFc, L9, fa, parc) { return 'MARGEM NÃO CONFIRMADA (B914, mesma regra da B812): o FullConsig mostra margem de R$ ' + brl2(+mFc || 0) + (sup ? ' (SUPOSTA: FullConsig sem contratos)' : '') + ' no benefício final ' + (String(nbFc || '').replace(/\D/g, '').slice(-4) || '?') + ', mas na lista do Multicorban esse benefício NÃO aparece como ATIVO; o único benefício ATIVO lá é o final ' + (L9.mat || '?') + ', com margem de R$ ' + brl2(+L9.v || 0) + ' e ' + L9.n + ' contrato(s)' + (parc > 0 ? ' — não cabe a parcela de R$ ' + brl2(parc) : '') + (fa && fa.n ? ' · FACTA (banco nosso) tem ' + fa.n + ' contrato(s) deste CPF, parcela R$ ' + brl2(fa.parc) + (fa.ced ? ' (cedido)' : '') : fa && fa.n === 0 ? ' · FACTA: nenhum contrato dele lá' : '') + ' → NÃO ofereça nem digite EMPRÉSTIMO NOVO. Peça o EXTRATO DE EMPRÉSTIMO (é ele que confirma o benefício e a margem) e, enquanto isso, siga com o que ele tiver além disso (aumento do INSS, troca, refin). Extrato com margem → SIMULAR/DIGITAR normal com a margem do extrato.'; }
"""

A2 = "try { await mc913(env, h, L, op, diag); } catch (e913) {}   /* B913: medição */ return { lista: L.length }; }"
N2 = "try { await mc913(env, h, L, op, diag); } catch (e913) {}   /* B913: medição */ try { await mc914(env, L, op, c11, tk, diag); } catch (e914) {}   /* B914 */ return { lista: L.length }; }"

A3 = "if (f && !f.erro && !f.mc && (mcLiga('MC_MARGEM') || (mcLiga('MC_CONTA') && !f2ContaOk(f.conta)))) { try { RM = await mcFicha(env, so2(x.cpf).padStart(11, '0'), undefined, { nb: String((f && f.beneficio) || '') });"
N3 = "const d914 = { nb: String((f && f.beneficio) || ''), so914: mcLiga('MC_MARGEM') ? 1 : 0 };   /* B914 */ if (f && !f.erro && !f.mc && (mcLiga('MC_MARGEM') || (mcLiga('MC_CONTA') && !f2ContaOk(f.conta)))) { try { RM = await mcFicha(env, so2(x.cpf).padStart(11, '0'), undefined, d914);"

A4 = "  if (RM && mcLiga('MC_MARGEM') && !f.extrLido) { const bruto = "
N4 = r"""  if (!RM && d914.R914 && String(env.B914 || '1') !== '0' && mcLiga('MC_MARGEM') && !f.extrLido && !f2Novo90(f)) { const L9 = b914Le(d914); const c9 = f2Calc(f); if (L9 && L9.v < 25 && L9.n > 0 && c9 && c9.ok) { const fa9 = await b812Facta(env, x.cpf); const m9 = 'CASO DE DECISÃO — ' + b914Msg(c9.marg, mFc812 < 25, f.beneficio, L9, fa9, 0); try { await cntMais(env, 'b914_agente'); } catch (e) {} try { await nvNota(env, x, m9); } catch (e) {} await f2Chama(env, { fone: x.fone, fEnvio: x.fEnvio || x.fone, sid: x.sid, conv: x.conv, nome: x.nome || '' }, m9); await log(env, 'f2', String(x.fone).slice(-4) + ' B914: o benefício do FullConsig (margem R$ ' + brl2(c9.marg) + ') não é linha ATIVA no Multicorban; a única ativa lá tem margem R$ ' + brl2(L9.v) + ' (' + L9.n + ' contrato(s)) → sem simulação de empréstimo novo, agente pede o extrato'); try { await x.L('F2: B914 margem não confirmada → agente'); } catch (e) {} if (x.E) { x.E.ordem = x.ag; x.E.cpf = '***' + String(x.cpf || '').slice(-5); } return true; } }   /* B914 (plantão 24/12, falhas 4116-4119): a conferência antes da oferta ficava sem ficha quando o benefício do FullConsig não é linha ATIVA da lista do Multicorban, e a oferta saía pela margem do FullConsig; o cliente aceitava e a margem não existia. Mesmo caminho da B812. B914 = 0 desliga */
""" + A4

A5 = "const RM = await mcFicha(env, so2(P.cpf).padStart(11, '0'), undefined, { nb: String((P.ficha || {}).beneficio || P.nb || '') });   /* B903 */ if (!RM) { await f2Log(env, P, 'B812: o Multicorban não respondeu antes de digitar → segue'); return ''; }"
N5 = "const d914 = { nb: String((P.ficha || {}).beneficio || P.nb || ''), so914: 1 }; const RM = await mcFicha(env, so2(P.cpf).padStart(11, '0'), undefined, d914);   /* B903 */ if (!RM) { if (d914.R914 && String(env.B914 || '1') !== '0' && String(env.B914_DIG || '1') !== '0') { const L9 = b914Le(d914); if (L9 && L9.n > 0 && L9.v + 0.009 < parc) { const fa9 = await b812Facta(env, P.cpf); try { await cntMais(env, 'b914_dig'); } catch (e) {} await f2Log(env, P, 'B914: o benefício do pedido não é linha ATIVA no Multicorban; a única ativa lá tem margem R$ ' + brl2(L9.v) + ' (' + L9.n + ' contrato(s)) < parcela R$ ' + brl2(parc) + ' → NÃO digitei'); return b914Msg(P.marg, !+P.temEmp && Math.abs((+P.marg || 0) - 567.35) < 0.01, d914.nb, L9, fa9, parc); } }   /* B914: antes de digitar, a mesma leitura que a B747 faz no aceite. B914_DIG = 0 desliga */ await f2Log(env, P, 'B812: o Multicorban não respondeu antes de digitar → segue'); return ''; }"

T = [[A1, N1 + A1], [A2, N2], [A3, N3], [A4, N4], [A5, N5]]
s = W.read_text(encoding='utf-8')
assert 'B914' not in s and 'async function mc913(' in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b914.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b914.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
