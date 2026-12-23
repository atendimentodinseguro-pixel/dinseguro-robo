#!/usr/bin/env python3
# Gera tools/deploy/publicar/b816.json e aplica em nuvem/worker.js
# B816 (Stefany 23/12 08:53 "gente que assinou e tá sem o documento… não pode ficar as propostas sem documentação", 08:55 "no quali e c6",
#       e 09:23, com o aviso "não achei foto nem PDF do cliente nas últimas 12 h da conversa" de um pedido em que o agente tinha dito quais eram os arquivos).
# Achados de 23/12 na fila de documentos (12 pedidos):
#   1. Para achar o documento, a nuvem lia só a 1ª página da conversa do Zap (as 10 últimas mensagens) e só as últimas 12 h.
#      Documento mandado na véspera, ou seguido de mais de 10 mensagens (notas contam), dava "não achei" — mesmo com os
#      arquivos escolhidos pelo agente. 6 dos 12 pedidos estavam parados assim (o mais antigo desde 21/12).
#   2. Pedido parado em "não achei" nunca era relido: só virava aviso repetido.
#   3. Pedido com CPF no texto e "nas propostas …" (plural): o CPF virou o número da proposta e o pedido nunca andou.
#   4. "na proposta A e também nas B e C": só a A entrava na fila. No C6, as outras propostas do mesmo cliente que a
#      esteira mostra pedindo documento também ficavam de fora.
#   5. "conferir … se o RG anexado entrou" caía na fila de ANEXAR (por causa da palavra "anexado") e virava aviso de
#      "o robô não conseguiu anexar". E "ROBO: conferir no C6" esperava 22 min por um robô que não tem essa rotina.
# Agora:
#   - a nuvem lê as páginas anteriores da conversa até cobrir a janela (12 h do pedido do agente, 48 h do automático);
#   - com arquivos escolhidos pelo agente, volta até a hora deles (até 10 dias) e nas conversas anteriores do contato,
#     e só anexa os escolhidos (faltou algum → erro claro, não anexa outro no lugar);
#   - pedido parado em "não achei" é relido sozinho de 10 em 10 min (até 8 vezes) e, achando, vira ordem ao robô;
#   - CPF no texto não vira número de proposta; "propostas" no plural vale;
#   - o documento vai para todas as propostas citadas e, no C6, para as do mesmo cliente que a esteira mostra pedindo
#     documento na atividade de formalização (portabilidade em AGUARDA REFIN fica de fora: anda junto com o refin dela);
#   - "conferir…" não entra na fila de anexar; "ROBO: conferir no C6 <números>" a nuvem responde na hora com a esteira.
# Chave B816 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

FN = r'''/* B816 (Stefany 23/12 08:53 'gente que assinou e tá sem o documento… não pode ficar as propostas sem documentação' e 09:23, aviso 'não achei foto nem PDF do cliente nas últimas 12 h' de um pedido com os arquivos escolhidos pelo agente): a nuvem lia só a 1ª página da conversa do Zap (10 mensagens) e só as últimas 12 h. Agora lê as páginas anteriores até cobrir a janela; com arquivos escolhidos volta até a hora deles (até 10 dias) e nas conversas anteriores, e só anexa os escolhidos; pedido parado em 'não achei' é relido sozinho; CPF não vira número de proposta; o documento vai para todas as propostas citadas e, no C6, para as do mesmo cliente que a esteira mostra pedindo documento; 'conferir' não é pedido de anexar e 'conferir no C6' a nuvem responde com a esteira. B816 = 0 volta ao de antes */
const doc816On = env => String((env && env.B816) || '1') !== '0';
const docEsc816 = it => ((it && Array.isArray(it.escolha)) ? it.escolha : []).map(x => String(x)).filter(x => /^[0-9a-f]{24}$/.test(x));
const docEscT816 = (E, ag) => { const ts = E.map(x => parseInt(x.slice(0, 8), 16) * 1000).filter(t => t > ag - 240 * 3600000 && t < ag + 3600000); return ts.length ? Math.min(...ts) : 0; };
async function docPag816(env, conv, g, ate, maxPg, E) { const all = [...((g && g.j && g.j.messages) || [])]; let ms = all, cur = g && g.j && g.j.nextCursor, pg = 0; const achou = () => E.length > 0 && E.every(id => all.some(m => m && String(m._id || m.id || '') === id)); while (cur && ms.length && pg < maxPg && !achou() && Math.min(...ms.map(m => Date.parse(m && m.createdAt) || Infinity)) > ate) { const r = await zrGet(env, '/api/v2/conversations/' + conv + '/messages?cursor=' + encodeURIComponent(cur)); if (!r || r.http !== 200 || !r.j) break; ms = r.j.messages || []; all.push(...ms); cur = r.j.nextCursor; pg++; } return all; }
const C6_PEDE816 = /ENVIO DOC|PENDENTE DOC|DOCUMENTOS? PEND|DOC E SELFIE/i;
const c6Dica816 = x => { const f = String((x && x.f) || ''), a = String((x && x.a) || ''), s = String((x && x.s) || ''); return /CANCEL/i.test(f + ' ' + a + ' ' + s) ? ' → cancelada' : C6_PEDE816.test(f) || /DOCUMENTOS? PEND/i.test(a) ? ' → falta o DOCUMENTO' + (/SELFIE/i.test(f) ? ' e a SELFIE' : '') : /SELFIE/i.test(f) ? ' → falta a SELFIE do cliente no link' : /N[ÃA]O INICIADO/i.test(f) ? ' → o cliente ainda não abriu o link' : /CONCLU/i.test(f) ? ' → formalização concluída' : ''; };
const docTx816 = (env, tx) => doc816On(env) ? String(tx || '').replace(/\bCPF\b\D{0,12}\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/gi, ' ').replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, ' ').replace(/\bpropostas\b/gi, 'proposta') : tx;
const DOC_CONF816 = /^\s*(confer|verifi|consult|olh[ae]|ver\b|chec)/i;
async function docExtras816(env, o, d) { const out = []; try { const t = String(docTx816(env, o.tx) || '').replace(/\b[0-9a-f]{24}\b/gi, ' '); const lista = d.banco === 'Quali' ? (t.match(/QUA\d{6,}/gi) || []).map(x => x.toUpperCase()) : d.banco === 'C6' ? (t.match(/\b9\d{8}\b/g) || []) : []; for (const x of lista) if (x !== String(d.num) && !out.includes(x)) out.push(x); if (d.banco === 'C6') { const E = await c6Le(env); const eu = E && E.p && E.p[String(d.num)]; if (E && E.p && Date.now() - (+E.tl || +E.t || 0) < 60 * 60000) { const acao = x => /FORM\W*DIG|DOC/i.test(String((x && x.a) || '')); if (eu && eu.c) for (const k of Object.keys(E.p)) { const x = E.p[k]; if (k === String(d.num) || !x || x.c !== eu.c || out.includes(k)) continue; if (C6_PEDE816.test(String(x.f || '')) && acao(x)) out.push(k); } for (let i = out.length - 1; i >= 0; i--) { const x = E.p[out[i]]; if (x && !acao(x)) out.splice(i, 1); } } } } catch (e) {} return out.slice(0, 6); }
'''

T = [
 # 1. funções novas + a janela passa a alcançar os arquivos escolhidos pelo agente
 ["async function docArqs(env, it, hh, desde) { const ag = Date.now(); const H = Math.max(1, Math.min(72, +hh || +env.DOC_ROBO_H || 12)); const L = [];",
  FN + "async function docArqs(env, it, hh, desde) { const ag = Date.now(); const H0816 = Math.max(1, Math.min(72, +hh || +env.DOC_ROBO_H || 12)); const E816 = doc816On(env) ? docEsc816(it) : []; const tE816 = E816.length ? docEscT816(E816, ag) : 0; const H = tE816 ? Math.max(H0816, Math.ceil((ag - tE816) / 3600000) + 1) : H0816; const L = [];   /* B816: com arquivos escolhidos, a janela volta até a hora deles */"],
 # 2. conversa do Zap: lê as páginas anteriores
 ["for (const m of (g.j.messages || [])) { if (!m || m.isRemoved || m.autor !== 'usuario') continue; const t = Date.parse(m.createdAt) || 0; if (ag - t > H * 3600000) continue;",
  "const M816 = doc816On(env) ? await docPag816(env, conv, g, Math.max(ag - H * 3600000, +desde > 0 ? +desde - 3600000 : 0), E816.length ? Math.max(1, Math.min(40, +env.DOC_PAG_ESC || 25)) : Math.max(0, Math.min(20, +env.DOC_PAG || (it.auto ? 5 : 8))), E816) : (g.j.messages || []);   /* B816: o Zap devolve 10 mensagens por página */ for (const m of M816) { if (!m || m.isRemoved || m.autor !== 'usuario') continue; const t = Date.parse(m.createdAt) || 0; if (ag - t > H * 3600000) continue;"],
 # 3. conversas anteriores: também quando falta algum arquivo escolhido, com páginas e com o id da mensagem
 ["if (!L.length && it.canal !== 'Botmaker' && !(+desde > 0) && String(env.DOC_CONV_ANT || '1') !== '0') {",
  "if ((!L.length || (E816.length && !E816.every(id => L.some(x => x.id === id)))) && it.canal !== 'Botmaker' && !(+desde > 0) && String(env.DOC_CONV_ANT || '1') !== '0') {"],
 ["const g9 = await zrGet(env, '/api/v2/conversations/' + c9 + '/messages'); for (const m of ((g9 && g9.j && g9.j.messages) || [])) {",
  "const g9 = await zrGet(env, '/api/v2/conversations/' + c9 + '/messages'); const M9816 = doc816On(env) && g9 && g9.http === 200 && g9.j ? await docPag816(env, c9, g9, tE816 ? tE816 - 3600000 : ag - 10 * 864e5, E816.length ? 8 : 3, E816) : ((g9 && g9.j && g9.j.messages) || []); for (const m of M9816) {"],
 ["L.push({ t, u: url, mime, c: 'zr', ant: c9 }); } if (L.length) break; }",
  "L.push({ t, u: url, mime, c: 'zr', ant: c9, id: String(m._id || m.id || '') }); } if (L.length && !(E816.length && !E816.every(id => L.some(x => x.id === id)))) break; }"],
 # 4. só anexa os arquivos escolhidos; faltou algum → erro claro
 ["if (E.length) return { arqs: E.slice(0, 2).map(x => ({ u: x.u, mime: x.mime, c: x.c })), escolhidos: 1 }; }",
  "if (E.length && !(E816.length && E.length < Math.min(2, E816.length))) return { arqs: E.slice(0, 2).map(x => ({ u: x.u, mime: x.mime, c: x.c })), escolhidos: 1 }; if (E816.length) return { erro: 'dos ' + E816.length + ' arquivo(s) que o agente escolheu achei ' + E.length + ' na conversa (B816)', vazio: 1 }; }   /* B816: não anexa outro arquivo no lugar do escolhido */"],
 # 5. pedido parado em "não achei" é relido sozinho
 ["const RB = Math.max(3, Math.min(30, +env.DOC_ROBO_MIN || 8)) * 60000; const fica = []; let n = 0; let mud = false;",
  "const RB = Math.max(3, Math.min(30, +env.DOC_ROBO_MIN || 8)) * 60000; const fica = []; let n = 0; let mud = false; let r816 = 0;"],
 ["      if (forte && it.rb === 3 && !(+it.tF > 0)) { it.tF = ag; mud = true; }",
  "      if (doc816On(env) && it.rb === 3 && !(Array.isArray(it.arqs) && it.arqs.length) && docRoboOn(env, it) && /n[ãa]o achei foto nem PDF|n[ãa]o consegui ler a conversa|que o agente escolheu/i.test(String(it.rbD || '')) && (+it.b816n || 0) < 8 && ag - (+it.b816t || 0) >= 10 * 60000 && r816 < 2) { r816++; it.b816t = ag; it.b816n = (+it.b816n || 0) + 1; mud = true; let A816 = null; try { A816 = await docArqs(env, it); } catch (e816) { A816 = null; } if (A816 && Array.isArray(A816.arqs) && A816.arqs.length) { it.arqs = A816.arqs; it.rb = 1; it.t = ag; it.oid = it.num + '_' + ag.toString(36); delete it.rbD; delete it.tF; it.n = 0; it.tAv = 0; it.ens = docC6Ens(env, it) && String(env.DOC_ROBO_C6 || 'ensaio') !== '0' && !(await docC6Real(env)) ? 1 : 0; fica.push(it); try { await cntMais(env, 'b816_resgate'); } catch (e816) {} await log(env, 'aviso', 'documento ' + (it.banco || '') + ' ' + it.num + ': B816 — reli a conversa inteira e ACHEI ' + A816.arqs.length + ' arquivo(s) → ORDEM AO ROBÔ para anexar (o pedido estava parado em \"não achei\")'); continue; } if (A816 && A816.erro) it.rbD = String(A816.erro).slice(0, 120); }   /* B816: relê sozinho, de 10 em 10 min, até 8 vezes; 2 pedidos por volta */\n      if (forte && it.rb === 3 && !(+it.tF > 0)) { it.tF = ag; mud = true; }"],
 # 6. entrada do pedido: "conferir" não é anexar; CPF não é proposta; todas as propostas citadas (e as do cliente no C6)
 ["async function docAviso(env, o) { try { if (String(env.DOC_AVISO || '1') === '0' || !env.DB || !(await d1x1438(env))) return false;",
  "async function docAviso(env, o) { try { if (String(env.DOC_AVISO || '1') === '0' || !env.DB || !(await d1x1438(env))) return false; if (doc816On(env) && DOC_CONF816.test(String((o && o.tx) || ''))) return false;   /* B816: 'conferir… se o RG anexado entrou' não é pedido de anexar */"],
 ["const ag = Date.now(); const d = docNum(o.tx); const id = String(d.num || o.ref || '').slice(0, 40); if (!id) return false;",
  "const ag = Date.now(); const d = docNum(docTx816(env, o.tx)); const id = String(d.num || o.ref || '').slice(0, 40); if (!id) return false;   /* B816: CPF não é número de proposta */"],
 ["    await docPoe(env, L);\n    await docVarre(env); return rb ? (it.rep ? 'rep' : 'rb') : true; } catch (e) { return false; } }",
  "    await docPoe(env, L);\n    if (doc816On(env) && !o.m816 && d.num) { try { const ex816 = await docExtras816(env, o, d); const esc816 = (String(o.tx || '').match(/\\b[0-9a-f]{24}\\b/g) || []).filter(x => x !== String(o.conv || '') && x !== String(it.conv || '')).slice(0, 4); const temArq816 = Array.isArray(it.arqs) && it.arqs.length && it.rb === 1; for (const nx of ex816) await docAviso(env, { canal: o.canal, ref: o.ref, conv: o.conv, nome: o.nome, m816: 1, arqs: temArq816 ? it.arqs : undefined, tx: 'anexar no ' + (d.banco === 'Quali' ? 'Quali' : 'C6 Autorizador (DOC IDENTIFICACAO, frente e verso, e clicar em Aprova)') + ' o documento na proposta ' + nx + (esc816.length ? ' — arquivos ' + esc816.join(' ') : '') }); if (ex816.length) { try { await cntMais(env, 'b816_extras', ex816.length); } catch (e816) {} await log(env, 'aviso', 'documento ' + (d.banco || '') + ' ' + d.num + ': B816 — o mesmo documento vai também para ' + ex816.join(', ') + (d.banco === 'C6' ? ' (citadas no pedido ou do mesmo cliente pedindo documento na esteira)' : ' (citadas no pedido)')); } } catch (e816) {} }\n    await docVarre(env); return rb ? (it.rep ? 'rep' : 'rb') : true; } catch (e) { return false; } }"],
 # 7. "ROBO: conferir no C6 <números>": a nuvem responde na hora com a esteira
 ["if ((mm = cmd.match(/^ROB[OÔ]\\b\\s*:?\\s*(.*)/i))) { if (DOC_RE.test(String(mm[1] || '')) && String(env.DOC_AVISO || '1') !== '0') {",
  "if ((mm = cmd.match(/^ROB[OÔ]\\b\\s*:?\\s*(.*)/i))) { if (doc816On(env) && DOC_CONF816.test(String(mm[1] || '')) && /\\bC6\\b/i.test(String(mm[1] || ''))) { try { const ns816 = [...new Set(String(mm[1]).match(/\\b9\\d{8}\\b/g) || [])].slice(0, 8); const E816 = ns816.length ? await c6Le(env) : null; const t816 = E816 ? (+E816.tl || +E816.t || 0) : 0; if (E816 && E816.p && Date.now() - t816 < 45 * 60000) { const li816 = ns816.map(n9 => n9 + ': ' + (E816.p[n9] ? c6Txt(E816.p[n9]) + c6Dica816(E816.p[n9]) : 'não aparece na esteira do C6')); await nvNota(env, { conv, fone, fEnvio: (P && P.fEnvio) || fone, sid: P && P.sid }, 'NUVEM: C6 AGORA (esteira lida às ' + hm2(t816) + ', B816) — ' + li816.join(' | ') + '. Falta DOCUMENTO e o cliente já mandou → registre o pedido de anexar com os arquivos (ROBO: anexar no C6 o documento na proposta <nº> — arquivos <id da frente> <id do verso>). Falta SELFIE ou o cliente não abriu o link → é com o cliente (link + passo a passo).'); try { await cntMais(env, 'b816_confere'); } catch (e816) {} await log(env, 'f2', f4 + ' PEDIDO DO AGENTE: conferir no C6 → a nuvem respondeu na hora com a esteira (' + ns816.length + ' proposta(s), B816)'); return 1; } } catch (e816) {} }   /* B816 */ if (DOC_RE.test(String(mm[1] || '')) && String(env.DOC_AVISO || '1') !== '0') {"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'doc816On' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b816.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
