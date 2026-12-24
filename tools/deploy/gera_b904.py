#!/usr/bin/env python3
# Gera tools/deploy/publicar/b904.json e aplica em nuvem/worker.js
# B904 — ANUÊNCIA QUE O BANCO PEDE NÃO PASSA MAIS BATIDO PARA O CLIENTE SEM CONVERSA ABERTA NO ZAP
# (Stefany 24/12 13:42, caso real do dia: cliente do C6 com a anuência pedida às 11:57 e nenhum aviso até ela ver:
#  "No status fala pendente, lá no meu Corban, mas dentro do status tem que ver alguma forma dessa galera aí identificar
#  que está aguardando [anuência]… ajustar o sistema da nuvem também para esses casos aí não passar batido mais".)
#
# O que estava errado (lido no código, no D1 e nas observações do New Corban em 24/12):
#  1) RETORNO NEUTRO POR CIMA. O C6 escreve "AGUARDA ANUENCIA" e, minutos depois, "Processo sinalizado para reenvio…
#     Situacao: 18 | Descricao: Pendente de confirmação". A evolução vale-se do retorno MAIS NOVO; o neutro vira o mais novo
#     (a tolerância EVO_MESMAHORA é de 3 min; no caso foram 6) e a fase anuência some — ou fica a anterior (desbloqueio) pela
#     memória da B717. Em 7 dias: 7 de 10 propostas com "AGUARDA ANUENCIA" tiveram esse neutro em até 30 min.
#  2) CLIENTE SEM CONVERSA ABERTA NO ZAP. A anuência automática só conhecia o Botmaker: lê a conversa pela API (HTTP 401,
#     descontinuado) → "tento de novo na próxima volta" até 12 vezes (1 hora), apagando a fase guardada a cada volta → ordem
#     na fila do robô do Botmaker, que ninguém lê. Em 10 dias: 13 ordens de anuência nessa fila (4 em 24/12).
#  3) O radar (9h–19h, de 15 em 15 min) é quem manda pelo WhatsApp Web, mas só com a fase "anuencia" guardada e sem a marca
#     do dia — que é uma só para desbloqueio e anuência e dura 24 h. Em 24/12, 2 clientes ficaram sem o aviso por isso.
#
# O que muda:
#  A) evolução (evoUm): com o retorno mais novo NEUTRO, vale o retorno mais novo QUE DIZ ALGUMA COISA se ele pede anuência,
#     tem até 4 dias e a descrição do status do banco na ficha (o status ATUAL) também pede anuência. Anuência já dada,
#     cancelada/reprovada/paga ou outra fase mais nova → não mexe.
#  B) sem conversa aberta no Zap: tenta o Zap pela janela de 24 h (conversa fechada, cliente escreveu há menos de 23 h; mesma
#     mensagem com o vídeo que a ordem levava) e, se não der, põe a mensagem padrão do WhatsApp Web (B696; portabilidade B723)
#     na fila NA HORA. Conversa aberta com a janela fechada: fila do WhatsApp Web na hora (antes esperava o radar).
#     A mensagem leva o mesmo identificador que o radar usaria no dia: o radar vê na fila e não repete; se ela se perder,
#     ele manda. O dia entra na conta dos dias de cobrança.
#  C) achado do chat principal (24/12 14:45): '284 - ENVIAR PEDIDO DE ANUÊNCIA' e '… Erro ao realizar a solicitação de autorização…'
#     (FACTA, portabilidade) são o banco ainda tentando incluir o pedido no INSS: a regra nova NÃO vale para esses retornos.
#  Nada muda para quem tem conversa aberta com a janela aberta (anuência pelo Zap com o vídeo, como hoje), nem nas outras fases.
#
# Chave: B904 = 0 volta ao que era. Contadores: b904_top · b904_wa · b904_zap · b904_ainda.
# Teste: nuvem/teste_b904.mjs
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

NOVO = r'''/* B904 (Stefany 24/12 13:42, caso real do dia: cliente do C6 com a anuência pedida às 11:57 e sem aviso nenhum — 'No status fala pendente, lá no meu Corban, mas dentro do status tem que ver alguma forma dessa galera aí identificar que está aguardando [anuência]… ajustar o sistema da nuvem também para esses casos aí não passar batido mais'): (A) retorno NEUTRO por cima não esconde a anuência — o C6 escreve 'AGUARDA ANUENCIA' e, minutos depois, 'Processo sinalizado para reenvio… Pendente de confirmação' (7 de 10 propostas em 7 dias); a evolução só olhava o mais novo e a fase sumia. Com o mais novo neutro, vale o retorno mais novo QUE DIZ ALGUMA COISA se ele pede anuência, tem até 4 dias e a descrição do status do banco na ficha (o status ATUAL) também pede anuência. (B) cliente SEM conversa aberta no Zap: a anuência automática só conhecia o Botmaker (API 401 → 12 tentativas em 1 hora apagando a fase → ordem na fila do robô do Botmaker, que ninguém lê; 13 ordens em 10 dias). Agora tenta o Zap pela janela de 24 h e, se não der, põe a mensagem padrão do WhatsApp Web (B696 / B723) na fila NA HORA; conversa aberta com a janela fechada idem. O radar continua valendo: vê a mensagem na fila e não repete; se ela se perder, ele manda. (C) achado do chat principal (24/12 14:45, 3 trocas da FACTA): '284 - ENVIAR PEDIDO DE ANUÊNCIA' e '… Erro ao realizar a solicitação de autorização…' são o BANCO ainda tentando incluir o pedido no INSS — o cliente não tem o que confirmar; a regra nova não vale para esses retornos (para eles tudo fica como era). B904 = 0 volta ao que era. */ const b904On = env => String((env && env.B904) || '1') !== '0'; const ANU_AINDA904 = /ENVIAR\s+PEDIDO\s+DE\s+ANU[EÊ]NCIA|ERRO\s+AO\s+REALIZAR\s+A\s+SOLICITA[CÇ][AÃ]O\s+DE\s+AUTORIZA[CÇ][AÃ]O/i; function anuTop904(env, R, top, d, ag) { try { if (!b904On(env) || !top || !Array.isArray(R)) return null; const tx = r => String((r && r.tx) || ''); const fim = r => ANU_DADA_RE.test(tx(r)) || ANU_FIM_RE.test(tx(r)) || !!semMarg654(env, tx(r)); const diz = r => !!r && (fim(r) || !!evoFase757(env, tx(r), d)); if (diz(top)) return null; const st = R.find(r => r && r.de === 'status'); if (!st || fim(st) || ANU_AINDA904.test(tx(st)) || (evoFase757(env, tx(st), d) || [])[0] !== 'anuencia') return null; const a = R.find(diz); if (!a || fim(a) || ANU_AINDA904.test(tx(a)) || (evoFase757(env, tx(a), d) || [])[0] !== 'anuencia') return null; if (!(+a.t > 0) || ag - a.t > 4 * 86400000) return null; return a; } catch (e) { return null; } } async function anuSemZap904(env, o) { try { if (!b904On(env) || !env.DB || !o || !o.id || !/^55\d{10,11}$/.test(String(o.f9 || ''))) return ''; const ag = +o.ag || Date.now(); const hh = horaBR(); if (hh < 8 || hh >= 21) return ''; const d = o.d || {}; const st = String(d.stage || ''); if (st && st !== 'in_progress' && st !== 'awaiting_formalization') return ''; const f9 = String(o.f9), id = String(o.id); const kq = async k => { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); return r ? String(r.v) : ''; } catch (e) { return ''; } }; const kp = async (k, v, ttl) => { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(v), ag + ttl).run(); }; const ehP = /^(Portabilidade|Port com Refin)$/i.test(String((((d.proposal || {}).product) || {}).name || '')); const port = ehP && String(env.PORT_ANU_RAD || '1') !== '0'; const rad = (!ehP && String(env.ANU_RAD || '1') !== '0') || port; const nK = (rad ? 'anuwr_' : 'anuwan_') + id; const lim = rad ? (port ? Math.max(1, +env.PORT_ANU_DIAS || 5) : RAD_DIAS(env)) : 3; const nDias = +(await kq(nK)) || 0; const dia = diaCnt(ag); const nm = nmPref(String((d.customer || {}).name || ''), '') || ''; const bn = String(o.bn || '').replace(/^Banco\s+/i, '').replace(/^Facta.*/i, 'FACTA'); const quem = f9.slice(-4) + ' ANUÊNCIA ' + bn + ' nº ' + String(o.num || id) + ': '; if (ANU_AINDA904.test(String(o.tx || ''))) { try { await cntMais(env, 'b904_ainda'); } catch (e) {} await log(env, 'f2', quem + 'o retorno do banco é ele ainda tentando enviar o pedido de anuência ao INSS (não é pedido ao cliente) → a regra nova não manda nada; segue como era (B904)'); return ''; } if (!o.soWa && bmZapPad(env)) { let rz = null; try { rz = await migZap640(env, f9, port ? ANU_PORT_TX(nm, 0) : ANU_BM_TX(nm, bn)); } catch (e) { rz = null; } if (rz && rz.ok) { try { await kp('anuwa_' + id + '_' + dia, String(ag), 864e5); await kp(nK, nDias + 1, 12 * 864e5); } catch (e) {} try { await cntMais(env, 'b904_zap'); } catch (e) {} await log(env, 'f2', quem + 'o banco pediu a anuência; o cliente está sem conversa aberta no Zap, mas com a janela de 24 h aberta → mensagem padrão com o vídeo enviada pelo Zap (B904)'); return 'zap'; } } if (String(env.ANU_WA || '1') === '0') return ''; if (nDias >= lim) { await log(env, 'f2', quem + 'o banco pediu a anuência de novo, mas os ' + lim + ' dias de cobrança dessa proposta já foram usados → não mando outra (B904)'); return 'ja'; } let W = []; try { W = JSON.parse((await kq('wa_ord')) || '[]').filter(x => x && ag - (+x.t || 0) < 12 * 3600000); } catch (e) { W = []; } if (W.some(x => String(x.fone || '') === f9 && /^ANUWA_/.test(String(x.h || '')))) { await log(env, 'f2', quem + 'a mensagem da anuência já está na fila do WhatsApp Web de hoje → não repito (B904)'); return 'ja'; } W.push({ h: 'ANUWA_' + id + '_' + dia, fone: f9, nome: nm, texto: port ? ANU_PORT_TX(nm, nDias) : ANU_WA_TX(nm, bn, nDias), t: ag }); await kp('wa_ord', JSON.stringify(W.slice(-50)), 864e5); try { await kp(nK, nDias + 1, 12 * 864e5); } catch (e) {} try { await cntMais(env, 'anu_wa'); await cntMais(env, 'b904_wa'); } catch (e) {} await log(env, 'f2', quem + 'o banco pediu a anuência e o cliente está sem janela de 24 h no Zap → mensagem padrão com o vídeo na fila do WhatsApp Web NA HORA (B904; antes ia para a fila do Botmaker)'); const c0 = o.c0; if (c0 && c0._id) { try { await nvNota(env, { fone: f9, fEnvio: f9, conv: String(c0._id), sid: zrSidDe(c0) }, 'ANUÊNCIA pendente (' + bn + '): o banco pediu agora e o cliente está sem janela de 24 h no Zap → mensagem padrão da anuência com o vídeo colocada na FILA do WhatsApp Web na hora (B904). Só sai com a aba do WhatsApp Web aberta no Chrome do robô (B664); isto NÃO confirma a entrega.'); } catch (e) {} } return 'wa'; } catch (e) { try { await log(env, 'erro', 'anuSemZap904 ' + String((e && e.message) || e).slice(0, 80)); } catch (e2) {} return ''; } } '''

T = [
  # 1 — as funções novas, antes da anuência automática do Botmaker
  [r'''async function anuAutoBm(env, f9, nm, bn, num) { try { const h = await bmChatFone(env, f9);''',
   NOVO + r'''async function anuAutoBm(env, f9, nm, bn, num) { try { const h = await bmChatFone(env, f9);'''],
  # 2 — o retorno que vale passa a poder ser trocado
  [r'''const top = (R[0] && !evoFase(R[0].tx) && String(env.EVO_MESMAHORA || '1') !== '0' && R.find(r => evoFase(r.tx) && Math.abs(r.t - R[0].t) < 180000)) || R[0];''',
   r'''let top = (R[0] && !evoFase(R[0].tx) && String(env.EVO_MESMAHORA || '1') !== '0' && R.find(r => evoFase(r.tx) && Math.abs(r.t - R[0].t) < 180000)) || R[0];'''],
  # 3 — retorno neutro por cima não esconde a anuência que o status do banco ainda pede
  [r'''if (!top) return 0; if ((/FACTA/i.test(String(((d.proposal || {}).bank || {}).name || '')) || String(env.PAGO_TODOS || '1') !== '0') && /CONTRATO PAGO|TRANSFER[EÊ]NCIA CONFIRMADA|INTEGRAD|^\s*PAGO\s*$/i.test(top.tx)) {''',
   r'''if (!top) return 0; { const t904 = anuTop904(env, R, top, d, ag); if (t904) { top = t904; try { await cntMais(env, 'b904_top'); } catch (e904) {} } }   /* B904: retorno neutro por cima não esconde a anuência que o status do banco ainda pede */ if ((/FACTA/i.test(String(((d.proposal || {}).bank || {}).name || '')) || String(env.PAGO_TODOS || '1') !== '0') && /CONTRATO PAGO|TRANSFER[EÊ]NCIA CONFIRMADA|INTEGRAD|^\s*PAGO\s*$/i.test(top.tx)) {'''],
  # 4 — conversa aberta com a janela fechada: fila do WhatsApp Web na hora
  [r'''const r9 = await anuAutoZap(env, c, f9, nm, bn, num); if (r9) return 1;''',
   r'''const r9 = await anuAutoZap(env, c, f9, nm, bn, num); if (r9 === 'wa904') { try { await anuSemZap904(env, { id, d, f9, nm, bn, num, ag, c0: c, soWa: 1, tx: top.tx }); } catch (e904) {} }   /* B904 */ if (r9) return 1;'''],
  # 5 — sem conversa aberta no Zap: Zap pela janela ou WhatsApp Web na hora, sem Botmaker
  [r'''} else { const rB = f[0] === 'anuencia' && String(env.ANU_AUTO || '1') !== '0' ? await anuAutoBm(env, f9, nm, bn, num) : 0; if (rB === -1) {''',
   r'''} else { if (f[0] === 'anuencia' && String(env.ANU_AUTO || '1') !== '0' && b904On(env)) { let r904 = ''; try { r904 = await anuSemZap904(env, { id, d, f9, nm, bn, num, ag, c0, tx: top.tx }); } catch (e904) {} if (r904) return 1; }   /* B904: sem conversa aberta no Zap → Zap pela janela ou fila do WhatsApp Web na hora (o Botmaker saiu de uso) */ const rB = f[0] === 'anuencia' && String(env.ANU_AUTO || '1') !== '0' ? await anuAutoBm(env, f9, nm, bn, num) : 0; if (rB === -1) {'''],
  # 6 — a anuência automática do Zap avisa quando a janela está fechada
  [r'''': janela fechada no Zap → vai pelo WhatsApp Web'); return true; }''',
   r'''': janela fechada no Zap → vai pelo WhatsApp Web'); return b904On(env) ? 'wa904' : true; }'''],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'anuSemZap904' not in s, 'o worker já tem a B904 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b904.json' if '--publicar' in sys.argv else 'hunks-b904.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
