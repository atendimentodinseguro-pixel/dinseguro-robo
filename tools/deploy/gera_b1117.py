#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1117.json (ou publicar/b1117.json com --publicar) e aplica em nuvem/worker.js
# B1117 — SEIS ETIQUETAS DE "JÁ RECEBEU" COM UMA TRAVA ÚNICA CONTRA MENSAGEM REPETIDA
#
# De onde veio: Stefany 28/12/2026 08:01 ("para o cliente não ficar recebendo mensagem repetida, umas mensagens que são clássicas, padronizadas,
# deixar uma tag… e para a nuvem não mandar de novo") e 08:14 ("as etiquetas com trava, beleza").
#
# O que se viu na linha do tempo do WhatsApp Web (09 a 28/12): 8 pedidos de desbloqueio saíram duas vezes no mesmo dia para o mesmo cliente, e em 6
# deles a primeira foi do atendente e a segunda foi o lembrete automático, horas depois. Cada rotina só conferia o que ela mesma tinha mandado.
#
# O que faz:
#  (a) um registro por telefone (tabela jarec) de seis mensagens padrão: desbloqueio, bloqueio do banco, aviso dos 90 dias, pagamento, pós-venda e
#      depoimento. Entra o que a nuvem manda pelo Zap, o que o robô manda pelo WhatsApp Web e o que o atendente manda (lido na conversa). Conferido em
#      2.403 mensagens reais do WhatsApp Web: nenhuma cobrança de assinatura, anuência ou régua da portabilidade caiu nos seis tipos por engano;
#  (b) uma trava só, antes do Zap e antes da fila do WhatsApp Web. Vale para as mensagens AUTOMÁTICAS da nuvem; a do atendente nunca é barrada, mas
#      conta como recebida. Desbloqueio: uma por dia, somando os canais. Aprovado com a mesma data e o mesmo valor: não repete. Contagem dos 90 dias:
#      não repete a do dia. Pagamento: uma por proposta. Avaliação e depoimento: uma vez em 30 dias;
#  (c) cliente que escreveu depois da mensagem, há menos de 30 min, está pedindo de novo: o desbloqueio e o aviso dos 90 dias podem sair;
#  (d) mensagem que não saiu não conta. Lembrete que ficou na fila do WhatsApp Web sai da fila se o cliente recebeu a mesma coisa antes por outro canal;
#  (e) a etiqueta "Já recebeu - …" entra na conversa em até um minuto e sai sozinha quando vence (10, 15 ou 30 dias).
# Os textos ao cliente não mudam. Chave B1117 = 0 volta ao que era. Contadores b1117_<tipo>, b1117_trava, b1117_fila.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

NOVO = r"""/* B1117 JÁ RECEBEU (Stefany 28/12/2026 08:01 "para o cliente não ficar recebendo mensagem repetida, umas mensagens que são clássicas, padronizadas… deixar uma tag… e para a nuvem não mandar de novo" · 08:14 "as etiquetas com trava, beleza"): seis etiquetas e uma trava só, antes do Zap e da fila do WhatsApp Web. A trava vale para as mensagens automáticas; a do atendente nunca é barrada, mas conta como recebida. B1117 = 0 desliga; contadores b1117_* */
const b1117On = env => String((env && env.B1117) || '1') !== '0';
/* tipo → etiqueta do Zap, por quantos dias ela vale, nome */
const TP1117 = { desbloqueio: ['6b32c408fcd9cf12eb410104', 10, 'desbloqueio'], banco: ['6b32c412b2174c4a81149157', 15, 'bloqueio do banco'], prazo90: ['6b32c413c51e7c848bd0d24b', 15, 'aviso dos 90 dias'], pagamento: ['6b32c413b2174c4a81149158', 30, 'pagamento'], posvenda: ['6b32c4137216e3e6739690f9', 30, 'avaliação'], depoimento: ['6b32c414e81f83f11a0be36d', 30, 'depoimento'] };
const T0_1117 = Date.parse('2026-12-28T19:00:00-03:00');   /* pagamento lido na conversa de antes desta regra não diz de que proposta é: não conta */
let JADB1117 = null; const VI1117 = new Set();
async function db1117(env) { if (!env || !env.DB) return false; if (JADB1117 !== env.DB) { await env.DB.prepare('CREATE TABLE IF NOT EXISTS jarec (f8 TEXT, tipo TEXT, ref TEXT, dia TEXT, t INTEGER, fone TEXT, canal TEXT, st TEXT, h TEXT, PRIMARY KEY (f8, tipo, ref, dia))').run(); await env.DB.prepare('CREATE INDEX IF NOT EXISTS jarec_h ON jarec (h)').run(); await env.DB.prepare('CREATE TABLE IF NOT EXISTS jaret (f8 TEXT, tipo TEXT, fone TEXT, t INTEGER, st TEXT, n INTEGER, PRIMARY KEY (f8, tipo))').run(); await env.DB.prepare('CREATE INDEX IF NOT EXISTS jaret_st ON jaret (st, n, t)').run(); JADB1117 = env.DB; } return true; }
/* os textos padrão: tipo, referência (proposta, data e valor), tr = 1 quando a trava vale para ele e d = 1 no "Chegou o dia". Aviso para a Stefany não é mensagem de cliente */
function padrao1117(tx, prop) { const s = String(tx || ''), L = [], poe = (tipo, ref, tr, d) => L.push({ tipo, ref: String(ref || ''), tr, d }); if (/^\s*🔔 \*Aviso do rob/.test(s)) return L;
  if (/Seu empr[ée]stimo foi aprovado e o valor ser[áa] enviado|acabou de confirmar a transfer[êe]ncia|a troca do seu empr[ée]stimo[^\n]{0,60}deu certo/i.test(s)) { poe('pagamento', prop, 1); if (/desbloquear o seu benef/i.test(s)) poe('desbloqueio', '', 0); return L; }
  if (/profundamente gratos se voc[êe] puder compartilhar/i.test(s)) poe('depoimento', '', 1); if (/opini[ãa]o [ée] uma estrela guia/i.test(s)) poe('posvenda', 'a', 1); if (/deixe sua avalia[çc][ãa]o clicando nos/i.test(s)) poe('posvenda', 'b', 1); if (L.length) return L;
  if (APROV90_RE894.test(s)) { const x = apd894Le(s); if (x.d) { poe('prazo90', 'ap|' + x.d + '|' + x.v, 1); return L; } }
  if (/faltam\s+(?:s[óo]\s+)?\*?\d+\s+dias\s+[úu]teis\*?[\s\S]{0,60}(?:para o dia|completar o prazo do INSS)|[ée] o dia! 🎉 O seu benef[íi]cio completa o prazo do INSS/i.test(s)) { poe('prazo90', 'c|' + ((s.match(/\b\d{2}\/\d{2}\b/) || [])[0] || '') + '|' + ((s.match(/R\$\s*([\d.]+,\d{2})/) || [])[1] || '').replace(/\D/g, ''), 1); return L; }
  if (/falta s[óo] \*desbloquear o benef[íi]cio para empr[ée]stimo\*|s[óo] esperando o \*desbloqueio do benef[íi]cio para empr[ée]stimo\*/i.test(s)) poe('desbloqueio', '', 1, /Chegou o dia!/.test(s) ? 1 : 0); return L; }
/* o que o atendente escreveu com as palavras dele: só marca. Falou de desbloqueio sem pedir (já desbloqueou, não precisa agora): segura o lembrete do dia, sem etiqueta. Pagamento, avaliação e depoimento só contam com o texto padrão */
function classe1117(tx) { const s = String(tx || ''), L = padrao1117(s, ''); if (L.length || s.length < 25 || /^\s*🔔 \*Aviso do rob/.test(s)) return L; const um = (tipo, ref) => [{ tipo, ref, tr: 0 }]; if (/\b135\b/.test(s) && /bloque/i.test(s) && !/toque em "?desbloquear|passo a passo/i.test(s) && /\bTBM\b|troc\w*[^.\n]{0,40}\bbanco|transfer\w*[^.\n]{0,50}(?:banco|benef)|\bprazo\b|\bquando\b/i.test(s)) return um('banco', ''); if (/\b90\s+dias\b/i.test(s) && /\b\d{2}\/\d{2}\b/.test(s) && !/\?\s*$/.test(s)) return um('prazo90', 'x');
  if (!/desbloque/i.test(s) || !/benef[íi]cio|meu inss/i.test(s)) return []; return /n[ãa]o (?:precisa|[ée] preciso|d[áa] para|pode)[^.\n]{0,20}desbloque|j[áa] (?:est[áa] |foi )?desbloquead|desbloqueou|depois d[eo]s? 90/i.test(s) ? [{ tipo: 'desbloqueio', ref: 'fala', tr: 0, mudo: 1 }] : um('desbloqueio', ''); }
const quando1117 = (b, ag) => (diaCnt(+b.t) === diaCnt(ag) ? 'hoje' : 'em ' + diaCnt(+b.t).split('-').reverse().slice(0, 2).join('/')) + ' às ' + hm2(+b.t) + (b.canal ? ' (' + b.canal + ')' : '');
/* a mensagem que impede esta de sair (null = pode sair). Na fila vale 12 h e saindo agora vale 5 min: depois disso ela não saiu */
async function ja1117(env, f, p, ag) { const dia = diaCnt(ag), q = await env.DB.prepare('SELECT ref, dia, t, st, canal, h FROM jarec WHERE f8 = ?1 AND tipo = ?2 AND t > ?3 ORDER BY t DESC LIMIT 60').bind(f.slice(-8), p.tipo, ag - 30 * 864e5).all(), V = ((q && q.results) || []).filter(r => r.st === 'ok' || ag - r.t < (r.st === 'fila' ? 12 * 3600000 : 5 * 60000)), tres = r => ag - r.t < 72 * 3600000;
  const b = p.tipo === 'desbloqueio' ? V.find(r => r.dia === dia && !(p.d && r.ref === 'fala')) : p.tipo === 'pagamento' ? (p.ref ? V.find(r => r.ref === p.ref) || V.find(r => !r.ref && tres(r)) : V.find(tres)) : V.find(r => r.ref === p.ref && (p.tipo !== 'prazo90' || /^ap/.test(p.ref) || r.dia === dia)); if (!b) return null;
  if (/^(desbloqueio|prazo90)$/.test(p.tipo)) { let z = null; try { z = await env.DB.prepare('SELECT MAX(tCli) AS t FROM zj WHERE fone IN (?1, ?2)').bind(f, f.slice(0, 4) + f.slice(5)).first(); } catch (e) {} if (z && +z.t > +b.t && ag - +z.t < 30 * 60000) return null; }   /* o cliente escreveu depois dela, agora há pouco: está pedindo */ return b; }
/* só pergunta, sem guardar nada: quando foi que ele recebeu ('' = pode mandar) */
async function ve1117(env, fone, tipo, ref, d) { try { if (!b1117On(env) || !(await db1117(env))) return ''; const ag = Date.now(), b = await ja1117(env, f13(fone), { tipo, ref: String(ref || ''), d }, ag); return b ? quando1117(b, ag) : ''; } catch (e) { return ''; } }
const tira1117 = async (env, h) => { if (h) { try { await waOrd976(env, [], x => x.h === h && !x.ok); await cntMais(env, 'b1117_fila'); } catch (e) {} } };   /* a mesma mensagem ainda esperava na fila do WhatsApp Web */
async function nao1117(env, f, p, b, canal, ag) { const m = 'já recebeu a mensagem de ' + TP1117[p.tipo][2] + ' ' + quando1117(b, ag); try { await cntMais(env, 'b1117_trava'); await log(env, 'f2', f.slice(-4) + ' B1117: ' + m + ' → não mandei de novo pelo ' + canal); if (p.tipo === 'pagamento' && p.ref && !b.ref) await env.DB.prepare("UPDATE OR IGNORE jarec SET ref = ?2 WHERE f8 = ?1 AND tipo = 'pagamento' AND ref = '' AND dia = ?3").bind(f.slice(-8), p.ref, b.dia).run(); } catch (e) {} return { nao: m }; }   /* pagamento que o atendente avisou sem dizer a proposta fica sendo desta: o da outra proposta sai */
/* antes de sair: já recebeu → { nao }; pode → guarda a vez */
async function trava1117(env, fone, tx, canal, prop, h) { try { if (!b1117On(env)) return null; const L = padrao1117(tx, prop); if (!L.length || !(await db1117(env))) return null; const f = f13(fone), f8 = f.slice(-8), ag = Date.now(), dia = diaCnt(ag), p = L.find(x => x.tr), st = canal === 'Zap' ? 'vai' : 'fila', M = []; if (p) { const b = await ja1117(env, f, p, ag); if (b && h && b.h === h && b.st === 'fila') return null; if (b) return await nao1117(env, f, p, b, canal, ag); }
  for (const x of L) { const w = await env.DB.prepare('INSERT OR IGNORE INTO jarec (f8, tipo, ref, dia, t, fone, canal, st, h) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)').bind(f8, x.tipo, x.ref, dia, ag, f, canal, st, h || '').run(); if (w && w.meta && +w.meta.changes === 1) { M.push(x); continue; }
    const a = await env.DB.prepare('SELECT ref, dia, t, st, canal, h FROM jarec WHERE f8 = ?1 AND tipo = ?2 AND ref = ?3 AND dia = ?4').bind(f8, x.tipo, x.ref, dia).first(), u = a && ag - a.t > 20000 ? await env.DB.prepare('UPDATE jarec SET t = ?5, canal = ?6, st = ?7, h = ?8 WHERE f8 = ?1 AND tipo = ?2 AND ref = ?3 AND dia = ?4 AND t = ?9').bind(f8, x.tipo, x.ref, dia, ag, canal, st, h || '', a.t).run() : null;   /* já havia uma de hoje, vencida ou de antes de o cliente escrever: a vez passa para esta */
    if (u && u.meta && +u.meta.changes === 1) { M.push(Object.assign({ a }, x)); if (a.st === 'fila' && a.h !== h) await tira1117(env, a.h); } else if (x === p) return await nao1117(env, f, p, a || { t: ag, canal }, canal, ag); }   /* outra rotina pegou a vez neste instante */
  return { f, dia, L: M }; } catch (e) { return null; } }
/* depois: saiu → vale, e a etiqueta entra na fila; não saiu → desfaz */
async function fecha1117(env, R, saiu) { if (!R || !R.L) return; const ag = Date.now(), f8 = R.f.slice(-8), on = ' WHERE f8 = ?1 AND tipo = ?2 AND ref = ?3 AND dia = ?4'; for (const x of R.L) { if (saiu) { await env.DB.prepare("UPDATE jarec SET st = 'ok', t = ?5" + on).bind(f8, x.tipo, x.ref, R.dia, ag).run(); await marca1117(env, R.f, x.tipo, ag); } else if (x.a) await env.DB.prepare('UPDATE jarec SET t = ?5, canal = ?6, st = ?7, h = ?8' + on).bind(f8, x.tipo, x.ref, R.dia, x.a.t, x.a.canal, x.a.st, x.a.h).run(); else await env.DB.prepare('DELETE FROM jarec' + on).bind(f8, x.tipo, x.ref, R.dia).run(); } }
async function marca1117(env, f, tipo, t) { await env.DB.prepare("INSERT INTO jaret (f8, tipo, fone, t, st, n) VALUES (?1, ?2, ?3, ?4, 'por', 0) ON CONFLICT (f8, tipo) DO UPDATE SET fone = excluded.fone, st = CASE WHEN jaret.st = 'ok' AND excluded.t - jaret.t < 86400000 THEN 'ok' ELSE 'por' END, t = MAX(jaret.t, excluded.t), n = 0").bind(f.slice(-8), tipo, f, t).run(); await cntMais(env, 'b1117_' + tipo); }
/* o Zap: zrEnvia passa por aqui uma vez */
async function envia1117(env, sid, fone, texto, prop) { const R = await trava1117(env, fone, texto, 'Zap', prop, ''); if (R && R.nao) return { ok: true, dup: true, http: 0, txt: '', ja1117: R.nao }; let r = null; try { r = await zrEnvia(env, sid, fone, texto, 0); } finally { try { await fecha1117(env, R, !!(r && r.ok)); } catch (e) {} } return r; }
/* a fila do WhatsApp Web: AVN_ é aviso para a Stefany ou mensagem do atendente (AVN_AG949_) e passa direto */
async function fila1117(env, poe, tira, marca) { const vao = [], G = []; for (const x of poe) { const h = String((x && x.h) || ''), R = h && !/^AVN_/.test(h) ? await trava1117(env, x.fone, x.texto, 'WhatsApp Web', (h.match(/^PAGO_(.+)$/) || [])[1], h) : null; if (R && R.nao) continue; if (R) G.push(R); vao.push(x); } const r = await waOrd976(env, vao, tira, marca, 1); if (!r) for (const R of G) { try { await fecha1117(env, R, false); } catch (e) {} } return r; }
/* mensagem que já saiu por outra mão: o atendente no Zap, o robô no WhatsApp Web */
async function anota1117(env, f, x, t, canal, h) { const f8 = f.slice(-8), dia = diaCnt(t); if (x.tipo === 'pagamento' && !x.ref && (t < T0_1117 || (await env.DB.prepare("SELECT 1 AS a FROM jarec WHERE f8 = ?1 AND tipo = 'pagamento' AND t > ?2 AND t < ?3").bind(f8, t - 600000, t + 600000).first()))) return 0;   /* é a que a nuvem acabou de mandar */
  const w = await env.DB.prepare("INSERT OR IGNORE INTO jarec (f8, tipo, ref, dia, t, fone, canal, st, h) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'ok', ?8)").bind(f8, x.tipo, x.ref, dia, t, f, canal, h || '').run(); if (w && w.meta && +w.meta.changes === 1) { if (!x.mudo) await marca1117(env, f, x.tipo, t); return 1; }
  const a = await env.DB.prepare("SELECT t, st, h FROM jarec WHERE f8 = ?1 AND tipo = ?2 AND ref = ?3 AND dia = ?4 AND st <> 'ok'").bind(f8, x.tipo, x.ref, dia).first(); if (!a || t < a.t) return 0; await env.DB.prepare("UPDATE jarec SET st = 'ok', t = ?5, canal = ?6, h = ?7 WHERE f8 = ?1 AND tipo = ?2 AND ref = ?3 AND dia = ?4").bind(f8, x.tipo, x.ref, dia, t, canal, h || '').run(); if (a.st === 'fila' && a.h !== h) await tira1117(env, a.h); await marca1117(env, f, x.tipo, t); return 1; }
/* a conversa do Zap relida pelo relógio do agente */
async function aprende1117(env, fone, ms, ag) { try { if (!b1117On(env) || !(await db1117(env))) return 0; const f = f13(fone); let n = 0; for (const m of ms || []) { if (!m || m.isRemoved || ['usuario', 'system', 'comentario'].includes(m.autor)) continue; const t = Date.parse(m.createdAt) || 0, k = f.slice(-8) + '|' + (m._id || t); if (!t || ag - t > 36 * 3600000 || VI1117.has(k)) continue; for (const x of classe1117(f2TxtMsg(m))) n += await anota1117(env, f, x, t, 'Zap', ''); VI1117.add(k); } if (VI1117.size > 6000) VI1117.clear(); return n; } catch (e) { return 0; } }
/* o robô contou o que saiu e o que não saiu pelo WhatsApp Web */
async function saiu1117(env, itens) { try { if (!b1117On(env) || !(await db1117(env))) return 0; let n = 0; for (const x of (Array.isArray(itens) ? itens : []).slice(0, 200)) { const c = String((x && x.caso) || ''), h = /^nuvem_./.test(c) ? c.slice(6) : '', f = f13(x && x.fone), t = +(x && x.t) || Date.now(); if (/^AVN_(?!AG949_)/.test(h) || !/^55\d{11}$/.test(f)) continue; if (!x.ok) { if (h) await env.DB.prepare("DELETE FROM jarec WHERE h = ?1 AND st = 'fila'").bind(h).run(); continue; }
  const q = h ? ((await env.DB.prepare("SELECT tipo FROM jarec WHERE h = ?1 AND st = 'fila'").bind(h).all()).results || []) : []; if (q.length) { await env.DB.prepare("UPDATE jarec SET st = 'ok', t = ?2 WHERE h = ?1 AND st = 'fila'").bind(h, t).run(); for (const y of q) await marca1117(env, f, y.tipo, t); n += q.length; continue; } for (const y of classe1117(x.tx)) n += await anota1117(env, f, y, t, 'WhatsApp Web', h); } return n; } catch (e) { return 0; } }
/* de minuto em minuto: põe a etiqueta de quem recebeu e tira a que venceu */
async function etq1117(env) { try { if (!b1117On(env) || !(await db1117(env))) return 0; const ag = Date.now(), F = new Map(), zap = async (f, poe, tira) => (await zrApi(env, '/api/vincular_etiquetas', { chatId: f, labels_to_add: poe, labels_to_remove: tira }, { fone: f, fEnvio: f })) === 'ok'; let n = 0; for (const x of ((await env.DB.prepare("SELECT tipo, fone FROM jaret WHERE st = 'por' AND n < 4 ORDER BY n, t LIMIT 8").all()).results) || []) if (TP1117[x.tipo]) F.set(x.fone, (F.get(x.fone) || []).concat(x.tipo));
  for (const [f, T] of F) { const ok = await zap(f, T.map(k => TP1117[k][0]), []); for (const k of T) await env.DB.prepare('UPDATE jaret SET ' + (ok ? "st = 'ok'" : 'n = n + 1') + ' WHERE f8 = ?1 AND tipo = ?2').bind(f.slice(-8), k).run(); if (ok) n += T.length; }
  if (Math.floor(ag / 60000) % 10) return n;   /* o vencimento se olha de 10 em 10 min */
  for (const x of ((await env.DB.prepare('SELECT f8, tipo, fone, n FROM jaret WHERE ' + Object.entries(TP1117).map(([k, v]) => "(tipo = '" + k + "' AND t < " + (ag - v[1] * 864e5) + ')').join(' OR ') + ' LIMIT 4').all()).results) || []) { const ok = await zap(x.fone, [], [TP1117[x.tipo][0]]); await env.DB.prepare((ok || +x.n >= 8 ? 'DELETE FROM jaret' : 'UPDATE jaret SET n = n + 1') + ' WHERE f8 = ?1 AND tipo = ?2').bind(x.f8, x.tipo).run(); }
  if (horaBR() === 4) await env.DB.prepare('DELETE FROM jarec WHERE t < ?1').bind(ag - 45 * 864e5).run(); return n; } catch (e) { return 0; } }
/* o cliente disse que o dinheiro caiu, mas o pedido do vídeo de depoimento já foi feito a ele: o atendente agradece, sem pedir de novo */
async function dep1117(env, P, S, txt, o, ag) { const j = await ve1117(env, P.fEnvio || P.fone, 'depoimento'); if (!j) return false; S.w40 = ag; S.w40Por = 'já recebeu'; P.pos = S; P.tSt = ag + 30 * 60000; await f2Poe(env, P); try { await cntMais(env, 'b1117_trava'); } catch (e) {} await o.gente('PÓS-PAGAMENTO (B1117) — o cliente escreveu: "' + String(txt || '').slice(0, 120) + '". Ele já recebeu o pedido do vídeo de depoimento ' + j + ': NÃO pedir de novo. Agradeça com carinho e comemore com ele.'); await f2Log(env, P, 'pós-pagamento: o pedido do depoimento já tinha sido feito ' + j + ' → o atendente agradece, sem repetir'); return true; }
"""

VIDEO = "const t1 = String(tx).replace(MP4_640, '\\n\\n').replace(/\\n{3,}/g, '\\n\\n').trim(); const r1 = t1 ? await zrEnvia(env, sid, f, t1) : { ok: true }; if (!r1 || !r1.ok"

T = [
  # o Zap
  ["async function zrEnvia(env, sid, fone, texto) { if (await naoMexe(env, fone)) return { ok: false, http: 0, naoMexer: 1 };",
   NOVO + "async function zrEnvia(env, sid, fone, texto, p1117) { if (p1117 !== 0 && b1117On(env)) return await envia1117(env, sid, fone, texto, p1117);   /* B1117 */ if (await naoMexe(env, fone)) return { ok: false, http: 0, naoMexer: 1 };"],
  # texto barrado não solta o vídeo sozinho
  ["async function migSid714(env, sid, f, tx) { const m = String(tx || '').match(MP4_640); if (!m) return await zrEnvia(env, sid, f, tx); " + VIDEO + ") return r1;",
   "async function migSid714(env, sid, f, tx) { const m = String(tx || '').match(MP4_640); if (!m) return await zrEnvia(env, sid, f, tx); " + VIDEO + " || r1.ja1117) return r1;"],
  ["txt: 'conversa sem departamento', fechada: 1 }; } const m = String(tx || '').match(MP4_640); if (!m) return await zrEnvia(env, sid, f, tx); " + VIDEO + ") return r1;",
   "txt: 'conversa sem departamento', fechada: 1 }; } const m = String(tx || '').match(MP4_640); if (!m) return await zrEnvia(env, sid, f, tx); " + VIDEO + " || r1.ja1117) return r1;"],
  # a fila do WhatsApp Web
  ["async function waOrd976(env, poe, tira, marca) { for (let i = 0; i < 7; i++) {",
   "async function waOrd976(env, poe, tira, marca, z1117) { if (!z1117 && poe && poe.length && b1117On(env)) return await fila1117(env, poe, tira, marca);   /* B1117 */ for (let i = 0; i < 7; i++) {"],
  ["try { await saiu976(env, b && b.itens); } catch (e976) {} /* B976 */",
   "try { await saiu976(env, b && b.itens); } catch (e976) {} /* B976 */ try { await saiu1117(env, b && b.itens); } catch (e1117) {}   /* B1117 */"],
  # o que o atendente mandou no Zap
  ["try { await ret959Le(env, String(r.fone), conv, g9.j.messages || [], ag); } catch (e959) {}   /* B959 */",
   "try { await ret959Le(env, String(r.fone), conv, g9.j.messages || [], ag); } catch (e959) {}   /* B959 */ try { await aprende1117(env, String(r.fone), g9.j.messages || [], ag); } catch (e1117) {}   /* B1117 */"],
  # o relógio das etiquetas
  ["if (typeof capiAceiteVarre834 === 'function') ctx.waitUntil(capiAceiteVarre834(env).catch(() => {}));   /* B834 */",
   "if (typeof etq1117 === 'function') ctx.waitUntil(etq1117(env).catch(() => {}));   /* B1117 */ if (typeof capiAceiteVarre834 === 'function') ctx.waitUntil(capiAceiteVarre834(env).catch(() => {}));   /* B834 */"],
  # o atendente pediu a avaliação ou o depoimento
  ["const r7 = await zrEnvia(env, P.sid, P.fEnvio, F2_TW40); if (!r7.ok) return await nao('a /W40 não saiu ('",
   "const r7 = await zrEnvia(env, P.sid, P.fEnvio, F2_TW40); if (r7.ja1117) return await nao('o cliente ' + r7.ja1117 + ' → não repito; se foi ele que pediu de novo, mande você');   /* B1117 */ if (!r7.ok) return await nao('a /W40 não saiu ('"],
  ["const r7 = await zrEnvia(env, P.sid, P.fEnvio, F2_T102(nm7)); if (!r7.ok) return await nao('a /102 não saiu ('",
   "const r7 = await zrEnvia(env, P.sid, P.fEnvio, F2_T102(nm7)); if (r7.ja1117) return await nao('o cliente ' + r7.ja1117 + ' → não repito; se foi ele que pediu de novo, mande você');   /* B1117 */ if (!r7.ok) return await nao('a /102 não saiu ('"],
  # o pós-venda da nuvem
  ["const r = await zrEnvia(env, P.sid, P.fEnvio, F2_T22N(nm)); if (!r.ok) { await acaba('pós-pagamento: a /22N não saiu ('",
   "const r = await zrEnvia(env, P.sid, P.fEnvio, F2_T22N(nm), String(P.propNc || '')); if (!r.ok) { await acaba('pós-pagamento: a /22N não saiu ('"],
  ["await f2Log(env, P, 'pós-pagamento: /22N enviada'); return 1; }",
   "await f2Log(env, P, r.ja1117 ? 'pós-pagamento: o cliente ' + r.ja1117 + ', sigo sem repetir' : 'pós-pagamento: /22N enviada'); return 1; }"],
  ["await f2Log(env, P, 'pós-pagamento: /W40 enviada (30 min sem resposta)'); return 1; }",
   "await f2Log(env, P, r.ja1117 ? 'pós-pagamento: o cliente ' + r.ja1117 + ', sigo sem repetir' : 'pós-pagamento: /W40 enviada (30 min sem resposta)'); return 1; }"],
  ["await acaba(r1.ok ? 'pós-pagamento completo: /102 + /103 enviadas' :",
   "await acaba(r1.ja1117 ? 'pós-pagamento completo: o cliente ' + r1.ja1117 : r1.ok ? 'pós-pagamento completo: /102 + /103 enviadas' :"],
  ["{ S.extraResp = ag; const ok = await o.manda(F2_TW40, 'pós-pagamento: /W40');",
   "{ S.extraResp = ag; if (await dep1117(env, P, S, txt, o, ag)) return true;   /* B1117 */ const ok = await o.manda(F2_TW40, 'pós-pagamento: /W40');"],
  ["ofereci cerca de R$ ' + val); return true; } const ok = await o.manda(F2_TW40, 'pós-pagamento: /W40');",
   "ofereci cerca de R$ ' + val); return true; } if (await dep1117(env, P, S, txt, o, ag)) return true;   /* B1117 */ const ok = await o.manda(F2_TW40, 'pós-pagamento: /W40');"],
  # pago visto no New Corban
  ["const r = await zrEnvia(env, sid, f9, tx); if (r && r.ok && !r.dup) { via = 'Zap'; try { await nvNota(env, { sid, conv: String(c._id), fone: f9, fEnvio: f9 }, 'PAGO '",
   "const r = await zrEnvia(env, sid, f9, tx, String(id)); if (r && r.ja1117) via = r.ja1117;   /* B1117 */ if (r && r.ok && !r.dup) { via = 'Zap'; try { await nvNota(env, { sid, conv: String(c._id), fone: f9, fEnvio: f9 }, 'PAGO '"],
  ["W.push({ h: 'PAGO_' + id, fone: f9, nome: nm, texto: tx, t: ag }); await waGrava976(env, W, ag); via = 'WhatsApp Web (fila)'; } catch (e) {} }",
   "const j1117 = await ve1117(env, f9, 'pagamento', id); W.push({ h: 'PAGO_' + id, fone: f9, nome: nm, texto: tx, t: ag }); await waGrava976(env, W, ag); via = j1117 ? 'já recebeu ' + j1117 : 'WhatsApp Web (fila)';   /* B1117 */ } catch (e) {} }"],
  # o dia da liberação
  ["const desbRe = /passo a passo para realizar o desbloqueio|desbloquear o seu benef|desbloqueio do benef/i;",
   "{ const j1117 = await ve1117(env, f9, 'desbloqueio', '', rep ? 0 : 1); if (j1117) { try { await cntMais(env, 'b1117_trava'); } catch (e) {} await marca('já recebeu o desbloqueio ' + j1117 + ' (conta como o dia)'); continue; } }   /* B1117 */ const desbRe = /passo a passo para realizar o desbloqueio|desbloquear o seu benef|desbloqueio do benef/i;"],
  # o lembrete diário do desbloqueio
  ["if (W.some(x => x && x.fone === f9 && ag - (+x.t || 0) < 12 * 3600000 && (String(env.ANU_FILA_FASE || '1') !== '0' ?",
   "if (fase === 'desbloqueio') { const j1117 = await ve1117(env, f9, 'desbloqueio'); if (j1117) { await kp(k9, 'já recebeu o desbloqueio ' + j1117 + ' (B1117)', 864e5); try { await cntMais(env, 'b1117_trava'); } catch (e) {} continue; } }   /* B1117: não conta como dia de cobrança */ if (W.some(x => x && x.fone === f9 && ag - (+x.t || 0) < 12 * 3600000 && (String(env.ANU_FILA_FASE || '1') !== '0' ?"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1117On' not in s, 'o worker já tem a B1117 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1117.json' if '--publicar' in sys.argv else 'hunks-b1117.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
