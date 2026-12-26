#!/usr/bin/env python3
# Gera tools/deploy/hunks-b961.json (ou publicar/b961.json com --publicar) e aplica em nuvem/worker.js
# B961 — LINK DA TROCA COM A JANELA DO ZAP FECHADA VAI PELO WHATSAPP WEB
#
# De onde veio: 25/12/2026 22:53, caso real. A troca foi refeita e o link saiu 28 h depois da última mensagem do cliente, com a conversa já
# encerrada. A nuvem mandou pelo Zap, o Zap respondeu "ok", mas a mensagem não existe em conversa nenhuma. O pedido ficou como ENVIADO e ninguém
# ia saber. O cliente só não ficou sem link porque um agente estava acompanhando e pediu a mensagem pelo WhatsApp Web.
#
# O que faz: antes de mandar o link da troca, a nuvem vê a hora da última mensagem do cliente.
#   janela aberta, ou não deu para saber → sai pelo Zap, como sempre;
#   janela fechada (mais de 23 h 30) → vai pela fila do WhatsApp Web da B949, das 8h às 21h, com o rodapé e a confirmação; de noite espera as 8h;
#   o agente já pôs esse mesmo link na fila → não manda em dobro;
#   não conseguiu pôr na fila em 30 tentativas → vira "link para mandar à mão", com o motivo.
# Mesmo texto de sempre. Chave B961 = 0 desliga. Contadores: b961_wa, b961_espera, b961_ja, b961_mao.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B961 LINK DA TROCA COM A JANELA DO ZAP FECHADA (caso real de 25/12/2026 22:53: o Zap respondeu 'ok' e a mensagem não existe em conversa nenhuma; o pedido ficou como ENVIADO). Janela fechada com certeza → o link vai pela fila do WhatsApp Web (B949), das 8h às 21h; aberta ou sem saber → Zap, como sempre. B961 = 0 desliga */
const b961On = env => String((env && env.B961) || '1') !== '0' && b949On(env);
/* hora da última mensagem do cliente; 0 = não deu para saber */
async function tCli961(env, f, conv) { let t = 0; try { const c = await nvConv(env, f), id = String((c && c._id) || conv || ''); if (/^[0-9a-f]{24}$/.test(id)) { const g = await zrGet(env, '/api/v2/conversations/' + id + '/messages'), ms = g && g.http === 200 && g.j && g.j.messages; if (!Array.isArray(ms)) return 0; t = +(await tCli722(env, id, ms)) || 0; } } catch (e) { return 0; } if (t && Date.now() - t < 23.5 * 3600000) return t; try { const z = await env.DB.prepare('SELECT tCli FROM zj WHERE fone = ?1').bind(f).first(); t = Math.max(t, +(z && z.tCli) || 0); } catch (e) {} return t; }
/* '' = segue pelo Zap · 'espera' = janela fechada, de noite · 'foi' = está na fila do WhatsApp Web · 'nao: motivo' */
async function linkWa961(env, job) { if (!b961On(env) || !env.DB) return ''; const ag = Date.now(), f = f13(job.foneP || job.fone), hora = waHora949(); if (job.wa961 && !hora && ag - +job.wa961 < 10 * 60000) return 'espera'; const P = await f2Pega(env, f); if (!P || /^bm:/.test(String(P.sid || ''))) return ''; const tC = await tCli961(env, f, P.conv); if (!(tC > 0) || ag - tC < 23.5 * 3600000) return ''; if (!hora) return 'espera';
  const tx = (job.textos || []).slice(+job.enviados || 0).join('\n\n'), lks = tx.match(/https?:\/\/[^\s*]+/g) || []; if (!lks.length) return ''; let A = null; try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('wa949:' + f.slice(-8), ag).first(); A = JSON.parse((r && r.v) || 'null'); } catch (e) {} if (A && /^(espera|fila|ok)$/.test(String(A.st)) && ag - (+A.t0 || 0) < 20 * 3600000 && lks.every(l => String(A.tx || '').includes(l))) { try { await cntMais(env, 'b961_ja'); } catch (e) {} return 'foi'; }
  if (A && A.st === 'espera') return 'nao: tem outra mensagem deste cliente esperando na fila do WhatsApp Web'; const r = await waPede949(env, { fone: f, conv: P.conv, nome: portPrimNome(job.nome || P.nm || P.nome || ''), texto: tx, max: 4000 }); if (r && r.ok) { try { await cntMais(env, 'b961_wa'); } catch (e) {} return 'foi'; } return 'nao: ' + String((r && r.motivo) || 'a fila do WhatsApp Web não respondeu').slice(0, 160); }
"""

PASSO = r"""    if (job.estado === 'link' && D.manda && !job.tEnviou && D.wa961) { let w961 = ''; try { w961 = await D.wa961(job); } catch (e) {} if (w961) { const f961 = 'PORT LINK …' + String(job.cpf).slice(-4) + ': janela do Zap fechada → ';
      if (w961 === 'foi') { job.tEnviou = D.agora(); job.estado = 'enviado'; job.viaWa = 1; job.enviados = (job.textos || []).length; await D.jobPoe(job); n++; try { await D.log(f961 + 'o link está na fila do WhatsApp Web, com confirmação (B961)'); } catch (e) {} continue; }
      if (w961 === 'espera') { const novo = !job.wa961; if (novo || ag - +job.wa961 >= 10 * 60000) { job.wa961 = ag; await D.jobPoe(job); } if (novo) { try { await D.log(f961 + 'o link espera as 8h para sair pelo WhatsApp Web (B961)'); } catch (e) {} } continue; }
      job.n961 = (+job.n961 || 0) + 1; if (job.n961 < 30) { await D.jobPoe(job); if (job.n961 === 1) { try { await D.log(f961 + 'ainda não entrou na fila do WhatsApp Web (' + w961.slice(5) + '); tento de novo a cada minuto (B961)'); } catch (e) {} } continue; }
      job.estado = 'link_manual'; await D.jobPoe(job); n++; try { await D.avisa('Portabilidade: link para mandar à mão', '…' + String(job.cpf).slice(-4) + ': a janela do Zap está fechada e o link da troca não entrou na fila do WhatsApp Web em 30 minutos (' + w961.slice(5) + '). O texto com o link está no job; mandar pelo WhatsApp Web'); } catch (e) {} continue; } }   /* B961 */
"""

A_ENVIO = "    if (job.estado === 'link' && D.manda && !job.tEnviou && D.horaOk && D.horaOk()) {"
T = [
  [A_ENVIO, PASSO + A_ENVIO],
  ["if (tx.length > 900) return nao('o texto passou de 900 letras: encurte');", "if (tx.length > (+(o && o.max) || 900)) return nao('o texto passou de ' + (+(o && o.max) || 900) + ' letras: encurte');"],
  ["b772: String(env.B772 || '1') !== '0', ...seg950,", "b772: String(env.B772 || '1') !== '0', wa961: b961On(env) ? job => linkWa961(env, job) : null, ...seg950,"],
  ["async function wa949Varre(env, ok, erro) {", BLOCO + "async function wa949Varre(env, ok, erro) {"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'linkWa961' not in s, 'o worker já tem a B961 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b961.json' if '--publicar' in sys.argv else 'hunks-b961.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
