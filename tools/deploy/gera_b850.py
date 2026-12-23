#!/usr/bin/env python3
# Gera tools/deploy/publicar/b850.json e aplica em nuvem/worker.js
# B850 — FUNIL DA PORTABILIDADE: UM CARD POR CLIENTE (Stefany 23/12 16:45 "2 sim" · 19:42 "resolva tudo").
# COMO ERA (B832): no Zap o card é da CONVERSA. A nuvem achava a conversa ABERTA do cliente e movia o card dela.
#  - cliente sem conversa aberta: nada acontecia ("sem conversa") — 13 clientes fora do funil em 23/12 19:58;
#  - conversa nova (a antiga foi fechada): a conversa nova ganhava outro card e o antigo ficava parado na fase velha.
# COMO FICA (chave B850; 0 volta ao que era):
#  1. a nuvem guarda o id do card do cliente no funil (kv pf:<telefone>, campo c) e move SEMPRE esse card, com ou sem
#     conversa aberta;
#  2. cliente sem conversa aberta e sem card guardado: o card é criado com a última conversa conhecida da troca (ou só
#     com o nome, se o Zap não aceitar a conversa fechada);
#  3. conversa nova de quem já tem card no funil: a nuvem LIGA o card do funil a ela (a fase aparece no alto da
#     conversa) em vez de criar outro — na volta do funil e também quando a venda ia criar um card novo (nvCard);
#  4. quem já está no funil sem id guardado: a nuvem aprende o id pela conversa aberta, 15 por volta;
#  5. conversa aberta com OUTRO card que também está no funil (duplicado antigo): a nuvem fica com o da conversa aberta e
#     registra o outro no diário para ser arquivado (a nuvem não arquiva card).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B850 FUNIL DA PORTABILIDADE: UM CARD POR CLIENTE (Stefany 23/12 16:45 '2 sim' · 19:42 'resolva tudo'): no Zap o card é da CONVERSA; a B832 movia o card da conversa ABERTA — cliente sem conversa aberta ficava fora do funil (13 em 23/12) e conversa nova deixava o card antigo parado na fase velha. Agora a nuvem guarda o id do card do cliente (kv pf:<telefone>, campo c) e move sempre ESSE card; sem conversa aberta e sem card guardado, cria o card com a última conversa conhecida da troca; conversa nova é LIGADA ao card do funil (a fase aparece no alto da conversa) em vez de ganhar outro. B850 = 0 volta ao que era. */\n"
  "const b850On = env => String((env && env.B850) || '1') !== '0';\n"
  "const cardIdDe850 = j => { try { const c = [j && j._id, j && j.id, j && j.cardId, j && j.card && (j.card._id || j.card.id), j && j.data && (j.data._id || j.data.id), j && j.data && j.data.card && (j.data.card._id || j.data.card.id)]; for (const x of c) if (/^[0-9a-f]{24}$/.test(String(x || ''))) return String(x); } catch (e) {} return ''; };\n"
  "async function zrApiJ850(env, metodo, caminho, corpo) { try { const r = await fetch(ZR + caminho, { method: metodo, headers: { Authorization: 'Bearer ' + env.ZR_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(corpo) }); let t = ''; try { t = await r.text(); } catch (e) {} let j = null; try { j = JSON.parse(t); } catch (e) {} return { ok: r.ok, http: r.status, j, t: String(t).replace(/\\s+/g, ' ').slice(0, 70) }; } catch (e) { return { ok: false, http: 0, j: null, t: String((e && e.message) || e).slice(0, 60) }; } }\n"
  "async function pfLe850(env, fone) { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('pf:' + f13(fone), Date.now()).first(); return r && r.v ? (JSON.parse(r.v) || null) : null; } catch (e) { return null; } }\n"
  "const pfCv850 = c => ({ id: c ? String(c.cardId || (c.card && (c.card._id || c.card.id)) || '') : '', st: c ? String(c.stageId || (c.card && c.card.stageId) || '') : '' });\n"
  "async function pfLiga850(env, cardId, c) { try { if (!/^[0-9a-f]{24}$/.test(String(cardId || '')) || !c || !/^[0-9a-f]{24}$/.test(String(c._id || ''))) return 'sem dados'; const ag = Date.now(); const k = 'pfl850_' + cardId; let ja = ''; try { const r0 = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); ja = String((r0 && r0.v) || ''); } catch (e) {} if (ja === String(c._id)) return 'já estava'; if (ja === 'x' + String(c._id)) return 'não aceitou';\n"
  "  const r = await zrApiJ850(env, 'PUT', '/api/v2/crm/cards/' + cardId, { conversations: [String(c._id)], autoSyncConversation: true }); try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, (r.ok ? '' : 'x') + String(c._id), ag + (r.ok ? 30 * 86400000 : 6 * 3600000)).run(); } catch (e) {}\n"
  "  if (!r.ok) { await log(env, 'pf', 'B850: o Zap não aceitou ligar o card ' + String(cardId).slice(-6) + ' à conversa aberta do cliente (HTTP ' + r.http + ' ' + r.t + ') → o card continua sendo movido; tento de novo em 6 h'); return 'não aceitou'; } try { await nvCardContato(env, cardId, c); } catch (e) {} try { await cntMais(env, 'b850_ligou'); } catch (e) {} return 'ok'; } catch (e) { return 'erro'; } }\n"
  "async function pfMove850(env, fone, key, nome, A, convAnt) { const alvo = PF_ST[key]; if (!alvo) return 'fase desconhecida'; const mv = id => zrApi(env, '/api/v2/crm/cards/' + id + '/move_stage', { targetStageId: alvo }); const c = await nvConv(env, fone); const cv = pfCv850(c); const idOk = x => /^[0-9a-f]{24}$/.test(String(x || ''));\n"
  "  if (idOk(A.c) && c && c._id && idOk(cv.id) && cv.id !== String(A.c) && PF_IDS.includes(cv.st)) { await log(env, 'pf', String(fone).slice(-4) + ' B850: o cliente tem 2 cards no funil — fico com o da conversa aberta (' + cv.id.slice(-6) + '); o antigo (' + String(A.c).slice(-6) + ') precisa ser ARQUIVADO na tela'); try { await cntMais(env, 'b850_dup'); } catch (e) {} A.dup = String(A.c); A.c = cv.id; }   /* duplicado de antes da B850 */\n"
  "  if (idOk(A.c)) { const id = String(A.c); if (cv.id === id && cv.st === alvo) return 'já estava'; const r = await mv(id); if (r === 'ok') { if (c && c._id && !cv.id && !cv.st) await pfLiga850(env, id, c); return 'movido ok'; } if (!/^404\\b/.test(String(r))) return 'movido ' + r; await log(env, 'pf', String(fone).slice(-4) + ' B850: o card guardado (' + id.slice(-6) + ') não existe mais no Zap → procuro ou crio outro'); delete A.c; }\n"
  "  if (c && c._id) { if (idOk(cv.id)) { if (cv.st === alvo) { A.c = cv.id; return 'já estava'; } const r = await mv(cv.id); if (r === 'ok') A.c = cv.id; return 'movido ' + r; } if (cv.st) return 'card sem id';\n"
  "    const rc = await zrApiJ850(env, 'POST', '/api/v2/crm/cards', { stageId: alvo, title: String(nome || fone).slice(0, 60), conversations: [String(c._id)], autoSyncConversation: true }); if (!rc.ok) return 'criado ' + rc.http + ' ' + rc.t; let nid = cardIdDe850(rc.j); let c2 = c; if (!nid) { try { c2 = await nvConv(env, fone); nid = pfCv850(c2).id; } catch (e) {} } if (idOk(nid)) { A.c = nid; try { await nvCardContato(env, nid, c2 || c); } catch (e) {} } return 'criado ok'; }\n"
  "  if (A.semId) return 'card criado antes sem o id (' + new Date(+A.semId - 3 * 3600000).toISOString().slice(5, 16).replace('T', ' ') + '): não dupliquei — conferir na tela';\n"
  "  const cvA = idOk(convAnt) ? String(convAnt) : ''; const tit = String(nome || fone).slice(0, 60); let rc = cvA ? await zrApiJ850(env, 'POST', '/api/v2/crm/cards', { stageId: alvo, title: tit, conversations: [cvA] }) : null; let como = 'com a última conversa da troca'; if (!rc || !rc.ok) { const e1 = rc ? ' (com a conversa fechada o Zap respondeu ' + rc.http + ' ' + rc.t + ')' : ''; rc = await zrApiJ850(env, 'POST', '/api/v2/crm/cards', { stageId: alvo, title: tit }); como = 'só com o nome' + e1; } if (!rc.ok) return 'criado ' + rc.http + ' ' + rc.t;\n"
  "  const nid = cardIdDe850(rc.j); if (idOk(nid)) A.c = nid; else { A.semId = Date.now(); await log(env, 'pf', String(fone).slice(-4) + ' B850: card criado, mas a resposta do Zap não trouxe o id (campos: ' + Object.keys(rc.j || {}).slice(0, 8).join(',') + ') → não crio outro; conferir na tela'); } try { await cntMais(env, 'b850_sem_conversa'); } catch (e) {} await log(env, 'pf', String(fone).slice(-4) + ' B850: cliente SEM conversa aberta → card criado ' + como); return 'criado ok'; }\n"
)

T = [
  # 0) ajudantes
  ["async function pfMove(env, fone, key, nome) { const alvo = PF_ST[key];",
   AJUDA + "async function pfMove(env, fone, key, nome) { const alvo = PF_ST[key];"],
  # 1) a última conversa conhecida de cada cliente (da régua da troca)
  ["const o = (C[f] = C[f] || { ks: [], nm: '', n: 0 }); o.ks.push(k); o.n++; if (R.nm && !o.nm) o.nm = String(R.nm); }",
   "const o = (C[f] = C[f] || { ks: [], nm: '', n: 0 }); o.ks.push(k); o.n++; if (R.nm && !o.nm) o.nm = String(R.nm); if (/^[0-9a-f]{24}$/.test(String(R.conv || '')) && (+R.cria || 0) >= (+o.tc || 0)) { o.conv = String(R.conv); o.tc = +R.cria || 0; } }"],
  ["let n = 0, mov = 0; const resumo = {};",
   "let n = 0, mov = 0, bf850 = 0; const resumo = {};"],
  # 2) quem já está na fase certa: aprende o id do card pela conversa aberta
  ["if (A.s === key) continue; if (+A.e >= 3 && ag - (+A.te || 0) < 30 * 60000) continue; if (mov >= max) continue;",
   "if (A.s === key) { if (b850On(env) && !A.c && !A.semId && bf850 < 15 && ag - (+A.bf || 0) > 6 * 3600000) { bf850++; try { const v8 = pfCv850(await nvConv(env, f)); if (/^[0-9a-f]{24}$/.test(v8.id) && PF_IDS.includes(v8.st)) { A.c = v8.id; try { await cntMais(env, 'b850_guardou'); } catch (e) {} } A.bf = ag; await kvP('pf:' + f, JSON.stringify(A), 40 * 864e5); } catch (e) {} } continue; }   /* B850 */ if (+A.e >= 3 && ag - (+A.te || 0) < 30 * 60000) continue; if (mov >= max) continue;"],
  # 3) mover sempre o card do cliente
  ["try { r = await pfMove(env, f, key, C[f].nm || f); } catch (e) {",
   "try { r = b850On(env) ? await pfMove850(env, f, key, C[f].nm || f, A, C[f].conv) : await pfMove(env, f, key, C[f].nm || f); } catch (e) {"],
  ["const de = A.s; A = { s: key, t: ag, v: key, tv: ag };",
   "const de = A.s; A = Object.assign({ s: key, t: ag, v: key, tv: ag }, A.c ? { c: A.c } : {}, A.semId ? { semId: A.semId } : {}, A.dup ? { dup: A.dup } : {});"],
  # 4) a venda não cria outro card para quem já tem card no funil: liga a conversa nova a ele
  ["if (st) return 'conversa tem card sem id: não dupliquei';",
   "if (st) return 'conversa tem card sem id: não dupliquei';\n"
   "  if (b850On(env) && c && c._id && !PF_IDS.includes(stageId)) { try { const A8 = await pfLe850(env, x.fEnvio || x.fone); if (A8 && A8.c && A8.s && !PF_FINAIS.includes(A8.s)) { const l8 = await pfLiga850(env, String(A8.c), c); if (l8 === 'ok' || l8 === 'já estava') return 'card do funil da portabilidade ligado a esta conversa: não criei outro'; } } catch (e) {} }   /* B850 */"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b850.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
