#!/usr/bin/env python3
# Gera tools/deploy/publicar/b797.json e aplica em nuvem/worker.js
# B797 CESTA (Stefany 22/12 22:19, caso real: assinou as trocas e não fez o aumento): "Sempre que tiver um produto na cesta e o cliente
# já assinou um e tem mais produto, o agente tem que ser mais incisivo com ele, gerar valor e tentar converter… Não é porque ele falou uma vez
# que já não quer". Cliente que recebeu a OFERTA COMPLETA, escolheu só parte e JÁ ASSINOU (banco em andamento) → a nuvem chama o agente para
# oferecer o resto com força: até 3 tentativas, uma por dia (≥ 20 h entre elas), 9h–20h, só com a janela de 24 h do Zap aberta.
# E toda chamada do agente com a cesta incompleta leva a instrução de ser incisivo.
# Chave B797 = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
FN = ("/* B797 CESTA (Stefany 22/12 22:19, caso real: assinou as trocas e não fez o aumento): cliente que escolheu só parte da OFERTA COMPLETA e JÁ ASSINOU → o agente oferece o resto com força (até 3 tentativas, 1 por dia, 9h–20h, janela do Zap aberta). B797 = 0 desliga */\n"
      "const CESTA797_NM = y => y.tipo === 'margem' ? 'empréstimo novo' : y.tipo === 'aumento' ? 'aumento do INSS' : y.tipo === 'refin' ? 'renovação do contrato' + (y.banco ? ' com o ' + y.banco : '') : 'troca do contrato' + (y.origem ? ' ' + y.origem : '');\n"
      "function cesta797Resto(O) { if (!O || !Array.isArray(O.itens) || O.itens.length < 2 || !Array.isArray(O.quer) || !O.quer.length) return []; return O.itens.filter(y => y && !O.quer.includes(y.n)); }\n"
      "function cesta797Assinou(L, t0) { return (L || []).some(x => { if (!x || x.is_duplicate) return false; const tc = Date.parse(String(((x.dates || {}).created_at) || '').replace(' ', 'T') + '-03:00') || 0; if (t0 && tc && tc < t0 - 3600000) return false; const bs = String(((x.bank_reference || {}).bank_status) || '').toUpperCase().trim(); return String(x.stage || '') === 'in_progress' || /^(ANDAMENTO|PENDENTE|APROVADO|AVERBADO|AVERBACAO|INTEGRADO|PAGO)$/.test(bs); }); }\n"
      "function cesta797Motivo(O, resto, n) { const esc = (O.itens || []).filter(y => (O.quer || []).includes(y.n)); const vR = resto.reduce((a, y) => a + (+y.valor || 0), 0); return 'CESTA (B797 — Stefany 22/12: cliente que já assinou um produto e tem mais na cesta → ser INCISIVO, gerar valor e converter; um \"não\" anterior não é definitivo). O cliente JÁ ASSINOU: ' + esc.map(y => CESTA797_NM(y) + ' (a partir de R$ ' + brl2(y.valor) + ')').join(' + ') + '. Ainda tem na cesta: ' + resto.map(y => y.n + ') ' + CESTA797_NM(y) + ' a partir de R$ ' + brl2(y.valor)).join('; ') + ' — total a mais a partir de R$ ' + brl2(vR) + '. FAÇA AGORA (tentativa ' + n + ' de 3): 1) parabenize curto pelo que ele já assinou; 2) mostre o que ainda está liberado e o valor (nas trocas a parcela continua a mesma; o aumento usa o espaço novo do benefício); 3) gere valor e urgência (oferta dos bancos de hoje, aproveitar que já está tudo encaminhado, mesmo atendimento, sem custo antecipado); 4) peça o SIM direto. Se já recusou antes, use outro argumento (não repita a mesma frase). Aceitou → registre com OFERTA <números>. Recusou de forma firme 2 vezes nesta conversa → agradeça e pare. NÃO fale de valor certo antes de simular; use \"a partir de\".'; }\n"
      "async function cesta797Varre(env) { if (String(env.B797 || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const ag = Date.now(), h = horaBR(); if (h < 9 || h >= 20) return 0;\n"
      "  const kq = async k => { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); return r ? String(r.v) : ''; } catch (e) { return ''; } }; const kp = async (k, v, ttl) => { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(v), ag + ttl).run(); } catch (e) {} };\n"
      "  if (ag - (+(await kq('cesta797_t')) || 0) < 30 * 60000) return 0; await kp('cesta797_t', ag, 864e5);\n"
      "  let rs = null; try { rs = await env.DB.prepare(\"SELECT fone, v FROM f2 WHERE v LIKE '%\\\"quer\\\"%' LIMIT 300\").all(); } catch (e) { return 0; } let n = 0, nNc = 0;\n"
      "  for (const row of ((rs && rs.results) || [])) { let P = null; try { P = JSON.parse(row.v); } catch (e) { continue; } const O = P && P.oferta; if (!O || !(+O.t > 0) || ag - O.t > 15 * 864e5) continue; const resto = cesta797Resto(O); const vR = resto.reduce((a, y) => a + (+y.valor || 0), 0); if (!resto.length || vR < 300) continue;\n"
      "    const fone = String(P.fEnvio || P.fone || row.fone || ''); const k = 'cesta797_' + fone; let E = {}; try { E = JSON.parse((await kq(k)) || '{}') || {}; } catch (e) {} if (E.o && +E.o !== +O.t) E = {}; if ((+E.n || 0) >= 3 || (E.t && ag - E.t < 20 * 3600000)) continue; if (await naoMexe(env, fone)) continue;\n"
      "    if (!P.cpf || nNc >= 15) continue; nNc++; let L = []; try { const cN = String(P.cpf).replace(/\\D/g, '').padStart(11, '0'); const r = await ncReq2(env, 'GET', '/proposals?search=' + cN + '&search_type=cpf&per_page=30'); L = (r && r.data) || []; } catch (e) { continue; } if (!cesta797Assinou(L, +O.tQuer || +O.t)) continue;\n"
      "    let c = null, tCli = 0; try { c = await nvConv(env, fone); if (c && c._id) { const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'); tCli = Math.max(0, ...(((g && g.j && g.j.messages) || []).filter(m => m && m.autor === 'usuario').map(m => Date.parse(m.createdAt) || 0))); } } catch (e) {}\n"
      "    if (!c || !c._id || c.isFechado || !tCli || ag - tCli > 22 * 3600000) { if (!E.jan || ag - E.jan > 6 * 3600000) { E.jan = ag; E.o = O.t; await kp(k, JSON.stringify(E), 16 * 864e5); await log(env, 'f2', fone.slice(-4) + ' B797 CESTA: assinou parte e ainda tem R$ ' + brl2(vR) + ' na cesta, mas a janela do Zap está fechada → espera o cliente escrever (o agente recebe a instrução da cesta)'); } continue; }\n"
      "    const nT = (+E.n || 0) + 1; E = { n: nT, t: ag, o: O.t }; await kp(k, JSON.stringify(E), 16 * 864e5);\n"
      "    try { await chamaClaude(env, ag, fone, String(P.nome || P.nm || ''), String(c._id), cesta797Motivo(O, resto, nT), '', ''); n++; await cntMais(env, 'b797_cesta'); } catch (e) {}\n"
      "    await log(env, 'f2', fone.slice(-4) + ' B797 CESTA: já assinou ' + (O.quer || []).join(', ') + ', falta ' + resto.map(y => y.n).join(', ') + ' (R$ ' + brl2(vR) + ') → agente chamado para oferecer o resto (tentativa ' + nT + ' de 3)'); }\n"
      "  return n; }\n")
T = [
 ["async function pre90Varre(env) {", FN + "async function pre90Varre(env) {"],
 ["try { await pre90Varre(env); } catch (e) {}", "try { await pre90Varre(env); } catch (e) {} try { await cesta797Varre(env); } catch (e) {}"],
 [" · ele AINDA NÃO escolheu') + ' → se perguntar dos valores ou aceitar, falar de TODAS as opções",
  " · ele AINDA NÃO escolheu') + (P.oferta.quer && P.oferta.quer.length && P.oferta.quer.length < P.oferta.itens.length && String(env.B797 || '1') !== '0' ? ' · CESTA INCOMPLETA (B797, Stefany 22/12): ele ainda NÃO fez ' + P.oferta.itens.filter(y => !P.oferta.quer.includes(y.n)).map(y => y.n + ') ' + nm9(y)).join(', ') + ' → seja INCISIVO: gere valor, mostre quanto mais ele recebe e peça o SIM; um não anterior não é definitivo (use outro argumento)' : '') + ' → se perguntar dos valores ou aceitar, falar de TODAS as opções"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b797.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'cesta797Varre' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
