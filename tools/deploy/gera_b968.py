# B968 — O EXTRATO QUE O CLIENTE JÁ MANDOU VALE PARA A TAXA DA TROCA POR ATÉ 7 DIAS (chat principal, 26/12/2026)
# Regra: B343 (extrato até 7 dias) + Stefany 25/12 19:29 ("o extrato de empréstimo é prioridade comparado ao que está no sistema").
# Dois casos reais: (1) extrato lido em 23/12 e troca digitada em 25/12 22:39 pela taxa padrão de 1,50%; (2) 26/12: extrato à 01:25, PDF de um contrato à
# 01:33 e, no pedido da troca às 08:11, a nuvem não achou o extrato, pediu de novo 2 vezes e simulou a 1,50% dois contratos de 1,85%.
#  1. cada extrato lido guarda os contratos (por benefício) em extc_<fone>, por 8 dias; outro PDF, extrato velho ou extrato do outro benefício não apagam;
#  2. a troca (oferta, digitação e refeita) usa esses contratos quando não há extrato das últimas 36 h, ou quando o de agora é do outro benefício;
#  3. TROCA do agente e SIM do cliente: se todos os contratos da troca já foram lidos, não pede o extrato de novo;
#  4. pedido novo de troca zera a marca "extrato ok" do pedido velho: quando a nuvem pede o extrato, espera mesmo os 30 min (B691).
# A MARGEM não muda (36 h de leitura, 5 dias de emissão). Nenhum texto novo ao cliente. Chaves: B968 = 0 desliga; B968_DIAS = 7.
# Contadores: b968_guarda, b968_usa, b968_naopede. O aviso "taxa e parcelas pelo extrato de <data> (B968)" fica no job da troca.
# Testes: tools/deploy/reserva/teste_b968.mjs (48 casos) e teste_b921_com_b968.mjs (o teste da B921 com a chamada nova) → vão para nuvem/ junto com a publicação.
# uso: python3 tools/deploy/gera_b968.py saida.json   (grava também em nuvem/worker.js; para só conferir: git checkout -- nuvem/worker.js)
import json, sys
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8').read(); H = []
def troca(v, n):
    global s
    assert s.count(v) == 1, (s.count(v), v[:120])
    s = s.replace(v, n); H.append([v, n])

# 1) guarda e leitura dos contratos do extrato (só para a troca)
troca("async function extCache807(env, P) { try {",
"""/* B968 (26/12, 1ª conferência da B944/B947 com cliente real: extrato lido em 23/12 e a troca digitada em 25/12 22:39 pela taxa padrão de 1,50%): a nuvem só usava a leitura das últimas 36 h, que é o prazo da MARGEM, e perdia a leitura quando chegava outro PDF depois (comprovante, CNH) ou o extrato do outro benefício. A taxa e as parcelas de um contrato não mudam: para a TROCA vale o extrato emitido há até 7 dias (regra B343). Cada leitura boa guarda os contratos, por benefício, em extc_<fone>. A margem continua com o prazo de antes. B968 = 0 desliga; B968_DIAS = prazo (7). Contadores: b968_guarda, b968_usa, b968_naopede. */
const b968On = env => String((env && env.B968) || '1') !== '0', dias968 = env => Math.max(2, Math.min(30, +((env || {}).B968_DIAS) || 7)), vale968 = (env, e, ag) => +e > 0 && ag - (+e) <= dias968(env) * 864e5;
const leit968 = (env, R, t) => { let ctr = R.ctr, cent = 0; try { ctr = ctr944(R.ctr, R.tab, env); } catch (e) {} try { if (b931On(env) && String(env.B931_CENT || '1') !== '0') cent = cent931(R); } catch (e) {} return { nb: nb1687(R.nb) || '?', e: Math.min(+t, +R.emitT || +t), emit: String(R.emit || '').slice(0, 16), ctr, cent }; };
async function livro968(env, fone, so) { const ag = Date.now(), f = String(fone || '').slice(-13); let L = []; try { const o = JSON.parse((await kvGet1438(env, 'extc_' + f)) || 'null'); L = ((o && o.L) || []).filter(x => x && Array.isArray(x.ctr) && x.ctr.length && vale968(env, x.e, ag)); } catch (e) {} if (!L.length && !so && String(env.EXT_GUARDADO || '1') !== '0') { try { const c = JSON.parse((await kvGet1438(env, 'extr_' + f)) || 'null'), t = +String((c && c.id) || '').split(':')[0] || 0; if (t && c.r && c.r.ok && Array.isArray(c.r.ctr) && c.r.ctr.length) { const x = leit968(env, c.r, t); if (vale968(env, x.e, ag)) L = [x]; } } catch (e) {} } return L; }
async function guarda968(env, fone, R, t) { if (!b968On(env) || !fone || !R || !R.ok || !Array.isArray(R.ctr) || !R.ctr.length) return 0; const n = leit968(env, R, +t || Date.now()); if (!vale968(env, n.e, Date.now())) return 0; const L = await livro968(env, fone, 1); if (L.some(x => x.nb === n.nb && +x.e > n.e)) return 0;   /* já tenho um mais novo deste benefício */ await kvPut1438(env, 'extc_' + String(fone).slice(-13), JSON.stringify({ L: L.filter(x => x.nb !== n.nb).concat([n]).slice(-4) }), { expirationTtl: (dias968(env) + 1) * 86400 }); try { await cntMais(env, 'b968_guarda'); } catch (e) {} return 1; }
/* L = contratos do extrato de agora (até 36 h), ou null. Junta os guardados: sem extrato de agora, os de todos os benefícios; com ele, só os do OUTRO benefício (contrato do mesmo benefício que não está no extrato de agora foi encerrado). so = contratos da troca: nenhum deles guardado → como se não houvesse extrato; falta algum → falta968 (a nuvem ainda pode pedir o extrato) */
async function junta968(env, fone, L, so) { let B = []; try { B = await livro968(env, fone, !!L); } catch (e) {} if (L) { const nb = String(L.nb947 || ''); B = nb ? B.filter(x => x.nb !== nb && x.nb !== '?') : []; } if (!B.length) return L; const tem = new Set((L || []).map(x => portCtK(x.contrato))), mais = []; for (const x of B.slice().sort((a, b) => +b.e - (+a.e))) for (const c of x.ctr) { const k = portCtK(c && c.contrato); if (!k || tem.has(k)) continue; tem.add(k); mais.push(Object.assign({}, c, { e968: +x.e, emit968: x.emit || '' })); } if (!mais.length) return L;
  const C = !L && Array.isArray(so) ? so.map(x => portCtK(x)).filter(Boolean) : [], falta = C.filter(k => !tem.has(k)).length; if (C.length && falta === C.length) return L; const out = (L || []).concat(mais); if (L) { if (L.nb947 !== undefined) out.nb947 = L.nb947; if (L.cent931 !== undefined) out.cent931 = L.cent931; out.decl947 = +L.decl947 > 0 && L.length >= +L.decl947 ? +L.decl947 : 0;   /* leitura incompleta não vira completa por causa dos contratos juntados */ } else { if (falta) out.falta968 = falta; if (B.length === 1 && +B[0].cent > 0) out.cent931 = +B[0].cent; } return out; }
/* todos os contratos da troca já foram lidos num extrato que ainda vale? → não pedir de novo ao cliente */
async function serve968(env, fone, cs) { if (!b968On(env)) return 0; const C = (cs || []).map(x => portCtK(x)).filter(Boolean); if (!C.length) return 0; let L = null; try { L = await junta968(env, fone, null, cs); } catch (e) {} if (!L || L.falta968) return 0; try { await cntMais(env, 'b968_naopede'); } catch (e) {} return 1; }
/* a leitura dos contratos da troca (extCtr) passa por aqui: o que o extrato de agora traz + o que está guardado */
const extCtr968 = (env, f) => f && b968On(env) ? async (fone, so) => { const L = await f(fone); let P = null; try { P = await f2Pega(env, String(fone || '')); } catch (e) {} return await junta968(env, (P && P.fone) || fone, L, so); } : f;
async function extCache807(env, P) { try {""")

# 2) cada leitura boa guarda os contratos (antes da trava de 5 dias, que é da margem)
troca("R = d.erro ? d : await extratoLe1687(d.b); } catch (e) { R = { erro: 'falha ao ler: ' + String((e && e.message) || e).slice(0, 60) }; }",
"R = d.erro ? d : await extratoLe1687(d.b); } catch (e) { R = { erro: 'falha ao ler: ' + String((e && e.message) || e).slice(0, 60) }; } try { await guarda968(env, ref.fone, R, A.t); } catch (e) {}   /* B968 */")

# 3) a troca usa os guardados
troca("extCtr: String(env.PORT_SALDO_EXT || '1') === '0' ? null : async fone => {", "extCtr: extCtr968(env, String(env.PORT_SALDO_EXT || '1') === '0' ? null : async fone => {")
troca("de qual benefício ele é */ return E9 && E9.ok && Array.isArray(E9.ctr) ? E9.ctr : null; }, erro947:", "de qual benefício ele é */ return E9 && E9.ok && Array.isArray(E9.ctr) ? E9.ctr : null; })   /* B968 */, erro947:")
troca("const L9 = await D.extCtr(opts.fone); if (Array.isArray(L9) && L9.length) { EXc = {}; for (const x of L9) EXc[portCtK(x.contrato)] = x; R.extLido = L9.length;",
"const L9 = await D.extCtr(opts.fone, opts.so); if (Array.isArray(L9) && L9.length) { EXc = {}; for (const x of L9) EXc[portCtK(x.contrato)] = x; R.extLido = L9.falta968 ? 0 : L9.length;   /* B968 */")
troca("ext: e1, agora: t0 }); if (D.med944",
"ext: e1, agora: t0 }); if (e1 && e1.e968 && S.ok && S.ext) { R.avisos.push('contrato ' + c.contrato + ': taxa e parcelas pelo extrato de ' + (e1.emit968 || 'até 7 dias atrás') + ' (B968)'); if (D.cnt947) { try { await D.cnt947('b968_usa'); } catch (e) {} } }   /* B968 */ if (D.med944")
troca("L9 = D.extCtr ? await D.extCtr(job.foneP || job.fone) : null; } catch (e) {} if (Array.isArray(L9) && L9.length) { B.fim = 'extrato';",
"L9 = D.extCtr ? await D.extCtr(job.foneP || job.fone, job.so) : null; } catch (e) {} if (Array.isArray(L9) && L9.length && !L9.falta968) { B.fim = 'extrato';")

# 4) não pede de novo ao cliente o extrato que já serve
troca("ext = 'extrato já recebido → digita no próximo minuto'; } else if (String(env.B691 || '1') !== '0') {",
"ext = 'extrato já recebido → digita no próximo minuto'; } else if (await serve968(env, P.fone || fone, cs690)) { await portAcao(D, { acao: 'extrato', cpf }); ext = 'extrato já lido há menos de ' + dias968(env) + ' dias (B968) → digita no próximo minuto, pela taxa dele'; } else if (String(env.B691 || '1') !== '0') {")
troca("async function f2PedeExtratoSeFalta(env, P, io, txt, rot, ve) {", "async function f2PedeExtratoSeFalta(env, P, io, txt, rot, ve, cs968) {")
troca("try { E = await (ve || f2ExtratoVe)(env, P); } catch (e) {} if (E && E.ok && !E.outro) { let r9 = null;",
"try { E = await (ve || f2ExtratoVe)(env, P); } catch (e) {} if (!(E && E.ok && !E.outro) && cs968 && await serve968(env, P.fone, cs968)) E = { ok: 1, emit: 'há menos de ' + dias968(env) + ' dias, já lido antes (B968)' }; if (E && E.ok && !E.outro) { let r9 = null;")
troca("await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta (agente) — pediu o extrato')",
"await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta (agente) — pediu o extrato', null, qs9.some(y => y.tipo === 'margem') ? null : pt9.map(y => y.contrato).filter(Boolean))")
troca("await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta — pediu o extrato (portabilidade)')",
"await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta — pediu o extrato (portabilidade)', null, qs9.some(y => y.tipo === 'margem') ? null : pt9.map(y => y.contrato).filter(Boolean))")

# 5) pedido novo da troca: a espera do extrato recomeça
troca("delete job.segDe; job.soExtrato = b.soExtrato ? 1 : 0;",
"delete job.segDe; if (D.b968 && !(job.saldoReal && Object.keys(job.saldoReal).length)) delete job.extratoOk;   /* B968: a marca do pedido velho fazia digitar 2 min depois de PEDIR o extrato, sem esperar os 30 min (B691) */ job.soExtrato = b.soExtrato ? 1 : 0;")
troca("b798: String(env.B798 || '1') !== '0'", "b968: b968On(env), b798: String(env.B798 || '1') !== '0'")

open(P, 'w', encoding='utf-8').write(s); json.dump(H, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print('ok', len(H), 'trechos ·', sys.argv[1])
