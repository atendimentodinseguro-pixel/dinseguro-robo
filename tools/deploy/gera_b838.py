#!/usr/bin/env python3
# Gera tools/deploy/publicar/b838.json e aplica em nuvem/worker.js
# B838 (Stefany 23/12 15:39, caso real: "se não deu refin no C6, por que não fez port desse contrato para outro banco?").
# Regra que já existia (B596, 16/12): renovação recusada → a nuvem refaz a análise da troca do mesmo empréstimo e oferece
# se algum banco fizer. DEFEITO: essa análise usa a conta rápida (sem ir ao banco), que só sabe calcular Quali e C6. A FACTA
# — que não tem saldo mínimo e é quem pega o contrato pequeno (saldo abaixo de R$ 2.000) — só é consultada na hora de
# digitar. Resultado: contrato pequeno do C6 com a renovação recusada recebia "não aprovou" sem a FACTA ter sido simulada.
# AGORA:
#  1) a conta rápida não achou banco → a nuvem SIMULA A TROCA NA FACTA DE VERDADE (pelo New Corban), só dos contratos da
#     renovação recusada. Deu troco a partir do mínimo de sempre (REFIN_TROCA_MIN, 300) → entra como opção nova e o cliente
#     recebe a mensagem que já existe ("não aprovou a renovação, mas outro banco quita e libera a partir de R$ X… SIM").
#     Não deu → o aviso de sempre, e o registro diz o que a FACTA respondeu. Renovação da própria FACTA não entra (ela
#     não porta contrato dela mesma).
#  2) OFERTA DO AUMENTO DEPOIS DA TROCA SEM BANCO (mesmo caso): a nuvem deixou de oferecer o aumento porque contou a proposta
#     REPROVADA da renovação como "o cliente já tem proposta no New Corban". Proposta reprovada, cancelada, recusada, negada
#     ou expirada não é proposta viva: deixa de segurar a oferta (e o pedido de aumento do agente).
# Chave: B838 = 0 volta ao de antes nas duas partes. Contador b838_facta (troca achada na FACTA depois da renovação recusada).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

NOVO = r'''const b838On = env => String((env && env.B838) || '1') !== '0';
const ncMorta838 = x => /REPROV|CANCEL|RECUS|NEGAD|EXPIRAD/i.test(String((((x || {}).bank_reference) || {}).bank_status_description || '') + ' ' + String(((x || {}).status && (x.status.name || (typeof x.status === 'string' ? x.status : ''))) || ''));   /* B838: proposta que o banco já matou não conta como "o cliente já tem proposta" */
/* B838 (Stefany 23/12 15:39 'se não deu refin no C6, por que não fez port desse contrato para outro banco?'): a conta rápida da troca só calcula Quali e C6; a FACTA (sem saldo mínimo) só era consultada na digitação. Renovação recusada e a conta rápida sem banco → simula a troca dos contratos da renovação NA FACTA, de verdade. Devolve { L: contratos com troco a partir do mínimo, tx: o que registrar }. B838 = 0 desliga */
async function refinFacta838(env, job, cpf, cts, mn, X) { X = X || {}; const out = { L: [], tx: '' }; try { if (!b838On(env) || refinEhFacta(job)) return out; const D = X.simula ? {} : portDeps(env); if (!X.simula && D.facta !== true) return out;
  const so = [...new Set((job.contratos || []).map(String).concat(cts))]; const S = X.simula ? await X.simula(cpf, so) : await portSimula(D, cpf, { bancos: ['FACTA'], so, contratos: 3, fone: job.fone });
  const vis = new Set(); out.L = ((S && S.ofertas) || []).filter(o => o && o.banco === 'FACTA' && cts.includes(portCtNum(o.contrato)) && +o.troco >= mn).sort((a, b) => (+b.troco || 0) - (+a.troco || 0)).filter(o => { const k = portCtNum(o.contrato); if (vis.has(k)) return false; vis.add(k); return true; })
    .map(o => { const c9 = ((S && S.contratos) || []).find(c => portCtNum(c.contrato) === portCtNum(o.contrato)) || {}; const pO = +o.parcOrig || +c9.parcela || 0; return Object.assign({ contrato: String(o.contrato), troco: +o.troco, parcela: +o.parcela || pO, banco: c9.banco || '626', bancoNome: c9.bancoNome || '', f838: 1 }, pO > 0 ? { parcOrig: pO } : {}); });
  out.tx = 'FACTA simulada no banco (B838): ' + (out.L.length ? out.L.map(x => x.contrato + ' troco R$ ' + portBrl(x.troco)).join(' · ') : String(((S && S.recusas) || []).filter(r => r && r.banco === 'FACTA' && cts.includes(portCtNum(r.contrato))).map(r => r.motivo).join(' / ') || (S && S.motivo) || 'sem oferta').slice(0, 140));
  if (out.L.length) { try { await cntMais(env, 'b838_facta'); } catch (e) {} } } catch (e) { out.L = []; out.tx = 'B838: a simulação na FACTA falhou (' + String((e && e.message) || e).slice(0, 60) + ')'; } return out; }
'''

T = [
  # 1) as funções novas, antes da regra B596
  ["/* B596 RENOVAÇÃO RECUSADA → TROCA DO MESMO EMPRÉSTIMO (Stefany 16/12 18:31", NOVO + "/* B596 RENOVAÇÃO RECUSADA → TROCA DO MESMO EMPRÉSTIMO (Stefany 16/12 18:31"],
  # 2) a conta rápida não achou banco → FACTA de verdade
  ["const mn = +env.REFIN_TROCA_MIN > 0 ? +env.REFIN_TROCA_MIN : 300; const L = ((R && R.contratos) || []).filter(x => cts.includes(portCtNum(x.contrato)) && +x.troco >= mn);",
   "const mn = +env.REFIN_TROCA_MIN > 0 ? +env.REFIN_TROCA_MIN : 300; let L = ((R && R.contratos) || []).filter(x => cts.includes(portCtNum(x.contrato)) && +x.troco >= mn); let f838 = ''; if (!L.length) { const F9 = await refinFacta838(env, job, cpf, cts, mn, X); L = F9.L; f838 = F9.tx; }   /* B838 */"],
  ["|| (R && R.motivo) || 'sem oferta').slice(0, 220) + ') → aviso de sempre'); return false; }",
   "|| (R && R.motivo) || 'sem oferta').slice(0, 220) + ')' + (f838 ? ' · ' + f838 : '') + ' → aviso de sempre'); return false; }"],
  ["await f2Log(env, P, 'B596: renovação recusada → troca do mesmo empréstimo oferecida (opção '",
   "await f2Log(env, P, 'B596' + (f838 ? ' + ' + f838 : '') + ': renovação recusada → troca do mesmo empréstimo oferecida (opção '"],
  # 3) proposta morta não segura a oferta do aumento
  ["&& dt(x) >= desde).sort((a, b) => dt(b) - dt(a))[0]; if (!q) return ''; const br = q.bank_reference || {};",
   "&& dt(x) >= desde && !(b838On(env) && ncMorta838(x))).sort((a, b) => dt(b) - dt(a))[0]; if (!q) return ''; const br = q.bank_reference || {};"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b838.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
