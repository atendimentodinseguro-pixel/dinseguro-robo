#!/usr/bin/env python3
# Gera tools/deploy/publicar/b834.json e aplica em nuvem/worker.js
# B834 (Stefany 23/12 14:48, resposta "sim" à pergunta "Posso passar a mandar 1 Compra no aceite de qualquer oferta
# (empréstimo novo, portabilidade, refin, aumento, CLT e FGTS), em todas as campanhas, mantendo a Compra da assinatura com
# o valor da comissão?" · 14:49 "vai corrigir as de ontem e de hoje que não reconheceu conversão corretamente na Meta…
# mandando novamente… aí fica de padrão para a nuvem fazer certinho").
# ANTES: a Compra do aceite (valor simbólico, META_ACEITE_VALOR) só saía para EMPRÉSTIMO NOVO e só fora das campanhas da
# lista (meta_camp). Portabilidade, refin, aumento, CLT e FGTS aceitos não mandavam nada; nas campanhas da lista a Meta só
# recebia a Compra na assinatura (dias depois, quando recebia).
# AGORA:
#  1) EMPRÉSTIMO NOVO aceito em campanha da lista também manda a Compra do aceite (some a parada "campanha especial").
#  2) CONFERÊNCIA DOS ACEITES (a cada 5 min, 8h–24h não importa: é só envio à Meta): a nuvem olha o que ela mesma guardou
#     — pedido de empréstimo novo digitado por aceite, troca aceita, refin aceito, aumento aceito, CLT e FGTS aceitos — dos
#     clientes que vieram de anúncio (clique de até 7 dias) e manda 1 Compra de aceite para cada um que ainda não tem.
#     Uma por clique (a marca "já enviado" de sempre; clique novo zera, B831). Aceite ANTES do clique não conta. Valor
#     conhecido abaixo do mínimo da campanha não conta (regra B715). É a mesma rotina para tudo: se um caminho novo de
#     aceite aparecer e gravar no mesmo lugar, a Compra sai sem mexer em mais nada.
#  3) A hora do evento é a hora do ACEITE (até 6,5 dias atrás); se a Meta recusar a hora antiga, vai de novo com a hora de
#     agora. Assim os aceites de ontem entram no dia certo.
#  4) REENVIO À MÃO: kv capi_aceite_refaz = {"dias":N} refaz a conferência olhando N dias (até 7), 12 clientes por volta,
#     e guarda o resumo em capi_aceite_refaz_res.
# A Compra da ASSINATURA (valor = % da campanha sobre a comissão) e a do PAGO não mudam.
# CHAVES: B834 = 0 volta tudo ao de antes · B834_MIN (5) · B834_DIAS (2) · B834_MAX (6 envios por volta).
# TESTE: nuvem/teste_b834.mjs
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

NOVO = r'''
/* B834 (Stefany 23/12 14:48 "sim": 1 Compra no ACEITE de qualquer oferta, em todas as campanhas, mantendo a Compra da assinatura com o valor da comissão · 14:49 "vai corrigir as de ontem e de hoje… mandando novamente para a Meta… aí fica de padrão"). capiAceite834 manda a Compra do aceite de UM cliente (valor simbólico META_ACEITE_VALOR; uma por clique — a marca capi_compra_ de sempre; valor conhecido abaixo do mínimo da campanha não conta; a hora do evento é a do aceite). capiAceiteVarre834 é a conferência: de 5 em 5 min olha os aceites que a própria nuvem guardou (empréstimo novo digitado por aceite, troca, refin, aumento, CLT, FGTS) dos clientes de anúncio com clique de até 7 dias e manda a Compra de quem ainda não tem. kv capi_aceite_refaz = {"dias":N} refaz olhando N dias. B834 = 0 desliga. */
const b834On = env => String(env.B834 || '1') !== '0';
const B834_PROD = { novo: 'empréstimo novo', troca: 'portabilidade', refin: 'refinanciamento', aumento: 'aumento', clt: 'CLT', fgts: 'FGTS', oferta: 'oferta escolhida' };
async function capiAceite834(env, fone, prod, valor, tAce) { try { if (!b834On(env)) return 'desligado'; const f0 = String(fone || '').replace(/\D/g, ''); if (!f0) return 'sem telefone';
  let fo = f0, A = await capiAnuncio(env, fo); if (!A) { fo = campAlt(f0); A = await capiAnuncio(env, fo); } if (!A || !A.clid) return 'não veio de anúncio';
  const v = +env.META_ACEITE_VALOR > 0 ? +env.META_ACEITE_VALOR : 1; const min = await capiMin715(env, fo); const val = +valor > 0 ? +valor : 0; if (val > 0 && val < min) return 'abaixo de R$ ' + min;   /* valor ainda não conhecido (troca aceita antes da simulação) conta: o aceite existe */
  const rot = 'B834 aceite de ' + (B834_PROD[prod] || String(prod || 'oferta')); const base = val > 0 ? val : Math.max(min, 1);
  let r = await capiEnvia(env, fo, 'compra', base, v, { tEv: +tAce || 0, rot }); if (/^erro/.test(String(r)) && +tAce > 0 && Date.now() - +tAce > 10 * 60000) r = await capiEnvia(env, fo, 'compra', base, v, { rot: rot + ' (hora de agora: a Meta recusou a hora do aceite)' });
  if (r === 'ok') { try { await cntMais(env, 'capi_aceite834'); } catch (e) {} } return String(r || ''); } catch (e) { return 'erro'; } }
async function capiAceiteVarre834(env) { try { if (!b834On(env) || String(env.META_CAPI || '1') === '0' || !env.META_CAPI_TOKEN || !env.DB || !(await d1x1438(env))) return 0; const ag = Date.now();
  const kvL = async k => { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); return r ? String(r.v) : ''; } catch (e) { return ''; } }; const kvP = async (k, v, ttl) => { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(v), ag + ttl).run(); } catch (e) {} };
  let refaz = null; try { const r0 = await kvL('capi_aceite_refaz'); if (r0) refaz = JSON.parse(r0) || null; } catch (e) { refaz = null; }
  if (!refaz && ag - (+(await kvL('ace834_t')) || 0) < Math.max(1, +env.B834_MIN || 5) * 60000) return 0; await kvP('ace834_t', ag, 864e5);
  const dias = Math.max(1, Math.min(7, +((refaz && refaz.dias) || env.B834_DIAS || 2) || 2)); const desde = ag - dias * 864e5; const max = refaz ? 12 : Math.max(1, Math.min(20, +env.B834_MAX || 6));
  let cl = []; try { cl = ((await env.DB.prepare('SELECT fone, t FROM anuncio WHERE t >= ?1').bind(ag - 7 * 864e5).all()).results) || []; } catch (e) { return 0; }
  const AN = new Map(); for (const r of cl) AN.set(f13(String(r.fone)), { fone: String(r.fone), t: +r.t || 0 });
  const C = new Map(); const poe = (fone, prod, t, v) => { const f = f13(String(fone || '').replace(/\D/g, '')); const a = AN.get(f); if (!a || !(+t >= desde) || +t > ag + 60000 || +t < a.t - 10 * 60000) return; const x = C.get(f); if (!x || +t < x.t) C.set(f, { prod, t: +t, v: +v || 0, fone: a.fone, ta: a.t }); };   /* o 1º aceite depois do clique é o que vale; aceite de antes do clique não é desse anúncio */
  const nL = x => typeof x === 'number' ? x : numL2(x);
  if (AN.size) {
    try { const q = await env.DB.prepare('SELECT fone, v FROM f2 WHERE t >= ?1').bind(desde).all(); for (const r of ((q && q.results) || [])) { try { const P = JSON.parse(r.v); if (+P.tDig > 0 && /^(aceite|agente|refeito)$/.test(String(P.tipo || '')) && !P.teste) poe(P.fone || r.fone, 'novo', +P.tDig, nL(P.libReal || P.lib)); const O = P.oferta; if (O && +O.tQuer > 0 && O.quer && !P.teste) poe(P.fone || r.fone, 'oferta', +O.tQuer, Math.max(0, ...(Array.isArray(O.itens) ? O.itens : []).map(y => nL(y && y.valor) || 0))); } catch (e) {} } } catch (e) {}   /* '30min' (digitado sem resposta do cliente) não é aceite */
    try { const q = await env.DB.prepare("SELECT v FROM aum WHERE json_extract(v, '$.tAce') >= ?1").bind(desde).all(); for (const r of ((q && q.results) || [])) { try { const A = JSON.parse(r.v); if (!A.teste) poe(A.fone, 'aumento', +A.tAce, nL(A.libReal || A.lib || A.libOf)); } catch (e) {} } } catch (e) {}
    try { const q = await env.DB.prepare("SELECT k, v FROM kv WHERE (k LIKE 'portjob:%' OR k LIKE 'refinjob:%') AND exp > ?1 LIMIT 1500").bind(ag).all(); for (const r of ((q && q.results) || [])) { try { const J = JSON.parse(r.v); if (!J || J.teste) continue; if (/^refinjob:/.test(String(r.k))) { poe(J.fone, 'refin', +J.t, +J.valor || 0); continue; } if (!J.aceite || J.refaz) continue; const tr = (Array.isArray(J.ops) ? J.ops : []).reduce((s9, o9) => s9 + (+((o9 || {}).troco) || 0), 0) || +((J.previa || {}).troco) || 0; poe(J.foneP || J.fone, 'troca', +J.tExtrato || +J.t0, tr); } catch (e) {} } } catch (e) {}   /* pedido refeito (conta trocada, refazer) não é aceite novo */
    try { const q = await env.DB.prepare("SELECT v FROM clt WHERE json_extract(v, '$.tMod') >= ?1").bind(desde).all(); for (const r of ((q && q.results) || [])) { try { const K = JSON.parse(r.v); const D = K.dig || {}; if (K.teste || !(+D.v > 0) || !(+K.tConta > 0 || K.dadosRec || K.reDados)) continue; poe(K.fone, D.produto === 'fgts' ? 'fgts' : 'clt', +K.tConta || +K.tDados || +K.tOf || +K.tMod, +D.v); } catch (e) {} } } catch (e) {} }
  let env9 = 0, vis = 0, falta = 0; const res = {};
  for (const [f, x] of [...C.entries()].sort((a, b) => a[1].t - b[1].t)) { let M = null; try { M = JSON.parse((await kvL('ace834:' + f)) || 'null'); } catch (e) { M = null; } if (M && +M.ta === +x.ta) continue; if (env9 >= max || vis >= 2 * max) { falta++; continue; } vis++;
    const r = await capiAceite834(env, x.fone, x.prod, x.v, x.t); res[r] = (res[r] || 0) + 1; if (/^erro/.test(r)) { env9++; continue; }   /* erro da Meta: fica sem marca e tenta de novo na próxima volta */
    await kvP('ace834:' + f, JSON.stringify({ r: String(r).slice(0, 40), t: ag, ta: x.ta, p: x.prod, ta9: x.t }), 9 * 864e5); if (r === 'ok') { env9++; if (ag - x.t > 30 * 60000) { try { await cntMais(env, 'b834_atrasado'); } catch (e) {} } } }
  const tx = Object.keys(res).length ? 'B834 ACEITES: ' + C.size + ' aceite(s) de cliente de anúncio em ' + dias + ' dia(s) · ' + Object.entries(res).map(([k, n]) => n + ' ' + k).join(' · ') + (falta ? ' · ' + falta + ' para a próxima volta' : '') : '';
  if (tx) await log(env, 'anuncio', tx);
  if (refaz) { let R0 = {}; try { R0 = JSON.parse((await kvL('capi_aceite_refaz_res')) || '{}') || {}; } catch (e) { R0 = {}; } for (const k of Object.keys(res)) R0[k] = (+R0[k] || 0) + res[k]; R0.aceites = C.size; R0.t = ag; R0.falta = falta; await kvP('capi_aceite_refaz_res', JSON.stringify(R0), 7 * 864e5); if (!falta) { try { await env.DB.prepare("DELETE FROM kv WHERE k = 'capi_aceite_refaz'").run(); } catch (e) {} await log(env, 'anuncio', 'B834 REENVIO DOS ACEITES (' + dias + ' dia(s)) terminou: ' + JSON.stringify(R0).slice(0, 200)); } }
  return env9; } catch (e) { try { await log(env, 'erro', 'b834 aceites ' + String((e && e.message) || e).slice(0, 80)); } catch (e2) {} return 0; } }
'''

T = [
  # 1) capiEnvia: hora do evento (a do aceite, quando vem) e o rótulo no registro
  ["async function capiEnvia(env, fone, tipo, valor, vEv) { const nm4 = String(fone || '').slice(-4);",
   "async function capiEnvia(env, fone, tipo, valor, vEv, o834) { const nm4 = String(fone || '').slice(-4);"],
  ["const ev = { event_name: nome, event_time: Math.floor(Date.now() / 1000), action_source: 'business_messaging',",
   "const tEv834 = (o834 && +o834.tEv > Date.now() - 6.5 * 864e5 && +o834.tEv <= Date.now()) ? +o834.tEv : Date.now();   /* B834: a Compra do aceite leva a hora do ACEITE (a Meta aceita até 7 dias atrás) */ const ev = { event_name: nome, event_time: Math.floor(tEv834 / 1000), action_source: 'business_messaging',"],
  ["await log(env, 'anuncio', nm4 + ' Meta ' + nome + ' enviado (' + (tipo !== 'lead' && tipo !== 'compra' ? tipo + ' · ' : tipo === 'compra' ? 'aceite · ' : '')",
   "await log(env, 'anuncio', nm4 + ' Meta ' + nome + ' enviado (' + (o834 && o834.rot ? String(o834.rot).slice(0, 90) + ' · ' : '') + (tipo !== 'lead' && tipo !== 'compra' ? tipo + ' · ' : tipo === 'compra' ? 'aceite · ' : '')"],
  # 2) empréstimo novo aceito em campanha da lista: a Compra do aceite sai
  ["if (quando === 'aceite' && await capiCampDe(env, P.fone)) return 'campanha especial (B651): a Compra só sai na assinatura';",
   "if (quando === 'aceite' && !b834On(env) && await capiCampDe(env, P.fone)) return 'campanha especial (B651): a Compra só sai na assinatura';   /* B834: o aceite conta em todas as campanhas; a Compra da assinatura (com a comissão) continua */"],
  # 3) as funções novas, antes do capiNovo
  ["\nasync function capiNovo(env, P, quando) {", NOVO.rstrip('\n') + "\nasync function capiNovo(env, P, quando) {"],
  # 4) relógio: a conferência roda junto com a fila da Meta
  ["if (typeof capiFila === 'function') ctx.waitUntil(capiFila(env).catch(() => {}));   /* B631 */",
   "if (typeof capiFila === 'function') ctx.waitUntil(capiFila(env).catch(() => {}));   /* B631 */ if (typeof capiAceiteVarre834 === 'function') ctx.waitUntil(capiAceiteVarre834(env).catch(() => {}));   /* B834 */"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b834.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
