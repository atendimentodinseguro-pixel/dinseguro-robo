#!/usr/bin/env python3
# Gera tools/deploy/hunks-b908.json (ou publicar/b908.json com --publicar) e aplica em nuvem/worker.js
# B908 — RECUSA DO BANCO DEPOIS DA ASSINATURA COM O PEDIDO DA NUVEM ENCERRADO
# (Stefany 24/12 14:53: "Se a FACTA cancelou era só passar para outro banco e travou".)
#
# Caso real de 24/12 (empréstimo novo, invalidez, FACTA digitada pela nuvem): o pedido da nuvem estava ENCERRADO ('fim')
# desde 20/12, porque os toques do link tinham acabado. Em 24/12 a cliente voltou, assinou o MESMO link às 10:13 e, em
# 2 minutos, a FACTA devolveu "171 - FORA DA POLITICA DE CREDITO" e "29 - CANCELADO - POLITICA INTERNA". Ninguém refez
# até ela cobrar 2 h 30 depois.
#
# O que estava errado (lido no código, no D1 e nas observações do New Corban em 24/12):
#  1) PEDIDO ENCERRADO NINGUÉM OLHA. A recusa depois da assinatura só é vista em pedido 'ass' (f2PosRecusa, B565) ou nas
#     fases repassado/chrome/gente/vig/feito/zelok/digitando (f2PosAssNc, B592). Pedido em 'fim' fica de fora dos dois.
#  2) A B592 SÓ LÊ O RETORNO MAIS NOVO. A FACTA escreve "29 - CANCELADO - POLITICA INTERNA" por cima do "171" em 2 minutos,
#     e esse texto não está na lista de recusas (F2_POSREC_RE).
#  3) A EVOLUÇÃO SÓ CONFERE PROPOSTA EM ANDAMENTO: a que vai de assinada a cancelada em minutos sai da lista de candidatas.
#  4) Em pedido 'fim' o cliT (última mensagem do cliente) é velho: a f2Cancelada leria "janela de 24 h fechada".
#
# O que muda (chave B908 = 0 volta ao de antes; contador b908_fim):
#  A) posFim908 — roda junto da lista que a evolução JÁ baixa a cada 10 min, das 8h às 21h (nenhuma leitura nova de lista
#     no New Corban). Proposta de empréstimo novo com etapa CANCELADA, assinada nos últimos 3 dias e cancelada DEPOIS da
#     assinatura há menos de 36 h, que tem pedido da nuvem ENCERRADO com o MESMO número de proposta → lê as observações
#     (1 leitura por proposta) e, se os retornos do banco mostram recusa, trata como cancelada: f2Cancelada, a mesma rotina
#     do B565 (refaz sozinha no próximo banco da régua, com a ficha nova do FullConsig, e manda o link com o texto de "o
#     banco anterior não liberou…"; se não puder, nota + agente). A janela de 24 h vale pela última mensagem do cliente
#     que o Zap avisou (tabela zj). 1 vez por proposta (marca posrecnc_<nº>, a mesma da B592; pf908_<nº> guarda o motivo
#     de não agir, sem atrapalhar a B592). No máximo 2 tratadas e 4 leituras de observações por lista.
#     Fica de fora (segue como era): proposta não assinada, cancelada por outro motivo, aumento, portabilidade e refin,
#     cliente sem pedido da nuvem com aquela proposta, cliente que já tem proposta mais nova viva.
#  B) B592 — com a proposta CANCELADA, a recusa é procurada também atrás das linhas "CANCELADO…" (até 8 retornos) e
#     "CANCELADO - POLITICA…" conta como recusa. Proposta em andamento: igual a antes.
#  C) f2Evolucao chama a posFim908 depois de gravar a lista de candidatas (falha dela não derruba a evolução).
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r'''/* B908 (Stefany 24/12 14:53: 'se a FACTA cancelou era só passar para outro banco e travou'; caso real de 24/12, empréstimo novo de invalidez: o pedido da nuvem estava ENCERRADO desde 20/12 porque os toques do link tinham acabado, a cliente assinou o MESMO link em 24/12 às 10:13 e em 2 minutos a FACTA devolveu '171 - FORA DA POLITICA DE CREDITO' e '29 - CANCELADO - POLITICA INTERNA' — ninguém refez até ela cobrar 2 h 30 depois). Buracos: (1) a recusa DEPOIS da assinatura só era vista em pedido 'ass' (B565) ou nas fases da B592 — pedido encerrado ('fim') ninguém olhava; (2) a B592 só lia o retorno MAIS NOVO do banco, e o 'CANCELADO - POLITICA INTERNA' que a FACTA escreve por cima do '171' não estava na lista; (3) a evolução só confere proposta em andamento; (4) em pedido encerrado o cliT é velho e a f2Cancelada leria 'janela fechada'. Agora: (A) posFim908 — na lista de propostas que a evolução já baixa a cada 10 min (sem leitura nova de lista), empréstimo novo com etapa CANCELADA, assinado nos últimos 3 dias e cancelado DEPOIS da assinatura há menos de 36 h, com pedido da nuvem ENCERRADO do MESMO número de proposta e retornos do banco que mostram recusa → trata como cancelada (f2Cancelada, a rotina do B565: refaz sozinha no próximo banco da régua com a ficha nova do FullConsig e manda o link; se não puder, nota + agente). A janela de 24 h vale pela última mensagem do cliente que o Zap avisou (tabela zj). 1 vez por proposta (marca posrecnc_, a mesma da B592; pf908_ guarda o motivo de não agir). (B) a B592, com a proposta cancelada, acha a recusa atrás das linhas 'CANCELADO…' e aceita 'CANCELADO - POLITICA…'. B908 = 0 volta ao de antes; contador b908_fim. */ const b908On = env => String((env && env.B908) || '1') !== '0'; const POLCANC908 = /CANCELAD[OA]\s*-\s*POL[ÍI]TICA/i; function recusa908(T) { const L = Array.isArray(T) ? T : []; for (let i = 0; i < L.length && i < 8; i++) { const t = String(L[i] || ''); if (F2_POSREC_RE.test(t) || POLCANC908.test(t)) return t; if (!/CANCELAD/i.test(t)) return ''; } return ''; } async function posFim908(env, L, ag) { if (!b908On(env) || !env.DB || !Array.isArray(L) || !L.length || !(await f2Db(env))) return 0; const dt = s => Date.parse(String(s || '').replace(' ', 'T') + '-03:00') || 0; const prod = p => String(((((p || {}).proposal) || {}).product || {}).name || ''); const cpfDe = p => { const c = so2((((p || {}).customer) || {}).cpf).padStart(11, '0'); return /^\d{11}$/.test(c) && !/^0+$/.test(c) ? c : ''; }; let n = 0, lidas = 0;   for (const a of L) { if (n >= 2 || lidas >= 4) break; try { if (!a || String(a.stage || '') !== 'canceled' || !/^margem\s+livre/i.test(prod(a)) || /aumento/i.test(prod(a))) continue;       const ds = a.dates || {}; const tAss = dt(ds.formalization_date), tCan = dt(ds.cancellation_date); if (!tAss || !tCan || tCan < tAss || ag - tAss > 3 * 86400000 || ag - tCan > 36 * 3600000 || tCan > ag + 3600000) continue;   /* assinada e, depois, cancelada */       const num = String(((a.bank_reference || {}).proposal_number) || ''); if (!/^[\w.-]{5,30}$/.test(num)) continue;       let P = null, fone = ''; const q = await env.DB.prepare("SELECT fone, v FROM f2 WHERE st = 'fim' AND v LIKE ?1 ORDER BY t DESC LIMIT 3").bind('%' + num + '%').all(); for (const x of ((q && q.results) || [])) { let J = null; try { J = JSON.parse(x.v || '{}'); } catch (e) { continue; } if (J && String(J.proposta || '') === num && String(J.fone || '') === String(x.fone)) { P = J; fone = String(x.fone); break; } }       if (!P || !P.cpf) continue;   /* sem pedido ENCERRADO desta proposta: os outros estados seguem com o B565 e a B592 */       if ((await kvGet1438(env, 'posrecnc_' + num)) || (await kvGet1438(env, 'pf908_' + num))) continue; const marca = async (m, ttl) => { try { await kvPut1438(env, 'pf908_' + num, String(m).slice(0, 80), { expirationTtl: ttl || 3 * 86400 }); } catch (e) {} };       P.st = 'fim'; if (String(P.fimToque || '') === 'proposta canceled no New Corban') { await marca('a rotina de cancelada já tratou esta proposta'); continue; }       const cpf = cpfDe(a), t0 = dt(ds.created_at); if (cpf && so2(P.cpf).padStart(11, '0') !== cpf) continue;       if (cpf && L.some(o => o && o !== a && cpfDe(o) === cpf && dt((o.dates || {}).created_at) > t0 && /^(in_progress|paid|awaiting_formalization)$/.test(String(o.stage || '')) && !/aumento/i.test(prod(o)))) { await marca('já existe proposta mais nova do cliente'); continue; }       lidas++; let T = null; try { const o = await ncReq2(env, 'GET', '/proposals/' + a.id + '/observations?per_page=10'); T = ((o && o.data) || []).filter(y => y && String(y.source || '') === 'API').map(y => String(y.text || '')); } catch (e) { T = null; } if (!T) continue;   /* a leitura falhou → tenta na próxima lista */       const rec = recusa908(T); if (!rec) { await marca('cancelada sem recusa do banco nos retornos', 2 * 3600); continue; }   /* o status da ficha vira 'CANCELADO - INCLUSAO PELA WEB'; a recusa fica nas observações */       try { const fs9 = []; for (const f0 of [fone, String(P.fEnvio || '')]) { const f = so2(f0); if (!/^55\d{10,11}$/.test(f)) continue; const alt = f.length === 13 ? f.slice(0, 4) + f.slice(5) : f.slice(0, 4) + '9' + f.slice(4); for (const y of [f, alt]) if (!fs9.includes(y)) fs9.push(y); } while (fs9.length < 4) fs9.push(fs9[0] || '-'); const z = await env.DB.prepare('SELECT MAX(tCli) AS m FROM zj WHERE fone IN (?1, ?2, ?3, ?4)').bind(fs9[0], fs9[1], fs9[2], fs9[3]).first(); if (z && +z.m > (+P.cliT || 0) && +z.m <= ag) P.cliT = +z.m; } catch (e) {}   /* janela de 24 h pela última mensagem que o Zap avisou */       await kvPut1438(env, 'posrecnc_' + num, String(ag), { expirationTtl: 30 * 86400 }); P.posRec = 1; if (!P.propNc) P.propNc = a.id; n++; try { await cntMais(env, 'b908_fim'); } catch (e) {}       await f2Log(env, P, 'RECUSA DEPOIS DA ASSINATURA com o pedido ENCERRADO: ' + (P.banco || '?') + ' nº ' + num + ' → "' + rec.slice(0, 60) + '" → tratando como cancelada (B908)'); await f2Cancelada(env, P, rec.slice(0, 90)); } catch (e) { try { await log(env, 'erro', 'B908: ' + String((e && e.message) || e).slice(0, 80)); } catch (e2) {} } }   return n; } '''

T = [
  # 1 — as funções novas, antes da B592
  [r'''async function f2PosAssNc(env) { if (String(env.F2_POSREC_NC || '1') === '0' ''',
   BLOCO + r'''async function f2PosAssNc(env) { if (String(env.F2_POSREC_NC || '1') === '0' '''],
  # 2 — B592: com a proposta cancelada, a recusa atrás das linhas "CANCELADO…" e o "CANCELADO - POLITICA…"
  ["const top = String((L[0] || {}).text || '');\n      if (/aumento/i.test(prod) || !F2_POSREC_RE.test(top)) continue;",
   "const top0908 = String((L[0] || {}).text || ''); const canc908 = b908On(env) && String(a.stage || '') === 'canceled'; const top = (canc908 && recusa908(L.map(y => String((y || {}).text || '')))) || top0908;   /* B908: a FACTA escreve 'CANCELADO - POLITICA INTERNA' por cima do '171' em 2 minutos */\n      if (/aumento/i.test(prod) || !(F2_POSREC_RE.test(top) || (canc908 && POLCANC908.test(top)))) continue;"],
  # 3 — a evolução chama a conferência com a lista que acabou de baixar
  [r'''await kp('evo_cand_t', ag, 86400000); } catch (e) { await log(env, 'erro', 'evolução: New Corban ' ''',
   r'''await kp('evo_cand_t', ag, 86400000); try { await posFim908(env, L, ag); } catch (e908) {}   /* B908: recusa depois da assinatura com o pedido encerrado */ } catch (e) { await log(env, 'erro', 'evolução: New Corban ' '''],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'posFim908' not in s, 'o worker já tem a B908 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b908.json' if '--publicar' in sys.argv else 'hunks-b908.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
