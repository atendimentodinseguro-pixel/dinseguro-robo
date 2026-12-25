#!/usr/bin/env python3
# Gera o arquivo de trechos da B923 e aplica em nuvem/worker.js
# B923 (plantão do engenheiro 25/12, rodada das 08:53; falha 4133 e notas "ENGENHEIRO:" do agente no mesmo caso):
#   Caso (dados só no D1 e na conversa): o cliente aceitou um empréstimo novo, mandou o extrato e o extrato mostrou
#   margem de R$ 0,03 (a parcela inteira já era de um contrato que a consulta do FullConsig NÃO traz).
#   (1) O agente corrigiu a oferta ("...não vai sair: pode desconsiderar aquele link. O caminho agora é tentar a troca...
#       Posso consultar?") e a B829 acusou "DESACONSELHOU o cliente (mandou desconsiderar a proposta)" e chamou o agente
#       de volta para "retomar a venda". Alarme falso: a proposta não cabe na margem do extrato.
#       Agora: "pode desconsiderar o link/a proposta" e "não abra o link" NÃO contam quando o extrato que a própria nuvem
#       leu (até 36 h) mostra margem disponível MENOR que a parcela da proposta do pedido (mesmo benefício, pedido com
#       proposta ou link). Outra fala contra a venda na mesma mensagem continua acusando. Chave B923_FP; contador
#       b923_extrato; 1 linha no log:fire por mensagem.
#   (2) O cliente aceitou consultar a troca desse contrato e o agente escreveu PEDIDO À NUVEM: TROCA <contrato>. O contrato
#       não está na consulta do FullConsig (só no extrato): a nuvem não simulou nada dele e devolveu ao agente, como
#       motivo, as recusas dos bancos para o OUTRO contrato do cliente ("3 pagas, parcela abaixo de R$ 50"). O agente
#       entendeu que a nuvem simulou o contrato errado.
#       Agora: contrato pedido que não está na consulta fica marcado no job (foraFicha), o registro e o chamado do agente
#       dizem a verdade ("o contrato … NÃO aparece na consulta do FullConsig… a nuvem não simulou nem digitou; nenhum banco
#       recusou ESTE contrato; repetir o pedido não muda") e as recusas de outros contratos não entram como motivo.
#       Chave B923. Nada muda em quem recebe mensagem: o agente já era chamado nesse ponto (B550), só o texto dele muda.
#   Nenhum texto a cliente. Nada é digitado a mais nem a menos.
import json, pathlib, sys
NUM = '923'
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

# --- (2) troca de contrato fora da consulta ---
A1 = "soSim: String(env.PORT_SO_SIM || '1') !== '0', "
N1 = A1 + "b923: String(env.B923 || '1') !== '0', "

A2 = "  if (!R.ok) { job.estado = 'erro'; job.erro = R.motivo || 'sem oferta'; return job; }"
N2 = (
"  if (D.b923 !== false && Array.isArray(job.so) && job.so.length && R._f && Array.isArray(R._f.contratos)) { const na923 = new Set(R._f.contratos.map(c => portCtK(c.contrato))); const cip923 = (R.avisos || []).filter(a => /B597/.test(String(a))).join(' '); const ff923 = job.so.map(String).filter(c => portCtK(c) && !na923.has(portCtK(c)) && !cip923.includes(c)); if (ff923.length) { job.foraFicha = ff923.slice(0, 26); job.nFicha = R._f.contratos.length; try { await D.log('PORT …' + String(job.cpf).slice(-4) + ': B923 contrato(s) pedido(s) ' + ff923.join(', ') + ' fora da consulta do FullConsig (ela traz ' + job.nFicha + ' contrato(s)) → a nuvem não simula nem digita esse(s); recusa de banco que aparecer é de OUTRO contrato'); } catch (e) {} } else if (job.foraFicha) { delete job.foraFicha; delete job.nFicha; } }   /* B923 (plantão do engenheiro 25/12): o agente pediu TROCA de um contrato que só existe no extrato do cliente (a consulta do FullConsig não traz); a nuvem não simulava nada dele e devolvia como motivo as recusas dos bancos para o OUTRO contrato do cliente. Agora o contrato pedido que não está na consulta (e não saiu por CIP, B597) fica marcado no job e o registro e o chamado do agente dizem isso. B923 = 0 volta ao que era */\n"
"  if (!R.ok) { job.estado = 'erro'; job.erro = Array.isArray(job.foraFicha) && job.foraFicha.length && Array.isArray(job.so) && job.foraFicha.length === job.so.length ? 'sem oferta: contrato(s) pedido(s) (' + job.foraFicha.join(', ') + ') fora da consulta do FullConsig deste cliente — a nuvem não simulou (B923)' : (R.motivo || 'sem oferta'); return job; }"
)

A3 = "|| 'nenhum banco devolveu oferta' }));"
N3 = "|| ((job.foraFicha || []).includes(c) ? 'o contrato não aparece na consulta do FullConsig deste cliente — a nuvem não simulou este contrato (B923)' : 'nenhum banco devolveu oferta') }));"

A4 = "const mot = [...new Set((job.recusas || []).map(r => r.banco + ': ' + r.motivo))].slice(0, 4).join(' · ');"
N4 = (
"const ff923 = String(env.B923 || '1') !== '0' && Array.isArray(job.foraFicha) && job.foraFicha.length ? job.foraFicha.map(String) : []; const so923 = (Array.isArray(job.so) ? job.so : []).map(String); const mot = [[...new Set((ff923.length ? (job.recusas || []).filter(r => so923.includes(String(r.contrato))) : (job.recusas || [])).map(r => r.banco + ': ' + r.motivo))].slice(0, 4).join(' · '), ff923.length ? 'contrato ' + ff923.join(', ') + ': fora da consulta do FullConsig (a nuvem não simulou)' : ''].filter(Boolean).join(' · ');   /* B923: recusa de OUTRO contrato não entra como motivo do contrato pedido */ "
"const tx923 = ff923.length && ff923.length === so923.length ? ('TROCA NÃO SAIU — CONTRATO FORA DA CONSULTA: o contrato ' + ff923.join(', ') + ' do pedido de troca NÃO aparece na consulta do FullConsig deste cliente (ela traz ' + (+job.nFicha || 0) + ' contrato(s)). A nuvem não simulou nem digitou, e nenhum banco recusou ESTE contrato. Repetir o pedido TROCA não muda. Avise o cliente AGORA (não deixe ele esperando o link). Digitar esta troca só pela tela: pendência para a Stefany.').slice(0, 398) : '';"
)

A5 = "conv, 'TROCA PROMETIDA NÃO SAIU: o cliente aceitou a troca (portabilidade) '"
N5 = "conv, tx923 || 'TROCA PROMETIDA NÃO SAIU: o cliente aceitou a troca (portabilidade) '"

# --- (1) alarme falso da B829 ---
A6 = "  if (!hits.length) return 0; const M = (await b829Le(env, fone)) || {};"
N6 = (
"  if (String(env.B923_FP || '1') !== '0' && hits.some(h => !h.nota && B923_TP.test(h.tipo))) { try { const P923 = await f2Pega(env, String(fone)); const v923 = P923 ? (P923.parcReal != null && P923.parcReal !== '' ? P923.parcReal : P923.parc) : 0; const pc923 = typeof v923 === 'number' ? v923 : numL2(v923); const E923 = P923 && pc923 > 0 && (P923.proposta || P923.link) ? await extCache807(env, P923) : null; const nb923 = x => String(x || '').replace(/\\D/g, '').replace(/^0+/, '');\n"
"      if (E923 && E923.ok && !E923.velho && E923.disp != null && isFinite(+E923.disp) && +E923.disp + 0.005 < pc923 && (!nb923(E923.nb) || !nb923(P923.nb) || nb923(E923.nb) === nb923(P923.nb))) { const fx923 = hits.filter(h => !h.nota && B923_TP.test(h.tipo)); for (let i = hits.length - 1; i >= 0; i--) if (!hits[i].nota && B923_TP.test(hits[i].tipo)) hits.splice(i, 1); const k923 = 'b923fp_' + f13(fone), t923 = Math.max(...fx923.map(h => +h.t || 0)); const j923 = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k923, ag).first();\n"
"        if (!j923 || +j923.v < t923) { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k923, String(t923), ag + 2 * 3600000).run(); try { await cntMais(env, 'b923_extrato'); } catch (e) {} await log(env, 'fire', String(fone).slice(-4) + ' B829: \"' + fx923[0].fr + '\" NÃO é desaconselhar — o extrato lido pela nuvem mostra margem de R$ ' + brl2(+E923.disp) + ', menor que a parcela de R$ ' + brl2(pc923) + ' da proposta: o agente corrigiu uma oferta que não cabe (B923)'); } } } catch (e923) {} }   /* B923 (plantão do engenheiro 25/12, falha 4133): o agente disse 'pode desconsiderar aquele link' porque o extrato do cliente mostrou que a margem da proposta não existe, e na mesma mensagem ofereceu a troca — a B829 acusava 'desaconselhou'. Só as duas falas do link, só com o extrato lido pela nuvem mostrando margem menor que a parcela da proposta do pedido. B923_FP = 0 desliga */\n"
) + A6

A7 = "const b829Hm = t => new Date((+t || 0) - 3 * 3600000).toISOString().slice(11, 16);"
N7 = "const B923_TP = /^mandou (desconsiderar a proposta|não abrir o link)$/;\n" + A7

T = [[A1, N1], [A2, N2], [A3, N3], [A4, N4], [A5, N5], [A6, N6], [A7, N7]]
if NUM != '923':
    T = [[a, b.replace('923', NUM)] for a, b in T]
s = W.read_text(encoding='utf-8')
assert ('B' + NUM) not in s and ('b' + NUM) not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / (('tools/deploy/publicar/b%s.json' % NUM) if '--publicar' in sys.argv else ('tools/deploy/hunks-b%s.json' % NUM))
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
