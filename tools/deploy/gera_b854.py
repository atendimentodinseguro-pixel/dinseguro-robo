#!/usr/bin/env python3
# Gera tools/deploy/publicar/b854.json e aplica em nuvem/worker.js
# B854 — CADASTRO DO CONTATO DIVIDIDO POR PRODUTO (Stefany 23/12 15:02; 19:42 "resolva tudo"). Caso do dia: o cliente teve
# proposta de empréstimo novo, de aumento e de portabilidade com troco, e no cadastro do contato (Zap) só ficou o valor e a
# parcela do novo — na hora do recontato falta o resto. Pedido dela: valor, parcela e proposta POR PRODUTO (novo, CLT,
# portabilidade, FGTS, refinanciamento puro) e um TOTAL do que ele pode pegar; na parcela do total só o que SOMA no benefício
# (a portabilidade entra no conjunto, mas no lugar das parcelas que ele já paga).
# COMO FICA (chave B854; 0 desliga):
#  1. sete campos novos no contato do Zap (criados em 23/12 à noite): Novo, Aumento, Portabilidade, Refin, CLT, FGTS e Total;
#  2. cada campo é uma linha: valor · prazo e parcela · banco e nº da proposta · situação com a data. A linha vem das
#     propostas do CPF no New Corban (todos os produtos, digitadas por quem for); para o novo e o aumento, a simulação/oferta
#     mais recente entra quando é mais nova que a proposta;
#  3. Total: soma do que ainda pode pegar (fora o que já foi pago e o cancelado há mais de 90 dias) e quanto soma na parcela
#     do benefício (novo + aumento); troca e refin entram no lugar das parcelas que já paga;
#  4. a nuvem atualiza sozinha: simulação enviada, link enviado, assinou, pago, oferta/proposta de aumento, digitação do CLT,
#     e cada mudança de fase no funil da portabilidade. Fila própria (até 2 clientes por minuto), 1 leitura do New Corban por
#     cliente; só regrava quando o conteúdo muda; nunca apaga campo.
# Os campos Valor, Parcela e Proposta de antes continuam (são a última simulação/proposta).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B854 (Stefany 23/12 15:02 e 19:42 'resolva tudo'): CADASTRO DO CONTATO POR PRODUTO — 'ele teve proposta de novo, de aumento, de portabilidade com troco e ficou no cadastro só o novo… tem que dividir por produto: valor, parcela, proposta, novo; mesma coisa CLT, portabilidade, FGTS, refinanciamento puro; e uma com o total que ele pode pegar; na parcela total só o que adicionar no benefício; a portabilidade é conjunto'. Sete campos no contato do Zap (uma linha por produto + total), montados das propostas do CPF no New Corban e da última simulação/oferta; atualizados sozinhos por uma fila (2 clientes por minuto). Nunca apaga campo; só regrava quando muda. B854 = 0 desliga */\n"
  "const b854On = env => String((env && env.B854) || '1') !== '0';\n"
  "const ZR_CT_854 = { novo: '6b2c61315478fddccedbf6ba', aumento: '6b2c6131d3ba561ea1ac3025', port: '6b2c6132f930e55b32e50e8b', refin: '6b2c6132c142b096dd307757', clt: '6b2c6133a71e37947fc81a45', fgts: '6b2c6133d3ba561ea1ac307b', total: '6b2c6133d3ba561ea1ac30cf' };   /* campos criados no Zap em 23/12 à noite */\n"
  "const CAD_NOME854 = { novo: 'novo', aumento: 'aumento', port: 'troca', refin: 'refin', clt: 'CLT', fgts: 'FGTS' };\n"
  "const n854 = v => typeof v === 'number' ? (isFinite(v) ? v : 0) : numL2(v);\n"
  "/* produto da proposta do New Corban: 1 Margem Livre · 12 Aumento Salarial · 2 Refinanciamento (o convênio diz se é INSS, CLT ou FGTS) · 3/10/14 Portabilidade · 9/15 Refin da Port · 13/760 CLT · 7 FGTS; cartão e o resto ficam fora */\n"
  "const cadProd854 = x => { const pp = (x || {}).proposal || {}; const id = +((pp.product || {}).id) || 0; const nm = String((pp.product || {}).name || ''); const cv = +((pp.covenant || {}).id) || 0; if (id === 12 || (typeof ncEhAum === 'function' && ncEhAum(x))) return 'aumento'; if (id === 13 || id === 760 || /trabalhador|\\bCLT\\b/i.test(nm)) return 'clt'; if (id === 7 || /fgts/i.test(nm)) return 'fgts'; if ([3, 10, 14, 9, 15].includes(id) || /port/i.test(nm)) return 'port'; if (id === 2 || /refin/i.test(nm)) return cv === 54451 ? 'clt' : cv === 100000 ? 'fgts' : 'refin'; if (id === 1 || /margem livre/i.test(nm)) return 'novo'; return ''; };\n"
  "function cadMonta854(L, sim, ag) { ag = +ag || Date.now(); sim = sim || {}; const dt = s => { const x = String(s || '').trim().replace(' ', 'T'); if (!x) return 0; return Date.parse(/[zZ]$|[+-]\\d\\d:?\\d\\d$/.test(x) ? x : x + '-03:00') || 0; }; const dd = t => { const d = new Date((+t || ag) - 3 * 3600000).toISOString(); return d.slice(8, 10) + '/' + d.slice(5, 7); };\n"
  "  const bc = n => /facta/i.test(n) ? 'FACTA' : /c6/i.test(n) ? 'C6' : /daycoval|quero\\s*mais/i.test(n) ? 'DAYCOVAL' : /quali|join/i.test(n) ? 'QUALIBANK' : /happy/i.test(n) ? 'HAPPY' : /presen/i.test(n) ? 'PRESENÇA' : String(n).replace(/^Banco\\s+/i, '').toUpperCase().slice(0, 14).trim() || '?';   /* nome curto do banco, como a Stefany fala */\n"
  "  const G = { novo: [], aumento: [], port: [], refin: [], clt: [], fgts: [] }; for (const x of (L || [])) { const k = cadProd854(x); if (!k) continue; const pp = x.proposal || {}, D = x.dates || {}; G[k].push({ id: +((pp.product || {}).id) || 0, t: dt(D.created_at), st: String(x.stage || ''), v: +pp.released_amount || 0, fin: +pp.financed_amount || 0, p: +pp.installment_amount || 0, n: +pp.term || 0, b: bc(String((pp.bank || {}).name || '')), num: String((x.bank_reference || {}).proposal_number || x.id || '').slice(0, 14), tp: dt(D.payment_date), tc: dt(D.cancellation_date), tf: dt(D.formalization_date) }); }\n"
  "  const melhor = A => { const viv = A.filter(a => a.st !== 'canceled'); return (viv.length ? viv : A).slice().sort((a, b) => b.t - a.t)[0] || null; };   /* a mais nova que não foi cancelada; só cancelada → a cancelada mais nova */\n"
  "  const sit = a => a.st === 'paid' ? 'PAGA ' + dd(a.tp || a.t) : a.st === 'in_progress' ? 'assinada ' + dd(a.tf || a.t) : a.st === 'awaiting_formalization' ? 'esperando assinatura (' + dd(a.t) + ')' : a.st === 'canceled' ? 'cancelada ' + dd(a.tc || a.t) : (a.st || '?') + ' ' + dd(a.t);\n"
  "  const val = (v, p, n) => [v > 0 ? 'R$ ' + brl2(v) : '', p > 0 ? (n > 0 ? n + 'x ' : '') + 'R$ ' + brl2(p) : ''].filter(Boolean); const out = {}, E = {}; const conta = (k, v, p, st, t) => { E[k] = { v: +v || 0, p: +p || 0, pago: st === 'paid', fora: st === 'canceled' && ag - (+t || 0) > 90 * 864e5 }; };\n"
  "  for (const k of ['novo', 'aumento', 'refin', 'clt', 'fgts']) { const a = melhor(G[k]); const s = sim[k] && n854(sim[k].v) > 0 ? { v: n854(sim[k].v), p: n854(sim[k].p), n: +sim[k].n || 0, b: sim[k].b ? bc(String(sim[k].b)) : '', t: +sim[k].t || 0 } : null;\n"
  "    if (s && (!a || s.t > a.t + 60000)) { out[k] = val(s.v, s.p, s.n).concat([s.b, (k === 'aumento' ? 'oferta ' : 'simulação ') + dd(s.t)]).filter(Boolean).join(' · ') + (a ? ' · antes: ' + a.b + ' nº ' + a.num + ' ' + sit(a) : ''); conta(k, s.v, s.p, 'sim', s.t); }\n"
  "    else if (a) { out[k] = (k === 'fgts' ? val(a.v, 0, 0) : val(a.v, a.p, a.n)).concat([a.b + ' nº ' + a.num, sit(a)]).join(' · '); conta(k, a.v, k === 'fgts' ? 0 : a.p, a.st, a.tc || a.t); } }   /* FGTS é antecipação do saque: não tem parcela mensal (o New Corban traz as retiradas anuais nesse campo) */\n"
  "  { const a0 = melhor(G.port); if (a0) { const grupo = G.port.filter(a => a.b === a0.b && Math.abs(a.t - a0.t) < 3 * 864e5 && (a.st === 'canceled') === (a0.st === 'canceled')); const refs = grupo.filter(a => [9, 15].includes(a.id)), ports = grupo.filter(a => ![9, 15].includes(a.id)); const troco = refs.reduce((x, a) => x + a.v, 0), parc = (refs.length ? refs : ports).reduce((x, a) => x + a.p, 0), saldo = ports.reduce((x, a) => x + a.fin, 0); const s0 = grupo.find(a => a.st === 'awaiting_formalization') || grupo.find(a => a.st === 'in_progress') || a0;   /* a situação da troca é a da perna mais atrasada: falta assinar → assinada e em andamento → paga só quando todas estão pagas */\n"
  "      out.port = [troco > 0 ? 'troco R$ ' + brl2(troco) : (saldo > 0 ? 'sem troco (saldo R$ ' + brl2(saldo) + ')' : ''), parc > 0 ? 'parcela R$ ' + brl2(parc) + ' no lugar da que já paga' : '', a0.b + ' nº ' + grupo.map(a => a.num).slice(0, 4).join('/'), sit(s0)].filter(Boolean).join(' · '); conta('port', troco, 0, grupo.every(a => a.st === 'paid') ? 'paid' : s0.st, s0.tc || s0.t); } }\n"
  "  const ks = ['novo', 'aumento', 'port', 'refin', 'clt', 'fgts'].filter(k => E[k]); if (ks.length) { const ab = ks.filter(k => !E[k].pago && !E[k].fora && E[k].v > 0), pg = ks.filter(k => E[k].pago && E[k].v > 0); const tot = ab.reduce((x, k) => x + E[k].v, 0), parc = ab.reduce((x, k) => x + (k === 'novo' || k === 'aumento' ? E[k].p : 0), 0); let t = '';\n"
  "    if (ab.length) { const troca = ab.some(k => k === 'port' || k === 'refin'), ini = 'pode pegar R$ ' + brl2(tot) + ' (', det = ab.length > 1 ? ab.map(k => CAD_NOME854[k] + ' ' + brl2(E[k].v)).join(' + ') : CAD_NOME854[ab[0]], nomes = ab.map(k => CAD_NOME854[k]).join(' + '), curto = (parc > 0 ? ' · soma R$ ' + brl2(parc) + ' na parcela' : '') + (troca ? ' · troca/refin não somam' : ''); const cands = [ini + det + ')' + (parc > 0 ? ' · soma R$ ' + brl2(parc) + ' na parcela do benefício' : '') + (troca ? ' · troca/refin no lugar das parcelas que já paga' : ''), ini + det + ')' + curto, ini + nomes + ')' + curto]; t = cands.find(x => x.length <= 132) || cands[2]; }   /* a forma mais completa que couber no campo */\n"
  "    else if (pg.length) t = 'nada em aberto · já pagos R$ ' + brl2(pg.reduce((x, k) => x + E[k].v, 0)) + ' (' + pg.map(k => CAD_NOME854[k]).join(' + ') + ')'; if (t) out.total = t + ' · ' + dd(ag); }\n"
  "  for (const k in out) out[k] = String(out[k]).slice(0, 140); return out; }\n"
  "const CADQ854 = new Map();\n"
  "async function cadPoe854(env, fone, cpf, sim) { try { if (!b854On(env) || !env.DB) return 0; const f = f13(fone); if (!/^55\\d{10,11}$/.test(f)) return 0; const ag = Date.now(); const sg = sim ? JSON.stringify(sim) : ''; const m = CADQ854.get(f); if (m && ag - m.t < 5 * 60000 && m.sg === sg) return 0; CADQ854.set(f, { t: ag, sg }); if (CADQ854.size > 800) CADQ854.delete(CADQ854.keys().next().value);\n"
  "  let v = { c: so2(cpf), t: ag + 90000, n: 0 }; try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('cadq854:' + f, ag).first(); const a = r && r.v ? JSON.parse(r.v) : null; if (a) v = Object.assign({}, a, { c: so2(cpf) || a.c || '', t: Math.min(+a.t || v.t, v.t) }); } catch (e) {} if (sim) v.s = Object.assign({}, v.s || {}, sim);\n"
  "  await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('cadq854:' + f, JSON.stringify(v), ag + 6 * 3600000).run(); return 1; } catch (e) { return 0; } }   /* põe o cliente na fila do cadastro por produto (90 s depois do fato, para o New Corban já ter a proposta) */\n"
  "async function cad854(env, fone, cpf, sim) { const f = f13(fone); let c = so2(cpf).replace(/^0+/, ''); if (c.length < 9) { try { const P = await f2Pega(env, f); c = so2((P && P.cpf) || '').replace(/^0+/, ''); } catch (e) {} } if (c.length < 9) return 'sem cpf';\n"
  "  let S = {}; try { S = JSON.parse((await kvGet1438(env, 'cads854:' + f)) || '{}') || {}; } catch (e) { S = {}; } if (sim) { S = Object.assign({}, S, sim); try { await kvPut1438(env, 'cads854:' + f, JSON.stringify(S), { expirationTtl: 90 * 86400 }); } catch (e) {} }\n"
  "  const r = await ncReq2(env, 'GET', '/proposals?search=' + c + '&search_type=cpf&per_page=50'); const L0 = r && Array.isArray(r.data) ? r.data : null; if (!L0) return 'nc'; const L = L0.filter(x => so2(((x || {}).customer || {}).cpf).replace(/^0+/, '') === c);\n"
  "  const C = cadMonta854(L, S, Date.now()); const campos = {}; for (const k in C) if (C[k] && ZR_CT_854[k]) campos[k] = C[k]; if (!Object.keys(campos).length) return 'nada'; const sg = JSON.stringify(campos), kh = 'cadh854:' + f; try { if ((await kvGet1438(env, kh)) === sg) return 'igual'; } catch (e) {}\n"
  "  const w = await zrCampos741(env, f, campos); if (/^(gravou|já estava)/.test(w)) { try { await kvPut1438(env, kh, sg, { expirationTtl: 30 * 86400 }); } catch (e) {} if (/^gravou/.test(w)) { try { await cntMais(env, 'b854_gravou'); } catch (e) {} await log(env, 'f2', f.slice(-4) + ' B854 cadastro por produto no contato do Zap: ' + Object.keys(campos).join(', ') + ' (' + w + ')'); } } return w; }\n"
  "async function cadRoda854(env) { if (!b854On(env) || !env.DB) return 0; const ag = Date.now(); const max = Math.max(1, Math.min(6, +env.B854_MAX || 2)); const q = await env.DB.prepare(\"SELECT k, v FROM kv WHERE k LIKE 'cadq854:%' AND exp > ?1 LIMIT 80\").bind(ag).all(); const R = ((q && q.results) || []).map(x => { let v = null; try { v = JSON.parse(x.v); } catch (e) {} return { k: String(x.k), f: String(x.k).slice(8), v }; }).filter(x => x.v && (+x.v.t || 0) <= ag).sort((a, b) => (+a.v.t || 0) - (+b.v.t || 0)).slice(0, max); let n = 0;\n"
  "  for (const x of R) { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(x.k).run(); let r = ''; try { r = await cad854(env, x.f, x.v.c, x.v.s || null); } catch (e) { r = 'erro'; } n++; if (/^(sem contato|contato não lido|nc|HTTP|erro)/.test(String(r)) && (+x.v.n || 0) < 3) { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(x.k, JSON.stringify(Object.assign({}, x.v, { n: (+x.v.n || 0) + 1, t: ag + 10 * 60000 })), ag + 6 * 3600000).run(); } catch (e) {} } }\n"
  "  return n; }   /* fila do cadastro por produto: até B854_MAX (2) clientes por minuto; sem contato no Zap ou New Corban sem resposta → tenta de novo em 10 min, 3 vezes */\n"
)

T = [
  # 1. ajuda (antes do gravador de campos do contato)
  ["const dt741 = () => {", AJUDA + "const dt741 = () => {"],
  # 2. o gravador aceita os campos novos
  ["for (const k in (campos || {})) if (ZR_CT_741[k] && campos[k] != null && String(campos[k]).trim()) quer[ZR_CT_741[k]] = String(campos[k]).replace(/\\s+/g, ' ').trim().slice(0, 140);",
   "for (const k in (campos || {})) { const id854 = ZR_CT_741[k] || (b854On(env) ? ZR_CT_854[k] : ''); if (id854 && campos[k] != null && String(campos[k]).trim()) quer[id854] = String(campos[k]).replace(/\\s+/g, ' ').trim().slice(0, 140); }"],
  # 3. simulação enviada
  ["+ (tr741 ? ' + ' + tr741 : ''), parcela: 'R$ ' + P.parc + ' em ' + (P.prazo || 108) + 'x' }));",
   "+ (tr741 ? ' + ' + tr741 : ''), parcela: 'R$ ' + P.parc + ' em ' + (P.prazo || 108) + 'x' })); await cadPoe854(env, P.fEnvio || P.fone, P.cpf, sm741 ? null : { novo: { v: numL2(P.lib), p: numL2(P.parc), n: +(P.prazo || 108) || 108, b: String(P.banco || 'FACTA').toUpperCase(), t: Date.now() } });   /* B854 */"],
  # 4. link enviado
  ["situacao: 'link enviado ' + dt741() }); } catch (e) {}   /* B741 */",
   "situacao: 'link enviado ' + dt741() }); await cadPoe854(env, P.fEnvio || P.fone, P.cpf); } catch (e) {}   /* B741 · B854 */"],
  # 5. assinou e pago
  ["P.tSt = f2Slot(ag); await f2Poe(env, f2Limpa(P)); try { await capiEtapa(env, P, 'assinatura'); } catch (e) {}   /* B634 */",
   "P.tSt = f2Slot(ag); await f2Poe(env, f2Limpa(P)); try { await capiEtapa(env, P, 'assinatura'); } catch (e) {}   /* B634 */ try { await cadPoe854(env, P.fEnvio || P.fone, P.cpf); } catch (e) {}   /* B854 */"],
  ["P.pos = { t: ag }; P.tSt = ag; await f2Poe(env, f2Limpa(P)); try { await capiEtapa(env, P, 'pago'); } catch (e) {}   /* B634 */",
   "P.pos = { t: ag }; P.tSt = ag; await f2Poe(env, f2Limpa(P)); try { await capiEtapa(env, P, 'pago'); } catch (e) {}   /* B634 */ try { await cadPoe854(env, P.fEnvio || P.fone, P.cpf); } catch (e) {}   /* B854 */"],
  # 6. aumento: oferta ou proposta
  ["bind(f13(A.fone), String(A.st), +A.prox || 0, JSON.stringify(A)).run(); }",
   "bind(f13(A.fone), String(A.st), +A.prox || 0, JSON.stringify(A)).run(); try { if (A.cpf && (A.proposta || n854(A.libOf) > 0)) await cadPoe854(env, A.fEnvio || A.fone, A.cpf, n854(A.libOf) > 0 && !A.proposta ? { aumento: { v: n854(A.libOf), p: n854(A.parcOf), n: +(A.prazo || 0) || 0, b: String(A.banco || '').toUpperCase(), t: +A.tOf || Date.now() } } : null); } catch (e) {}   /* B854 */ }"],
  # 7. CLT: digitação
  ["bind(f13(C.fone), String(C.st), +C.prox || 0, JSON.stringify(C)).run(); }",
   "bind(f13(C.fone), String(C.st), +C.prox || 0, JSON.stringify(C)).run(); try { if (C.cpf && (C.dig || C.c6Link)) await cadPoe854(env, C.fEnvio || C.fone, C.cpf); } catch (e) {}   /* B854 */ }"],
  # 8. funil da portabilidade: fase mudou
  ["if (/^(movido ok|criado ok|já estava)/.test(r)) { const de = A.s;",
   "if (/^(movido ok|criado ok|já estava)/.test(r)) { try { await cadPoe854(env, f, ''); } catch (e) {}   /* B854 */ const de = A.s;"],
  # 9. a fila roda todo minuto
  ["const JOBF = { rev759Varre: e => rev759Varre(e),", "const JOBF = { cadRoda854: e => cadRoda854(e), rev759Varre: e => rev759Varre(e),"],
  ["ctx.waitUntil(jobQ(env, 'simAv811').catch(() => {}));   /* B811 */",
   "ctx.waitUntil(jobQ(env, 'simAv811').catch(() => {}));   /* B811 */ if (typeof cadRoda854 === 'function' && String(env.B854 || '1') !== '0') ctx.waitUntil(jobQ(env, 'cadRoda854').catch(() => {}));   /* B854 */"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  assert 'b854On' not in s, 'o arquivo local já tem a B854 — parta do worker limpo'
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b854.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
