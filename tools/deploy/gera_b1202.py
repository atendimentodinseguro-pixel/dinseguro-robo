#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1202.json (ou publicar/b1202.json com --publicar) e aplica em nuvem/worker.js
# B1202 — CADA TROCA TEM O SEU DESBLOQUEIO E A SUA ANUÊNCIA, UMA DE CADA VEZ
#
# Stefany, 29/12/2026 09:34, no caso de uma cliente com 3 portabilidades em que os 3 saldos foram pagos:
# "Nas averbações de refim de portabilidade, o cliente deve desbloquear o benefício a cada operação. […] tem que desbloquear, aí desbloqueia, faz a anuência
# de uma operação. Desbloqueou de novo, vai averbar, vai fazer a anuência da outra operação. Depois tem que desbloquear de novo. Se a gente fazer 13
# portabilidade, o cliente tem que fazer 13 desbloqueios e 13 anuência. Então tem que ficar atento a isso aí, orientar ela lá certinho, padronizar isso aí
# na nuvem, na gente, para poder os próximos aí ficar ok."
#
# O que faz, só para quem tem 2 trocas ou mais e pelo menos uma com a portabilidade já paga:
# (1) no lugar do pedido solto de desbloqueio ou de anuência sai UMA mensagem com a situação de cada troca: qual é a vez agora, o que já foi, o que vem
#     depois, e o vídeo do passo (no Zap como vídeo, no WhatsApp Web como link);
# (2) sai quando muda a vez: o banco pediu a anuência ou o desbloqueio, a portabilidade foi paga, o troco de uma foi pago; e 1 vez por dia enquanto falta;
# (3) a trava de "um pedido de desbloqueio por dia" (B1117) e a de "esse passo já saiu nos últimos 3 dias" não seguram a troca seguinte.
# A anuência e o desbloqueio da portabilidade (antes de o saldo ser pago) continuam como eram, e quem tem uma troca só não muda em nada.
# B1202 = 0 desliga. Contadores: b1202_msg, b1202_ja, b1202_link.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

NOVO = r"""/* B1202 CADA TROCA TEM O SEU DESBLOQUEIO E A SUA ANUÊNCIA, UMA DE CADA VEZ (Stefany 29/12 09:34, caso real com 3 portabilidades: 'o cliente deve desbloquear o benefício a cada operação… desbloqueou de novo, vai averbar, vai fazer a anuência da outra operação… se a gente fazer 13 portabilidade, o cliente tem que fazer 13 desbloqueios e 13 anuência… padronizar isso aí na nuvem'): depois de cada averbação o INSS bloqueia o benefício de novo. Quem tem 2 trocas ou mais recebe UMA mensagem com a situação de todas (qual é a vez, o que já foi, o que vem depois) e o vídeo do passo, quando muda a vez e 1 vez por dia enquanto falta; a trava B1117 (um desbloqueio por dia) não segura a troca seguinte. Só vale para o refin da portabilidade que já foi paga. B1202 = 0 desliga; contadores b1202_msg, b1202_ja, b1202_link */
const b1202On = env => String((env && env.B1202) || '1') !== '0';
const bco1202 = b => String(b || '').trim().split(/\s+/).filter(Boolean).map((w, i) => i && /^(de|da|do|dos|das|e)$/i.test(w) ? w.toLowerCase() : w.length > 3 && /^[A-ZÀ-Ü]+$/.test(w) ? w[0] + w.slice(1).toLowerCase() : w).join(' ');
/* as trocas do cliente, na ordem de fazer: { L: [{ id, port, nome, v, s }] }, s = feita · confirmar · desbloquear · espera. lista = propostas já lidas (sem ela, lê pelo CPF); muda = { id: 'pago' | 'desbloqueio' | 'anuencia' } = o que quem chama já sabe. null = menos de 2 trocas, ou nada para o cliente fazer agora */
async function ops1202(env, d, lista, muda) { if (!b1202On(env) || !env.DB || !d) return null; const M = muda || {}, ag = Date.now(), cpfDe = x => String((((x || {}).customer) || {}).cpf || '').replace(/\D/g, '').padStart(11, '0'), nbDe = x => nb1687((((x || {}).benefit) || {}).registration_number), cpf = cpfDe(d), nb = nbDe(d); if (cpf.length !== 11 || /^0+$/.test(cpf)) return null;
  let L = lista; if (!L) { const r = await ncReq2(env, 'GET', '/proposals?search=' + cpf + '&search_type=cpf&per_page=50'); L = (r && r.data) || []; }
  const V = L.filter(x => x && cpfDe(x) === cpf && (!nb || !nbDe(x) || nbDe(x) === nb) && x.stage !== 'canceled' && !(x.dates || {}).cancellation_date && !ncEhAum(x)), R = V.filter(x => refinPort757(x)).sort((a, b) => a.id - b.id); if (R.length < 2) return null;
  const P = V.filter(x => /^port/.test(prod934(x))), kv = {}, ks = R.map(x => 'evo_' + x.id).concat(...P.map(x => ['rpt:' + x.id, 'evo_' + x.id])); for (let i = 0; i < ks.length; i += 40) { const p = ks.slice(i, i + 40), q = await env.DB.prepare('SELECT k, v FROM kv WHERE k IN (' + p.map((_, n) => '?' + (n + 1)).join(',') + ')').bind(...p).all(); for (const r of (q && q.results) || []) kv[r.k] = String(r.v); }
  const par = {}, usa = new Set(), bid = x => (((x || {}).proposal || {}).bank || {}).id, pg = x => Date.parse(String(((x.dates || {}).payment_date) || '').replace(' ', 'T') + '-03:00') || 0; for (const x of P) { let j = null; try { j = JSON.parse(kv['rpt:' + x.id] || 'null'); } catch (e) {} if (j && j.refin) { par[j.refin] = { p: x, b: j.bco, fim: j.fim }; usa.add(x.id); } }
  const O = []; for (const x of R) { const id = String(x.id); let z = par[id]; if (!z) { const y = P.filter(p => !usa.has(p.id) && bid(p) === bid(x) && p.id < x.id && x.id - p.id <= 12).pop(); if (y) { usa.add(y.id); z = { p: y, b: '' }; } } const pp = z ? String(z.p.id) : '', e = String(kv['evo_' + id] || '').split('|'), f = M[id] || (z && +e[1] < pg(z.p) - 10 * 60000 ? '' : e[0]); let s = '';   /* fase guardada de antes de a portabilidade ser paga é a da portabilidade: não vale para o refin */
    if (x.stage === 'paid' || M[id] === 'pago') s = !pg(x) || ag - pg(x) < 20 * 864e5 ? 'feita' : ''; else if (z && (z.p.stage === 'paid' || M[pp] === 'pago')) s = f === 'anuencia' ? 'confirmar' : f === 'desbloqueio' || M[pp] === 'pago' ? 'desbloquear' : 'espera'; else if (z && (kv['rpt:' + pp] || kv['evo_' + pp]) && !/\b(?:CANC|REPR)/i.test(String(z.fim || ''))) s = 'espera';
    if (s) O.push({ id, port: pp, nome: bco1202(z && z.b), v: +((x.proposal || {}).released_amount) || 0, c: parc934(x), s, t: s === 'feita' ? pg(x) || ag : z ? pg(z.p) || ag : 0 }); }
  const peso = { feita: 0, confirmar: 1, desbloquear: 2, espera: 3 }; O.sort((a, b) => peso[a.s] - peso[b.s] || a.t - b.t || a.id - b.id); const U = O.filter((x, i) => x.s !== 'espera' || !O.some((y, n) => n < i && y.nome === x.nome && y.c === x.c && y.v === x.v));   /* a mesma troca digitada de novo, as duas ainda no banco, conta uma */
  return U.length >= 2 && U.some(x => x.s === 'confirmar' || x.s === 'desbloquear') ? { L: U } : null; }
const de1202 = b => (rptArt(b) === 'a' ? 'da' : 'do') + ' *' + b + '*';
/* a mensagem. o.cab = abertura no lugar do bom dia · o.ini = a primeira deste cliente · o.feita = nome da troca que acabou de dar certo · o.prazo = { id: 'dd/mm' } */
function tx1202(nm, O, o) { const q = o || {}, L = O.L, h = horaBR(), conf = L.filter(x => x.s === 'confirmar'), des = L.filter(x => x.s === 'desbloquear'), esp = L.filter(x => x.s === 'espera'), fei = L.filter(x => x.s === 'feita'), B = [], tit = x => '*' + (L.indexOf(x) + 1) + 'ª troca' + (x.nome ? ', ' + x.nome : '') + '*' + (x.v > 0 ? ' · R$ ' + brl2(x.v) : '') + '\n';
  if (fei.length > 2) B.push('✅ *' + fei.length + ' trocas já foram pagas*'); else fei.forEach(x => B.push(tit(x) + '✅ Essa já foi paga'));
  conf.forEach(x => B.push(tit(x) + '👉 *Agora: confirmar a autorização*' + ((q.prazo || {})[x.id] ? ' (o prazo é até *' + q.prazo[x.id] + '*)' : '')));
  const lim = (conf.length ? 1 : 2) + (des.length === (conf.length ? 2 : 3) ? 1 : 0), mais = des.length - lim; des.slice(0, lim).forEach((x, i) => B.push(tit(x) + (!conf.length && !i ? '👉 *Agora: desbloquear o benefício' + (fei.length ? ' de novo' : '') + '*' : 'Depois da anterior: *desbloquear o benefício de novo* e confirmar'))); if (mais > 0) B.push('Depois vêm *mais ' + mais + ' trocas*, do mesmo jeito: desbloquear de novo e confirmar');
  if (esp.length > 2) B.push('⏳ *' + esp.length + ' trocas* ainda estão no banco. Quando chegar a vez de cada uma, eu te aviso'); else esp.forEach(x => B.push(tit(x) + '⏳ Ainda está no banco. Quando chegar a vez dela, eu te aviso'));
  const ult = conf.length + des.length + esp.length === 1, abre = q.cab || (h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite') + (nm ? ', ' + nm : '') + '! Aqui é da *Dinseguro* 😊';
  const diz = q.ini ? 'Você tem *' + L.length + ' trocas* com a gente, e o INSS libera *uma de cada vez*. Para cada uma são 2 passos no aplicativo *Meu INSS*: *desbloquear* o benefício e *confirmar* a autorização.\n\n⚠️ Depois de cada troca o INSS *bloqueia o benefício de novo*, por segurança. Por isso é um desbloqueio para cada uma.' : (q.cab ? '' : q.feita ? 'A troca ' + de1202(q.feita) + ' já foi paga ✅ ' + (ult ? '' : 'Agora é a vez da próxima.\n\n') : ult ? '' : 'Falta só a sua parte no aplicativo *Meu INSS* para liberar o dinheiro das suas trocas, *uma de cada vez*.\n\n') + (ult ? 'Falta só a *última*: ' + (conf.length ? 'confirmar a autorização dela no aplicativo *Meu INSS*.' : 'o INSS *bloqueou o benefício de novo* depois da anterior, por isso é preciso desbloquear mais uma vez no aplicativo *Meu INSS*.') : 'Lembrando: depois de cada troca o INSS *bloqueia o benefício de novo*. Por isso cada uma pede um desbloqueio e uma confirmação.');
  return abre + '\n\n' + diz + '\n\nVeja como está cada uma 👇\n\n' + B.join('\n\n') + (conf.length ? '\n\n🎬 Como *confirmar* a autorização:\n' + ANU_VIDEO : '') + (des.length ? '\n\n🎬 Como *desbloquear* o benefício:\n' + DESB_VIDEO : '') + '\n\n' + (conf.length ? 'Eu acompanho tudo com o banco e te aviso a cada passo 🙏' : 'Depois que você desbloquear, o banco registra a troca e aparece a autorização para você confirmar. Eu te aviso quando ela chegar 🙏'); }
const VID1202 = /(https:\/\/\S+\.mp4)/;
/* no Zap o vídeo vai como vídeo; link só se o arquivo falhar 2 vezes */
async function zap1202(env, sid, f, tx) { const B = String(tx).split(VID1202).map(x => x.trim()).filter(Boolean); let r0 = null; for (let i = 0; i < B.length; i++) { if (i) await dorme2(1200); if (!VID1202.test(B[i])) { const r = await zrEnvia(env, sid, f, B[i]); if (!r0) { r0 = r; if (!r || !r.ok || r.dup || r.ja1117) return r; } continue; } let v = await zrVideo640(env, sid, f, B[i]); if (!v.ok) { await dorme2(3000); v = await zrVideo640(env, sid, f, B[i]); } if (!v.ok) { await zrEnvia(env, sid, f, B[i]); try { await cntMais(env, 'b1202_link'); } catch (e) {} } } return r0; }
/* manda se a situação mudou ou se é outro dia: 'Zap' · 'WhatsApp Web (fila)' · 'ja' (esta situação já foi hoje) · '' (não saiu, segue como era). o: f9, nm, O, num, prazo, cab, h (marca da fila), c (conversa com a janela aberta; null = só WhatsApp Web; sem o campo, procura) */
async function manda1202(env, o) { const ag = Date.now(), dia = diaCnt(ag), k = 'm1202_' + o.f9, L = o.O.L, a = L.find(x => x.s === 'confirmar') || L.find(x => x.s === 'desbloquear'), sig = L.map(x => x.id + x.s[0]).join(','), r0 = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); let M = {}; try { M = JSON.parse((r0 && r0.v) || '{}') || {}; } catch (e) { M = {}; }
  const marca = async () => { for (const x of L) if (x.s === 'confirmar' || x.s === 'desbloquear') await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('anuwa_' + x.id + '_' + dia + (x.s === 'confirmar' ? '_a' : '_d'), 'junto com as outras trocas (B1202)', ag + 2 * 3600000).run(); };   /* o radar olha de novo em 2 h: mudou a vez, sai outra */
  if (ag - (+M.t || 0) < 3 * 60000 && M.sig !== sig) return 'ja';   /* mudou logo depois da última: o radar manda na volta seguinte */ if (M.sig === sig && M.dia === dia) { await marca(); try { await cntMais(env, 'b1202_ja'); } catch (e) {} return 'ja'; }
  const n = M.dia === dia ? (+M.n || 0) + 1 : 1, v = JSON.stringify({ sig, dia, t: ag, n, f: L.filter(x => x.s === 'feita').map(x => x.id) }), w = r0 ? await env.DB.prepare('UPDATE kv SET v = ?1, exp = ?2 WHERE k = ?3 AND v = ?4').bind(v, ag + 45 * 864e5, k, r0.v).run() : await env.DB.prepare('INSERT INTO kv (k, v, exp) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = ?2, exp = ?3 WHERE kv.exp <= ?4').bind(k, v, ag + 45 * 864e5, ag).run(); if (!(w && w.meta && +w.meta.changes >= 1)) return 'ja';   /* outra proposta do mesmo cliente pegou a vez neste instante */
  let via = ''; try { const nova = M.t ? L.find(x => x.s === 'feita' && !(M.f || []).includes(x.id)) : null, tx = tx1202(o.nm, o.O, { cab: o.cab, ini: !M.t, feita: nova ? nova.nome || 'banco anterior' : '', prazo: o.prazo }), c = o.c !== undefined ? o.c : ((await janela640(env, o.f9)) || {}).c || null;
    if (c) { const sid = zrSidDe(c), r = sid ? await zap1202(env, sid, o.f9, tx) : null; if (r && r.ok && !r.ja1117) { via = 'Zap'; try { await rffCria(env, { fone: o.f9, conv: String(c._id), sid, nm: o.nm, fase: a.s === 'confirmar' ? 'anuencia' : 'desbloqueio' }); } catch (e) {} try { await nvNota(env, { fone: o.f9, fEnvio: o.f9, conv: String(c._id), sid }, 'CLIENTE COM ' + L.length + ' TROCAS (cada uma = 1 desbloqueio + 1 anuência, uma de cada vez): ' + L.map((x, i) => (i + 1) + 'ª ' + (x.nome || 'troca') + ' R$ ' + brl2(x.v) + ' ' + (x.s === 'espera' ? 'ainda no banco' : x.s === 'feita' ? 'já foi' : 'falta ' + x.s)).join(' · ') + '. Mandei a situação de todas com o vídeo do passo (B1202).'); } catch (e) {} } }
    if (!via && (await waOrd976(env, [{ h: o.h || (a.s === 'confirmar' ? 'ANUWA_' : 'DESBWA_') + a.id + '_' + dia + '_t' + n, fone: o.f9, nome: o.nm, texto: tx, t: ag }]))) via = 'WhatsApp Web (fila)'; } catch (e) { via = via || ''; }
  if (!via) { try { if (r0) await env.DB.prepare('UPDATE kv SET v = ?1 WHERE k = ?2 AND v = ?3').bind(r0.v, k, v).run(); else await env.DB.prepare('DELETE FROM kv WHERE k = ?1 AND v = ?2').bind(k, v).run(); } catch (e) {} return ''; }
  await marca(); try { await cntMais(env, 'b1202_msg'); } catch (e) {} await log(env, 'f2', o.f9.slice(-4) + ' TROCAS UMA DE CADA VEZ (' + L.length + '): ' + L.map(x => (x.nome || x.id) + ' ' + x.s).join(' · ') + ' → ' + via + ' (B1202)'); return via; }
/* esta troca está na vez do cliente? */
const vez1202 = (O, id) => !!O && O.L.some(x => x.id === String(id) && (x.s === 'confirmar' || x.s === 'desbloquear'));
/* até quando vai a confirmação: o New Corban traz a data do banco */
const prazo1202 = d => { const c = (d || {}).consent || {}, m = String(c.deadline || '').match(/^\d{4}-(\d{2})-(\d{2})/); return m && !c.confirmed_at && Date.parse(String(c.deadline).slice(0, 10) + 'T23:59:59-03:00') > Date.now() ? { [d.id]: m[2] + '/' + m[1] } : null; };
/* a portabilidade foi paga (o = 1) ou o troco de uma troca foi pago (o = 2) */
async function pago1202(env, id, d, f9, nm, bn, o, marca) { const O = await ops1202(env, d, null, { [id]: 'pago' }); if (!O) return ''; if (o === 2) return await manda1202(env, { f9, nm, O }); const x = O.L.find(y => y.port === String(id) && y.s === 'desbloquear'); if (!x) return ''; await marca(Date.now()); return await manda1202(env, { f9, nm, O, h: 'PAGO_' + id, cab: 'Oi' + (nm ? ', ' + nm : '') + '! 🎉 Aqui é da *Dinseguro*.\n\nBoa notícia: a troca do seu empréstimo' + (x.nome ? ' ' + de1202(x.nome) : '') + (bn ? ' para o *' + bn + '*' : '') + ' deu certo! O banco já quitou o empréstimo antigo ✅' }); }
"""
h("const PORT_PAGO_TX = (nm, bn) => 'Oi'", NOVO + "const PORT_PAGO_TX = (nm, bn) => 'Oi'")

# ---------- a evolução: mudou a fase de uma das trocas ----------
h("const m = 'TAREFA DA NUVEM — STATUS NOVO NO BANCO: ' + bn",
  "if ((f[0] === 'anuencia' || f[0] === 'desbloqueio') && refinPort757(d)) { let v02 = ''; try { const O02 = await ops1202(env, d, null, { [id]: f[0] }); if (vez1202(O02, id)) v02 = await manda1202(env, { f9, nm: nmPref(String((d.customer || {}).name || ''), '') || nm, O: O02, prazo: prazo1202(d) }); } catch (e02) {} if (v02) return 1; }   /* B1202 */ const m = 'TAREFA DA NUVEM — STATUS NOVO NO BANCO: ' + bn")

# ---------- o aviso de pago: portabilidade paga (mensagem única) e troco pago (a próxima da fila) ----------
h("if (!ehF) { try { const P5 = await f2Pega(env, f9); if (P5 && (P5.pos ||",
  "if (b1202On(env) && /^port/.test(prod934(d))) { try { const v02 = await pago1202(env, id, d, f9, nm, bn, 1, marca); if (v02) { await log(env, 'f2', f9.slice(-4) + ' PAGO ' + bn + ' nº ' + String((d.bank_reference || {}).proposal_number || id) + ' (' + hm2(tP) + '): portabilidade paga, cliente com mais de uma troca → ' + v02 + ' (B1202)'); return 1; } } catch (e02) {} }   /* B1202 */\n  if (!ehF) { try { const P5 = await f2Pega(env, f9); if (P5 && (P5.pos ||")
h("mandar à mão'); } catch (e) {} } return via ? 1 : 0; } catch (e) { await log(env, 'erro', 'pagoAviso '",
  "mandar à mão'); } catch (e) {} } if (refinPort757(d)) { try { await pago1202(env, id, d, f9, nm, bn, 2, marca); } catch (e02) {} }   /* B1202: o troco desta saiu → a vez da próxima */ return via ? 1 : 0; } catch (e) { await log(env, 'erro', 'pagoAviso '")

# ---------- o radar do dia ----------
h("      if (fase === 'desbloqueio') { const j1117 = await ve1117(env, f9, 'desbloqueio'); if (j1117) { await kp(k9, 'já recebeu o desbloqueio '",
  "      if (b1202On(env) && refinPort757(p)) { let v02 = ''; try { const O02 = await ops1202(env, p, L.concat(L.pg756 || []), { [p.id]: fase }); if (vez1202(O02, p.id)) v02 = await manda1202(env, { f9, nm, O: O02, c: viaZap ? c : null, prazo: prazo1202((det && det.data) || det) }); } catch (e02) {} if (v02) { if (v02 !== 'ja') { await kp(nK, nDias + 1, 12 * 864e5); n++; if (nDias + 1 >= 2) { try { await ligar755(env, { id: p.id, fase, nm: String((p.customer || {}).name || nm), fone: f9, bn, num: String((p.bank_reference || {}).proposal_number || p.id), dias: nDias + 1, canal: v02 === 'Zap' ? 'Zap' : 'WhatsApp Web' }); } catch (e) {} } } continue; } }   /* B1202 */\n      if (fase === 'desbloqueio') { const j1117 = await ve1117(env, f9, 'desbloqueio'); if (j1117) { await kp(k9, 'já recebeu o desbloqueio '")

def main():
    s = W.read_text(encoding='utf-8'); n0 = len(s)
    for i, (a, b) in enumerate(T, 1):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1202.json' if '--publicar' in sys.argv else 'hunks-b1202.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
