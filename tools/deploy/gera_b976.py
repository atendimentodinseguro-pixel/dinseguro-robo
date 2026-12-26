# B976 — A FILA DO WHATSAPP WEB NÃO ENTOPE, NÃO PERDE E NÃO REPETE (chat principal, 26/12/2026)
# Caso real de 26/12: robô parado de 03:33 a 09:25. Na volta: (1) a nuvem fez um 2º código das mensagens dos agentes (B949) com o 1º ainda na fila e não
# reconheceu o "saiu" do 1º → 7 clientes receberam a mesma mensagem duas vezes; (2) as mensagens dos agentes ficam na fila 12 h mesmo depois de sair e o robô
# só lê os 20 primeiros, com elas na frente → 15 cobranças (desbloqueio, anuência, retomada) não chegavam ao robô; (3) a fila guarda 50 → as 7 mais antigas
# sumiram (5 de desbloqueio, 1 de assinatura, 1 de pago); (4) quem grava a fila grava a lista inteira que leu antes → pode apagar o que entrou no meio.
#  1. cada mensagem entra na fila sozinha, sem passar por cima das outras (só grava se ninguém mexeu; senão lê de novo); o teto passa de 50 para 200;
#  2. o robô recebe até 8 por vez (avisos da Stefany, depois as dos agentes, no máximo 4, depois as mais antigas) e só recebe mais quando conta que saíram;
#  3. o "saiu" de qualquer cópia vale para o pedido, e as cópias saem da fila;
#  4. o prazo de 25 min para repetir conta de quando o robô PEGOU a mensagem e de quando o computador voltou;
#  5. mensagem do agente que esperou mais de 10 min é conferida antes de sair: link de proposta já assinada, etiqueta 00 K ou cliente que escreveu depois
#     do pedido → não sai, e a nota diz por quê.
# Nenhum texto novo ao cliente. Chaves: B976 = 0 desliga tudo; B976_TETO = 200; B976_VEZ = 8.
# Contadores: b976_dado, b976_copia, b976_velha, b976_perdeu.   Teste: nuvem/teste_b976.mjs
# uso: python3 tools/deploy/gera_b976.py saida.json   (grava também em nuvem/worker.js; para só conferir: git checkout -- nuvem/worker.js)
import json, sys
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8').read(); H = []
def troca(v, n):
    global s
    assert s.count(v) == 1, (s.count(v), v[:140])
    s = s.replace(v, n); H.append([v, n])

# 1) funções novas, antes da ordem da fila (B697)
troca("function waParaRobo697(W, env) { try {",
"""/* B976 (26/12, caso real: robô parado de 03:33 a 09:25; na volta 7 clientes receberam a mesma mensagem duas vezes, 15 cobranças não chegavam ao robô e 7 sumiram da fila). A fila (kv wa_ord) recebe cada mensagem sozinha, sem passar por cima das outras; o robô recebe até B976_VEZ (8) por vez e só recebe mais quando conta que saíram; o "saiu" de qualquer cópia vale. B976 = 0 desliga; B976_TETO = tamanho da fila (200). Contadores: b976_dado, b976_copia, b976_velha, b976_perdeu. */
const b976On = env => String((env && env.B976) || '1') !== '0', teto976 = env => Math.max(50, Math.min(300, +((env || {}).B976_TETO) || 200)), pre976 = fone => 'AVN_AG949_' + String(fone || '').replace(/\\D/g, '').slice(-8) + '_';
/* o código h é uma cópia DESTE pedido do agente? (o código leva a hora em que foi feito: de antes do pedido é de outro) */
const copia976 = (R, h) => { const p = pre976(R && R.fone), x = String(h || ''); if (!x.startsWith(p)) return 0; if (x === String(R.h)) return 1; const t = parseInt(x.slice(p.length).split('_')[0], 36); return t >= (+R.t0 || 0) ? 1 : 0; };
/* põe (poe: só código que ainda não está), tira (tira: x => sim/não) e marca (marca: x => muda o item); só grava se a fila for a mesma que foi lida */
async function waOrd976(env, poe, tira, marca) { for (let i = 0; i < 7; i++) { const ag = Date.now(), r = await env.DB.prepare("SELECT v, exp FROM kv WHERE k = 'wa_ord'").first(); let W = []; try { W = JSON.parse((r && +r.exp > ag && r.v) || '[]'); } catch (e) {} W = (Array.isArray(W) ? W : []).filter(x => x && x.h && ag - (+x.t || 0) < 12 * 3600000 && !(tira && tira(x))); if (marca) W.forEach(marca); for (const x of poe || []) if (x && x.h && !W.some(y => y.h === x.h)) W.push(x); const v = JSON.stringify(W.slice(-teto976(env))); if (r && r.v === v && +r.exp > ag + 12 * 3600000) return 1; const u = i === 6 ? await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('wa_ord', ?1, ?2)").bind(v, ag + 864e5).run() : r ? await env.DB.prepare("UPDATE kv SET v = ?1, exp = ?2 WHERE k = 'wa_ord' AND v = ?3").bind(v, ag + 864e5, r.v).run() : await env.DB.prepare("INSERT OR IGNORE INTO kv (k, v, exp) VALUES ('wa_ord', ?1, ?2)").bind(v, ag + 864e5).run(); if (u && u.meta && +u.meta.changes >= 1) return 1; try { await cntMais(env, 'b976_perdeu'); } catch (e) {} } return 0; }
/* quem lê a lista, põe a mensagem nova (t = ag) e grava: agora grava só a nova */
async function waGrava976(env, W, ag) { if (b976On(env)) return await waOrd976(env, (W || []).filter(x => x && +x.t === +ag)); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('wa_ord', JSON.stringify((W || []).slice(-50)), ag + 864e5).run(); return 1; }
const dado976 = async env => { try { const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'wa_dado' AND exp > ?1").bind(Date.now()).first(), G = JSON.parse((r && r.v) || '{}'); return G && typeof G === 'object' ? G : {}; } catch (e) { return {}; } };
/* o que vai para o robô agora: ele lê só os 20 primeiros, manda uns 3 por minuto e dá por vencida a AVN_ que não sai em 4 min → no máximo 8 na mão dele por vez (4 dos agentes). As que ele já pegou seguem no fim da lista até ele contar o resultado (se a leitura se perdeu, pega na próxima) */
async function daRobo976(env, W) { const ag = Date.now(), G = await dado976(env), L = (W || []).filter(x => x && x.h && !x.ok), tp = x => /^AVN_AG949_/.test(String(x.h)) ? 'ag' : /^AVN_/.test(String(x.h)) ? 'av' : 'cl', velha = (a, b) => (+a.t || 0) - (+b.t || 0), novo = t => L.filter(x => !G[x.h] && tp(x) === t).sort(velha), mao = L.filter(x => G[x.h] && ag - G[x.h] < 10 * 60000), nMao = t => mao.filter(x => tp(x) === t).length, vez = Math.max(2, Math.min(20, +env.B976_VEZ || 8));
  const av = novo('av').slice(0, vez), ag9 = [], cl = [], ja = new Map(), cabeAg = Math.min(4 - nMao('ag'), vez - av.length); for (const x of novo('ag')) { if (ag9.length >= cabeAg) break; if (ag - (+x.t || 0) > 10 * 60000 && (await naoVai976(env, 'wa949:' + String(x.fone).slice(-8), x.h))) continue; ag9.push(x); }
  const cabe = vez - mao.length - av.length - ag9.length; for (const x of novo('cl')) { if (cl.length >= cabe) break; if (ag - (+x.t || 0) > 10 * 60000) { const c = await contou976(env, x); if (c) { ja.set(x.h, c); continue; } } cl.push(x); } if (ja.size) await waOrd976(env, [], null, x => { if (!x.ok && ja.has(x.h)) x.ok = ja.get(x.h); }); const N = av.concat(ag9, cl);
  if (N.length) { const G2 = {}; L.forEach(x => { if (G[x.h]) G2[x.h] = G[x.h]; }); N.forEach(x => { G2[x.h] = ag; }); try { await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('wa_dado', ?1, ?2)").bind(JSON.stringify(G2), ag + 864e5).run(); await cntMais(env, 'b976_dado', N.length); } catch (e) {} }
  return N.concat(L.filter(x => G[x.h]).sort((a, b) => G[b.h] - G[a.h])).slice(0, 20); }
/* o robô já contou esta mensagem na linha do tempo? 1 = saiu · 2 = não saiu · 0 = nada (vale para a fila de antes da B976 e para marca que se perdeu) */
async function contou976(env, x) { try { const r = await env.DB.prepare("SELECT de FROM lt WHERE f8 = ?1 AND t > ?2 AND instr(de, ?3) > 0 LIMIT 1").bind(String(x.fone).slice(-8), (+x.t || 0) - 60000, 'nuvem_' + x.h).first(); return r ? (/NÃO SAIU/.test(String(r.de)) ? 2 : 1) : 0; } catch (e) { return 0; } }
/* o robô conta à linha do tempo cada mensagem que saiu ou não (lt_add): tira da vez dele e confirma as dos agentes */
async function saiu976(env, itens) { try { if (!b976On(env) || !env.DB || !(await d1x1438(env))) return 0; const S = new Map(); for (const x of (Array.isArray(itens) ? itens : [])) { const c = String((x && x.caso) || ''); if (/^nuvem_./.test(c)) S.set(c.slice(6), x.ok ? 1 : 2); } if (!S.size) return 0; await waOrd976(env, [], null, x => { if (!x.ok && S.has(x.h)) x.ok = S.get(x.h); }); const ok = [...S.keys()].filter(h => /^AVN_AG949_/.test(h) && S.get(h) === 1); if (ok.length) await wa949Varre(env, ok, []); return S.size; } catch (e) { return 0; } }
/* mensagem do agente que esperou mais de 10 min: confere antes de sair. 1 = não vai (tira da fila e escreve na conversa por quê) */
async function naoVai976(env, k, h) { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); let R = null; try { R = JSON.parse((r && r.v) || 'null'); } catch (e) {} if (!R || !['fila', 'espera'].includes(R.st) || (h && !copia976(R, h))) return 0; const q = await velha976(env, R); if (!q) return 0; const ag = Date.now(), w = await env.DB.prepare('UPDATE kv SET v = ?2 WHERE k = ?1 AND v = ?3').bind(k, JSON.stringify(Object.assign({}, R, { st: 'nao', tNao: ag, q })), r.v).run(); if (!(w && w.meta && +w.meta.changes === 1)) return 1; await waOrd976(env, [], x => copia976(R, x.h)); await cntMais(env, 'b976_velha'); await log(env, 'f2', String(R.fone).slice(-4) + ' B976: a mensagem que o agente pediu às ' + hm2(+R.t0) + ' NÃO foi pelo WhatsApp Web — ' + q); if (R.conv) { try { await nvNota(env, { conv: R.conv, fone: R.fone }, 'NÃO MANDEI pelo WhatsApp Web a mensagem que o agente pediu às ' + hm2(+R.t0) + ': "' + String(R.tx).replace(/\\s+/g, ' ').slice(0, 160) + '". Motivo: ' + q + '.'); } catch (e) {} } return 1; } catch (e) { return 0; } }
/* ainda pode sair? '' = pode */
async function velha976(env, R) { const f = String(R.fone || ''); if (/https?:\\/\\//.test(R.tx)) { try { const L9 = JSON.parse((await kvGet1438(env, 'd01l_' + f.slice(-8))) || '[]'); if (L9.some(l => l && String(R.tx).includes(l))) return 'a mensagem leva o link de uma proposta que o cliente JÁ ASSINOU'; } catch (e) {} } try { if (String(env.B773 || '1') !== '0' && (await cancel773(env, f))) return 'o cliente está com a etiqueta 00 K (quer cancelar)'; } catch (e) {} try { if (await naoMexe(env, f)) return 'o cliente está na lista NÃO MEXER da Stefany'; } catch (e) {} try { const z = await env.DB.prepare('SELECT tCli FROM zj WHERE fone = ?1').bind(f).first(); if (z && +z.tCli > (+R.t0 || 0)) return 'o cliente escreveu às ' + hm2(+z.tCli) + ', depois do pedido (a janela do Zap está aberta: responda pela conversa)'; } catch (e) {} return ''; }
function waParaRobo697(W, env) { try {""")

# 2) entrega ao robô
troca("if (W9.length) FL9.wa = waParaRobo697(await wa962(env, W9), env).map(x =>", "if (W9.length) FL9.wa = (b976On(env) ? await daRobo976(env, await wa962(env, W9.filter(x => !x.ok))) : waParaRobo697(await wa962(env, W9), env)).map(x =>")
# 3) o robô conta o que saiu (linha do tempo)
troca("return json({ ok: true, n: await ltGrava(env, L) }); }   /* 08/12: linha do tempo — mensagens do WhatsApp Web do robô */",
      "try { await saiu976(env, b && b.itens); } catch (e976) {} /* B976 */ return json({ ok: true, n: await ltGrava(env, L) }); }   /* 08/12: linha do tempo — mensagens do WhatsApp Web do robô */")
# 4) desde quando o robô está ligado sem parar
troca("""try { if (env.DB && await d1x1438(env)) await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('batida_viva', ?1, ?2)")""",
      """try { if (b976On(env) && env.DB && await d1x1438(env)) { const a976 = await env.DB.prepare("SELECT v FROM kv WHERE k = 'batida_viva'").first(); if (ag - (+(a976 && a976.v) || 0) > 3 * 60000) await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('batida_desde', ?1, ?2)").bind(String(ag), ag + 30 * 864e5).run(); } } catch (e976) {} /* B976 */ try { if (env.DB && await d1x1438(env)) await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('batida_viva', ?1, ?2)")""")

# 5) quem põe mensagem na fila
troca("W.push({ h, fone: String(fone), nome: String(nome || ''), texto: String(texto), t: ag }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('wa_ord', JSON.stringify(W.slice(-50)), ag + 864e5).run(); return true;",
      "W.push({ h, fone: String(fone), nome: String(nome || ''), texto: String(texto), t: ag }); await waGrava976(env, W, ag); return true;")
troca("W.push({ h: 'D91X_' + o.id, fone: f9, nome: nm, texto: txX, t: ag }); await kp('wa_ord', JSON.stringify(W.slice(-50)), 864e5);",
      "W.push({ h: 'D91X_' + o.id, fone: f9, nome: nm, texto: txX, t: ag }); await waGrava976(env, W, ag);")
troca("DESB_WA_TX(nm, bn, rep ? 1 : 0), t: ag });   /* B716 */ await kp('wa_ord', JSON.stringify(W.slice(-50)), 864e5);",
      "DESB_WA_TX(nm, bn, rep ? 1 : 0), t: ag });   /* B716 */ await waGrava976(env, W, ag);")
troca("texto: port ? ANU_PORT_TX(nm, nDias) : ANU_WA_TX(nm, bn, nDias), t: ag }); await kp('wa_ord', JSON.stringify(W.slice(-50)), 864e5);",
      "texto: port ? ANU_PORT_TX(nm, nDias) : ANU_WA_TX(nm, bn, nDias), t: ag }); await waGrava976(env, W, ag);")
troca("W.push({ h: 'PAGO_' + id, fone: f9, nome: nm, texto: tx, t: ag }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('wa_ord', JSON.stringify(W.slice(-50)), ag + 864e5).run();",
      "W.push({ h: 'PAGO_' + id, fone: f9, nome: nm, texto: tx, t: ag }); await waGrava976(env, W, ag);")
troca("W.push({ h: 'TED_' + num, fone: f9, nome: nm, texto: tx, t: ag }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('wa_ord', JSON.stringify(W.slice(-50)), ag + 864e5).run();",
      "W.push({ h: 'TED_' + num, fone: f9, nome: nm, texto: tx, t: ag }); await waGrava976(env, W, ag);")
troca("if (n) await kp('wa_ord', JSON.stringify(W.slice(-50)), 864e5); return n; }", "if (n) await waGrava976(env, W, ag); return n; }")
troca("W.push({ h, fone: f9, nome: String(nm || (P && (P.nm || P.nome)) || ''), texto: tx, t: ag }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('wa_ord', JSON.stringify(W.slice(-50)), ag + 864e5).run();",
      "W.push({ h, fone: f9, nome: String(nm || (P && (P.nm || P.nome)) || ''), texto: tx, t: ag }); await waGrava976(env, W, ag);")
troca("(det || '—') + '\\n\\n⏰ ' + hm2(ag), t: ag }); await avWebPoe(env, 'wa_ord', W);", "(det || '—') + '\\n\\n⏰ ' + hm2(ag), t: ag }); if (b976On(env)) await waGrava976(env, W, ag); else await avWebPoe(env, 'wa_ord', W);")
troca("await avWebPoe(env, 'wa_ord', W.filter(nl).concat([{ h, fone: AV_FONE, nome: 'Stefany', texto: X.texto, t: ag }]));",
      "if (b976On(env)) await waOrd976(env, [{ h, fone: AV_FONE, nome: 'Stefany', texto: X.texto, t: ag }], x => !nl(x)); else await avWebPoe(env, 'wa_ord', W.filter(nl).concat([{ h, fone: AV_FONE, nome: 'Stefany', texto: X.texto, t: ag }]));")
troca("const W = (await avWebLe(env, 'wa_ord')).filter(x => x && !sai.includes(String(x.h))); await avWebPoe(env, 'wa_ord', W); return sai.length;",
      "if (b976On(env)) { await waOrd976(env, [], x => sai.includes(String(x.h))); return sai.length; } const W = (await avWebLe(env, 'wa_ord')).filter(x => x && !sai.includes(String(x.h))); await avWebPoe(env, 'wa_ord', W); return sai.length;")

# 6) mensagens dos agentes (B949)
troca("async function waPoe949(env, R, ag) { const W =",
      "async function waPoe949(env, R, ag) { if (b976On(env)) return await waOrd976(env, [{ h: R.h, fone: R.fone, nome: R.nome, texto: waRodape712('AGWA_', saud949(R.tx), env), t: ag }], x => copia976(R, x.h) && x.h !== R.h);   /* B976: o código novo tira os antigos */ const W =")
troca("""OR v LIKE '%\\"st\\":\\"espera\\"%') LIMIT 20").bind(ag).all()""", """OR v LIKE '%\\"st\\":\\"espera\\"%') LIMIT 80").bind(ag).all()""")
troca("vivo = ag - (Number(rb && rb.v) || 0) < 3 * 60000; let n = 0;\n  for (const x of L) { let R = null;",
      "vivo = ag - (Number(rb && rb.v) || 0) < 3 * 60000; let n = 0, G976 = null, desde976 = 0; if (b976On(env)) { G976 = await dado976(env); try { const d976 = await env.DB.prepare(\"SELECT v FROM kv WHERE k = 'batida_desde'\").first(); desde976 = +(d976 && d976.v) || 0; } catch (e) {} }   /* B976 */\n  for (const x of L) { let R = null;")
troca("if (R.st === 'fila' && oks.has(R.h)) { if (!(await muda(Object.assign({}, R, { st: 'ok', tOk: ag })))) continue; n++;",
      "const cop976 = G976 && R.st === 'fila' && !oks.has(R.h) && [...oks].some(h => copia976(R, h)); if (R.st === 'fila' && (oks.has(R.h) || cop976)) { if (!(await muda(Object.assign({}, R, { st: 'ok', tOk: ag })))) continue; n++; if (G976) { try { await waOrd976(env, [], y => copia976(R, y.h)); if (cop976) await cntMais(env, 'b976_copia'); } catch (e) {} }   /* B976: o \"saiu\" de qualquer cópia vale e tira as outras da fila */")
troca("if (falhou && !R.tEr) { await muda(Object.assign({}, R, { tEr: ag })); continue; }",
      "if (falhou && !R.tEr) { await muda(Object.assign({}, R, { tEr: ag })); if (G976) { try { await waOrd976(env, [], y => y.h === R.h); } catch (e) {} } continue; }")
troca("if (R.st === 'espera' || (R.tEr && ag - R.tEr >= espera) || (!R.tEr && ag - (+R.tf || 0) > 25 * 60000)) {",
      "if (R.st === 'espera' || (R.tEr && ag - R.tEr >= espera) || (!R.tEr && (G976 ? !!G976[R.h] && ag - Math.max(+R.tf || 0, desde976, +G976[R.h] || 0) > 25 * 60000 : ag - (+R.tf || 0) > 25 * 60000))) { if (G976 && ag - (+R.t0 || 0) > 10 * 60000 && (await naoVai976(env, x.k, ''))) { n++; continue; }   /* B976: esperou mais de 10 min → confere de novo antes de sair */")
# 7) o aviso "WhatsApp Web do robô parado" conta só o que ainda não saiu
troca("nC = JSON.parse((rw && rw.v) || '[]').filter(x => x && !/^AVN_/.test(String(x.h || ''))", "nC = JSON.parse((rw && rw.v) || '[]').filter(x => x && !x.ok && !/^AVN_/.test(String(x.h || ''))")
json.dump(H, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False); open(P, 'w', encoding='utf-8').write(s); print('trechos', len(H), 'tamanho', len(s))
