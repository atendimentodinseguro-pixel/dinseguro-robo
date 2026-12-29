#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1199.json (ou publicar/b1199.json com --publicar) e aplica em nuvem/worker.js
# B1199 — CONTAGEM DOS 90 DIAS: O FLUXO NOVO DE RELACIONAMENTO, COM O VÍDEO ANTES DO DIA
#
# Stefany, 29/12/2026 08:52: "criar um fluxo melhor, um fluxo bom de relacionamento, com umas mensagens bacanas". Às 09:05, com os sete textos na frente:
# "Sim, mas assim, pode mandar o procedimento do vídeo e encaixa em algum desses dias também, para já deixar ela já ensinada, entendeu? Ó, esse aqui vai
# ser o procedimento que você vai ter que fazer no dia, dessa forma, entendeu? Cabe enquadrar isso aí e pode publicar na nuvem."
#
# O que faz:
# (1) os cinco textos da contagem (5 dias úteis antes até a véspera) são os que ela aprovou; "me chama" aponta para o link do rodapé no WhatsApp Web;
# (2) a 4ª mensagem, a que explica como vai ser o dia, leva o vídeo do desbloqueio e o aviso de fazer só na data; quem entrou na contagem depois dela
#     recebe o vídeo na véspera; no Zap o vídeo vai como vídeo, não como link (regra dela de 17/12), também no "chegou o dia";
# (3) no dia, 2 h depois de o "chegou o dia" SAIR, uma pergunta para quem ainda não desbloqueou: "conseguiu desbloquear?";
# (4) o vídeo mandado antes é aula: não conta como pedido de desbloqueio (régua de lembretes, evolução e a trava B1117), e "consegui"/"pronto" do cliente
#     antes de o benefício ter 90 dias não vira ordem de averbar ao robô.
# B1199 = 0 desliga tudo; B1199_PERG = 0 tira só a pergunta. Contadores: b1199_aula, b1199_perg, b1199_cedo, b1199_link.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

# ---------- os textos e as peças, logo depois dos textos de antes ----------
NOVO = r"""/* B1199 (Stefany 29/12 08:52 'criar um fluxo melhor, um fluxo bom de relacionamento, com umas mensagens bacanas' · 09:05 'Sim… pode mandar o procedimento do vídeo e encaixa em algum desses dias também, para já deixar ela já ensinada'): textos da contagem aprovados por ela; o vídeo do desbloqueio vai na mensagem que explica como vai ser o dia (quem entrou depois recebe na véspera); no dia, 2 h depois do 'chegou o dia', pergunta se conseguiu. O vídeo de antes é aula, não é pedido de desbloqueio. B1199 = 0 desliga tudo; B1199_PERG = 0 tira só a pergunta; contadores b1199_* */
const b1199On = env => String((env && env.B1199) || '1') !== '0', WD1199 = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const CT1199 = /faltam?\s+(?:s[óo]\s+)?\*\d+\s+dias?\*(?:!\s+No dia|\s+para o (?:dia|seu benef)|\s+(?:📅|🙌))|[ée] desse jeito que voc[êe] vai fazer|\d{2}\/\d{2}, [ée] o dia!\*|antes disso o INSS ainda n[ãa]o deixa desbloquear/i, AULA1199 = /[ée] desse jeito que voc[êe] vai fazer/i;   /* as mensagens da contagem · a que leva o vídeo */
const dm1199 = t => { const d = new Date(t + 15 * 3600000); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
/* n = dias úteis que faltam; t = o dia; wa = 1 no WhatsApp Web (a conversa é pelo link do rodapé); aula = já recebeu o vídeo */
function tx1199(n, nm, vl, t, hoje, wa, aula) { const c = Math.round((t - hoje) / 864e5); if (!(c > 0)) return ''; const dt = dm1199(t), ds = WD1199[new Date(t + 15 * 3600000).getUTCDay()], Z = '*' + c + (c === 1 ? ' dia*' : ' dias*'), V = +vl > 0 ? '*R$ ' + brl2(vl) + '*' : '', C = wa ? 'pelo link abaixo' : 'aqui', oi = 'Oi' + (nm ? ', ' + nm : '') + '! ', F = (nm ? nm + ', f' : 'F') + (c === 1 ? 'alta ' : 'altam ') + Z;
  if (n === 5) return oi + '😊 Aqui é a Monara, da *Dinseguro*.\n\nBoa notícia: falta' + (c === 1 ? '' : 'm') + ' só ' + Z + '! No dia *' + dt + ', ' + ds + '*, o seu benefício completa o prazo do INSS e o seu empréstimo' + (V ? ' de ' + V : '') + ', que já está *aprovado* ✅, pode ser liberado.\n\nAté lá eu te acompanho por aqui 🤝';
  if (n === 4) return F + ' para o dia *' + dt + '* 📅\n\nFica em paz: a sua proposta continua *aprovada* e você *não paga nada antes*. A primeira parcela só é descontada *depois* que o dinheiro cair na sua conta.\n\n⚠️ Se alguém pedir Pix, depósito ou senha do banco em nosso nome, não faça. Me chama ' + C + '.';
  if (n === 3) return F + ' 🙌\n\nVamos deixar tudo pronto? Abre o aplicativo *Meu INSS* e vê se você consegue entrar com o seu CPF e a senha do *gov.br*.\n\nEntrou? Por hoje é só isso 👏\n\nNão conseguiu? Me chama ' + C + ' que eu te ajudo passo a passo.';
  if (n === 2) return oi + 'Falta' + (c === 1 ? '' : 'm') + ' ' + Z + ' 📅\n\nOlha como vai ser simples no dia *' + dt + '*:\n1️⃣ De manhã cedo eu te mando um vídeo curtinho\n2️⃣ Você desbloqueia o benefício no *Meu INSS*, em uns 2 minutos\n3️⃣ Eu aviso o banco na hora para liberar o seu dinheiro\n\nO vídeo é este aqui. *É desse jeito que você vai fazer no dia* 👇\n\n' + DESB_VIDEO + '\n\nAssiste com calma e guarda esse vídeo.\n\n⚠️ *Faça só no dia ' + dt + '*: antes disso o INSS ainda não deixa desbloquear.';
  if (n === 1) { const q = c === 1 ? 'amanhã' : ds; return (nm ? nm + ', *' + q : '*' + q[0].toUpperCase() + q.slice(1)) + ', ' + dt + ', é o dia!* 🎉' + (c === 1 ? '' : ' Faltam só ' + Z + '.') + (aula ? '' : '\n\n*É desse jeito que você vai fazer* no aplicativo *Meu INSS*, em uns 2 minutos 👇\n\n' + DESB_VIDEO + '\n\nAssiste com calma, mas *faça só ' + (c === 1 ? 'amanhã' : 'no dia ' + dt) + '*: antes disso o INSS ainda não deixa desbloquear.') + '\n\n' + (c === 1 ? 'Amanhã cedo' : 'Nesse dia, bem cedo,') + ' eu te mando o vídeo de novo. Assim que você desbloquear, eu já aviso o banco para liberar ' + (V ? 'os seus ' + V : 'o seu dinheiro') + '.\n\nDeixa o celular carregado e por perto 📱'; } return ''; }
const P1199 = (nm, wa) => (nm ? nm + ', c' : 'C') + 'onseguiu desbloquear? 😊\n\nSe travou em alguma tela, me ' + (wa ? 'chama pelo link abaixo e manda a foto dela, que eu' : 'manda a foto dela que eu') + ' te ajudo agora mesmo.';
/* no Zap: o texto até o 👇, o vídeo como vídeo e o resto do texto */
async function manda1199(env, sid, fone, tx) { const i = String(tx).indexOf(DESB_VIDEO); if (i < 0) return await zrEnvia(env, sid, fone, tx); const r = await zrEnvia(env, sid, fone, tx.slice(0, i).trim()); if (!r || !r.ok || r.dup || r.ja1117) return r; const b = tx.slice(i + DESB_VIDEO.length).trim(); await dorme2(1500); let v = await zrVideo640(env, sid, fone, DESB_VIDEO); if (!v.ok) { await dorme2(3000); v = await zrVideo640(env, sid, fone, DESB_VIDEO); } await dorme2(1500); await zrEnvia(env, sid, fone, v.ok ? b : DESB_VIDEO + '\n\n' + b, 0); if (!v.ok) { try { await cntMais(env, 'b1199_link'); await log(env, 'f2', String(fone).slice(-4) + ' B1199: o Zap recebeu o vídeo do desbloqueio como link (o arquivo voltou com ' + v.http + ')'); } catch (e) {} } return r; }
/* a conversa sem a aula: o vídeo mandado antes do dia não é o pedido de desbloqueio */
const semAula1199 = L => { const A = (L || []).filter(x => !x.u && AULA1199.test(x.tx)); return A.length ? L.filter(x => x.u || !(CT1199.test(x.tx) || (/\.mp4/i.test(x.tx) && A.some(a => x.t > a.t - 5000 && x.t < a.t + 3 * 60000)))) : L; };
/* o benefício ainda não tem 90 dias: devolve o dia ('' = já tem, ou não sei) */
const cedo1199 = (env, d, ag) => { if (!b1199On(env)) return ''; const x = d91Ddb(d, null, env), b = Date.parse(x.slice(0, 10) + 'T00:00:00-03:00') || 0, t = b ? d91Data(x) : 0; return t && ag < b + 90 * 864e5 ? dm1199(t) : ''; };
async function conta1199(env, f, ag) { try { return !!(await env.DB.prepare("SELECT 1 AS a FROM kv WHERE k LIKE ?1 ESCAPE '\\' AND exp > ?2 LIMIT 1").bind('pre90f\\_' + f + '\\_%', ag).first()); } catch (e) { return false; } }   /* recebeu mensagem da contagem nestes 2 dias */
/* no dia: 2 h depois de o "chegou o dia" SAIR (B1117), uma pergunta para quem o banco ainda espera e que não escreveu */
async function perg1199(env, kq, kp, ag, h, dia) { if (!b1199On(env) || String(env.B1199_PERG || '1') === '0' || h < 8 || h >= 18 || !b1117On(env) || !(await db1117(env))) return 0; let n = 0; const R = ((await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'p1199\\_%' ESCAPE '\\' AND exp > ?1 LIMIT 60").bind(ag).all()).results) || [];
  for (const x of R) { if (n >= 4) break; let o = null; try { o = JSON.parse(x.v); } catch (e) {} if (!o || !o.id || !o.f || o.fim) continue; const f = f13(o.f), fim = async m => { o.fim = m; await kp(x.k, JSON.stringify(o), 864e5); };
    try { const z = await env.DB.prepare("SELECT t FROM jarec WHERE f8 = ?1 AND tipo = 'desbloqueio' AND dia = ?2 AND st = 'ok' AND ref <> 'fala' ORDER BY t LIMIT 1").bind(f.slice(-8), dia).first(), t0 = z ? +z.t : 0; if (!t0 || ag - t0 < 2 * 3600000) continue; if (ag - t0 > 8 * 3600000) { await fim('passou da hora'); continue; }
      if (await kq('p1199f_' + f + '_' + dia)) { await fim('este telefone já recebeu a pergunta'); continue; } const w = await env.DB.prepare('SELECT MAX(tCli) AS t FROM zj WHERE fone IN (?1, ?2)').bind(f, f.slice(0, 4) + f.slice(5)).first(); if (w && +w.t > t0) { await fim('o cliente já respondeu'); continue; }
      if (await env.DB.prepare("SELECT 1 AS a FROM kv WHERE k = ?1 AND exp > ?2 UNION SELECT 1 FROM jarec WHERE f8 = ?3 AND tipo = 'desbloqueio' AND ref = 'fala' AND t > ?4").bind('averb716_' + o.id, ag, f.slice(-8), t0).first()) { await fim('já desbloqueou, ou o atendente já falou disso'); continue; }
      if ((await naoMexe(env, f)) || (await mfrustTem700(env, f)) || (await tbmTem892(env, f)) || (await radar978(env, f, 'desbloqueio'))) { await fim('não é para perguntar (não mexer, sem margem, TBM ou nota do agente)'); continue; }
      const det = await ncReq2(env, 'GET', '/proposals/' + o.id), d = (det && det.data) || det || {}, fz = await d91Fase(env, o.id, d); if (!fz || !fz.ok) { await fim(String((fz && fz.m) || 'fase').slice(0, 80)); continue; }
      let via = '', trav = 0; const c = await nvConv(env, f); if (c && c._id && !c.isFechado) { const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'), ms = ((g && g.j && g.j.messages) || []).filter(y => y && !y.isRemoved), T = y => Date.parse(y.createdAt) || 0, tC = Math.max(0, ...ms.filter(y => y.autor === 'usuario').map(T)); if (tC > t0 || ms.some(y => !['usuario', 'system', 'comentario'].includes(y.autor) && T(y) > t0 + 3 * 60000)) { await fim('a conversa já seguiu no Zap'); continue; } if (tC && ag - tC < 23 * 3600000) { const r = await zrEnvia(env, zrSidDe(c), f, P1199(o.nm, 0)); if (r && r.ok) via = 'Zap'; else trav = r && (r.travado || r.naoMexer) ? 1 : 0; } }
      if (trav) { await fim('trava da etiqueta'); continue; } if (!via && String(env.D91_WA || '1') !== '0' && (await vidWa(env, 'DESBWA_' + o.id + '_' + dia + '_P', f, o.nm, P1199(o.nm, 1), ag))) via = 'WhatsApp Web'; if (!via) continue;
      await kp('p1199f_' + f + '_' + dia, '1', 864e5); await fim('perguntei pelo ' + via); n++; try { await cntMais(env, 'b1199_perg'); } catch (e) {} await log(env, 'f2', f.slice(-4) + ' B1199 DIA DA LIBERAÇÃO: 2 h depois do "chegou o dia" o banco ainda espera o desbloqueio → perguntei se deu certo, pelo ' + via); } catch (e) { await log(env, 'erro', 'perg1199 ' + String(o.id) + ' ' + String((e && e.message) || e).slice(0, 80)); } }
  return n; }
"""
h("function pre90Util(x) { const d = new Date(x); return d.getUTCDay() !== 0", NOVO + "function pre90Util(x) { const d = new Date(x); return d.getUTCDay() !== 0")

# ---------- a contagem (B1116) ----------
h("new Date(t + 15 * 3600000).getUTCDay()) || tx; if (!tx) continue;\n      let c = null, tCli = 0, tNos = 0;",
  "new Date(t + 15 * 3600000).getUTCDay()) || tx; if (!tx) continue; const au99 = b1199On(env) && Math.abs(t - (+(await kq('aula1199_' + fone)) || 0)) < 20 * 864e5, T99 = wa => b1199On(env) ? tx1199(fal, nm, vl, t, hoje, wa, au99) : '';   /* B1199 */\n      let c = null, tCli = 0, tNos = 0;")
h("const cod = 'PRE90_' + id + '_' + dia; let ok = false, via = ''; if (c && c._id && !c.isFechado && tCli && ag - tCli < 23 * 3600000) { const r = await zrEnvia(env, zrSidDe(c), fone, tx); ok = !!(r && r.ok); via = 'Zap'; } else { ok = await vidWa(env, cod, fone, nm, tx, ag); via = 'fila do WhatsApp Web'; }\n      if (ok) { await kp(kf, '1', 2 * 864e5);",
  "const cod = 'PRE90_' + id + '_' + dia; let ok = false, via = ''; if (c && c._id && !c.isFechado && tCli && ag - tCli < 23 * 3600000) { const r = T99(0) ? await manda1199(env, zrSidDe(c), fone, T99(0)) : await zrEnvia(env, zrSidDe(c), fone, tx); ok = !!(r && r.ok); via = 'Zap'; } else { ok = await vidWa(env, cod, fone, nm, T99(1) || tx, ag); via = 'fila do WhatsApp Web'; }\n      if (ok) { await kp(kf, '1', 2 * 864e5); if (T99(1).includes(DESB_VIDEO)) { await kp('aula1199_' + fone, String(t), 20 * 864e5); try { await cntMais(env, 'b1199_aula'); } catch (e) {} }")
# ---------- a contagem antiga (B1116 = 0) ----------
h("a data não é amanhã (fim de semana ou feriado no meio) */ if (!tx) continue;",
  "a data não é amanhã (fim de semana ou feriado no meio) */ if (!tx) continue; const au99 = b1199On(env) && Math.abs(t - (+(await kq('aula1199_' + fone)) || 0)) < 20 * 864e5, T99 = wa => b1199On(env) ? tx1199(fal, nm, vl, t, hoje, wa, au99) : '';   /* B1199 */")
h("const r = await zrEnvia(env, zrSidDe(c), fone, tx); ok = !!(r && r.ok); via = 'Zap'; } else { ok = await vidWa(env, 'PRE90_' + p.id + '_' + dia, fone, nm, tx, ag); via = 'fila do WhatsApp Web'; }\n    if (ok) {",
  "const r = T99(0) ? await manda1199(env, zrSidDe(c), fone, T99(0)) : await zrEnvia(env, zrSidDe(c), fone, tx); ok = !!(r && r.ok); via = 'Zap'; } else { ok = await vidWa(env, 'PRE90_' + p.id + '_' + dia, fone, nm, T99(1) || tx, ag); via = 'fila do WhatsApp Web'; }\n    if (ok) { if (T99(1).includes(DESB_VIDEO)) { await kp('aula1199_' + fone, String(t), 20 * 864e5); try { await cntMais(env, 'b1199_aula'); } catch (e) {} }")
# ---------- o dia ----------
h("const marca = async via => { await kp(kd, via, 864e5); try { await kp('desbF_' + f9,",
  "const marca = async via => { await kp(kd, via, 864e5); if (!rep && b1199On(env)) await kp('p1199_' + o.id, JSON.stringify({ id: o.id, f: f9, nm, t: ag }), 864e5);   /* B1199: a pergunta de 2 h depois */ try { await kp('desbF_' + f9,")
h("const sid = zrSidDe(cz); const r = await zrEnvia(env, sid, f9, (!rep && String(env.D91_TXT2 || '1') !== '0') ? D91_ZAP_TX(nm, vl, 0) : DESB_WA_TX(nm, bn, rep ? 1 : 0));   /* B716 */",
  "const sid = zrSidDe(cz), t99 = (!rep && String(env.D91_TXT2 || '1') !== '0') ? D91_ZAP_TX(nm, vl, 0) : DESB_WA_TX(nm, bn, rep ? 1 : 0); const r = b1199On(env) ? await manda1199(env, sid, f9, t99) : await zrEnvia(env, sid, f9, t99);   /* B716 */")
h("await log(env, 'erro', 'dia91 ' + String(o.id) + ' ' + String((e3 && e3.message) || e3).slice(0, 80)); } }\n  return n; }",
  "await log(env, 'erro', 'dia91 ' + String(o.id) + ' ' + String((e3 && e3.message) || e3).slice(0, 80)); } }\n  try { n += await perg1199(env, kq, kp, ag, h, dia); } catch (e99) {}   /* B1199 */ return n; }")
# ---------- a aula não é pedido de desbloqueio ----------
h("|[ée] o dia! 🎉 O seu benef[íi]cio completa o prazo do INSS/i.test(s)) { poe('prazo90',", "|[ée] o dia! 🎉 O seu benef[íi]cio completa o prazo do INSS/i.test(s) || CT1199.test(s)) { poe('prazo90',")
h("tx: f2TxtMsg(m) + ' ' + String(((m.mensagem || {}).fileName) || ((m.mensagem || {}).url) || '') })); } else { await fim('sem conversa'); continue; }",
  "tx: f2TxtMsg(m) + ' ' + String(((m.mensagem || {}).fileName) || ((m.mensagem || {}).url) || '') })); if (b1199On(env)) L = semAula1199(L); } else { await fim('sem conversa'); continue; }")
h("ja9 = !!(g9 && g9.http === 200 && g9.j && (g9.j.messages || []).some(x => x && !x.isRemoved && !['usuario', 'system', 'comentario'].includes(x.autor) && ",
  "ja9 = !!(g9 && g9.http === 200 && g9.j && (g9.j.messages || []).some(x => x && !x.isRemoved && !['usuario', 'system', 'comentario'].includes(x.autor) && !(b1199On(env) && CT1199.test(f2TxtMsg(x))) && ")
h("d = (det && det.data) || det || {}; } catch (e) { continue; } const bn = String(((d.proposal || {}).bank || {}).name || ''); const br = d.bank_reference || {}; const sd = String(br.bank_status_description || ''); const num = String(br.proposal_number || id); const nomeC",
  "d = (det && det.data) || det || {}; } catch (e) { continue; } const cd99 = cedo1199(env, d, ag); if (cd99) { if (await conta1199(env, f13(f), ag)) { out += '\\n⭐ B1199: a proposta ' + String((d.bank_reference || {}).proposal_number || id) + ' ainda está na contagem dos 90 dias; o dia é ' + cd99 + '. Antes disso o INSS não deixa desbloquear: o cliente testou o acesso ao Meu INSS ou viu o vídeo que a gente mandou para ele aprender. Não mande averbar e não peça print. Responda curto e com carinho: está tudo certo, e no dia ' + cd99 + ', cedo, vai o vídeo de novo para ele fazer na hora.'; try { await cntMais(env, 'b1199_cedo'); } catch (e) {} } continue; }   /* B1199: 'consegui' antes de o benefício ter 90 dias não é desbloqueio feito */ const bn = String(((d.proposal || {}).bank || {}).name || ''); const br = d.bank_reference || {}; const sd = String(br.bank_status_description || ''); const num = String(br.proposal_number || id); const nomeC")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1199On' not in s, 'o worker já tem a B1199 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1199.json' if '--publicar' in sys.argv else 'hunks-b1199.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
