#!/usr/bin/env python3
# Gera tools/deploy/hunks-b950.json (ou publicar/b950.json com --publicar) e aplica em nuvem/worker.js
# B950 — A ORDEM DE PARAR DO AGENTE VALE PARA TUDO, NÃO SÓ PARA A TROCA
#
# De onde veio: 25/12/2026, 19h27 a 19h41. A nuvem ofereceu a um cliente uma renovação e uma troca com valores errados. Às 19:28 o agente
# escreveu "⛔ NUVEM: não digitar a troca …, nem a renovação do C6, nem empréstimo novo ou aumento". Às 19:29 o cliente respondeu "Ok" ao agente
# e a nuvem entendeu como "quero as duas": digitou a renovação às 19:30 e mandou o link às 19:41, dez minutos depois de o agente dizer ao
# cliente que hoje não saía link. A ordem só era obedecida na digitação da troca (PORT_NOTA, 23/12).
#
# O que faz: antes de digitar o que o cliente escolheu na oferta, o empréstimo novo que ele aceitou (ou os 30 minutos sem resposta) e a
# renovação, e antes de mandar o link da renovação ou da troca, a nuvem lê as notas do agente escritas DEPOIS da oferta. Tem ordem de parar →
# não digita e não manda; devolve ao agente dizendo o que o cliente respondeu e qual foi a ordem.
# A ordem que diz o que não fazer ("não digitar a troca") vale só para aquilo; sem dizer, vale para tudo. Ordem com condição ("não digitar
# antes do sim dele") é cumprida quando o cliente responde: não segura. Pedido novo do agente (PEDIDO À NUVEM: …) depois da ordem libera.
# Conversa que não abre para leitura: segue como hoje, com registro. Nenhum texto novo a cliente. Chave B950 = 0 desliga.
# Contadores: b950_para (escolha ou aceite segurado) e b950_link (link segurado).
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B950 (25/12/2026 19:28–19:41, caso real): o agente escreveu '⛔ NUVEM: não digitar a troca, nem a renovação, nem empréstimo novo', o cliente respondeu 'Ok' ao agente e a nuvem leu como escolha da oferta: digitou a renovação e mandou o link. A ordem só valia na digitação da troca (PORT_NOTA). Agora vale para a escolha da oferta, o empréstimo novo (aceite e 30 min), a renovação e o envio do link. 'Não digitar a troca' vale só para a troca; sem dizer o quê, vale para tudo; com condição ('antes do sim dele') não segura; pedido novo do agente libera. B950 = 0 desliga */
const b950On = env => String((env && env.B950) || '1') !== '0', TIPO950 = [['port', /\btrocas?\b|portabilidade|\bport\b/i], ['refin', /renova|\brefin/i], ['margem', /empr[ée]stimo novo|margem|simula/i], ['aumento', /\baumento\b/i]];
/* as ordens de parar escritas numa nota: acao dig | link · alvo null = tudo · cond = só enquanto o cliente não responde */
function ordensTx950(tx) { const L = []; for (const ln of String(tx || '').split('\n')) { const i = ln.search(/⛔\s*NUVEM\b[^:\n]{0,24}:/i); if (i < 0) continue; const s = ln.slice(i).replace(/^⛔\s*NUVEM\b[^:\n]{0,24}:\s*/i, ''); for (const c of s.split(/(?=\bn[ãa]o\s+(?:digit|mand|reenvi|fech|refa|cancel|cham|cobr|respond|pedir|pe[çc]a))|[;⛔]|\.\s+(?=[A-ZÀ-Ú"“])/i)) { const m = /^\s*n[ãa]o\s+(digit(?:ar|e)|mand(?:ar|e))\b\s*([\s\S]*)$/i.exec(c || ''); if (!m) continue; const r = m[2], dig = /^digit/i.test(m[1]); if (!dig && !/^(?:de\s+novo\s+|mais\s+)?(?:(?:nenhum|o|os|outro|esse|este|novo|mais)\s+)*links?\b/i.test(r)) continue;
  const al = TIPO950.filter(z => z[1].test(r)).map(z => z[0]); L.push({ acao: dig ? 'dig' : 'link', alvo: al.length ? al : null, cond: /\bantes\s+d[aeo]|\bat[ée]\s+(?:el[ea]|o\s+client|a\s+client|ter\b|receb|cheg|confirm)|\bsem\s+(?:o|a|ter)\s+(?:sim|resposta|aceite|ok|confirma)|\benquanto\b/i.test(r) ? 1 : 0, tx: um936(c).slice(0, 120) }); } } return L; }
/* { t, tx } = o agente mandou parar isto depois de 'desde'; null = pode seguir */
async function ordem950(env, fone, conv, desde, tipos, acao) { if (!b950On(env) || !(+desde > 0)) return null; try { let cv = /^[0-9a-f]{24}$/.test(String(conv || '')) ? String(conv) : ''; if (!cv) { const c = await nvConv(env, f13(fone)); if (c && c._id) cv = String(c._id); } if (!cv) return null; const ms = await f2ConvZapPag(env, cv, +desde); if (!ms) { await log(env, 'f2', String(fone).slice(-4) + ' B950: não consegui ler as notas do agente → segue como antes'); return null; } const T = m => Date.parse(m && m.createdAt) || 0;
  for (const m of ms.filter(x => x && !x.isRemoved && x.autor === 'comentario' && T(x) > +desde).sort((a, b) => T(b) - T(a))) { const tx = f2TxtMsg(m); if (/^\s*☁/.test(tx)) continue; const O = ordensTx950(tx).filter(o => (o.acao === 'dig' || acao === 'link') && (!o.alvo || o.alvo.some(z => (tipos || []).includes(z)))); if (O.length) { const f = O.find(o => !o.cond); return f ? { t: T(m), tx: f.tx } : null; } if (agPedido(tx, env)) return null; } } catch (e) {} return null; }
async function paraAg950(env, P, txt, o, que) { if (!(await f2Troca(env, P, P.st, 'gente'))) return false; try { await cntMais(env, 'b950_para'); } catch (e) {} await f2Log(env, P, 'B950: "' + String(txt).slice(0, 30) + '" ' + que + ', mas a nota do agente das ' + hm2(o.t) + ' manda parar ("' + o.tx.slice(0, 70) + '") → NÃO digitei, agente chamado'); await f2Gente(env, P, 'O CLIENTE RESPONDEU "' + String(txt).slice(0, 60) + '" e a nuvem leria isso como ' + que + ', mas a sua nota das ' + hm2(o.t) + ' manda: "' + o.tx + '". A nuvem NÃO digitou nada e NÃO respondeu. Veja na conversa a que ele disse sim e responda agora. Para a nuvem seguir com a oferta dela: OFERTA <números>, TROCA <contrato> ou DIGITAR'); return true; }
/* link pronto que o agente mandou não mandar: fica na nota, com o motivo, e o agente é chamado */
async function segura950(env, fone, nome, que, link, o) { try { await cntMais(env, 'b950_link'); } catch (e) {} const f = f13(fone); await log(env, 'f2', f.slice(-4) + ' B950: ' + que + ' → o link NÃO saiu, pela nota do agente das ' + hm2(o.t)); let c = null; try { c = await nvConv(env, f); } catch (e) {} const tx = que + ' e o LINK NÃO FOI MANDADO ao cliente, porque a nota do agente das ' + hm2(o.t) + ' manda: "' + o.tx + '". Se for para mandar, mande você: ' + link + '. Se não for, deixe vencer: proposta sem assinatura não se cancela'; if (c && c._id) { try { await nvNota(env, { sid: zrSidDe(c), conv: String(c._id), fone: f, fEnvio: f }, tx); } catch (e) {} try { await chamaClaude(env, Date.now(), f, nome || '', String(c._id), 'NUVEM: ' + tx, ''); } catch (e) {} } return 1; }
"""

T = [
  ["async function f2Gente(env, P, motivo) { const ag = Date.now();", BLOCO + "async function f2Gente(env, P, motivo) { const ag = Date.now();"],
  # escolha na oferta completa
  ["if (ns9) { const qs9 = P.oferta.itens.filter(y => ns9.includes(y.n)); P.oferta.quer = ns9;",
   "if (ns9) { const qs9 = P.oferta.itens.filter(y => ns9.includes(y.n)); { const o950 = await ordem950(env, P.fone, P.conv, +P.oferta.t || +P.tSim || 0, qs9.map(y => y.tipo)); if (o950) return await paraAg950(env, P, txt, o950, 'escolha da oferta (' + ns9.join(' e ') + ')'); } /* B950 */ P.oferta.quer = ns9;"],
  # aceite do empréstimo novo
  ["  if (r === 'aceite') { if (!(await f2Troca(env, P, P.st, 'digitando'))) return false; P.cliT = Date.now(); await io.manda(f2MsgAceite(P.nm), 'F2: aceitou');",
   "  if (r === 'aceite') { { const o950 = await ordem950(env, P.fone, P.conv, +P.tSim || 0, ['margem']); if (o950) return await paraAg950(env, P, txt, o950, 'aceite da simulação de R$ ' + P.lib); } /* B950 */ if (!(await f2Troca(env, P, P.st, 'digitando'))) return false; P.cliT = Date.now(); await io.manda(f2MsgAceite(P.nm), 'F2: aceitou');"],
  # 30 minutos sem resposta
  ["B856 = 0 volta ao de antes */ if (tipo === 'aceite') {", "B856 = 0 volta ao de antes */ if (P && tipo === '30min') { const o950 = await ordem950(env, P.fone, P.conv, +P.tSim || 0, ['margem']); if (o950) { try { await cntMais(env, 'b950_para'); } catch (e) {} await f2Log(env, P, 'B950: 30 min sem resposta, mas a nota do agente das ' + hm2(o950.t) + ' manda parar → NÃO digitei'); await f2Gente(env, P, '30 minutos sem resposta à simulação de R$ ' + P.lib + ': a nuvem ia digitar, mas a sua nota das ' + hm2(o950.t) + ' manda: \"' + o950.tx + '\". NÃO digitei. Siga com o cliente; para a nuvem digitar: DIGITAR'); return; } } /* B950 */ if (tipo === 'aceite') {"],
  # renovação: antes de digitar e antes de mandar o link
  ["if (n >= 2) break; try { await refinApiPasso(env, job); }", "if (n >= 2) break; if (job.estado === 'fila') { const o950 = await ordem950(env, job.fone, '', +job.t || 0, ['refin']); if (o950) { job.estado = 'segurado'; job.seg950 = o950.tx; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('refinjob:' + String(job.cpf).padStart(11, '0'), JSON.stringify(job), Date.now() + 3 * 86400000).run(); try { await cntMais(env, 'b950_para'); } catch (e) {} await log(env, 'f2', String(job.fone).slice(-4) + ' B950: renovação NÃO digitada, pela nota do agente das ' + hm2(o950.t)); n++; continue; } } /* B950 */ try { await refinApiPasso(env, job); }"],
  ["if (job.estado === 'enviado' || (job.estado === 'erro' && !(b && b.ok", "if (job.estado === 'enviado' || job.estado === 'segurado' || (job.estado === 'erro' && !(b && b.ok"],
  ["job.estado = 'link'; job.tLink = Date.now(); await fim();\n  const h = horaBR();", "job.estado = 'link'; job.tLink = Date.now(); await fim(); { const o950 = await ordem950(env, job.fone, '', +job.t || 0, ['refin'], 'link'); if (o950) { job.estado = 'segurado'; job.seg950 = o950.tx; await fim(); await segura950(env, job.fone, job.nome, 'A renovação no ' + refinBancoNm(job) + (job.res.propostas.length ? ' nº ' + job.res.propostas.join(' e ') : '') + ' foi gravada (R$ ' + brl2(job.res.troco) + ')', job.res.link, o950); return { ok: 1, segurado: 1 }; } } /* B950 */\n  const h = horaBR();"],
  # link da troca
  ["if (job.estado === 'link' && D.manda && !job.tEnviou && D.horaOk && D.horaOk()) { let ok9 = true;", "if (job.estado === 'link' && D.manda && !job.tEnviou && D.para950) { let o950 = null; try { o950 = await D.para950(job); } catch (e) {} if (o950) { job.estado = 'link_manual'; job.seg950 = o950.tx; await D.jobPoe(job); n++; try { await D.segura950(job, o950); } catch (e) {} continue; } }   /* B950 */\n    if (job.estado === 'link' && D.manda && !job.tEnviou && D.horaOk && D.horaOk()) { let ok9 = true;"],
  ["  B774_ON = String(env.B774 || '1') !== '0';", "  const seg950 = b950On(env) ? { para950: job => ordem950(env, job.foneP || job.fone, '', +job.segDe || Math.max(+job.t0 || 0, +job.tExtrato || 0), ['port'], 'link'), segura950: (job, o) => { const v = (job.ops || []).filter(x => x && !x.erro && x.link); return segura950(env, job.foneP || job.fone, job.nome, 'A troca foi gravada (' + v.map(x => x.banco + ' ' + (x.propostas || []).join('/')).join(' · ') + ')', v.map(x => x.link).join(' '), o); } } : {};   /* B950 */\n  B774_ON = String(env.B774 || '1') !== '0';"],
  ["return { b775: String(env.B775 || '1') !== '0', b772: String(env.B772 || '1') !== '0',", "return { b775: String(env.B775 || '1') !== '0', b772: String(env.B772 || '1') !== '0', ...seg950,"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'ordem950' not in s, 'o worker já tem a B950 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b950.json' if '--publicar' in sys.argv else 'hunks-b950.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
