#!/usr/bin/env python3
# Gera tools/deploy/publicar/b825.json e aplica em nuvem/worker.js
# B825 (plantão do engenheiro 23/12 12:30, conserto de defeito visto com cliente real — Stefany: "Falha a não oferecer
# tudo que ele podia, faltou aumento"; cliente final 6849, pensão por morte no salário mínimo, sem margem, com 2 trocas).
# O QUE ACONTECEU: às 12:11 a consulta deixou o aumento de salário de fora pela B764 (pensão no mínimo sem a base de
# cálculo do extrato → "pedir o extrato antes do aumento", porque pode ser cota). A oferta completa saiu só com as trocas.
# Às 12:18 o cliente mandou o extrato, com a base de cálculo inteira — e NINGUÉM refez a conta do aumento: a reconferência
# do extrato (B589) só olha aumento que JÁ existe. E a troca aceita às 12:16 ficou parada esperando os 30 min do extrato
# (B691) que já tinha chegado 2 min depois: só quem pede o extrato confere se ele já veio; quando ele chega depois, a troca
# não era avisada.
# CONSERTO (extrato novo lido no meio do atendimento, função ext825):
#  1. TROCA: a troca que está esperando o extrato é avisada na hora e digita no próximo minuto (regra da Stefany de 18/12
#     13:09: "se ele não manda, 30 minutos depois segue normal" — se manda, segue já). Só mexe em troca no estado
#     "extrato", sem extrato marcado e fora do pedido de extrato por taxa/saldo (B532, que já se resolve sozinho).
#  2. AUMENTO: para o cliente sem margem cujo aumento só ficou de fora por falta da base de cálculo (B764), a conta é
#     refeita com a base do extrato. Entra → vai para a agenda do aumento e a oferta PADRÃO (texto de sempre, B507/B676)
#     sai no minuto seguinte pelo relógio do aumento, das 8h às 21h, com nota para o agente não dar "sem margem" nem
#     repetir a oferta. Com troca ou outra oferta em andamento sai como "mais uma boa notícia" e sem os toques do sem
#     margem (que encerram a conversa). Não entra (cota pequena, margem negativa que o aumento não cobre) → só registra.
#     Não mexe em quem já tem aumento (oferta, junto, link, não quis, fim), em quem tem margem livre no extrato (para
#     esse a regra continua: aumento só depois do empréstimo normal pago) nem em extrato de outro benefício.
#  3. PEDIDO DO AGENTE "OFERTA AUMENTO" (B676): passava base ZERO para a conta — pensão no mínimo nunca passava, mesmo
#     com o extrato na conversa. Agora leva a base e a margem do extrato (do atendimento ou a leitura guardada, até 36 h)
#     e, com troca ou oferta em andamento, sai como "mais uma boa notícia".
# CHAVES: B825 = 0 desliga tudo · B825_PORT = 0 só o aviso à troca · B825_AUM = 0 só o aumento · B825_MARG troca o
# limite de "margem livre no extrato" (padrão R$ 20).
# Nenhum texto novo para cliente: a oferta é o texto padrão do aumento que já existe.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

NOVO = r"""
/* B825 (plantão do engenheiro 23/12 12:30 — Stefany: 'Falha a não oferecer tudo que ele podia faltou aumento', cliente final 6849, pensão por morte no salário mínimo, sem margem, com 2 trocas: às 12:11 o aumento ficou de fora pela B764 ('pedir o extrato antes do aumento'); o extrato chegou às 12:18 com a base de cálculo inteira e ninguém refez a conta — a reconferência (B589) só olha aumento que JÁ existe; e a troca aceita às 12:16 ficou parada os 30 min do extrato que já tinha chegado). Extrato novo lido no meio do atendimento → (1) a troca que espera o extrato é avisada e digita no próximo minuto; (2) o aumento que só ficou de fora por falta da base de cálculo é refeito com a base do extrato e, se entra, vai para a agenda do aumento: a oferta padrão sai no minuto seguinte (relógio do aumento, 8h–21h), com nota para o agente; (3) o pedido OFERTA AUMENTO do agente leva a base e a margem do extrato (ext825De). B825 = 0 desliga tudo; B825_PORT = 0 só o aviso à troca; B825_AUM = 0 só o aumento; B825_MARG = margem livre no extrato a partir da qual o aumento espera o empréstimo normal (padrão R$ 20) */
async function trocaViva825(env, cpf) { try { const r = await env.DB.prepare("SELECT json_extract(v, '$.estado') AS e FROM kv WHERE k = ?1 AND (exp = 0 OR exp > ?2)").bind('portjob:' + String(cpf || '').replace(/\D/g, '').padStart(11, '0'), Date.now()).first(); return !!(r && r.e && !/^(fim|erro|cancelado)$/.test(String(r.e))); } catch (e) { return false; } }
async function ext825De(env, P) { const o = { base: 0, mg: null, com: 0 }; if (!P) return o; try { const nbP = nb1687((P.ficha || {}).beneficio || P.nb); let E = P.extr && !P.extr.outro && +P.extr.base > 0 && Date.now() - (+P.extr.t || 0) < 36 * 3600000 ? { base: +P.extr.base, disp: P.extr.disp } : null; if (!E && typeof extCache807 === 'function') { const c = await extCache807(env, P); if (c && +c.base > 0 && !(nbP && nb1687(c.nb) && nbP !== nb1687(c.nb))) E = { base: +c.base, disp: c.disp }; } if (E) { o.base = E.base; o.mg = { margem: E.disp, extrato: 1 }; } } catch (e) {} try { if (P.cpf && (((P.oferta && Array.isArray(P.oferta.itens)) ? P.oferta.itens : []).some(y => y && y.tipo !== 'aumento') || await trocaViva825(env, P.cpf))) o.com = 1; } catch (e) {} return o; }
async function ext825(env, ref, EX) { const out = { port: 0, aum: '' }; try { if (String(env.B825 || '1') === '0' || !env.DB || !ref || !ref.fone || !EX || !EX.ok || EX.outro) return out; const P = await f2Pega(env, String(ref.fone)); if (!P || !P.cpf) return out; const f4 = String(ref.fone).slice(-4), cpf = String(P.cpf).replace(/\D/g, '').padStart(11, '0'), nbE = nb1687(EX.nb); { const a = nb1687((P.ficha || {}).beneficio || P.nb); if (a && nbE && a !== nbE) return out; }   /* extrato de OUTRO benefício: não é o do atendimento */
  if (String(env.B825_PORT || '1') !== '0') { try { const k = 'portjob:' + cpf; const j = await env.DB.prepare("SELECT json_extract(v, '$.estado') AS e, json_extract(v, '$.extratoOk') AS ok, json_extract(v, '$.b532') AS b, json_extract(v, '$.nb') AS nb FROM kv WHERE k = ?1 AND (exp = 0 OR exp > ?2)").bind(k, Date.now()).first(); if (j && j.e === 'extrato' && !(+j.ok) && (j.b === null || j.b === undefined) && !(nb1687(j.nb) && nbE && nb1687(j.nb) !== nbE)) { await env.DB.prepare("UPDATE kv SET v = json_set(v, '$.extratoOk', 1, '$.tExt825', ?2) WHERE k = ?1 AND json_extract(v, '$.estado') = 'extrato' AND COALESCE(json_extract(v, '$.extratoOk'), 0) = 0").bind(k, Date.now()).run(); out.port = 1; try { await log(env, 'f2', f4 + ' B825: o extrato chegou com a troca esperando por ele → troca avisada: digita no próximo minuto, sem esperar os 30 min'); } catch (e) {} try { await cntMais(env, 'b825_troca'); } catch (e) {} } } catch (e) {} }   /* só o estado 'extrato' (a condição vai de novo no UPDATE): troca digitada, com link ou encerrada nunca volta */
  if (String(env.B825_AUM || '1') === '0' || !(+EX.base > 0) || !P.semMargem || !aumLigado(env, P.fone) || !(await aumDb(env))) return out;
  if (await aumLe(env, P.fone)) return out;   /* já existe aumento deste telefone (oferta, junto, link, não quis, fim): quem cuida é a reconferência (B589) */
  if (+EX.disp >= (+env.B825_MARG || 20)) return out;   /* margem livre no extrato: primeiro o empréstimo normal (o aumento vem 3 h depois de pago, regra de sempre) */
  const kJ = 'aum825_' + f13(P.fone); if (await kvGet1438(env, kJ)) return out;
  let F = P.ficha || {}; if (!(+String(F.renda || F.valorBeneficio || 0).replace(',', '.') > 0)) { try { const fx = await fcFicha(cpf, c => fcPost(env, c)); if (fx && !fx.erro) { F = Object.assign({}, (typeof f2FichaDe === 'function' ? f2FichaDe(env, fx) : {}), F, { renda: fx.valorBeneficio, valorBeneficio: fx.valorBeneficio, ddb: F.ddb || fx.ddb }); if (!P.conta && fx.conta) P.conta = fx.conta; } } catch (e) {} }   /* o estado da conversa pode não ter mais a ficha → lê no FullConsig (como o B676b) */
  { const a = nb1687(F.beneficio); if (a && nbE && a !== nbE) return out; }
  const cA = { env, valorBeneficio: F.renda || F.valorBeneficio, idade: P.idade, especie: P.esp, ddb: F.ddb };
  const r0 = aumCalc(Object.assign({}, cA, { base: 0 })); if (r0.ok || !/^B764/.test(String(r0.m || ''))) return out;   /* o aumento não tinha ficado de fora por falta da base de cálculo → nada a refazer aqui */
  const r1 = aumCalc(Object.assign({}, cA, { base: +EX.base, margem: EX.disp, extrato: 1 }));
  try { await kvPut1438(env, kJ, String(Date.now()), { expirationTtl: 7 * 86400 }); } catch (e) {}
  if (!r1.ok) { out.aum = 'fora'; try { await log(env, 'f2', f4 + ' B825: extrato com base de cálculo R$ ' + brl2(+EX.base) + ' → conta do aumento refeita: continua de fora (' + String(r1.m || '?').slice(0, 140) + ')'); } catch (e) {} return out; }
  const com = (((P.oferta && Array.isArray(P.oferta.itens)) ? P.oferta.itens : []).some(y => y && y.tipo !== 'aumento') || await trocaViva825(env, cpf)) ? 1 : 0;
  const A = { fone: f13(P.fone), fEnvio: String(ref.fEnvio || P.fEnvio || P.fone), sid: ref.sid || P.sid, conv: String(ref.conv || P.conv || ''), nome: P.nome || '', nm: P.nm || '', cpf, banco: r1.banco, parc: r1.parc, esp: String(P.esp || '').padStart(2, '0'), idade: P.idade || '', ficha: F, conta: P.conta || null, contaOutro: P.contaOutro || null, contaCli: P.contaCli || null, origem: com ? 'ag' : 'sem', teste: P.teste ? 1 : 0, t0: Date.now(), st: 'agenda', prox: Date.now(), b825: { t: Date.now(), base: +EX.base, cota: r1.cota ? 1 : 0 } };
  await aumLog(env, A, 'B825: o extrato trouxe a base de cálculo (R$ ' + brl2(+EX.base) + ') que faltava → o aumento ENTRA (' + r1.banco + ', parcela pela conta R$ ' + brl2(r1.parc) + (r1.cota ? ', cota de pensão' : '') + ') → oferta padrão no próximo minuto');
  await aumPoe(env, A); out.aum = 'agenda';
  await aumNota(env, A, 'o EXTRATO trouxe a base de cálculo (R$ ' + brl2(+EX.base) + ') que faltava para a conta do aumento (B764). O aumento ENTRA: ' + r1.banco + ', parcela pela conta R$ ' + brl2(r1.parc) + '. A nuvem simula no banco e manda a oferta padrão do aumento em 1 a 2 min (fora do horário, às 8h)' + (com ? ', junto do que já está em andamento: NÃO parar a troca nem a renovação' : '') + '. ⛔ NÃO dar "sem margem", NÃO encerrar e NÃO repetir a oferta. SIM do cliente → a nuvem digita e manda o link.');
  try { await cntMais(env, 'b825_aum'); } catch (e) {}
  } catch (e) { try { await log(env, 'erro', String((ref && ref.fone) || '').slice(-4) + ' B825: ' + String((e && e.message) || e).slice(0, 120)); } catch (e2) {} } return out; }"""

T = [
  # 1) extrato novo lido no meio do atendimento → chama o ext825
  [r"""try { await aumReconfere(env, { fone, nm: String(nome || '').split(' ')[0] }, EX9, 'PDF do cliente'); } catch (e) {} } } } catch (e) {}   /* B589 */""",
   r"""try { await aumReconfere(env, { fone, nm: String(nome || '').split(' ')[0] }, EX9, 'PDF do cliente'); } catch (e) {} try { await ext825(env, { fone, fEnvio: String(ev.chatId || fone), sid, conv, nome }, EX9); } catch (e) {}   /* B825: extrato novo → avisa a troca que espera por ele e refaz o aumento que ficou de fora por falta da base */ } } } catch (e) {}   /* B589 */"""],
  # 2) as funções novas
  ["\nasync function aumReconfere(env, P, EX, onde) {",
   NOVO + "\nasync function aumReconfere(env, P, EX, onde) {"],
  # 3) pedido OFERTA AUMENTO do agente: a base e a margem do extrato entram na conta
  [r"""{ const F8 = P.ficha || {}; const r8 = aumCalc({ env, valorBeneficio: F8.renda || F8.valorBeneficio, base: P.extr && P.extr.base, idade: P.idade, especie: P.esp, ddb: F8.ddb }); if (!r8.ok) return await nao('fora da régua do aumento: ' + (r8.m || '?')); }
    const ok9 = await aumOfereceP(env, P, 0, 'pedido do agente (B676)', null, !P.semMargem);""",
   r"""let X8 = { base: 0, mg: null, com: 0 }; if (String(env.B825 || '1') !== '0') { try { X8 = await ext825De(env, P); } catch (e) {} }   /* B825: a base de cálculo e a margem do extrato entram na conta (antes ia zero e a pensão no mínimo nunca passava); com troca ou oferta em andamento a oferta sai como 'mais uma boa notícia' */
    { const F8 = P.ficha || {}; const r8 = aumCalc({ env, valorBeneficio: F8.renda || F8.valorBeneficio, base: X8.base || (P.extr && P.extr.base), margem: X8.mg ? X8.mg.margem : undefined, extrato: !!X8.mg, idade: P.idade, especie: P.esp, ddb: F8.ddb }); if (!r8.ok) return await nao('fora da régua do aumento: ' + (r8.m || '?')); }
    const ok9 = await aumOfereceP(env, P, X8.base || 0, 'pedido do agente (B676)', X8.mg, !P.semMargem || !!X8.com);"""],
  # 4) relógio do aumento: a agenda criada pelo extrato usa o texto certo, tenta de novo em falha passageira e avisa o agente se o banco não der oferta
  [r"""const B = await aumBusca(env, A); if (!B.of) { A.st = 'fim'; A.prox = 0; await aumPoe(env, A); await aumLog(env, A, 'com margem: a simulação do aumento não deu oferta → fim · ' + B.falhas.join(' · ')); continue; }""",
   r"""const B = await aumBusca(env, A); if (!B.of) { if (A.b825 && (+A.b825.n || 0) < 2 && B.falhas.some(f9 => AUM_TRANS.test(String(f9)) || (typeof aumLim === 'function' && aumLim(env, String(f9))))) { A.b825.n = (+A.b825.n || 0) + 1; A.prox = ag + 2 * 60000; await aumPoe(env, A); await aumLog(env, A, 'B825: o banco falhou na simulação (' + B.falhas.join(' · ').slice(0, 120) + ') → tento de novo em 2 min (' + A.b825.n + '/2)'); continue; } A.st = 'fim'; A.prox = 0; await aumPoe(env, A); await aumLog(env, A, (A.b825 ? 'B825 (o extrato liberou a conta): ' : 'com margem: ') + 'a simulação do aumento não deu oferta → fim · ' + B.falhas.join(' · ')); if (A.b825) await aumNota(env, A, 'o banco NÃO deu oferta para o aumento (' + B.falhas.join(' · ').slice(0, 200) + ') → a oferta do aumento NÃO saiu. Siga com o resto do atendimento e não prometa o aumento.'); continue; }"""],
  [r"""const ok = await aumManda(env, A, AUM_TX.oferta(A.nm, A.libOf, A.parcOf, true)); if (!ok) { A.st = 'fim'; A.prox = 0; await aumPoe(env, A); await aumLog(env, A, 'oferta (com margem) NÃO saiu (janela fechada?) → fim'); continue; }""",
   r"""const ok = await aumManda(env, A, AUM_TX.oferta(A.nm, A.libOf, A.parcOf, A.b825 ? A.origem !== 'sem' : true)); if (!ok) { A.st = 'fim'; A.prox = 0; await aumPoe(env, A); await aumLog(env, A, 'oferta (com margem) NÃO saiu (janela fechada?) → fim'); continue; }"""],
  [r"""await aumLog(env, A, 'oferta enviada (com margem, proposta normal paga)'); await aumNota(env, A, 'oferta do aumento enviada (cliente já pago na proposta normal): ' + A.banco""",
   r"""await aumLog(env, A, A.b825 ? 'oferta enviada (B825: o extrato trouxe a base de cálculo que faltava)' : 'oferta enviada (com margem, proposta normal paga)'); await aumNota(env, A, (A.b825 ? 'oferta do aumento enviada (o extrato trouxe a base de cálculo que faltava — B825): ' : 'oferta do aumento enviada (cliente já pago na proposta normal): ') + A.banco"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'async function ext825(' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b825.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
